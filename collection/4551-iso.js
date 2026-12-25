window.pixelBatch("4551-iso",[
function(){
const zither_iso = (() => {
  // ツィター　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 45, OY = 56, K = 0.93;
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

  const wood = ramp("#cf6c2a"), woodTop = ramp("#d8782f"), trim = ramp("#7a2f18"), pale = ramp("#ffc474", 0.45);
  const gold = ramp("#ffd34d"), hole = flat("#1d0f14"), peg = flat("#eef2ff");
  const BODY = [[-27, -8], [-10, -15], [9, -14], [27, -3], [27, 15], [-27, 15]];
  const HX = -5, HY = 1;

  function build(t, S) {
    const ph = t * TAU / N, hitNo = Math.floor(t / 4) % 6;
    for (const [x, y] of [[-23, -6], [23, -1], [-23, 11], [23, 11]]) S.box(x, y, 1.5, 2.5, 2.5, 1.5, trim);
    S.prism(3, 5, BODY, trim);
    S.prism(5, 11, BODY, wood, (x, y, z, nx, ny, nz) => (nz < 0.5 ? (z > 9.6 ? pale : wood) : woodTop));
    S.prism(11, 12, BODY, woodTop, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - HX, y - HY);
      if (d < 6) return hole;
      if (d < 8.4) return Math.floor(Math.atan2(y - HY, x - HX) * 2.6 + 9) % 2 ? gold : pale;
      if (d < 9.6) return trim;
      if (x < -22 || x > 22) return trim;
      return Math.floor((y + 40 + Math.sin(x * 0.21) * 1.4) / 5) % 2 ? woodTop : wood;
    });
    // 弦と調律ピン
    for (let k = 0; k < 6; k++) {
      const y = -10 + k * 4.4, on = k === hitNo;
      const x0 = -22, x1 = k < 2 ? 14 + k * 5 : 22;
      const c = hex(k % 3 === 2 ? "#ffd34d" : "#dfe4f6");
      if (on) {
        let prev = [x0, y, 12.6];
        for (let i = 1; i <= 12; i++) {
          const u = i / 12, a = Math.sin(u * Math.PI) * (t % 2 ? -2 : 2) * (t % 4 < 2 ? 1 : 0.65);
          const cur = [x0 + (x1 - x0) * u, y, 12.6 + a];
          S.line(prev, cur, WHITE, 4);
          prev = cur;
        }
      } else S.line([x0, y, 12.6], [x1, y, 12.6], c);
      S.dot([x0 - 2.5, y, 12.8], peg);
      S.dot([x1 + 2, y, 12.8], hex("#ffd34d"));
    }
    // 昇る音符
    const notes = [["..##.", "..#.#", "..#..", "###..", "##..."], ["..#####", "..#...#", "..#...#", "###.###", "###.###"]];
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      const x = -16 + k * 16, y = -10 + k * 2;
      S.stamp([x + Math.sin(u * TAU) * 2.5, y - Math.sin(u * TAU) * 2.5, 19 + u * 20], notes[k === 1 ? 1 : 0].map(r => r.replace(/#/g, "x")), hex(["#5ec8ff", "#ff7fb0", "#ffd34d"][k]));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return zither_iso;
},
function(){
const popup_book_iso = (() => {
  // 飛び出す絵本　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.71;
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

  const cover = ramp("#d0323f"), page = ramp("#f4e2bd", 0.42), edge = ramp("#c9b08c"), stone = ramp("#cfcbe4", 0.5);
  const roof = ramp("#3f7ad8"), flag = ramp("#e0454e"), leaf = ramp("#35a04f"), trunk = ramp("#8a5630");
  const dr = ramp("#2fb89c"), belly = ramp("#c8f4bc", 0.4), wing = ramp("#f08a28"), horn = ramp("#ffd23f");

  function build(t, S) {
    const ph = t * TAU / N;
    let s = 1, turn = -1;
    if (t >= 26 && t < 32) s = 1 - (t - 25) / 6 * 0.9;
    else if (t >= 32 && t < 38) { s = 0.1; turn = (t - 32) / 5; }
    else if (t >= 38 && t < 46) s = [0.2, 0.4, 0.62, 0.84, 1.01, 1.04, 1.03, 1.01][t - 38];
    const bob = t < 26 ? Math.sin(t / 26 * TAU * 2) : 0;
    // 表紙と頁（背表紙はy方向）
    S.box(0, 0, 1.5, 29, 20, 1.5, cover);
    for (const sg of [-1, 1]) {
      S.box(sg * 14, 0, 4.5, 13.6, 18, 1.5, page, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return Math.floor(z) % 2 ? edge : page;
        return Math.abs(x - sg * 14) > 12 || Math.abs(y) > 16.4 ? edge : page;
      });
      S.slab([[0, -18, 6], [0, 18, 6], [sg * 9, 18, 7.6], [sg * 9, -18, 7.6]], 1, page);
    }
    S.line([0, -18, 7], [0, 18, 7], hex("#a8906c"), 2);
    const Z = v => 7 + v * s;
    const box = (cx, cy, z0, z1, hx, hy, mat, pat) => S.box(cx, cy, (Z(z0) + Z(z1)) / 2, hx, hy, Math.max(0.5, (Z(z1) - Z(z0)) / 2), mat, pat);
    // 城
    box(-3, -8, 0, 17, 9, 5, stone, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && Math.abs(x + 3) < 3 && z < Z(8) - (Math.abs(x + 3) > 1.5 ? 1 : 0)) return trunk;
      return stone;
    });
    for (const mx of [-9, -3, 3]) box(mx, -4, 17, 20, 1.8, 1.4, stone);
    for (const [cx, cy, h, r] of [[-13, -7, 21, 4.4], [7, -9, 21, 4.4], [-3, -12, 27, 5]]) {
      S.cyl(cx, cy, 6, Z(h), r, r, stone, (x, y, z) => (Math.abs(z - Z(h - 6)) < 2.2 * s && x + y - cx - cy > 0 && Math.abs(x - y - (cx - cy)) < 2.6 ? trunk : stone));
      S.cyl(cx, cy, Z(h), Z(h + 11 + bob), r + 1.8, 0.4, roof);
      if (s > 0.5) {
        const top = Z(h + 11 + bob), wv = Math.sin(ph * 4 + cx);
        S.rod([cx, cy, top - 1], [cx, cy, top + 5], 0.6, 0.6, trunk);
        S.slab([[cx, cy, top + 6], [cx + 6, cy - 3, top + 4 + wv], [cx, cy, top + 2]], 1, flag);
      }
    }
    // 木
    S.cyl(-20, 4, 6, Z(9), 2, 1.6, trunk);
    S.ell(-20, 4, Z(13), 7, 7, Math.max(2, 7 * s), leaf);
    S.ell(-20, 4, Z(20 + bob), 4.6, 4.6, Math.max(1.4, 5 * s), leaf);
    // 竜
    const d = [[20, 9, 8], [23, 3, 9], [18, -1, Z(6)], [16, 2, Z(13)], [17, 3, Z(18 + bob)]];
    S.chain(d, 1.4, 3.4, dr, null, 1.6);
    S.ell(16, 4, Z(8), 4.4, 4.4, Math.max(2, 6 * s), dr);
    S.ell(17, 6.6, Z(8), 2.8, 2.8, Math.max(1.4, 4.4 * s), belly);
    S.ell(17, 4, Z(20 + bob), 4.6, 4.2, Math.max(2, 4 * s), dr);
    S.ell(19, 7, Z(19 + bob), 3, 3.4, Math.max(1.4, 2.6 * s), dr);
    if (s > 0.6) {
      S.slab([[16, 0, Z(10)], [24, -5, Z(21 + bob * 2)], [23, -2, Z(9)]], 1.4, wing);
      S.rod([15, 2, Z(22 + bob)], [12, 0, Z(27 + bob)], 1.3, 0.3, horn);
      S.rod([19, 1, Z(22 + bob)], [19, -3, Z(27 + bob)], 1.3, 0.3, horn);
      S.dot([17.5, 8.6, Z(22 + bob)], OUT, 1, 2, 4);
      S.dot([21, 6, Z(22 + bob)], OUT, 1, 2, 4);
    }
    // めくれる頁
    if (turn >= 0) {
      const a = turn * Math.PI, x = 26 * Math.cos(a), z = 8 + 24 * Math.sin(a);
      S.slab([[0, -17, 8], [0, 17, 8], [x, 17, z], [x, -17, z]], 1.2, page);
      S.line([x, -17, z + 1], [x, 17, z + 1], hex("#a8906c"), 3);
      for (const k of [0.35, 0.55, 0.75]) S.line([x * k, -11, 8 + (z - 8) * k + 1.4], [x * k, 9, 8 + (z - 8) * k + 1.4], hex("#c9b08c"), 3);
    }
    const tw = t % 12 < 6 ? 2 : 1;
    if (t < 26 || t >= 42) {
      S.spark([-22, -12, 30], tw, hex("#ffd23f"), hex("#ffd23f"));
      S.spark([15, -18, 34], 3 - tw, hex("#ffd23f"), hex("#ffd23f"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return popup_book_iso;
},
function(){
const biplane_iso = (() => {
  // 赤い複葉機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 43, OY = 39, K = 0.82;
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

  const red = ramp("#e23333"), redD = ramp("#b31a2b"), gold = ramp("#ffd34d"), silver = ramp("#c4cce0"), dark = ramp("#4a4e64");
  const wood = ramp("#a8652f"), skin = ramp("#f4c094", 0.4), helmet = ramp("#8a5028"), white = ramp("#eef4ff", 0.35), tyre = ramp("#3a3048");

  function build(t, S) {
    const ph = t * TAU / N, dy = 2 * Math.sin(ph);
    S.group([0, 0, dy], null, () => {
      // 胴体
      const stripe = m => (x, y, z, nx, ny, nz) => m;
      S.rod([-22, 0, 2], [-4, 0, 0], 2.6, 7.4, red, stripe(red));
      S.rod([-4, 0, 0], [17, 0, 0], 7.4, 7.8, red);
      S.ell(-4, 0, 0, 7, 7.4, 7.4, red);
      for (const x of [8, 11]) S.rod([x, 0, 0], [x + 1.2, 0, 0], 8.1, 8.1, x === 8 ? gold : white);
      // 丸い鼻
      S.ell(18, 0, 0, 6, 7.6, 7.6, silver, (x, y, z) => (x > 20 && Math.abs(Math.hypot(y, z) - 4.6) < 0.8 ? dark : silver));
      // 尾翼
      S.slab([[-24, 0, 3], [-25, 0, 16], [-19, 0, 16], [-14, 0, 4]], 2, redD, (x, y, z) => red);
      S.ell(-21, 1.4, 11.5, 2.2, 0.8, 2.2, white);
      S.slab([[-24, -11, 2], [-24, 11, 2], [-17, 11, 2], [-14, 0, 2], [-17, -11, 2]], 1.6, red);
      // 下翼
      const wingPat = z0 => (x, y) => (Math.abs(y) > 21.5 ? gold : ((Math.abs(y) + 1) % 7 < 1.2 ? redD : red));
      const wing = (z, x0, x1, w) => S.prism(z, z + 2.6, [[x0, -w + 4], [x0 + 3, -w], [x1 - 3, -w], [x1, -w + 4], [x1, w - 4], [x1 - 3, w], [x0 + 3, w], [x0, w - 4]], red, wingPat(z));
      wing(-8, 1, 11, 23);
      for (const sg of [-1, 1]) {
        S.ell(6, sg * 15, -4.2, 3.4, 3.4, 0.7, white);
        S.ell(6, sg * 15, -3.8, 1.6, 1.6, 0.7, red);
        // 支柱
        S.rod([2, sg * 18, -5], [4, sg * 18, 17], 0.9, 0.9, wood);
        S.rod([9, sg * 18, -5], [11, sg * 18, 17], 0.9, 0.9, wood);
        S.rod([6, sg * 4, 5], [9, sg * 7, 17], 0.8, 0.8, dark);
        // 脚と車輪
        S.rod([9, sg * 4, -5], [11, sg * 8, -14], 0.9, 0.9, dark);
        S.rod([11, sg * 7, -15], [11, sg * 10.5, -15], 4.4, 4.4, tyre);
        S.ell(11, sg * 10.8, -15, 1.8, 0.7, 1.8, silver);
      }
      // 操縦士
      S.ell(-7, 0, 7.6, 4.6, 4.6, 1.4, dark);
      S.ell(-7, 0, 11.4, 4.6, 4.6, 4.6, skin);
      S.ell(-8, 0, 13.6, 5, 5, 3.4, helmet);
      for (const sg of [-1, 1]) {
        S.ell(-3, sg * 2.2, 12.4, 1.6, 1.7, 1.7, gold);
        S.dot([-1.2, sg * 2.2, 12.4], hex("#6fd0ff"), 1, 1, 3);
      }
      const flap = Math.sin(ph * 4);
      S.chain([[-9, 3, 8], [-15, 5, 9 + flap * 1.5], [-21, 6, 9 - flap * 2]], 2, 1, white);
      // 上翼
      wing(17, 6, 15, 26);
      // プロペラ
      const a = t * Math.PI / 4 + 0.35, L = 14;
      S.rod([23, -Math.cos(a) * L, -Math.sin(a) * L], [23, Math.cos(a) * L, Math.sin(a) * L], 1.5, 1.5, wood);
      for (const sg of [-1, 1]) S.ell(23, sg * Math.cos(a) * L, sg * Math.sin(a) * L, 1.6, 1.8, 1.8, gold);
      S.ell(24.5, 0, 0, 2.8, 2.6, 2.6, gold);
    });
    // 飛行雲
    for (let k = 0; k < 4; k++) {
      const u = ((t * 2 + k * 12) % N) / N;
      const r = 3.6 - u * 2.4;
      S.ell(-28 - u * 16, Math.sin(k * 2 + u * 5) * 2, dy + Math.cos(k * 1.7 + u * 4) * 2, r, r, r, white);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return biplane_iso;
},
function(){
const trullo_house_iso = (() => {
  // 円錐屋根の白い石の家　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 41, OY = 58, K = 0.78;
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

  const wall = ramp("#ecebf6", 0.42), stone = ramp("#a3a2b8", 0.5), stoneD = ramp("#76758c", 0.5), cap = ramp("#dcdbe8", 0.45);
  const blue = ramp("#2f6cc4"), blueD = ramp("#1c3f86"), yel = ramp("#ffd84a", 0.4), grass = ramp("#57b548"), ground = ramp("#cdb48c");
  const red = ramp("#e23c6a"), pink = ramp("#ff8fb0", 0.4), wood = ramp("#8a5a3a");

  function roofPat(cx, cy, z0) {
    return (x, y, z) => {
      const row = Math.floor((z - z0) / 3.6), k = (z - z0) - row * 3.6;
      if (k < 1) return stoneD;
      const a = Math.atan2(y - cy, x - cx) * 8 / Math.PI + row * 0.5;
      return (a - Math.floor(a)) < 0.14 ? stoneD : stone;
    };
  }
  function house(S, cx, cy, h, wallH, roofH, door) {
    S.box(cx, cy, 3 + wallH / 2, h, h, wallH / 2, wall, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const u = x - cx;
        if (door) {
          const top = 14.5 - (u * u) * 0.12;
          if (Math.abs(u) < 5 && z < top) return Math.abs(u) > 3.8 || z > top - 1.3 ? cap : (Math.abs(u) < 0.6 ? blueD : blue);
        } else if (Math.abs(u) < 4 && z > 7 && z < 14) return Math.abs(u) > 2.8 || z > 13 || z < 8.2 || Math.abs(u) < 0.6 || Math.abs(z - 10.6) < 0.6 ? wood : yel;
      }
      if (nx > 0.5) {
        const u = y - cy;
        if (Math.abs(u) < 3.6 && z > 8 && z < 15) return Math.abs(u) > 2.4 || z > 14 || z < 9 || Math.abs(u) < 0.6 ? blue : yel;
      }
      return z > wallH + 1.4 ? cap : wall;
    });
    const z0 = 3 + wallH;
    S.cyl(cx, cy, z0, z0 + 2, h * 1.34, h * 1.34, cap);
    S.cyl(cx, cy, z0 + 2, z0 + 2 + roofH, h * 1.3, 2.4, stone, roofPat(cx, cy, z0 + 2));
    S.cyl(cx, cy, z0 + 2 + roofH, z0 + 4.4 + roofH, 3, 2.6, cap);
    S.cyl(cx, cy, z0 + 4.4 + roofH, z0 + 6.4 + roofH, 1.4, 1.4, stoneD);
    S.ell(cx, cy, z0 + 8 + roofH, 2.6, 2.6, 2.6, yel);
    return [cx, cy, z0 + 9 + roofH];
  }

  function build(t, S) {
    const ph = t * TAU / N;
    S.prism(0, 3, [[-27, -6], [-6, -27], [20, -22], [28, -2], [6, 27], [-22, 22]], ground, (x, y, z, nx, ny, nz) => (nz > 0.5 ? grass : ground));
    const a = house(S, 9, -13, 10, 22, 24, false);
    const b = house(S, -10, 7, 11, 18, 22, true);
    [b, a].forEach((p, i) => {
      const k = (t + i * 12) % 24;
      if (k < 12) S.spark(p, k < 3 || k > 8 ? 3 : 4, hex("#ffd84a"), hex("#fff6b8"));
    });
    S.dot([-7.5, 18.6, 9], hex("#ffd84a"), 1, 2);
    const flowers = [[-22, 18, red], [-18, 22, yel], [3, 18, pink], [9, 10, red], [15, 3, pink], [22, -4, yel], [-1, 22, red]];
    flowers.forEach(([x, y, m], i) => {
      const s = 1.5 * Math.sin(ph * 2 + i * 1.3);
      S.ell(x, y, 3.6, 2.6, 2.6, 2.2, grass);
      S.rod([x, y, 4], [x + s, y - s, 8], 0.7, 0.7, grass);
      S.ell(x + s, y - s, 8.6, 2.5, 2.5, 2.2, m);
      S.dot([x + s + 0.8, y - s + 0.8, 10.6], hex(m === yel ? "#c9602c" : "#ffd84a"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return trullo_house_iso;
},
function(){
const soft_rime_tree_iso = (() => {
  // 樹氷の木　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 41, OY = 57, K = 0.81;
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

  const ice = ramp("#d8ecff", 0.5), ice2 = ramp("#b9d6f6", 0.5), snow = ramp("#eef8ff", 0.42), pine = ramp("#24795a"), trunk = ramp("#8c5e40");
  const hollow = flat("#3c5484");

  function build(t, S) {
    const ph = t * TAU / N, sw = 0.9 * Math.sin(ph);
    // r: 右（風下）方向の量、f: 手前方向の量
    const P = (r, f, z) => [(r + f) * 0.7071, (f - r) * 0.7071, z];
    const blob = (r, f, z, a, b, c, mat) => { const p = P(r + sw * z / 50, f, z); S.ell(p[0], p[1], p[2], a, b, c, mat || ice); };
    S.ell(0, 0, 1, 24, 24, 4, snow);
    blob(12, 4, 3, 10, 10, 4, snow);
    S.cyl(0, 0, 0, 14, 4, 3, trunk);
    for (const [z, r] of [[8, 16], [20, 13], [32, 10], [43, 7]]) S.cyl(0, 0, z, z + 13, r, 0.6, pine);
    // 下から積み重なる氷の衣（右へ伸びる）
    const B = [
      [-10, 3, 10, 9, 8], [1, 8, 10, 9, 7], [10, -1, 11, 8, 7], [-3, -7, 12, 9, 7], [18, 2, 13, 6, 4.5],
      [-6, 5, 20, 9, 7], [5, 6, 19, 9, 7], [13, 0, 22, 8, 5.5], [21, 0, 23, 5, 3.5], [-4, -4, 23, 8, 7],
      [-1, 4, 30, 9, 8], [9, 2, 31, 8, 6], [17, -1, 33, 5.5, 3.8], [-5, -2, 33, 6, 6],
      [2, 2, 40, 8.5, 7.5], [10, 1, 42, 6.5, 4.6], [16, -1, 43, 4, 2.8],
      [1, 1, 49, 6.5, 6.5], [7, 0, 52, 5, 3.6], [12, -1, 53, 3, 2.2], [2, 0, 55, 3.6, 3.4]
    ];
    B.forEach(([r, f, z, a, c], i) => blob(r, f, z, a, a, c, i % 4 === 1 ? ice2 : (i % 4 === 3 ? snow : ice)));
    // 風下の氷のとげ
    for (const [r, z, l] of [[23, 13, 5], [25, 23, 5], [22, 33, 4], [19, 43, 4], [14, 53, 3]]) S.rod(P(r + sw * z / 50 - 1, 0, z), P(r + l + sw * z / 50, 0, z - 0.6), 1.4, 0.2, ice2);
    // のぞく針葉
    for (const [r, f, z] of [[-17, 6, 7], [-9, 12, 15], [8, 10, 26], [-9, 9, 27], [-7, 7, 39]]) {
      const p = P(r + sw * z / 50, f, z);
      S.cyl(p[0], p[1], p[2] - 2, p[2] + 3, 3.4, 0.4, pine);
    }
    // 怪物めいた窪みの目
    for (const r of [-2.5, 4.5]) {
      const p = P(r + sw * 0.8, 9, 42);
      S.dot(p, hollow[0], 3, 4, 12);
      S.dot([p[0], p[1], p[2] - 1], OUT, 2, 2, 14);
    }
    S.line(P(-1, 10, 35), P(4, 10, 36), hollow[0], 12);
    // きらめき
    const sp = [[-8, 12, 22], [14, 6, 24], [-2, 12, 12], [8, 9, 44], [-4, 6, 50], [6, 12, 32]];
    sp.forEach(([r, f, z], i) => {
      const k = (t + i * 8) % 24;
      if (k < 8) S.spark(P(r, f, z), k < 2 || k > 5 ? 1 : 2, WHITE, hex("#8ab8f0"));
    });
    // 流れる雪
    for (let k = 0; k < 14; k++) {
      const u = ((t * (k % 2 + 1) + k * 17) % N) / N;
      const p = P(-30 + u * 60, (k % 3) * 4 - 4, 4 + (k * 23) % 54 + 2 * Math.sin(ph * 2 + k));
      const q = S.at(p);
      S.pix(q[0], q[1], hex("#8ab8f0")); S.pix(q[0] - 1, q[1], hex("#b6d3f0"));
      if (k % 3 === 0) S.pix(q[0] - 2, q[1], hex("#b6d3f0"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return soft_rime_tree_iso;
},
function(){
const momo_dumpling_iso = (() => {
  // ヒマラヤ蒸し餃子モモ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.83;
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

  const bamboo = ramp("#e0b45c"), bambooD = ramp("#b07e32"), rim = ramp("#f4d488", 0.45), slat = ramp("#c4923f");
  const dough = ramp("#f7ead0", 0.36), pleat = ramp("#d8bc94", 0.4), bowl = ramp("#dce6f5", 0.45), sauce = ramp("#e0372e"), green = flat("#3f9a46"), oil = flat("#ffb04a");

  function momo(S, x, y, z) {
    S.ell(x, y, z + 3.4, 7.4, 7.4, 4.8, dough);
    S.cyl(x, y, z + 5.5, z + 12, 5.6, 0.9, dough, (lx, ly) => {
      const a = Math.atan2(ly - y, lx - x) * 8 / TAU;
      return a - Math.floor(a) < 0.3 ? pleat : dough;
    });
    S.ell(x, y, z + 12, 1.5, 1.5, 1.2, pleat);
  }

  function build(t, S) {
    const ph = t * TAU / N;
    // 蒸籠
    S.cyl(0, 0, 0, 11, 29, 29, bamboo, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return null;
      if (Math.abs(z - 5.5) < 0.8) return bambooD;
      const a = Math.atan2(y, x) * 12 / Math.PI;
      if (a - Math.floor(a) < 0.1 && z > 6 && z < 9) return bambooD;
      return z > 9.4 || z < 1.6 ? rim : bamboo;
    });
    S.cyl(0, 0, 0, 7, 28.4, 28.4, slat, (x, y) => ((x - y + 80) % 6 < 1.3 ? bambooD : slat));
    // 内側の奥の壁（縁の立ち上がり）
    for (let i = 0; i < 40; i++) {
      const a = Math.PI * (0.75 + i / 39);
      S.box(Math.cos(a) * 27.6, Math.sin(a) * 27.6, 9, 1.6, 1.6, 2, rim);
    }
    for (let i = 0; i < 44; i++) {
      const a = Math.PI * (-0.25 + i / 43);
      S.box(Math.cos(a) * 28, Math.sin(a) * 28, 10.2, 1.2, 1.2, 0.8, rim);
    }
    // 輪に並ぶモモ
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + Math.PI / 8;
      momo(S, Math.cos(a) * 18.5, Math.sin(a) * 18.5, 6.5);
    }
    // たれ
    S.cyl(0, 0, 7, 11.5, 8, 9.6, bowl, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) < 7.6 ? sauce : bowl));
    S.ell(-2, -2, 11.6, 2.4, 2.4, 0.8, ramp("#ff6a4a", 0.3));
    for (const [x, y, c] of [[3, 0, green], [-1, 4, green], [2, -3, oil], [-4, 2, oil], [4, 3, oil]]) S.dot([x, y, 12], c[0], 2, 1, 3);
    // 湯気
    [[-18, 6, 0], [-4, -16, 16], [16, -8, 32], [2, 2, 40], [-14, -8, 8]].forEach(([x, y, o], i) => {
      const u = ((t + o) % N) / N;
      const z = 22 + u * 20, r = u < 0.15 || u > 0.75 ? 0 : 1;
      for (let k = 0; k < 7; k++) {
        const q = S.at([x, y, z + k]);
        const xx = q[0] + Math.round(2.2 * Math.sin(k * 0.9 + ph * 2 + i));
        S.pix(xx, q[1], hex("#98a8cc"));
        if (r) S.pix(xx + 1, q[1], WHITE);
        if (r && k > 1 && k < 5) S.pix(xx - 1, q[1], hex("#a8b8da"));
      }
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return momo_dumpling_iso;
},
function(){
const seiryu_iso = (() => {
  // 青龍の神獣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 39, OY = 57, K = 0.73;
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

  const body = ramp("#1ba896"), bodyD = ramp("#11727a"), belly = ramp("#f2d79a", 0.42), gold = ramp("#ffd23f"), mane = ramp("#2a86e0");
  const cloudM = ramp("#e4efff", 0.4), pearl = ramp("#9adcff", 0.45), white = flat("#ffffff"), red = ramp("#e83a48");

  function cloud(S, p) {
    const [x, y, z] = p;
    S.ell(x, y, z, 7, 7, 4.5, cloudM);
    S.ell(x - 5, y + 5, z - 1, 5, 5, 3.2, cloudM);
    S.ell(x + 5, y - 5, z - 1, 5, 5, 3.2, cloudM);
  }

  function build(t, S) {
    const ph = t * TAU / N, d = 1.5 * Math.sin(ph);
    const P = (r, f, z) => [(r + f) * 0.7071, (f - r) * 0.7071, z];
    cloud(S, P(-19 + d, -10, 36));
    cloud(S, P(12 - d, 10, 2));
    const pt = u => P(-25 + 36 * u + 6 * Math.sin(u * TAU), 9 * Math.sin(u * TAU * 1.25 - ph) * (1 - u * 0.5),
      9 + 20 * u + 8 * Math.sin(u * TAU * 1.1 - ph) * (1 - u * 0.4));
    const n = 34, pts = [];
    for (let i = 0; i <= n; i++) pts.push(pt(i / n));
    // 尾の房
    const t0 = pts[0];
    for (const [dr, dz] of [[-7, 6], [-8, -1], [-5, -6]]) {
      const q = P(dr, 0, dz);
      S.rod(t0, [t0[0] + q[0], t0[1] + q[1], t0[2] + q[2]], 2.2, 0.3, gold);
    }
    // 胴（鱗と腹）
    for (let i = 0; i <= n; i++) {
      const r = 1.6 + Math.min(1, i / 11) * 3.8, p = pts[i];
      S.ell(p[0], p[1], p[2], r, r, r, body, (x, y, z, nx, ny, nz) => (nz < -0.05 ? belly : ((i % 3 === 0) ? bodyD : body)));
      if (i % 4 === 2 && i < n - 3) S.rod([p[0], p[1], p[2] + r - 0.6], [p[0] - 1.6, p[1] + 1.6, p[2] + r + 4], 1.8, 0.3, gold);
    }
    // 手足
    for (const i of [10, 25]) {
      const p = pts[i], q = P(3, 5, -9);
      const e = [p[0] + q[0], p[1] + q[1], p[2] + q[2]];
      S.rod([p[0], p[1], p[2] - 1], e, 2.4, 1.6, body);
      for (const a of [-2.6, 0, 2.6]) { const c = P(a, 2.5, -2.5); S.rod(e, [e[0] + c[0], e[1] + c[1], e[2] + c[2]], 0.9, 0.3, gold); }
    }
    // 頭
    const h = pts[n];
    S.group([h[0], h[1], h[2] + 2], Rz(0.12), () => {
      for (const [y, z] of [[5.5, 0], [-5.5, 0], [4, -4], [-4, -4], [0, 4]]) S.rod([-2, y * 0.6, z * 0.6], [-10, y * 1.5, z * 1.2 + 1], 3, 0.4, mane);
      S.ell(0, 0, 0, 7, 6.6, 6, body);
      S.ell(7.5, 0, -0.4, 5.4, 4.4, 3.4, body);
      S.ell(11.5, 0, 1, 2.2, 3.4, 2, body);
      S.ell(6.5, 0, -4.6, 5.4, 3.4, 1.6, belly);
      S.dot([11, 2.4, -2.6], red[2], 3, 1, 3);
      S.dot([9, 4, -2.8], white[0], 1, 2, 4);
      for (const sg of [-1, 1]) {
        S.dot([13.2, sg * 1.8, 2], OUT, 1, 1, 3);
        S.ell(3.6, sg * 4.6, 2.6, 2.4, 2.2, 2.4, ramp("#fff2a8", 0.3));
        S.ell(3.4, sg * 4.4, 5.4, 3.2, 2.2, 1.4, bodyD);
        S.rod([0, sg * 3.4, 5], [-8, sg * 7, 13], 1.7, 0.5, gold);
        S.rod([-4.6, sg * 5.3, 9.4], [-3.6, sg * 8, 14], 0.9, 0.4, gold);
        // ひげ
        let prev = [12, sg * 3, 0];
        for (let k = 1; k <= 12; k++) {
          const w = Math.sin(k * 0.55 - ph * 2 + sg) * 1.4;
          const cur = [12 - k * 0.6 + Math.sin(k * 0.3) * 4, sg * (3 + k * 0.9), k * 0.4 + w];
          S.line(prev, cur, hex("#fff2a8"), 2);
          prev = cur;
        }
      }
      S.dot([5.8, 5.4, 3], OUT, 2, 3, 6);
      S.dot([5.8, -3.8, 3.4], OUT, 2, 2, 6);
      S.dot([5.8, 5.4, 3], white[0], 1, 1, 7);
    });
    // 宝珠
    const o = P(23 + Math.sin(ph * 2) * 1.5, -2, 43 + 2 * Math.cos(ph * 2));
    for (let k = 0; k < 3; k++) {
      const a = -0.9 + k * 0.9, l = 11 + 2 * Math.sin(ph * 4 + k * 2), q = P(Math.sin(a) * l, 0, Math.cos(a) * l);
      S.rod(o, [o[0] + q[0], o[1] + q[1], o[2] + q[2]], 3.4, 0.3, k === 1 ? gold : ramp("#f08a28"));
    }
    S.ell(o[0], o[1], o[2], 5.6, 5.6, 5.6, pearl);
    S.dot([o[0], o[1] + 3, o[2] + 4], white[0], 2, 2, 6);
    for (let k = 0; k < 4; k++) {
      const a = ph * 2 + k * TAU / 4, q = P(Math.cos(a) * 9, 3, Math.sin(a) * 9);
      S.spark([o[0] + q[0], o[1] + q[1], o[2] + q[2]], k % 2 ? 1 : 0, WHITE, hex("#66d4ff"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return seiryu_iso;
},
function(){
const glass_slippers_iso = (() => {
  // ガラスの靴　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 52, K = 0.66;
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

  const glass = ramp("#8ad3ee", 0.45), glassD = ramp("#54a6d0", 0.5), glassL = ramp("#c4eefc", 0.35), inner = ramp("#3f86b4");
  const red = ramp("#c41d3e"), redD = ramp("#870f2e"), gold = ramp("#e9ac2c"), white = flat("#ffffff");

  // 靴1足分（+x がつま先）
  function shoe(S, sweep) {
    const band = m => (x, y, z) => {
      const v = x + z * 0.8 - sweep;
      return v > 0 && v < 3 ? white : (v >= 3 && v < 4.6 ? glassL : m);
    };
    // 細く高いかかと
    S.rod([-14, 0, 0], [-13, 0, 19], 1.4, 3.6, glassD, band(glassD));
    S.ell(-14, 0, 0.8, 2.4, 2.4, 1, glassD);
    // かかとから爪先へ下る甲と底
    S.chain([[-10, 0, 19], [-4, 0, 12], [2, 0, 6], [8, 0, 3.4]], 4.2, 3.4, glass, band(glass), 1.2);
    // 爪先（先を細く）
    S.ell(10, 0, 4.8, 8, 5.4, 4.6, glass, band(glass));
    S.rod([12, 0, 3.6], [23, 0, 2], 4, 0.8, glass, band(glass));
    S.chain([[1, 0, 4], [12, 0, 1.6], [22, 0, 1.4]], 2, 1, glassD, band(glassD), 1.4);
    // かかとの包みと履き口
    S.ell(-11, 0, 22, 6.6, 6, 5.6, glass, (x, y, z) => (z > 24 && Math.hypot(x + 9.6, y) < 5 ? inner : band(glass)(x, y, z)));
    S.chain([[-9, 0, 21], [-3, 0, 14], [4, 0, 8]], 3.6, 3.4, glass, band(glass), 1.2);
    let prev = null;
    for (let i = 0; i <= 20; i++) {
      const a = i / 20 * TAU, p = [-9.6 + Math.cos(a) * 5.8, Math.sin(a) * 4.8, 27 - Math.cos(a) * 1.8];
      if (prev) S.line(prev, p, hex("#ffffff"), 4);
      prev = p;
    }
    S.line([-15, 4.6, 24], [-12, 5.4, 19], hex("#ffffff"), 4);
    // リボン飾り
    for (const sg of [-1, 1]) S.ell(10, sg * 3, 10, 2.4, 2.8, 1.8, glassL);
    S.ell(10, 0, 10.4, 1.8, 1.8, 1.8, white);
  }

  function build(t, S) {
    const ph = t * TAU / N;
    // 台座
    S.box(0, 0, 2.5, 24, 24, 2.5, gold);
    S.box(0, 0, 6.5, 20, 20, 1.5, redD);
    S.box(0, 0, 10, 23, 23, 2.2, red, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 19.6 || Math.abs(y) > 19.6) ? gold : red));
    S.box(0, 0, 12, 18, 18, 1, red);
    for (const [x, y] of [[23, 23], [-23, 23], [23, -23]]) {
      const s = Math.sin(ph * 2 + x + y);
      S.ell(x, y, 11, 2.2, 2.2, 2.2, gold);
      S.cyl(x + s, y - s, 4, 10, 2.6, 0.8, gold);
    }
    const sweep = -28 + ((t * 2) % 96);
    S.group([-10, -13, 13], Rz(-0.5), () => shoe(S, sweep));
    S.group([8, 11, 13], Rz(-0.5), () => shoe(S, sweep - 6));
    const st = [[-20, -10, 40], [14, -20, 32], [-4, -18, 46], [-18, 16, 28], [22, 6, 30], [-22, -20, 24]];
    st.forEach((p, i) => {
      const k = (t + i * 8) % 24;
      if (k < 12) S.spark(p, [0, 1, 2, 3, 3, 2, 2, 1, 1, 0, 0, 0][k], WHITE, hex(i % 2 ? "#54a6d0" : "#e9ac2c"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return glass_slippers_iso;
},
function(){
const coconut_crab_iso = (() => {
  // ヤシガニ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.9;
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

  const shell = ramp("#5f55c4"), shellD = ramp("#453394"), claw = ramp("#7f86e8", 0.5), tip = ramp("#b4c4ff", 0.45);
  const nut = ramp("#a8682a"), nutD = ramp("#7a421a"), feel = ramp("#c25a32"), white = flat("#ffffff");

  function build(t, S) {
    const ph = t * TAU / N, bob = 0.8 * Math.sin(ph * 2);
    const beat = t % 16 < 8 ? [0, 1, 2, 3, 3, 2, 1, 0][t % 8] : 0;
    // 正面を画面手前（+x,+y の間）へ向ける。ローカル +x が正面、+y が左手側
    S.group([0, 0, 0], Rz(Math.PI / 4), () => {
      for (const s of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          const lift = 1.6 * Math.sin(ph * 2 + i * 2 + s);
          const a = [3 - i * 6, s * 10, 14], k = [7 - i * 10, s * 22, 20 + lift], f = [9 - i * 12, s * 27, 1 + Math.max(0, lift)];
          S.rod(a, k, 3.2, 2.6, i % 2 ? shellD : shell);
          S.ell(k[0], k[1], k[2], 2.8, 2.8, 2.8, tip);
          S.rod(k, f, 2.6, 0.7, i % 2 ? shell : shellD);
        }
      }
      // 腹と胸
      S.ell(-13, 0, 14 + bob, 11, 12, 9, shellD, (x, y, z) => ((x + 60) % 5 < 1 ? shellD : shell));
      S.ell(0, 0, 17 + bob, 12, 13.5, 11, shell, (x, y, z) => (Math.abs(y) < 0.7 && z > 24 ? shellD : (Math.sin(x * 1.7) * Math.cos(y * 1.3) > 0.82 && z > 20 ? tip : shell)));
      // 触角と目
      for (const s of [-1, 1]) {
        const w = 3 * Math.sin(ph * 3 + s);
        S.chain([[9, s * 3, 24 + bob], [13, s * 8, 34 + bob], [16 + w, s * 13 + w, 39 + Math.abs(w)]], 1.1, 0.8, feel, null, 0.8);
        S.ell(16 + w, s * 13 + w, 39 + Math.abs(w), 1.6, 1.6, 1.6, ramp("#f09050"));
        S.rod([8, s * 4, 22 + bob], [12, s * 5.4, 28 + bob], 1.8, 1.8, claw);
        S.ell(12.4, s * 5.6, 29 + bob, 2.8, 2.8, 2.8, flat("#251728"));
        S.dot([13.6, s * 6.2, 30.6 + bob], white[0], 1, 1, 4);
      }
      // 抱えた実
      S.ell(17, 0, 10 + bob, 9.4, 9.4, 9.4, nut, (x, y, z) => (Math.sin(x * 2.1 + z * 0.7) * Math.sin(y * 1.9 - z * 1.1) > 0.45 ? nutD : nut));
      for (const [y, z] of [[-2.6, 13], [2.6, 13], [0, 9.4]]) S.dot([26, y, z + bob], hex("#4a240e"), 2, 2, 6);
      // はさみ（実を左右から挟む）
      for (const s of [-1, 1]) {
        const e = [9, s * 17, 15 + bob], h = [18, s * 14, 13 + bob];
        S.rod([3, s * 9, 16 + bob], e, 4, 4, shell);
        S.ell(e[0], e[1], e[2], 4.4, 4.4, 4.4, shellD);
        S.rod(e, h, 4, 4.6, claw);
        S.ell(h[0], h[1], h[2], 6.4, 5.6, 6.6, claw);
        S.chain([[20, s * 14, 17 + bob], [26, s * 11, 19 + bob + beat], [28, s * 4, 17 + bob + beat * 1.4]], 3.6, 1.2, tip, null, 1.2);
        S.chain([[20, s * 13, 8 + bob], [26, s * 10, 4 + bob - beat * 0.3], [28, s * 4, 5 + bob - beat * 0.6]], 3, 1, claw, null, 1.2);
      }
    });
    if (beat === 0 && t % 16 < 8) {
      S.spark([4, 30, 30], 2, WHITE, hex("#7f86e8"));
      S.spark([30, 4, 30], 2, WHITE, hex("#7f86e8"));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return coconut_crab_iso;
},
function(){
const smores_iso = (() => {
  // 焼きマシュマロサンドのスモア　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // +x は画面右下、+y は画面左下、+z は上。
  const size = 80, N = 48, OX = 39, OY = 52, K = 0.8;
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

  const bis = ramp("#e8ad50"), bisE = ramp("#c4802c"), mal = ramp("#fbf0df", 0.34), toast = ramp("#d98f3c"), burnt = ramp("#8a4a18");
  const choc = ramp("#6e3620", 0.6), chocT = ramp("#8a4a2a"), hot = flat("#ffffff");

  function cracker(S, z, top) {
    S.box(0, 0, z + 3, 21, 21, 3, bis, (x, y, lz, nx, ny, nz) => {
      if (nz < 0.5) return (Math.floor((x + y + 60) / 3) % 3 === 0 && lz < z + 3.5) ? bisE : bis;
      if (Math.abs(x) > 18.6 || Math.abs(y) > 18.6) return bisE;
      if (top) {
        if (Math.abs(x) < 0.8) return bisE;
        for (const hx of [-11, -5, 5, 11]) for (const hy of [-12, -4, 4, 12]) if (Math.hypot(x - hx, y - hy) < 1.4) return burnt;
      }
      return bis;
    });
  }

  function build(t, S) {
    const ph = t * TAU / N, sq = Math.sin(ph);
    cracker(S, 0, false);
    // 板チョコ
    S.box(0, 0, 8, 19, 19, 2, choc, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs((x + 40) % 9.5) < 1 || Math.abs((y + 40) % 9.5) < 1) ? chocT : choc));
    // とろけるマシュマロ
    const toastPat = (cx, cy) => (x, y, z) => {
      const v = Math.sin(x * 0.55 + y * 0.21) + Math.sin(y * 0.6 - x * 0.17 + z * 0.4);
      if (z > 11 && v > 1.35) return burnt;
      return v > 0.75 ? toast : mal;
    };
    const zc = 15 + sq * 0.6;
    S.ell(0, 0, zc, 18, 18, 7.6 + sq * 0.6, mal, toastPat(0, 0));
    S.ell(13, 9, zc - 1.5, 8, 9, 5.6, mal, toastPat(13, 9));
    S.ell(-8, 14, zc - 2.5, 8, 8, 5, mal, toastPat(-8, 14));
    S.ell(14, -10, zc - 2, 8, 8, 5, mal, toastPat(14, -10));
    // 垂れるマシュマロと伸びるチョコ
    const L = 4 + 7 * Math.sin(t / N * Math.PI);
    S.rod([4, 21.5, zc - 2], [4, 22, zc - 3 - L], 3, 1.4, mal);
    S.ell(4, 22, zc - 4 - L, 2.6, 2.6, 3, mal);
    const M = 2 + 4 * (0.5 - 0.5 * Math.cos(ph + 2));
    S.rod([22, -2, 9], [22.5, -2, 7 - M], 2.4, 1.2, choc);
    S.ell(22.5, -2, 6.4 - M, 2.2, 2.2, 2.6, choc);
    S.dot([23, -1, 8 - M], hex("#c4785a"), 1, 2, 3);
    S.group([-1, -1, 22.5 + sq * 1.2], Rz(0.1), () => cracker(S, 0, true));
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % N) / N;
      if (u > 0.85) continue;
      for (let j = 0; j < 5; j++) {
        const q = S.at([-12 + k * 12, 6 - k * 9, 32 + u * 12 + j]);
        S.pix(q[0] + Math.round(1.6 * Math.sin(j + ph * 2 + k)), q[1], j < 3 ? WHITE : hex("#d8c4b0"));
      }
    }
    if (t % 24 < 8) S.spark([20, -20, 36], t % 24 < 4 ? 3 : 2, hex("#ffd86a"), hex("#e8ad50"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return smores_iso;
}
]);
