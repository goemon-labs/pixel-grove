window.pixelBatch("4561-iso",[
function(){
const mariachi_iso = (() => {
  // マリアッチ楽士　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 41, OY = 65, K = 0.81;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const suit = ramp("#3c354e", 0.5), suitD = ramp("#2c2638", 0.5), gold = ramp("#ffcf3a"), skin = ramp("#e8a878", 0.45), hair = ramp("#3a1f14");
  const red = ramp("#d8283a"), white = ramp("#f4f4ff", 0.3), gtr = ramp("#d8893a"), neck = ramp("#8c4a1c"), shoeM = ramp("#2c2638");

  function build(t, S) {
    const ph = t * TAU / N, sw = 1.8 * Math.sin(ph * 2), bob = t % 12 < 6 ? 0 : 1;
    const st = [-2.6, 0, 2.6, 0][Math.floor(t / 3) % 4];
    // ローカル +x が正面、+y が画面右側の腕と反対
    S.group([0, 0, 0], Rz(Math.PI * 0.3), () => {
      for (const s of [-1, 1]) {
        S.rod([0, s * 5.4 + sw * 0.5, 16], [0, s * 6.6, 3], 4, 3.2, suit);
        for (let z = 5; z < 15; z += 3.2) S.dot([3.6, s * 6.4, z], gold[3], 1, 1, 3);
        S.ell(2.6, s * 7, 2.4, 5.2, 3.4, 2.6, shoeM);
      }
      S.group([0, sw, bob], null, () => {
        // 胴
        S.cyl(0, 0, 14, 31, 8.2, 9.2, suit, (x, y, z) => {
          if (z < 17) return gold;
          if (x > 4) {
            const v = Math.abs(y), e = (z - 18) * 0.34;
            if (v < e - 1) return white;
            if (v < e) return gold;
          }
          return Math.abs(Math.abs(y) - 6.6) < 0.7 && Math.floor(z / 2) % 2 && x > 0 ? gold : suit;
        });
        S.ell(0, 0, 31, 8.4, 9.4, 3, suit);
        for (const s of [-1, 1]) S.ell(8.6, s * 2.2, 29, 1.6, 2.4, 1.8, red);
        S.ell(9, 0, 28.6, 1.4, 1.4, 1.4, red);
        // 顔
        S.ell(0.5, 0, 40.5, 8.6, 8.8, 8.6, skin, (x, y, z) => (x < -2 || z > 45 ? hair : skin));
        for (const s of [-1, 1]) {
          S.dot([8.8, s * 3.4, 43], OUT, 2, 2, 4);
          S.dot([9, s * 5.4, 39], hex("#ff6b5e"), 1, 1, 4);
        }
        S.chain([[8.6, -5.4, 37.4], [9.6, 0, 39], [8.6, 5.4, 37.4]], 1.5, 1.5, hair, null, 1.2);
        if (t % 24 < 12) S.dot([9.4, 0, 36], hex("#8a1020"), 3, 2, 5);
        // つば広帽（顔が見えるよう後ろへ傾ける）
        S.group([-3, 0, 49], Ry(-0.5), () => { S.group([0, 0, -48], null, () => {
        S.cyl(0, 0, 47, 49.4, 17, 18, suit, (x, y, z, nx, ny, nz) => {
          const r = Math.hypot(x, y);
          if (r > 14.8) return Math.floor(Math.atan2(y, x) * 24 / Math.PI + 48) % 3 ? suit : gold;
          return suit;
        });
        S.cyl(0, 0, 49, 58, 8.2, 5, suit, (x, y, z) => (z < 52 ? (Math.floor(Math.atan2(y, x) * 14 / Math.PI + 28) % 3 ? gold : red) : suit));
        S.ell(0, 0, 58, 5, 5, 3, suit);
        }); });
        // 楽器
        S.ell(10.5, -5, 19, 3.6, 8, 7.4, gtr);
        S.ell(10.8, 1.5, 22, 3.4, 5.4, 5.2, gtr);
        S.dot([15, -3, 20], hex("#3a1f14"), 3, 3, 5);
        S.rod([11.6, 3, 23], [11, 16, 30], 1.8, 1.8, neck);
        S.rod([11, 15.4, 29.6], [10.6, 20, 32], 2.8, 2.8, neck);
        S.line([15, -9, 16], [13.4, 16, 31], hex("#fff09a"), 4);
        for (const [y, z] of [[17, 34], [20, 30]]) S.ell(11, y, z, 1, 1, 1, gold);
        // 腕（左は弦を押さえ、右はかき鳴らす）
        S.chain([[0, 9, 29], [4, 15, 22], [11, 12, 26]], 3.8, 3, suit);
        S.ell(12.4, 11.4, 27, 2.8, 2.8, 2.8, skin);
        S.chain([[0, -9, 29], [4, -15, 21], [13, -8, 19 + st]], 3.8, 2.8, suit);
        S.ell(15, -6, 19 + st, 2.8, 2.8, 2.8, skin);
        S.ell(13, -8.6, 19 + st, 1.6, 1.6, 2.8, gold);
      });
    });
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const r = [-27, 25, -24][k] + 2 * Math.sin(u * TAU), z = [20, 24, 44][k] + u * 10;
      S.stamp([r * 0.7071, -r * 0.7071, z], ["..xx.", "..x.x", "..x..", "xxx..", "xxx.."], hex(["#5ec8ff", "#ff7fb0", "#ffcf3a"][k]));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mariachi_iso;
},
function(){
const flame_test_iso = (() => {
  // 炎色反応　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 46, OY = 61, K = 0.76;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#98a2be", 0.55), steelL = ramp("#ced6ea", 0.5), steelD = ramp("#636b86"), wood = ramp("#a8652f"), hose = ramp("#8e4c22");
  const glass = ramp("#dce6f8", 0.35), cork = ramp("#8a5030"), wire = flat("#eef2ff");
  const HUES = [["#e05a10", "#ff9a1a", "#ffd23a", "#fff6b0"], ["#8a1f9a", "#d0389e", "#ff78c4", "#ffd4f0"], ["#0d7a80", "#14b89c", "#54ecb8", "#d2ffe8"]];
  const FL = HUES.map(h => h.map(c => flat(c)));

  function build(t, S) {
    const ph = t * TAU / N;
    const phase = Math.floor(t / 16), k = t % 16;
    const hue = phase, col = k >= 13 ? (phase + 1) % 3 : phase;
    const flicker = [0, 2, 1, 3][t % 4];
    const bx = -8, by = 6;
    // 台とバーナー
    S.cyl(bx, by, 0, 4, 13, 12, steelD);
    S.cyl(bx, by, 4, 7, 8, 7, steel);
    S.cyl(bx, by, 7, 23, 5, 5, steelL, (x, y, z) => (Math.hypot(x - bx - 3.5, y - by - 3.5) < 2.6 && Math.abs(z - 13) < 2.6 ? flat("#251728") : steelL));
    S.cyl(bx, by, 23, 26, 6.4, 6.4, steel);
    S.rod([bx + 6, by - 3, 10], [bx + 14, by - 9, 9], 2.6, 2.6, steelL);
    S.chain([[bx + 13, by - 8, 9], [bx + 18, by - 16, 3], [bx + 8, by - 24, 2]], 2.4, 2.4, hose);
    // 炎（外側から内側へ4層。内側ほど手前に置く）
    const layer = (hi, idx, rad, h, lean, offs) => {
      const n = 9;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        const r = rad * Math.sin(Math.PI * (0.16 + u * 0.8)) * (1 - u * 0.45);
        const w = 2.6 * u * Math.sin(ph * 4 + u * 5);
        S.ell(bx + offs + w + lean * u, by + offs - w + lean * u * 0.3, 27 + u * h + offs, Math.max(0.9, r), Math.max(0.9, r), Math.max(1.2, r * 1.25), FL[hi][idx]);
      }
    };
    layer(col, 0, 10.5, 30 + flicker, 0, 0);
    layer(col, 1, 8, 23 + flicker * 0.5, 0, 2.6);
    layer(hue, 2, 5.6, 17, 0, 5);
    layer(hue, 3, 3.2, 9, 0, 7);
    S.ell(bx + 7, by + 7, 33, 2.4, 2.4, 3, flat("#66b4ff"));
    // 白金線の輪と柄
    const wob = 0.6 * Math.sin(ph * 6);
    const cx = bx + 9, cy = by + 1, cz = 38 + wob;
    let prev = null;
    for (let i = 0; i <= 20; i++) {
      const a = i / 20 * TAU, p = [cx + Math.cos(a) * 4, cy - Math.cos(a) * 4, cz + Math.sin(a) * 4.6];
      if (prev) S.line(prev, p, hex("#ffffff"), 30);
      prev = p;
    }
    S.rod([cx + 3, cy - 3, cz + 1], [cx + 9, cy - 10, cz + 5], 0.9, 0.9, steelL);
    S.rod([cx + 8, cy - 9, cz + 4.4], [cx + 12, cy - 14, cz + 7], 2, 2, steelD);
    S.rod([cx + 12, cy - 14, cz + 7], [cx + 20, cy - 23, cz + 12], 3, 3, wood);
    // 火の粉
    for (let i = 0; i < 12; i++) {
      const u = ((t * 3 + i * 17) % 48) / 48, a = -Math.PI / 2 + ((i * 37) % 23 - 11) * 0.12;
      const r = 8 + u * 26;
      const q = S.at([bx, by, 36]);
      const x = q[0] + Math.cos(a) * r * 1.1, y = q[1] + Math.sin(a) * r + u * u * 5;
      if (u < 0.85) { S.pix(x, y, FL[hue][u < 0.4 ? 2 : 1][0]); if (u < 0.3) S.pix(x, y + 1, FL[hue][0][0]); }
    }
    if (k < 5) S.spark([cx + 4, cy - 4, cz + 6], k < 2 ? 3 : 2, WHITE, FL[hue][2][0]);
    // 色の順を示す小瓶
    for (let i = 0; i < 3; i++) {
      const x = 15 + i * 6.4, y = 10 - i * 6.4;
      S.cyl(x, y, 0, 8, 3.2, 3.2, FL[i][2], (lx, ly) => (lx - x - (ly - y) < -2.6 ? FL[i][3] : (lx - x - (ly - y) > 2.6 ? FL[i][1] : FL[i][2])));
      S.cyl(x, y, 8, 12, 3.2, 3.2, glass);
      S.cyl(x, y, 12, 15, 2.8, 2.8, i === phase ? ramp("#ffd23a") : cork);
      if (i === phase) S.spark([x, y, 20], 2, WHITE, hex("#e8a010"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return flame_test_iso;
},
function(){
const nurse_call_button_iso = (() => {
  // ナースコール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 33, OY = 62, K = 0.71;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#e8ecf8", 0.42), bodyD = ramp("#b4bcd8", 0.45), grey = ramp("#8a92b2"), orange = ramp("#ff9a26"), orangeD = ramp("#e06a10");
  const lampOff = ramp("#b01828"), lampOn = ramp("#ff4a44", 0.3), cord = ramp("#c9cfe4", 0.5);

  function build(t, S) {
    const ph = t * TAU / N, cyc = t % 48, press = cyc >= 4 && cyc < 10, call = cyc >= 6 && cyc < 44;
    const py = press ? 3.5 : 0;
    // くねるコード
    const pts = [];
    for (let i = 0; i <= 60; i++) {
      const u = i / 60, a = u * TAU * 5 - ph * 2, r = 3.4 * Math.min(1, u * 5, (1 - u) * 5);
      const bx = 2 + 30 * u - 4 * Math.sin(u * Math.PI), by = -2 - 18 * u + 10 * Math.sin(u * Math.PI);
      pts.push([bx + Math.cos(a) * r * 0.6, by + Math.cos(a) * r * 0.6, 3 + 26 * u * u + Math.sin(a) * r]);
    }
    S.chain(pts, 1.1, 1.1, cord, null, 1);
    S.rod([31, -20, 29], [33, -22, 38], 2.8, 2.8, grey);
    // 握り本体（手前の斜め面に赤ランプと呼び出し印）
    S.cyl(0, 0, 0, 4, 7, 8, grey);
    S.ell(0, 0, 5, 8.4, 8.4, 3.6, bodyD);
    S.cyl(0, 0, 4, 18, 8, 9, body, (x, y, z) => (Math.abs(z - 9) < 0.7 || Math.abs(z - 13) < 0.7 ? bodyD : body));
    S.cyl(0, 0, 18, 47, 9, 12.6, body);
    S.ell(0, 0, 47, 12.6, 12.6, 3.4, body);
    S.cyl(0, 0, 49, 52, 8, 7.4, bodyD);
    S.cyl(0, 0, 51, 59 - py, 6.8, 6.8, orange);
    S.ell(0, 0, 59 - py, 6.8, 6.8, 3, orange);
    S.ell(-2, -1, 61.4 - py, 2, 2, 0.8, ramp("#ffe0a0", 0.3));
    // 赤ランプと呼び出し印（正面）
    const lit = call && Math.floor(cyc / 4) % 2 === 1;
    const f = z => { const r = z < 18 ? 9 : 9 + (z - 18) * 3.6 / 29; return [r * 0.36, r * 0.933, z]; };
    let p = f(38);
    S.ell(p[0], p[1], p[2], 3.4, 3.4, 5, grey);
    S.ell(p[0] + 1.6, p[1] + 1.6, p[2], 3, 3, 4, lit ? lampOn : lampOff);
    S.dot([p[0] + 4, p[1] + 3, p[2] + 2], lit ? WHITE : hex("#ff8a80"), 2, 1, 6);
    p = f(25);
    S.stamp([p[0] + 1, p[1] + 1, p[2]], ["..xxx..", ".xx.xx.", "xx...xx", "x.....x", "xx...xx", ".xx.xx.", "..xxx.."], orangeD[2], 0);
    S.stamp([p[0] + 1, p[1] + 1, p[2]], ["x.x", ".x.", "x.x"], lampOff[2], 0);
    // ランプの光と呼び出しの波
    p = f(38);
    const q = S.at([p[0] + 3, p[1] + 3, p[2]]);
    if (lit) for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8;
      S.pix(q[0] + 7 * Math.cos(a), q[1] + 7 * Math.sin(a), hex("#ff6a60"));
      S.pix(q[0] + 8 * Math.cos(a), q[1] + 8 * Math.sin(a), hex("#e8202e"));
    }
    if (call) {
      const c = S.at([0, 0, 47]);
      for (let w = 0; w < 3; w++) {
        const r = 17 + ((cyc - 6 + w * 4) % 12);
        for (let a = -0.55; a <= 0.55; a += 0.035) {
          for (const s of [-1, 1]) {
            const x = c[0] + s * r * Math.cos(a), y = c[1] + r * Math.sin(a);
            const cc = hex(r < 21 ? "#b8480c" : r < 25 ? "#f07818" : "#ffa436");
            S.pix(x, y, cc); S.pix(x + s, y, cc);
          }
        }
      }
    }
    if (press) {
      S.spark([-13, 6, 63], 2, hex("#ffe14a"), hex("#e8a010"));
      S.spark([6, -13, 63], 2, hex("#ffe14a"), hex("#e8a010"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return nurse_call_button_iso;
},
function(){
const twin_tails_iso = (() => {
  // ツインテール　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 42, OY = 57, K = 0.71;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const hair = ramp("#c86a26", 0.55), hairD = ramp("#8a3d16", 0.5), hairL = ramp("#f2a446", 0.45), rib = ramp("#e42a46", 0.55), ribD = ramp("#a81030");

  function build(t, S) {
    const ph = t * TAU / N, step = Math.abs(Math.sin(ph * 2)), dy = -2.4 * step + 1.2;
    const lag = Math.sin(ph * 4 - 1.2), swing = Math.sin(ph * 2 - 0.9);
    // ローカル +x が顔の向き（後ろ髪を手前に見せるため、後ろ向きに置く）
    S.group([0, 0, dy], Rz(-Math.PI * 0.66), () => {
      const strand = (x, y, z, nx, ny, nz) => {
        const a = Math.atan2(y, x + 2) * 7 + z * 0.12;
        if (Math.abs(y) < 0.8 && z > 40) return hairD;
        return Math.sin(a) > 0.82 ? hairD : (Math.sin(a) < -0.9 || (z > 47 && z < 49.5) ? hairL : hair);
      };
      S.ell(0, 0, 38, 14, 15, 14.5, hair, strand);
      for (const [y, z] of [[-8, 26], [0, 23], [8, 26]]) S.rod([-6, y, 33], [-8, y * 1.05, z], 6, 0.6, hairD);
      for (const s of [-1, 1]) {
        const sw = swing * 3.4 * s, lift = lag * 2.4;
        const P = [[-3, s * 14, 47], [-5, s * 23 + sw * 0.3, 46], [-6, s * 27 + sw * 0.7, 32 + lift * 0.5], [-4, s * 24 + sw, 19 + lift], [-6, s * 28 + sw, 6 + lift]];
        const R = [3, 6, 6.6, 4.6, 0.9];
        for (let i = 1; i < 5; i++) {
          S.chain([P[i - 1], P[i]], R[i - 1], R[i], hair, (x, y, z) => {
            const v = Math.sin((x - y * s) * 1.1 + z * 0.3);
            return v > 0.75 ? hairD : (v < -0.82 ? hairL : hair);
          }, 1.6);
        }
        S.chain([[-9, s * 24 + sw * 0.4, 43], [-12, s * 26 + sw * 0.7, 33 + lift * 0.5]], 1, 1, hairL);
        // リボン
        const fl = lag * 1.8, c = [-8, s * 16, 47];
        for (const d of [-1, 1]) {
          S.slab([c, [c[0] - 1 + d * 2, c[1] + d * 10, c[2] + 8 + fl], [c[0] - 1 - d * 1, c[1] + d * 11, c[2] - 3 + fl]], 3, rib);
          S.rod(c, [c[0] - 5, c[1] + d * 3.4, c[2] - 11 + fl * d * 0.6], 1.4, 2, ribD);
        }
        S.ell(c[0] - 2, c[1], c[2], 4, 4, 4, rib);
      }
    });
    if (t % 24 < 10) S.spark([0, 6, 57 + dy], t % 24 < 3 || t % 24 > 6 ? 1 : 2, WHITE, hex("#ffd88c"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return twin_tails_iso;
},
function(){
const pinata_iso = (() => {
  // ピニャータ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 43, OY = 55, K = 0.7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const COLS = [ramp("#ff4f8a"), ramp("#ffc21c"), ramp("#35c46a"), ramp("#35a4f0"), ramp("#a85ce0")];
  const rope = ramp("#a8662c"), white = ramp("#f4f4ff", 0.3), stick = ramp("#f03a3a"), gold = ramp("#ffe05a", 0.4);

  function build(t, S) {
    const ph = t * TAU / N, hit = t % 24;
    const kick = hit >= 6 ? Math.exp(-(hit - 6) / 8) * Math.sin((hit - 6) * 0.7) : Math.exp(-(hit + 18) / 8) * Math.sin((hit + 18) * 0.7);
    const ang = -0.28 * kick;
    // 2:1の斜め面（u）と上方向で星を組む（厚みは f 方向）
    const P = (u, v, f) => [u * 0.6 + f * 0.3, -u * 0.4 + f * 0.95, v];
    const cu = -6 - Math.sin(ang) * 22, cz = 40;
    S.line(P(-6, 72, 0), P(cu, cz + 15, 0), rope[2], 4);
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + i * TAU / 5 - ang;
      const base = P(cu + Math.cos(a) * 8, cz + Math.sin(a) * 8, 0), tip = P(cu + Math.cos(a) * 27, cz + Math.sin(a) * 27, 0);
      S.rod(base, tip, 6.6, 0.8, COLS[i], (x, y, z) => COLS[(i + Math.floor((z + 1.2 * Math.sin(Math.atan2(y, x) * 7)) / 4) + 5) % 5]);
      const sw = Math.sin(ph * 4 + i * 2) + kick * 2;
      for (let k = -1; k <= 1; k++) S.rod(tip, P(cu + Math.cos(a) * 31 + k * 2.4 + sw, cz + Math.sin(a) * 31 - 3, 0), 1.1, 0.7, COLS[(i + 2 + Math.abs(k)) % 5]);
    }
    const c = P(cu, cz, 0);
    S.ell(c[0], c[1], c[2], 11.4, 11.4, 11.4, COLS[0], (x, y, z) => {
      const v = z - c[2] + 1.2 * Math.sin((x - y) * 1.1);
      return COLS[[3, 2, 1, 0, 4, 3, 2][Math.max(0, Math.min(6, Math.floor((v + 14) / 4)))]];
    });
    const m = P(cu, cz + 2, 11);
    S.ell(m[0], m[1], m[2], 4, 4, 4, gold);
    // 叩き棒（右下から振る）
    const sa = hit < 4 ? -0.3 - hit * 0.12 : hit < 7 ? -0.66 + (hit - 4) * 0.42 : hit < 12 ? 0.3 : 0.3 - (hit - 12) * 0.05;
    const hu = 33, hv = 9, L = 27;
    const eu = hu - L * Math.cos(sa + 0.55), ev = hv - L * Math.sin(sa + 0.55);
    S.rod(P(hu, hv, 9), P(eu, ev, 9), 2.4, 2.4, stick, (x, y, z) => (Math.floor((z + Math.atan2(y, x) * 1.6) / 3.6) % 2 ? white : stick));
    const h = P(hu, hv, 9);
    S.ell(h[0], h[1], h[2], 3.4, 3.4, 3.4, rope);
    if (hit >= 6 && hit < 10) S.spark(P(eu, ev, 16), hit < 8 ? 4 : 3, WHITE, hex("#ffc21c"));
    // こぼれる飴
    for (let i = 0; i < 8; i++) {
      const k = (t + 48 - 7 - i * 3) % 24;
      const u = cu + ((i * 7) % 17 - 8) * (1 + k * 0.09), v = cz - 13 - k * 1.2 - k * k * 0.07 + (i % 3) * 2;
      if (v > 3 && k < 19) { const p = P(u, v, 4 + (i % 3) * 3); S.ell(p[0], p[1], p[2], 2.4, 2.4, 2.4, COLS[i % 5]); }
    }
    // 積もった飴
    [[-24, 4, 0], [-16, 10, 1], [-8, 2, 3], [6, 8, 2], [13, 2, 4], [-1, 13, 0]].forEach(([u, f, i]) => {
      const p = P(u, 2, f);
      S.ell(p[0], p[1], p[2], 3.2, 3.2, 2.2, COLS[i]);
      S.dot([p[0], p[1] + 1, p[2] + 2.4], WHITE, 1, 1, 3);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pinata_iso;
},
function(){
const noodle_maker_iso = (() => {
  // 自動製麺機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.87;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#e8ecf8", 0.45), lid = ramp("#b4bcd4", 0.5), dark = ramp("#474c66", 0.5), glass = ramp("#a8d8f0", 0.4);
  const dough = ramp("#f4d898", 0.4), noodle = ramp("#ffd24a", 0.42), noodleD = ramp("#d89c20", 0.45), tray = ramp("#c44448"), white = ramp("#f4f6ff", 0.3);
  const steel = ramp("#98a0bc", 0.55), green = flat("#56d07a"), blue = flat("#8fc4e0");

  function build(t, S) {
    const ph = t * TAU / N, a = ph * 3;
    // 足と本体（手前の面は +y）
    for (const [x, y] of [[-13, -17], [13, -17], [-13, 3], [13, 3]]) S.box(x, y, 1.5, 2.6, 2.6, 1.5, dark);
    const wob = Math.sin(ph * 4);
    S.box(0, -7, 23, 17, 13, 20, body, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        // 透明な槽
        if (Math.abs(x) < 13 && z > 23 && z < 39) {
          if (Math.abs(x) > 11.6 || z > 37.6 || z < 24.4) return dark;
          const dz = z - 30, q = Math.sin(ph * 2) * 0.35, u = x * Math.cos(q) + dz * Math.sin(q), v = dz * Math.cos(q) - x * Math.sin(q);
          // 回るかくはん棒
          if (Math.abs(x * Math.sin(a) - dz * Math.cos(a)) < 0.9 && Math.hypot(x, dz * 1.6) < 11) return steel;
          if ((u / (8.6 + wob)) ** 2 + (v / (5.4 - wob * 0.6)) ** 2 < 1) return v > 1.6 ? ramp("#fff0c8", 0.3) : dough;
          if (x < -7 && z > 32 - (x + 11) && z < 35 - (x + 11)) return white;
          return glass;
        }
        // 操作部
        if (z > 13 && z < 20 && x < -6 && x > -13) return z > 15 && z < 18.4 && x > -12 && x < -7 ? (t % 16 < 8 ? green : blue) : dark;
        if (Math.hypot(x - 9, z - 17) < 2.6) return tray;
        if (Math.hypot(x - 3, z - 17) < 1.6) return steel;
      }
      if (nx > 0.5 && z > 26 && z < 38 && Math.abs(y + 7) < 8 && (Math.floor(z / 2.4) % 2)) return lid;
      return body;
    });
    // ふた
    S.box(0, -7, 45, 12, 9, 2, lid);
    S.box(0, -7, 48.6, 5, 3, 1.6, dark);
    // 出口
    S.box(0, 8.4, 9.6, 11, 2.4, 3, steel, (x, y, z, nx, ny) => (ny > 0.5 && z < 8.6 && (x + 40) % 3.6 < 1.3 ? dark : steel));
    // 受け皿
    S.cyl(0, 17, 0, 2.6, 13, 15, tray);
    S.cyl(0, 17, 2.6, 3.2, 12.4, 12.4, white);
    // 麺束
    for (let i = 0; i < 6; i++) {
      const x = -8 + i * 3.2, drop = (i * 3 + Math.floor(t / 4)) % 4;
      const pts = [];
      for (let j = 0; j <= 4; j++) pts.push([x + Math.sin(j * 1.5 - ph * 4 + i) * 0.7, 11 + j * 1.3, 8 - j * (j < 4 ? 1.1 + drop * 0.1 : 1.2)]);
      S.chain(pts, 1.1, 1.1, noodle, (lx, ly, lz) => ((Math.floor(lz + i + t / 2) % 4) === 0 ? noodleD : noodle), 1);
    }
    S.ell(0, 17.5, 4.6, 10, 8, 2.4, noodle, (x, y) => (Math.sin((x + y) * 1.7 + Math.sin(x - y)) > 0.45 ? noodleD : noodle));
    if (t % 16 < 6) S.spark([10, -22, 52], t % 16 < 3 ? 3 : 2, WHITE, hex("#ffd95a"));
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const q = S.at([-22, 4, 12 + u * 22]);
      S.pix(q[0] + Math.round(Math.sin(u * TAU)), q[1], hex("#8a92b2")); S.pix(q[0] + Math.round(Math.sin(u * TAU)), q[1] + 1, hex("#b4bcd4"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return noodle_maker_iso;
},
function(){
const samovar_tea_iso = (() => {
  // サモワールの紅茶　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 61, K = 0.78;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const gold = ramp("#e8b22c", 0.6), goldL = ramp("#ffd858", 0.55), goldD = ramp("#b87410", 0.55), black = ramp("#6a3a24");
  const china = ramp("#eef2ff", 0.4), blue = ramp("#3468c0"), tea = ramp("#e0680e", 0.45), teaTop = ramp("#ffa436", 0.35), glass = ramp("#c8e4f8", 0.35);

  function build(t, S) {
    const ph = t * TAU / N;
    const lvl = t < 36 ? t / 36 * 9 + 2.5 : 11.5 - (t - 36) / 12 * 9;
    // 台座と脚
    S.box(0, 0, 2, 13, 13, 2, goldD);
    S.box(0, 0, 5, 10.6, 10.6, 1.2, gold);
    S.cyl(0, 0, 6, 12, 9, 6, goldL);
    // 胴
    S.ell(0, 0, 24, 17, 17, 14, gold, (x, y, z) => {
      if (Math.abs(z - 29) < 0.8 || Math.abs(z - 17) < 0.8) return goldD;
      if (Math.abs(z - 27.8) < 0.5) return goldL;
      const a = Math.atan2(y, x) * 9 / Math.PI + 9;
      if (Math.abs(z - 14.5) < 1 && a - Math.floor(a) < 0.4) return goldL;
      return gold;
    });
    S.cyl(0, 0, 35, 38, 11, 11, goldL);
    S.cyl(0, 0, 38, 43, 7, 6, gold);
    S.cyl(0, 0, 43, 45, 9, 9, goldD);
    // 取っ手（左右）
    for (const s of [-1, 1]) {
      const P = (r, z) => [s * r * 0.7071, -s * r * 0.7071, z];
      S.chain([P(15, 31), P(22, 32), P(22.6, 24), P(16, 20)], 1.6, 1.6, goldL, null, 1);
      const g = P(22.6, 28);
      S.ell(g[0], g[1], g[2], 2.4, 2.4, 3.6, black);
    }
    // 急須
    S.ell(0, 0, 52, 10, 10, 7.4, china, (x, y, z) => (Math.abs(z - 52) < 1.1 || (Math.abs(z - 55) < 0.8 && Math.floor(Math.atan2(y, x) * 4 + 20) % 2) ? blue : china));
    S.cyl(0, 0, 58, 59.6, 5, 5, goldL);
    S.ell(0, 0, 61, 2.4, 2.4, 2, gold);
    S.chain([[5.6, -5.6, 51], [10, -10, 54], [11, -11, 58]], 2.4, 1.3, china, null, 1);
    S.chain([[-6, 6, 56], [-11, 11, 55], [-11, 11, 49], [-6, 6, 48]], 1.3, 1.3, blue, null, 1);
    // 蛇口
    S.rod([0, 14, 21], [0, 26, 21], 2.4, 2.4, goldL);
    S.rod([0, 25, 21], [0, 25, 16.6], 1.8, 1.8, goldL);
    S.rod([0, 21, 22], [0, 21, 27], 1, 1, gold);
    S.box(0, 21, 28, 4.6, 1.4, 1.2, goldL);
    // ガラス杯
    const gx = 0, gy = 26;
    S.cyl(gx, gy, 0, 1.6, 7.6, 7.6, glass);
    S.cyl(gx, gy, 1.6, 15, 6, 7.2, glass, (x, y, z) => {
      if (z < 2.6 + lvl) return Math.abs(x - y + gy + 3.6) < 0.9 ? teaTop : tea;
      if (z > 14 || Math.abs(x - y + gy + 3.6) < 0.9) return china;
      return glass;
    });
    S.cyl(gx, gy, 1.6, 2.6 + lvl, 6.4, 6.4 + lvl * 0.06, tea, (x, y, z, nx, ny, nz) => (nz > 0.5 ? teaTop : null));
    S.cyl(gx, gy, 1.6, 5.4, 7, 7.3, gold, (x, y, z, nx, ny, nz) => (nz > 0.5 ? null : (z > 4.4 ? goldL : gold)));
    S.chain([[6.4, 22.4, 12], [10.6, 19, 11], [10.4, 19, 5], [6.4, 22.4, 4]], 1, 1, goldL, null, 0.8);
    if (t < 36) {
      for (let z = 2.6 + lvl; z < 16.6; z += 1) S.dot([0, 25.4, z], ((Math.round(z) + t) % 4 === 0 ? teaTop[3] : tea[2]), 2, 1, 8);
    }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      for (let j = 0; j < 4; j++) {
        const q = S.at([13, -13, 61 + u * 9 + j]);
        const x = q[0] + k * 3 - 2 + Math.round(1.8 * Math.sin(j * 1.1 + ph * 3 + k * 2) + u * 4);
        S.pix(x, q[1], hex("#8a9cc8"));
        if (u < 0.6) S.pix(x + 1, q[1], WHITE);
      }
    }
    if (t % 24 < 8) S.spark([4, 16, 32], t % 24 < 4 ? 3 : 2, WHITE, hex("#ffe684"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return samovar_tea_iso;
},
function(){
const stained_glass_window_iso = (() => {
  // 丸いステンドグラス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 41, OY = 60, K = 0.75;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const stone = ramp("#aaa8bc", 0.55), stoneD = ramp("#7b7990", 0.55), lead = flat("#161020"), base = ramp("#8a6a50");
  const RAMP = {
    r: ["#8c1030", "#d6243c", "#ff6a6a"].map(flat), b: ["#1a2e8c", "#2c68d8", "#70c0ff"].map(flat),
    g: ["#0e6a44", "#1eaa5a", "#80ec8c"].map(flat), y: ["#b87410", "#f0b41e", "#ffee78"].map(flat)
  };
  const CZ = 36, R = 31;

  function build(t, S) {
    const light = t / N * TAU - Math.PI * 0.75;
    // ガラス面の模様（u: 横、v: 下向き）
    const glass = (u, v) => {
      const r = Math.hypot(u, v), a = Math.atan2(v, u), deg = (a + TAU) % TAU;
      const pet = TAU / 8, k = Math.floor((deg + pet / 2) % TAU / pet), local = ((deg + pet / 2) % pet) - pet / 2;
      const edge = 9 + 12 * Math.sqrt(Math.max(0, Math.cos(local * Math.PI / pet)));
      let key, val;
      if (r < 6.5) { key = "y"; val = 1 + (t % 12 < 6 ? 1 : 0); return RAMP[key][val]; }
      if (r < 8) return lead;
      if (r < edge) key = k % 2 ? "b" : "r";
      else if (r < edge + 1.6) return lead;
      else key = Math.floor(deg / pet) % 2 ? "y" : "g";
      if (r < edge && Math.abs(local) * r > (pet / 2) * r - 0.9) return lead;
      if (r >= edge && Math.abs((deg % pet) * r) < 1.1) return lead;
      if (r > 25) return lead;
      if (r < edge && Math.abs(r - 15) < 0.7) return lead;
      const diff = Math.atan2(Math.sin(a - light), Math.cos(a - light));
      val = Math.abs(diff) < 0.55 ? 2 : Math.abs(diff) < 1.7 ? 1 : 0;
      if (r < 15 && val < 2) val++;
      if (((Math.round(u - v)) % 11 + 11) % 11 === 0 && val > 0) val = 2;
      return RAMP[key][val];
    };
    // 台（枠を支える）
    S.box(0, 0, 2, 20, 9, 2, base);
    for (const x of [-12, 12]) S.box(x, 0, 6, 4, 5.4, 3, stoneD);
    // 丸い石枠：奥行きのある円柱を y 方向に寝かせる
    S.group([0, -4, CZ], Rx(-Math.PI / 2), () => {
      S.cyl(0, 0, 0, 8, R, R, stone, (x, y, z, nx, ny, nz) => {
        const r = Math.hypot(x, y);
        if (nz > 0.5) {
          const a = (Math.atan2(y, x) + TAU) % TAU;
          if (r > 26.4) {
            if (((a + 0.13) % (TAU / 12)) * r < 1.2) return stoneD;
            return r > 29.4 ? stone : (r < 27.8 ? stoneD : stone);
          }
          const g = glass(x, y);
          return g;
        }
        return ((Math.atan2(y, x) * 12 / TAU + 12) % 1) < 0.08 ? stoneD : stone;
      });
    });
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8;
      S.line([2 * Math.cos(a), 4.2, CZ - 2 * Math.sin(a)], [5.6 * Math.cos(a), 4.2, CZ - 5.6 * Math.sin(a)], hex("#b87410"), 6);
    }
    S.dot([-2, 4.4, CZ + 2], WHITE, 2, 1, 6);
    S.spark([18 * Math.cos(light), 5, CZ - 18 * Math.sin(light)], t % 8 < 4 ? 3 : 2, WHITE, hex("#ffee78"));
    S.spark([11 * Math.cos(light + 0.4), 5, CZ - 11 * Math.sin(light + 0.4)], 1, WHITE, hex("#ffee78"));
    // 床に落ちる色の光
    for (let i = 0; i < 6; i++) {
      const x = -16 + i * 6.4, on = Math.floor(t / 8) % 6 === i;
      S.ell(x, 17, 0.8, 2.8, 4, 0.8, RAMP["rbgy"[i % 4]][on ? 2 : 1]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stained_glass_window_iso;
},
function(){
const chokoku_to_iso = (() => {
  // 彫刻刀セット　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 43, K = 0.65;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const cloth = ramp("#4468ac", 0.55), clothD = ramp("#2e4886", 0.55), steel = ramp("#c4cce0", 0.55), wood = ramp("#a45c24"), woodL = ramp("#d08c40", 0.45);
  const board = ramp("#f0cc84", 0.45), grain = ramp("#d4a45c", 0.45), brass = ramp("#f0c030"), cord = ramp("#d0364a"), chip = ramp("#ffdc9a", 0.4);

  function build(t, S) {
    // 布巻きケース（奥）
    S.box(-2, -13, 1.2, 24, 17, 1.2, clothD);
    for (let i = 0; i < 4; i++) {
      const x = -18 + i * 10.6;
      S.rod([x, -16, 4], [x, -22, 4], 1.5, 1.5, steel);
      if (i === 0) S.slab([[x - 2.4, -22, 4.6], [x + 2.4, -22, 4.6], [x + 2.4, -29, 4.6]], 1.4, steel);
      if (i === 1) S.box(x, -24.6, 4.4, 2.8, 2.8, 1, steel);
      if (i === 2) S.slab([[x - 2.6, -22, 4.6], [x + 2.6, -22, 4.6], [x, -29, 4.6]], 1.4, steel);
      if (i === 3) S.ell(x, -25, 4.4, 2.6, 3.6, 1.2, steel);
      S.rod([x, -16, 4.4], [x, 1, 4.4], 2.8, 3, wood, (lx, ly, lz) => (lz > 14 ? woodL : wood));
      S.rod([x, -16, 4.4], [x, -13.6, 4.4], 3.1, 3.1, brass);
    }
    S.box(-2, -0.5, 4.6, 24, 4.5, 3.4, cloth, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (Math.abs(((x + 23) % 10.6) - 10) < 0.7) return clothD;
        if (Math.abs(y + 3.6) < 0.8 && Math.floor(x / 2) % 2) return steel;
      }
      if (ny > 0.5 && Math.abs(z - 4) < 0.6 && Math.floor(x / 2) % 2) return steel;
      return cloth;
    });
    S.chain([[22, -3, 8], [27, -2, 6], [29, 1, 1.4], [27, 7, 1.4]], 1.1, 1.1, cord);
    S.box(27, 9, 1.4, 1.8, 2.4, 1.2, cord);
    // 木の板（手前）
    S.box(0, 17, 3, 27, 10, 3, board, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(y - 12 - Math.sin(x * 0.14)) < 0.6 || Math.abs(y - 24 - Math.sin(x * 0.1 + 2)) < 0.6) ? grain : board));
    const u = t < 36 ? t / 36 : 1 - (t - 36) / 12;
    const tip = 7 - 24 * u, y = 17.5;
    // 彫り跡
    if (tip < 6) {
      S.line([tip + 2, y - 0.8, 6.2], [9, y - 0.8, 6.2], hex("#8a5a22"), 2);
      S.line([tip + 2, y + 0.2, 6.2], [9, y + 0.2, 6.2], hex("#c28434"), 2);
      S.line([tip + 3, y + 1.2, 6.2], [8, y + 1.2, 6.2], hex("#ffe8b4"), 2);
    }
    // 削る刀
    S.rod([tip, y, 6.6], [tip + 9, y, 10], 0.9, 1.8, steel);
    S.rod([tip + 9, y, 10], [tip + 12, y, 11.1], 3, 3, brass);
    S.rod([tip + 12, y, 11.1], [tip + 28, y, 17], 3, 3.4, wood, (lx, ly, lz) => (ly > 1.6 ? woodL : wood));
    S.ell(tip + 28, y, 17, 3.4, 3.4, 3.4, wood);
    // くるりと巻く削りくず
    const grow = t < 36 ? Math.min(1, t / 24 + 0.25) : 1 - (t - 36) / 12;
    if (grow > 0.15) {
      const R = 2 + 5 * grow, pts = [[tip, y, 6.8]];
      for (let i = 1; i <= 22; i++) {
        const k = i / 22, a = -0.6 + k * TAU * 1.4, r = R * (1 - k * 0.6);
        pts.push([tip - R * 0.7 + r * Math.cos(a), y + k * 1.6, 6.8 + R * 0.95 + r * Math.sin(a)]);
      }
      S.chain(pts, 1.4, 1, chip, null, 0.9);
    }
    for (const [x, yy] of [[16, 23], [20, 20], [-23, 22], [23, 24]]) S.box(x, yy, 6.6, 1.6, 0.9, 0.7, chip);
    if (t % 24 < 8) S.spark([-18, -29, 10], t % 24 < 4 ? 3 : 2, WHITE, hex("#7a86b8"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chokoku_to_iso;
},
function(){
const beach_flags_iso = (() => {
  // ビーチフラッグス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 50, OY = 52, K = 0.59;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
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
  function app(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], post = [], curM = null, curT = null;
  function toWorld(p) { if (!curM) return p; const q = app(curM, p); return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]]; }
  function scr(w) { return [Math.round(OX + K * (w[0] - w[1]) - 0.5), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]) - 0.5)]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = toWorld(o.c);
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  const S = {
    // 座標系をまとめて移動・回転する（world = M * local + T）
    group(T, M, fn) {
      const pm = curM, pt = curT, m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curT = toWorld(T || [0, 0, 0]);
      curM = pm ? mul(pm, m) : m;
      fn();
      curM = pm; curT = pt;
    },
    // pivot を中心に回す
    turn(M, pivot, fn) { S.group(sub(pivot, app(M, pivot)), M, fn); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    // 同じ平面上の凸多角形に厚みをつけた板
    slab(pts, th, mat, pat) {
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const g = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) g[i] += p[i] / pts.length;
      const d = dot3(n, pts[0]), pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let m = unit(cross(sub(q, p), n));
        if (dot3(m, sub(g, p)) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], dot3(m, p));
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    // 真上に伸びる多角柱（pts は xy の凸多角形）
    prism(z0, z1, pts, mat, pat) {
      const g = [0, 0];
      for (const p of pts) { g[0] += p[0] / pts.length; g[1] += p[1] / pts.length; }
      const pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let a = q[1] - p[1], b = p[0] - q[0];
        const l = Math.hypot(a, b) || 1; a /= l; b /= l;
        if (a * (g[0] - p[0]) + b * (g[1] - p[1]) > 0) { a = -a; b = -b; }
        pl.push(a, b, 0, a * p[0] + b * p[1]);
      }
      const bb = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl, c: bb[0], r: bb[1], mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]);
      if (l < 0.01) return;
      const w = unit(d), u = unit(cross(Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], w)), v = cross(w, u);
      S.group(a, [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], () => S.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・胴用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(...sub(pts[i + 1], pts[i])); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 立体に沿う1ドット線・点（手前の立体には隠れる）
    line(a, b, c, bias) { over.push([toWorld(a), toWorld(b), c, bias === undefined ? 1.6 : bias]); },
    dot(p, c, w, h, bias) { const q = toWorld(p); over.push([q, q, c, bias === undefined ? 2 : bias, w || 1, h || 1]); },
    // 画面上の飾り（きらめき・音符・湯気など）
    at(p) { return scr(toWorld(p)); },
    pix(x, y, c) { post.push([Math.round(x), Math.round(y), c]); },
    spark(p, r, c, c2) {
      const q = S.at(p);
      for (let k = -r; k <= r; k++) {
        const cc = Math.abs(k) === r && r > 1 ? (c2 || c || WHITE) : (c || WHITE);
        S.pix(q[0] + k, q[1], cc); S.pix(q[0], q[1] + k, cc);
      }
    },
    stamp(p, rows, c, edge) {
      const q = S.at(p), cells = [];
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([q[0] + i - (row.length >> 1), q[1] + j - (rows.length >> 1)]); });
      if (edge !== 0) for (const [x, y] of cells) { S.pix(x - 1, y, edge || OUT); S.pix(x + 1, y, edge || OUT); S.pix(x, y - 1, edge || OUT); S.pix(x, y + 1, edge || OUT); }
      for (const [x, y] of cells) S.pix(x, y, c);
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
      if (Math.abs(dz) < 1e-6) {
        if (D < 0 || A < 1e-9) return false;
        s = (-B + Math.sqrt(D)) / A;
        const z = oz + s * dz;
        if (z < q[2] || z > q[3]) return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (z - q[2]), l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      } else {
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
    prims = []; over = []; post = []; curM = null; curT = null;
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
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 5;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const a = o[0], b = o[1], p = scr(a), q = scr(b);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const steps = o[4] ? 0 : n;
      for (let k = 0; k <= steps; k++) {
        const u = k / n;
        const x = Math.round(p[0] + (q[0] - p[0]) * u), y = Math.round(p[1] + (q[1] - p[1]) * u);
        const d = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * u + o[3];
        for (let j = 0; j < (o[5] || 1); j++) {
          for (let m = 0; m < (o[4] || 1); m++) {
            const xx = x + m, yy = y + j;
            if (xx < 1 || yy < 1 || xx >= size - 1 || yy >= size - 1) continue;
            const i = yy * size + xx;
            if (d >= dep[i]) px[i] = o[2];
          }
        }
      }
    }
    for (const [x, y, c] of post) if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c;
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#f0d8a0", 0.4), sandD = ramp("#d6b478", 0.45), red = ramp("#e02a34"), redD = ramp("#a81024"), white = ramp("#f8f8ff", 0.3);
  const pole = ramp("#c28040"), gold = ramp("#ffd84a"), skin = ramp("#e0925e", 0.45), shirt = ramp("#2a74d0");

  function build(t, S) {
    const ph = t * TAU / N;
    const P = (u, f, v) => [u * 0.7071 + f * 0.7071, -u * 0.7071 + f * 0.7071, v];
    // 白砂
    S.cyl(0, 0, 0, 4, 29, 26, sand, (x, y, z) => ((Math.sin(x * 1.9 + y * 0.7) * Math.sin(y * 2.3 - x * 0.4)) > 0.78 ? sandD : sand));
    S.ell(-10, 8, 4, 9, 9, 1.6, sand);
    S.ell(12, -9, 4, 8, 8, 1.4, sand);
    // 旗の位置と手の動き
    let lift = 0, tilt = 0, hu = -30, hv = 14, grab = false;
    if (t < 12) { const k = t / 12; hu = -30 + k * k * 30; hv = 16 - Math.sin(k * Math.PI) * -5 - k * 5; }
    else if (t < 26) { const k = Math.min(1, (t - 12) / 9); grab = true; lift = k * 15; tilt = -k * 0.45; hu = 1 - lift * 0.9; hv = 11 + lift; }
    else if (t < 36) { const k = (t - 26) / 10; lift = 15 * (1 - k * k); tilt = -0.45 * (1 - k); grab = t < 33; hu = 1 - lift * 0.9; hv = 11 + lift; if (!grab) hu -= (t - 32) * 5; }
    else { const k = (t - 36) / 12; hu = -15 - k * 15; hv = 11 + k * 3; }
    const bu = 6 - lift * 0.8, bv = 3 + lift, L = 43;
    const tu = bu + Math.sin(tilt) * L, tv = bv + Math.cos(tilt) * L;
    if (lift < 2) S.ell(P(6, 0, 4)[0], P(6, 0, 4)[1], 4.4, 4, 4, 1, sandD);
    S.rod(P(bu, 0, bv), P(tu, 0, tv), 1.6, 1.6, pole, (x, y, z) => (Math.floor(z / 6) % 2 ? gold : pole));
    const top = P(tu, 0, tv + 1.4);
    S.ell(top[0], top[1], top[2], 2.6, 2.6, 2.6, gold);
    // はためく旗（x方向へ伸びる2:1の布）
    const base = P(tu, 0, tv);
    const Q = (k, v) => {
      const wv = Math.sin(k * 5 - ph * 4) * 2.8 * k;
      return [base[0] + 1 + k * 28, base[1] + wv, base[2] - 1 - v * (18 - k * 5) - k * 2 - Math.sin(tilt) * v * 2];
    };
    const n = 8;
    for (let i = 0; i < n; i++) {
      const a = i / n, b = (i + 1.06) / n, c = Math.cos((a + b) / 2 * 5 - ph * 4);
      const m = c > 0.3 ? ramp("#ff5a4c") : c > -0.6 ? red : redD;
      S.slab([Q(a, 0), Q(b, 0), Q(b, 1)], 1.4, m);
      S.slab([Q(a, 0), Q(b, 1), Q(a, 1)], 1.4, m);
      if (i > 0 && i < 7) S.line(Q(a, 0.52), Q(b, 0.52), WHITE, 3);
    }
    // 手と腕
    if (t < 46) {
      const h = P(hu, 7, hv), s = P(hu - 20, 14, Math.max(7, hv - 8));
      S.rod(s, P(hu - 3, 7, hv - 0.6), 4.4, 3.8, skin);
      S.rod(s, P(hu - 13, 11, Math.max(7, hv - 5)), 5.8, 5.6, shirt);
      S.ell(h[0], h[1], h[2], 5.6, 5.6, 5, skin);
      for (let k = 0; k < 3; k++) S.rod(P(hu + 1, 7, hv + 4 - k * 4), P(hu + (grab ? 6 : 11), grab ? 1 : 7, hv + 5 - k * 4 - (grab ? 1 : 0)), 1.9, 1.6, skin);
      S.rod(P(hu - 1, 9, hv - 4), P(hu + 5, grab ? 3 : 10, hv - (grab ? 5 : 8)), 2, 1.7, skin);
    }
    // 砂煙
    const puff = (u, f, k) => {
      if (k < 0 || k >= 1) return;
      const q = S.at(P(u, f, 7));
      for (let i = 0; i < 18; i++) {
        const a = -Math.PI + (i + 0.5) / 18 * Math.PI, r = 3 + k * (9 + (i * 7) % 8);
        const x = q[0] + Math.cos(a) * r, y = q[1] + Math.sin(a) * r * 1.3 + k * k * 10;
        const c = hex(i % 3 === 0 ? "#b8905c" : i % 3 === 1 ? "#d8b070" : "#f0d8a0");
        S.pix(x, y, c);
        if (k < 0.6 && i % 2) { S.pix(x + 1, y, c); S.pix(x, y + 1, hex("#b8905c")); }
      }
    };
    puff(-22, 6, t / 14);
    puff(6, 3, (t - 12) / 12);
    puff(6, 3, (t - 35) / 11);
    if (t >= 46 || t < 1) puff(-22, 6, 0.2);
    if (t >= 35 && t < 41) S.spark(P(20, 0, 48), t < 38 ? 3 : 2, WHITE, hex("#e8a010"));
    S.spark(P(-22, 0, 36), t % 24 < 12 ? 2 : 1, hex("#ffd84a"), hex("#e8a010"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beach_flags_iso;
}
]);
