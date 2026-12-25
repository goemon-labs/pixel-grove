window.pixelBatch("4041-iso",[
function(){
const baby_incubator_iso = (() => {
  // 新生児保育器　12fps・48コマ（アイソメトリック立体）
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
  K = 0.94;
  const body = ramp("#e4e8f4", 0.45), bodyD = ramp("#a8acc4"), leg = ramp("#8c90aa"), dark = ramp("#34303c", 0.3);
  const glassB = ramp("#c4e4f8", 0.3), bed = ramp("#f4f4fc", 0.3), cloth = ramp("#ffffff", 0.3), stripe = ramp("#f8a8c0", 0.35);
  const skin = ramp("#f4bc94", 0.4), capC = ramp("#f8a8c0", 0.4), dk = flat("#6a3c28"), rosy = flat("#ff8c94");
  const edge = C("#5878a8"), edgeL = C("#8cb4dc"), white = C("#ffffff"), wave = C("#48e070"), lampG = flat("#48e070"), lampH = flat("#c0ffc8"), lampD = flat("#207848");
  function build(f, S) {
    const T = f * Math.PI / 24, br = Math.sin(T * 2) > 0 ? 1 : 0;
    // 脚と車輪
    for (const x of [-18, 18]) for (const y of [-10, 10]) { S.box(x, y, 6, 1.8, 1.8, 4.5, leg); S.ell(x, y, 1, 2.6, 2.6, 2.4, dark); }
    S.box(0, 0, 4.5, 18, 10, 1, bodyD);
    // 本体と操作盤
    S.box(0, 0, 14, 23, 14, 4.6, body, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (x > -19 && x < -1 && z > 11 && z < 17) return dark;
        for (const [c, m] of [[13, bodyD], [18, stripe]]) if (Math.hypot(x - c, z - 14) < 1.8) return m;
        return z < 10.8 ? bodyD : body;
      }
      return z < 10.8 ? bodyD : body;
    });
    // ガラスの奥面
    S.box(0, -12.4, 27, 21, 0.6, 9, glassB);
    S.box(-20.6, 0, 27, 0.6, 12.6, 9, glassB);
    S.box(0, 0, 19.6, 20.5, 12, 1.2, bed);
    // 赤ちゃん（白いおくるみ）
    S.ell(3, 0, 23 + br * 0.4, 13, 7.5, 4.6 + br * 0.9, cloth, (x, y, z) => (dseg(x, y, -5, -6, 8, 7) < 1 ? stripe : cloth));
    S.ell(-12, 1, 26, 7.4, 7.4, 6.6, skin, (x, y, z) => {
      const [u, w] = face(x, y, -12, 1, 0.5), v = z - 26, au = Math.abs(u);
      if (v > 3 || (w < -1.5 && v > 0)) return capC;
      if (w > 2) {
        if (au > 1.4 && au < 4.4 && Math.abs(v - 0.2 - Math.abs(au - 2.9) * 0.5) < 0.6) return dk;
        if (au > 3 && au < 5.4 && v < -1.4 && v > -3) return rosy;
        if (au < 1 && v < -2.4 && v > -4) return dk;
      }
      return skin;
    });
    S.ell(-13.5, 0, 33, 2, 2, 2, capC);
    // ガラスの縁
    const x0 = -21.5, x1 = 21.5, y0 = -13, y1 = 13, z0 = 19, z1 = 36, c = 4;
    const top = [[x0 + c, y0 + c, z1 + 3], [x1 - c, y0 + c, z1 + 3], [x1 - c, y1 - c, z1 + 3], [x0 + c, y1 - c, z1 + 3], [x0 + c, y0 + c, z1 + 3]];
    S.path([[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x1, y0, z1], [x1, y0, z0]], edge, true, 30);
    S.path([[x0, y1, z1], [x1, y1, z1], [x1, y0, z1]], edgeL, true, 30);
    S.path([[x1, y1, z0], [x1, y1, z1]], edge, true, 30);
    S.path(top, edge, true, 30);
    for (const [p, q] of [[[x0, y0, z1], top[0]], [[x1, y0, z1], top[1]], [[x1, y1, z1], top[2]], [[x0, y1, z1], top[3]]]) S.line(p, q, edge, true, 30);
    // 反射と手入れ窓
    S.line([-18, 13, 25], [-18, 13, 33], white, true, 30);
    S.line([-16, 13, 30], [-16, 13, 33], white, true, 30);
    S.line([21.5, 9, 33], [21.5, 3, 33], white, true, 30);
    S.line([-10, -5, 39], [6, -5, 39], white, true, 30);
    for (const x of [-7, 10]) {
      const ring = [];
      for (let k = 0; k <= 20; k++) { const a = k / 20 * TAU; ring.push([x + Math.cos(a) * 5, 13, 23.5 + Math.sin(a) * 4.5]); }
      S.path(ring, edge, true, 30);
    }
    S.box(0, 0, 40.5, 8, 5, 1.6, bodyD);
    // 心電図と表示灯
    const scan = Math.floor(f * 20 / 48), shape = [0, 0, 0, 0, 1, -1, 2, 0, 0, 0];
    let prev = null;
    for (let k = 0; k <= 16; k++) {
      const p = [-18 + k, 14.2, 14 + Math.max(-2, Math.min(2, shape[mod(k - scan, 10)]))];
      if (prev) S.line(prev, p, wave, true, 4);
      prev = p;
    }
    const pulse = f % 16 < 8;
    S.ell(5, 14.4, 14, 2.8, 2, 2.8, pulse ? lampG : lampD);
    if (pulse) { const p = S.proj(5, 17, 14); S.px(p[0], p[1] - 1, lampH[0]); S.px(p[0] - 1, p[1] - 1, lampH[0]); S.px(p[0] - 5, p[1], lampG[0]); S.px(p[0] + 4, p[1] + 3, lampG[0]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return baby_incubator_iso;
},
function(){
const glucose_meter_iso = (() => {
  // 血糖測定器　12fps・48コマ（アイソメトリック立体）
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

  const OX = 35, OY = 62;
  K = 0.82;
  const body = ramp("#e4e8f6", 0.45), side = ramp("#b8c0d8"), bezel = ramp("#34303c", 0.35), lcd = ramp("#bcd8a8", 0.3);
  const strip = ramp("#fff0c8", 0.35), gold = ramp("#e0a830"), blue = ramp("#3878c8"), btn = ramp("#b8c0d8", 0.4), blood = ramp("#e02c40", 0.5);
  const seg = flat("#283c2c"), segOff = flat("#8cac84"), gOn = flat("#48e878"), gOff = flat("#587060"), mint = C("#c8ffd0"), sparkY = C("#e0a830"), red = C("#ff7880");
  function build(f, S) {
    const T = f * Math.PI / 24;
    const p = f % 48, n = p < 6 ? 0 : Math.min(5, 1 + Math.floor((p - 6) / 5)), on = n === 5 && f % 8 < 5;
    // 試験紙
    S.box(0, 0, 6, 4.6, 1.2, 8, strip, (x, y, z) => {
      if (z < 3) return Math.abs(x) < 3.6 ? blood : strip;
      return z < 8 && Math.abs(Math.abs(x) - 1.8) < 0.7 ? gold : strip;
    });
    S.box(0, 0, 13.5, 6.4, 3.4, 1.2, bezel);
    // 本体（角丸の厚い板）
    const pts = [[-11, 14], [11, 14], [16, 17], [18, 23], [18, 53], [15, 59], [10, 62], [-10, 62], [-15, 59], [-18, 53], [-18, 23], [-16, 17]];
    S.fpr(-5.5, 5.5, pts, body, (x, y, z, nx, ny) => {
      if (ny < 0.5) return side;
      if (x > -14 && x < 14 && z > 33 && z < 57) {
        if (x < -12 || x > 12 || z < 35 || z > 55) return bezel;
        for (let k = 0; k < 5; k++) {
          const u = x - (-8 + k * 4.4), h = 4 + k * 3;
          if (u >= 0 && u < 3 && z >= 38 && z < 38 + h) return k < n ? seg : (z < 39.2 || z > 36.8 + h ? segOff : lcd);
        }
        if (Math.abs(z - 36.6) < 0.6 && Math.abs(x) < 10) return gOff;
        if (Math.hypot(x + 8, z - 50.5) < 2 || (z > 50.5 && Math.abs(x + 8) < (54.5 - z) * 0.5)) return seg;
        return lcd;
      }
      if (Math.abs(x) > 16.4) return side;
      return body;
    });
    // ボタンと緑の灯
    S.ell(2, 5.8, 25, 6, 2, 4.6, blue);
    S.ell(12, 5.8, 27.5, 2.6, 1.8, 2.6, btn);
    S.ell(11, 5.8, 20.5, 2.2, 1.6, 2.2, btn);
    S.ell(-10, 5.8, 27, 3, 2, 3, on ? gOn : gOff);
    if (on) { const q = S.proj(-10, 7.6, 27); S.px(q[0], q[1], mint); S.px(q[0] - 5, q[1], gOn[0]); S.px(q[0], q[1] - 5, gOn[0]); S.px(q[0], q[1] + 5, gOn[0]); }
    // 血のしずく
    const b = Math.sin(T * 2) * 1.5;
    S.ell(27, 2, 10 + b, 7.6, 7.6, 7.6, blood);
    S.cyl(27, 2, 14 + b, 26 + b, 6.4, 0.4, blood);
    const h = S.proj(27, 2, 12 + b);
    S.px(h[0] - 3, h[1], WHITE); S.px(h[0] - 3, h[1] + 1, WHITE); S.px(h[0] - 2, h[1] - 2, WHITE);
    if (p === 4 || p === 5) { const q = S.proj(0, 2, 13); S.spark(q[0] - 9, q[1], 1, sparkY); S.spark(q[0] + 9, q[1], 1, sparkY); }
    if (p >= 30 && p < 40) { const q = S.proj(27, 2, 30); S.spark(q[0] + 4, q[1], p < 33 || p > 36 ? 1 : 2, red, blood[2]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return glucose_meter_iso;
},
function(){
const intestine_organ_iso = (() => {
  // 腸　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 71;
  K = 0.97;
  const big = ramp("#ee8088", 0.5), bigHi = ramp("#ffa4a0", 0.4), sm = ramp("#f894a8", 0.45), smHi = ramp("#ffbcc8", 0.4), fold = ramp("#cc5c74");
  const dk = flat("#251728"), white = flat("#ffffff"), rosy = flat("#ff5c80"), shine = C("#fff0a0");
  function build(f, S) {
    const T = f * Math.PI / 24;
    const wave = s => Math.sin(s * 0.22 - T * 2);
    // (横, 高さ) をやや手前に傾いた斜めの面に置く
    const P = (x, z, d) => [x + (d || 0), (d || 0) - x * 0.25, z];
    // 大腸（外側の太い枠）
    const pts = [[-20, 10], [-21, 20], [-21, 35], [-20, 47], [-12, 53], [0, 51], [12, 53], [20, 47], [21, 35], [20, 20], [16, 11], [8, 8], [2, 7], [0, 1]];
    let s = 0;
    for (let k = 0; k < pts.length - 1; k++) {
      const [x0, z0] = pts[k], [x1, z1] = pts[k + 1];
      const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / 2.6);
      for (let j = 0; j < n; j++) {
        const x = x0 + (x1 - x0) * j / n, z = z0 + (z1 - z0) * j / n, q = s + d * j / n;
        const bulge = 0.8 * Math.abs(Math.sin(q * 0.42)) + 0.9 * Math.max(0, wave(q));
        const r = k >= 12 ? 2.8 : 5 + bulge;
        const c = P(x, z);
        S.ell(c[0], c[1], c[2], r, r, r, wave(q) > 0.6 ? bigHi : mod(q, 8) < 1.4 ? fold : big);
      }
      s += d;
    }
    const a = P(-20, 9, 1); S.ell(a[0], a[1], a[2], 6, 6, 5.5, big);
    const b = P(-15, 3, 1); S.ell(b[0], b[1], b[2], 2.2, 2.2, 3.4, fold);
    // 小腸（くねくね重なる）
    [42, 34, 26, 18].forEach((z, k) => {
      const dir = k % 2 ? -1 : 1;
      for (let u = 0; u <= 18; u++) {
        const t = u / 18, x = dir * (-11 + 22 * t), q = k * 40 + u * 1.6;
        const c = P(x, z + Math.sin(t * Math.PI * 3 + k) * 1.4, 3 + 2 * Math.sin(t * Math.PI * 2 + k));
        const r = 3.5 + 1.1 * wave(q);
        S.ell(c[0], c[1], c[2], r, r, r, wave(q) > 0.3 ? smHi : sm);
      }
      if (k < 3) for (let u = 1; u < 6; u++) {
        const g = -Math.PI / 2 + Math.PI * u / 6, c = P(dir * (11 + Math.cos(g) * 3.5), z - 4 + Math.sin(-g) * 4, 3);
        S.ell(c[0], c[1], c[2], 3.3, 3.3, 3.3, sm);
      }
    });
    // かわいい顔
    const blink = f === 34 || f === 35;
    const fc = S.proj(...P(1, 31, 10));
    for (const x of [-6, 6]) {
      const e = [fc[0] + x, fc[1] + Math.round(x / 6)];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -2; dy <= 1; dy++) if (!blink || dy === 0) S.px(e[0] + dx, e[1] + dy, dk[0]);
      if (!blink) S.px(e[0] - 1, e[1] - 2, white[0]);
      for (let dx = -1; dx <= 1; dx++) { S.px(e[0] + dx + Math.sign(x) * 2, e[1] + 3, rosy[0]); S.px(e[0] + dx + Math.sign(x) * 2, e[1] + 4, rosy[0]); }
    }
    for (const [dx, dy] of [[-2, 2], [-1, 3], [0, 3], [1, 3], [2, 2]]) S.px(fc[0] + dx, fc[1] + dy, dk[0]);
    const k = f % 24;
    if (k < 8) S.spark(OX + (f < 24 ? 30 : -31), OY - (f < 24 ? 58 : 42), k < 2 || k > 5 ? 1 : 2, shine);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return intestine_organ_iso;
},
function(){
const nose_bubble_iso = (() => {
  // 寝息の鼻ちょうちん　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 50;
  K = 0.72;
  const skin = ramp("#fcc8a0", 0.4), hair = ramp("#64384c", 0.5), hairL = ramp("#985868", 0.4), pillow = ramp("#c8d4f8", 0.4), pillowD = ramp("#8494c8"), quilt = ramp("#7ca8e8", 0.45);
  const lineC = flat("#3c2438"), brow = flat("#c8785c"), rosy = flat("#ff9090"), mouth = flat("#64283c");
  const rimB = C("#3c88d0"), mid = C("#80ccf4"), pale = C("#c0ecff"), shine = C("#eafcff");
  function build(f, S) {
    const br = f % 48 < 36 ? (f % 48) / 36 : 0, dz = Math.round(br * 1.2);
    // 枕（厚みのある角丸の板）
    const pts = [[-26, -16], [-21, -20], [21, -20], [26, -16], [26, 14], [21, 19], [-21, 19], [-26, 14]];
    S.vpr(0, 6, pts, pillow, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x) > 21.5 || y > 15 || y < -16 ? pillowD : pillow) : z < 3 ? pillowD : pillow));
    for (const [x, y] of [[-26, -18], [26, -18], [-26, 17], [26, 17]]) S.ell(x, y, 4, 3.6, 3.6, 3, pillowD);
    // 後ろ髪と耳
    const hz = 22 + dz;
    S.ell(-1, -5, hz + 1, 19, 16, 18, hair);
    S.ell(-18, 2, hz - 3, 3.6, 3.4, 4.6, skin);
    // 顔と前髪
    S.ell(0, 0, hz, 17, 16, 16, skin, (x, y, z) => {
      const [u, w] = face(x, y, 0, 0, 0.45), v = z - hz, au = Math.abs(u);
      const bang = 6 + 3 * Math.abs(mod(u + 2, 8) - 4) / 4 - (au > 11 ? (au - 11) * 1.6 : 0);
      if (v > bang) return mod(u + v * 0.3, 7) < 1 && v > 9 ? hairL : hair;
      if (w < 4) return skin;
      const e = au - 6.6;
      if (Math.abs(e) < 3.6 && Math.abs(v - (-1.6 + e * e / 8)) < 0.85) return lineC;
      if (Math.abs(e) < 3 && Math.abs(v - 3.4) < 0.6) return brow;
      if (Math.hypot((au - 10) / 1.6, v + 5.4) < 1.8) return rosy;
      if (Math.hypot(u / 1.4, v + 9.4) < 1.7 + (br > 0.5 ? 0.5 : 0)) return mouth;
      if (Math.abs(u - 0.6) < 0.7 && v < -3 && v > -5.6) return brow;
      return skin;
    });
    S.chain([[0, -2, hz + 16], [3, -2, hz + 21], [8, -2, hz + 22 - (f % 24 < 12 ? 0 : 1)]], 2.6, 0.8, hair, null, 0.8);
    // かけ布団
    S.xpr(-20, 20, [[12, 6], [24, 6], [24, 9], [21, 12], [14, 12]], quilt, (x) => (mod(x, 10) < 1.2 ? pillow : quilt));
    S.box(0, 13.2, 12, 20.4, 1.6, 0.9, pillow);
    // 鼻ちょうちん
    const t = f % 48;
    const n = [Math.sin(0.45) * 15.5, Math.cos(0.45) * 15.5, hz - 4];
    const np = S.proj(n[0], n[1], n[2]);
    S.ell(n[0], n[1], n[2], 1.8, 1.8, 1.6, skin);
    if (t < 40) {
      const g = Math.min(1, t / 37);
      const r = 2.4 + 12 * (g * g * (3 - 2 * g)) + (t > 36 ? (t % 2) * 0.6 : 0);
      const cx = np[0] + Math.round(r * 0.72) + 1, cy = np[1] + Math.round(r * 0.42);
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > r) continue;
          const s = (x - cx) + (y - cy);
          if (d > r - 1.1) S.px(x, y, rimB);
          else if (d > r - 2.3) S.px(x, y, s > 0 ? mid : pale);
          else if (d > r * 0.62 && s > 0 && (x + y) % 2 === 0) S.px(x, y, pale);
        }
      }
      for (let q = 0; q < 8; q++) { const a = 3.5 + q * 0.13; S.px(cx + Math.cos(a) * r * 0.62, cy + Math.sin(a) * r * 0.62, WHITE); }
      S.px(cx + r * 0.45, cy + r * 0.35, shine);
      S.px(np[0], np[1], mid); S.px(np[0] + 1, np[1], mid); S.px(np[0] + 1, np[1] + 1, rimB);
    } else {
      const d = t - 40, cx = np[0] + 11, cy = np[1] + 6;
      if (d < 5) for (let q = 0; q < 10; q++) {
        const a = q * Math.PI / 5;
        for (let k = 0; k < 3; k++) { const r = 7 + d * 1.2 + k; S.px(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9, q % 2 ? rimB : mid); }
      }
      if (d >= 4) S.puff(np[0] + 2, np[1] + 1, 1.6, pale, rimB);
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
return nose_bubble_iso;
},
function(){
const blush_cheeks_iso = (() => {
  // 赤らむほっぺ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 66;
  K = 0.96;
  const skin = ramp("#fcc6a4", 0.35), skinD = ramp("#eea684"), hair = ramp("#6c3c4c", 0.5), hairL = ramp("#a06068", 0.4), shirt = ramp("#7cb0e8"), collar = ramp("#fffaf0", 0.3);
  const pinkA = flat("#ffa0a4"), pinkB = flat("#ff7888"), slash = flat("#d83c60"), lineC = flat("#3c2438"), lip = flat("#b82c50"), white = flat("#ffffff"), nose = flat("#cc7c62");
  const spk = C("#ff7888");
  function build(f, S) {
    const T = f * Math.PI / 24, lv = (1 - Math.cos(T)) / 2, squeeze = lv > 0.55;
    const B = 0.6, sn = Math.sin(B), cs = Math.cos(B);
    const on = (u, w, z) => [u * cs + w * sn, -u * sn + w * cs, z];
    // 肩と首
    S.ell(0, -2, 3, 17, 14, 8, shirt);
    S.cyl(0, -1, 6, 17, 8, 8, skinD);
    S.cyl(0, -1, 8, 10.5, 10.5, 9, collar);
    // 顔と髪
    const hz = 31;
    const paint = (x, y, z) => {
      const [u, w] = face(x, y, 0, 0, B), v = z - hz, au = Math.abs(u);
      const fr = 9 + 4 * Math.abs(mod(u + 3, 9) - 4.5) / 4.5 - (au > 14 ? (au - 14) * 2.6 : 0);
      if (v > fr || (w < 3 && v > -6)) return mod(u * 0.9 + v * 0.2, 8) < 1.1 && v > 13 ? hairL : hair;
      if (w < 5) return skin;
      const e = au - 8;
      if (Math.abs(e) < 4 && Math.abs(v - (1.6 + e * e / 9)) < 0.85) return lineC;
      const ch = Math.hypot((au - 11) / (5.6 + lv * 1.8), (v + 6) / (3.8 + lv * 1.4));
      if (ch < 1) {
        const sh = Math.sin(T * 4 + (u > 0 ? 1 : 0)) * lv;
        if (mod(au + v * 0.55 + sh, 4) < 1.1 && Math.abs(v + 6) < 3) return slash;
        if (ch > 0.72) return mod(Math.floor(u) + Math.floor(v), 2) ? pinkA : skin;
        return lv > 0.6 ? pinkB : pinkA;
      }
      if (squeeze) { if (au < 3.4 && Math.abs(v + 8 - Math.abs(au - 1.7) * -0.9) < 0.75) return lip; }
      else if (au < 3.2 && Math.abs(v + 8 - au * au / 9) < 0.7) return lip;
      if (au < 0.9 && v < -2 && v > -3.8) return nose;
      return skin;
    };
    S.ell(0, 0, hz + 3, 21, 19, 18, skin, paint);
    for (const sg of [-1, 1]) {
      const c = on(sg * 11.5, 8 + lv * 1.2, hz - 6);
      S.ell(c[0], c[1], c[2], 9 + lv * 0.6, 8.4, 7.6, skin, paint);
      const ear = on(sg * 20.5, -1, hz - 1);
      S.ell(ear[0], ear[1], ear[2], 3, 3, 4.6, skin);
    }
    S.ell(0, -2, hz + 9, 22, 20, 15, hair, (x, y, z) => {
      const [u, w] = face(x, y, 0, 0, B), v = z - hz;
      if (w > 6 && v < 10 + 4 * Math.abs(mod(u + 3, 9) - 4.5) / 4.5) return null;
      if (w <= 6 && v < 1) return null;
      return mod(u * 0.9 + v * 0.2, 8) < 1.1 && v > 13 ? hairL : hair;
    });
    // 照れのきらめき
    if (lv > 0.7) {
      const k = f % 6;
      S.spark(OX - 31, OY - 32, k < 3 ? 1 : 2, spk);
      S.spark(OX + 31, OY - 25, k < 3 ? 2 : 1, spk);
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
return blush_cheeks_iso;
},
function(){
const superconductor_levitation_iso = (() => {
  // 超伝導の浮遊磁石　12fps・48コマ（アイソメトリック立体）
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

  const OX = 41, OY = 50;
  K = 0.78;
  const disc = tones(["#141020", "#1e1a2e", "#2a2640", "#484468", "#706c98"]), rimD = ramp("#585c7c"), base = ramp("#848cac");
  const cube = ramp("#c4cee4", 0.55), cubeE = flat("#f4f8ff"), shadow = flat("#141020");
  const mW = C("#ffffff"), mA = C("#cceeff"), mB = C("#98d0f4"), ion = C("#4890d8");
  function build(f, S) {
    const T = f * Math.PI / 24, bob = 3 * Math.sin(T);
    S.cyl(0, 0, -4, 0, 24, 24, base);
    S.cyl(0, 0, 0, 10, 26, 26, disc, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, y);
      if (nz > 0.5) {
        if (d > 23) return rimD;
        return d < 12 - bob && d > -1 ? shadow : disc;
      }
      return z > 8.4 ? rimD : disc;
    });
    // 冷気（上面を流れ、縁から落ちる）
    const mist = (x, y, z, r) => {
      const c = S.proj(x, y, z);
      for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
        for (let dx = -Math.ceil(r * 1.5); dx <= Math.ceil(r * 1.5); dx++) {
          const d = (dx / (r * 1.5)) ** 2 + (dy / r) ** 2, px = c[0] + dx, py = c[1] + dy;
          if (d > 1 || (d > 0.5 && mod(px + py, 2))) continue;
          S.px(px, py, d < 0.2 ? mW : dy > 0 ? mB : mA);
        }
      }
    };
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48, r = 12 + p * 13;
      const a = [2.6, -0.7, 1.5, 0.3][i] + p * 0.5;
      mist(Math.cos(a) * r, Math.sin(a) * r, 10, 1 + Math.sin(p * Math.PI) * 1.8);
    }
    [[2.4, 0], [1.9, 20], [1.35, 8], [0.8, 30], [0.2, 14], [-0.5, 38]].forEach(([a, o]) => {
      const p = ((f + o) % 48) / 48, r = 26.5 + p * 3;
      mist(Math.cos(a) * r + Math.sin(p * 9), Math.sin(a) * r, 9 - p * 13, 1 + Math.sin(p * Math.PI) * 2.2);
    });
    // 回転する立方体磁石
    const cz = 31 + bob;
    S.at(Rz(f * Math.PI / 96 + 0.25), [0, 0, cz]);
    S.box(0, 0, 0, 9, 9, 9, cube, (x, y, z) => {
      const e = (Math.abs(x) > 7.8) + (Math.abs(y) > 7.8) + (Math.abs(z) > 7.8);
      return e >= 2 ? cubeE : cube;
    });
    S.xf(null);
    const k = f % 24;
    if (k < 10) { const s = S.proj(f < 24 ? -4 : 8, f < 24 ? 9 : 0, cz + (f < 24 ? 2 : 8)); S.spark(s[0], s[1], k < 3 || k > 6 ? 1 : 3, WHITE, mB); }
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 6) % 24, s = S.proj(-12 + i * 8, 6 - i * 4, 12);
      if (p < 14) S.px(s[0], s[1] - p / 4, p % 4 < 2 ? ion : mB);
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
return superconductor_levitation_iso;
},
function(){
const ferrofluid_spikes_iso = (() => {
  // 磁性流体　12fps・48コマ（アイソメトリック立体）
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

  const OX = 43, OY = 42;
  K = 0.74;
  const liq = tones(["#0e0a18", "#1a1530", "#2a2448", "#4c4478", "#8c80bc"]), gloss = flat("#a89cd4"), white = flat("#ffffff");
  const dish = ramp("#b4d8f0", 0.4), dishIn = ramp("#eaf8ff", 0.3), red = ramp("#d82c3c"), blue = ramp("#2c64c8");
  const edge = C("#6c94bc"), l = C("#a89cd4");
  function build(f, S) {
    const T = f * Math.PI / 24, mx = Math.sin(T) * 4;
    // 磁石（皿の手前下）
    S.box(mx - 6, 29, -7, 6, 5, 4, red);
    S.box(mx + 6, 29, -7, 6, 5, 4, blue);
    // 透明な皿
    S.cyl(0, 0, -3.5, 2.5, 26, 30, dish, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x, y) > 27.5 ? dish : dishIn) : dish));
    S.cyl(0, 0, 1.5, 4, 23, 22, liq);
    const rim = [];
    for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU; rim.push([Math.cos(a) * 29.5, Math.sin(a) * 29.5, 4.5]); }
    S.path(rim, edge, false, 1);
    // とげの山
    [[0, 0, 33, 7.5], [-10, -2, 21, 5.6], [2, -11, 20, 5.6], [11, 1, 17, 5.4], [-1, 12, 16, 5.4], [-10, 10, 12, 4.6], [10, -10, 12, 4.6], [13, 12, 8, 4], [-17, 4, 9, 4], [5, -18, 9, 4], [-13, -12, 11, 4.4], [18, -5, 8, 3.8], [3, 19, 7, 3.6]].forEach(([x, y, h, w], i) => {
      const near = 1 - Math.min(1, Math.hypot(x - mx * 2.5, y - 2) / 28);
      const hh = h * (0.62 + 0.42 * near + 0.12 * Math.sin(T * 3 + i * 1.3));
      const lean = [(x - mx) * 0.1, y * 0.1];
      const sweep = mod(f * 2 + i * 7, 48) * 0.8;
      const pat = (lx, ly, lz) => {
        const k = lz - 4;
        if (Math.abs(k - sweep) < 1.2) return gloss;
        return liq;
      };
      S.cyl(x, y, 3, 4 + hh * 0.28, w, w * 0.5, liq, pat);
      S.cyl(x, y, 4 + hh * 0.28, 4 + hh * 0.6, w * 0.5, w * 0.22, liq, pat);
      S.chain([[x, y, 4 + hh * 0.56], [x + lean[0], y + lean[1], 4 + hh]], w * 0.25, 0.5, liq, pat, 0.7);
      const tip = [x + lean[0], y + lean[1], 4 + hh];
      S.line([x - w * 0.5, y + w * 0.3, 4 + hh * 0.3], [x - w * 0.15, y + w * 0.1, 4 + hh * 0.72], l, false, 4);
      const p = (f + i * 5) % 24;
      if (p < 7) { const s = S.proj(...tip); S.spark(s[0], s[1], p < 2 || p > 4 ? 1 : 2, WHITE, l); }
    });
    S.path([[-22, 18, 4.6], [-12, 25.5, 4.6]], white[0], true, 6);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return ferrofluid_spikes_iso;
},
function(){
const armillary_sphere_iso = (() => {
  // 天球儀アーミラリ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  K = 0.85;
  const gold = ramp("#e8ac30", 0.55), goldL = ramp("#ffd860", 0.45), goldD = ramp("#b87c1c"), wood = ramp("#ac6434", 0.55), woodD = ramp("#7c4024");
  const sea = ramp("#2c6cd0", 0.5), land = ramp("#48a860", 0.45), shineC = C("#fff6b8"), white = C("#ffffff");
  function build(f, S) {
    const T = f * Math.PI / 24, cz = 33;
    // 木の台座
    S.cyl(0, 0, -5, -1, 17, 17, woodD);
    S.cyl(0, 0, -1, 2, 14, 12, wood);
    S.cyl(0, 0, 2, 9, 3.4, 2.6, goldD);
    S.ell(0, 0, 6, 4.6, 4.6, 2.6, gold);
    const ring = (R, M, mat, r) => {
      const n = Math.ceil(R * TAU / 1.1);
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU, x = Math.cos(a) * R, y = Math.sin(a) * R;
        S.ell(M[0] * x + M[1] * y, M[3] * x + M[4] * y, cz + M[6] * x + M[7] * y, r, r, r, k % Math.round(n / 12) === 0 ? goldL : mat);
      }
    };
    // 固定の子午環と、向きの違う3つの回る輪
    ring(26, mul(Rz(-Math.PI / 4), Rx(Math.PI / 2)), goldD, 1.6);
    ring(22.5, mul(Rz(0.5), Rx(0.35)), gold, 1.3);
    ring(18.5, mul(Rz(T / 2 + 0.5), Rx(1.15)), goldL, 1.2);
    ring(14.5, mul(Rz(T / 2 + 2.1), Ry(1.05)), gold, 1.2);
    S.chain([[0, 0, 7], [0, 0, cz + 27]], 0.9, 0.9, goldD, null, 1);
    S.ell(0, 0, cz + 28.5, 2.4, 2.4, 2.4, goldL);
    // 青い球（大陸が回る）
    S.ell(0, 0, cz, 9.5, 9.5, 9.5, sea, (x, y, z) => {
      const v = (z - cz) / 9.5, a = Math.atan2(y, x) - T;
      return Math.sin(a * 2 + v * 3) + Math.sin(a * 3 - v * 5) > 0.7 ? land : sea;
    });
    const g = S.proj(-2, 4, cz + 7);
    S.px(g[0] - 2, g[1], white); S.px(g[0] - 1, g[1] - 1, white);
    const k = f % 16;
    if (k < 8) { const q = [[-26, -45], [22, -15], [16, -49]][Math.floor(f / 16)]; S.spark(OX + q[0], OY + q[1], k < 2 || k > 5 ? 1 : 2, white, shineC); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return armillary_sphere_iso;
},
function(){
const crystal_growing_iso = (() => {
  // 結晶育成ビーカー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  K = 0.79;
  const glassB = ramp("#c8e8fa", 0.25), liqB = ramp("#8cd0f0", 0.3), liqF = ramp("#b4e4f8", 0.3), wood = ramp("#c88844"), thread = C("#f4ecdc");
  const gem = ramp("#3884f4", 0.55), gemOn = ramp("#68c0ff", 0.4), salt = ramp("#f4ecdc", 0.3);
  const edge = C("#5c84b0"), edgeL = C("#98c0e0"), surf = C("#64b0e0"), white = C("#ffffff"), bub = C("#eaffff"), y = C("#b8f0ff");
  function build(f, S) {
    const R = 23, H = 50, W = 38;
    const circle = (z, a0, a1) => {
      const pts = [];
      for (let k = 0; k <= 32; k++) { const a = a0 + (a1 - a0) * k / 32; pts.push([Math.cos(a) * R, Math.sin(a) * R, z]); }
      return pts;
    };
    // ガラスの底と奥の壁（液の高さで色を分ける）
    S.cyl(0, 0, -3, 0, R, R, glassB, (x, yy, z, nx, ny, nz) => (nz > 0.5 ? liqB : glassB));
    for (let k = 0; k < 16; k++) {
      const a = Math.PI * 0.75 + (k + 0.5) / 16 * Math.PI, half = R * Math.PI / 32 + 0.4;
      S.at(Rz(a), [Math.cos(a) * R, Math.sin(a) * R, 0]);
      S.box(0, 0, H / 2, 0.6, half, H / 2, glassB, (x, yy, z) => (z < W ? (z < 14 ? liqB : liqF) : glassB));
      S.xf(null);
    }
    // 棒と糸
    S.box(0, 0, H + 3, 29, 2.2, 1.8, wood);
    S.ell(0, 0, H + 3, 3.4, 3.4, 3.2, salt);
    S.line([0, 0, H], [0, 0, 32], thread, false, 2);
    // 結晶のかたまり
    const lit = Math.floor(f / 8) % 6;
    [[0, 0, 22, 9, 14, 0], [-10, 3, 17, 5.5, 9, 0.7], [10, -3, 17, 5.5, 9, -0.7], [-5, 8, 10, 5, 8, 0.45], [8, 6, 10, 5, 8, -0.4], [0, 2, 8, 5.5, 8, 0.1]].forEach(([x, yy, z, a, b, tl], i) => {
      S.at(mul(Ry(tl), Rz(0.35 + i)), [x, yy, z]);
      S.oct(0, 0, 0, a, b, i === lit ? gemOn : gem);
      S.xf(null);
      if (i === lit) { const s = S.proj(x, yy + 3, z + b * 0.5), k = f % 8; S.spark(s[0], s[1], k < 2 || k > 5 ? 1 : 3, white, y); }
    });
    // 気泡
    [[-15, 4, 0], [14, -2, 16], [-6, 14, 30], [12, 10, 40]].forEach(([x, yy, o], i) => {
      const p = ((f + o) % 48) / 48, s = S.proj(x + Math.sin(p * 12), yy, 3 + p * (W - 6));
      const r = i % 2 ? 1 : 2;
      for (let q = 0; q < 8; q++) S.px(s[0] + Math.round(Math.cos(q * Math.PI / 4) * r), s[1] + Math.round(Math.sin(q * Math.PI / 4) * r), edge);
      S.px(s[0], s[1] - (r - 1), bub);
    });
    // 液面と口の縁、手前の輪郭
    S.path(circle(W, 0, TAU), surf, true, 6);
    S.path(circle(H, 0, TAU), edge, true, 8);
    S.path(circle(H - 1, -Math.PI / 4, Math.PI * 3 / 4), edgeL, true, 8);
    S.path(circle(0, -Math.PI / 4, Math.PI * 3 / 4), edge, true, 8);
    for (const a of [-Math.PI / 4, Math.PI * 3 / 4]) S.line([Math.cos(a) * R, Math.sin(a) * R, 0], [Math.cos(a) * R, Math.sin(a) * R, H], edge, true, 8);
    const g = a => [Math.cos(a) * R, Math.sin(a) * R];
    S.line([...g(1.95), 8], [...g(1.95), 34], white, true, 8);
    S.line([...g(1.8), 24], [...g(1.8), 34], white, true, 8);
    for (let z = 10; z <= 34; z += 6) S.line([...g(0.05), z], [...g(0.28), z], edge, true, 8);
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return crystal_growing_iso;
},
function(){
const cheongsam_dress_iso = (() => {
  // チャイナドレス　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 68;
  K = 0.91;
  const silk = ramp("#d01e30", 0.55), silkL = ramp("#ee3c3c", 0.4), silkD = ramp("#a4122c"), inner = ramp("#700c28", 0.4);
  const gold = ramp("#ffd444", 0.4), goldD = ramp("#e0a41c"), goldDD = ramp("#96600c"), glow = flat("#fff6b0"), white = flat("#ffffff");
  const knots = [[1, 54], [5, 47], [8.4, 42]], peonies = [[-3, 11, 5.6], [-4, 46, 4], [-1, 27, 3]], vines = [[-1, 17, 1.5, 24], [1, 30, -2, 41], [-4, 17, -6, 23]];
  function build(f, S) {
    const T = f * Math.PI / 24, B = 0.75, sn = Math.sin(B), cs = Math.cos(B);
    const sway = z => (z < 26 ? Math.sin(T - (26 - z) * 0.07) * 2.6 * (26 - z) / 26 : 0);
    const sweep = mod(f, 24) * 5 - 10;
    // 正面の座標（横u・高さz）で模様を描く
    const paint = (x, y, z) => {
      const o = sway(z), c = face(x - o * cs, y + o * sn, 0, 0, B), u = c[0], w = c[1];
      let m = silk;
      if (z < 30) { const fold = Math.sin(u * 0.75 + 1); m = fold > 0.75 ? silkL : fold < -0.8 ? silkD : silk; }
      if (z < 2.4) m = gold; else if (z > 3.6 && z < 4.6) m = goldD;
      if (w > 0) {
        const slit = u - 6.5, sz = 22 - z;
        if (sz > 0 && slit > -sz * 0.02 && slit < sz * 0.22) m = inner;
        if (sz > 0 && (Math.abs(slit - sz * 0.22 - 0.5) < 0.8 || Math.abs(slit + sz * 0.02 + 0.5) < 0.7)) m = gold;
        // 斜めの合わせと飾り紐
        if (z > 38 && u >= -0.5 && u < 10 && Math.abs(z - (56 - u * 1.45 - Math.sin(u / 10 * Math.PI) * 2)) < 0.9) m = gold;
        for (const [bu, bz] of knots) if (Math.abs(z - bz - (u - bu)) < 0.8 && Math.abs(u - bu) < 2.6) m = Math.abs(u - bu) < 0.8 ? goldDD : glow;
        // 牡丹の刺繍
        for (const [pu, pz, r] of peonies) {
          const du = u - pu, dz = z - pz, d = Math.hypot(du, dz), a = Math.atan2(dz, du);
          if (d < r * (0.82 + 0.22 * Math.abs(Math.sin(a * 3)))) m = d < r * 0.22 ? glow : d < r * 0.5 ? goldDD : mod(a * 3, TAU) < 1.4 ? goldD : gold;
          else if (Math.hypot((du + r * 0.9) / 2.6, (dz - r * 0.9) / 1.2) < 1 || Math.hypot((du - r * 0.9) / 1.2, (dz + r * 0.95) / 2.6) < 1) m = goldD;
        }
        for (const [a0, b0, a1, b1] of vines) if (dseg(u, z, a0, b0, a1, b1) < 0.6) m = goldD;
      }
      if (Math.abs(u + z - sweep - 14) < 1.8) {
        if (m === gold || m === goldD) m = white;
        else if (m === silk || m === silkD) m = silkL;
      }
      return m;
    };
    const prof = [[0, 12.4, 9], [10, 12.8, 9.3], [20, 13.6, 9.8], [27, 13, 9.4], [36, 9, 7], [41, 9.2, 7.2], [50, 12.4, 9], [55, 12, 8.6], [59, 8, 6.4], [61, 4.6, 4.4]];
    for (let i = prof.length - 2; i >= 0; i--) { // 手前に来る上側から描く
      const [z0, a0, b0] = prof[i], [z1, a1, b1] = prof[i + 1];
      const steps = z0 < 26 ? Math.ceil((z1 - z0) / 9) : 1;
      for (let j = 0; j < steps; j++) {
        const k0 = j / steps, k1 = (j + 1) / steps, za = z0 + (z1 - z0) * k0, zb = z0 + (z1 - z0) * k1;
        const oa = sway(za), ob = sway(zb);
        S.frus(oa * cs, -oa * sn, za, a0 + (a1 - a0) * k0, b0 + (b1 - b0) * k0, ob * cs, -ob * sn, zb, a0 + (a1 - a0) * k1, b0 + (b1 - b0) * k1, silk, paint);
      }
    }
    // 袖
    for (const sg of [-1, 1]) S.chain([[sg * 9 * cs, -sg * 9 * sn, 55], [sg * 14.5 * cs, -sg * 14.5 * sn, 50]], 4.6, 3.6, silk, (x, y, z) => (z < 49.4 ? gold : sg < 0 ? silk : silkD), 0.9);
    // 立ち襟
    S.cyl(0, 0, 60, 66, 5, 4.6, silk, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) < 3.4 ? inner : gold;
      const u = face(x, y, 0, 0, B)[0];
      return z > 64.6 || z < 61.2 ? gold : Math.abs(u) < 0.7 ? inner : silk;
    });
    const k = f % 24;
    if (k >= 6 && k < 14) { const s = S.proj(sway(11) * cs - 2, 9, 12); S.spark(s[0], s[1], k < 8 || k > 11 ? 1 : 3, WHITE, glow[0]); }
  }

  return function(frame = 0) {
    const f = mod(Math.floor(frame), N);
    if (cache[f]) px.set(cache[f]);
    else { render(f); cache[f] = px.slice(); }
    ctx.putImageData(img, 0, 0);
    return canvas;
  };
})();
return cheongsam_dress_iso;
}
]);
