window.pixelBatch("5361-iso",[
function(){
const ski_moguls_iso = (() => {
  // こぶ斜面のモーグル　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 57; K = 0.79;
  const SNOW = ramp("#dceafd", 0.36), SIDE = ramp("#8fa9dc", 0.45), PANT = ramp("#2e3870", 0.45), JK = ramp("#f04a3c"), HEL = ramp("#2b6fe0"), SKI = ramp("#3fd8c8"), SKIN = ramp("#ffd1a8", 0.4), GOG = flat("#ff9a2a"), dk = ramp("#2a1c30", 0.3), tip = ramp("#ffd93d"), pole = C("#59607a");
  const slope = x => 15 - x * 0.27;

  function build(t, S) {
    const scroll = t * 56 * 2 / N, air = t >= 32, u = (t - 32) / 16;
    // 斜面の台
    S.fpr(-11, 11, [[-28, 0], [28, 0], [28, slope(28)], [-28, slope(-28)]], SNOW, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (Math.floor(x + scroll + 500) * 5 + Math.floor(y + 40) * 7) % 37 === 0 ? [SNOW[1], SNOW[2], SNOW[3], SNOW[4], SNOW[4]] : SNOW;
      if (z < 3.5) return SIDE;
      return z > slope(x) - 2 ? SNOW : ((Math.floor(x + y + z) % 5) === 0 ? SIDE : ramp("#b4cdf0", 0.4));
    });
    // こぶ（下りの向きに流れる）
    for (let i = 0; i < 6; i++) {
      const x = ((i * 56 / 3 + (i > 2 ? 9 : 0) - scroll) % 56 + 56) % 56 - 28, y = i > 2 ? 5.5 : -5.5;
      const s = Math.min(1, (28 - Math.abs(x)) / 9);
      if (s > 0.15) S.ell(x, y, slope(x) - 0.6, 7 * s, 5.5 * s, 4.2 * s, SNOW);
    }
    const bend = air ? 0 : 3 + 3 * Math.cos(t * TAU / 8);
    const lift = air ? Math.sin(u * Math.PI) * 10 : 0, spread = air ? Math.sin(u * Math.PI) : 0;
    const foot = slope(0) + 5 + lift;
    const hip = [-3, 0, foot + 15 - bend * 1.1], sh = [2, 0, hip[2] + 11];
    for (const s of [-1, 1]) {
      const fx = spread * s * 2, fy = s * (4.6 + spread * 9), fz = foot + spread * 2;
      const pitch = 0.26 - spread * 0.55 * s * 0.6;
      const a = [fx - 13 * Math.cos(pitch), fy - s * spread * 4, fz + 13 * Math.sin(pitch)], b = [fx + 14 * Math.cos(pitch), fy + s * spread * 5, fz - 14 * Math.sin(pitch)];
      S.rod(a, b, 1.6, 1.6, SKI);
      S.rod(b, [b[0] + 3, b[1], b[2] + 2.6], 1.5, 0.8, tip);
      const knee = [4 + bend * 0.7 - spread * 3, (s * 3 + fy) / 2, (hip[2] + fz) / 2 + 1];
      S.rod([hip[0], s * 3, hip[2]], knee, 2.9, 2.6, PANT);
      S.ell(knee[0], knee[1], knee[2], 2.7, 2.7, 2.7, PANT);
      S.rod(knee, [fx, fy, fz + 3], 2.6, 2.3, PANT);
      S.box(fx, fy, fz + 2.2, 2.8, 2, 1.8, SNOW);
      // ストック
      const hand = [9, s * (9 + spread * 3), sh[2] - 6 + spread * 7];
      S.rod([sh[0], s * 4.5, sh[2] - 2], hand, 2.2, 1.9, JK);
      S.ell(hand[0], hand[1], hand[2], 2, 2, 2, dk);
      S.line(hand, [-6 - spread * 4, s * (12 + spread * 6), foot + 2 + spread * 9], pole, 3, 1);
    }
    S.ell(hip[0], 0, hip[2], 4.6, 5.2, 3.6, PANT);
    S.chain([[hip[0], 0, hip[2] + 2], [sh[0], 0, sh[2] - 1]], 4.6, 5.6, JK, (x, y, z) => (Math.abs(z - sh[2] + 3) < 1 ? tip : JK), 1);
    const hz = sh[2] + 7.6, hx = sh[0] + 1.5;
    S.ell(hx, 0, hz, 6, 6, 6, HEL, (x, y, z) => {
      const dz = z - hz, f = (x - hx) * 0.8 + y * 0.6;
      if (f > 2.2 && dz < 1.8 && dz > -1.6) return dz > 0.6 ? GOG : (dz > -0.4 ? GOG : dk);
      if (f > 2.6 && dz <= -1.6) return SKIN;
      return dz > 3.8 ? ramp("#9fd2ff", 0.4) : HEL;
    });
    if (!air || u > 0.9) {
      for (let i = 0; i < 10; i++) {
        const q = ((t + i * 5) % 8) / 8, p = S.p(-14 - q * 12, (i % 3 - 1) * 6, slope(-14 - q * 12) + 3 + Math.sin(q * Math.PI) * (4 + i % 4 * 2));
        S.fx(p[0], p[1], WHITE, q < 0.6 ? 2 : 1, q < 0.6 ? 2 : 1);
      }
    } else if (u > 0.25 && u < 0.75) {
      S.spark(14, 18, 3, C("#ffd93d")); S.spark(68, 24, 2, C("#7fd8e8"));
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
return ski_moguls_iso;
},
function(){
const muay_thai_headband_iso = (() => {
  // ムエタイの輪冠と腕飾り　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 47; K = 0.93;
  const TH = [ramp("#d0292f"), ramp("#f0ecf6", 0.4), ramp("#2257b8"), ramp("#f5b81c", 0.5)];
  const gold = ramp("#f5b81c", 0.5), red = ramp("#d0292f"), blue = ramp("#2257b8");

  function ring(S, cx, cy, cz, r, tube, n, cols) {
    for (let i = 0; i < n; i++) {
      const g = i / n * TAU;
      S.ell(cx + Math.cos(g) * r, cy + Math.sin(g) * r, cz, tube, tube, tube, cols[Math.floor((i + 1) / 4) % cols.length]);
    }
  }
  function tassel(S, x, y, z, sway, cols, length) {
    for (let k = -3; k <= 3; k++) {
      const c = cols[k < -1 ? 3 : k > 1 ? 1 : 2];
      S.line([x, y, z], [x + k * 0.9 + sway, y - k * 0.9 + sway * 0.3, z - length + Math.abs(k) * 0.5], c, 1, 1);
      S.line([x, y, z], [x + k * 0.5 + sway * 0.8, y - k * 0.5, z - length + 1 + Math.abs(k)], c, 1, 1);
    }
    S.ell(x, y, z, 2.6, 2.6, 2.4, gold);
  }

  function build(t, S) {
    const a = t * TAU / N, bob = 2.6 * Math.sin(a * 2), sw = Math.sin(a * 2 - 1.2) * 2.4;
    const z = 20 + bob;
    // 後ろへ伸びる尾
    S.chain([[3, -17, z], [8, -19, z - 2], [11 + sw * 0.4, -19, z - 8]], 3, 2.2, [red, red, blue, blue], null, 2);
    tassel(S, 11 + sw * 0.4, -19, z - 10, sw, [0, red[1], red[2], red[3]], 10);
    // 頭の輪（二重に巻いた色糸）
    ring(S, -1, -1, z, 19, 3.4, 56, TH);
    ring(S, -1, -1, z + 2.6, 19, 1.3, 70, [gold, TH[0], gold, TH[2]]);
    S.ell(-14.5, -14.5, z + 1, 4, 4, 5, gold);
    // 赤と青の腕紐
    [[-4, 16, red, 1.5, -1], [16, -4, blue, 3.5, 1]].forEach(([x, y, col, ph, side]) => {
      const zz = -2 + Math.sin(a * 2 + ph) * 1.4;
      ring(S, x, y, zz, 6.6, 2.5, 26, [col, col, col, gold]);
      const s2 = Math.sin(a * 2 + ph - 1) * 1.8;
      const e = [x + side * 4.5, y - side * 4.5, zz];
      tassel(S, e[0], e[1], e[2] - 2, s2, [0, col[1], col[2], col[3]], 9);
    });
    // 気合の光
    for (let k = 0; k < 9; k++) {
      if (k % 2 !== Math.floor(t / 6) % 2) continue;
      const g = -Math.PI + (k + 0.5) / 9 * Math.PI, r = 0.65 + 0.35 * Math.sin(a * 4);
      for (let j = 0; j < 3 + Math.round(r * 2); j++) {
        S.fx(40 + Math.cos(g) * (31 + j), 34 - bob + Math.sin(g) * (22 + j), C("#ffc93c"));
      }
    }
    const p = [[10, 14], [68, 12], [40, 70], [13, 32]][Math.floor(t / 4) % 4];
    S.spark(p[0], p[1], t % 4 === 1 || t % 4 === 2 ? 3 : 1, C("#ffe45a"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return muay_thai_headband_iso;
},
function(){
const breakdance_iso = (() => {
  // ブレイクダンスの背回り　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 52; K = 0.86; N = 24;
  const PANT = ramp("#3f6ad0"), PANT2 = ramp("#2b4696"), SHIRT = ramp("#ffb830", 0.5), SKIN = ramp("#f5b488", 0.45), CAP = ramp("#d0292f"), SHOE = ramp("#e8e4f0", 0.4), floor = ramp("#8a86a8", 0.5), floor2 = ramp("#6c688c", 0.5), eye = flat("#251728"), red = flat("#d0292f");

  function still(S) {
    S.cyl(0, 0, -3, 0, 24, 24, floor, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return floor2;
      const r = Math.hypot(x, y);
      return (r > 20.5 && r < 22) || (r > 9 && r < 10.2) ? floor2 : floor;
    });
  }

  function build(t, S) {
    const a = t * TAU / 24;
    const c = Math.cos(a), s = Math.sin(a);
    const P = (r, g, z) => [Math.cos(g) * r, Math.sin(g) * r, z];
    const sh = P(3, a + Math.PI, 6.5);
    const hip = P(5, a, 17 + Math.sin(a * 2));
    const head = P(17, a + Math.PI, 7.8);
    // 脚（大きく開いて回る）
    [0, 1].forEach(k => {
      const g = a + (k ? -1 : 1) * 1.45 ;
      const foot = P(23, g, 31 + (k ? -5 : 5) * s);
      const knee = [(hip[0] + foot[0]) / 2, (hip[1] + foot[1]) / 2, (hip[2] + foot[2]) / 2 + 2];
      const col = k ? PANT2 : PANT;
      S.rod(hip, knee, 4.2, 3.4, col);
      S.ell(knee[0], knee[1], knee[2], 3.4, 3.4, 3.4, col);
      S.rod(knee, foot, 3.4, 2.6, col);
      S.ell(foot[0], foot[1], foot[2], 3, 3, 3, col);
      const toe = [foot[0] - Math.sin(g) * 4.5, foot[1] + Math.cos(g) * 4.5, foot[2] + 1.5];
      S.chain([foot, toe], 3.2, 2.8, SHOE, null, 1.4);
      S.ell(foot[0], foot[1], foot[2] + 2.8, 1.4, 1.4, 1, red);
      // 足先を追う風の弧
      for (let j = 5; j < 24; j++) {
        const b = g - j * 0.085, q = P(25.5, b, 31 + (k ? -5 : 5) * Math.sin(a - j * 0.085));
        S.line(q, q, C(j < 13 ? "#1f8fd0" : "#59c8f0"), 0, j < 13 ? 2 : 1);
      }
    });
    // 胴
    S.ell(hip[0], hip[1], hip[2], 5.8, 5.8, 5, PANT);
    S.chain([sh, hip], 7, 5.4, SHIRT, (x, y, z) => (Math.abs(z - 11.5) < 0.9 ? ramp("#fff6c8", 0.4) : SHIRT), 1.2);
    // 腕は床をつく
    for (const d of [-1, 1]) {
      const hand = P(14, a + d * 1.75, 1.8);
      const el = [(sh[0] + hand[0]) / 2 * 1.1, (sh[1] + hand[1]) / 2 * 1.1, 7];
      S.rod(sh, el, 3, 2.4, SHIRT);
      S.ell(el[0], el[1], el[2], 2.4, 2.4, 2.4, SKIN);
      S.rod(el, hand, 2.3, 2, SKIN);
      S.ell(hand[0], hand[1], hand[2], 2.5, 2.5, 1.9, SKIN);
    }
    // 頭と帽子
    S.ell(head[0], head[1], head[2], 6.6, 6.6, 6.4, SKIN);
    S.ell(head[0], head[1], head[2] + 3.6, 7, 7, 4.2, CAP, (x, y, z) => (z < head[2] + 2.2 ? null : z < head[2] + 3.6 ? ramp("#a4172f") : CAP));
    const g = a + Math.PI;
    S.chain([[head[0] + Math.cos(g) * 5, head[1] + Math.sin(g) * 5, head[2] + 3.4], [head[0] + Math.cos(g) * 10, head[1] + Math.sin(g) * 10, head[2] + 3]], 2.2, 1.4, CAP);
    // 顔はカメラ側
    for (const d of [-1, 1]) S.ell(head[0] + 4.4 + d * 1.9, head[1] + 4.4 - d * 1.9, head[2] - 0.4, 1.1, 1.1, 1.3, eye);
    S.ell(head[0] + 4.3, head[1] + 4.3, head[2] - 3.4, 1.2, 1.2, 0.7, ramp("#8c3a38"));
    if (t % 12 < 6) { S.spark(9, 52, t % 12 < 3 ? 2 : 1, C("#ffd93d")); S.spark(71, 48, t % 12 < 3 ? 1 : 2, C("#ffd93d")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return breakdance_iso;
},
function(){
const horse_racing_iso = (() => {
  // 競走馬と騎手　12fps・48コマ（アイソメトリック立体）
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

  OX = 38; OY = 55; K = 0.87; N = 12;
  const HORSE = ramp("#a84a20", 0.6), FAR = ramp("#7a2e1c"), MANE = ramp("#3e1a1e", 0.4), HOOF = ramp("#3c2c38", 0.4), cloth = ramp("#f4f6fb", 0.4), red = ramp("#d0292f"), PINK = ramp("#ff5c9c", 0.5), BLUE = ramp("#2fb8d8", 0.5), SKIN = ramp("#ffd1a8", 0.4), BOOT = ramp("#3e2a3a", 0.4), CAP = ramp("#ffd93d", 0.5), eye = flat("#251728"), blaze = ramp("#fff0d8", 0.35), rein = C("#2a1c30");

  function build(t, S) {
    const a = t * TAU / 12, bob = 1.6 * Math.sin(a), hb = 1.5 * Math.sin(a + 1), jb = 1.2 * Math.sin(a - 1.2) + bob;
    const leg = (hx, hy, phase, hind, col) => {
      const s = Math.sin(a + phase), c = Math.cos(a + phase);
      const a1 = s * 0.85 + (hind ? -0.1 : 0.15), hz = 21 + bob;
      const kx = hx + Math.sin(a1) * 11, kz = hz - Math.cos(a1) * 10;
      const bend = Math.max(0, c) * 1.3;
      const a2 = hind ? a1 + 0.45 - bend * 0.2 - Math.max(0, -s) * 0.3 : a1 - bend;
      const fx = kx + Math.sin(a2) * 10, fz = kz - Math.cos(a2) * 9;
      S.rod([hx, hy, hz], [kx, hy, kz], 3.6, 2.1, col);
      S.ell(kx, hy, kz, 2.2, 2.2, 2.2, col);
      S.rod([kx, hy, kz], [fx, hy, fz], 1.9, 1.7, col);
      S.ell(fx, hy, fz, 2.4, 2.4, 2, HOOF);
    };
    leg(-10, -5, 2.4, true, FAR);
    leg(12, -5, 5.3, false, FAR);
    // 胴
    S.ell(-9, 0, 27 + bob, 11.5, 8.5, 10, HORSE);
    S.ell(8, 0, 26 + bob, 11, 8, 9.6, HORSE);
    S.rod([-9, 0, 28 + bob], [9, 0, 27 + bob], 8.2, 8.2, HORSE);
    leg(-11, 6, 3.1, true, HORSE);
    leg(12, 6, 0, false, HORSE);
    // 尾
    for (let k = 0; k < 4; k++) {
      const w = Math.sin(a - k * 0.6) * 2.5;
      S.chain([[-19, k - 1.5, 30 + bob - k], [-25, k * 1.6 - 2, 30 + bob - k * 2 + w * 0.5], [-30 + k, k * 2 - 3, 27 + bob - k * 3 + w]], 2.3, 0.9, MANE, null, 1.4);
    }
    // 首と頭
    S.chain([[13, 0, 30 + bob], [22, 0, 45 + hb]], 7.2, 4.6, HORSE, null, 1.8);
    S.ell(23, 0, 47 + hb, 5.6, 5, 5, HORSE);
    S.chain([[24, 0, 46 + hb], [32, 0, 39 + hb]], 4.4, 3, HORSE, (x, y, z) => (Math.abs(y) < 1.5 && z > 41 + hb ? blaze : HORSE), 1.6);
    S.ell(33, 0, 38 + hb, 3.2, 3.2, 2.8, FAR);
    for (const s of [-1, 1]) {
      S.rod([21, s * 3, 50 + hb], [20, s * 4.5, 57 + hb], 2.1, 0.5, HORSE);
      S.ell(27.5, s * 4, 47 + hb, 1.3, 1, 1.4, eye);
    }
    S.line([30, 4, 39 + hb], [33, 2.5, 42 + hb], rein, 3, 1);
    // たてがみ
    for (let k = 0; k < 6; k++) {
      const x = 21 - k * 2.4, z = 51 - k * 3.2 + hb * (1 - k / 6) + bob * (k / 6);
      S.chain([[x, 0, z], [x - 6, -1, z + 1 - Math.sin(a - k) * 2]], 2.2, 0.8, MANE, null, 1.3);
    }
    // 鞍下の布と番号
    S.box(-1, 0, 33 + bob, 6.5, 9, 3.6, cloth, (x, y, z) => (Math.abs(x + 1) < 2.4 && Math.abs(z - 32 - bob) < 2.6 ? red : cloth));
    // 騎手
    for (const s of [-1, 1]) {
      S.rod([-6, s * 6, 40 + jb], [3, s * 9, 39 + jb], 3, 2.6, cloth);
      S.rod([3, s * 9, 39 + jb], [-1, s * 10, 32 + bob], 2.3, 2, BOOT);
    }
    const stripe = (x, y, z) => (Math.floor((x + z - jb + 200) / 4) % 2 === 0 ? BLUE : PINK);
    S.chain([[-9, 0, 42 + jb], [3, 0, 46 + jb]], 4.4, 5, PINK, stripe, 1.8);
    S.ell(8, 0, 51 + jb, 4.8, 4.8, 4.8, SKIN);
    S.ell(7.4, 0, 53 + jb, 5.6, 5.6, 4.2, red, (x, y, z) => (z < 51.8 + jb ? null : z > 55.5 + jb ? CAP : red));
    S.ell(11.6, 2.4, 51 + jb, 1, 1, 1.1, eye);
    for (const s of [-1, 1]) {
      S.rod([2, s * 5, 47 + jb], [11, s * 6, 43 + jb], 2.5, 2, BLUE);
      S.ell(12, s * 5.6, 42.6 + jb, 1.8, 1.8, 1.8, SKIN);
      S.line([12, s * 5, 42 + jb], [31, s * 3, 40 + hb], rein, 3, 1);
    }
    // はね上がる土と風切り線
    for (let i = 0; i < 14; i++) {
      const p = ((t + i * 5) % 12) / 12;
      const q = S.p(-13 - p * 16 - (i % 4) * 2, (i % 5) * 3 - 6, Math.sin(p * Math.PI) * (4 + (i % 5) * 2.4));
      S.fx(q[0], q[1], C(i % 3 === 0 ? "#6e4628" : i % 3 === 1 ? "#a8703c" : "#d0a064"), 2, p < 0.5 ? 2 : 1);
    }
    const y = t % 12 < 6 ? 0 : 2;
    for (let j = 0; j < 11; j++) { S.fx(6 + j, 25 + y + Math.floor(j / 2), C("#7fb0e0")); S.fx(9 + j, 33 - y + Math.floor(j / 2), C("#a8ccee")); }
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return horse_racing_iso;
},
function(){
const granite_block_iso = (() => {
  // 御影石の切り石　12fps・48コマ（アイソメトリック立体）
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

  OX = 39; OY = 54; K = 0.9;
  const G = ramp("#b4b3c0", 0.55), POL = ramp("#d0d0da", 0.5), ROUGH = ramp("#77748a", 0.62), ROUGH2 = ramp("#8a889e", 0.6);
  const dark = ramp("#4a4858", 0.5), pink = ramp("#b89a9e"), lightg = ramp("#f4f2f6", 0.3), HI = ramp("#f4f4f8", 0.3), mica = ramp("#34324a", 0.3);
  const hash = (x, y, z) => (Math.imul(Math.floor(x + 64) * 374761 + Math.floor(y + 64) * 668265 + Math.floor(z + 64) * 2147483 + 12345, 1274126177) >>> 11) % 29;
  const speck = base => (x, y, z) => {
    const n = hash(x * 0.99, y * 0.99, z * 0.99);
    return n < 2 ? mica : n === 2 || n === 3 ? pink : n === 4 || n === 5 ? lightg : n === 6 ? dark : base;
  };

  function build(t, S) {
    const sweep = -44 + t * 94 / N;
    const polish = (x, y, z, base) => {
      const d = x - y * 0.6 + z * 0.7 - sweep;
      if ((d > 0 && d < 8) || (d > 11 && d < 14)) {
        const n = hash(x, y, z);
        return n < 2 ? dark : n < 5 ? pink : HI;
      }
      return speck(base)(x, y, z);
    };
    // 磨き面をもつ本体
    S.box(-3, 0, 15, 19, 16, 15, G, (x, y, z, nx, ny, nz) => polish(x, y, z, nz > 0.5 ? POL : G));
    // 右側の荒い割り面
    const rock = [
      [17, -10, 7, 6, 7, 8, ROUGH], [18, 4, 9, 6.5, 9, 9, ROUGH2], [16, -5, 21, 6, 9, 9, ROUGH2],
      [16, 9, 22, 6, 7, 8, ROUGH], [18, 11, 6, 5, 6, 7, ROUGH], [17, -10, 25, 4, 6, 5, ROUGH]
    ];
    rock.forEach(([x, y, z, hx, hy, hz, m], i) => {
      const pl = [[1, 0.35 * (i % 2 ? 1 : -1), 0.15], [1, -0.4, 0.55], [1, 0.5, -0.3], [-1, 0, 0], [0, 1, 0.2], [0, -1, 0.1], [0, 0.2, 1], [0, 0, -1], [0.5, 0.2, 1]];
      const lim = [hx, hx, hx * 1.05, hx, hy, hy, hz, hz, hz * 0.95];
      const planes = pl.map((n, k) => {
        const l = Math.hypot(n[0], n[1], n[2]);
        return [n[0] / l, n[1] / l, n[2] / l, (n[0] * x + n[1] * y + n[2] * z) / l + lim[k]];
      });
      S.hull(planes, [x, y, z], Math.hypot(hx, hy, hz) * 1.2, m, speck(m));
    });
    // 欠けら
    for (const [x, y, r] of [[-4, 25, 3.6], [11, 23, 2.4], [28, -7, 3]]) S.hull([[1, 0.3, 0.6, (x + 0.3 * y + 0.6) / 1.204 + r], [-1, 0, 0.4, -x / 1.077 + r], [0, 1, 0.5, (y + 0.5) / 1.118 + r], [0, -1, 0.6, (-y + 0.6) / 1.166 + r], [0, 0, 1, r * 1.3], [0, 0, -1, 0]], [x, y, r / 2], r * 2, ROUGH2, speck(ROUGH2));
    S.line([-22, 16, 30], [16, 16, 30], C("#eeecf4"), 2);
    S.line([16, 16, 30], [16, -16, 30], C("#e4e2ec"), 2);
    S.line([16, 16, 1], [16, 16, 30], C("#c8c6d6"), 2);
    for (const [x, y, z, p] of [[-12, -6, 31, 0], [8, 16.5, 22, 16], [-18, 16.5, 8, 32]]) {
      const k = (t + p) % 48;
      if (k < 9) { const q = S.p(x + Math.floor(k / 3), y, z); S.spark(q[0], q[1], k < 3 || k > 5 ? 2 : 4, C("#fff6c8")); }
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
return granite_block_iso;
},
function(){
const labradorite_iso = (() => {
  // 虹光る曹灰長石　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 54; K = 1.02;
  const BASE = ramp("#4a5064", 0.62), VEIN = ramp("#66708a", 0.6), foot = ramp("#76432c");
  const HUES = [["#14505c", "#1c8a90", "#2fc8b8", "#a0fff0"], ["#14386e", "#1e62b8", "#3aa0f0", "#b4e4ff"], ["#1f5a36", "#2f9c58", "#7ee06a", "#e8ffb0"], ["#6e5212", "#b8861c", "#f0c83c", "#fff6b0"]].map(h => h.map(c => ramp(c, 0.34)));
  // 多面体の原石（磨いた上面と側面）
  const PLANES = [
    [0, 0, 1, 31], [0, 0, -1, -4], [0, 1, 0, 14], [1, 0, 0, 17], [-1, 0, 0, 18], [0, -1, 0, 15],
    [1, 1, 0, 25], [-1, 1, 0, 24], [1, -1, 0, 26], [-1, -1, 0, 25],
    [0.1, 1, 0.75, 24], [1, 0.1, 0.75, 27], [-1, 0, 0.7, 26], [0, -1, 0.7, 24], [0.8, 0.8, 1, 34], [-0.8, 0.8, 1, 33], [1, 1, 0.3, 30]
  ];

  function still(S) {
    S.vpr(0, 4, [[-19, -10], [-12, -17], [13, -17], [20, -10], [20, 10], [13, 16], [-12, 16], [-19, 10]], foot, (x, y, z) => ((Math.floor(x + z * 2 + 40) % 6) === 0 ? [foot[0], foot[0], foot[1], foot[2], foot[3]] : foot));
  }

  function build(t, S) {
    const a = t * TAU / N;
    S.hull(PLANES, [0, 0, 17], 27, BASE, (x, y, z) => {
      const u = (x - y) * 0.95, v = (x + y) * 0.5 - z + 17; // 画面上の座標
      const zone = (cu, cv, ru, rv, phase, hue) => {
        const ou = u - cu - Math.cos(a + phase) * 3.5, ov = v - cv - Math.sin(a + phase) * 2.5;
        const p = ou * 0.77 - ov * 0.64, q = ou * 0.64 + ov * 0.77;
        const k = 1 - Math.hypot(p / ru, q / rv) + Math.sin(v * 0.8 + u * 0.2) * 0.18;
        const power = 0.55 + 0.45 * Math.sin(a + phase);
        if (k <= 0 || power < 0.15) return null;
        const lv = k * 0.9 + power * 0.55 + Math.sin(u * 0.9 + Math.sin(v * 0.5) * 2) * 0.12 - 0.25;
        if (lv < 0.2) return (Math.floor(u + v + 99)) % 2 === 0 ? hue[0] : null;
        return hue[lv < 0.45 ? 0 : lv < 0.7 ? 1 : lv < 1 ? 2 : 3];
      };
      const h = Math.floor((t + 6) / 24) % 2;
      return zone(-9, -8, 21, 10, 0, HUES[h]) || zone(9, 9, 18, 9, 2.4, HUES[1 - h]) || zone(12, -11, 11, 6, 4.2, HUES[2]) || zone(-13, 11, 12, 6, 3.5, HUES[3]) ||
        (Math.sin(x * 0.35 + y * 0.18 + z * 0.2 + Math.sin(y * 0.3) * 2) > 0.82 ? VEIN : BASE);
    });
    for (const [x, y, z, p] of [[-6, 4, 32, 0], [13, 9, 22, 20], [14, -8, 27, 34]]) {
      const k = (t + p) % 48;
      if (k < 12) { const q = S.p(x, y, z); S.spark(q[0], q[1], k < 3 || k > 8 ? 2 : 4, C("#c8fff6")); }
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
return labradorite_iso;
},
function(){
const zoukin_iso = (() => {
  // 絞った雑巾とバケツの端　12fps・48コマ（アイソメトリック立体）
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

  // 部品が画面に映る範囲 [左, 右, 上, 下]
  function bounds(p) {
    if (p.k === 2 && !p.M) {
      const b = scr(p.bc), e = p.e, w = e[0] * e[0] + e[1] * e[1];
      const rx = K * Math.sqrt(w) + 1, ry = K * Math.sqrt(w / 4 + e[2] * e[2]) + 1;
      return [b[0] - rx, b[0] + rx, b[1] - ry, b[1] + ry];
    }
    if (p.k === 1) {
      const q = p.q, M = p.M, t = p.t;
      const end = z => scr(M ? [M[0] * q[0] + M[1] * q[1] + M[2] * z + t[0], M[3] * q[0] + M[4] * q[1] + M[5] * z + t[1], M[6] * q[0] + M[7] * q[1] + M[8] * z + t[2]] : [q[0], q[1], z]);
      const a = end(q[2]), b = end(q[3]), r = K * Math.max(q[4], q[4] + q[5] * (q[3] - q[2]));
      const rx = r * 1.4143 + 1, ry = r * (M ? 1.2248 : 0.7072) + 1;
      return [Math.min(a[0], b[0]) - rx, Math.max(a[0], b[0]) + rx, Math.min(a[1], b[1]) - ry, Math.max(a[1], b[1]) + ry];
    }
    const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
    return [b[0] - rx, b[0] + rx, b[1] - ry, b[1] + ry];
  }

  function raster() {
    for (const p of prims) {
      const b = bounds(p);
      const xa = Math.max(2, Math.floor(b[0])), xb = Math.min(size - 3, Math.ceil(b[1]));
      const ya = Math.max(2, Math.floor(b[2])), yb = Math.min(size - 3, Math.ceil(b[3]));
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
  const front = (j, o, d) => col[j] && oid[j] > 0 && oid[j] !== o && dep[j] > d;
  function compose() {
    for (let i = 0; i < len; i++) {
      if (!col[i]) { px[i] = 0; continue; }
      const d = dep[i] + 6, o = oid[i];
      px[i] = o > 0 && (front(i - 1, o, d) || front(i + 1, o, d) || front(i - size, o, d) || front(i + size, o, d)) ? lin[i] : col[i];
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

  OX = 40; OY = 61; K = 0.9;
  const SKIN = ramp("#f5b488", 0.45), CL = ramp("#dfe3f2", 0.45), CL2 = ramp("#b8bcd8", 0.45), blue = ramp("#3a5aa8"), redS = ramp("#d0292f"), SL = ramp("#2f74a4"), PAIL = ramp("#6e94ae", 0.55), RIM = ramp("#a8cce0", 0.45), water = ramp("#4aa4d4", 0.4), ripple = ramp("#c8f0ff", 0.3), deep = ramp("#2f7fb4", 0.4), drop = ramp("#59c8f0", 0.35);

  function hand(S, x, y, z, s) {
    S.rod([x + s * 5, y, z], [x + s * 12, y, z - 3], 4.8, 5.4, SL);
    S.rod([x + s * 4.5, y, z], [x + s * 6, y, z - 0.6], 5.2, 5.2, CL2);
    S.ell(x + s * 1, y - 1, z, 4.6, 4.8, 5.6, SKIN);
    for (let i = -1; i <= 2; i++) S.chain([[x + s * (i * 2.6 - 1), y - 1, z + 5.2], [x + s * (i * 2.6 - 1), y + 5, z + 3], [x + s * (i * 2.6 - 1), y + 5.6, z - 2]], 1.55, 1.45, SKIN, null, 1.3);
    S.chain([[x + s * 1, y + 1, z - 4.6], [x - s * 3, y + 5, z - 4]], 2.2, 1.8, SKIN, null, 1.2);
  }

  function still(S) {
    // バケツの端
    S.cyl(0, 3, -4, 11, 16.5, 20.5, PAIL, (x, y, z) => (Math.abs(z - 2) < 0.9 ? RIM : PAIL));
    for (let i = 0; i < 44; i++) {
      const g = i / 44 * TAU;
      S.ell(Math.cos(g) * 20.4, 3 + Math.sin(g) * 20.4, 11.4, 1.7, 1.7, 1.5, RIM);
    }
  }

  function build(t, S) {
    const a = t * TAU / N, flatP = t >= 30 && t < 46;
    S.cyl(0, 3, 10, 11.3, 19, 19, water, (x, y) => {
      const r = Math.hypot(x, y - 3);
      return Math.sin(r / 1.6 - a * 4) > 0.82 ? ripple : r > 15 ? deep : water;
    });
    if (!flatP) {
      const tw = t < 30 ? t * 0.9 : 0, rot = t < 30 ? 1.8 * Math.sin(a * 4) : 0;
      for (let i = 0; i <= 24; i++) {
        const q = i / 24, x = -21 + q * 42, sag = Math.sin(q * Math.PI);
        const r = 6.4 - sag * 1.6 + Math.sin(x / 2.6 + tw * 0.7) * 1;
        const z = 34 - sag * 4 + rot * (1 - 2 * q);
        S.ell(x, 0, z, 3.2, r, r, CL, (lx, ly, lz) => {
          const g = Math.atan2(lz - z, ly);
          const twist = (((lx * 0.9 + g * 6 + tw * 2) % 11) + 11) % 11;
          if (twist < 1.4) return CL2;
          if (twist < 2.6) return blue;
          return CL;
        });
      }
      hand(S, -21, 0, 34 + rot, -1);
      hand(S, 21, 0, 34 - rot, 1);
      for (let i = 0; i < 9; i++) {
        const p = ((t + i * 8) % 16) / 16, x = -12 + (i * 11) % 24;
        const z = 25 - p * p * 13;
        S.ell(x, 2 + (i % 3) * 3, z, 1.6, 1.6, 2.3, drop);
      }
      if (t % 8 < 4) for (const x of [-9, 0, 9]) S.line([x, 0, 40], [x * 1.3, 0, 45], C("#59a8d8"), 2, 1);
    } else {
      const k = t - 30, snap = [3, -2, 1, -1][k] || 0;
      for (let i = 0; i < 14; i++) {
        const x0 = -19 + i * 38 / 14, x1 = x0 + 38 / 14, mid = (i + 0.5) / 14;
        const w = Math.sin(mid * Math.PI) * (snap + Math.sin(x0 / 5 - k) * 0.8);
        S.box((x0 + x1) / 2, w, 30, (x1 - x0) / 2 + 0.15, 1.3, 12, CL, (x, y, z) => {
          const u = x + 19, v = 42 + 0 - z;
          if (u < 2 || u > 36 || v < 2 || v > 22) return CL2;
          if ((Math.floor(v) % 7 === 3 && Math.floor(u) % 3 !== 0) || (Math.floor(u) % 7 === 0 && Math.floor(v) % 3 !== 0)) return blue;
          if ((Math.floor(u) % 14 === 3 || Math.floor(u) % 14 === 4) && Math.floor(v) % 7 === 6) return redS;
          return CL;
        });
      }
      hand(S, -21, 0, 36, -1);
      hand(S, 21, 0, 36, 1);
      if (k < 8) {
        S.spark(15, 14, k < 4 ? 3 : 2, C("#ffd93d")); S.spark(66, 24, k < 4 ? 2 : 3, C("#ffd93d"));
        for (let i = 0; i < 6; i++) S.ell(-15 + i * 6, 4 + (i % 2) * 3, 18 - k * 0.9, 1.3, 1.3, 1.8, drop);
      } else S.spark(52, 30, k % 4 < 2 ? 3 : 2, C("#fff29a"));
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
return zoukin_iso;
},
function(){
const sleep_mask_iso = (() => {
  // 安眠アイマスク　12fps・48コマ（アイソメトリック立体）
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

  OX = 38; OY = 55; K = 0.94;
  const NAVY = ramp("#2e3d8c", 0.55), PIPE = ramp("#9c88dc", 0.45), STRAP = ramp("#6470bc", 0.45), thread = flat("#fff6d8"), pink = flat("#e878a8");

  function build(t, S) {
    const a = t * TAU / N, bob = 1.6 * Math.sin(a), z = 22 + bob;
    // 後ろへ回る紐
    const strap = [];
    for (let i = 0; i <= 16; i++) {
      const g = i / 16 * Math.PI;
      strap.push([-Math.cos(g) * 27, -2 - Math.sin(g) * 23, z + 2 + Math.sin(g) * 6]);
    }
    S.chain(strap, 2, 2, STRAP, null, 1.2);
    // ふっくらした二山
    const curve = (x, zz, cx) => zz - (z + 3 - 4 * (1 - ((x - cx) / 7.5) ** 2));
    const face = cx => (x, y, lz) => {
      const dx = x - cx, d = Math.hypot(dx / 15.5, (lz - z) / 12.5);
      if (y > 1) {
        if (Math.abs(dx) <= 8 && Math.abs(curve(x, lz, cx)) < 1.1) return thread;
        for (const e of [-6.5, -3, 0.5, 4, 7]) {
          const base = z + 3 - 4 * (1 - (e / 7.5) ** 2), h = base - lz;
          if (h > 0.5 && h < 4 && Math.abs(dx - e - e * h * 0.07) < 0.75) return thread;
        }
        if (Math.hypot(dx - (cx < 0 ? -10 : 10), (lz - z + 2) / 0.8) < 2.4) return pink;
      }
      if (d > 0.9) return PIPE;
      if (d > 0.76 && Math.floor(x + lz + 80) % 3 === 0) return PIPE;
      return NAVY;
    };
    for (const cx of [-13.5, 13.5]) S.ell(cx, 0, z, 15.5, 7, 12.5, NAVY, face(cx));
    S.box(0, -0.5, z + 2.5, 8, 4, 6.5, NAVY, (x, y, lz) => (lz > z + 8 || lz < z - 2.8 ? PIPE : NAVY));
    // 白い月
    const moon = ["...####.", "..###...", ".###....", "####....", "####....", ".####..#", "..#####.", "...###.."];
    const m = S.p(0, 3, z + 14);
    S.art(m[0] - 4 + Math.round(2 * Math.sin(a)), m[1] - 6, moon, { "#": C("#fff6c0") });
    for (const [x, y, p] of [[10, 34, 0], [22, 16, 12], [52, 10, 24], [70, 50, 36]]) {
      const on = Math.sin(a * 2 + p) > 0.3;
      if (on) S.spark(x, y, 1, C("#8c9ae8")); else S.fx(x, y, C("#8c9ae8"));
    }
    // 眠りの小さな輪
    for (let i = 0; i < 3; i++) {
      const p = ((t + i * 16) % 48) / 48, r = 1.8 + p * 3;
      const cx = 51 + p * 15 + Math.sin(p * TAU) * 2, cy = 31 - p * 22;
      for (let j = 0; j < 26; j++) {
        const g = j / 26 * TAU;
        S.fx(cx + Math.cos(g) * r, cy + Math.sin(g) * r, C(Math.sin(g) < 0 ? "#6cb8f0" : "#38407c"));
      }
      S.fx(cx - r * 0.35, cy - r * 0.35, WHITE);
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
return sleep_mask_iso;
},
function(){
const pedometer_iso = (() => {
  // 腰につける歩数計　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 56; K = 0.94;
  const BODY = ramp("#36b4bc", 0.55), SIDE = ramp("#24889a", 0.5), METAL = ramp("#c3cbdc", 0.55), BTN = ramp("#ff8a3c"), LCD = flat("#bfe49c"), LCDs = flat("#8cb474"), LCDh = flat("#d8f4b8"), INK = flat("#1f3a2c"), INK2 = flat("#5a7a54"), DIAL = flat("#24384e"), DIALh = flat("#4a6a84"), BOB = ramp("#ffcb3d", 0.5), rod = flat("#eef2fa"), mark = flat("#7fa0b8"), orange = flat("#e0601c"), green = flat("#2a6a3a"), off = flat("#9cc484"), glint = flat("#d8fff8");
  const FOOT = [".##.", "####", "####", "####", ".##.", "....", ".##.", ".##."];

  function build(t, S) {
    const steps = Math.floor(t / 6), swing = Math.sin(t * TAU / 12), CZ = 27;
    // 腰につけるクリップ
    S.box(0, -8.5, CZ + 18, 9, 3, 13, METAL);
    S.box(0, -8.5, CZ + 30, 7, 3.6, 2.6, SIDE);
    // 本体（丸い厚みのある器具）
    S.rod([0, -7, CZ], [0, 3, CZ], 27, 27, SIDE);
    // 正面の板：局所座標は x=横、y=下向き
    S.xf(Rx(-Math.PI / 2), [0, 3, CZ]);
    S.cyl(0, 3, CZ, CZ + 3.4, 27, 24.6, BODY, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return BODY;
      const u = x, v = y - 3;
      // 液晶の窓
      if (Math.abs(u) <= 18 && v >= -20 && v <= 2) {
        if (Math.abs(u) > 16 || v < -18 || v > 0.4) return METAL;
        if (v < -16.5) return LCDs;
        const step = steps % 2;
        for (let f = 0; f < 2; f++) {
          const i = Math.floor(u - (f ? -8 : -14)), j = Math.floor(v - (-15 + (step === f ? 0 : 1.2)));
          if (FOOT[j] && FOOT[j][i] === "#") return step === f ? INK : INK2;
        }
        const i = Math.floor((u + 1) / 3.6);
        if (i >= 0 && i < 4 && ((u + 1) % 3.6) < 2.4) {
          const h = 2.5 + ((i + steps) % 4) * 2.2;
          if (v < -6 && v > -6 - h) return INK;
        }
        const g = Math.floor((u + 15.5) / 3.9);
        if (g >= 0 && g < 8 && ((u + 15.5) % 3.9) < 2.8 && v > -4 && v < -0.6) return g <= steps % 8 ? (g > 5 ? orange : green) : off;
        return (u + v > -12 && u + v < -7) ? LCDh : LCD;
      }
      // 振り子の見える小窓
      const du = u, dv = v - 11.5, d = Math.hypot(du / 1.25, dv);
      if (d < 11) {
        if (d > 9.2) return METAL;
        const g = swing * 0.75, bx = Math.sin(g) * 9, by = -5 + Math.cos(g) * 9;
        const bd = Math.hypot(du - bx, dv - by);
        if (bd < 3.6) return bd > 2.6 ? ramp("#8a5412") : BOB;
        if (Math.hypot(du, dv + 5) < 2) return METAL;
        const k = Math.max(0, Math.min(1, (du * bx + (dv + 5) * (by + 5)) / (bx * bx + (by + 5) * (by + 5))));
        if (Math.hypot(du - bx * k, dv + 5 - (by + 5) * k) < 0.9) return rod;
        if (Math.abs(Math.hypot(du, dv + 5) - 11.8) < 0.8 && dv > 3 && Math.abs(du) < 8) return mark;
        return du + dv < -7 ? DIALh : DIAL;
      }
      if (Math.abs(Math.hypot(u, v) - 22) < 0.9 && u + v < -14) return glint;
      return BODY;
    });
    S.xf(null);
    // 横のボタン
    S.box(26.5, -2, CZ + 8, 2.6, 3.6, 4.4, BTN);
    S.box(20, -2, CZ + 19.5, 2.4, 3.6, 2.4, METAL);
    if (Math.abs(swing) > 0.85) {
      const s = swing > 0 ? 1 : -1, q = S.p(s * 17, 7, CZ - 14);
      for (let j = 0; j < 4; j++) { S.fx(q[0] + s * (3 + j), q[1] + j, C("#fff29a")); S.fx(q[0] + s * (6 + j), q[1] - 4 + Math.floor(j / 2), C("#fff29a")); }
    }
    for (let i = 0; i < 2; i++) if ((steps + i) % 2) S.spark(i ? 70 : 9, i ? 24 : 62, t % 6 < 3 ? 3 : 2, C("#ffd93d"));
  }

  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) px.set(cache[t]);
    else { render(t); cache[t] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return pedometer_iso;
},
function(){
const gravity_orb_iso = (() => {
  // 吸い込む重力球　12fps・48コマ（アイソメトリック立体）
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

  OX = 40; OY = 41; K = 0.83;
  const CORE = ramp("#130828", 0.5), ARM = ramp("#4a1a7c", 0.45), MID = ramp("#27104a", 0.45), EDGE = ramp("#8c34c8", 0.45), HOT = ramp("#e47cff", 0.35), hole = flat("#05020c"), glint = flat("#e0b8ff");
  const rock = ramp("#8a7480", 0.6), leaf = ramp("#56b447", 0.55), vein = ramp("#c8f080", 0.3), ground = C("#8c34c8"), ground2 = C("#6c38b8");

  function build(t, S) {
    const a = t * TAU / N, pulse = Math.sin(a * 4), R = 27;
    // 床に広がる重力のゆがみ（2:1の同心円）
    for (let k = 0; k < 3; k++) {
      const p = ((k / 3 - t / 48 * 2) % 1 + 1) % 1, r = 5 + p * 19;
      for (let i = 0; i < 90; i++) {
        const g = i / 90 * TAU;
        if ((i + k * 2) % 5 < 2) continue;
        const q = [Math.cos(g) * r, Math.sin(g) * r, -24];
        S.line(q, q, p < 0.5 ? ground : ground2, 0, 1);
      }
    }
    // 黒紫の球
    S.ell(0, 0, 0, 13.5, 13.5, 13.5, CORE, (x, y, z) => {
      const u = (x - y) * 0.707, v = (x + y) * 0.408 - z * 0.816; // 画面向きの座標
      const d = Math.hypot(u, v), swirl = Math.sin(Math.atan2(v, u) * 2 + d * 0.7 - a * 4);
      if (d < 4) return hole;
      if (Math.hypot(u + 6, v + 7) < 2.2) return glint;
      if (d > 12.2 + pulse * 0.5) return HOT;
      if (d > 10.6) return EDGE;
      return swirl > 0.6 ? EDGE : swirl > 0 ? ARM : swirl > -0.6 ? MID : CORE;
    });
    // ゆがんだ光の輪（傾いた二重の帯）
    const M = mul(Rz(-Math.PI / 4), Ry(0.3));
    for (let i = 0; i < 170; i++) {
      const g = i / 170 * TAU, warp = 1 + 0.07 * Math.sin(g * 3 + a * 4);
      const v = [Math.cos(g) * R * warp * 0.98, Math.sin(g) * R * warp * 0.82, 0];
      const q = ap(M, v);
      const k = (((i / 170 - t / 24) % 0.5) + 0.5) % 0.5 * 2;
      const c = C(k > 0.8 ? "#ffffff" : k > 0.55 ? "#ff9cf0" : k > 0.3 ? "#c45cf0" : "#6c38b8");
      S.line(q, q, c, 0, k > 0.45 ? 2 : 1);
      if (k > 0.7) S.line([q[0], q[1], q[2] - 1], [q[0], q[1], q[2] - 1], c, 0, 2);
    }
    // 渦を描いて吸い込まれる小石と葉
    for (let i = 0; i < 9; i++) {
      const p = (i * 0.444 + t / 48) % 1;
      const g = i * TAU / 9 * 4 + p * p * 4, r = 28 * (1 - p * p * 0.9);
      const x = Math.cos(g) * r * 0.95, y = Math.sin(g) * r * 0.95, z = (i % 3 - 1) * 8 * (1 - p) + Math.sin(g * 2) * 3;
      const s = p < 0.55 ? 1 : p < 0.8 ? 0.75 : 0.5;
      if (p > 0.93) { const q = S.p(x, y, z); S.spark(q[0], q[1], 2, C("#e47cff")); continue; }
      if (i % 2) {
        const d = [Math.cos(g + 2) * 4 * s, Math.sin(g + 2) * 4 * s, 1.6 * s];
        S.chain([[x - d[0], y - d[1], z - d[2]], [x, y, z]], 1 * s, 2.8 * s, leaf, null, 1.2);
        S.chain([[x, y, z], [x + d[0], y + d[1], z + d[2]]], 2.8 * s, 0.8 * s, leaf, null, 1.2);
        S.line([x - d[0], y - d[1], z - d[2] + 2], [x + d[0], y + d[1], z + d[2] + 2], vein[2], 4);
      } else {
        const h = 3.6 * s;
        S.hull([[1, 0.2, 0.3, (x + 0.2 * y + 0.3 * z) / 1.063 + h], [-1, 0, 0.4, (-x + 0.4 * z) / 1.077 + h], [0.1, 1, 0.3, (0.1 * x + y + 0.3 * z) / 1.049 + h], [0, -1, 0.5, (-y + 0.5 * z) / 1.118 + h], [0.3, 0.2, 1, (0.3 * x + 0.2 * y + z) / 1.063 + h * 0.85], [0, 0, -1, -z + h * 0.8]], [x, y, z], h * 1.8, rock);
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
return gravity_orb_iso;
}
]);
