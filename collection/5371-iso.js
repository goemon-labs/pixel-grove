window.pixelBatch("5371-iso",[
function(){
const flower_footsteps_iso = (() => {
  // 足跡に咲く花道　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 40; K = 0.79;
  const TOP = ramp("#2e6a48", 0.5), TOP2 = ramp("#3c7e4c", 0.5), SOIL = ramp("#7a4a30", 0.55), SOIL2 = ramp("#5a3424", 0.5), leaf = ramp("#56b447", 0.5);
  const PET = ["#ff6fa8", "#ffc93c", "#9c78f0", "#eeeaf8", "#ff7a4c", "#4aa4f0"].map(h => ramp(h, 0.4));
  const HEART = ramp("#ffc020", 0.45), HEART2 = ramp("#c8641c", 0.45);
  const HALO = ramp("#b8a040"), SPECK = [TOP2[1], TOP2[2], TOP2[3], TOP2[4], TOP2[4]];
  const PALE = [flat("#ffffff"), flat("#fff8c0"), flat("#ffe060"), flat("#f0a830")];
  // 足跡は床の上を順に進み、その脇に花が咲く
  const STEPS = [[14, 8, 3.5], [7, 11, 2.6], [-2, 3, 4.1], [-10, 5, 3.3], [-7, -7, 5.0], [1, -12, 6.1]];
  const FLOWERS = [[16, -6, 0], [8, 17, 1], [-11, 15, 2], [-15, -3, 3], [-14, -14, 4], [11, -15, 5]];

  function build(t, S) {
    S.box(0, 0, -4, 22, 22, 4, SOIL, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        for (let i = 0; i < 6; i++) {
          const age = (t - i * 8 + 48) % 48;
          if (age >= 30) continue;
          const [sx, sy, g] = STEPS[i], c = Math.cos(g), s = Math.sin(g);
          const u = (x - sx) * c + (y - sy) * s, v = -(x - sx) * s + (y - sy) * c;
          const d = Math.min(Math.hypot((u - 2) / 4.6, v / 3.4), Math.hypot((u + 4.6) / 2.6, v / 2.6));
          if (d <= 1) {
            if (age >= 23 && (Math.floor(x + 40) + Math.floor(y + 40)) % 2 === 0) continue;
            const p = age < 4 ? 0 : age < 16 ? 1 : 2;
            return PALE[d < 0.6 ? p : p + 1];
          }
          if (d <= 1.22 && age < 23) return HALO;
        }
        return (Math.floor(x + 40) * 7 + Math.floor(y + 40) * 13) % 23 === 0 ? SPECK : TOP;
      }
      return z > -1.8 ? TOP2 : (Math.floor(x * 3 + y * 5 + z * 7 + 500) % 17 === 0 ? SOIL2 : SOIL);
    });
    for (let i = 0; i < 6; i++) {
      const age = (t - i * 8 + 48) % 48;
      if (age < 8) { const q = S.p(STEPS[i][0], STEPS[i][1], 8); S.spark(q[0] + 5, q[1], age < 4 ? 3 : 2, C("#ffd93d")); }
    }
    for (const [x, y, i] of FLOWERS) {
      const age = (t - i * 8 - 5 + 96) % 48;
      if (age >= 40) { S.ell(x, y, 1, 2.2, 2.2, 1.6, leaf); continue; }
      const size = age < 2 ? 0.35 : age < 4 ? 0.7 : age < 6 ? 1.15 : age < 32 ? 1 : age < 36 ? 0.75 : 0.45;
      const h = 11 * size, sway = Math.sin(t * TAU / 24 + i);
      const top = [x + sway, y - sway, h];
      S.line([x, y, 0], top, leaf[2], 1, 2);
      for (const d of [-1, 1]) S.ell(x + d * 3 * size, y - d * 3 * size, 2.4, 3 * size, 3 * size, 1.4 * size, leaf);
      for (let k = 0; k < 5; k++) {
        const g = k * TAU / 5 + i * 0.4;
        S.ell(top[0] + Math.cos(g) * 4.4 * size, top[1] + Math.sin(g) * 4.4 * size, h, 3.4 * size, 3.4 * size, 2.2 * size, PET[i]);
      }
      S.ell(top[0], top[1], h + 1.6 * size, 2.3 * size, 2.3 * size, 2 * size, i === 1 ? HEART2 : HEART);
    }
    // 舞う花びら
    for (let i = 0; i < 12; i++) {
      const p = ((t + i * 13) % 48) / 48;
      if (p > 0.85) continue;
      const [x, y] = FLOWERS[i % 6];
      const q = S.p(x + Math.sin(p * TAU + i) * 4 + p * 6 * (i % 2 ? 1 : -1), y, 12 + p * 13);
      S.fx(q[0], q[1], PET[i % 6][2], 2, p < 0.55 ? 2 : 1);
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
return flower_footsteps_iso;
},
function(){
const paver_machine_iso = (() => {
  // 舗装を敷く仕上げ機　12fps・48コマ（アイソメトリック立体）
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

  OX = 39; OY = 52; K = 0.76;
  const YL = ramp("#f5b81c", 0.55), YLd = ramp("#c98a0c"), TAR = ramp("#34324a", 0.5), TAR2 = ramp("#6a687e", 0.45), DIRT = ramp("#a89274", 0.5), DIRT2 = ramp("#8a7658"), STEEL = ramp("#8e97b0", 0.55), dk = ramp("#2d3144", 0.45), lite = ramp("#c3cbdc", 0.5), VEST = ramp("#ffb020"), GRN = ramp("#2e8a5a"), SKIN = ramp("#f5b488", 0.4), HAT = ramp("#ffd93d", 0.45), black = flat("#251728");

  function build(t, S) {
    const shake = t % 4 < 2 ? 0 : 0.8, lamp = t % 12 < 6;
    // 路面（後ろは舗装済み、前は土）
    S.box(1.5, 0, -2, 29.5, 14, 2, DIRT, (x, y, z) => ((Math.floor(x + t * 2 + 100) + Math.floor(y * 3 + 90)) % 9 === 0 ? DIRT2 : DIRT));
    S.box(-20.5, 0, 0.9, 7.5, 12, 1, TAR, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor(x + 80) * 7 + Math.floor(y + 80) * 5) % 11 === 0 ? TAR2 : TAR));
    // 敷きならし板
    S.box(-13.5, 0, 4.5, 3.5, 15, 3, STEEL, (x, y, z) => (z > 6 ? lite : STEEL));
    S.box(-13, 0, 9, 2, 13, 1.6, YL);
    // 履帯
    for (const s of [-1, 1]) {
      S.fpr(s * 11 - 3, s * 11 + 3, [[-8, 2], [-5, 0], [17, 0], [20, 2], [20, 7], [17, 10], [-5, 10], [-8, 7]], dk, (x, y, z, nx, ny, nz) => {
        if (ny > 0.5) {
          for (const wx of [-3.5, 6, 15.5]) {
            const d = Math.hypot(x - wx, z - 5);
            if (d < 3.6) {
              const g = t * TAU / 12;
              if (Math.abs((x - wx) * Math.sin(g) - (z - 5) * Math.cos(g)) < 0.7 || d < 1) return dk;
              return d > 2.6 ? lite : STEEL;
            }
          }
          return (z > 8.4 || z < 1.6) && (Math.floor(x + t / 1 + 60) % 4) < 2 ? STEEL : dk;
        }
        return (Math.floor(x + t + 60) % 4) < 2 ? STEEL : dk;
      });
    }
    // 車体
    S.box(3, 0, 16, 12, 12, 6, YL, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5) {
        if (x > -5 && x < 6 && z > 13 && z < 19) return Math.floor(x + 20) % 3 === 0 ? dk : STEEL;
        if (z < 12.5) return Math.floor((x + z + 60) / 3) % 2 ? black : YL;
      }
      return z > 20.5 ? HAT : YL;
    });
    S.ell(11, 12.4, 18, 2, 1, 2, ramp("#ff6a48"));
    // 前の受け皿とアスファルト
    S.fpr(-14, 14, [[16, 7], [24, 7], [31, 19 + shake], [28, 20 + shake], [16, 13]], YL, (x, y, z, nx, ny, nz) => (ny > 0.5 && Math.floor(x + 40) % 5 === 0 ? YLd : YL));
    for (let i = 0; i < 7; i++) S.ell(21 + (i % 3) * 3.4, -9 + i * 3, 17 + (i % 3) * 1.4 + shake, 3.8, 3.8, 3, TAR, (x, y, z) => ((Math.floor(x * 3 + y * 5 + z * 7 + 500) % 13) === 0 ? TAR2 : TAR));
    // 運転席と屋根
    for (const [x, y] of [[-6, -9], [9, -9], [-6, 9]]) S.rod([x, y, 22], [x, y, 40], 1, 1, STEEL);
    S.box(1.5, 0, 41, 11, 12, 2, YL);
    S.box(-2, 1, 25, 3.5, 3.5, 3, GRN);
    S.box(-2, 1, 30, 3, 4, 3, VEST, (x, y, z) => (Math.abs(z - 29) < 0.7 ? HAT : VEST));
    S.ell(-1.5, 1, 35.4, 3.4, 3.4, 3.2, SKIN);
    S.ell(-1.5, 1, 37.4, 4, 4, 2.4, HAT);
    S.ell(1.6, 3, 35.8, 0.8, 0.8, 0.9, black);
    S.rod([0, 4, 31], [6, 5, 27], 1.3, 1.2, GRN);
    S.rod([6, 5, 22], [7, 5, 28], 0.8, 0.8, dk);
    // 回転灯
    S.cyl(2, -4, 43, 47, 2.8, 2.2, ramp(lamp ? "#ffa02a" : "#b85a18", 0.35));
    if (lamp) { const q = S.p(2, -4, 47); for (let j = 0; j < 3; j++) { S.fx(q[0] + 5 + j, q[1] - j, C("#ffb020")); S.fx(q[0] - 5 - j, q[1] - j, C("#ffb020")); S.fx(q[0], q[1] - 5 - j, C("#ffb020")); } }
    // 湯気
    for (let i = 0; i < 4; i++) {
      const p = ((t + i * 12) % 24) / 24;
      if (p > 0.9) continue;
      const r = 1.6 + Math.sin(p * Math.PI) * 2.4;
      S.ell(-22 + i * 2 + Math.sin(p * TAU + i) * 1.5, -8 + i * 5.5, 4 + p * 24, r, r, r * 0.85, ramp(p < 0.6 ? "#dfe3f2" : "#eef0fa", 0.3));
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
return paver_machine_iso;
},
function(){
const tiller_iso = (() => {
  // 歩行型の耕運機　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 50; K = 0.73;
  const RD = ramp("#d0292f", 0.55), STEEL = ramp("#a4acc4", 0.6), STEEL2 = ramp("#6a728c", 0.55), dk = ramp("#2a2838", 0.4), SOIL = ramp("#5a2e1c", 0.55), SOIL2 = ramp("#7a4428", 0.55), DRY = ramp("#b8804c", 0.5), DRY2 = ramp("#8a5c38"), leaf = ramp("#56b447"), gold = ramp("#f0bd3c"), cream = ramp("#fff6e0", 0.35), clod = [ramp("#6e3c24"), ramp("#9a6038")], SMOKE = ramp("#d0d4e4", 0.35);

  // 動かない部分（地面・草・車軸）は初回だけ描いて使い回す
  function still(S) {
    // 地面（前は固い土、後ろはほぐれた黒い土）
    S.box(0, 0, -6, 31, 16, 3, DRY, (x, y, z) => ((Math.floor(x + 90) * 5 + Math.floor(y + 90) * 3) % 11 === 0 ? DRY2 : DRY));
    S.box(-13, 0, -2.4, 18, 13, 0.6, SOIL);
    for (const [x, y] of [[20, -9], [27, 5], [18, 11]]) for (const d of [-1, 1]) S.chain([[x, y, -3], [x + d * 2, y - d * 2, 3]], 1.3, 0.8, leaf, null, 1);
    for (const s of [-1, 1]) S.rod([4, 0, 6], [4, s * 12, 6], 1.6, 1.6, STEEL2);
  }

  function build(t, S) {
    const shake = t % 4 < 2 ? 0 : 0.9, a = t * TAU / 12;
    // 流れるうね
    for (const y of [-7, 2, 10]) {
      for (let i = 0; i < 9; i++) {
        const x = -29 + ((i * 4 - t / 48 * 36) % 36 + 36) % 36;
        S.ell(x, y, -2.6, 2.8, 3.4, 3, i % 3 ? SOIL : SOIL2);
      }
    }
    // 鉄の爪（左右の軸に付いて回る）
    for (const s of [-1, 1]) {
      for (const yy of [6, 11]) {
        for (let k = 0; k < 4; k++) {
          const b = a / 2 + k * TAU / 4 + (yy > 8 ? 0.6 : 0);
          const m = [4 + Math.cos(b) * 7, s * yy, 6 - Math.sin(b) * 7];
          const e = [4 + Math.cos(b + 0.7) * 10, s * yy, 6 - Math.sin(b + 0.7) * 10];
          S.rod([4, s * yy, 6], m, 1.7, 1.4, STEEL);
          S.rod(m, e, 1.4, 0.4, STEEL);
        }
        S.rod([4, s * (yy - 1.4), 6], [4, s * (yy + 1.4), 6], 2.8, 2.8, gold);
      }
    }
    // 泥よけ
    S.fpr(-13, 13, [[-9, 14 + shake], [-4, 18 + shake], [-4, 20 + shake], [-11, 15 + shake]], RD);
    S.fpr(-13, 13, [[-4, 18 + shake], [10, 18 + shake], [10, 20 + shake], [-4, 20 + shake]], RD);
    S.fpr(-13, 13, [[10, 18 + shake], [15, 13 + shake], [16.5, 14.5 + shake], [10, 20 + shake]], RD);
    // 発動機
    const z = shake;
    S.box(4, 0, 24 + z, 9, 7.5, 4, STEEL2, (x, y, lz) => (Math.floor(lz - z + 30) % 3 === 0 ? dk : STEEL));
    S.vpr(28 + z, 37 + z, [[-6, -8], [12, -8], [15, -5], [15, 5], [12, 8], [-6, 8]], RD, (x, y, lz, nx, ny) => (ny > 0.5 && Math.abs(lz - z - 32.5) < 1.4 && x > -3 && x < 11 ? cream : RD));
    S.cyl(1, 0, 37 + z, 40 + z, 4.6, 4.2, dk);
    S.cyl(1, 0, 40 + z, 41.5 + z, 2.6, 2.6, STEEL);
    S.rod([9, 6, 31 + z], [9, 10.5, 31 + z], 4.6, 4.6, STEEL, (x, y, lz, nx, ny, nz) => (Math.abs(nz) > 0.5 && Math.abs(Math.cos(Math.atan2(y, x) * 2 - a * 2)) > 0.85 && Math.hypot(x, y) > 1.4 ? dk : STEEL));
    S.rod([15, -3, 30 + z], [17, -3, 40 + z], 2, 2, STEEL2);
    // 長い持ち手
    for (const s of [-1, 1]) {
      S.rod([-4, s * 5, 25 + z], [-21, s * 8, 40 + z], 1.4, 1.4, STEEL);
      S.rod([-21, s * 8, 40 + z], [-28, s * 9, 40.5 + z], 2.2, 2.2, dk);
    }
    S.rod([-17, -7.3, 36.5 + z], [-17, 7.3, 36.5 + z], 1.1, 1.1, STEEL2);
    // 排気と跳ねる土
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 8) % 24) / 24, r = 1.2 + p * 2.8;
      if (p < 0.85) S.ell(17 + p * 6, -3 - p * 3, 42 + p * 11, r, r, r, SMOKE);
    }
    for (let i = 0; i < 12; i++) {
      const p = ((t + i * 7) % 12) / 12;
      const x = -8 - p * (6 + (i % 5) * 4), y = (i % 2 ? 1 : -1) * (7 + (i % 3) * 3 + p * 3), zz = Math.sin(p * Math.PI) * (7 + (i % 4) * 4);
      S.ell(x, y, zz, 1.7, 1.7, 1.5, clod[i % 2]);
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
return tiller_iso;
},
function(){
const mars_helicopter_iso = (() => {
  // 火星探査の小型回転翼機　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 57; K = 0.775;
  const SAND = ramp("#c8542e", 0.5), SAND2 = ramp("#e8804a", 0.45), EDGE = ramp("#8c3428", 0.45), ROCK = ramp("#a84a34"), METAL = ramp("#a4acc4", 0.6), BODY = ramp("#f5b81c", 0.55), BLADE = ramp("#4c4a62", 0.5), PANEL = ramp("#2e58b0", 0.5), PL = ramp("#8fd0ff", 0.4), lens = flat("#132a3c"), glass = flat("#8fe4ff"), tip = ramp("#ffb020"), cream = ramp("#fff6c8", 0.35), on = flat("#5cff7a"), offc = flat("#1f5a36"), shadow = ramp("#7c2c24", 0.4);

  function still(S) {
    S.vpr(-4, 1, [[-22, -11], [-12, -21], [12, -21], [22, -10], [22, 11], [12, 21], [-11, 21], [-22, 10]], SAND, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return EDGE;
      return (Math.floor(x + 50) * 7 + Math.floor(y + 50) * 5) % 13 === 0 ? SAND2 : SAND;
    });
    for (const [x, y, r] of [[-15, 11, 3.6], [15, -12, 3], [17, 9, 2.2], [-8, -16, 2]]) S.ell(x, y, 1.4, r, r, r * 0.75, ROCK);
  }

  function build(t, S) {
    const a = t * TAU / N, z = 3 * Math.sin(a * 2) + 2;
    // 浮いた機体の影
    S.cyl(0, 0, 1, 1.4, 11 - z, 11 - z, shadow);
    // 四本脚
    for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
      const top = [x * 6, y * 6, 17 + z], foot = [x * 17, y * 17, 5 + z];
      S.rod(top, foot, 1.3, 1, METAL);
      S.ell(foot[0], foot[1], foot[2], 2, 2, 1.4, cream);
    }
    // 小箱の胴
    S.box(0, 0, 20 + z, 8, 8, 6, BODY, (x, y, lz, nx, ny, nz) => {
      if (nz > 0.5) return cream;
      if (ny > 0.5) {
        const d = Math.hypot(x + 1.5, lz - z - 20);
        if (d < 1.2) return glass;
        if (d < 2.6) return lens;
        if (d < 4) return METAL;
      }
      if (nx > 0.5 && lz - z > 19 && lz - z < 22 && Math.abs(y) < 2) return t % 12 < 6 ? on : offc;
      return (Math.floor(x * 3 + lz * 7 - z * 7 + 200) % 11 === 0) ? cream : BODY;
    });
    // 支柱と二段の羽
    S.rod([0, 0, 26 + z], [0, 0, 55 + z], 1.6, 1.4, METAL);
    [[32, -1, 0.5], [43, 1, 1.9]].forEach(([h, dir, off]) => {
      const g = off + dir * t * TAU / 24;
      S.cyl(0, 0, h + z - 1.6, h + z + 1.6, 3, 3, METAL);
      for (const s of [-1, 1]) {
        const c = Math.cos(g) * s, n = Math.sin(g) * s;
        const pt = (r, w) => [c * r - n * w, n * r + c * w];
        S.vpr(h + z - 0.5, h + z + 0.9, [pt(2, -1), pt(17, -3), pt(24, -1), pt(24, 0.6), pt(17, 1.6), pt(2, 1)], BLADE, (x, y) => (x * c + y * n > 20.5 ? tip : BLADE));
        for (let j = 1; j < 9; j++) {
          const b = g - dir * j * 0.09, q = [Math.cos(b) * 23 * s, Math.sin(b) * 23 * s, h + z];
          if (j % 2) S.line(q, q, C("#c89c94"), 0, 1);
        }
      }
    });
    // 上の太陽板
    S.box(0, 0, 56 + z, 8, 6, 1.2, PANEL, (x, y, lz, nx, ny, nz) => {
      if (nz < 0.5) return METAL;
      if (Math.abs(x) > 6.8 || Math.abs(y) > 4.8) return METAL;
      return Math.floor(x + 30) % 5 === 0 || Math.floor(y + 30) % 5 === 0 ? PL : PANEL;
    });
    // 巻き上がる赤い砂
    for (let i = 0; i < 26; i++) {
      const p = ((t + i * 5) % 16) / 16, g = i * 2.4, r = 8 + p * (13 + (i % 4) * 3);
      const q = S.p(Math.cos(g) * r, Math.sin(g) * r, 2 + Math.sin(p * Math.PI * 0.8) * (2 + (i % 5) * 2.4));
      S.fx(q[0], q[1], C(i % 3 === 0 ? "#f0a060" : i % 3 === 1 ? "#d8643a" : "#a83c28"), p < 0.6 ? 2 : 1, p < 0.6 ? 2 : 1);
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
return mars_helicopter_iso;
},
function(){
const party_status_frames_iso = (() => {
  // 仲間の状態一覧枠　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 62; K = 0.84;
  const GOLD = ramp("#f0bd3c", 0.55), STEEL = ramp("#c3cbdc", 0.55), PIT = flat("#2a1c30"), white = ramp("#ffffff", 0.3), FLASH = ramp("#ff6a58", 0.4);
  const G = [flat("#c4ff8a"), flat("#52d444"), flat("#218a34")], R1 = [flat("#ffb0a0"), flat("#ff4a38"), flat("#b81828")], R2 = [flat("#ff7a5c"), flat("#d0292f"), flat("#8c1020")];
  const BG = [flat("#3a62c0"), flat("#8448b0"), flat("#2f9c80")], HURT = flat("#d0292f"), HEAL = flat("#6cd884");
  const DOTS = [ramp("#59c8f0"), ramp("#ffc93c"), ramp("#ff8fc0"), ramp("#59607a")];
  const COL = { K: flat("#251728"), s: flat("#f5b488"), S: flat("#d88a64"), m: flat("#b0433c"), p: flat("#f08a80"), a: flat("#c3cbdc"), A: flat("#8e97b0"), D: flat("#59607a"), r: flat("#d0292f"), u: flat("#b478e0"), U: flat("#5a2c80"), o: flat("#f08a3c"), y: flat("#ffd95a"), Y: flat("#c8a028"), c: flat("#5ce0ff") };
  // 騎士・魔法使い・王子の顔
  const FACES = [
    ["......rr......", "....DDrrDD....", "..DDaaaaaaDD..", "..DaaaaaaaaD..", ".DaaaaAAaaaaD.", ".DDDDDAADDDDD.", ".DssssAAssssD.", ".DsKKsAAsKKsD.", ".DsKKsssssKKD.", ".DpsssssssspD.", "..DsssmmsssD..", "..DDssssssDD..", "....DDDDDD....", ".............."],
    [".......y......", "......uu......", ".....uuUU.....", "....uuuUUU....", "...uuuuUUUU...", ".UUUUUUUUUUUU.", "..oossssssoo..", "..osKKssKKso..", "..osKKssKKso..", "..opsssssspo..", "..oossmmssoo..", "..oo.ssss.oo..", "..o........o..", ".............."],
    ["..............", "....YYYYYY....", "...YyycccyY...", "..YyyyyyyyyY..", "..YyyysyyyyY..", "..Yysssssssy..", "..YsKKssKKsY..", "..YsKKssKKsY..", "..ypsssssspy..", "..yssmmmmssy..", "...ssssssss...", ".....SSSS.....", "..............", ".............."]
  ];

  function build(t, S) {
    let hp = 1, hurt = false, heal = false;
    if (t >= 10 && t < 18) { hp = 1 - (t - 9) / 8 * 0.78; hurt = true; }
    else if (t >= 18 && t < 30) { hp = 0.22; hurt = true; }
    else if (t >= 30 && t < 40) { hp = 0.22 + (t - 29) / 10 * 0.78; heal = true; }
    const flash = hurt && t % 6 < 3;
    for (let i = 0; i < 3; i++) {
      const sel = i === 1, z0 = (2 - i) * 20.5, dy = sel && hurt && t % 4 < 2 ? 1 : 0;
      const y = sel && (hurt || heal) ? 2 : 0;
      // 顔枠
      S.box(-15, y, z0 + 9, 9.5, 3.5, 9.5, GOLD, (x, ly, z, nx, ny) => {
        if (ny < 0.5) return GOLD;
        const u = Math.floor((x + 15) * 0.95 + 7), v = Math.floor((z0 + 9 - z) * 0.9 + 6.5) - dy;
        if (x < -22.5 || x > -7.5 || z < z0 + 1.5 || z > z0 + 16.5) return GOLD;
        const ch = FACES[i][v] && FACES[i][v][u];
        if (ch && COL[ch]) return sel && hurt && ch === "K" && v === 8 ? COL.s : COL[ch];
        return sel && flash ? HURT : sel && heal ? HEAL : BG[i];
      });
      // 体力帯
      const v = sel ? hp : [0.92, 1, 0.78][i];
      S.box(9.5, y, z0 + 5.5, 15, 2.6, 4.5, sel && flash ? FLASH : STEEL, (x, ly, z, nx, ny) => {
        if (ny < 0.5 || x < -4 || x > 23 || z < z0 + 2.5 || z > z0 + 8.5) return sel && flash ? FLASH : STEEL;
        if (x > -4 + 27 * v) return PIT;
        const bar = sel && hurt ? (flash ? R1 : R2) : G;
        return z > z0 + 6.8 ? bar[0] : z < z0 + 4.2 ? bar[2] : bar[1];
      });
      // 名前の帯と状態の粒
      S.box(1 - i * 1.5, y, z0 + 14.5, 6.5 - i * 1.5, 1.6, 1.6, white);
      for (let k = 0; k < 3; k++) S.box(12 + k * 4.6, y, z0 + 14.5, 1.6, 1.6, 1.8, DOTS[(k + i) % 3 === 2 ? 3 : k]);
    }
    if (heal || (t >= 40 && t < 43)) {
      for (let i = 0; i < 7; i++) {
        const p = ((t + i * 3) % 10) / 10, q = S.p(-22 + i * 7.4, 6, 24 + p * 17 + (i % 3) * 2);
        S.spark(q[0], q[1], i % 2 ? 2 : 1, C("#7cff8a"), C("#e8ffe8"));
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
return party_status_frames_iso;
},
function(){
const recipe_card_iso = (() => {
  // 調理レシピの札　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const ORG = ramp(["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 調理レシピの札 ----
  // 床に寝かせた羊皮紙の札。奥の材料3つ → 矢印 → 手前の料理
  OY = 47.3;
  OX = 40.5;
  K = 0.909;
  function base() {
    box(-17.5, 17.5, -14, 14, 0, 5, TAN, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.round(x) * 17 + Math.round(y) * 29) % 37 + 37) % 37 === 0 ? [TAN[1], TAN[1], TAN[1], TAN[2], TAN[2]] : TAN));
    for (const x of [-18, 18]) {
      const r = x > 0 ? 3 : 4;
      pipe([x, -14, 4], [x, 14, 4], r, r, BRN);
      for (const y of [-15.5, 15.5]) ball(x, y, 4, r - 0.7, GOLD);
    }
  }
  function scene(f, a) {
    const k = (f + 40) % N;
    for (let n = 0; n < 3; n++) {
      const x = -10, y = 8.8 - n * 8.8, on = k >= n * 8 && k < n * 8 + 8, z = on ? 7.5 : 5;
      cyl(x, y, 5, 6, 4.8, 4.8, on ? GOLD : BRN);
      cyl(x, y, 6, 6.6, 3.8, 3.8, on ? flat("#fff8d0") : TAN);
      if (n === 0) ell(x, y, z + 6, 2.9, 2.9, 3.9, WHT);
      else if (n === 1) {
        ell(x, y, z + 4.6, 3.6, 3.6, 3.2, RED);
        for (const [dx, dy] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) leaf([x + dx * 0.8, y + dy * 0.8, z + 7.6], [dx, dy, 0], [0, 0, 1], 1.8, 0.9, 0.7, GRN);
        ball(x, y, z + 8.6, 0.8, GRN);
      } else {
        pipe([x + 2.6, y - 2.6, z + 2.4], [x - 2, y + 2, z + 7], 0.4, 2.4, ORG);
        for (const [dx, dz] of [[-2.4, 3.4], [-4, 1.6], [-1, 4]]) path([[x - 2, y + 2, z + 7], [x - 2 + dx * 0.7, y + 2 - dx * 0.7, z + 7 + dz]], 1.1, 0.6, GRN);
      }
      if (on) spark([x - 3, y - 2, z + 12], 2, GOLD[3], GOLD[4]);
    }
    const ac = k >= 24 ? RED : BRN;
    prism(2, 5, 6.6, [[-5, -2], [-0.5, -2], [-0.5, 2], [-5, 2]], ac);
    prism(2, 5, 6.6, [[-1, -5], [3, 0], [-1, 5]], ac);
    const dx = 9;
    if (k < 24) {
      for (let i = 0; i < 12; i++) {
        const q = i / 12 * TAU + f / N * TAU * 2 / 12;
        box(dx + Math.cos(q) * 6.5 - 0.9, dx + Math.cos(q) * 6.5 + 0.9, Math.sin(q) * 8.5 - 0.9, Math.sin(q) * 8.5 + 0.9, 5, 5.8, BRN);
      }
    } else {
      const s = k === 24 ? 0.45 : k === 25 ? 0.8 : k === 26 ? 1.18 : k === 27 ? 1.08 : 1;
      ell(dx, 0, 6, 6 * s, 8.4 * s, 1.6, WHT);
      ell(dx, 0, 8, 3.8 * s, 6.4 * s, 4 * s, GOLD);
      if (s >= 1) {
        path([[dx - 1, 6, 10.4], [dx + 2, 3, 11.6], [dx - 2, 0, 12.6], [dx + 2, -3, 11.6], [dx - 1, -6, 10.4]], 0.9, 0.9, RED);
        leaf([dx - 2, 1.5, 13.6], [1, -1, 0.3], [0, 0, 1], 2.6, 1.3, 0.8, GRN);
      }
      if (k < 36) {
        const r = 9 + (k - 24) * 0.7;
        for (let i = 0; i < 7; i++) {
          const q = i / 7 * TAU + 0.3;
          spark([dx + Math.cos(q) * r * 0.8, Math.sin(q) * r, 12 + (i % 3) * 2], k < 30 ? 2 : 1, GOLD[2], GOLD[3]);
        }
      }
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return recipe_card_iso;
},
function(){
const qte_prompt_iso = (() => {
  // 瞬発入力の丸ボタン　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const ORG = ramp(["#8a3414", "#c4561c", "#f08228", "#ffab46", "#ffd488"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const GRY = ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]);
  const DRK = ramp(["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 瞬発入力の丸ボタン ----
  // 台座の上の丸ボタンを、外から縮む輪が囲む
  OY = 52.4;
  OX = 40.0;
  K = 0.921;
  function base() {
    cyl(0, 0, 0, 6, 18, 17, GRY);
    cyl(0, 0, 6, 7, 14.5, 14.5, DRK);
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2;
      cyl(Math.cos(q) * 15.6, Math.sin(q) * 15.6, 6, 7.4, 1.2, 1.2, GOLD);
    }
  }
  function star(c, r, spin) {
    const p = [];
    for (let i = 0; i < 5; i++) {
      const q = spin + Math.PI / 2 + i * TAU / 5, m = q + Math.PI / 5, l = q - Math.PI / 5;
      p.push([[0, 0], [Math.cos(l) * r * 0.48, Math.sin(l) * r * 0.48], [Math.cos(q) * r, Math.sin(q) * r], [Math.cos(m) * r * 0.48, Math.sin(m) * r * 0.48]]);
    }
    face(c, () => union(() => { for (const t of p) prism(1, -1, 1, t, GOLD); }));
    spark(c, 0);
  }
  function scene(f, a) {
    const k = (f + 14) % N, on = k >= 32, h = k - 32, down = on && h < 5 ? 2.5 : 0;
    const colr = on ? GOLD : BLUE, top = 15 - down;
    union(() => {
      cyl(0, 0, 7, top - 2, 11.5, 11.5, colr);
      ell(0, 0, top - 2, 11.5, 11.5, 4, colr, (x, y) => (Math.abs(Math.hypot(x, y) - 8.6) < 0.8 ? (on ? [W, W, W, W, W] : [BLUE[3], BLUE[3], BLUE[3], BLUE[4], BLUE[4]]) : colr));
    });
    const bolt = on ? flat("#fffef0") : GOLD;
    // 稲妻は画面の上下に合わせて天面へ寝かせる
    const v = (u, w) => [w + u / 2, w - u / 2];
    const z = top + 2.4;
    prism(2, z - 2, z, [v(3, -8), v(-8, 1), v(-1, 1.4), v(3, -1.5)], bolt);
    prism(2, z - 2, z, [v(8, -1), v(-4, 8), v(-1, 0.6), v(1, -1)], bolt);
    if (!on) {
      const r = 25 - 10 * (k / 32);
      const c = k > 26 ? GOLD : ORG;
      const pts = [];
      for (let i = 0; i <= 40; i++) pts.push([Math.cos(i / 40 * TAU) * r, Math.sin(i / 40 * TAU) * r, 8]);
      path(pts, 1.25, 1.25, c);
    } else {
      if (h < 8) {
        const r = 18 + h;
        for (let i = 0; i < 28; i++) {
          if (h >= 4 && i % 2) continue;
          const q = i / 28 * TAU;
          ball(Math.cos(q) * r, Math.sin(q) * r, 9 + h * 0.5, h < 4 ? 1.3 : 0.9, GOLD);
        }
      }
      for (let i = 0; i < 6; i++) {
        const q = i * TAU / 6 + 0.45, r = 14 + Math.min(h, 9) * 0.9;
        const c = [Math.cos(q) * r, Math.sin(q) * r, 17 + h * 0.5];
        if (h < 11) star(c, h < 7 ? 4.6 : 3, h * 0.2);
        else spark(c, h < 14 ? 2 : 1, GOLD[2], GOLD[3]);
      }
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return qte_prompt_iso;
},
function(){
const siheyuan_iso = (() => {
  // 中庭を囲む四合院　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);
  const WHT = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
  const GRY = ramp(["#33334a", "#50546c", "#767c92", "#a0a8ba", "#ccd2de"]);
  const DRK = ramp(["#1c1424", "#2c2438", "#40384e", "#5a526c", "#807a98"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 中庭を囲む四合院 ----
  // 中庭を囲む四合院：奥に正房、左右に廂房、手前に低い門屋
  OY = 50.1;
  OX = 39.5;
  K = 0.959;
  const tile = (axis, m) => (x, y) => ((Math.round(axis ? y : x) % 3) + 3) % 3 === 0 ? [GRY[0], GRY[0], GRY[0], GRY[1], GRY[1]] : GRY;
  // 切妻屋根。along=1 は棟がy方向、0 は棟がx方向
  function roof(along, c, a0, a1, half, z, h) {
    if (along) {
      prism(1, a0, a1, [[c - half, z], [c + half, z], [c + half * 0.12, z + h], [c - half * 0.12, z + h]], GRY, tile(1));
      pipe([c, a0 - 1, z + h + 0.5], [c, a1 + 1, z + h + 0.5], 1, 1, DRK);
      for (const y of [a0 - 1, a1 + 1]) ball(c, y, z + h + 1.6, 1.1, GRY);
    } else {
      prism(0, a0, a1, [[c - half, z], [c + half, z], [c + half * 0.12, z + h], [c - half * 0.12, z + h]], GRY, tile(0));
      pipe([a0 - 1, c, z + h + 0.5], [a1 + 1, c, z + h + 0.5], 1, 1, DRK);
      for (const x of [a0 - 1, a1 + 1]) ball(x, c, z + h + 1.6, 1.1, GRY);
    }
  }
  function base() {
    box(-17.5, 17.5, -17.5, 17.5, 0, 3, GRY);
    box(-9, 11, -10, 10, 3, 3.6, TAN, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.floor(x / 4) + Math.floor(y / 4)) % 2 === 0 ? [TAN[2], TAN[2], TAN[2], TAN[2], TAN[2]] : TAN));
    // 正房（奥）
    box(-17, -10, -12, 12, 3, 15, WHT, (x, y, z, nx) => {
      if (nx > 0.5) {
        if (Math.abs(y) < 3.5 && z < 12) return Math.abs(y) < 0.6 ? flat("#6e0f24") : RED;
        if (Math.abs(Math.abs(y) - 8) < 1.6 && z > 7 && z < 12) return GOLD;
        if (z > 13.6) return GRY;
      }
      return WHT;
    });
    roof(1, -13.5, -13, 13, 5.5, 15, 6);
    // 東西の廂房
    for (const y of [-13.5, 13.5]) {
      box(-9, 9, y - 3.5, y + 3.5, 3, 11, WHT, (x, yy, z, nx, ny) => {
        if (ny > 0.5 && Math.abs(Math.abs(x) - 4) < 1.4 && z < 9) return RED;
        if (nx > 0.5 && Math.abs(yy - y) < 1.4 && z > 5 && z < 8) return GOLD;
        return WHT;
      });
      roof(0, y, -9.5, 9.5, 4.8, 11, 4.5);
    }
    // 南の倒座
    for (const [y0, y1] of [[-17, -6], [6, 17]]) {
      box(11.5, 17, y0, y1, 3, 8, GRY, (x, y, z, nx) => (nx > 0.5 && Math.abs(y - (y0 + y1) / 2) < 2 && z > 4 && z < 7 ? GOLD : GRY));
      roof(1, 14.2, y0 - 0.5, y1 + 0.5, 4.2, 8, 3);
    }
    // 赤い門
    box(12, 17.5, -5, 5, 3, 14, RED, (x, y, z, nx) => {
      if (nx > 0.5) {
        if (Math.abs(y) > 3.8) return BRN;
        if (Math.abs(y) < 0.6) return flat("#6e0f24");
        if (Math.abs(Math.abs(y) - 1.8) < 0.7 && Math.abs(z - 8) < 0.8) return GOLD;
      }
      return RED;
    });
    roof(1, 14.7, -6.5, 6.5, 4.8, 14, 4);
    cyl(1, 0, 3, 12, 2, 1.5, BRN);
    path([[1, 0, 8], [-1, 3, 13]], 1.2, 0.8, BRN);
  }
  function scene(f, a) {
    for (const [x, y, z, r, p] of [[-1, 3.5, 16, 4.2, 0], [1, -3.5, 17, 4.4, 1], [-1, 0, 21, 5, 2], [3, 1, 15, 3, 3]]) {
      const s = Math.sin(a + p) * 0.9;
      ball(x + s, y - s, z, r, GRN);
      for (let i = 0; i < 6; i++) {
        const q = i * 2.4 + p, w = Math.sin(a * 2 + i) * 0.6;
        dot([x + s + Math.cos(q) * r * 0.5 + r * 0.55 + w, y - s + Math.sin(q) * r * 0.5 + r * 0.55 - w, z + r * 0.55 + (i % 3) - 1], i % 3 ? GRN[4] : GRN[1], 1);
      }
    }
    for (const [y, p] of [[-7.5, 0], [7.5, 1.2]]) {
      const d = Math.sin(a * 2 + p) * 1.4;
      line([19, y, 11], [19, y + d, 9.5], INK, 4);
      cyl(19, y + d, 8.6, 9.8, 1.6, 1.6, GOLD);
      ell(19, y + d, 6.4, 2.4, 2.4, 2.8, RED);
      cyl(19, y + d, 3, 4.2, 1.2, 1.2, GOLD);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return siheyuan_iso;
},
function(){
const opera_shell_house_iso = (() => {
  // 貝殻屋根の歌劇場　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const GOLD = ramp(["#7c4a14", "#b8781c", "#eeb030", "#ffd858", "#fff4ac"]);
  const BLUE = ramp(["#1a2660", "#24489c", "#2f74d4", "#50a8f0", "#a4e0ff"]);
  const BRN = ramp(["#3c1e1c", "#62321f", "#8c4c28", "#b87038", "#dc9c58"]);
  const TAN = ramp(["#7a5236", "#a87848", "#cda066", "#eac68a", "#fbe6b8"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 貝殻屋根の歌劇場 ----
  // 港の岸壁に並ぶ帆形の屋根。波が寄せ、光が屋根を順にすべる
  OY = 52;
  const ROOF = ramp(["#8c8cb0", "#b8bcd4", "#dce0ee", "#f4f4fa", "#fffefd"]);
  const GLASS = ramp(["#3c3a68", "#46406a", "#6464a0", "#8c8cc0", "#b8bcd4"]);
  let sweep = 0;
  // 尖った帆：左右にずらした楕円体の重なりを、口の面で切り落とす。dir=1は右手前向き
  function shell(x, y, z, depth, wide, high, dir) {
    const off = wide * 0.55, W2 = wide + off;
    cut(x, y - off, z, depth, W2, high, [x, y + off, z], [[dir, 0, 0, dir * x], [0, 0, -1, -z]], ROOF, (lx, ly, lz, nx) => {
      if (nx * dir > 0.99) {
        const edge = Math.hypot((Math.abs(ly - y) + off) / W2, (lz - z) / high);
        if (edge > 0.84) return ROOF;
        return Math.round(ly - y + 40) % 4 === 0 || lz - z < 2 ? GOLD : GLASS;
      }
      const v = lx + lz * 0.7 - sweep;
      if (v >= 0 && v < 6) return [GOLD[2], GOLD[3], GOLD[3], GOLD[4], GOLD[4]];
      return Math.abs(((ly - y) * (high / (lz - z + high * 0.35))) % 4) < 0.7 ? [ROOF[0], ROOF[1], ROOF[1], ROOF[2], ROOF[3]] : ROOF;
    });
  }
  function base() {
    box(-17.5, 17.5, -14.5, 14.5, 5, 9, TAN, (x, y, z, nx, ny, nz) => (nz < 0.5 && z < 6.5 ? BRN : TAN));
  }
  function scene(f, a) {
    sweep = -36 + (f / N) * 96;
    box(-18.5, 18.5, -16.5, 16.5, 0, 5, BLUE, (x, y, z, nx, ny, nz) => {
      const w = Math.sin((nz > 0.5 ? x + y : (ny > 0.5 ? x : y)) * 0.55 - a * 2) * 1.2;
      if (nz > 0.5) return Math.abs(((x - y * 0.3 + w * 2 + f / N * 12) % 6 + 6) % 6 - 3) < 0.6 ? [BLUE[4], BLUE[4], BLUE[4], BLUE[4], BLUE[4]] : BLUE;
      if (z > 3.4 + w) return [BLUE[3], BLUE[3], BLUE[4], BLUE[4], BLUE[4]];
      return Math.abs(z - 1.6 - w * 0.6) < 0.5 ? [BLUE[2], BLUE[2], BLUE[3], BLUE[3], BLUE[3]] : BLUE;
    });
    shell(9, -6, 9, 10, 6.5, 19, -1);
    shell(-2, -5, 9, 13, 8, 31, 1);
    shell(6, -4, 9, 10, 7, 23, 1);
    shell(13.5, -3.5, 9, 7, 5.5, 14, 1);
    shell(-10, 7, 9, 7, 5.5, 14, 1);
    shell(-2, 7.5, 9, 8, 6, 19, 1);
    shell(5.5, 8, 9, 6, 4.5, 11, 1);
    // 岸の夜灯
    for (let i = 0; i < 12; i++) {
      const on = (f + i * 5) % N > 8;
      const p = i < 6 ? [-14 + i * 5.6, 14.6, 8] : [17.6, 12 - (i - 6) * 5, 8];
      dot(p, on ? GOLD[3] : BRN[1], 4);
      dot([p[0], p[1], p[2] - 1], on ? GOLD[2] : BRN[1], 4);
      if (on && (f + i * 11) % N < 4) spark(p, 1, GOLD[2]);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return opera_shell_house_iso;
},
function(){
const anemone_bloom_iso = (() => {
  // 風のアネモネ　12fps・48コマ（アイソメ立体）
  // 2:1アイソメ投影。画面の各点へ視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), dep = new Float32Array(len), oid = new Int32Array(len);
  const bcol = new Uint32Array(len), blin = new Uint32Array(len), bdep = new Float32Array(len), boid = new Int32Array(len);

  function pack(h) { const n = parseInt(h.slice(1), 16); return (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; }
  function ramp(list) { return list.map(pack); }
  function flat(h) { const c = pack(h); return [c, c, c, c, c]; }
  const INK = pack("#251728"), W = pack("#fffefd");
  const RED = ramp(["#6e0f24", "#a81c30", "#d93438", "#f4604a", "#ff9a78"]);
  const GRN = ramp(["#173f2c", "#246a3a", "#3a9a46", "#66c455", "#b0e678"]);
  const PUR = ramp(["#2a1440", "#45245e", "#673a86", "#9460b0", "#c698d8"]);
  const PINK = ramp(["#8a2c58", "#c04a78", "#ea7098", "#ff9ebc", "#ffd4e0"]);

  const LX = -0.256, LY = 0.513, LZ = 0.82;
  // OX・OY は原点の画面位置、K は拡大率
  let OX = 40, OY = 52, K = 1, after = null, prims = [], overs = [], nextId = 1, curM = null, curT = null, group = 0;

  // ---- 部品の登録 ----
  function add(o, pts, rad) {
    o.M = curM; o.t = curT; o.id = group || nextId++;
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) {
      let X = p[0], Y = p[1], Z = p[2];
      if (curM) {
        const m = curM, t = curT;
        X = m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + t[0];
        Y = m[3] * p[0] + m[4] * p[1] + m[5] * p[2] + t[1];
        Z = m[6] * p[0] + m[7] * p[1] + m[8] * p[2] + t[2];
      }
      const sx = OX + K * (X - Y), sy = OY + K * ((X + Y) * 0.5 - Z);
      const rx = rad ? K * rad[0] : 0, ry = rad ? K * rad[1] : 0;
      x0 = Math.min(x0, sx - rx); x1 = Math.max(x1, sx + rx); y0 = Math.min(y0, sy - ry); y1 = Math.max(y1, sy + ry);
    }
    o.bx0 = Math.max(1, Math.floor(x0)); o.bx1 = Math.min(size - 2, Math.ceil(x1));
    o.by0 = Math.max(1, Math.floor(y0)); o.by1 = Math.min(size - 2, Math.ceil(y1));
    prims.push(o);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) { // 楕円体
    let rad;
    if (curM) { const r = Math.max(rx, ry, rz); rad = [r * 1.415, r * 1.225]; }
    else rad = [Math.hypot(rx, ry), Math.hypot(rx * 0.5, ry * 0.5, rz)];
    add({ k: 2, c: [x, y, z], e: [rx, ry, rz], mat, pat }, [[x, y, z]], rad);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function cyl(x, y, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    const r = Math.max(r0, r1);
    add({ k: 1, q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, [
      [x - r, y - r, z0], [x + r, y - r, z0], [x - r, y + r, z0], [x + r, y + r, z0],
      [x - r, y - r, z1], [x + r, y - r, z1], [x - r, y + r, z1], [x + r, y + r, z1]]);
  }
  function box(x0, x1, y0, y1, z0, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    add({ k: 0, pl, mat, pat }, [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]]);
  }
  // 楕円体を平面 [a,b,c,d]（ax+by+cz<=d の側を残す）や、同じ大きさの別の楕円体 c2 との重なりで切り出す
  function cut(x, y, z, rx, ry, rz, c2, planes, mat, pat) {
    add({ k: 3, cs: c2 ? [[x, y, z], c2] : [[x, y, z]], e: [rx, ry, rz], pl: planes.flat(), mat, pat }, [
      [x - rx, y - ry, z - rz], [x + rx, y - ry, z - rz], [x - rx, y + ry, z - rz], [x + rx, y + ry, z - rz],
      [x - rx, y - ry, z + rz], [x + rx, y - ry, z + rz], [x - rx, y + ry, z + rz], [x + rx, y + ry, z + rz]]);
  }
  // 凸多角形を1軸方向へ押し出す。axis=2：pts=[x,y] を上下へ、axis=1：[x,z] を奥行きへ、axis=0：[y,z] を左右へ
  function prism(axis, a0, a1, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    const pl = [], corners = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      const n = [0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l;
      pl.push(n[0], n[1], n[2], (ey * p[0] - ex * p[1]) / l);
      for (const a of [a0, a1]) { const c = [0, 0, 0]; c[axis] = a; c[u] = p[0]; c[v] = p[1]; corners.push(c); }
    }
    const hi = [0, 0, 0], lo = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(hi[0], hi[1], hi[2], a1, lo[0], lo[1], lo[2], -a0);
    add({ k: 0, pl, mat, pat }, corners);
  }
  // 以降の部品を pivot 中心に回転させる
  function turn(M, pivot, move, fn) {
    const pm = curM, pt = curT, p = pivot, v = move || [0, 0, 0];
    let T = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    let R = M;
    if (pm) {
      R = [];
      for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) R.push(pm[r * 3] * M[c] + pm[r * 3 + 1] * M[3 + c] + pm[r * 3 + 2] * M[6 + c]);
      T = [pm[0] * T[0] + pm[1] * T[1] + pm[2] * T[2] + pt[0], pm[3] * T[0] + pm[4] * T[1] + pm[5] * T[2] + pt[1], pm[6] * T[0] + pm[7] * T[1] + pm[8] * T[2] + pt[2]];
    }
    curM = R; curT = T; fn(); curM = pm; curT = pt;
  }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // 任意の向きの薄い楕円体（葉・花びら・盤）。u方向の半径ru、v方向rv、法線方向rn
  function leaf(c, u, normal, ru, rv, rn, mat, pat) {
    const n = norm(normal);
    let a = norm(u);
    const d = a[0] * n[0] + a[1] * n[1] + a[2] * n[2];
    a = norm([a[0] - n[0] * d, a[1] - n[1] * d, a[2] - n[2] * d]);
    const b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], c, () => ell(0, 0, 0, ru, rv, rn, mat, pat));
  }
  // 2点を結ぶ円柱（端は平ら）
  function pipe(p, q, r0, r1, mat, pat) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], l = Math.hypot(d[0], d[1], d[2]) || 1, n = norm(d);
    const a = norm(cross(Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], n)), b = cross(n, a);
    turn([a[0], b[0], n[0], a[1], b[1], n[1], a[2], b[2], n[2]], [0, 0, 0], p, () => cyl(0, 0, 0, l, r0, r1, mat, pat));
  }
  // 点列に沿う丸い管（太さは r0→r1）。mat は色の段階、または番号を受け取る関数
  function path(pts, r0, r1, mat, pat) {
    const seg = [];
    let tot = 0;
    for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
    const n = Math.max(1, Math.round(tot / Math.max(0.6, Math.min(r0, r1) * 0.7))), own = !group;
    if (own) group = nextId++;
    for (let j = 0; j <= n; j++) {
      let d = tot * j / n, i = 0;
      while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
      const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
      ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j / n) : mat, pat);
    }
    if (own) group = 0;
  }
  function union(fn) { const own = !group; if (own) group = nextId++; fn(); if (own) group = 0; }
  function bez(a, b, c, d, n) {
    const list = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      list.push([0, 1, 2].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
    }
    return list;
  }
  // 向きを持つ局所座標。angle=前方の向き（0=右下, PI/2=左下, PI/4=正面）。戻り値は (右手側, 前, 高さ)→世界座標
  function frame(cx, cy, angle) {
    const fx = Math.cos(angle), fy = Math.sin(angle);
    return (r, f, z) => [cx + fy * r + fx * f, cy - fx * r + fy * f, z];
  }
  function sc(p) { return [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))]; }
  // 画面に合わせた座標：u=右へ、w=手前へ、z=上へ
  function at(u, w, z) { return [w + u / 2, w - u / 2, z]; }
  // 手前を向いた板状の部品用（局所x=右、y=手前、z=上）
  function face(c, fn) { turn(Rz(-Math.PI / 4), [0, 0, 0], c, fn); }
  // ---- 立体の上に重ねる細線・点・きらめき（p, q は世界座標） ----
  function line(p, q, c, lift) { overs.push([0, p, q, c, lift === undefined ? 2 : lift]); }
  function dot(p, c, lift) { overs.push([0, p, p, c, lift === undefined ? 2 : lift]); }
  function spark(p, r, c1, c2) { overs.push([1, sc(p), r, c1 || W, c2 || c1 || W]); }

  // ---- 描画 ----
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
    if (p.k === 2) {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    } else if (p.k === 3) {
      let lo = -1e9, hi = 1e9;
      const e = p.e, ex = dx / e[0], ey = dy / e[1], ez = dz / e[2], A = ex * ex + ey * ey + ez * ez;
      for (const c of p.cs) {
        const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2];
        const B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
        if (D < 0) return false;
        const sq = Math.sqrt(D), a = (-B - sq) / A, b = (-B + sq) / A;
        if (a > lo) lo = a;
        if (b < hi) { hi = b; const nx = (x + b * ex) / e[0], ny = (y + b * ey) / e[1], nz = (z + b * ez) / e[2], l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; hnx = nx / l; hny = ny / l; hnz = nz / l; }
      }
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; hnx = P[i]; hny = P[i + 1]; hnz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
      }
      if (hi < lo) return false;
      s = hi;
    } else if (p.k === 0) {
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
    } else {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        sa = (-B - sq) / A; sb = (-B + sq) / A;
        if (sa > sb) { const w = sa; sa = sb; sb = w; }
      } else if (C > 0) return false;
      let lo = sa > za ? sa : za, top = sb >= zb;
      if (A < -1e-9) { // 傾きの急な円すいは2解の外側が内部
        top = zb >= sb || zb <= sa;
        lo = za;
        if (!top) sb = sa;
      }
      if (top) {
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
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.by0; y <= p.by1; y++) {
        const sy = (y + 0.5 - OY) / K;
        for (let x = p.bx0; x <= p.bx1; x++) {
          const sx = (x + 0.5 - OX) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          const l = nx * LX + ny * LY + nz * LZ;
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[l > 0.9 ? 4 : l > 0.6 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; overs = []; curM = null; curT = null; group = 0; }

  function render(f) {
    reset(); nextId = 1000;
    col.set(bcol); lin.set(blin); dep.set(bdep); oid.set(boid);
    after = null;
    scene(f, f / N * TAU);
    raster();
    if (after) after();
    // 手前の部品との境目に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + 7, id = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== id && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== id && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== id && dep[i - size] > d) || (col[i + size] && oid[i + size] !== id && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? INK : 0;
      }
    }
    const put = (x, y, c) => { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) out[y * size + x] = c; };
    for (const o of overs) {
      if (o[0] === 0) {
        const p = o[1], q = o[2], a = sc(p), b = sc(q);
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n, x = Math.round(a[0] + (b[0] - a[0]) * k), y = Math.round(a[1] + (b[1] - a[1]) * k);
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * k + o[4];
          if (d >= dep[y * size + x]) out[y * size + x] = o[3];
        }
      } else {
        const c = o[1], r = o[2];
        put(c[0], c[1], W);
        for (let k = 1; k <= r; k++) {
          const v = k === r && r > 1 ? o[4] : o[3];
          put(c[0] - k, c[1], v); put(c[0] + k, c[1], v); put(c[0], c[1] - k, v); put(c[0], c[1] + k, v);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }
  // 動かない部分は最初に一度だけ描いておく
  function prepare() {
    reset();
    dep.fill(-1e9); col.fill(0); lin.fill(0); oid.fill(0);
    base();
    raster();
    bcol.set(col); blin.set(lin); bdep.set(dep); boid.set(oid);
  }

  // ---- 風のアネモネ ----
  // 椀形の花二輪。花弁は一枚ずつ傾けて器の形にする
  OY = 66;
  function base() {
    const G = at(-1, 0, 2);
    for (const [u, w, z, len] of [[-22, 2, 6, 14], [20, 6, 4, 14], [-10, 9, 3, 11], [-14, -6, 15, 12], [8, -9, 9, 10]]) {
      const tip = at(u, w, z);
      const mid = [(G[0] + tip[0]) / 2, (G[1] + tip[1]) / 2, (G[2] + tip[2]) / 2 + 4];
      path([G, mid, tip], 1.2, 0.7, GRN);
      const dir = [tip[0] - G[0], tip[1] - G[1], tip[2] - G[2]];
      const side = cross(dir, [0, 0, 1]);
      for (const k of [0.45, 0.72, 0.96]) {
        const c = [G[0] + dir[0] * k, G[1] + dir[1] * k, G[2] + dir[2] * k + (k < 0.9 ? 2.5 : 0.5)];
        for (const s of [-1, 1]) {
          const d = norm([norm(dir)[0] + norm(side)[0] * s, norm(dir)[1] + norm(side)[1] * s, 0.25]);
          leaf([c[0] + d[0] * 2.4, c[1] + d[1] * 2.4, c[2] + d[2] * 2.4], d, [0, 0, 1], len * 0.26, 1.2, 0.8, GRN);
        }
      }
    }
  }
  function bloom(C, R, pal, vein, n, spin) {
    n = norm(n);
    const ax = norm(cross([0, 0, 1], n)), ay = cross(n, ax);
    for (let i = 0; i < 7; i++) {
      const q = i * TAU / 7 + spin;
      const d = [0, 1, 2].map(k => ax[k] * Math.cos(q) + ay[k] * Math.sin(q));
      const lift = 0.5;
      const u = norm([0, 1, 2].map(k => d[k] * Math.cos(lift) + n[k] * Math.sin(lift)));
      const nn = [0, 1, 2].map(k => n[k] * Math.cos(lift) - d[k] * Math.sin(lift));
      const c = [0, 1, 2].map(k => C[k] + u[k] * R * 0.56 + n[k] * (i % 2) * 0.5);
      leaf(c, u, nn, R * 0.52, R * 0.42, 1.5, pal, (x, y) => (Math.abs(y) < 0.55 && x < R * 0.2 ? vein : pal));
    }
    const at2 = (r, q, h) => [0, 1, 2].map(k => C[k] + (ax[k] * Math.cos(q) + ay[k] * Math.sin(q)) * r + n[k] * h);
    leaf(at2(0, 0, 1.6), ax, n, R * 0.36, R * 0.36, 1, flat("#fffefd"));
    leaf(at2(0, 0, 2.6), ax, n, R * 0.25, R * 0.25, R * 0.17, PUR);
    for (let i = 0; i < 12; i++) dot(at2(R * (i % 2 ? 0.34 : 0.4), i * TAU / 12 + spin, 2.6), i % 3 ? PUR[0] : PUR[2], 3);
    dot(at2(R * 0.12, -2.4, R * 0.2 + 2.6), PUR[4], 3);
  }
  function scene(f, a) {
    const s1 = Math.sin(a) * 2.4, s2 = Math.sin(a - 1.1) * 2;
    const A = at(-9 + s1, -2, 43 - Math.abs(s1) * 0.3), B = at(14 + s2, 5, 29), G = at(-1, 0, 2);
    path(bez(G, at(-2, 0, 18), at(-10, -3, 26), [A[0] - 2, A[1] - 2, A[2] - 2], 12), 1.5, 1.3, GRN);
    path(bez(G, at(5, 2, 12), at(13, 4, 15), [B[0] - 1, B[1] - 1, B[2] - 2], 12), 1.4, 1.1, GRN);
    bloom(A, 13.5, RED, RED[3], [0.16 + s1 * 0.04, 0.4 - s1 * 0.04, 0.9], s1 * 0.05);
    bloom(B, 10.5, ramp(["#c04a78", "#ff9ebc", "#f4f4fa", "#fffefd", "#fffefd"]), PINK[3], [0.5 + s2 * 0.04, 0.14 - s2 * 0.04, 0.85], s2 * 0.06 + 0.4);
    const t = f / N;
    if (t < 0.92) {
      const c = at(6 + t * 24 + Math.sin(a * 2) * 3, 10, 50 - t * 42), q = a * 2;
      leaf(c, [Math.cos(q), -Math.cos(q), Math.sin(q)], [0.5, 0.5, 0.7], 3.2, 2, 0.8, RED);
    }
  }

  prepare();
  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return anemone_bloom_iso;
}
]);
