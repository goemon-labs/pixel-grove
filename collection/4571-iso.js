window.pixelBatch("4571-iso",[
function(){
const gold_leaf_iso = (() => {
  // 金箔の束　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 36, OY = 55, K = 0.73;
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

  const paper = ramp("#f2ebd8", 0.38), paperD = ramp("#d6ccb4", 0.4), goldE = ramp("#e8b01c", 0.5), goldM = ramp("#ffd23c", 0.45), goldH = ramp("#ffe66a", 0.35);
  const bamboo = ramp("#a8b844", 0.55), wrap = ramp("#b87a34");

  function build(t, S) {
    const ph = t * TAU / N;
    // 薄紙と金箔の束
    for (let i = 0; i < 5; i++) {
      S.box(0, 0, 1.4 + i * 2.6, 21, 21, 0.9, i % 2 ? paperD : paper);
      S.box(0, 0, 2.7 + i * 2.6, 19.6, 19.6, 0.45, goldE);
    }
    S.box(0, 0, 14.6, 21, 21, 0.8, paper);
    S.box(1, 1, 15.8, 15, 15, 0.5, goldM, (x, y) => ((x + y + 60) % 17 < 2.4 ? goldH : goldM));
    // 浮き上がる一枚
    const lift = 25 + (0.5 - 0.5 * Math.cos(ph)) * 9;
    const n = 6, H = 15;
    const Q = (i, j) => {
      const u = i / n, v = j / n;
      return [-H + u * 2 * H, -H + v * 2 * H, lift + Math.sin(u * 4 + v * 2 - ph * 3) * 3 + u * 3];
    };
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const sl = Math.cos((i + 0.5) / n * 4 + (j + 0.5) / n * 2 - ph * 3);
        const m = sl > 0.75 ? goldH : sl > -0.2 ? goldM : goldE;
        const pat = (x, y) => ((Math.round(x * 3 + y * 5) % 23 + 23) % 23 === 0 ? goldH : m);
        S.slab([Q(i, j), Q(i + 1, j), Q(i + 1, j + 1)], 0.9, m, pat);
        S.slab([Q(i, j), Q(i + 1, j + 1), Q(i, j + 1)], 0.9, m, pat);
      }
    }
    // 竹箸（一枚の角を挟む）
    const c = Q(n, 1);
    const end = [c[0] + 8, c[1] - 17, c[2] + 14];
    for (const s of [-1, 1]) S.rod([c[0] - 1, c[1] + s * 0.6, c[2] + s * 1.6], [end[0] + s * 2.4, end[1] + s * 2.4, end[2] + s * 1.4], 0.9, 1.9, bamboo);
    S.rod([end[0] - 2.4, end[1] + 2.6, end[2] - 2.4], [end[0] - 1, end[1] - 0.4, end[2] - 1], 3, 3, wrap);
    // 金粉
    for (let i = 0; i < 16; i++) {
      const u = ((t + i * 11) % 48) / 48;
      const q = S.at([-20 + (i * 13) % 40, 18 - (i * 29) % 40, 18 + u * 34]);
      const x = q[0] + Math.sin(u * TAU + i) * 3;
      if (u < 0.85) {
        S.pix(x, q[1], hex(i % 2 ? "#e8a010" : "#ffc41c"));
        if (i % 3 === 0) { S.pix(x + 1, q[1], hex("#bc820c")); S.pix(x, q[1] + 1, hex("#bc820c")); }
      }
    }
    [[-22, 6, 40], [-2, -22, 46], [20, 16, 26]].forEach((p, i) => {
      const k = (t + i * 8) % 24;
      if (k < 10) S.spark(p, [1, 2, 3, 3, 2, 2, 1, 1, 0, 0][k], WHITE, hex("#e8a010"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gold_leaf_iso;
},
function(){
const folding_umbrella_iso = (() => {
  // 折りたたみ傘　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 68, K = 0.82;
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

  const navy = ramp("#2c4496", 0.55), navyL = ramp("#4666c0", 0.55), navyD = ramp("#1c2a6a", 0.55), dot = ramp("#f4f6ff", 0.3);
  const metal = ramp("#cdd4e6", 0.55), grip = ramp("#8c4c24"), gripL = ramp("#c47c3c");

  function build(t, S) {
    let open = 1, ext = 1;
    if (t >= 28 && t < 33) open = 1 - (t - 27) / 5;
    else if (t >= 33 && t < 38) { open = 0; ext = 1 - (t - 32) / 5; }
    else if (t >= 38 && t < 43) { open = 0; ext = (t - 37) / 5; }
    else if (t >= 43) open = [0.3, 0.65, 0.95, 1.12, 1.04][t - 43];
    const top = 26 + 37 * ext;
    // 三段の軸
    const a = 15 + (top - 15) * 0.34, b = 15 + (top - 15) * 0.67;
    S.rod([0, 0, b], [0, 0, top], 0.8, 0.8, metal);
    S.rod([0, 0, a], [0, 0, b], 1.3, 1.3, metal);
    S.rod([0, 0, 13], [0, 0, a], 1.9, 1.9, metal);
    // 持ち手と下げひも
    S.cyl(0, 0, 3, 15, 3.6, 3.2, grip, (x, y, z) => (Math.abs(x - y - 1.6) < 0.9 ? gripL : grip));
    S.cyl(0, 0, 13, 15, 3.9, 3.9, metal);
    S.ell(0, 0, 3.4, 3.8, 3.8, 3, grip);
    S.chain([[3, -1, 5], [8, -4, 2], [11, -7, 6], [7, -5, 10], [3, -2, 7]], 0.9, 0.9, navy);
    if (open > 0.02) {
      const R = 10 + 17 * open, H = 16 - 4 * Math.min(1, open), rim = top - H - 2;
      const rot = t < 28 ? t / 28 * TAU / 4 : 0;
      const zc = rim - 2;
      S.ell(0, 0, zc, R, R, H + 4, navy, (x, y, z) => {
        const ang = Math.atan2(y, x), g = ((ang + rot) / TAU * 8 + 16) % 8, fr = g % 1;
        // 縁は骨の間が少し持ち上がる
        if (z < rim + Math.sin(fr * Math.PI) * 3.4) return null;
        const r = Math.hypot(x, y);
        if (fr * r < 0.75) return navyL;
        // 水玉（傘の面に2段で並べる）
        for (const [el, cnt, off] of [[0.3, 16, 0], [0.82, 8, 0.5]]) {
          const da = TAU / cnt, k = Math.round((ang + rot) / da - off), th = (k + off) * da - rot;
          const dx = x - Math.cos(th) * R * Math.cos(el), dy = y - Math.sin(th) * R * Math.cos(el), dz = z - zc - (H + 4) * Math.sin(el);
          if (dx * dx + dy * dy + dz * dz < 5.4) return dot;
        }
        return Math.floor(g) % 2 ? navy : navyD;
      });
      S.cyl(0, 0, rim + H + 1, rim + H + 7, 1.6, 0.9, metal);
      for (let i = 0; i < 8; i++) {
        const ang = i * TAU / 8 - rot, r = R * Math.sqrt(1 - (2 / (H + 4)) ** 2);
        S.ell(Math.cos(ang) * r, Math.sin(ang) * r, rim, 1.2, 1.2, 1.2, metal);
      }
    } else {
      // すぼんだ布
      const low = 14 + 2 * ext;
      S.cyl(0, 0, low, top - 6, 4, 9, navy, (x, y, z) => {
        const g = (Math.atan2(y, x) / TAU * 8 + 8) % 1;
        if (g < 0.2) return navyD;
        return Math.hypot(((z + 40) % 8) - 4, (g - 0.6) * 6) < 1.6 ? dot : navy;
      });
      S.cyl(0, 0, top - 6, top + 2, 9, 1, navyL);
      S.cyl(0, 0, top + 1, top + 5, 1.2, 0.8, metal);
    }
    // 雨粒と跳ね返り
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 7) % 24) / 24;
      const x = -27 + i * 6.7 + (i % 2), hw = 14 + 28 * open, dx = x / hw;
      const c = S.at([0, 0, top]);
      const sx = c[0] + x, y0 = c[1] - 10;
      const hit = open > 0.6 && Math.abs(dx) < 0.95 ? c[1] - 2 + 14 * (1 - Math.sqrt(1 - dx * dx)) : c[1] + 42;
      const y = y0 + u * 36;
      const c1 = hex("#54b4f4"), c2 = hex("#2a7ad0");
      if (y < hit - 2) { S.pix(sx, y, hex("#b4e6ff")); S.pix(sx, y + 1, c1); S.pix(sx, y + 2, c2); }
      else if (hit < c[1] + 30 && y < hit + 9) {
        const k = (y - hit + 2) / 2;
        S.pix(sx - 1 - k, hit - 1 - Math.min(2, k), c1); S.pix(sx + 1 + k, hit - 1 - Math.min(2, k), c1); S.pix(sx, hit - 1, c2);
      }
    }
    if (t >= 46 || t < 2) {
      S.spark([-18, 18, 34], 3, WHITE, hex("#54b4f4"));
      S.spark([18, -18, 34], 3, WHITE, hex("#54b4f4"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return folding_umbrella_iso;
},
function(){
const affection_meter_iso = (() => {
  // 好感度ハート目盛り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 39, OY = 62, K = 0.73;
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

  const frame = ramp("#8466ac", 0.55), inner = ramp("#3c2858", 0.5), dim = ramp("#5c4480", 0.5), gold = ramp("#f4be2c"), rim = ramp("#ffc8de", 0.35);
  const pink = ramp("#ff4f94", 0.5), pinkD = ramp("#cc2874", 0.5), pinkL = ramp("#ff8cba", 0.4), white = flat("#ffffff");

  const heartIn = (u, v) => { v += 0.12; return (u * u + v * v - 1) ** 3 - u * u * v * v * v <= 0; };
  // x-z 面のハート型を y 方向の薄い層を重ねて厚みにする
  function heart3(S, cx, cy, cz, r, depth, face, side) {
    for (let i = 0; i <= depth; i++) {
      const front = i === depth;
      S.box(cx, cy + i, cz, r * 1.25, 0.5, r * 1.3, side, (x, y, z, nx, ny) => {
        const u = (x - cx) / r, v = (z - cz) / r;
        if (ny < 0.5 || !heartIn(u, v)) return null;
        return front ? face(u, v) : side;
      });
    }
  }

  function build(t0, S) {
    const t = (t0 + 20) % 48, filled = t / 6, full = t >= 30;
    // 台座と目盛りの下帯
    S.box(0, 0, 2.5, 26, 9, 2.5, inner, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 1.2 && z < 4 && Math.abs(x) < 23) return x + 23 < Math.min(1, t / 30) * 46 ? pink : dim;
      return inner;
    });
    for (const x of [-18, 18]) S.box(x, -1, 7, 3, 3, 2.4, gold);
    // 計器の本体
    S.box(0, -2, 20, 32, 4.6, 11, frame, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(x) < 29.4 && Math.abs(z - 20) < 8.4) return inner;
        if (Math.abs(x) > 29.8 && Math.abs(Math.abs(z - 20) - 7) < 1) return gold;
      }
      return frame;
    });
    // 前面に並ぶハート（2:1の面に沿って斜めに置き、下から満ちる）
    const SHAPE = [".xx.xx.", "xxxxxxx", "xxxxxxx", ".xxxxx.", "..xxx..", "...x..."];
    for (let k = 0; k < 5; k++) {
      const lv = Math.max(0, Math.min(1, filled - k));
      let up = 0;
      if (full && t - 30 > k * 1.5 && t < 45) up = Math.round(Math.max(0, Math.sin((t - 30 - k * 1.5) * 0.7)) * 3);
      const q = S.at([-24.6 + k * 12.3, 2.8, 20]);
      const cells = [];
      SHAPE.forEach((row, j) => {
        for (let i = 0; i < 7; i++) if (row[i] === "x") cells.push([i, j, q[0] + i - 3, q[1] + j - 3 - up]);
      });
      for (const [, , x, y] of cells) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.pix(x + dx, y + dy, lv > 0 ? rim[2] : frame[2]);
      for (const [i, j, x, y] of cells) {
        let c = dim[1];
        if (j >= 6 - lv * 6) c = i + j < 4 ? pinkL[2] : (i + j > 8 ? pinkD[2] : pink[2]);
        if (lv >= 0.8 && j === 1 && (i === 1 || i === 2)) c = WHITE;
        S.pix(x, y, c);
      }
    }
    // 上に浮かぶ大きなハート
    const beat = full ? Math.max(0, Math.sin((t - 30) * 0.8)) * 1.8 : (t % 6 < 2 ? 0.6 : 0);
    const big = 9 + Math.min(1, t / 30) * 2 + beat;
    heart3(S, 0, -5, 51, big + 1.6, 4, () => gold, gold);
    heart3(S, 0, -4, 51, big - 0.4, 4, (u, v) => {
      if (Math.hypot((u + 0.5) * 1.3 - (v - 0.35) * 0.3, v - 0.38) < 0.26) return white;
      return v - u > 0.65 ? pinkL : v - u < -0.7 ? pinkD : pink;
    }, pinkD);
    const gs = hex("#e8a010"), gl = hex("#ffee8c");
    if (full) {
      const c = S.at([0, 0, 45]);
      for (let i = 0; i < 8; i++) {
        const u = (t - 30) / 18, a = -Math.PI + (i + 0.5) * Math.PI / 8;
        const x = c[0] + Math.cos(a) * (15 + u * 18), y = c[1] + Math.sin(a) * (11 + u * 10) - u * 3;
        ["xx.xx", "xxxxx", ".xxx.", "..x.."].forEach((row, j) => {
          for (let k = 0; k < 5; k++) if (row[k] === "x") S.pix(x + k - 2, y + j - 2, i % 2 ? pinkL[2] : pink[2]);
        });
      }
      S.spark([-30, 2, 36], t % 4 < 2 ? 3 : 2, gl, gs); S.spark([30, 2, 36], t % 4 < 2 ? 2 : 3, gl, gs);
    } else {
      S.spark([-22, -3, 46], t % 12 < 6 ? 3 : 2, gl, gs); S.spark([22, -4, 48], t % 12 < 6 ? 2 : 3, gl, gs);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return affection_meter_iso;
},
function(){
const golden_monkey_iso = (() => {
  // キンシコウ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.77;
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

  const fur = ramp("#ffa424", 0.55), furD = ramp("#d8700e", 0.55), furL = ramp("#ffcd55", 0.45), furH = ramp("#ffe48c", 0.35);
  const face = ramp("#b4e0f0", 0.42), muzzle = ramp("#e2f8ff", 0.35), blue = flat("#4c7ca8"), mouth = flat("#c0506a");
  const branch = ramp("#6c4a38"), bark = ramp("#8a6448"), hand = ramp("#7eb6d8", 0.45), leaf = ramp("#48a848");

  function build(t, S) {
    const ph = t * TAU / N, w = Math.sin(ph), w2 = Math.sin(ph * 2 - 1), br = 0.8 * Math.sin(ph * 2);
    const blink = t % 48 >= 30 && t % 48 < 33;
    // 枝
    S.rod([-24, 12, 4], [24, -8, 4], 4.4, 3.8, branch, (x, y, z) => ((Math.atan2(y, x) * 4 + z * 0.1 + 20) % 2 < 0.5 ? bark : branch));
    for (const [x, y] of [[-25, 14], [25, -10]]) S.ell(x, y, 8, 4.4, 4.4, 2, leaf);
    S.group([0, 0, 0], Rz(Math.PI * 0.3), () => {
      // 尾
      S.chain([[-9, -6, 11], [-13, -17, 9], [-12, -24, 18], [-10, -24 - w * 2, 29], [-8, -23 - w * 4, 37]], 3.8, 3, furD, (x, y, z) => ((x + y + z + 90) % 7 < 2 ? fur : furD), 1.8);
      // 胴
      S.ell(-3, 0, 20, 11.5, 13, 14, fur, (x, y, z) => (Math.sin(y * 1.5 + Math.sin(z * 0.6)) > 0.85 ? furD : fur));
      for (const s of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
          const z = 28 - i * 5, o = w2 * (i % 2 ? 1 : 2);
          S.rod([-4, s * 9, z], [-6 - i, s * (16 + i * 0.6 + o * 0.6), z - 8], 3.4, 0.4, i % 2 ? furD : furL);
        }
        // 足
        S.ell(4, s * 10, 12, 8, 5.4, 5.4, furL);
        S.ell(10, s * 10, 9, 4, 3.2, 2.4, hand);
      }
      // 子猿
      S.ell(9, 0, 17, 6.6, 6.8, 8, furL);
      S.ell(11, 0, 26.6 + br * 0.5, 6.6, 7, 6.4, furH);
      S.ell(15, 0, 25.8 + br * 0.5, 3.4, 5, 4.6, face);
      for (const s of [-1, 1]) S.dot([18.4, s * 2.2, 27 + br * 0.5], OUT, 1, 2, 4);
      S.dot([18.4, 0, 23.6 + br * 0.5], mouth[0], 2, 1, 4);
      S.rod([10, 0, 32], [12 + w, 0, 36], 1.6, 0.4, furL);
      // 抱く腕
      for (const s of [-1, 1]) {
        S.chain([[-1, s * 11, 28], [5, s * 13, 18], [13, s * 6, 17 + s * 1.6]], 4.4, 3.2, s < 0 ? furD : fur, null, 1.8);
        S.ell(14.4, s * 3.6, 18 + s * 2.4, 3, 3.2, 2.6, hand);
      }
      // 頭
      S.group([0, 0, br], null, () => {
        S.ell(1, 0, 43, 11, 12, 11, fur);
        for (const s of [-1, 1]) for (const [y, z, dy, dz] of [[9, 45, 17, 41], [9, 41, 16, 35], [7, 37, 12, 31]]) S.rod([0, s * y, z], [-1, s * (dy + w2 * 0.8), dz], 4, 0.4, furL);
        for (const y of [-4, 0, 4]) S.rod([1, y, 52], [y === 0 ? -1 : 0, y * 1.6 + w * 2, 58 - Math.abs(y) * 0.3], 2.6, 0.3, y === 0 ? furH : furL);
        for (const s of [-1, 1]) S.ell(9, s * 3.8, 44, 4, 4.8, 5.6, face);
        S.ell(9.4, 0, 39.4, 4.4, 6, 4.4, face);
        S.ell(12.6, 0, 38, 2.2, 3.8, 2.4, muzzle);
        for (const s of [-1, 1]) {
          S.line([13, s * 1.6, 48.4], [12.4, s * 6, 48], blue[0], 3);
          if (blink) S.line([13.4, s * 2.4, 44], [13, s * 5.6, 44], OUT, 5);
          else { S.dot([13.2, s * 3.8, 45.4], OUT, 2, 3, 5); S.dot([13.2, s * 3.8, 45.4], WHITE, 1, 1, 6); }
          S.dot([14.4, s * 1.1, 40.6], OUT, 1, 1, 4);
        }
        S.line([14.8, -2.6, 36.6], [14.8, 2.6, 36.6], mouth[0], 4);
      });
    });
    // 風
    for (let k = 0; k < 3; k++) {
      const u = ((t * 1.25 + k * 21) % 60) / 60;
      const q = S.at([0, 0, [52, 34, 16][k]]);
      for (let i = 0; i < 6; i++) S.pix(q[0] - 36 + u * 62 + i, q[1] + Math.round(Math.sin(i * 0.8)), hex(i < 2 ? "#b4e0f0" : "#7eb6d8"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return golden_monkey_iso;
},
function(){
const shiromuku_iso = (() => {
  // 白無垢の花嫁衣装　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.73;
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

  const silk = ramp("#e8e8f6", 0.4), silkB = ramp("#c8c9e2", 0.42), red = ramp("#d01c34"), redD = ramp("#8c0c24"), gold = ramp("#e8ac24");
  const skin = ramp("#fbf0e8", 0.3), hair = ramp("#241626", 0.3), lacq = ramp("#6c3420");

  function build(t, S) {
    const ph = t * TAU / N;
    // 飾り台
    S.box(0, 0, 1.6, 24, 24, 1.6, lacq);
    S.box(0, 0, 3.8, 22, 22, 0.8, red, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 20 || Math.abs(y) > 20) ? gold : red));
    S.group([0, 0, 0], Rz(Math.PI * 0.33), () => {
      // 打掛の裾と身頃
      S.cyl(-2, 0, 4.6, 7, 19.6, 19, red);
      S.cyl(-1, 0, 7, 26, 18, 9.6, silk, (x, y, z) => (Math.abs(Math.sin(Math.atan2(y, x + 1) * 7)) < 0.2 && z < 22 ? silkB : silk));
      S.ell(-8, 0, 7.6, 14, 15, 3.4, silk);
      S.cyl(0, 0, 25, 40, 8.6, 9.4, silk);
      // 前の合わせ（赤の差し色）
      S.line([17, 1, 8], [10, 1, 25], red[2], 4);
      S.line([17, 2.4, 8], [10, 2.4, 25], redD[2], 4);
      S.line([17, -1, 8], [10, -1, 25], silkB[1], 4);
      // 袖
      for (const s of [-1, 1]) {
        const m = s < 0 ? silk : silkB;
        S.slab([[0, s * 8, 40], [-2, s * 17, 36], [-1, s * 24, 17], [2, s * 12, 14], [2, s * 8, 30]], 5, m);
        S.rod([2, s * 12, 14.4], [-1, s * 24, 17.4], 1.6, 1.6, red);
        S.ell(5.4, s * 7, 27, 3, 2.4, 2.4, skin);
      }
      // 帯と末広
      S.cyl(0, 0, 26, 31.6, 9.6, 9.6, silkB, (x, y, z) => (Math.abs(z - 28.8) < 0.8 ? gold : silkB));
      S.slab([[10.4, -2.6, 30], [10.4, 2.6, 30], [11, 1.6, 20], [11, -1.6, 20]], 1.4, gold);
      S.line([12, 0, 30], [12.4, 0, 20], redD[2], 6);
      // 襟
      S.line([9.6, -4.4, 40], [10.4, 0, 33], red[2], 6);
      S.line([9.6, 4.4, 40], [10.4, 0, 33], red[2], 6);
      S.line([9.8, -2.6, 40], [10.6, 0, 36], WHITE, 7);
      S.line([9.8, 2.6, 40], [10.6, 0, 36], WHITE, 7);
      // 顔と綿帽子
      S.ell(0, 0, 40, 9, 9.4, 3, silk);
      S.ell(-1.6, 0, 50, 11.4, 13, 11.6, silk, (x, y, z) => {
        const k = Math.hypot(y / 1.05, z - 47.4);
        if (x > 3 && k < 8.6) return k < 6.8 ? redD : red;
        return silk;
      });
      S.ell(6.6, 0, 46, 4.4, 5.6, 6.2, skin);
      for (const s of [-1, 1]) {
        S.ell(7.4, s * 5.4, 47, 2.6, 2, 5, hair);
        S.line([11.4, s * 1.4, 47], [11, s * 3.4, 47], hair[1], 4);
        S.dot([10.8, s * 3.6, 44.6], hex("#f4505a"), 1, 1, 4);
      }
      S.dot([11.4, 0, 42.4], red[2], 2, 1, 5);
      S.ell(1.6, 0, 56.4, 10.6, 12.6, 5.4, silk);
      S.ell(8.6, -8.4, 52, 2, 2.2, 2.2, gold);
      for (const [dy, dz] of [[0, 2], [2, 0], [-2, 0], [0, -2]]) S.ell(9, 8.6 + dy, 52 + dz, 1.4, 1.4, 1.4, red);
      const d = Math.sin(ph * 2);
      S.line([9.6, -8.6, 50], [10, -8.6 + d, 43], gold[2], 5);
    });
    // 織り柄（順に光る）
    const motifs = [[-1.3, 19], [-0.62, 12], [0.02, 21], [0.62, 11], [1.3, 18], [-0.95, 34], [0.95, 14], [-0.3, 11]];
    const on = Math.floor(t / 6) % 8;
    motifs.forEach(([a, z], i) => {
      const th = Math.PI * 0.33 + a, r = z > 30 ? 20 : 18 - (z - 7) * 0.44 + 0.6;
      const p = [Math.cos(th) * r - 0.6, Math.sin(th) * r, z];
      if (z < 25) S.stamp(p, ["..x..", ".x.x.", "x.x.x", ".x.x.", "..x.."], hex(i === on ? "#e8ac24" : "#a4a6cc"), 0);
      if (i === on) S.spark(p, t % 6 < 3 ? 3 : 4, WHITE, hex("#e8ac24"));
    });
    if (t % 24 < 8) S.spark([14, -20, 56], t % 24 < 4 ? 3 : 2, WHITE, hex("#e8ac24"));
    // 舞う紅の花びら
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % 48) / 48;
      const q = S.at([[-22, 20, -16, 16][k], [16, -22, 22, -16][k], 60 - u * 44 - k * 3]);
      const x = q[0] + Math.round(2 * Math.sin(ph * 2 + k));
      S.pix(x, q[1], hex("#f4505a")); S.pix(x + 1, q[1], hex("#d01c34")); S.pix(x, q[1] + 1, hex("#d01c34"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shiromuku_iso;
},
function(){
const lobster_roll_iso = (() => {
  // ロブスターロール　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 48, K = 1; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const bun = R(["#8a4a1c", "#b96a24", "#dd9433", "#f4bb55", "#ffdc8a"]);
  const toast = R(["#6a3410", "#8a4a1c", "#b96a24", "#dd9433", "#f4bb55"]);
  const crumb = R(["#c99a58", "#e8c278", "#f8dc9c", "#ffeabc", "#fff4d8"]);
  const meat = R(["#d9a58c", "#f6cdb4", "#ffe6d2", "#fff6ea", "#ffffff"]);
  const red = R(["#8c2a26", "#a81f24", "#e23a2e", "#ff6a45", "#ff9b72"]);
  const side = (x, y, z, nx, ny, nz) => {
    if (nx > 0.7) return Math.abs(y) < 9.5 && z < 12 ? crumb : bun;
    if (nz > 0.6) return bun;
    if (z > 10 || z < 2.5) return bun;
    const v = Math.sin(x * 0.55) + Math.sin(x * 0.23 + z * 0.9);
    return v > 1 ? R(["#4a2410", "#6a3410", "#8a4a1c", "#b96a24", "#dd9433"]) : v > -0.3 ? toast : bun;
  };
  function build(t, p) {
    // 底と奥の壁
    S.xpr(-23, 23, [[-9, 0], [9, 0], [11, 3], [11, 6], [-11, 6], [-11, 3]], bun, side);
    S.xpr(-23, 23, [[-12, 3], [-6, 3], [-6, 13], [-8, 15], [-10, 15], [-12, 12]], bun, side);
    // 海老の身
    const list = [[-17, -3, 11, 6], [-8, -4, 13, 7], [2, -3, 14, 7], [12, -4, 13, 7], [19, -2, 11, 5.5], [-13, 3, 12, 6.5], [-3, 3, 15, 7], [7, 3, 13, 7], [17, 3, 12, 5.5]];
    list.forEach((m, i) => {
      const b = Math.round(Math.max(0, Math.sin(p * 2 - i * 0.9)) * 2);
      S.ell(m[0], m[1], m[2] + b, m[3] * 0.95, m[3] * 0.85, m[3] * 0.85, meat, (x, y, z) => {
        const u = (x - m[0]) / m[3], v = (z - m[2] - b) / m[3];
        const s = i % 2 ? u + v * 0.6 : v - u * 0.5;
        return s > 0.2 ? red : meat;
      });
      S.dot(m[0] - 2, m[1] + 1, m[2] + b + m[3] * 0.75, WHITE, 3);
    });
    // 手前の壁
    S.xpr(-23, 23, [[6, 3], [11, 3], [11, 11], [9, 14], [7, 14], [6, 12]], bun, side);
    // 端の丸み
    S.ell(-23, 0, 6, 4, 11, 6, bun);
    // 刻み葉
    [[-18, 1, 17], [-11, -2, 21], [-6, 4, 22], [0, -4, 22], [6, 1, 21], [11, -2, 21], [17, 2, 18], [-2, 0, 23], [14, 5, 18], [-14, 5, 18]].forEach((c, i) => {
      const b = Math.round(Math.max(0, Math.sin(p * 2 - (i % 9) * 0.9)) * 2);
      const z = c[2] + b;
      S.dot(c[0], c[1], z, C("#7ed04a"), 7, 2, 1);
      S.dot(c[0], c[1], z - 1, C("#2f7d32"), 7);
      if (i % 2) S.dot(c[0] + 1, c[1], z + 1, C("#b8ee6c"), 7);
    });
    // バターの照り
    const gx = -20 + Math.floor(t * 40 / N);
    S.line([gx, 11.2, 11], [gx + 4, 11.2, 11], C("#fffbd0"), 2);
    S.line([gx + 1, 11.2, 8], [gx + 3, 11.2, 8], C("#ffdc8a"), 2);
    const a = S.proj(-6, 0, 24), b = S.proj(17, 0, 21);
    if (t % 24 < 8) S.spark(a[0], a[1] - 2, t % 24 < 4 ? 2 : 1, C("#ffe98a"), WHITE);
    if ((t + 12) % 24 < 8) S.spark(b[0], b[1] - 2, 1, C("#ffe98a"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lobster_roll_iso;
},
function(){
const peacock_chair_iso = (() => {
  // 籐のピーコックチェア　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 36, OY = 63, K = 0.93; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const dk = R(["#4a2414", "#5c2c14", "#7a3f16", "#9a5418", "#b86b22"]);
  const md = R(["#5c2c14", "#7a3f16", "#b86b22", "#d08830", "#dc9838"]);
  const lt = R(["#7a3f16", "#b86b22", "#dc9838", "#eeb24e", "#f6c566"]);
  const glow = R(["#dc9838", "#f6c566", "#ffd46a", "#ffe9a8", "#fff4c8"]);
  const gap = R(["#2c140c", "#3a1c10", "#4a2414", "#5c2c14", "#6a3416"]);
  const red = R(["#8f2f38", "#a83a40", "#c2484a", "#e2705e", "#f59c7c"]);
  function build(t, p) {
    const sweep = t * 80 / N - 40;
    const lit = (x, z) => Math.abs(x + (z - 36) * 0.6 - sweep + 8) < 4.5;
    const Z = 28.5, Y = -9;
    // 孔雀の尾の背もたれ
    for (let i = 0; i < 19; i++) {
      const a = -0.55 + i * (Math.PI + 1.1) / 18;
      const x = Math.cos(a) * 20, z = Z + Math.sin(a) * 20;
      S.ell(x, Y, z, 3.8, 2.4, 3.8, lit(x, z) ? glow : lt);
    }
    S.ypr(Y - 2, Y + 1.5, circle(0, Z, 20, 20), md, (x, y, z, nx, ny) => {
      if (ny < 0.5) return md;
      const dx = x, dz = z - 15;
      const ang = Math.atan2(dz, dx), r = Math.hypot(dx, dz);
      const u = ((ang * 13 / Math.PI) % 1 + 1) % 1;
      const ring = ((r / 8) % 1 + 1) % 1;
      if (u < 0.24) return lit(x, z) ? glow : lt;
      if (ring < 0.18) return lit(x, z) ? glow : md;
      if (((Math.floor(x) + Math.floor(z)) & 3) === 0 || ((Math.floor(x) - Math.floor(z)) & 3) === 0) return lit(x, z) ? glow : md;
      return gap;
    });
    // 中央の飾り枠
    S.ypr(Y + 1.5, Y + 3.5, circle(0, 26.5, 10.5, 16), lt, (x, y, z, nx, ny) => {
      if (ny < 0.5 || Math.hypot(x, z - 26.5) > 8) return lit(x, z) ? glow : lt;
      if (((Math.floor(z)) % 3) === 0) return lit(x, z) ? glow : lt;
      return ((Math.floor(x) + Math.floor(z) * 2) % 6 + 6) % 6 < 3 ? md : dk;
    });
    // くびれた台座
    const weave = base => (x, y, z) => {
      const a = Math.atan2(y - 2, x) * 7;
      return ((Math.floor(a + z * 0.6) % 4 + 4) % 4 === 0 || (Math.floor(a - z * 0.6) % 4 + 4) % 4 === 0) ? dk : lit(x, z) ? glow : base;
    };
    S.cyl(0, 2, 0, 3, 14, 13, lt);
    S.cyl(0, 2, 3, 10, 12, 6, md, weave(lt));
    S.cyl(0, 2, 10, 13, 6, 6, dk);
    S.cyl(0, 2, 13, 18, 6, 13, md, weave(lt));
    // 座面とクッション
    S.cyl(0, 2, 18, 21, 15, 15.5, lt);
    S.ell(0, 3, 22.5, 12.5, 11.5, 3.6, red);
    S.line([-6, 8, 26], [2, 6, 26.2], C("#ffc7a8"), 3);
    // 肘掛け
    for (const s of [-1, 1]) S.chain([[s * 17, -7, 31], [s * 16, 0, 28], [s * 14, 8, 27], [s * 12, 10, 21]], 2.3, 2.3, s < 0 ? lt : md);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return peacock_chair_iso;
},
function(){
const ad_balloon_iso = (() => {
  // アドバルーン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 61, K = 0.88; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const wall = R(["#5c586c", "#77737f", "#aaa6ab", "#d9d6cf", "#e9e4da"]);
  const cap = R(["#8c8894", "#b9b2ad", "#d9d6cf", "#e9e4da", "#fbf8f0"]);
  const white = R(["#a9a3bd", "#d6d1de", "#f4efec", "#fbf8f8", "#ffffff"]);
  const red = R(["#7d1b30", "#b9262f", "#e6423a", "#ff6a50", "#ff7a5c"]);
  const wood = R(["#5a3b30", "#8a5a3a", "#a87048", "#c48a55", "#e0a870"]);
  const pane = R(["#2c3050", "#4b4f72", "#4b4f72", "#8fb4d8", "#c8e4f8"]);
  function build(t, p) {
    const sw = 2.5 * Math.sin(p), bz = 46 + Math.round(Math.sin(p * 2));
    const win = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return wall;
      const u = nx > 0.5 ? y : x;
      return z > 2 && z < 6 && ((Math.floor(u + 15) % 8) < 4) ? pane : wall;
    };
    // 屋上
    S.box(-15, 15, -15, 15, 0, 8, wall, win);
    S.box(-16, 16, -16, 16, 8, 10, cap, (x, y, z, nx, ny, nz) => nz > 0.5 && Math.abs(x) < 13 && Math.abs(y) < 13 ? wall : cap);
    for (let k = -14; k <= 14; k += 7) {
      for (const q of [[k, 15], [15, k], [k, -15], [-15, k]]) S.line([q[0], q[1], 10], [q[0], q[1], 14], C("#6d6a7c"), 0.5);
    }
    for (const q of [[[-15, 15], [15, 15]], [[15, -15], [15, 15]], [[-15, -15], [15, -15]], [[-15, -15], [-15, 15]]]) S.line([q[0][0], q[0][1], 14], [q[1][0], q[1][1], 14], C("#b8b6c4"), 0.5);
    S.box(-4, 4, -3, 3, 10, 13, wood);
    // 綱
    S.line([-9, 0, 10], [sw - 9, 0, bz - 6], C("#5a3b30"), 1);
    S.line([9, 0, 10], [sw + 9, 0, bz - 6], C("#5a3b30"), 1);
    S.line([0, 0, 13], [sw, 0, bz - 12], C("#8a6650"), 1);
    // 垂れ幕
    for (let i = 0; i < 18; i++) {
      const z = bz - 13 - i;
      const u = 1 - i / 26;
      const x = sw * u, y = 9 + Math.sin(p * 2 - i * 0.45) * (0.5 + i * 0.12);
      const sh = Math.cos(p * 2 - i * 0.45);
      const cloth = sh > 0.4 ? F("#ffffff") : sh > -0.4 ? F("#f3ecdf") : F("#cfc4bd");
      S.box(x - 8, x + 8, y - 1, y + 1, z - 1, z, cloth, qx => (qx < x - 5 ? red : qx > x + 5 ? F("#a92a32") : cloth));
    }
    S.box(sw - 9, sw + 9, 8, 11, bz - 13, bz - 11, wood);
    // 気球
    S.cyl(sw, 0, bz - 12, bz - 8, 2, 4.5, red);
    S.ell(sw, 0, bz, 12, 12, 11.5, red, (x, y) => {
      const a = Math.atan2(y, x - sw);
      return (Math.floor((a / TAU) * 10 + 20) % 2) ? white : red;
    });
    const g = S.proj(sw - 4, 6, bz + 7);
    S.fx(g[0], g[1], WHITE); S.fx(g[0] + 1, g[1], WHITE); S.fx(g[0], g[1] + 1, WHITE); S.fx(g[0] - 1, g[1] + 3, C("#ffd9cc"));
    // 風の筋
    const wx = (t * 2) % 48;
    if (wx < 24) for (let k = 0; k < 5; k++) S.fx(8 + wx / 3 + k, 20, C("#bfe0f5"));
    if (wx >= 20) for (let k = 0; k < 4; k++) S.fx(60 + (wx - 20) / 3 + k, 30, C("#bfe0f5"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ad_balloon_iso;
},
function(){
const snowy_onsen_town_iso = (() => {
  // 雪の温泉街の夕べ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 48, K = 1; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const snow = R(["#8890c0", "#b9c2e8", "#dfe4fb", "#f2f4ff", "#ffffff"]);
  const rock = R(["#2a2448", "#3c3460", "#564c7c", "#6b6fa8", "#8c90c4"]);
  const wood = R(["#2c1618", "#48261f", "#6a3b2c", "#8e5638", "#a86c44"]);
  const water = R(["#1c2650", "#26345f", "#384a80", "#46589a", "#8c9ad0"]);
  const red = R(["#8c1f2a", "#a82830", "#d8362f", "#ee4a38", "#ff7450"]);
  const lamp = F("#ffeb9a"), lamp2 = F("#ffc457");
  function build(t, p) {
    const flow = (x, y) => Math.sin((x + y) * 0.75 + Math.sin((x - y) * 0.7) - p * 2);
    // 雪の地面と川
    S.box(-17, 17, -17, 17, -7, 0, rock, (x, y, z, nx, ny, nz) => {
      const river = Math.abs(x - y) < 9;
      if (nz > 0.5) {
        if (river) return flow(x, y) > 0.86 ? F("#8c9ad0") : F("#384a80");
        return Math.abs(x - y) < 11 ? F("#ffffff") : snow;
      }
      if (river && z > -3) return water;
      if (z > -2) return snow;
      return (Math.floor(x + y + z * 2) % 5 === 0) ? wood : rock;
    });
    // 灯りの映り込み
    for (let i = 0; i < 6; i++) {
      const s = 4 + i * 2.2, o = Math.round(Math.sin(p * 2 + i * 0.8));
      S.line([s - 2 + o, s + 1 - o, 0.3], [s + o, s - 1 - o, 0.3], C(i % 2 ? "#d98a44" : "#f7b24a"), 0.5);
    }
    // 奥の雪山
    S.cyl(-11.5, -11.5, 0, 17, 8, 0.6, rock, (x, y, z) => (z > 9 + Math.sin(x * 2.3 + y) * 1.2 ? snow : rock));
    // 両岸の宿
    const house = (x0, x1, y0, y1, h) => {
      S.box(x0, x1, y0, y1, 0, h, wood, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return wood;
        const u = nx > 0.5 ? y - y0 : x - x0;
        const lit = (t + Math.floor(u) * 3) % 24 < 3 ? F("#ffd76a") : lamp;
        if (((u + 0.5) % 4) > 1.6) {
          if (z > 2 && z < 6) return lit;
          if (h > 12 && z > 9 && z < 13) return lamp2;
        }
        return z > 7 && z < 8.4 ? F("#8e5638") : wood;
      });
      const my = (y0 + y1) / 2;
      S.xpr(x0 - 1.5, x1 + 1.5, [[y0 - 2, h], [y1 + 2, h], [y1 + 2, h + 1.5], [my, h + 7], [y0 - 2, h + 1.5]], snow, (x, y, z, nx) => (nx > 0.7 && z < h + 5 && z > h + 1 && Math.abs(y - my) < 4 ? wood : snow));
    };
    house(-10, 2, 8, 15.5, 14);
    house(8, 15.5, -10, 2, 16);
    house(-16, -9, 4, 10, 8);
    // 赤い橋（川をまたぐ）
    for (let u = -9; u <= 9; u += 1) {
      const z = 1.5 + 5 * (1 - (u / 9) * (u / 9));
      S.box(5 + u - 2, 5 + u + 1, 5 - u - 1, 5 - u + 2, z - 1.5, z, red);
    }
    for (const side of [-2.2, 2.2]) {
      let prev = null;
      for (let u = -9; u <= 9; u += 3) {
        const z = 1.5 + 5 * (1 - (u / 9) * (u / 9));
        const q = [5 + u + side, 5 - u + side, z + 4.5];
        S.line([q[0], q[1], z], q, C("#c22c2c"), 1.5);
        if (prev) S.line(prev, q, C("#ee4a38"), 1.5);
        if (Math.abs(u) === 9 || u === 0) S.dot(q[0], q[1], q[2] + 2, C("#ffd25a"), 3, 2, 2);
        prev = q;
      }
    }
    // 街灯
    S.line([13, 8, 0], [13, 8, 7], C("#3a2430"), 1);
    S.ball(13, 8, 9, 2, F("#ffdf7a"));
    S.dot(13, 8, 11.5, WHITE, 3, 2, 1);
    // 湯煙
    S.soft(true);
    [[-3, 8, 20, 0], [3, 1, 2, 16], [13, -5, 24, 32], [-14, 9, 17, 8]].forEach(s => {
      const k = (t + s[3]) % N;
      if (k >= N * 0.8) return;
      const z = s[2] + k * 14 / N, x = s[0] + Math.sin(k * Math.PI * 4 / N) * 1.5;
      const r = 1.3 + k * 2.2 / N;
      const c = k < N * 0.45 ? F("#e9e6f8") : F("#b7b4d8");
      S.ball(x, s[1], z, r, c);
      S.ball(x + 1.5, s[1] - 1.5, z + 1.8, r * 0.75, c);
    });
    S.soft(false);
    // 降る雪
    for (let i = 0; i < 28; i++) {
      const x = 8 + (i * 23) % 64, y = 6 + ((i * 37) % 56 + Math.floor(t * (i % 3 === 0 ? 2 : 1) * 56 / N)) % 56;
      const xx = x + Math.round(Math.sin(p * 2 + i));
      S.fx(xx, y, WHITE);
      if (i % 5 === 0) { S.fx(xx + 1, y, C("#dfe6ff")); S.fx(xx, y + 1, C("#dfe6ff")); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return snowy_onsen_town_iso;
},
function(){
const antlion_pit_iso = (() => {
  // 蟻地獄のくぼみ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 37, K = 0.972; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const sand = R(["#8a5a2c", "#b07c3c", "#d0a052", "#e8c270", "#f8dc94"]);
  const shell = R(["#3a1810", "#4a2418", "#6a3422", "#8c4a2c", "#b06a3c"]);
  const jawC = R(["#4a1c14", "#6a2c20", "#8c3a24", "#d87040", "#f0a060"]);
  const rock = R(["#4e3e3c", "#6e5a58", "#9a8a80", "#c8bcae", "#e4dccc"]);
  function build(t, p) {
    const bowl = (x, y) => {
      const r = Math.hypot(x, y) / 18;
      if (r > 1.06) {
        const n = (((Math.floor(x) * 7 + Math.floor(y) * 13) % 11) + 11) % 11;
        return F(n === 0 ? "#fbe6ac" : n === 1 ? "#d0a052" : "#e8c270");
      }
      if (r > 0.94) return F(x + y > 0 ? "#f8dc94" : "#b07c3c");
      // 奥の斜面は光り、手前の斜面は影になる
      let v = r * 0.9 + ((x + y) / 18) * -0.2;
      if ((((Math.floor(x) * 5 + Math.floor(y) * 3) % 7) + 7) % 7 === 0) v += 0.1;
      return F(v < 0.22 ? "#4a2a1c" : v < 0.4 ? "#6e4424" : v < 0.58 ? "#8a5a2c" : v < 0.78 ? "#b07c3c" : v < 0.98 ? "#d0a052" : "#e8c270");
    };
    S.cyl(0, 0, -9, 0, 24.5, 23.5, sand, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return bowl(x, y);
      return (((Math.floor(x * 1.3) + Math.floor(z * 2)) % 6 + 6) % 6 === 0) ? F("#8a5a2c") : sand;
    });
    // 砂の縁
    for (let i = 0; i < 44; i++) {
      const a = i * TAU / 44;
      S.ell(Math.cos(a) * 19, Math.sin(a) * 19, 0, 2.6, 2.6, 1.8, sand);
    }
    // 流れ落ちる砂
    for (let i = 0; i < 16; i++) {
      const a = i * TAU / 16 + (i % 3) * 0.17;
      const k = ((t * 2 + i * 13) % N) / N;
      for (let j = 0; j < 3; j++) {
        const r = 17 * (1 - Math.min(0.75, k * 0.75 + j * 0.05));
        S.dot(Math.cos(a) * r, Math.sin(a) * r, 0.5, C(j === 2 ? "#fff0bc" : "#e8c270"), 3);
      }
    }
    // 頭と二本の顎（画面の左右に開く）
    const open = 0.5 + 0.5 * Math.sin(p * 2);
    const rise = Math.max(0, Math.sin(p)) * 3;
    S.ell(0, 0, rise + 0.5, 7.5, 7.5, 4.6, shell);
    for (const s of [-1, 1]) {
      const at = (w, z) => [s * w * 0.72, -s * w * 0.72, z];
      S.chain([at(5, rise + 2), at(10 + open * 4, rise + 8), at(9 + open * 5, rise + 13)], 2.6, 1.8, jawC, null, 1.2);
      S.chain([at(9 + open * 5, rise + 13), at(1 + open * 8, rise + 17 - open * 2)], 1.8, 0.8, jawC, null, 0.8);
      S.chain([at(10 + open * 4, rise + 8), at(5 + open * 3, rise + 11)], 1.1, 0.6, jawC, null, 0.8);
      const e = [s * 2.6 + 3, -s * 2.6 + 3, rise + 3.8];
      S.dot(e[0], e[1], e[2], OUT, 6, 2, 2);
      S.dot(e[0], e[1], e[2], WHITE, 6);
    }
    // 小石
    S.ell(12, 18, 1.5, 3, 2.6, 2.2, rock);
    S.ell(8, -20, 1.5, 2.6, 2.4, 1.8, rock);
    S.ell(21, 4, 0.8, 2, 2, 1.4, sand);
    const k = (t * 2) % N;
    S.fx(18 + k / 6, 26 + k / 5, C("#f8dc94"));
    S.fx(62 - k / 7, 28 + k / 6, C("#e8c270"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return antlion_pit_iso;
}
]);
