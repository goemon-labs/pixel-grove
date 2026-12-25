window.pixelBatch("4031-iso",[
function(){
const aqueduct_bridge_iso = (() => {
  // 古代の水道橋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 56;
  K = 0.85;
  const stone = ramp("#d2ac74", 0.5), stoneHi = ramp("#ecd09a", 0.45), mortar = ramp("#a07450", 0.5);
  const water = ramp("#3a94e4", 0.4), waterL = ramp("#80d0fa", 0.3), foam = flat("#f0fcff");
  const wl = C("#80d0fa"), wh = C("#f0fcff");
  function build(f, S) {
    const block = (x, y, z) => {
      const row = Math.floor(z / 4);
      if (mod(z, 4) < 0.8) return mortar;
      if (mod(x + row * 4, 9) < 0.9) return mortar;
      return mod(Math.floor((x + row * 4) / 9) * 5 + row * 3, 7) < 2 ? stoneHi : stone;
    };
    const tier = (z0, z1, xs, r, spring, hw, dy) => {
      let prev = -31;
      xs.concat([null]).forEach(cx => {
        const end = cx === null ? 31 : cx - r;
        S.box((prev + end) / 2, 0, (z0 + z1) / 2, (end - prev) / 2, dy, (z1 - z0) / 2, stone, block);
        if (cx !== null) {
          for (let k = 0; k < 8; k++) {
            const a = -r + k * r / 4, b = a + r / 4;
            const ha = spring + Math.sqrt(Math.max(0, r * r - a * a)), hb = spring + Math.sqrt(Math.max(0, r * r - b * b));
            S.fpr(-dy, dy, [[cx + a, ha], [cx + b, hb], [cx + b, z1], [cx + a, z1]], stone, (x, y, z) => (Math.hypot(x - cx, z - spring) < r + 2.2 && z >= spring - 0.5 ? (mod(Math.atan2(z - spring, x - cx) * 6, 1.6) < 0.35 ? mortar : stoneHi) : block(x, y, z)));
          }
          prev = cx + r;
        }
      });
    };
    tier(0, 21, [-19, 0, 19], 7.5, 9, 31, 7);
    S.box(0, 0, 22.2, 32.5, 8.2, 1.4, stoneHi);
    tier(23.6, 34, [-24, -12, 0, 12, 24], 4.2, 26.5, 31, 5.5);
    // 水路の壁と水
    S.box(0, 0, 35, 32, 7, 1.2, stoneHi);
    for (const sg of [-1, 1]) S.box(0, sg * 5.8, 38, 32, 1.4, 2, stone, block);
    S.box(-31, 0, 38, 1.4, 5, 2, stoneHi);
    S.box(0.5, 0, 37.2, 31, 4.6, 1.6, water, (x, y, z) => {
      if (mod(x - f, 12) < 3.2 && Math.abs(y - 1) < 1.2) return foam;
      return mod(x - f * 2 + y * 2, 16) < 4 ? waterL : water;
    });
    // 端からこぼれる滝
    S.xpr(31.4, 34.4, [[-2.8, -1], [2.8, -1], [2.8, 39], [-2.8, 39]], water, (x, y, z) => {
      const p = mod(z + f * 2 + Math.floor(y * 1.5) * 4, 12);
      return p < 3 ? foam : p < 7 ? waterL : water;
    });
    const r = f % 8 < 4 ? 0 : 1;
    S.ell(33, 1, 0, 5 + r, 5 + r, 2.4, waterL);
    S.ell(34.5, 4, 0.8 + r, 2.2, 2.2, 2, foam);
    const b = S.proj(34, 2, 1);
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 4) % 16;
      if (p < 9) S.px(b[0] - 3 + i * 2 + Math.round((i - 2) * p / 4), b[1] + 1 - Math.round(Math.sin(p / 9 * Math.PI) * 6), i % 2 ? wh : wl);
    }
    const k = f % 24;
    if (k < 8) { const p = S.proj(f < 24 ? -14 : 8, 0, 39); S.spark(p[0], p[1], k < 2 || k > 5 ? 1 : 2, WHITE, wl); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return aqueduct_bridge_iso;
},
function(){
const food_truck_iso = (() => {
  // キッチンカー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 39, OY = 57;
  K = 0.89;
  const mint = ramp("#70d0b4", 0.5), mintD = ramp("#48aa94"), cream = ramp("#fffaf0", 0.35), red = ramp("#f04048", 0.5);
  const dark = ramp("#34283c", 0.3), inner = ramp("#5a485c", 0.3), steel = ramp("#a8acc0", 0.45), glass = ramp("#4c88d8", 0.45);
  const wood = ramp("#a86830"), yel = ramp("#ffd040", 0.45), skin = ramp("#ffd0a8", 0.35);
  const hair = flat("#5a3424"), dk = flat("#251728"), gleam = flat("#a8dcfa"), bun = ramp("#e8a050");
  const smoke = C("#f4f2fa"), smokeR = C("#9a96a8");
  function build(f, S) {
    const T = f * Math.PI / 24, z = f % 12 < 6 ? 0 : 1;
    // 車体
    S.xpr(-24, 13, [[-11, 6 + z], [11, 6 + z], [11, 32 + z], [8, 36 + z], [-8, 36 + z], [-11, 32 + z]], mint, (x, y, zz, nx, ny) => {
      const v = zz - z;
      if (ny > 0.9) {
        if (x > -18 && x < 8 && v > 16 && v < 29) {
          if (x > -16.5 && x < 6.5 && v > 17 && v < 28) return inner;
          return cream;
        }
      }
      return v < 11 ? mintD : v < 14 ? cream : mint;
    });
    // 運転席
    S.xpr(13, 14.5, [[-10.5, 6 + z], [10.5, 6 + z], [10.5, 30 + z], [-10.5, 30 + z]], mintD);
    S.fpr(-11, 11, [[14, 6 + z], [27, 6 + z], [27, 17 + z], [22, 30 + z], [14, 31 + z]], mint, (x, y, zz, nx, ny, nz) => {
      const v = zz - z;
      if (nx > 0.6 && v > 17.5 && v < 29 && Math.abs(y) < 9) return mod(y - v, 13) < 2 ? gleam : glass;
      if (ny > 0.9 && x > 15.5 && v > 18 && v < 28 && x < 23.5 - (v - 18) * 0.4) return mod(x + v, 11) < 2 ? gleam : glass;
      if (nx > 0.9 && v > 9 && v < 13 && Math.abs(y) > 5 && Math.abs(y) < 9) return yel;
      if (ny > 0.9 && Math.abs(v - 15.5) < 0.8 && x > 17 && x < 20) return dark;
      return v < 11 ? mintD : v < 14 ? cream : mint;
    });
    S.box(27.6, 0, 7 + z, 1.4, 11.5, 2, steel);
    // 窓の中の店員と鍋
    S.box(-4, 11.2, 21 + z, 3.6, 1, 3.4, cream);
    S.ell(-4, 11.5, 25 + z, 3.6, 2, 3.2, skin, (x, y, zz) => {
      const u = x + 4, v = zz - 25 - z;
      if (v > 1.6) return hair;
      return Math.abs(Math.abs(u) - 1.5) < 0.7 && Math.abs(v) < 0.8 ? dk : skin;
    });
    S.ell(-4, 11.3, 29 + z, 3.6, 2, 2, cream);
    S.cyl(-12, 11.4, 18 + z, 23 + z, 2.8, 2.8, steel);
    S.cyl(4, 11.6, 18 + z, 24 + z, 1.4, 1.2, red);
    // カウンター
    S.box(-5, 13, 17 + z, 13, 3, 1.2, wood);
    // 赤白の日よけ
    const sw = Math.sin(T * 2) * 1.2;
    S.xpr(-19, 9, [[10.5, 32.5 + z], [10.5, 30.5 + z], [19, 27 + z + sw], [19, 29 + z + sw]], red, (x) => (mod(x + 19, 9.4) < 4.7 ? red : cream));
    for (let i = 0; i < 6; i++) S.ell(-16.6 + i * 4.67, 19, 27 + z + sw, 2.2, 1, 1.8, i % 2 ? cream : red);
    // 屋根の看板（パンの絵）と煙突
    S.box(-8, 4, 41 + z, 9, 1.8, 5, yel, (x, y, zz, nx, ny) => {
      if (ny < 0.5) return yel;
      const u = x + 8, v = zz - 41 - z;
      if (u * u / 42 + v * v / 10 < 1) return v < -0.6 ? wood : mod(u, 3.5) < 1 && v > 0.5 ? cream : bun;
      return Math.abs(v) > 4 ? cream : yel;
    });
    S.cyl(9, -4, 36 + z, 42 + z, 2.2, 2.2, steel);
    S.cyl(9, -4, 42 + z, 43.5 + z, 3, 3, dark);
    // 車輪
    for (const x of [-15, 17]) {
      S.at(Rx(-Math.PI / 2), [x, 11.6, 7]);
      S.cyl(0, 0, -2.4, 2.4, 7, 7, dark, (lx, ly, lz, nx, ny, nz) => {
        const d = Math.hypot(lx, ly);
        if (nz < 0.5 || d > 4.6) return dark;
        const a = Math.atan2(ly, lx) + T * 2;
        return d < 1.4 ? dark : mod(a, Math.PI / 2) < 0.45 ? inner : steel;
      });
      S.xf(null);
    }
    // 湯気と煙
    for (let i = 0; i < 3; i++) {
      const t = ((f + i * 16) % 48) / 48;
      const p = S.proj(-12, 12, 25 + z);
      const sx = p[0] + Math.round(Math.sin(t * 9 + i) * 2), sy = p[1] - Math.round(t * 6);
      S.px(sx, sy, WHITE); S.px(sx, sy - 1, smoke); S.px(sx + 1, sy - 2, WHITE);
      const q = S.proj(9, -4, 45);
      if (t < 0.9) S.puff(q[0] + Math.round(Math.sin(t * 6) * 2 + t * 6), q[1] - Math.round(t * 7), 1 + t * 2.4, smoke, smokeR);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return food_truck_iso;
},
function(){
const penny_farthing_iso = (() => {
  // ダルマ自転車　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 39, OY = 61;
  K = 0.87;
  const frame = tones(["#201c30", "#2e2a40", "#4c4866", "#7c7896", "#b4b4cc"]), tire = tones(["#1a1626", "#2e2a40", "#4c4866", "#716d8c", "#9a96b4"]);
  const silver = ramp("#c8ccdc", 0.4), leather = ramp("#9c5430"), grip = ramp("#cc8448");
  const sp = C("#8c8caa"), spHi = C("#e6eaf8");
  function build(f, S) {
    const dy = f % 12 < 6 ? 0 : 1;
    const wheel = (cx, R, r, n, turn) => {
      const rim = [];
      for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU; rim.push([cx + Math.cos(a) * R, 0, R + Math.sin(a) * R]); }
      S.chain(rim, r, r, tire, null, 1);
      for (let k = 0; k < n; k++) {
        const a = turn + k * TAU / n, c = Math.cos(a), s = Math.sin(a);
        S.line([cx, 0, R], [cx + c * (R - 1.5), 0, R + s * (R - 1.5)], k % 3 === 0 ? spHi : sp);
      }
    };
    wheel(-7, 23, 2.3, 12, f * Math.PI / 48);
    wheel(26, 8, 2, 8, f * Math.PI / 16);
    // 後ろへ伸びる背骨と前フォーク
    const top = [-4, 0, 49 + dy];
    const spine = [];
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      spine.push([u * u * u * -4 + 3 * u * u * t * 19 + 3 * u * t * t * 26 + t * t * t * 26, 0, u * u * u * (49 + dy) + 3 * u * u * t * (51 + dy) + 3 * u * t * t * 28 + t * t * t * 8]);
    }
    S.chain(spine, 1.7, 1.5, frame, null, 0.9);
    for (const sg of [-1, 1]) S.chain([[-7, sg * 3.6, 23], [-5, sg * 2.6, 43], [-4, 0, 49 + dy]], 1.2, 1.3, frame, null, 0.8);
    S.chain([top, [-3, 0, 54 + dy]], 1.4, 1.4, silver, null, 0.8);
    // ハンドル（奥行き方向）
    S.chain([[-5, -12, 51 + dy], [-3, -9, 54 + dy], [-3, 9, 54 + dy], [-5, 12, 51 + dy]], 1.3, 1.3, silver, null, 0.8);
    for (const sg of [-1, 1]) S.ell(-5.5, sg * 12.5, 50.5 + dy, 2.6, 2.2, 2.2, grip);
    // サドル
    S.ell(8, 0, 51 + dy, 8, 4.6, 2.4, leather);
    S.ell(3, 0, 51 + dy, 4, 2.4, 1.8, leather);
    S.chain([[10, 0, 45 + dy], [9, 0, 49 + dy]], 0.9, 0.9, silver);
    // ハブとペダル
    const q = f * Math.PI / 12;
    for (const sg of [-1, 1]) {
      const x = -7 + Math.cos(q) * 8 * sg, z = 23 + Math.sin(q) * 8 * sg;
      S.chain([[-7, sg * 4.6, 23], [x, sg * 5.4, z]], 1.1, 1.1, silver, null, 0.8);
      S.box(x, sg * 8, z, 3.4, 2.6, 1.2, leather);
    }
    S.ell(-7, 0, 23, 3.4, 5, 3.4, silver);
    S.ell(26, 0, 8, 2.2, 3.4, 2.2, silver);
    const k = f % 24;
    if (k < 8) { const p = S.proj(f < 24 ? -25 : 26, 2, f < 24 ? 37 : 9); S.spark(p[0], p[1], k < 2 || k > 5 ? 1 : 2, WHITE, spHi); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return penny_farthing_iso;
},
function(){
const ink_line_pot_iso = (() => {
  // 墨つぼ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 39, OY = 44;
  K = 0.81;
  const amber = ramp("#c46e28", 0.55), amberL = ramp("#e89840", 0.45), amberD = ramp("#98481c"), carve = ramp("#ffc870", 0.3);
  const plank = ramp("#e8d0a8", 0.4), plankD = ramp("#c8a478"), white = ramp("#fffaf0", 0.3), red = flat("#d03838");
  const ink = ramp("#2a2040", 0.3), inkC = C("#171020"), inkHi = C("#6c6490");
  function build(f, S) {
    const p = f;
    // 下の板
    S.box(1, 0, -2, 30, 13, 2, plank, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        if (p >= 19 && x > 11 && x < 27 && Math.abs(y) < 0.9 && !(p > 40 && mod(Math.floor(x) * 3 + p, 5) === 0)) return ink;
        return Math.abs(y - 6) < 0.5 || Math.abs(y + 7) < 0.5 ? plankD : plank;
      }
      return plankD;
    });
    // 胴（舟形）
    const body = [[-26, -5], [-20, -10], [0, -10], [9, -4], [9, 4], [0, 10], [-20, 10], [-26, 5]];
    S.vpr(0, 13, body, amber, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const e = (x + 1) * (x + 1) / 50 + y * y / 36;
        if (e < 0.62) return Math.abs(x + 3 + y * 0.6) < 0.8 ? flat("#6c6490") : ink;
        if (e < 1.1) return amberD;
        if (Math.abs(x + 15) < 8 && Math.abs(y) < 5) return amberD;
        return amberL;
      }
      if (z > 11.5) return amberL;
      if (z < 2) return amberD;
      if (ny > 0.9) {
        // 鶴と亀の彫り
        const u = x + 15, v = z - 6.5;
        if (u * u / 22 + v * v / 9 < 1) return Math.abs(u) < 0.6 || Math.abs(v) < 0.6 || Math.abs(Math.abs(u) - 2.6) < 0.5 ? amberD : carve;
        if (Math.hypot(u - 5.4, v - 0.5) < 1.6) return carve;
        const cu = x + 4, cv = z - 6;
        if (cu * cu / 9 + cv * cv / 4 < 1) return white;
        if (dseg(cu, cv, 0, 0, -5, 4.5) < 1.1 || dseg(cu, cv, 0, 0, 4.5, 4) < 1.1) return white;
        if (Math.hypot(cu - 4.8, cv - 4.6) < 1) return red;
      }
      return amber;
    });
    // 糸車
    const turn = p >= 12 && p < 36 ? (p - 12) * Math.PI / 6 : 0;
    S.at(Rx(-Math.PI / 2), [-15, 0, 16]);
    S.cyl(0, 0, -3, 3, 8.6, 8.6, amberL, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return amberD;
      const d = Math.hypot(x, y), a = Math.atan2(y, x) - turn;
      if (d > 6.6) return amberL;
      if (d < 2.2) return carve;
      return mod(a, Math.PI / 3) < 0.34 ? carve : inkOr(d);
    });
    S.xf(null);
    function inkOr(d) { return d > 5.6 ? amberD : ink; }
    for (const sg of [-1, 1]) S.box(-15, sg * 5.5, 14, 4, 1.4, 4, amberD);
    S.ell(-15, 7.2, 17, 1.8, 1.4, 1.8, carve);
    // 軽子（針）
    S.box(27, 0, 3, 2.2, 2.6, 3, amber);
    S.ell(27, 0, 8.4, 3.2, 3.2, 3, amberL);
    // 墨糸
    let mid = 10;
    if (p >= 8 && p < 18) mid = 10 + Math.min(14, (p - 7) * 2.2);
    else if (p >= 18 && p < 21) mid = 0.6;
    else if (p >= 21 && p < 33) mid = 10 + (p % 2 ? -1 : 1) * (33 - p) / 2;
    S.path([[7, 0, 13.6], [17, 0, mid], [27, 0, 8]], inkC, true, 3);
    S.line([-13, 0, 24], [-3, 0, 13.6], inkC, true, 3);
    if (p >= 8 && p < 18) S.ell(17, 0, mid + 0.4, 2.4, 2.4, 2.4, white);
    // 飛び散る墨
    if (p >= 19 && p <= 28) {
      const d = p - 18, c = S.proj(17, 0, 0);
      [[-6, -5], [-2, -8], [3, -7], [7, -4], [9, -1], [-9, -2]].forEach(([vx, vy], k) => {
        const x = c[0] + vx * d / 7, y = c[1] + vy * d / 6 + d * d / 16;
        S.px(x, y, inkC);
        if (k % 2 === 0 && d < 7) { S.px(x + 1, y, inkC); S.px(x, y + 1, inkHi); }
      });
    }
    const k = f % 24;
    if (k < 8) { const q = S.proj(f < 24 ? -22 : 2, 8, 14); S.spark(q[0], q[1], k < 2 || k > 5 ? 1 : 2, WHITE, carve[4]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ink_line_pot_iso;
},
function(){
const hand_loom_iso = (() => {
  // 手織りの機織り機　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 58;
  K = 0.83;
  const wood = ramp("#c47c40", 0.55), woodD = ramp("#8a4a28"), woodL = ramp("#e4a85c", 0.45);
  const warp = ramp("#fffcf4", 0.3), gap = ramp("#b8a898", 0.3);
  const orange = ramp("#e8542c"), pink = ramp("#ff9060", 0.4), red = ramp("#b82c24"), navy = ramp("#1f2c70", 0.4), blue = ramp("#3450a8"), sky = ramp("#6888d8", 0.45), yel = ramp("#ffd860", 0.4);
  const threadO = C("#e8542c"), threadB = C("#3450a8"), threadW = C("#fffcf4"), sp = flat("#ffd860");
  function build(f, S) {
    const h = f % 24, back = f >= 24;
    // 脚と台
    for (const x of [-18, 18]) for (const y of [-18, 17]) S.box(x, y, 8, 2.2, 2.2, 8, woodD);
    for (const x of [-18, 18]) {
      S.box(x, 0, 17.5, 2.6, 21, 2, wood);
      S.box(x, 0, 6, 1.4, 17, 1.4, woodD);
    }
    S.box(0, -18, 18, 19, 2.4, 2.4, wood);
    S.box(0, 18.5, 18, 20, 2.6, 2.6, woodL);
    const cloth = (x, v) => {
      if (v < 3) return v < 1 ? pink : orange;
      if (v < 4.6) return warp;
      if (v < 11) {
        const d = Math.abs(mod(x + 2, 8) - 4) + Math.abs(v - 7.8);
        return d < 2 ? yel : d < 3.6 ? sky : blue;
      }
      if (v < 12.6) return warp;
      if (v < 15.6) return mod(x + v, 4) < 2 ? orange : red;
      return navy;
    };
    // 経糸（奥）と織り上がった布（手前）
    S.box(0, -8, 19, 15, 9, 0.6, warp, (x) => (mod(x, 3) < 1.1 ? gap : warp));
    S.box(0, 9, 19.3, 15, 8.2, 0.8, blue, (x, y) => cloth(x, 17.2 - y));
    S.box(0, 21.4, 14, 14, 0.7, 6.5, blue, (x, y, z) => cloth(x, 16 + (20.5 - z)));
    // 奥の柱と横木、綜絖
    for (const x of [-18, 18]) S.box(x, -9, 31, 2, 2, 13, wood);
    S.box(0, -9, 43.5, 22, 2.4, 2.4, woodL);
    for (let x = -13; x <= 13; x += 3.25) S.line([x, -9, 41], [x, -9, 20], gap[2]);
    S.box(0, -9, 28 + (h < 12 ? 2 : 0), 16, 1, 1.2, woodD);
    // 筬（手前へとんと打つ）
    let reed = -8;
    if (h >= 11 && h < 13) reed = -4;
    else if (h >= 13 && h < 17) reed = 0;
    else if (h >= 17 && h < 19) reed = -5;
    for (const x of [-16.5, 16.5]) S.box(x, reed, 24, 1.4, 1.4, 6, woodD);
    S.box(0, reed, 29.5, 18, 1.6, 1.6, woodL);
    S.box(0, reed, 20.8, 16, 1.4, 1, wood);
    for (let x = -13.5; x <= 13.5; x += 3) S.line([x, reed, 22], [x, reed, 28], woodD[1]);
    // 杼
    const t = Math.min(1, h / 10), e = t * t * (3 - 2 * t);
    const sx = back ? 13 - 26 * e : -13 + 26 * e;
    if (h < 15) S.line([back ? 15 : -15, 3.6, 20.6], [sx, 3.6, 21], back ? threadB : threadO);
    S.vpr(20.4, 23, [[sx - 8, 3.6], [sx - 3.5, 1.4], [sx + 3.5, 1.4], [sx + 8, 3.6], [sx + 3.5, 6], [sx - 3.5, 6]], woodL, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(x - sx) < 3.8 && Math.abs(y - 3.7) < 1.2 ? (back ? blue : orange) : woodL));
    if (h === 13 || h === 14) for (const x of [-16, 16]) { const q = S.proj(x, 1, 24); S.spark(q[0], q[1], 1, sp[0]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return hand_loom_iso;
},
function(){
const nutcracker_doll_iso = (() => {
  // くるみ割り人形　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 45, OY = 65;
  K = 0.83;
  const coat = ramp("#e03438", 0.55), coatD = ramp("#b41e30"), hat = tones(["#141024", "#1c1830", "#38305a", "#4c4474", "#8078a8"]);
  const gold = ramp("#ffd848", 0.45), goldD = ramp("#e8a81c"), white = ramp("#fffcf4", 0.3), skin = ramp("#f4c49c", 0.4);
  const green = ramp("#2c7c50"), nut = ramp("#a86830"), nutL = ramp("#d89c54", 0.4), dk = flat("#1c1830"), mouth = flat("#7a1428"), rosy = flat("#ff6258");
  function build(f, S) {
    let open = 0, crack = -1;
    if (f >= 6 && f < 10) open = (f - 5) * 1.3;
    else if (f >= 10 && f < 24) open = 5.2;
    else if (f >= 24) crack = f - 24;
    if (f === 24) open = 2;
    // 台座
    S.box(0, 0, 1.5, 15, 10, 1.8, green, (x, y, z) => (z > 2.6 ? gold : green));
    // 脚と長靴
    for (const x of [-5.6, 5.6]) {
      S.box(x, 0, 16, 3.8, 3.8, 4.5, white);
      S.box(x, 0, 8, 4.3, 4.3, 4.4, hat);
      S.ell(x, 3.6, 5, 4.3, 4.6, 2.4, hat);
    }
    // 上着
    S.frus(0, 0, 19, 12, 9, 0, 0, 37, 10.5, 7.5, coat, (x, y, z) => {
      const [u, w] = face(x, y, 0, 0, 0.25);
      if (z > 21 && z < 24.6) return w > 4 && Math.abs(u) < 2.4 ? (Math.abs(u) < 1 && Math.abs(z - 22.8) < 0.8 ? goldD : gold) : hat;
      if (w > 3) {
        if (Math.abs(u) < 0.7) return coatD;
        for (const h of [27.5, 31, 34.5]) if (Math.abs(z - h) < 0.7 && Math.abs(u) < 6) return gold;
      }
      return z < 20.4 ? gold : coat;
    });
    // 腕と肩章
    for (const sg of [-1, 1]) {
      S.chain([[sg * 11.5, 0, 34], [sg * 14, 1, 24]], 3.2, 3, sg < 0 ? coat : coatD);
      S.ell(sg * 14.2, 1.2, 22.6, 3.5, 3.5, 1.8, gold);
      S.ell(sg * 14.4, 1.6, 20, 2.8, 2.8, 2.8, white);
      S.ell(sg * 11, 0, 36.6, 4.8, 4.8, 2.2, gold);
    }
    // 髪と顔
    for (const sg of [-1, 1]) S.ell(sg * 8.4, -2, 41, 3.6, 5, 7, white);
    S.box(0, -0.5, 44.5, 8, 6.5, 7, skin, (x, y, z, nx, ny) => {
      if (ny < 0.5) return skin;
      const au = Math.abs(x), v = z - 37.5;
      if (au > 2 && au < 6 && v > 11 && v < 12.4) return dk;
      if (au > 2.4 && au < 5.6 && v > 7 && v < 10.4) return f === 40 || f === 41 ? (v < 8.2 ? dk : skin) : au > 2.8 && au < 4.6 && v < 9.6 ? dk : white;
      if (au > 4.8 && au < 7 && v > 4.6 && v < 6.6) return rosy;
      if (au < 6.5 && v < 4) return v > 2.8 ? white : mouth;
      return skin;
    });
    S.ell(0, 6.6, 44, 1.7, 2.2, 2.6, skin);
    for (const sg of [-1, 1]) S.chain([[0, 7.4, 42], [sg * 6.6, 7, 42.6]], 1.6, 0.9, white, null, 0.8);
    // 胡桃
    if (open >= 3.5) {
      S.ell(0, 8.5, 38.4, 3.4, 3.2, 3, nut, (x, y) => (Math.abs(x) < 0.7 ? goldD : mod(x + y, 3) < 0.8 ? nutL : nut));
    }
    // 下あごと白ひげ
    S.box(0, 4, 36.6 - open, 6.4, 3, 1.5, skin);
    for (const [x, h] of [[-5, 3.4], [-2.4, 5], [0, 4], [2.4, 5], [5, 3.4]]) S.ell(x, 6, 36 - open - h * 0.45, 2.2, 2, h * 0.7, white);
    // 高帽子
    S.cyl(0, -0.5, 51, 53, 11, 11, hat);
    S.cyl(0, -0.5, 53, 65, 8.4, 9.2, hat, (x, y, z) => {
      if (z < 55.6) return gold;
      const [u, w] = face(x, y, 0, -0.5, 0.4);
      return w > 5 && Math.abs(u) + Math.abs(z - 60) < 3.4 ? (Math.abs(u) + Math.abs(z - 60) < 1.6 ? goldD : gold) : hat;
    });
    S.chain([[8, -3, 57], [11, -4, 63], [10, -4, 68]], 2, 2.6, coat);
    // 割れた胡桃
    if (crack >= 0 && crack < 14) {
      const d = Math.min(crack, 10), c = S.proj(0, 8, 38);
      for (const s of [-1, 1]) {
        const x = s * (5 + d * 1.7), z = 38 + 6 * Math.sin(Math.min(1, d / 6) * Math.PI) - d * d * 0.24;
        S.ell(x, 9, z, 2.8, 2.6, 2.6, nut, (lx) => ((lx - x) * s < -0.6 ? nutL : nut));
      }
      if (crack < 5) for (const s of [-1, 1]) S.spark(c[0] + s * 22, c[1] - 2, crack < 2 ? 1 : 2, gold[2], gold[4]);
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return nutcracker_doll_iso;
},
function(){
const higanbana_flower_iso = (() => {
  // 彼岸花　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 70;
  K = 0.81;
  const petal = ramp("#ee2c30", 0.5), petalD = ramp("#c4142c"), petalL = ramp("#ff5c48", 0.4);
  const stem = ramp("#48a03c", 0.55), bulb = ramp("#c4142c"), anther = ramp("#ffd850", 0.4);
  const stamen = C("#d81c34"), tipC = C("#fff6b0"), tipY = C("#ffd850");
  function build(f, S) {
    const T = f * Math.PI / 24;
    const sw = z => Math.sin(T) * 2.4 * z / 40;
    const stalk = [];
    for (let k = 0; k <= 8; k++) stalk.push([sw(k * 4.5), -sw(k * 4.5) * 0.5, k * 4.5]);
    S.chain(stalk, 2.1, 1.7, stem, null, 0.9);
    const cz = 39, cx = sw(cz), cy = -cx * 0.5;
    const at = (a, r, z) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z];
    // 反り返る花弁（上へ出て外で下へ巻く）
    for (let i = 0; i < 11; i++) {
      const a = i / 11 * TAU + 0.2, w = Math.sin(T * 2 + i * 0.8) * 0.9, long = i % 2 ? 1 : 0.82;
      const mat = i % 3 === 0 ? petalD : i % 3 === 1 ? petal : petalL;
      S.chain([at(a, 3, cz + 1), at(a + 0.08, 10 * long, cz + 9 * long), at(a + 0.16, 18 * long, cz + 8 * long + w), at(a + 0.22, 21 * long, cz + 1 + w), at(a + 0.18, 18 * long, cz - 3 + w)], 2.3, 1.2, mat, null, 0.9);
    }
    S.ell(cx, cy, cz + 1, 5, 5, 4, bulb);
    // 長い雄しべと光る葯
    for (let i = 0; i < 9; i++) {
      const a = i / 9 * TAU + 0.5, w = Math.sin(T * 2 + i) * 0.9;
      const pts = [at(a, 2, cz + 3), at(a, 11, cz + 15), at(a, 21, cz + 19 + w), at(a, 27 + w * 0.4, cz + 15 + w)];
      S.path(pts, stamen, false, 2);
      const end = pts[3];
      S.ell(end[0], end[1], end[2], 1.5, 1.5, 1.5, anther);
      const q = (f + i * 5) % 48;
      if (q < 10) { const s = S.proj(...end); S.spark(s[0], s[1], q < 3 || q > 6 ? 1 : 2, tipC, tipY); }
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return higanbana_flower_iso;
},
function(){
const diamond_dust_iso = (() => {
  // ダイヤモンドダスト　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 40, OY = 59;
  K = 0.9;
  const ice = tones(["#2c5c9c", "#4c90cc", "#80c4ee", "#c4ecfc", "#ffffff"]), glow = tones(["#4c90cc", "#80c4ee", "#b8e6fc", "#e4f8ff", "#ffffff"]);
  const ray = C("#b8e6fc"), rayE = C("#80c4ee"), dim = C("#4c90cc"), viol = C("#9ca8ec"), shine = C("#80c4ee");
  function build(f, S) {
    const T = f * Math.PI / 24;
    // 斜め上から見た光の柱
    const R = 24;
    for (let y = 11; y <= 72; y++) {
      for (let x = 14; x <= 66; x++) {
        const dx = x - 40, half = R * 1.02;
        const bottom = 60 + Math.sqrt(Math.max(0, 1 - (dx / half) ** 2)) * 12;
        if (Math.abs(dx) > half || y > bottom) continue;
        if (Math.abs(dx) > half - 1.5) { if (mod(y - Math.floor(f / 2), 8) < 3) S.px(x, y, rayE); }
        else if ((x + y) % 2 === 0 && mod(x * 2 + y - f / 2, 12) < 1) S.px(x, y, ray);
      }
    }
    for (let k = 0; k < 90; k++) {
      const a = k / 90 * TAU, x = 40 + Math.cos(a) * R, y = 60 + Math.sin(a) * R * 0.5;
      S.px(x, y, mod(k - f * 90 / 48, 30) < 8 ? WHITE : shine);
      if (k % 2 === 0) S.px(40 + Math.cos(a) * R * 0.7, 60 + Math.sin(a) * R * 0.35, ray);
    }
    // 六角柱の氷の粒
    [[-9, 9, 0, 7], [11, -8, 30, 6.5], [1, 3, 14, 6], [15, 6, 44, 5], [-13, -4, 38, 5], [-6, -13, 6, 4], [8, 14, 23, 4], [-17, 8, 50, 3.6]].forEach(([x, y, z0, r], i) => {
      const z = 42 - mod(z0 * 0.85 + f, 48);
      const a = T * (i % 2 ? 1 : -1) + i, tilt = 0.25 + 0.25 * Math.sin(T * 2 + i * 1.3);
      const xx = x + Math.sin(T + i * 1.7) * 1.6;
      S.at(mul(Rz(a), Rx(tilt)), [xx, y, z + 4]);
      const hex = [];
      for (let k = 0; k < 6; k++) hex.push([Math.cos(k * Math.PI / 3) * r, Math.sin(k * Math.PI / 3) * r]);
      const p = (f + i * 9) % 48;
      S.vpr(-1.1, 1.1, hex, p < 8 ? glow : ice, (lx, ly, lz, nx, ny, nz) => {
        const m = p < 8 ? glow : ice;
        if (nz < 0.5) return m;
        const d = Math.hypot(lx, ly), q = mod(Math.atan2(ly, lx), Math.PI / 3);
        if (d < r * 0.7 && Math.abs(Math.sin(q) * d) < 0.6) return flat("#ffffff");
        return m;
      });
      S.xf(null);
      if (p < 10) { const s = S.proj(xx, y, z + 4); S.spark(s[0] - Math.round(r * 0.6), s[1] - Math.round(r * 0.4), p < 3 || p > 6 ? 2 : 3, WHITE, shine); }
    });
    for (let i = 0; i < 20; i++) {
      const x = 18 + (i * 23) % 45, y = 11 + mod((i * 17) + f * 58 / 48, 58);
      const p = (f + i * 5) % 16;
      if (p < 4) { S.spark(x, y, 1, dim); S.px(x, y, WHITE); }
      else { S.px(x, y, i % 3 ? dim : viol); if (p < 10) S.px(x + 1, y, rayE); }
    }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return diamond_dust_iso;
},
function(){
const head_mirror_iso = (() => {
  // 額帯鏡　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 34, OY = 65;
  K = 0.82;
  const leather = ramp("#4a3c5c", 0.5), silver = ramp("#b4c0dc", 0.4), rim = ramp("#8890b0", 0.45), brass = ramp("#e0b860", 0.45);
  const face1 = ramp("#d8e4fa", 0.3), face2 = ramp("#b4c0dc", 0.3), white = flat("#ffffff"), hole = flat("#1a1424"), stitch = flat("#8c7c9c");
  const glint = C("#a8dcff");
  function build(f, S) {
    const T = f * Math.PI / 24, tilt = Math.sin(T);
    // 革の頭バンド（水平の輪）
    const band = z => {
      const pts = [];
      for (let k = 0; k <= 48; k++) { const a = k / 48 * TAU + Math.PI / 2; pts.push([Math.cos(a) * 20, -18 + Math.sin(a) * 20, z]); }
      return pts;
    };
    for (const z of [39, 42]) S.chain(band(z), 2.3, 2.3, leather, null, 1.1);
    for (let k = 0; k < 24; k += 1) { const a = k / 24 * TAU; if (k % 2 === 0) S.dot(Math.cos(a) * 22.4, -18 + Math.sin(a) * 22.4, 40.5, stitch[0], false, 3); }
    S.box(-20, -18, 40.5, 3, 3.6, 4.4, brass, (x, y, z) => (Math.abs(z - 40.5) < 2 && Math.abs(y + 18) < 2 ? leather : brass));
    // 支柱と球の関節
    S.chain([[0, 3, 40], [0, 7, 39]], 3, 3, silver, null, 0.8);
    S.ell(0, 8, 38, 4, 4, 4, brass);
    // 反射鏡（中央に穴）
    const M = mul(Rz(-0.35 + tilt * 0.2), Rx(-Math.PI / 2 + 0.12));
    S.at(M, [0, 9, 20]);
    const sweep = mod(f, 24) / 24 * 70 - 35;
    S.cyl(0, 0, -2.6, 2.6, 18.5, 18.5, rim, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return silver;
      const d = Math.hypot(x, y), s = x + y * 0.8;
      if (d < 3.6) return hole;
      if (d < 5.4) return rim;
      if (d > 16) return silver;
      if (d > 14.6) return rim;
      if (Math.abs(s - sweep) < 2.6 || Math.abs(s - sweep - 6) < 0.9) return white;
      return d > 11 ? (s < 0 ? face2 : face1) : s < -6 ? face2 : face1;
    });
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; S.ell(Math.cos(a) * 17.2, Math.sin(a) * 17.2, 2.8, 1.1, 1.1, 0.8, white); }
    const s = S.proj(-8, -8, 3);
    S.xf(null);
    const k = f % 24;
    if (k >= 4 && k < 14) S.spark(s[0], s[1], k < 7 || k > 10 ? 2 : 4, WHITE, glint);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return head_mirror_iso;
},
function(){
const doctor_bag_iso = (() => {
  // 往診かばん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const cache = [];
  let K = 1; // 画面への拡大率

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function C(h) { return pack(rgb(h)); }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.55 : dk, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.3), mix(b, L, 0.62)].map(pack);
  }
  function tones(a) { return a.map(C); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) {
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  // 正面を手前に向けた顔座標：[横, 奥行き(手前が正)]
  function face(x, y, cx, cy, b) {
    const dx = x - cx, dy = y - cy, c = Math.cos(b), s = Math.sin(b);
    return [dx * c - dy * s, dx * s + dy * c];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], posts = [], lines = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      a = Math.min(a, p[0]); d = Math.max(d, p[0]); b = Math.min(b, p[1]); e = Math.max(e, p[1]); c = Math.min(c, p[2]); f = Math.max(f, p[2]);
    }
    add(0, { pl: planes, c: [(a + d) / 2, (b + e) / 2, (c + f) / 2], r: Math.hypot(d - a, e - b, f - c) / 2, mat, pat });
  }
  // 凸多角形を1方向に押し出す。axis: 2=真上, 1=奥行き(y), 0=横(x)
  function extrude(axis, lo, hi, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [], all = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let a = q[1] - p[1], b = p[0] - q[0];
      const l = Math.hypot(a, b) || 1; a /= l; b /= l;
      let d = a * p[0] + b * p[1];
      if (a * mu + b * mv > d) { a = -a; b = -b; d = -d; }
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], d);
      for (const w of [lo, hi]) { const r = [0, 0, 0]; r[u] = p[0]; r[v] = p[1]; r[axis] = w; all.push(r); }
    }
    const n1 = [0, 0, 0], n2 = [0, 0, 0]; n1[axis] = 1; n2[axis] = -1;
    pl.push(n1[0], n1[1], n1[2], hi, n2[0], n2[1], n2[2], -lo);
    solid(pl, all, mat, pat);
  }
  const S = {
    xf(M, pivot, T) { // world = M * local + t（pivot を中心に回して T だけ移動）
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    at(M, c) { curM = M; curT = c; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { extrude(2, z0, z1, pts, mat, pat); },
    fpr(y0, y1, pts, mat, pat) { extrude(1, y0, y1, pts, mat, pat); },
    xpr(x0, x1, pts, mat, pat) { extrude(0, x0, x1, pts, mat, pat); },
    frus(cx0, cy0, z0, rx0, ry0, cx1, cy1, z1, rx1, ry1, mat, pat) { // 楕円断面のすぼまる筒
      const n = 12, pl = [], pts = [], lo = [], hi = [];
      for (let i = 0; i < n; i++) {
        const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a);
        lo.push([cx0 + c * rx0, cy0 + s * ry0, z0]); hi.push([cx1 + c * rx1, cy1 + s * ry1, z1]);
      }
      for (let i = 0; i < n; i++) {
        const p = lo[i], q = lo[(i + 1) % n], r = hi[i];
        const ax = q[0] - p[0], ay = q[1] - p[1], bx = r[0] - p[0], by = r[1] - p[1], bz = r[2] - p[2];
        let nx = ay * bz, ny = -ax * bz, nz = ax * by - ay * bx;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        pl.push(nx, ny, nz, nx * p[0] + ny * p[1] + nz * p[2]);
        pts.push(p, r);
      }
      pl.push(0, 0, 1, z1, 0, 0, -1, -z0);
      solid(pl, pts, mat, pat);
    },
    oct(cx, cy, cz, a, b, mat, pat) { // 八面体（結晶）
      const pl = [];
      for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
        const nx = sx / a, ny = sy / a, nz = sz / b, l = Math.hypot(nx, ny, nz);
        pl.push(nx / l, ny / l, nz / l, (1 + nx * cx + ny * cy + nz * cz) / l);
      }
      add(0, { pl, c: [cx, cy, cz], r: Math.max(a, b), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[Math.min(mat.length - 1, Math.floor(j / (n + 1) * mat.length))] : mat, pat);
      }
    },
    proj(x, y, z) {
      const w = world(x, y, z);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))];
    },
    // 立体の線。over=true は輪郭処理の後に重ねる
    line(a, b, color, over, bias) { lines.push([world(a[0], a[1], a[2]), world(b[0], b[1], b[2]), color, over, bias === undefined ? 1.5 : bias]); },
    path(pts, color, over, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], color, over, bias); },
    dot(x, y, z, color, over, bias) { S.line([x, y, z], [x, y, z], color, over, bias); },
    px(x, y, color) { posts.push([Math.round(x), Math.round(y), color]); },
    spark(x, y, r, c1, c2) {
      x = Math.round(x); y = Math.round(y);
      S.px(x, y, c1 || WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
      }
    },
    puff(x, y, r, c, rim) { // 湯気・煙の丸いかたまり（画面座標）
      for (let dy = -Math.ceil(r) - 1; dy <= Math.ceil(r) + 1; dy++) {
        for (let dx = -Math.ceil(r) - 1; dx <= Math.ceil(r) + 1; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.px(x + dx, y + dy, dx + dy > r * 0.5 ? rim : c);
          else if (d <= r + 0.9) S.px(x + dx, y + dy, rim);
        }
      }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, Cc = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * Cc;
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
      const sa = Math.min(r1, r2), sb = Math.max(r1, r2);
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function inside(x, y) { return x >= 1 && y >= 1 && x < size - 1 && y < size - 1; }
  function drawLines(over) {
    for (const L of lines) {
      if (!L[3] !== !over) continue;
      const a = L[0], b = L[1];
      const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]), bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.round(ax + (bx - ax) * k), y = Math.round(ay + (by - ay) * k);
        if (!inside(x, y)) continue;
        const i = y * size + x, d = (a[0] + a[1] + a[2]) * (1 - k) + (b[0] + b[1] + b[2]) * k + L[4];
        if (d < dep[i]) continue;
        if (over) px[i] = L[2];
        else { col[i] = L[2]; lin[i] = L[2]; dep[i] = d; oid[i] = -1; }
      }
    }
  }

  function render(t) {
    prims = []; posts = []; lines = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); px.fill(0);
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
    drawLines(false);
    // 部品どうしの段差に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 7;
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
    drawLines(true);
    for (const q of posts) if (inside(q[0], q[1])) px[q[1] * size + q[0]] = q[2];
  }

  const OX = 38, OY = 59;
  K = 0.9;
  const hide = ramp("#c46a28", 0.55), hideD = ramp("#88401a"), hideL = ramp("#e89040", 0.4), inner = ramp("#3c1c28", 0.3);
  const brass = ramp("#e0ac30", 0.45), card = ramp("#fffcf4", 0.25), red = ramp("#e02c38", 0.4), blue = ramp("#3884d8"), cap = ramp("#88ccf8", 0.4);
  const tube = ramp("#484860"), steel = ramp("#c0c8dc", 0.4), stitch = flat("#f6b054");
  function build(f, S) {
    let o = 0;
    if (f >= 8 && f < 14) o = (f - 7) / 6;
    else if (f >= 14 && f < 34) o = 1;
    else if (f >= 34 && f < 40) o = (39 - f) / 6;
    // かばん本体
    S.xpr(-23, 23, [[-13, 0], [13, 0], [14, 4], [11.5, 20], [8.5, 24], [-8.5, 24], [-11.5, 20], [-14, 4]], hide, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.abs(x) < 20.5 && Math.abs(y) < 6.5 ? inner : hideL;
      if (z < 4) return hideD;
      if (nx > 0.9) return Math.abs(y) < 1 ? hideD : hide;
      if (ny > 0.5) {
        const u = x, v = z - 11;
        if (Math.abs(u) < 8.4 && Math.abs(v) < 7.4) {
          if ((Math.abs(u) < 2 && Math.abs(v) < 5.4) || (Math.abs(v) < 2 && Math.abs(u) < 5.4)) return red;
          return card;
        }
        if (Math.abs(Math.abs(u) - 17) < 2.2 && z > 13 && z < 21) return brass;
        if (Math.abs(z - 6) < 0.6 && mod(x, 4) < 2) return stitch;
        if (Math.abs(Math.abs(u) - 13) < 0.8) return hideD;
      }
      return hide;
    });
    // 口金
    for (const sg of [-1, 1]) S.box(0, sg * 7.6, 24.6, 23.6, 1.5, 1.2, brass);
    for (const sg of [-1, 1]) S.box(sg * 22.4, 0, 24.6, 1.4, 7.6, 1.2, brass);
    // 中身
    if (o > 0.05) {
      const up = o * 12;
      S.box(10, -1, 18 + up, 4.6, 3.6, 6, blue, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x - 10) < 3.4 && Math.abs(z - 18 - up) < 3.4 ? (Math.abs(x - 10) < 0.8 || Math.abs(z - 18 - up) < 0.8 ? red : card) : blue));
      S.cyl(10, -1, 24 + up, 26.5 + up, 2.4, 2.4, cap);
      S.cyl(10, -1, 26.5 + up, 29 + up, 3, 3, red);
      const arc = [];
      for (let k = 0; k <= 12; k++) { const a = Math.PI * k / 12; arc.push([-8 - Math.cos(a) * 7, 1, 20 + up + Math.sin(a) * 9]); }
      S.chain(arc, 1.3, 1.3, tube, null, 0.8);
      for (const sg of [-1, 1]) S.ell(-8 + sg * 7, 1, 20 + up, 2, 2, 1.8, steel);
      S.chain([[-8, 1, 29 + up], [-3, 3, 27 + up], [-1, 4, 21 + up]], 1.1, 1.1, tube, null, 0.8);
      S.ell(-1, 4.6, 19.5 + up, 3.8, 3.8, 3, steel);
    }
    // ふた（奥の蝶番で開く）と持ち手
    S.xf(Rx(o * 1.9), [0, -8, 25.4]);
    S.xpr(-22.6, 22.6, [[-8.4, 25.4], [8.4, 25.4], [5.6, 31], [2, 33], [-2, 33], [-5.6, 31]], hide, (x, y, z, nx, ny, nz) => {
      if (nz < -0.9) return inner;
      if (Math.abs(x) > 20.6 || z < 26.6) return brass;
      return z > 32 ? hideL : Math.abs(Math.abs(x) - 13) < 0.8 ? hideD : hide;
    });
    S.chain([[-9, 0, 33], [-7.5, 0, 38], [-4, 0, 40], [4, 0, 40], [7.5, 0, 38], [9, 0, 33]], 1.9, 1.9, hideD, null, 0.9);
    S.ell(0, 8.2, 27, 2.8, 1.8, 2.8, brass);
    S.xf(null);
    if (o === 1) {
      const k = (f - 14) % 10;
      if (k < 7) S.spark(OX + (f < 24 ? -28 : 25), OY - 43, k < 2 || k > 4 ? 1 : 2, brass[3], brass[2]);
    }
    const s = f % 48;
    if (s >= 40) { const p = S.proj(-20 + (s - 40) * 2, 12, 18); S.spark(p[0], p[1], s < 42 || s > 45 ? 1 : 2, WHITE, brass[4]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return doctor_bag_iso;
}
]);
