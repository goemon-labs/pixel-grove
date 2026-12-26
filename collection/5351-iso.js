window.pixelBatch("5351-iso",[
function(){
const papel_picado_iso = (() => {
  // 切り抜き紙の万国旗風飾り　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 57; K = 0.9;
  const post = ramp("#a86c3c"), stone = ramp("#8f8ca6"), rope = C("#c99a62"), ropeD = C("#8a5c3a");
  const FLOWER = [
    "....##....",
    ".##.##.##.",
    ".###..###.",
    "..#....#..",
    "##..##..##",
    "##..##..##",
    "..#....#..",
    ".###..###.",
    ".##.##.##.",
    "....##...."
  ];
  const BIRD = [
    "......##..",
    "#....#.##.",
    "##...####.",
    ".##..###..",
    ".#######..",
    "########..",
    "##.####...",
    "....##....",
    "....#.#...",
    "...##.##.."
  ];
  const FLAGS = [
    [-18, FLOWER, ramp("#e63b87", 0.5), flat("#ffe4f0"), flat("#ffa8cc"), 0],
    [0, BIRD, ramp("#22a7cf", 0.5), flat("#e8fcff"), flat("#8fe0f4"), 1.6],
    [18, FLOWER, ramp("#ffbe18", 0.5), flat("#fffbe0"), flat("#ffe680"), 3.2]
  ];
  const sag = x => 38 - 5 * Math.cos(x / 28 * Math.PI / 2);

  function still(S) {
    for (const x of [-28, 28]) {
      S.box(x, 0, 2, 4, 4, 2, stone);
      S.cyl(x, 0, 3, 40, 1.8, 1.6, post);
      S.ell(x, 0, 41, 2.6, 2.6, 2.6, ramp("#f0bd3c"));
    }
  }

  function build(t, S) {
    const a = t * TAU / N;
    for (let x = -28; x < 28; x += 2) {
      S.line([x, 0, sag(x) + 1], [x + 2, 0, sag(x + 2) + 1], rope, 2);
      S.line([x, 0, sag(x)], [x + 2, 0, sag(x + 2)], ropeD, 2);
    }
    for (const [cx, pat, r, hi, lo, ph] of FLAGS) {
      const top = Math.min(sag(cx - 7), sag(cx + 7)) - 0.5;
      const swing = 0.22 * Math.sin(a * 2 - ph);
      S.xf(Rx(swing), [cx, 0, top]);
      S.box(cx, 0, top - 11.5, 7.5, 0.9, 11.5, r, (x, y, z) => {
        const u = x - cx + 7.5, v = top - z;
        if (v > 20 && Math.abs((u % 5) - 2.5) > 23 - v) return null;
        if (u < 1.2 || v < 2) return r;
        const i = Math.floor(u - 2.5), j = Math.floor(v - 5);
        if (pat[j] && pat[j][i] === "#") return Math.sin(a * 3 - (i + j) / 4 - ph) > 0.6 ? lo : hi;
        if (v > 17.5 && v < 19 && Math.floor(u) % 4 === 1) return hi;
        return Math.sin(u / 2.4 + v / 7 - a * 2 + ph) < -0.88 ? [r[0], r[0], r[1], r[2], r[3]] : r;
      });
      S.xf(null);
    }
    const k = Math.floor(t / 4) % 6, pts = [[14, 26], [62, 40], [39, 66], [24, 55], [58, 22], [40, 14]];
    if (t % 4 < 3) S.spark(pts[k][0], pts[k][1], t % 4 === 1 ? 3 : 2, C("#fff6c2"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return papel_picado_iso;
},
function(){
const moai_statue_iso = (() => {
  // 海を見つめるモアイ像　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 59; K = 1;
  const STONE = ramp("#8b9096", 0.6), SHADE = ramp("#6c707c", 0.6), deep = ramp("#3f3f4e"), grass = ramp("#63ab42", 0.55), soil = ramp("#8a5a3a"), white = ramp("#e8edf6", 0.35);
  let cloud = 0;
  // 雲の影が斜めに横切る
  function stone(base) {
    return (x, y, z) => {
      const n = (Math.floor(x + 40) * 37 + Math.floor(y + 40) * 91 + Math.floor(z) * 53) % 31;
      let r = base;
      if (n === 0) r = [base[0], base[0], base[1], base[2], base[3]];
      if (n === 11) r = [base[1], base[2], base[3], base[4], base[4]];
      if (Math.abs(x - y - cloud + (z - 25) * 0.3) < 8) r = [r[0], r[0], r[1], r[2], r[3]];
      return r;
    };
  }

  function still(S) {
    S.cyl(0, 0, 0, 3, 20, 21, soil);
    S.cyl(0, 0, 3, 6, 21, 20, grass, (x, y, z) => ((Math.floor(x) * 7 + Math.floor(y) * 13 + 400) % 9 === 0 ? [grass[1], grass[2], grass[3], grass[4], grass[4]] : grass));
  }

  function build(t, S) {
    const a = t * TAU / N;
    cloud = -34 + t * 68 / N;
    const m = stone(STONE), d = stone(SHADE);
    // 肩と首
    S.vpr(5, 13, [[-13, -8], [13, -8], [14, 5], [9, 9], [-9, 9], [-14, 5]], STONE, m);
    S.vpr(13, 16, [[-9, -7], [9, -7], [9, 4], [-9, 4]], SHADE, d);
    // 頭（下あごが前に張り出す）
    S.vpr(16, 22, [[-10, -8], [10, -8], [10, 8], [6, 11], [-6, 11], [-10, 8]], STONE, m);
    S.vpr(22, 40, [[-10, -8], [10, -8], [10, 6], [-10, 6]], STONE, m);
    S.vpr(40, 46, [[-9, -7], [9, -7], [9, 8], [-9, 8]], STONE, m);
    // 眉の張り出し・眼窩・鼻・口・耳
    S.box(0, 7.5, 39.5, 10.5, 2.5, 2, STONE, m);
    for (const s of [-1, 1]) S.box(s * 5.5, 6, 34.5, 3.4, 0.8, 3.2, deep);
    S.hull([[1, 0, 0, 2.8], [-1, 0, 0, 2.8], [0, -1, 0, -5], [0, 0, 1, 38], [0, 0, -1, -25], [0, 1, 0.42, 25]], [0, 9, 31.5], 8, STONE, m);
    S.box(-3, 10, 26, 1.6, 2, 1.4, STONE, m);
    S.box(3, 10, 26, 1.6, 2, 1.4, STONE, m);
    S.box(0, 10.6, 22.4, 5.5, 0.8, 0.7, deep);
    S.box(0, 10.6, 20.6, 4.5, 1, 1.1, STONE, m);
    for (const s of [-1, 1]) {
      S.box(s * 10.8, -1, 31, 1.5, 2.6, 8, STONE, m);
      S.box(s * 12.2, -0.6, 32, 0.5, 1, 5, SHADE, d);
      // 白い目
      S.box(s * 5.5, 7, 34.5, 2.6, 0.6, 1.7, white);
      S.box(s * 5.3, 7.7, 34.5, 1, 0.4, 1.4, flat("#31405a"));
    }
    // 草むら
    for (let i = 0; i < 11; i++) {
      const g = -0.9 + i * 0.34, x = Math.cos(g) * 17.5, y = Math.sin(g) * 17.5;
      const lean = Math.sin(a * 2 - i * 0.7) * 1.6;
      S.line([x, y, 5], [x - 1 + lean, y + 1 - lean, 10 + i % 3], grass[3], 1);
      S.line([x, y, 5], [x + 2 + lean, y - lean, 9], grass[1], 1);
    }
    for (const [x, y] of [[-6, 17], [14, 9], [-16, 8]]) S.ell(x, y, 7, 1.6, 1.6, 1.4, ramp("#fff4a0", 0.3));
    const k = t % 24;
    if (k < 6) { const p = S.p(-5, 9, 35.5); S.spark(p[0], p[1], k < 2 || k > 3 ? 1 : 3, C("#c8f4ff")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return moai_statue_iso;
},
function(){
const terracotta_warrior_iso = (() => {
  // 兵士の陶像　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 62; K = 0.93;
  const clay = ramp("#917364"), pale = ramp("#b29686"), dark = ramp("#6e5248"), red = ramp("#8c4a38"), eye = flat("#251728");
  const earth = ramp("#a8865e");

  function still(S) {
    S.vpr(0, 3, [[-19, -9], [-9, -16], [11, -16], [19, -7], [19, 9], [9, 16], [-11, 16], [-19, 7]], earth, (x, y) => ((Math.floor(x) * 5 + Math.floor(y) * 11 + 600) % 13 === 0 ? [earth[1], earth[2], earth[3], earth[4], earth[4]] : earth));
    for (const s of [-1, 1]) {
      S.box(s * 5, 2.5, 5, 3.8, 6, 2, dark);
      S.box(s * 5, 7.5, 6, 3.4, 2, 2.4, clay);
      S.cyl(s * 5, 0, 6, 17, 3.2, 3.6, clay, (x, y, z) => (Math.floor(z) % 5 === 0 ? dark : clay));
    }
  }

  function build(t, S) {
    const a = t * TAU / N, by = Math.sin(a * 2) > 0.5 ? 1 : 0, lit = Math.floor(t / 2) % 24;
    // 裾
    S.cyl(0, 0, 14, 24, 12.5, 8.5, clay, (x, y, z) => {
      if (z < 15.5) return pale;
      const g = Math.atan2(y, x) * 11;
      return ((g % 5) + 5) % 5 < 1 ? dark : clay;
    });
    // 胴の札よろい
    S.vpr(23, 39 + by, [[-10, -6], [10, -6], [11, 4], [7, 7], [-7, 7], [-11, 4]], dark, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return pale;
      if (z < 25.5) return red;
      const u = x - y * (nx < -0.3 ? -1 : 1) * (Math.abs(nx) > 0.3 ? 1 : 0) + 20;
      const v = z - by - 25.5;
      const cx = Math.floor(u / 5), cz = Math.floor(v / 4.5);
      if (u - cx * 5 < 1 || v - cz * 4.5 < 1) return dark;
      if ((cx + cz * 4) % 16 === lit % 16) return flat("#fff0d4");
      if (Math.abs(u - cx * 5 - 3) < 0.7 && Math.abs(v - cz * 4.5 - 2.8) < 0.7) return dark;
      return v - cz * 4.5 > 3.3 ? pale : clay;
    });
    // 首・襟・頭
    S.cyl(0, 0, 38 + by, 43 + by, 3.6, 3.4, clay);
    S.cyl(0, 0, 38 + by, 40.5 + by, 6, 5, red);
    S.ell(0, 0, 49 + by, 7.6, 7.2, 8, pale, (x, y, z) => {
      const hz = z - by;
      if (hz > 53 - (y > 2 ? 0 : 5) || (y < -1 && hz > 45)) return (Math.floor(x + 20) % 3 === 0) ? clay : dark;
      return pale;
    });
    for (const s of [-1, 1]) {
      S.ell(s * 7.2, 0, 48 + by, 1.4, 1.8, 2.4, clay);
      S.box(s * 3, 7.1, 50 + by, 1, 0.5, 1.1, eye);
      S.box(s * 3, 6.8, 52.6 + by, 1.9, 0.7, 0.6, dark);
      S.box(s * 2.4, 7.3, 44.6 + by, 1.6, 0.4, 0.6, dark);
    }
    S.box(0, 7.6, 48 + by, 0.9, 1, 2.2, pale);
    S.box(0, 7, 43.2 + by, 1.6, 0.5, 0.5, red);
    // まげ
    S.ell(4.5, -1, 58 + by, 4.2, 3.8, 3.6, dark, (x) => (Math.floor(x + 20) % 3 === 0 ? clay : dark));
    S.cyl(3, -1, 54.6 + by, 56 + by, 3.2, 3.2, ramp("#b0533c"));
    // 腕と肩当て
    for (const s of [-1, 1]) {
      S.rod([s * 12, 0, 35 + by], [s * 15, 1, 27], 3.3, 2.9, clay);
      S.ell(s * 15, 1, 27, 3, 3, 3, clay);
      S.rod([s * 15, 1, 27], [s * 12, 7, 23], 2.9, 2.4, clay);
      S.ell(s * 11.6, 8, 22.6, 2.8, 2.8, 2.8, pale);
      S.hull([[s, 0, 0.7, 15.5 + 0.7 * (33 + by)], [-s, 0, 0, -9], [0, 1, 0, 5.5], [0, -1, 0, 5.5], [0, 0, 1, 39 + by], [0, 0, -1, -(31 + by)]], [s * 12.5, 0, 35 + by], 9, clay, (x, y, z) => {
        const v = z - by;
        if (lit >= 16 && lit % 2 === (s > 0 ? 1 : 0) && v > 34.5 && v < 37) return flat("#fff0d4");
        return Math.floor(v) % 3 === 0 ? dark : (v > 37.5 ? pale : clay);
      });
    }
    // 土ぼこり
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 11) % 24) / 24, side = i % 2 ? 1 : -1;
      const x = 40 + side * (17 + (i % 4) * 2 + p * 8), y = 71 - p * (7 + (i % 5) * 2);
      const c = C(p < 0.5 ? "#d8c09a" : "#b59a7a");
      S.fx(x, y, c, p < 0.55 ? 2 : 1, p < 0.3 ? 2 : 1);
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
return terracotta_warrior_iso;
},
function(){
const xmas_stocking_iso = (() => {
  // 暖炉の贈り物靴下　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 43; OY = 60; K = 0.96; N = 24;
  const RED = ramp("#d0292f", 0.55), WHITEW = ramp("#dfe4f2", 0.4), GREEN = ramp("#39874e"), FUR = ramp("#c4854a"), MUZ = ramp("#f4d9ac", 0.4), gold = ramp("#f0bd3c"), ink = flat("#251728");
  const snow = flat("#ffffff"), snowDim = flat("#d9c8ea"), trim = flat("#f6e27a");

  function build(t, S) {
    const a = t * TAU / 48, bob = Math.round(2.4 * Math.sin(a * 2) - 0.4), s = Math.floor(t / 8) % 3;
    // 飴の杖
    const cane = [[-7, 3, 36], [-7, 3, 57], [-7.5, 5, 60.5], [-8.5, 8, 61], [-9.5, 11, 59], [-10, 12, 55]];
    const red = ramp("#e12b34"), white = ramp("#fdf7f2", 0.35);
    S.chain(cane.map(p => [p[0] - 1, p[1], p[2] - bob]), 2.3, 2.3, [red, red, white, white], null, 1.3);
    // くま
    const bx = 3, by = 0, bz = 46 + bob;
    S.ell(bx, by, bz + 1, 9, 8, 8.4, FUR);
    S.ell(bx - 5.6, by + 4, bz + 8, 3.8, 3, 3.8, FUR);
    S.ell(bx + 7, by - 3, bz + 8, 3, 3.6, 3.8, FUR);
    S.ell(bx - 5.3, by + 6, bz + 8, 1.8, 1.4, 1.8, ramp("#f0b9a0", 0.35));
    S.ell(bx + 1.5, by + 7.6, bz - 1.5, 4.4, 2.8, 3.2, MUZ);
    S.ell(bx + 1.8, by + 10.4, bz, 1.7, 1.2, 1.3, ink);
    const blink = t % 24 >= 20 && t % 24 < 22;
    for (const ex of [-2.6, 5.4]) S.box(bx + ex, by + 7.9, bz + 3, 1.1, 0.7, blink ? 0.5 : 1.5, ink);
    S.line([bx + 1.8, by + 10.8, bz - 1], [bx + 1.8, by + 10.8, bz - 3.6], ink[0], 3);
    // 靴下の足
    const sock = (x, y, z) => {
      const g = (Math.floor(x + 2 * z) % 5 + 5) % 5;
      return g === 0 ? [RED[0], RED[0], RED[1], RED[2], RED[3]] : RED;
    };
    const flake = (u, v, on) => {
      const du = Math.abs(u), dv = Math.abs(v);
      if ((du < 0.8 && dv < 4) || (dv < 0.8 && du < 4) || (Math.abs(du - dv) < 0.9 && du < 3)) return on ? snow : snowDim;
      return null;
    };
    S.cyl(0, 0, 13, 38, 10.5, 11.5, RED, (x, y, z) => {
      const u = (Math.atan2(y, x) - 0.6) * 11;
      return flake(u + 1, z - 28, s === 0) || flake(u - 9, z - 24, s === 1) || flake(u + 11, z - 24, s === 2) || sock(x, y, z);
    });
    const toe = (x, y, z) => (y > 16 ? (Math.floor(x + y) % 4 === 0 ? [GREEN[0], GREEN[0], GREEN[1], GREEN[2], GREEN[3]] : GREEN) : y > 14.6 ? trim : sock(x, y, z));
    S.ell(0, -1, 13, 10.8, 11.2, 9.6, RED, (x, y, z) => (y < -6.5 && z < 17 ? GREEN : y < -5 && z < 18 ? trim : sock(x, y, z)));
    S.rod([0, 0, 12], [0, 17, 9.5], 9.8, 8.6, RED, (x, y, z) => sock(x, y, z));
    S.ell(0, 18, 9.5, 8.8, 9, 8.6, RED, toe);
    // 白い折り返し
    S.cyl(0, 0, 33, 42, 13, 13, WHITEW, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < 10 ? ramp("#6d1027") : WHITEW;
      const g = ((Math.atan2(y, x) * 13 % 8) + 8) % 8;
      if (z > 36 && z < 39 && g < 2.4) return RED;
      if (z > 35 && z < 37 && g > 2.4 && g < 4) return GREEN;
      return (Math.floor(x * 3 + z * 5) % 7 === 0) ? [WHITEW[0], WHITEW[0], WHITEW[1], WHITEW[2], WHITEW[3]] : WHITEW;
    });
    for (let i = 0; i < 14; i++) {
      const g = i / 14 * TAU;
      for (const z of [33.5, 41.5]) S.ell(Math.cos(g) * 12.4, Math.sin(g) * 12.4, z, 2.6, 2.6, 2.4, WHITEW);
    }
    // 前足と引っ掛け紐
    S.ell(-6, 11.5, 43.5 + bob * 0.4, 3.2, 3, 2.8, FUR);
    S.ell(10.5, 8, 43.5 + bob * 0.4, 3.2, 3, 2.8, FUR);
    S.chain([[13, -3, 40], [19, -5, 42], [19, -5, 35], [14, -3, 33]], 1.3, 1.3, gold);
    const sp = [[13, 20], [68, 44], [11, 40], [66, 22]], k = Math.floor(t / 6) % 4;
    if (t % 6 < 4) S.spark(sp[k][0], sp[k][1], t % 6 === 1 || t % 6 === 2 ? 3 : 1, C("#ffe27a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return xmas_stocking_iso;
},
function(){
const sarangi_iso = (() => {
  // 弓弾きサーランギ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 62; K = 1;
  const WOOD = ramp("#a44a22"), DEEP = ramp("#76301f"), SKIN = ramp("#e6c896", 0.45), bone = ramp("#fff0c8", 0.4), gold = ramp("#f0bd3c"), dk = ramp("#33161e", 0.3), stick = ramp("#c96d2c");
  const grain = r => (x, y, z) => ((Math.floor(x * 3 + z) % 11 + 11) % 11 === 0 ? [r[0], r[0], r[1], r[2], r[3]] : r);
  const oct = (hx, hy, c) => [[-hx + c, -hy], [hx - c, -hy], [hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c]];

  function still(S) {
    // くり抜いた一本木の胴
    S.vpr(0, 20, oct(15, 8, 3), WOOD, grain(WOOD));
    S.vpr(20, 25, oct(10, 7, 3), WOOD, grain(WOOD));
    S.vpr(25, 34, oct(13, 7.5, 3), WOOD, grain(WOOD));
    S.vpr(34, 52, oct(8, 5.5, 2), DEEP, grain(DEEP));
    S.box(0, 0, 54, 9, 6, 2.5, WOOD);
    S.box(0, 0, 57, 6, 4.5, 1, gold);
    // 皮の張った面・指板・駒
    S.box(0, 8.2, 9.5, 11.5, 0.6, 8.5, SKIN, (x, y, z) => (z > 17 || z < 2 ? gold : (Math.floor(x * 2 + z * 5) % 17 === 0 ? [SKIN[0], SKIN[1], SKIN[1], SKIN[2], SKIN[3]] : SKIN)));
    S.box(0, 7.6, 30, 5, 0.5, 9, dk);
    S.box(0, 5.8, 45, 4.5, 0.5, 8, dk);
    S.box(0, 9.3, 8, 6.5, 0.9, 1.6, bone);
    for (let i = 0; i < 4; i++) {
      const z = 38 + i * 4.4;
      for (const s of [-1, 1]) {
        S.rod([s * 7, 0, z + (s > 0 ? 1.5 : 0)], [s * 13, 0, z + (s > 0 ? 1.5 : 0)], 1.1, 1.1, stick);
        S.ell(s * 14, 0, z + (s > 0 ? 1.5 : 0), 2.2, 2.6, 2.2, bone);
      }
    }
  }

  function build(t, S) {
    const a = t * TAU / N, bow = Math.round(7 * Math.sin(a * 2)), moving = Math.abs(Math.cos(a * 2)) > 0.3;
    [-3.5, 0, 3.5].forEach((x, i) => {
      const d = moving ? ((t + i) % 2 ? 0.9 : -0.9) : 0;
      const c = C(i === 1 ? "#fff6c8" : "#d9d2e6");
      S.line([x, 7, 55], [x + d, 11, 30], c, 3);
      S.line([x + d, 11, 30], [x, 10.6, 9], c, 3);
    });
    // 弓
    const p0 = [-24 + bow, 14, 19], p1 = [20 + bow, 14, 25];
    S.rod(p0, p1, 0.8, 0.8, WHITE === 0 ? stick : ramp("#f4f0ff", 0.3));
    S.chain([p0, [-15 + bow, 14, 24.5], [-2 + bow, 14, 27.5], [11 + bow, 14, 27.5], p1], 1.3, 1.3, stick, null, 1);
    S.box(p0[0], 14, p0[2] + 1, 2, 1.6, 2.6, gold);
    S.box(p1[0], 14, p1[2] + 1, 1.8, 1.6, 2.6, dk);
    if (moving) {
      const k = t % 8, NOTE = ["...##", "...#.#", "...#..", "...#..", ".###..", "####..", ".##..."];
      S.art(9, 38 - k, NOTE, { "#": C("#ffd44a") });
      S.art(62, 30 - (k + 4) % 8, NOTE, { "#": C("#7fd8e8") });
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
return sarangi_iso;
},
function(){
const claves_iso = (() => {
  // 拍子を刻むクラベス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 52; K = 0.93;
  const ROSE = ramp("#ab3d22", 0.6), END = ramp("#d2622c"), CORE = ramp("#7b2420"), SKIN = ramp("#f5b488", 0.45), BL = ramp("#2d78b8"), YE = ramp("#e0981c");

  function stick(S, a, b) {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
    const at = k => [a[0] + d[0] * k / L, a[1] + d[1] * k / L, a[2] + d[2] * k / L];
    S.rod(a, b, 3.9, 3.9, ROSE);
    S.rod(at(9), at(11), 4.05, 4.05, CORE);
    S.rod(at(-0.6), at(0.2), 3.4, 3.4, END);
    S.rod(at(-0.9), at(-0.4), 1.4, 1.4, CORE);
    S.line([a[0] + d[0] * 0.08, a[1] + d[1] * 0.08, a[2] + d[2] * 0.08 + 3.6], [a[0] + d[0] * 0.5, a[1] + d[1] * 0.5, a[2] + d[2] * 0.5 + 3.6], C("#ffc58a"), 3);
  }
  function hand(S, p, dir, sleeve) { // dir: 腕が伸びる水平方向
    const [x, y, z] = p, n = [-dir[1], dir[0]];
    const q = (f, s, h) => [x + dir[0] * f + n[0] * s, y + dir[1] * f + n[1] * s, z + h];
    S.rod(q(6, 0, -5), q(15, 0, -9), 5.6, 6.2, sleeve);
    S.rod(q(5.5, 0, -4.8), q(7, 0, -5.4), 6, 6, ramp("#fff0d0", 0.35));
    S.chain([q(0, 0, -4), q(6, 0, -5)], 5, 4.4, SKIN);
    for (let i = -1; i <= 1; i++) S.chain([q(i * 3.2, -3.5, -4), q(i * 3.2, -5, 0), q(i * 3.2, -2, 3.6)], 1.7, 1.5, SKIN, null, 1.2);
    S.chain([q(1, 4, -3), q(-3, 4, 1.5)], 2.1, 1.8, SKIN, null, 1.2);
  }

  function build(t, S) {
    const k = t % 24;
    const lift = [0, 0, 1, 2, 4, 6, 8, 9, 10, 11, 11, 11, 11, 11, 11, 10, 10, 10, 11, 12, 11, 8, 4, 1][k];
    const A0 = [-23 - lift * 0.2, 0, 12], A1 = [23 - lift * 0.2, 0, 12];
    const B0 = [0, -23, 19.6 + lift * 1.3], B1 = [0, 23, 19.6 + lift * 1.3];
    stick(S, A1, A0);
    stick(S, B1, B0);
    hand(S, [14 - lift * 0.2, 0, 12], [1, 0], BL);
    hand(S, [0, 14, 19.6 + lift * 1.3], [0, 1], YE);
    if (k < 6) {
      const r = 6 + k * 2.6, c = S.p(0, 0, 18);
      for (let i = 0; i < 6; i++) {
        const g = -Math.PI / 2 + (i - 2.5) * 0.85;
        const x = c[0] + Math.cos(g) * r * 1.55, y = c[1] - 7 + Math.sin(g) * r * 1.05;
        const col = C(i % 2 ? "#ffd93d" : "#ff8fc0"), hi = C(i % 2 ? "#fff29a" : "#ffc4de");
        if (k < 4) S.art(x - 3, y - 3, ["...#...", "...#...", "..#o#..", "##ooo##", "..#o#..", "...#...", "...#..."], { "#": col, o: hi });
        else S.spark(x, y, 2, col, hi);
      }
      if (k < 3) S.spark(c[0], c[1] - 8, 5 - k, C("#fff29a"));
    } else {
      const q = (t % 12) / 12;
      S.spark(17, 26 - q * 5, 2, C("#ffd93d"));
      S.spark(62, 20 - q * 5, 2, C("#ff8fc0"));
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
return claves_iso;
},
function(){
const ocean_drum_iso = (() => {
  // 波音のオーシャンドラム　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 45; K = 0.92;
  const WOOD = ramp("#b8652b"), RIM = ramp("#dd8c3a"), DK = ramp("#5a2a1c"), brass = ramp("#ffe27a", 0.45);
  const sky = ramp("#bfeaf2", 0.3), sea = ramp("#4fb4d4", 0.4), foam = ramp("#eafcff", 0.3), sea2 = ramp("#7fd4e4", 0.4);
  const bead = [ramp("#7c88b0", 0.65), ramp("#59678c", 0.65)];

  function build(t, S) {
    const a = t * TAU / N, tilt = 0.17 * Math.sin(a), slosh = -Math.sin(a);
    // 画面の左右方向に傾ける
    const M = mul(Rz(-Math.PI / 4), mul(Ry(tilt), Rz(Math.PI / 4)));
    S.xf(M, [0, 0, 6]);
    S.cyl(0, 0, 0, 12, 26, 26, WOOD, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x, y);
        if (r > 22.5) return r > 24.8 ? WOOD : RIM;
        if (r > 21.4) return DK;
        const wave = Math.sin((x - y) / 5 + (x + y) / 3.2 - a * 2);
        if (x + y > 4 + 4 * Math.sin((x - y) / 8 + a * 2)) return wave > 0.6 ? sea2 : sea;
        if (Math.abs((x - y) - 4) < 1.6 && x + y < -12 && x + y > -28) return foam;
        return wave > 0.85 ? foam : sky;
      }
      const g = Math.atan2(y, x) * 26;
      if (z < 2 || z > 10) return DK;
      if (((g % 11) + 11) % 11 < 2.6 && z > 4 && z < 8) return brass;
      return ((g % 7) + 7) % 7 < 1 ? [WOOD[0], WOOD[0], WOOD[1], WOOD[2], WOOD[3]] : WOOD;
    });
    for (let i = 0; i < 34; i++) {
      const g = (i * 2.39996) % TAU, r = Math.sqrt((i + 0.5) / 34);
      const u = slosh * 8 + Math.cos(g) * r * (18 - 5 * Math.abs(slosh)) + Math.sin(a * 3 + i) * 0.6; // 画面の横方向
      let v = 3 + Math.sin(g) * r * 17 + Math.sin(u / 5 - a * 3) * 2.6 * Math.abs(Math.cos(a)) - Math.sin(g) * r * slosh * 2;
      let x = (v + u) * 0.707, y = (v - u) * 0.707;
      const d = Math.hypot(x, y);
      if (d > 19.6) { x *= 19.6 / d; y *= 19.6 / d; }
      S.ell(x, y, 13, 1.7, 1.7, 1.7, bead[i % 3 ? 0 : 1]);
    }
    S.xf(null);
    if (Math.abs(Math.cos(a)) > 0.55) {
      const dir = Math.cos(a) > 0 ? 1 : -1, c = C("#4fb4d4");
      for (let k = 0; k < 2; k++) {
        const x = 40 + dir * (13 + k * 7), y = 12 + k * 3;
        for (let j = -3; j <= 3; j++) S.fx(x + j, y - Math.round((9 - j * j) / 4), c, 1, 2);
      }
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
return ocean_drum_iso;
},
function(){
const reed_organ_iso = (() => {
  // 足踏みオルガン　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 56; K = 0.89;
  const AMB = ramp("#a85420", 0.58), LIGHT = ramp("#d07a2c"), DARK = ramp("#4a2016", 0.4), ivory = ramp("#fffaf0", 0.35), black = ramp("#2a1c30", 0.3), gold = ramp("#f0bd3c"), cloth = ramp("#8c2f3a"), cloth2 = ramp("#5e1b2e"), pedal = ramp("#8a5030"), redc = flat("#d0292f"), white = ramp("#e8e2ee", 0.4);
  const wood = r => (x, y, z) => (((Math.floor(z * 3 + Math.floor(x / 7)) % 5) + 5) % 5 === 0 ? [r[0], r[0], r[1], r[2], r[3]] : r);

  function still(S) {
    // 下の胴と脚
    for (const s of [-1, 1]) S.box(s * 20, 0, 2, 4, 9, 2, DARK);
    S.box(0, -1, 14, 23, 7, 11, AMB, wood(AMB));
    for (const s of [-1, 1]) {
      S.box(s * 11, 6.3, 17, 8.5, 0.5, 6, cloth, (x, y, z) => ((((Math.floor(x + z) % 4) + 4) % 4 === 0 || ((Math.floor(x - z) % 4) + 4) % 4 === 0) ? cloth : cloth2));
      S.box(s * 11, 6.6, 23.4, 9, 0.5, 0.7, gold);
      S.box(s * 22, 6, 14, 1.5, 1, 11, LIGHT);
    }
    // 鍵盤の台
    S.box(0, 3, 26.5, 25, 11, 1.8, LIGHT);
    for (const s of [-1, 1]) S.box(s * 24, 4, 30, 1.6, 10, 2.4, AMB);
    // 上の箱と飾り屋根
    S.box(0, -4, 37, 23, 5, 9, AMB, wood(AMB));
    S.box(0, -4, 47, 25, 6.5, 1.4, LIGHT);
    S.fpr(-6, -2, [[-16, 48], [16, 48], [9, 52], [-9, 52]], AMB, wood(AMB));
    S.fpr(-5.5, -1.5, [[-6, 52], [6, 52], [0, 56]], LIGHT);
    S.box(0, -1.6, 50, 2, 0.6, 1.4, gold);
  }

  function build(t, S) {
    const beat = Math.floor(t / 6) % 8, left = Math.floor(t / 6) % 2 === 0;
    const down = [[1, 4], [2, 6], [0, 5], [3, 7], [1, 6], [4, 8], [2, 5], [0, 4]][beat];
    for (let i = 0; i < 6; i++) {
      const x = -17.5 + i * 7, pulled = (i + beat) % 5 === 0;
      S.rod([x, 0, 40], [x, pulled ? 5 : 2.6, 40], 1.3, 1.3, DARK);
      S.rod([x, pulled ? 4.6 : 2.2, 40], [x, pulled ? 6.4 : 4, 40], 2.6, 2.6, white);
      S.ell(x, pulled ? 6.6 : 4.2, 40, 1, 0.6, 1, pulled ? redc : DARK);
    }
    for (let i = 0; i < 11; i++) {
      const x = -22 + i * 4.4, d = down.includes(i) ? 1.4 : 0;
      S.box(x, 8.5, 29.2 - d, 1.9, 5.5, 0.9, ivory);
    }
    for (let i = 0; i < 10; i++) {
      if (i % 7 === 2 || i % 7 === 6) continue;
      const d = down.includes(i) && !down.includes(i + 1) ? 0.4 : 0;
      S.box(-19.8 + i * 4.4, 6, 30.6 - d, 1.1, 3, 1, black);
    }
    [[-9, left], [9, !left]].forEach(([x, on]) => {
      const drop = on ? 0.6 : 4.4;
      S.hull([[1, 0, 0, x + 4.5], [-1, 0, 0, 4.5 - x], [0, -1, 0, -6], [0, 1, 0, 17], [0, (drop + 0.0) / 11, 1, 2.2 + drop + 6 * drop / 11], [0, 0, -1, 0]], [x, 11.5, 3], 9, pedal, (px0) => (((Math.floor(px0 + 40) % 3) === 0) ? DARK : pedal));
      S.box(x, 16.6, 1.8, 4.6, 0.7, 1, gold);
    });
    const k = t % 24, NOTE = ["...##", "...#.#", "...#..", ".###..", "####..", ".##..."];
    S.art(6 - Math.sin(k / 4), 22 - k * 0.4, NOTE, { "#": C("#ff8fc0") });
    S.art(68 + Math.sin(k / 4), 22 - ((k + 12) % 24) * 0.4, NOTE, { "#": C("#7fd8e8") });
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return reed_organ_iso;
},
function(){
const transform_robot_iso = (() => {
  // 変形する車ロボ玩具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 59; K = 0.83;
  const BLUE = ramp("#2b6fe0", 0.6), SIL = ramp("#c3cbdc", 0.55), RD = ramp("#d0292f"), TIRE = ramp("#2d3144", 0.5), YEL = ramp("#ffd93d"), GLASS = ramp("#8fe4ff", 0.4), NAVY = ramp("#132a6b", 0.4), cyan = flat("#7ffcff"), white = flat("#ffffff");

  function build(t, S) {
    let p = 1;
    if (t >= 18 && t < 26) p = 1 - (t - 17) / 8;
    else if (t >= 26 && t < 38) p = 0;
    else if (t >= 38) p = (t - 37) / 11;
    p = Math.round(p * 6) / 6;
    const L = (a, b) => a.map((v, i) => v + (b[i] - v) * p);
    const hover = p === 1 && t % 24 < 12 ? 1 : 0;
    const pose = p === 1 && t % 24 >= 6 && t % 24 < 18;
    const block = (car, bot, mat, pat) => {
      const [x, y, z, hx, hy, hz] = L(car, bot);
      S.box(x, y, z, hx, hy, hz, mat, pat && ((lx, ly, lz, nx, ny, nz) => pat(lx - x, ly - y, lz - z, nx, ny, nz, hx, hy, hz)));
      return [x, y, z, hx, hy, hz];
    };
    const wheel = (car, bot) => {
      const [x, y, z] = L(car, bot), s = x < 0 ? -1 : 1, g = t * TAU / 24;
      S.rod([x - s * 2.6, y, z], [x + s * 2.6, y, z], 6, 6, TIRE, (lx, ly, lz, nx, ny, nz) => {
        if (Math.abs(nz) < 0.5) return TIRE;
        const r = Math.hypot(lx, ly);
        if (r < 1.2) return YEL;
        if (r < 3.4) return Math.abs(Math.cos(Math.atan2(ly, lx) - g)) > 0.93 ? TIRE : SIL;
        return TIRE;
      });
    };
    // 脚と足
    for (const s of [-1, 1]) {
      block([s * 6.2, -14, 9, 5.8, 8, 4.5], [s * 5.5, 0, 14, 4.2, 4.5, 9], BLUE, (x, y, z, nx, ny, nz, hx) => (Math.abs(x) < 1.6 && (ny > 0.5 || nz > 0.5) ? SIL : BLUE));
      block([s * 6.2, -21, 7, 5.6, 2, 2.6], [s * 6.5, 2, 3, 5, 7, 3], RD);
    }
    block([0, -2, 7, 11, 12, 2], [0, 0, 26, 9, 6, 3], RD, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x) < 2.5 ? YEL : RD));
    // 胴（車の屋根と窓）
    block([0, -3, 17, 10, 9, 5.5], [0, 0, 37, 11.5, 7, 9], BLUE, (x, y, z, nx, ny, nz, hx, hy, hz) => {
      if (p < 0.5) {
        if (nz > 0.5) return BLUE;
        return Math.abs(x + y * 0) < hx - 1.4 && z > -2 && z < hz - 1 && !(ny > 0.5 && Math.abs(x) < 0.8) && !(nx > 0.5 && Math.abs(y) < 0.8) && !(nx > 0.5 && Math.abs(y) > hy - 1.4) ? GLASS : BLUE;
      }
      if (ny < 0.5) return BLUE;
      if (Math.abs(x) < 2.4 && z > 1.5 && z < 6.5) return YEL;
      if (Math.abs(x) > 3.5 && Math.abs(x) < 9.5 && z > 1 && z < 7) return GLASS;
      if (z < -2 && Math.floor(z + 20) % 2 === 0 && Math.abs(x) < 6) return SIL;
      return BLUE;
    });
    // 頭
    if (p > 0.2) {
      const h = block([0, -3, 14, 4, 4, 3], [0, 0, 52 + hover, 6.5, 5.5, 5.5], BLUE, (x, y, z, nx, ny) => {
        if (ny < 0.5) return BLUE;
        if (z > -0.5 && z < 2 && Math.abs(x) > 0.8 && Math.abs(x) < 5) return cyan;
        if (z < -0.5 && Math.abs(x) < 4) return Math.floor(z + 10) % 2 === 0 ? SIL : NAVY;
        return Math.abs(x) < 5.5 && z < 3 ? SIL : BLUE;
      });
      if (p > 0.5) {
        S.box(h[0], h[1] + 4.5, h[2] + 7, 1.2, 0.8, 2.5, YEL);
        for (const s of [-1, 1]) S.rod([s * 5, h[1] + 2, h[2] + 4], [s * 10, h[1] + 2, h[2] + 10], 1.4, 0.4, YEL);
      }
    }
    // 腕と手（車のときはボンネット）
    for (const s of [-1, 1]) {
      const up = pose && s > 0;
      block([s * 6, 13, 9, 5.8, 8, 4.5], up ? [17, 0, 46, 3.5, 4, 9] : [s * 16, 0, 33 + hover, 3.6, 4, 9], BLUE, (x, y, z, nx, ny, nz, hx, hy) => {
        if (p < 0.5) return nz > 0.5 && Math.abs(x + s * 2.2) < 1.6 ? RD : BLUE;
        return up ? (z > 5 ? SIL : BLUE) : (z < -5 ? SIL : BLUE);
      });
      block([s * 7, 21.5, 7.5, 3.4, 1.4, 2], up ? [17, 0, 58, 3, 3, 3] : [s * 16.5, 1, 20.5 + hover, 3, 3, 3], p < 0.5 ? YEL : SIL);
    }
    if (p < 0.5) {
      block([0, 21.5, 6, 3, 1, 1.6], [0, 0, 0, 1, 1, 1], SIL);
      block([0, -23, 9, 9, 1, 1.4], [0, 0, 0, 1, 1, 1], RD);
    }
    wheel([-13, 12, 6], [-15.5, -3, 44]);
    wheel([13, 12, 6], [15.5, -3, 44]);
    wheel([-13, -13, 6], [-10, -5, 11]);
    wheel([13, -13, 6], [10, -5, 11]);
    if (p > 0 && p < 1) {
      const s = t % 2 ? 3 : 2;
      S.spark(12, 22, s, C("#ffd93d")); S.spark(68, 38, 5 - s, C("#7ffcff")); S.spark(36, 70, s, WHITE);
      for (let j = 0; j < 6; j++) { S.fx(7 + j, 36 + Math.floor(j / 2), C("#ffd93d")); S.fx(72 - j, 24 + Math.floor(j / 2), C("#ffd93d")); }
    }
    if (pose) S.spark(68, 9, t % 6 < 3 ? 3 : 2, C("#fff29a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return transform_robot_iso;
},
function(){
const stacking_cups_iso = (() => {
  // 入れ子の積みコップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25 / 0.975, LY = 0.5 / 0.975, LZ = 0.8 / 0.975;
  const shade = l => l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let OX = 40, OY = 56, K = 1, N = 48;
  let prims = [], over = [], lines = [], curM = null, curT = null, nid = 1;

  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const v = ap(curM, [x, y, z]);
    return [v[0] + curT[0], v[1] + curT[1], v[2] + curT[2]];
  }
  const scr = w => [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])];
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = nid++;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function polyPlanes(pts, a0, a1) { // 凸多角形を2軸平面に取り、各辺の外向き平面を作る
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < n; i++) {
      const p = P[i], q = P[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const v = [0, 0, 0, (ey * p[0] - ex * p[1]) / l];
      v[a0] = ey / l; v[a1] = -ex / l;
      out.push(v[0], v[1], v[2], v[3]);
    }
    return out;
  }
  function prism(pts, lo, hi, axis, mat, pat) { // axis: 押し出す軸
    const a0 = axis === 0 ? 1 : 0, a1 = axis === 2 ? 1 : 2;
    const pl = polyPlanes(pts, a0, a1);
    const up = [0, 0, 0, hi], dn = [0, 0, 0, -lo];
    up[axis] = 1; dn[axis] = -1;
    pl.push(...up, ...dn);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const c = [0, 0, 0];
    c[a0] = (x0 + x1) / 2; c[a1] = (y0 + y1) / 2; c[axis] = (lo + hi) / 2;
    add(0, { pl, c, r: Math.hypot(x1 - x0, y1 - y0, hi - lo) / 2, mat, pat });
  }

  const S = {
    xf(M, pivot, T) { // pivotを中心に回し、Tだけ平行移動する
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // pts は yz
    hull(planes, c, r, mat, pat) { // planes: [nx,ny,nz,d] の並び
      const pl = [];
      for (const p of planes) { const l = Math.hypot(p[0], p[1], p[2]); pl.push(p[0] / l, p[1] / l, p[2] / l, p[3] / l); }
      add(0, { pl, c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]);
      u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT;
      curT = world(a[0], a[1], a[2]);
      curM = oM ? mul(oM, M) : M;
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    line(a, b, color, bias, wide) { // 立体に隠れる細線（弦・ひも）
      lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, bias || 0, wide || 1]);
    },
    p(x, y, z) { const v = scr(world(x, y, z)); return [Math.round(v[0]), Math.round(v[1])]; },
    fx(x, y, c, w, h) { over.push([0, Math.round(x), Math.round(y), c, w || 1, h || 1]); },
    spark(x, y, r, c1, c2) { over.push([1, Math.round(x), Math.round(y), r, c1 || WHITE, c2 || WHITE]); },
    art(x, y, rows, map) { over.push([2, Math.round(x), Math.round(y), rows, map]); }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * E;
        if (D < 0 || A < 0) return false;
        const sq = Math.sqrt(D); lo = (-B - sq) / A; hi = (-B + sq) / A;
      } else if (E > 0) return false;
      let cap = 0;
      if (Math.abs(dz) > 1e-9) {
        let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
        if (za > lo) lo = za;
        if (zb <= hi) { hi = zb; cap = dz > 0 ? 1 : -1; }
      } else if (oz < q[2] || oz > q[3]) return false;
      if (hi < lo) return false;
      s = hi;
      if (cap) { hnx = 0; hny = 0; hnz = cap; }
      else {
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(b[0] - rx)), xb = Math.min(size - 3, Math.ceil(b[0] + rx));
      const ya = Math.max(2, Math.floor(b[1] - ry)), yb = Math.min(size - 3, Math.ceil(b[1] + ry));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (col[i] && dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    for (const [a, b, color, bias, wide] of lines) {
      const p = scr(a), q = scr(b), da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, d = da + (db - da) * k + bias;
        const x0 = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k);
        for (let w = 0; w < wide; w++) {
          const x = x0 + w;
          if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
          const i = y * size + x;
          if (col[i] && d < dep[i]) continue;
          col[i] = color; lin[i] = color; dep[i] = d; oid[i] = -1;
        }
      }
    }
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      let edge = false;
      if (o > 0) {
        for (const j of [i - 1, i + 1, i - size, i + size]) {
          if (col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d) { edge = true; break; }
        }
      }
      px[i] = edge ? lin[i] : col[i];
    }
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i] && (col[i - 1] || col[i + 1] || col[i - size] || col[i + size])) px[i] = OUT;
      }
    }
    for (const o of over) {
      const [kind, x, y] = o;
      if (kind === 0) {
        for (let j = 0; j < o[5]; j++) for (let i = 0; i < o[4]; i++) put(x + i, y + j, o[3]);
      } else if (kind === 1) {
        const r = o[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[4] : o[5];
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const rows = o[3], map = o[4];
        const on = (i, j) => j >= 0 && j < rows.length && i >= 0 && i < rows[j].length && map[rows[j][i]] !== undefined;
        for (let j = -1; j <= rows.length; j++) {
          for (let i = -1; i <= rows[0].length; i++) {
            if (on(i, j)) put(x + i, y + j, map[rows[j][i]]);
            else if (on(i - 1, j) || on(i + 1, j) || on(i, j - 1) || on(i, j + 1)) put(x + i, y + j, OUT);
          }
        }
      }
    }
  }

  let base = null;
  const cache = [];
  function render(t) {
    prims = []; over = []; lines = []; curM = null; curT = null;
    if (!base) {
      col.fill(0); dep.fill(0); oid.fill(0); lin.fill(0); nid = 1;
      if (typeof still === "function") { still(S); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), nid };
      prims = []; over = []; lines = []; curM = null; curT = null;
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid); nid = base.nid;
    build(t, S);
    raster();
    compose();
  }

  OX = 40; OY = 61; K = 0.84;
  const CUPS = ["#ef4a48", "#ffa02a", "#ffda2e", "#52c454", "#3f9cee"].map(h => ramp(h, 0.55));
  const YB = ramp("#ffd93d", 0.45), BEAK = ramp("#f07818"), eye = flat("#251728"), cream = flat("#fff6e0");
  const STAR = ["..#..", "#####", ".###.", ".#.#."];

  function build(t, S) {
    const R = [20, 17.2, 14.4, 11.6, 9], H = [12, 11, 10, 9, 9];
    const tower = [], prog = [0, 0, 0, 0, 0];
    let top = 0;
    for (let i = 0; i < 5; i++) { tower.push(top); top += H[i] - 1; }
    const nest = [0, 3, 6, 9, 12];
    for (let i = 0; i < 5; i++) {
      let q = 0;
      if (t >= 16 && t < 32) q = Math.min(1, Math.max(0, (t - 16 - (4 - i)) / 7));
      else if (t >= 32 && t < 38) q = 1;
      else if (t >= 38) q = 1 - Math.min(1, Math.max(0, (t - 38 - i) / 6));
      prog[i] = q;
    }
    const cupZ = i => tower[i] + (nest[i] - tower[i]) * prog[i] * prog[i];
    for (let i = 0; i < 5; i++) {
      const z = cupZ(i), w = Math.sin(prog[i] * Math.PI) * (i % 2 ? 4.5 : -4.5), r = CUPS[i], h = H[i];
      // 画面の横方向へ揺れる
      S.cyl(w, -w, z, z + h, R[i], R[i] - 2.2, r, (x, y, lz, nx, ny, nz) => {
        const v = lz - z;
        if (nz > 0.5) return Math.hypot(x - w, y + w) > R[i] - 4 ? [r[1], r[2], r[3], r[4], r[4]] : r;
        if (v < 1.8) return [r[1], r[2], r[3], r[4], r[4]];
        return r;
      });
      const rr = R[i] - 1.2, s = S.p(w + rr * 0.707, -w + rr * 0.707, z + h / 2);
      if (prog[i] < 0.05 || prog[i] > 0.95 && i === 0) {
        STAR.forEach((row, j) => { for (let c = 0; c < 5; c++) if (row[c] === "#") S.fx(s[0] - 2 + c, s[1] - 2 + j, cream[0]); });
      }
    }
    const hop = t < 16 ? Math.round(Math.abs(Math.sin(t * Math.PI / 8)) * 4) : 0;
    let z = cupZ(4) + H[4] + 5 + hop;
    if (t >= 16 && t < 30) z += Math.sin((t - 16) / 14 * Math.PI) * 7;
    const flap = (t % 4 < 2) && (hop > 1 || (t >= 16 && t < 30) || t >= 38);
    S.ell(0, 0, z, 6, 6, 5.4, YB);
    S.ell(1.5, 1.5, z + 5, 4.6, 4.6, 4.4, YB);
    S.rod([3, 5, z + 4.6], [3.8, 9.5, z + 3.8], 2, 0.3, BEAK);
    S.ell(5.6, 2.8, z + 6.4, 1.2, 1.2, 1.4, eye);
    S.ell(1.2, 5.8, z + 6.4, 1.2, 1.2, 1.4, eye);
    S.rod([-4, -4, z], [-8, -8, z + 4], 2.6, 0.6, YB);
    const wing = ramp("#f5b81c", 0.5);
    for (const s of [-1, 1]) {
      if (flap) S.rod([s * 4.5, -s * 4.5, z + 1], [s * 9, -s * 9, z + 7], 2.6, 1, wing);
      else S.ell(s * 4.4, -s * 4.4, z - 0.5, 2.6, 2.6, 2.6, wing);
    }
    if (t < 16) { const c = S.p(1.5, 1.5, z + 10); S.fx(c[0], c[1] - 1, BEAK[2], 1, 2); }
    if (t >= 30 && t < 36) { S.spark(12, 44, 2, C("#ffd93d")); S.spark(68, 38, 3, C("#ff8fc0")); S.spark(16, 58, 1, C("#7fd8e8")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return stacking_cups_iso;
}
]);
