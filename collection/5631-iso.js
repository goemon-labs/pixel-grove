window.pixelBatch("5631-iso",[
function(){
const uv_dish_sterilizer_iso = (() => {
  // 紫外線の食器消毒庫　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.845, OX = 45, OY = 60;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const body = ramp("#bcc4d8", 0.5), dk = ramp("#6c7a98"), inner = ramp("#54607c"), foot = ramp("#5a6078");
  const uv1 = flat("#8a5cf0"), uv1b = flat("#7248dc"), uv2 = flat("#b48cff"), shelf = ramp("#d0d8e8", 0.4);
  const china = ramp("#eef0f8", 0.35), chinaU = ramp("#c8c0f4", 0.35), band = ramp("#5878e0"), red = ramp("#f06858"), teal = ramp("#38b8a8"), glass = ramp("#a8d8f0", 0.4), saucer = ramp("#e87858");
  const gl = flat("#d8f0ff"), glU = flat("#f0e0ff"), ledA = flat("#60ffe0"), ledB = flat("#c8a0ff"), off = flat("#386860"), off2 = flat("#584878"), bar = flat("#80f0ff"), pale = flat("#e0c8ff"), ice = flat("#a8e8ff"), ray = flat("#a878ff");
  return function (t, S) {
    const open = t < 6 ? 1 : t < 12 ? 1 - (t - 5) / 7 : t < 40 ? 0 : (t - 39) / 9;
    const lit = t >= 13 && t < 40;
    const pulse = lit && Math.floor(t / 4) % 2 === 0;
    const cup = lit ? chinaU : china;
    for (const x of [-17, 13]) { S.box(x, x + 4, -11, -7, -3, 0, foot); S.box(x, x + 4, 5, 9, -3, 0, foot); }
    S.box(-20, 20, -13, 11, 0, 9, body);
    S.box(-20, 20, -13, 11, 42, 47, body);
    S.box(-20, 20, -13, -10, 9, 42, body, (x, y, z, nx, ny) => (ny < 0.5 ? body : lit ? (z > 26 ? (pulse ? uv2 : uv1) : pulse ? uv1 : uv1b) : inner));
    S.box(-20, -17, -10, 11, 9, 42, body, (x, y, z, nx) => (nx < 0.5 || y > 9 ? body : lit ? uv1b : dk));
    S.box(17, 20, -10, 11, 9, 42, body, (x, y, z, nx) => (nx > 0.5 && y > -7 && y < 5 && z > 14 && z < 36 && ((y + 40) % 3) < 1 ? dk : body));
    S.box(-17, 17, -10, 8, 24, 26, shelf);
    for (const x of [-12, -5, 2]) {
      S.rod([x, -3, 33], [x + 2.4, -1.6, 33], 7, 7, cup, (a, b, c, nx, ny, nz) => (nz > 0.5 && Math.hypot(a, b) < 3.6 ? shelf : nz > 0.5 && Math.hypot(a, b) > 5.4 ? band : cup));
    }
    S.cyl(11, 0, 26, 35, 4, 4.4, red, (x, y, z, nx, ny, nz) => (nz > 0.5 || z > 33 ? china : red));
    S.cyl(-9, 0, 9, 17, 4.4, 5.6, cup, (x, y, z) => (Math.abs(z - 13) < 0.8 ? saucer : cup));
    S.cyl(2, 0, 9, 17, 4.4, 5.6, cup, (x, y, z) => (Math.abs(z - 13) < 0.8 ? saucer : cup));
    S.cyl(11.5, 2, 9, 20, 3.8, 4.8, glass);
    S.box(-14, -10, 11, 12.2, 3, 6, lit ? ledA : off);
    S.box(-7, -3, 11, 12.2, 3, 6, lit ? ledB : off2);
    S.box(4, 16, 11, 12, 2.5, 6.5, foot);
    if (lit) S.box(5, 5 + Math.min(10, (t - 13) / 2.4 + 1), 11, 12.6, 4, 5.4, bar);
    S.xf(Rz(open * 0.95), [-20, 11, 0]);
    S.box(-20, 20, 11, 14, 9, 12, shelf);
    S.box(-20, 20, 11, 14, 39, 42, shelf);
    S.box(-20, -17, 11, 14, 12, 39, shelf);
    S.box(17, 20, 11, 14, 12, 39, shelf);
    S.box(12, 14, 14, 16, 18, 33, china);
    const g = lit ? glU : gl;
    S.line([[-15, 13, 24], [-5, 13, 37]], g);
    S.line([[-11, 13, 22], [-4, 13, 31]], g);
    S.line([[4, 13, 14], [11, 13, 23]], g);
    S.xf(null);
    if (lit) {
      [[-14, 8, 35], [12, 8, 38], [-2, 8, 22], [13, 8, 14], [-13, 8, 13], [4, 8, 36]].forEach((p, i) => {
        const q = (t + i * 5) % 12;
        if (q < 8) S.spark(p, q < 2 || q > 5 ? 1 : 3, i % 2 ? pale : ice);
      });
      for (let k = 0; k < 4; k++) {
        S.dot([-24, 12, 12 + k * 9 + (t % 4)], ray, 1, 2);
        S.dot([24, -12, 12 + k * 9 + ((t + 2) % 4)], ray, 1, 2);
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return uv_dish_sterilizer_iso;
},
function(){
const water_brush_iso = (() => {
  // 水を含む携帯水筆　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.74, OX = 44, OY = 48;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const paper = ramp("#f8f4e8", 0.25), tip = ramp("#40304c"), ink = ramp("#48b8f0", 0.4), pink = ramp("#f078b0", 0.35), violet = ramp("#a880f0", 0.35);
  const blue = ramp("#3878c8"), blueL = ramp("#58a0e8"), clear = ramp("#cce8f4", 0.3), water = ramp("#6cc8f4", 0.4), shine = flat("#ffffff"), bub = flat("#e4f8ff");
  const press = flat("#f08848"), drop = ramp("#80d8ff", 0.35);
  return function (t, S) {
    const sq = t >= 10 && t < 30 ? Math.sin((t - 10) / 20 * Math.PI) : 0;
    const q = (t - 16 + 48) % 48;
    const tx = -10, ty = 9;
    S.box(-26, 18, -12, 26, -3, 0, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return paper;
      const d = Math.hypot(x - tx, y - ty);
      for (const [off, c] of [[0, ink], [7, pink], [14, violet]]) {
        const a = q - off;
        if (a >= 0 && a < 24) {
          const r = 5 + a * 0.6;
          if (d < r && d > r - (a < 14 ? 2.6 : 1.4)) return c;
        }
      }
      return d < 5 + sq * 2.5 ? ink : paper;
    });
    const end = [20, -17, 38];
    const P = (u) => [tx + (end[0] - tx) * u, ty + (end[1] - ty) * u, 1 + (end[2] - 1) * u];
    S.rod(P(0), P(0.1), 0.4, 3.4, ink);
    S.rod(P(0.1), P(0.22), 3.4, 2.4, tip);
    S.rod(P(0.22), P(0.36), 3.4, 4.6, blue);
    const w = 6.2 - sq * 2.4;
    S.rod(P(0.36), P(0.45), 5.6, 5.6, clear);
    S.rod(P(0.45), P(0.62), 5.8, w, water);
    S.rod(P(0.62), P(0.77), w, 5.8, water);
    S.rod(P(0.77), P(0.84), 5.8, 5.8, clear);
    S.rod(P(0.84), P(1), 6.2, 5.6, blueL, (x, y, z) => (z < 1.6 ? blue : blueL));
    const side = (u, r) => { const p = P(u); return [p[0] - r * 0.2, p[1] + r * 0.45, p[2] + r * 0.95]; };
    S.line([side(0.38, 5.6), side(0.56, w + 0.2), side(0.62, w + 0.2), side(0.82, 5.8)], shine, { b: 3 });
    for (let k = 0; k < 3; k++) {
      const u = 0.42 + (((t / 3 + k * 7) % 18) / 18) * 0.38;
      const p = P(u);
      S.dot([p[0] + 3.5, p[1] + 4, p[2] + 1], bub);
    }
    if (sq > 0.1) {
      const dz = ((t - 10) % 8) * 0.7;
      S.ell(tx - 5, ty + 2, 8 - dz, 2, 2, 2.6, drop);
      for (const u of [0.55, 0.68]) {
        const p = P(u), r = 13 - sq * 2;
        S.line([[p[0] - r * 0.5, p[1] - r * 0.5, p[2] + r * 0.7], [p[0] - r * 0.7, p[1] - r * 0.7, p[2] + r]], press, { top: true });
        S.line([[p[0] + r * 0.6, p[1] + r * 0.6, p[2] - r * 0.4], [p[0] + r * 0.85, p[1] + r * 0.85, p[2] - r * 0.6]], press, { top: true });
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return water_brush_iso;
},
function(){
const rail_switch_lever_iso = (() => {
  // 線路の手動転てつてこ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.724, OX = 42, OY = 44;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const gravel = ramp("#8c8690"), g1 = ramp("#b4aeb8"), g2 = ramp("#625c68"), tie = ramp("#9a6434"), tieD = ramp("#744420");
  const rail = ramp("#b8c4dc", 0.5), iron = ramp("#646478"), ironL = ramp("#8890a4"), ball = ramp("#54546c"), gold = ramp("#ffd23c", 0.4), grip = ramp("#d83c30"), bolt = ramp("#e8e8f0"), clk = flat("#ffcb3d");
  return function (t, S) {
    const k = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const sw = k * 5;
    const clack = (t >= 18 && t < 23) || (t >= 40 && t < 45);
    S.zpr(-5, 0, [[-22, -30], [16, -30], [24, -4], [24, 28], [-22, 28]], gravel, (x, y, z, nx, ny, nz) => {
      const h = ((Math.floor(x / 2) * 37 + Math.floor(y / 2) * 91 + Math.floor(z / 2) * 17) % 7 + 7) % 7;
      return h === 0 ? g1 : h === 3 ? g2 : gravel;
    });
    for (let i = 0; i < 5; i++) {
      const y = -26 + i * 11.5;
      S.box(-20, 12, y, y + 5, 0, 3, tie, (x) => (x < -18 || x > 10 ? tieD : tie));
    }
    S.box(-17, -14.4, -29, 27, 3, 6.4, rail);
    S.box(3.4, 6, -29, 27, 3, 6.4, rail);
    S.rod([-11 + sw, -28, 4.8], [-11 + 0.5, 27, 4.8], 1.5, 1.5, rail);
    S.rod([-3 + sw, -28, 4.8], [-3 + 0.5, 27, 4.8], 1.5, 1.5, rail);
    S.rod([-10 + sw, -13, 4.6], [22, -2, 4.6], 1.3, 1.3, ironL);
    S.box(14, 32, -9, 9, 0, 5, iron);
    S.box(18, 28, -5, 5, 5, 10, iron);
    for (const [x, y] of [[16, 7], [30, 7], [30, -7]]) S.ell(x, y, 5.4, 1.4, 1.4, 1, bolt);
    const a = -0.55 + k * 1.1 + (clack ? (t % 2 ? 0.05 : -0.03) : 0);
    const P = (l, dy) => [23 + Math.sin(a) * l, dy || 0, 10 + Math.cos(a) * l];
    S.rod(P(0), P(27), 2.2, 2, iron);
    S.rod(P(27), P(35), 2.6, 2.4, grip);
    S.ell(P(35)[0], 0, P(35)[2], 2.4, 2.4, 2.4, grip);
    const w = P(15);
    S.ell(w[0], w[1], w[2], 7.6, 7.6, 7.6, ball);
    S.ell(w[0] + 3, w[1] + 6, w[2] + 3, 2.6, 2, 2.6, gold);
    S.rod([23, -6, 10], [23, 6, 10], 3, 3, ironL);
    if (clack) {
      for (const [dx, dz] of [[-1, 1], [1, 1], [0, 1.4]]) {
        S.line([[-7 + sw + dx * 7, -28, 6 + dz * 5], [-7 + sw + dx * 12, -28, 6 + dz * 10]], clk, { top: true });
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return rail_switch_lever_iso;
},
function(){
const konaki_jiji_iso = (() => {
  // 重くなる子泣きじじい　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.755, OX = 40, OY = 49;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const straw = ramp("#c49440"), strawD = ramp("#8a5c20"), strawH = ramp("#f4d478", 0.4), skin = ramp("#f4bc96", 0.4), skinD = ramp("#d89470", 0.45);
  const hair = ramp("#f4f4f8", 0.3), cheek = ramp("#f8908a", 0.3), mouth = flat("#7a1828"), tongue = flat("#f06070"), tooth = flat("#ffffff"), line = flat("#2c1420"), wrin = flat("#c07860");
  const tear = ramp("#80d0ff", 0.35), ground = ramp("#8c7048"), wave = flat("#8060d0"), wave2 = flat("#b090f0"), crack = flat("#251728"), pebble = ramp("#a8a0a0");
  return function (t, S) {
    const stone = t < 24 ? 0 : t < 30 ? (t - 24) / 6 : t < 42 ? 1 : 1 - (t - 41) / 7;
    const cry = t < 24;
    const b = cry ? Math.floor(t / 3) % 2 : 0;
    const oz = -stone * 4 + b;
    S.box(-24, 24, -20, 20, -9, -3, ground);
    for (const s of [-1, 1]) S.ell(s * 9, 13, -1, 5, 6, 3.4, skin);
    S.cyl(0, 0, -2, 22 + oz, 20, 10, straw, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), k = Math.floor(a * 11);
      if (z < 1.5 + ((k % 3) + 3) % 3 * 1.4) return null;
      if (Math.abs(z - 15 - oz) < 1.4) return strawD;
      return ((k % 4) + 4) % 4 === 0 ? strawD : ((k % 4) + 4) % 4 === 2 ? strawH : straw;
    });
    const hz = 33 + oz;
    S.xf(Rz(-0.62), [0, 0, 0]);
    for (const s of [-1, 1]) S.ell(s * 15.5, 0, hz, 3.4, 4, 5.4, skin);
    S.ell(0, 0, hz, 15.5, 14.5, 14, skin);
    for (const s of [-1, 1]) {
      S.ell(s * 13.5, -3, hz + 6, 4.6, 7, 4.4, hair);
      S.ell(s * 15, -5, hz + 1, 3.6, 5, 3.6, hair);
    }
    S.ell(0, -9, hz + 4, 11, 7, 8, hair);
    S.chain([[0, 0, hz + 13], [-2, 0, hz + 18], [2, 1, hz + 19]], 1.2, 0.8, hair, 0.8);
    // 顔は +y 側の球面に描く
    const F = (x, z, out) => [x, 14.5 * Math.sqrt(Math.max(0, 1 - (x / 15.5) ** 2 - (z / 14) ** 2)) + (out || 0), hz + z];
    S.line([F(-6, 9), F(-2, 10), F(2, 10), F(6, 9)], wrin);
    S.line([F(-4, 11.6), F(4, 11.6)], wrin);
    for (const s of [-1, 1]) {
      S.chain([F(s * 3, 6), F(s * 10, 3.4)], 1.5, 1.2, hair, 1);
      if (cry) S.line([F(s * 9.5, 1.6), F(s * 4.5, -0.4), F(s * 9.5, -2)], line, { b: 3 });
      else S.line([F(s * 9, 0.4), F(s * 6, -0.8), F(s * 3, 0.4)], line, { b: 3 });
      const c = F(s * 9.5, -4.5);
      S.ell(c[0], c[1] - 0.6, c[2], 2.6, 1.6, 1.8, cheek);
    }
    const n = F(0, -2.5);
    S.ell(n[0], n[1], n[2], 2.8, 2.6, 2.4, skinD);
    if (cry) {
      const m = F(0, -8);
      S.ell(m[0], m[1] - 0.6, m[2], 5.6, 2.6, 3.6 + b * 0.8, mouth);
      S.ell(m[0], m[1] + 1.4, m[2] - 1.8 - b * 0.6, 3.2, 1.4, 1.4, tongue);
      S.line([F(-2, -5.4, 2), F(2, -5.4, 2)], tooth, { b: 4 });
      for (const s of [-1, 1]) {
        const d = (t + (s > 0 ? 3 : 0)) % 8;
        S.line([F(s * 9, -1.5, 0.5), F(s * 11, -6, 0.5)], tear, { w: 2, b: 3 });
        S.ell(s * (13 + d * 0.6), 12, hz - 4 - d, 1.8, 1.8, 2.3, tear);
      }
    } else {
      S.line([F(-4, -9.5), F(-1.5, -7.6), F(1.5, -7.6), F(4, -9.5)], mouth, { w: 2, b: 3 });
    }
    for (const s of [-1, 1]) S.ell(s * 9, 14, 17 + oz, 4.2, 4, 3.6, skin);
    S.xf(null);
    if (stone > 0) {
      const level = 80 - stone * 90;
      S.recolor((c, x, y) => {
        if (y < level) return c;
        const v = ((c & 255) * 3 + ((c >> 8) & 255) * 5 + ((c >> 16) & 255) * 2) / 10;
        const g = v > 215 ? [214, 212, 220] : v > 170 ? [174, 176, 186] : v > 125 ? [136, 138, 150] : v > 80 ? [100, 102, 116] : [68, 70, 84];
        return (0xff000000 | (g[2] << 16) | (g[1] << 8) | g[0]) >>> 0;
      });
    }
    if (stone > 0.6) {
      for (const s of [-1, 1]) {
        S.line([[s * 16, 14, -2.6], [s * 19, 18, -2.6], [s * 23, 15, -2.6]], crack);
        const r = t % 6;
        S.ell(s * (22 + r * 0.5), 14, 1 + r, 1.8, 1.8, 1.6, pebble);
      }
      S.line([F(5, 12, 0.5), F(2, 8, 0.5), F(5, 6, 0.5)], crack, { b: 4 });
    }
    if (cry) {
      for (let k = 0; k < 2; k++) {
        const p = (t + k * 4) % 8;
        for (const s of [-1, 1]) {
          const r = 21 + p + k * 3, pts = [];
          for (let a = -0.45; a <= 0.46; a += 0.09) pts.push([s * Math.cos(a) * r * 0.75, -s * Math.cos(a) * r * 0.75, hz + Math.sin(a) * r * 0.8]);
          S.line(pts, k ? wave2 : wave, { top: true });
        }
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return konaki_jiji_iso;
},
function(){
const butcher_shopkeeper_iso = (() => {
  // 精肉店の店主　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.772, OX = 41, OY = 57;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const skin = ramp("#f8bc94", 0.4), white = ramp("#eef2fa", 0.45), apron = ramp("#f4f0ec", 0.3), stripe = ramp("#3458a8"), band = ramp("#203470");
  const pants = ramp("#404e80"), shoe = ramp("#6c442c"), hair = ramp("#6c3c18"), cheek = ramp("#f88880", 0.3), steel = ramp("#c8d2e4", 0.55), handle = ramp("#98602c");
  const paper = ramp("#e8c88c", 0.45), meat = ramp("#e04458"), fat = flat("#ffe8e0"), line = flat("#2c1410"), mouth = flat("#8a1c28"), tooth = flat("#ffffff"), pale = flat("#fff09a"), floor = ramp("#b0907c"), floor2 = ramp("#8a6a62");
  return function (t, S) {
    const b = Math.sin(t / 24 * TAU) * 0.9;
    const give = (1 - Math.cos(t / 48 * TAU)) * 2.4;
    const smile = t >= 16 && t < 40;
    S.box(-22, 22, -16, 18, -4, 0, floor, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((Math.floor((x + 40) / 11) + Math.floor((y + 40) / 11)) % 2) ? floor2 : floor));
    S.xf(Rz(-0.62), [0, 0, 0]);
    for (const s of [-1, 1]) {
      S.box(s * 5.5 - 4, s * 5.5 + 4, -4, 9, 0, 4.4, shoe);
      S.cyl(s * 5.5, 0, 4, 12, 3.8, 4, pants);
    }
    S.cyl(0, 0, 10, 29 + b, 13, 8.6, white, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5 && y > 3 && Math.abs(x) < 9.5 && z < 26 + b) {
        if (z > 17 && z < 19.4) return band;
        return ((x + 30) % 5) < 2.2 ? stripe : apron;
      }
      if (nz < 0.5 && y > 3 && z >= 26 + b && Math.abs(Math.abs(x) - 4.4) < 1) return band;
      return white;
    });
    // 包丁の腕
    S.rod([-8, 1, 26 + b], [-18, 7, 25 + b], 3.6, 3, white);
    S.box(-25, -18.6, 6.6, 9, 30 + b, 45 + b, steel, (x, y, z, nx, ny) => (ny > 0.5 && Math.hypot(x + 22, z - 41 - b) < 1.6 ? band : ny > 0.5 && x < -23.4 ? white : steel));
    S.rod([-19.5, 8, 30 + b], [-19, 8, 19 + b], 2, 2, handle);
    S.ell(-19, 8.6, 25 + b, 3.8, 3.8, 3.4, skin);
    // 頭
    const hz = 40 + b;
    S.ell(0, 0, hz, 12.6, 12, 11.4, skin, (x, y, z) => (z > hz + 5 || (y < -2 && z > hz - 4) ? hair : skin));
    for (const s of [-1, 1]) S.ell(s * 12.4, -1, hz - 1, 2.4, 2.4, 3, skin);
    S.cyl(0, -1, hz + 7, hz + 12.5, 11, 11.4, white, (x, y, z) => (z < hz + 9 ? stripe : white));
    for (const [x, y] of [[-6, -1], [6, -2], [0, 4], [0, -6]]) S.ell(x, y, hz + 14, 6.6, 6.6, 5, white);
    const F = (x, z, o) => [x, 12 * Math.sqrt(Math.max(0, 1 - (x / 12.6) ** 2 - (z / 11.4) ** 2)) + (o || 0), hz + z];
    for (const s of [-1, 1]) {
      S.line([F(s * 7, 4), F(s * 2.6, 4.6)], hair, { b: 3 });
      if (smile) S.line([F(s * 7, -0.4), F(s * 4.8, 1.6), F(s * 2.6, -0.4)], line, { b: 3 });
      else S.line([F(s * 4.8, 2), F(s * 4.8, -1.2)], line, { w: 2, b: 3 });
      const c = F(s * 7.6, -3.4);
      S.ell(c[0], c[1] - 0.4, c[2], 2.2, 1, 1.5, cheek);
    }
    const m = F(0, -5.4);
    S.ell(m[0], m[1] - 0.6, m[2], 4.2, 1.6, 2.4, mouth);
    S.line([F(-2.6, -4.2, 1.2), F(2.6, -4.2, 1.2)], tooth, { b: 4 });
    // 包み紙の肉を差し出す
    S.rod([8, 1, 26 + b], [14, 9 + give, 21 + b], 3.6, 3, white);
    const y0 = 8 + give, z0 = 19 + b;
    S.box(7, 24, y0, y0 + 11, z0, z0 + 3.6, paper);
    S.zpr(z0 + 3.6, z0 + 6.4, [[10, y0 + 2], [20, y0 + 1], [22, y0 + 7], [17, y0 + 9.6], [10, y0 + 8]], meat);
    S.line([[12, y0 + 4, z0 + 6.8], [16, y0 + 5, z0 + 6.8], [20, y0 + 3.4, z0 + 6.8]], fat);
    S.line([[13, y0 + 7.4, z0 + 6.8], [17, y0 + 6.6, z0 + 6.8]], fat);
    S.ell(14, y0 + 11, z0 + 0.4, 3.8, 3.4, 3, skin);
    if (t % 24 < 6) S.spark([-22, 9, 43 + b], t % 24 < 2 || t % 24 > 3 ? 1 : 3, pale);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return butcher_shopkeeper_iso;
},
function(){
const body_temp_gauge_iso = (() => {
  // 寒暖の体温ゲージ　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.807, OX = 41, OY = 62;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const frame = ramp("#8890b0", 0.55), frameB = ramp("#40a8ff", 0.45), frameR = ramp("#ff4838", 0.45), back = ramp("#2c2c54", 0.4), tick = flat("#c0c4e0");
  const cols = ["#3480f0", "#30c8e0", "#38c868", "#f8b820", "#f04830"].map(c => ramp(c, 0.4));
  const ice = ramp("#90d8ff", 0.35), white = ramp("#f4f6ff", 0.35), sun = ramp("#ffd840", 0.35), rays = ramp("#ffa828"), sunH = ramp("#ff6830");
  const base = ramp("#7c80a4"), lampB = ramp("#243c70"), lampBon = ramp("#40a8ff", 0.3), lampR = ramp("#642830"), lampRon = ramp("#ff4838", 0.3), sparkB = flat("#90d8ff"), sparkR = flat("#ff8060");
  return function (t, S) {
    const v = Math.max(-1, Math.min(1, Math.sin(t / 48 * TAU) * 1.15));
    const cold = v <= -0.98, hot = v >= 0.98;
    const blink = Math.floor(t / 3) % 2 === 0;
    const edge = cold && blink ? frameB : hot && blink ? frameR : frame;
    S.box(-17, 17, -11, 9, -3, 2, base);
    S.box(-8, 8, -5, 3, 2, 8, base);
    S.box(-30, 30, -6, 3, 8, 46, edge, (x, y, z, nx, ny) => (ny > 0.5 && x > -26.5 && x < 26.5 && z > 11.5 && z < 42.5 ? back : edge));
    for (let i = 0; i < 10; i++) {
      const x = -24.5 + i * 4.9, c = cols[i >> 1];
      S.box(x, x + 3.9, 3, 5, 15, 22, c);
    }
    for (let i = 0; i <= 10; i++) S.line([[-25 + i * 4.95, 3.2, 14], [-25 + i * 4.95, 3.2, i % 5 === 0 ? 11.6 : 12.6]], tick);
    const sc = cold && blink ? white : ice;
    const cx = -16, cz = 33;
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + TAU / 4, ca = Math.cos(a), sa = Math.sin(a);
      S.rod([cx, 4, cz], [cx + ca * 8, 4, cz + sa * 8], 1.1, 1, sc);
      for (const d of [-0.85, 0.85]) S.line([[cx + ca * 4.6, 5.4, cz + sa * 4.6], [cx + ca * 4.6 + Math.cos(a + d) * 3.2, 5.4, cz + sa * 4.6 + Math.sin(a + d) * 3.2]], sc);
    }
    S.ell(cx, 4, cz, 2.2, 2.2, 2.2, white);
    const ray = Math.floor(t / 6) % 2;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8 + ray * TAU / 16, ca = Math.cos(a), sa = Math.sin(a);
      S.rod([16 + ca * 7, 4, 33 + sa * 7], [16 + ca * 10, 4, 33 + sa * 10], 1.2, 0.9, rays);
    }
    S.rod([16, 3, 33], [16, 6, 33], 5.4, 5, hot && blink ? sunH : sun);
    const nx = v * 23;
    S.zpr(31, 33, [[nx - 5, 4], [nx + 5, 4], [nx + 1.4, 9], [nx - 1.4, 9]], white);
    S.ypr(4, 8, [[nx - 4.6, 31], [nx + 4.6, 31], [nx + 1, 23], [nx - 1, 23]], white);
    S.box(nx - 1.1, nx + 1.1, 5, 7, 13, 24, white);
    for (const [x, on, a, b] of [[-15, cold && blink, lampBon, lampB], [15, hot && blink, lampRon, lampR]]) {
      S.cyl(x, -1.5, 46, 48, 4, 4, frame);
      S.ell(x, -1.5, 50, 4, 4, 4.2, on ? a : b);
    }
    if (cold && blink) for (const p of [[-32, -1, 52], [-24, -1, 57], [-31, 6, 12]]) S.spark(p, 2, sparkB);
    if (hot && blink) for (const p of [[32, -1, 52], [24, -1, 57], [31, 6, 12]]) S.spark(p, 2, sparkR);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return body_temp_gauge_iso;
},
function(){
const mizugumo_iso = (() => {
  // 忍びの水上歩行具　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.724, OX = 40, OY = 37;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const water = ramp("#3a8cc8", 0.45), shallow = ramp("#48a4d8", 0.4), lit = ramp("#98e0f8", 0.3), foam = ramp("#e4f8ff", 0.2);
  const wood = ramp("#c88434"), woodD = ramp("#8a4c1c"), woodH = ramp("#f0b458", 0.4), rope = flat("#f4ecd0"), ropeD = flat("#c8b080"), red = ramp("#e03838");
  return function (t, S) {
    const floats = [[-13, 4, 0], [15, -5, 24]].map(([x, y, ph]) => {
      const p = (t + ph) % 48;
      const press = p < 24 ? Math.sin(p / 24 * Math.PI) : 0;
      return { x, y, p, z: 2.4 - press * 2, ph };
    });
    S.cyl(0, 0, -9, -1, 32, 34, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > -3 ? shallow : water;
      for (const f of floats) {
        const d = Math.hypot(x - f.x, y - f.y);
        for (let k = 0; k < 2; k++) {
          const a = (f.p + k * 8) % 24;
          if (f.p < 36 && Math.abs(d - (14 + a * 0.55)) < 0.9) return a < 14 ? foam : lit;
        }
      }
      const i = Math.floor((x + 40) / 9), j = Math.floor((y + 40) / 6);
      const off = Math.sin(t / 24 * TAU + i * 1.7 + j) * 2;
      if ((i * 7 + j * 3) % 5 === 0 && ((y + 40) % 6) < 1.4 && ((x + off + 40) % 9) < 6) return lit;
      return shallow;
    });
    for (const f of floats) {
      const { x, y, z } = f;
      S.cyl(x, y, z - 2.4, z + 2.6, 13.5, 13.5, wood, (a, b, c, nx, ny, nz) => {
        const dx = a - x, dy = b - y, d = Math.hypot(dx, dy);
        const q = Math.atan2(dy, dx) * 4 / Math.PI + 8.2;
        const joint = Math.abs(q - Math.round(q)) < 0.09;
        if (nz > 0.5) {
          if (d < 7.6) return null;
          if (joint) return woodD;
          return Math.abs(d - 10.6) < 0.7 ? woodD : d > 12 ? woodH : wood;
        }
        return joint ? woodD : wood;
      });
      S.cyl(x, y, z - 2.4, z - 1.4, 7.8, 7.8, water);
      const sway = Math.sin(t / 12 * TAU + f.ph) * 1.6;
      S.box(x - 8, x + 8, y - 2, y + 2, z - 1.6, z + 1, woodD);
      S.box(x - 5, x + 5, y - 3.6, y + 3.6, z + 0.6, z + 3.8, woodH);
      for (const s of [-1, 1]) {
        S.line([[x + s * 11, y - 3, z + 3.4], [x + s * 3 + sway, y - 1, z + 10], [x, y, z + 4.6]], rope, { b: 2 });
        S.line([[x, y + s * 11, z + 3.4], [x + sway * 0.5, y + s * 3, z + 7], [x, y, z + 4.6]], ropeD, { b: 2 });
      }
      S.ell(x, y, z + 5.4, 1.9, 1.9, 1.6, red);
      S.line([[x, y + 2, z + 5], [x - 2 + sway, y + 7, z + 3.6]], red, { b: 3 });
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return mizugumo_iso;
},
function(){
const tonometer_puff_iso = (() => {
  // 眼圧検査の空気噴射器　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.807, OX = 39, OY = 54;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const body = ramp("#e2e8f2", 0.5), blue = ramp("#4484c0"), teal = ramp("#48a8b0"), base = ramp("#78849e"), screen = ramp("#243c60", 0.4), lens = ramp("#505c78"), glass = ramp("#1c5484", 0.45);
  const green = ramp("#60ff70", 0.25), greenD = ramp("#208848"), red = ramp("#ff6058"), yel = ramp("#ffd040"), wave = flat("#60ffc0"), air = flat("#e8fbff"), air2 = flat("#70b8f0"), g1 = flat("#a0ffa0"), g2 = flat("#f0fff0"), shine = flat("#e0f8ff");
  return function (t, S) {
    const puff = t >= 20 && t < 40 ? t - 20 : -1;
    const kick = puff >= 0 && puff < 4 ? 1.2 : 0;
    S.box(-18, 20, -22, 22, -5, 0, base);
    S.box(-7, 7, -18, -8, 0, 16, body);
    S.box(-14, 14, -20 - kick, -5 - kick, 13, 42, body, (x, y, z, nx) => (nx > 0.5 && z > 18 && z < 24 && y > -17 && y < -8 ? base : body));
    S.box(-11, 11, -18 - kick, -7 - kick, 42, 45, blue);
    // 画面（右側面）
    S.box(14, 15, -17 - kick, -8 - kick, 27, 38, screen);
    const h = 1 + Math.floor(t / 4) % 5;
    S.line([[15.4, -9, 31], [15.4, -11, 31], [15.4, -12.5, 31 + h], [15.4, -14, 31], [15.4, -16, 31]], wave);
    S.ell(14.4, -10 - kick, 20.5, 1.8, 2, 1.8, red);
    S.ell(14.4, -15 - kick, 20.5, 1.4, 1.6, 1.4, yel);
    // レンズ
    S.rod([0, -6 - kick, 30], [0, -1 - kick, 30], 9.4, 9, lens);
    S.rod([0, -1 - kick, 30], [0, 1 - kick, 30], 6.4, 6, glass);
    const on = Math.floor(t / 6) % 2 === 0;
    S.ell(0, 1 - kick, 30, 2.4, 1.6, 2.4, on ? green : greenD);
    S.line([[-4.4, 1.4 - kick, 32], [-2, 1.4 - kick, 34.6]], shine);
    if (on) S.spark([0, 2.6 - kick, 30], 3, g1, g2);
    S.box(-4, 4, -6 - kick, 1 - kick, 15, 20, lens);
    S.rod([0, 0 - kick, 17.6], [0, 4 - kick, 19], 2.2, 1.6, base);
    // あご台（レンズが隠れないよう高めに、少し右へ）
    for (const x of [-10, 24]) S.cyl(x, 15, 0, 51, 2, 2, body);
    S.box(-12.5, 26.5, 13, 17, 50, 55, blue);
    S.box(-2, 16, 14, 17, 46.6, 50, teal);
    S.box(-6, 20, 13, 17, 6, 9, base);
    S.zpr(9, 12.6, [[-3, 11], [17, 11], [15, 19], [-1, 19]], blue, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - 7) < 5.6 && y > 13 && y < 17 ? body : blue));
    if (puff >= 0) {
      const y = 4 + puff * 0.55, r = 2.5 + puff * 0.42, pts = [];
      for (let i = 0; i <= 20; i++) { const a = i * TAU / 20; pts.push([Math.cos(a) * r, y, 19 + puff * 0.25 + Math.sin(a) * r]); }
      S.line(pts, puff < 12 ? air : air2, { w: puff < 12 ? 2 : 1, top: true });
      if (puff < 8) {
        S.ell(0, 6 + puff, 20 + puff * 0.3, 2.6, 2.6, 2.4, body);
        for (const d of [-4, 4]) S.line([[d * 0.6, 5 + puff, 19 + d * 0.5], [d, 9 + puff, 19 + d]], air2, { top: true });
      }
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return tonometer_puff_iso;
},
function(){
const fax_machine_iso = (() => {
  // 受話器付きファックス　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.696, OX = 42, OY = 48;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const ivory = ramp("#ecdcb0", 0.5), ivoryD = ramp("#c8b488", 0.5), dark = ramp("#6c5840"), slot = ramp("#4c3c2c"), paper = ramp("#fcfcff", 0.3);
  const sun = ramp("#ff9828", 0.35), roof = ramp("#e04848"), door = ramp("#8a5028"), house = ramp("#f8c860", 0.4), grass = ramp("#70c850"), grass2 = ramp("#389840");
  const screen = ramp("#58a080", 0.4), scrD = ramp("#104030"), btn = ramp("#acb0c8"), btnOn = ramp("#ffc040", 0.35), go = ramp("#58e088", 0.4), gOn = ramp("#60ff80", 0.2), gOff = ramp("#286848"), rOn = ramp("#ff5848", 0.2), rOff = ramp("#783030");
  const sg = flat("#b0ffc0"), sr = flat("#ffb0a0");
  return function (t, S) {
    const u = (t + 30) % 48;
    const out = u < 36 ? u * 23 / 35 : u < 44 ? 23 : 23 - (u - 43) * 4;
    const len = Math.max(3, Math.min(23, out));
    for (const x of [-27, 22]) { S.box(x, x + 5, -15, -10, -4, 0, dark); S.box(x, x + 5, 11, 16, -4, 0, dark); }
    S.box(-29, 29, -18, 18, 0, 14, ivory, (x, y, z, nx, ny, nz) => (nz < 0.5 && z < 3 ? ivoryD : ivory));
    S.box(-8, 25, -15, -9, 14, 15, slot);
    // 紙
    const top = 15 + len;
    S.box(-4, 21, -13, -11.4, 14, top + 2, paper, (x, y, z, nx, ny) => {
      if (ny < 0.5) return paper;
      const px = x + 4, pz = top - z;
      if (px < 1.5 || px > 23.5 || pz < 0.5) return paper;
      if ((px - 18.5) * (px - 18.5) + (pz - 4.5) * (pz - 4.5) <= 10) return sun;
      if (pz >= 5 && pz < 10 && Math.abs(px - 9) <= (pz - 4) * 1.25) return roof;
      if (pz >= 10 && pz < 17 && Math.abs(px - 9) <= 5) return pz >= 12.6 && Math.abs(px - 9) <= 1.6 ? door : house;
      if (pz >= 17 - Math.max(0, 6 - Math.abs(px - 18)) && pz < 19.5) return pz < 15 ? grass : grass2;
      return paper;
    });
    // 受話器
    S.box(-27, -13, -14, 14, 14, 16.4, ivoryD);
    S.box(-23, -17, -9, 9, 20, 24, ivoryD);
    for (const y of [-10, 10]) {
      S.box(-25.6, -14.4, y - 4.4, y + 4.4, 16, 22.6, ivory);
      S.ell(-20, y, 22, 5.4, 4.4, 2.8, ivoryD);
    }
    for (let i = -1; i <= 1; i++) S.dot([-20 + i * 2, -10 - i * 0, 25], dark, 1);
    S.chain([[-24, 12, 17], [-30, 15, 13], [-28, 19, 8], [-32, 20, 4], [-27, 21, 2]], 1, 1, dark, 1.4);
    // 画面とボタン
    S.box(-8, 10, -6, 2, 14, 16, screen);
    for (let k = 0; k < 5; k++) S.box(-6 + k * 3.2, -3.6 + k * 3.2, -4, 0, 16, 16.4, k <= Math.floor(t / 4) % 6 ? scrD : screen);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const press = t < 16 && (t >> 1) === r * 4 + c;
        S.box(-8 + c * 5.4, -4.6 + c * 5.4, 5 + r * 5.6, 8.4 + r * 5.6, 14, press ? 15.2 : 16.8, press ? btnOn : btn);
      }
    }
    S.box(14, 26, 8, 15, 14, 16.6, go);
    const blink = Math.floor(t / 4) % 2 === 0;
    S.ell(17, 0, 15, 2.4, 2.4, 2.2, blink ? gOn : gOff);
    S.ell(23, 0, 15, 2.4, 2.4, 2.2, blink ? rOff : rOn);
    S.box(-6, 24, 18, 18.6, 6, 8, slot);
    if (blink) S.spark([17, 0, 18.6], 3, sg);
    else S.spark([23, 0, 18.6], 2, sr);
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return fax_machine_iso;
},
function(){
const captain_cabin_iso = (() => {
  // 帆船の船長室　12fps・48コマ（アイソメトリック立体）
  const size = 80, K = 0.592, OX = 40, OY = 55;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mv(m, p) { return [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], posts = [], curM = null, curT = null, recolor = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o, M, T) {
    o.k = k; o.M = M === undefined ? curM : M; o.t = T === undefined ? curT : T; o.id = nextId++;
    if (o.M) { const q = mv(o.M, o.c); o.bc = [q[0] + o.t[0], q[1] + o.t[1], q[2] + o.t[2]]; }
    else o.bc = o.c;
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  // 凸多角形を ax 方向へ押し出した柱（ax: 0=x 1=y 2=z）
  function prism(ax, a0, a1, pts, mat, pat) {
    const u = ax === 0 ? 1 : 0, v = ax === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [], all = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const n = [0, 0, 0];
      n[u] = (q[1] - p[1]) / l; n[v] = -(q[0] - p[0]) / l;
      pl.push(n[0], n[1], n[2], n[u] * p[0] + n[v] * p[1]);
      for (const a of [a0, a1]) { const w = [0, 0, 0]; w[ax] = a; w[u] = p[0]; w[v] = p[1]; all.push(w); }
    }
    const hiN = [0, 0, 0], loN = [0, 0, 0];
    hiN[ax] = 1; loN[ax] = -1;
    pl.push(hiN[0], hiN[1], hiN[2], a1, loN[0], loN[1], loN[2], -a0);
    const b = bounds(all);
    add(0, { pl, c: b[0], r: b[1], mat, pat });
  }

  const S = {
    xf(M, pivot, move) { // pivot を中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(x0, x1, y0, y1, z0, z1, mat, pat) {
      const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], r: Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    zpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒
      let w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const l = Math.hypot(w[0], w[1], w[2]) || 1;
      w = [w[0] / l, w[1] / l, w[2] / l];
      let u = [-w[1], w[0], 0];
      const ul = Math.hypot(u[0], u[1]);
      u = ul < 1e-6 ? [1, 0, 0] : [u[0] / ul, u[1] / ul, 0];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      let M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], T = a;
      if (curM) { T = world(a); M = mm(curM, M); }
      add(1, { c: [0, 0, l / 2], q: [0, 0, 0, l, r0, (r1 - r0) / l], r: Math.hypot(Math.max(r0, r1), l / 2), mat, pat }, M, T);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(1, r0 * 0.9)))), id = nextId;
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
        prims[prims.length - 1].id = id;
      }
    },
    line(pts, mat, o) { // 1px の線。o.top=最前面、o.w=太さ、o.b=手前寄せ
      const c = mat[2], q = o || {}, id = nextId++;
      let prev = screen(pts[0]);
      for (let i = 1; i < pts.length; i++) {
        const cur = screen(pts[i]);
        const n = Math.max(1, Math.abs(cur[0] - prev[0]), Math.abs(cur[1] - prev[1]));
        for (let j = 0; j <= n; j++) {
          const x = Math.round(prev[0] + (cur[0] - prev[0]) * j / n), y = Math.round(prev[1] + (cur[1] - prev[1]) * j / n);
          const d = prev[2] + (cur[2] - prev[2]) * j / n + (q.b === undefined ? 1 : q.b);
          for (let dx = 0; dx < (q.w || 1); dx++) for (let dy = 0; dy < (q.w || 1); dy++) {
            if (q.top) posts.push([x + dx, y + dy, c]);
            else lines.push([x + dx, y + dy, d, c, id]);
          }
        }
        prev = cur;
      }
    },
    dot(p, mat, w, h) { // 輪郭なしの光の点
      const s = screen(p);
      for (let dx = 0; dx < (w || 1); dx++) for (let dy = 0; dy < (h || w || 1); dy++) posts.push([s[0] + dx, s[1] + dy, mat[2]]);
    },
    spark(p, r, mat, core) {
      const s = screen(p);
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) < r ? (core || [0, 0, 0xffffffff])[2] : mat[2];
        posts.push([s[0] + k, s[1], c], [s[0], s[1] + k, c]);
      }
    },
    recolor(fn) { recolor = fn; }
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
      if (dz > -1e-6 && dz < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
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
    prims = []; lines = []; posts = []; curM = null; curT = null; recolor = null; nextId = 1;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    for (const q of lines) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      const i = y * size + x;
      if (q[2] <= dep[i]) continue;
      dep[i] = q[2]; oid[i] = q[4]; col[i] = q[3]; lin[i] = q[3];
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 5;
          const edge = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
          if (recolor) px[i] = recolor(px[i], x, y);
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of posts) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const build = (function () {
  const plank = ramp("#743c20"), plankD = ramp("#3c1c10"), floor = ramp("#8a4c24"), floorD = ramp("#5a2c14"), trim = ramp("#c8883c"), trimH = ramp("#f8cc78", 0.4);
  const sky = flat("#68b0f0"), sky2 = flat("#9cd0f8"), sky3 = flat("#d8f0ff"), cloud = flat("#ffffff"), sea1 = flat("#3890c8"), sea2 = flat("#2470a8"), sea3 = flat("#185488"), foam = flat("#a8e8f0"), horizon = flat("#e8fcff");
  const table = ramp("#a86428"), map = ramp("#f4dca4", 0.35), land = flat("#5a9868"), route = flat("#d04038"), brass = ramp("#ffcb3d"), flame = flat("#fff8c0"), lampC = flat("#ffe060"), needle = flat("#d02432"), glassC = ramp("#eef8ff", 0.2), chain = flat("#d8c088"), glow = ramp("#c87c3c");
  return function (t, S) {
    const roll = Math.sin(t / 48 * TAU);
    const sway = roll * 6;
    const lx = 2 + sway, ly = 0 - sway * 0.3, lz = 30 + Math.abs(roll) * 1.2;
    S.box(-28, 28, -28, 28, -5, 0, floor, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return floorD;
      if (Math.hypot(x - lx, y - ly) < 11 && (Math.floor(x) + Math.floor(y)) % 2 === 0) return glow;
      return ((y + 28) % 8) < 1 || ((x + 28 + Math.floor((y + 28) / 8) * 13) % 22) < 1 ? floorD : floor;
    });
    // 後ろの壁（窓）
    S.box(-28, 28, -31, -27, 0, 46, plank, (x, y, z, nx, ny) => {
      if (ny < 0.5) return plank;
      const top = 41 - Math.pow(x / 22, 2) * 6;
      if (x > -22 && x < 22 && z > 13 && z < top) {
        if (Math.abs(x) < 1 || Math.abs(Math.abs(x) - 11) < 1 || Math.abs(z - 23) < 0.8 || Math.abs(x) > 20.6 || z < 14.4) return trim;
        if (z > top - 1.6) return trimH;
        const h = 27 + roll * x * 0.2;
        if (z > h) {
          if (Math.hypot(x + 12 - t / 16, (z - 35) * 1.8) < 4 || Math.hypot(x - 14, (z - 34) * 1.8) < 3.4) return cloud;
          return z > h + 6 ? sky : z > h + 2 ? sky2 : sky3;
        }
        if (z > h - 1) return horizon;
        const w = (((x + Math.floor(t / 4) * 2 + Math.floor(z) * 5) % 14) + 14) % 14;
        if (w < 4 && Math.floor(z) % 3 === 0) return foam;
        return z > h - 5 ? sea1 : z > h - 10 ? sea2 : sea3;
      }
      return ((x + 40) % 8) < 1 ? plankD : plank;
    });
    S.box(-24, 24, -28, -24.6, 10, 13, trim);
    // 左の壁
    S.box(-31, -27, -28, 28, 0, 46, plank, (x, y, z, nx) => (nx > 0.5 && ((y + 40) % 8) < 1 ? plankD : plank));
    S.box(-27, -22, -20, 4, 25, 27.4, trim);
    for (let i = 0; i < 5; i++) S.box(-26.4, -23, -18 + i * 3.6, -15.4 + i * 3.6, 27.4, 33 + (i % 3), ramp(["#a83030", "#3060a0", "#408050", "#c09030", "#705090"][i]));
    S.box(-31, 28, -31, -25, 46, 50, plankD);
    S.box(-31, -25, -25, 28, 46, 50, plankD);
    // 地図の卓
    for (const [x, y] of [[-13, -9], [15, -9], [-13, 13], [15, 13]]) S.box(x - 1.6, x + 1.6, y - 1.6, y + 1.6, 0, 11, plankD);
    S.box(-16, 18, -12, 16, 11, 14, table);
    S.box(-12, 11, -8, 12, 14, 14.6, map);
    S.line([[-9, -3, 15], [-4, -5, 15], [0, 0, 15], [-3, 4, 15], [-8, 2, 15], [-9, -3, 15]], land);
    S.line([[3, 4, 15], [7, 2, 15], [8, 8, 15], [3, 4, 15]], land);
    S.line([[-9, 9, 15], [-2, 6, 15], [3, -1, 15], [8, -4, 15]], route);
    S.line([[7, -6, 15], [9, -2, 15]], route);
    S.cyl(14, 9, 14, 16, 4, 4, brass, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - 14, y - 9) < 2.8 ? glassC : brass));
    S.line([[14, 9, 16.6], [14 + roll * 2.4, 7, 16.6]], needle, { b: 3 });
    // 吊りランプ
    S.line([[0, -2, 50], [lx, ly, lz + 11]], chain, { b: 3 });
    S.cyl(lx, ly, lz + 8, lz + 11.4, 6, 2, brass);
    S.cyl(lx, ly, lz, lz + 8, 4.4, 4.4, [lampC[0], lampC[0], lampC[0], lampC[0], flame[0]]);
    S.cyl(lx, ly, lz - 2.6, lz, 5.2, 5.2, brass);
    S.ell(lx + 2.8, ly + 2.8, lz + 4, 1.4, 1.4, 2.4 + (t % 6 < 3 ? 0.5 : 0), flame);
    for (let i = 0; i < 6; i++) {
      const a = i * TAU / 6 + (t % 12 < 6 ? 0.3 : 0);
      S.dot([lx + Math.cos(a) * 7, ly - Math.cos(a) * 7, lz + 4 + Math.sin(a) * 9], lampC);
    }
  };
})();

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return captain_cabin_iso;
}
]);
