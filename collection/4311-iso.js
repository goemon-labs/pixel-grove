window.pixelBatch("4311-iso",[
function(){
const musk_ox_iso = (() => {
  // ジャコウウシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36, OY = 55, K = 0.8;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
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
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = (j) => col[j] && oid[j] !== oid[i] && dep[j] > d + 6;
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const fur = ramp("#6a4030", 0.54), furD = ramp("#482a2a", 0.5), furHi = ramp("#94603c", 0.5), saddle = ramp("#c8a070", 0.45), muzzle = ramp("#a89cac", 0.45), muzzleD = ramp("#6a5e74");
  const horn = ramp("#ecd8b4", 0.45), hornD = ramp("#8a6c5c"), hoof = ramp("#50485c"), leg = ramp("#dcc8b4", 0.45);
  function build(t, S) {
    const wind = k => Math.sin(t * Math.PI / 8 + k) * 2;
    const hair = (x, y, z) => {
      const h = hash(Math.floor((x + y) * 0.55), Math.floor((x - y) * 0.55), Math.floor(z / 6));
      return h > 0.78 ? furHi : h < 0.3 ? furD : fur;
    };
    for (const [x, y] of [[8, -9], [-17, -9], [9, 9], [-17, 9]]) {
      S.cyl(x, y, 3, 17, 3.6, 4.4, leg);
      S.cyl(x, y, 0, 4, 4.6, 3.8, hoof);
    }
    S.ell(-6, 0, 27, 23, 16, 16, fur, hair);
    S.ell(5, 0, 33, 14, 15, 15, fur, hair);
    S.ell(-4, 0, 36, 14, 11, 9, saddle, (x, y, z) => (z > 40 + Math.sin(x * 1.3) * 1.2 ? (speck(x, y, z, 2) > 0.7 ? furHi : saddle) : hair(x, y, z)));
    // 垂れる長い毛
    for (let k = 0; k < 26; k++) {
      const a = k * Math.PI * 2 / 26, x = -5 + Math.cos(a) * 21, y = Math.sin(a) * 15;
      const w = wind(k * 0.7), z = 9 + (k * 7) % 5;
      S.tube([x, y, 27], [x + Math.cos(a) * 1.5 - Math.abs(w) * 0.6, y + Math.sin(a) * 1.5 + w * 0.4, z], 3.2, 0.7, k % 3 ? fur : furD, k % 3 === 1 ? (lx, ly, lz) => (lz > 8 && speck(lx, ly, lz, 1.6) > 0.55 ? furHi : fur) : null);
    }
    S.tube([-28, 0, 30], [-32 - Math.abs(wind(2)) * 0.5, wind(2), 18], 3, 0.8, furD);
    // 頭
    const nod = Math.sin(t * Math.PI / 24) * 1.2;
    S.push(Rz(0.34), [17, 0, 0], [0, 0, nod]);
    S.ell(18, 0, 30, 11, 11, 12, fur, hair);
    for (let k = 0; k < 7; k++) {
      const y = -9 + k * 3;
      S.tube([22, y, 24], [22 + Math.abs(wind(k)) * 0.4, y + wind(k) * 0.4, 10 + (k % 3) * 2 + Math.abs(y) * 0.3], 2.4, 0.5, furD);
    }
    S.ell(27, 0, 26, 7, 7.4, 6.4, muzzle);
    S.ell(31, 0, 23.6, 4.6, 6, 3.6, muzzle, (x, y, z) => (Math.abs(Math.abs(y) - 2.8) < 1.2 && z > 23 && x > 33 ? furD : muzzle));
    S.tube([31, -4, 21.4], [31, 4, 21.4], 0.8, 0.8, muzzleD);
    // 曲がった角
    for (const s of [-1, 1]) {
      S.chain([[20, s * 3, 40], [20, s * 10, 37]], 3.8, 3.3, horn);
      S.chain([[20, s * 10, 37], [21, s * 14, 29]], 3.3, 2.4, horn);
      S.chain([[21, s * 14, 29], [23, s * 17.5, 29]], 2.4, 1.8, horn);
      S.chain([[23, s * 17.5, 29], [25, s * 18.5, 35]], 1.8, 0.8, hornD);
    }
    S.ell(20, 0, 41, 4.4, 5, 3, horn, (x, y) => (Math.abs(y) < 0.7 ? hornD : horn));
    for (const s of [-1, 1]) {
      const p = [28.4, s * 5.6, 33];
      S.ell(p[0] - 0.8, p[1], p[2], 1.8, 2.2, 2.2, furD);
      S.dot(p, 0, 0, INK); S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, -1, -1, WHITE);
    }
    const u = t % 24;
    if (u < 16) {
      S.puff([36 + u * 0.4, -3 + u * 0.1, 21 - u * 0.5], 1.6 + u * 0.14);
      if (u > 5) S.puff([36 + (u - 6) * 0.5, 2, 24], 1.4);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return musk_ox_iso;
},
function(){
const japanese_pika_iso = (() => {
  // エゾナキウサギ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 60, K = 0.758;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const rock = ramp("#8c88a4", 0.52), rockD = ramp("#6a6482"), moss = ramp("#5ca83c"), fur = ramp("#b87844"), furHi = ramp("#d89c60", 0.45), furD = ramp("#8a5430"), deep = ramp("#6e3e28");
  const belly = ramp("#f4e4cc", 0.36), ear = ramp("#e89488", 0.45), mouth = flat("#8c1830"), tongue = flat("#ff7a90"), note = flat("#3468c8");
  function build(t, S) {
    S.vpr(0, 9, [[-24, -10], [-12, -21], [12, -20], [24, -6], [20, 15], [2, 23], [-18, 16]], rock, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (speck(x, y, 0, 3) > 0.84 ? rockD : rock) : Math.abs(x + y * 0.5 - z * 0.7 - 4) < 0.8 ? rockD : rock));
    S.vpr(8, 14, [[-17, -13], [6, -16], [17, -3], [13, 13], [-9, 14], [-19, 2]], rock, (x, y, z, nx, ny, nz) => (nz > 0.5 && speck(x, y, 0, 2.4) > 0.86 ? rockD : rock));
    for (const [x, y, z] of [[-16, 12, 10], [-12, 15, 9], [18, 7, 10], [19, 2, 9], [-19, -6, 10]]) S.ell(x, y, z, 4, 4, 2.4, moss);
    const u = t % 24;
    const hop = u < 12 ? 6 * Math.sin(u / 12 * Math.PI) : 0;
    const call = u >= 2 && u < 11;
    const coat = (x, y, z) => { const h = speck(x, y, z, 2.2); return h > 0.83 ? furHi : h < 0.15 ? furD : fur; };
    const back = (x, y, z) => { const h = speck(x, y, z, 2.2); return h > 0.83 ? fur : h < 0.15 ? deep : furD; };
    S.push(Rz(0.16), [0, 0, 0], [0, 0, hop]);
    S.part(() => S.ell(-9, 0, 24, 15, 12, 11, furD, back));
    for (const s of [-1, 1]) {
      S.ell(-8, s * 9.5, 19, 8, 4.4, 6, furD, back);
      S.ell(-3, s * 9, 15.4, 5.4, 3, 2, belly);
      S.ell(10, s * 5, 15.4, 3.8, 3, 2, belly);
    }
    S.ell(1, 0, 21, 9, 9, 8, belly);
    const hc = [10, 0, 35], hr = [10.5, 11.5, 10.5];
    S.part(() => {
    for (const s of [-1, 1]) {
      S.push(Rz(s * 0.3), [4, s * 9, 47]);
      S.ell(4, s * 9, 47.5, 2.4, 5.6, 5.6, fur);
      S.ell(5.6, s * 9, 47.5, 1.6, 3.5, 3.5, ear);
      S.pop();
    }
    S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], fur, coat);
    S.ell(17.4, 0, 31, 3.8, 6, 4, belly);
    });
    for (const s of [-1, 1]) {
      const p = on(hc, hr, s * 0.5, 0.1);
      if (call) eye(p, true);
      else { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) S.dot(p, a, b, INK); S.dot(p, -1, -1, WHITE); }
      S.dot(on(hc, hr, s * 0.98, -0.18), 0, 0, ear[3]); S.dot(on(hc, hr, s * 0.98, -0.18), -s, 0, ear[3]);
    }
    const nose = [21.6, 0, 32.6];
    S.dot(nose, 0, 0, INK); S.dot(nose, -1, 0, INK); S.dot(nose, 1, 0, INK);
    if (call) {
      S.ell(20.4, 0, 28.4, 2.2, 3, 3.2, mouth);
      S.ell(21.6, 0, 27, 1.5, 2, 1.4, tongue);
    } else {
      S.dot([21.4, 0, 30.6], 0, 0, INK); S.dot([21, -1.6, 29.8], 0, 0, INK); S.dot([21, 1.6, 29.8], 0, 0, INK);
    }
    for (const s of [-1, 1]) {
      S.line([19, s * 5, 30], [20, s * 14, 32], C("#f3e6d2"));
      S.line([19, s * 5, 29], [20, s * 14, 27], C("#f3e6d2"));
    }
    S.pop();
    if (call) {
      const r = u % 4 < 2 ? 0 : 2;
      S.line([20 + r, -5, 40], [24 + r, -9, 45], note[0], true);
      S.line([22 + r, -5, 34], [28 + r, -9, 35], note[0], true);
      S.line([14 + r, -8, 45], [16 + r, -12, 52], note[0], true);
      const n = [6, -22, 48 + (u - 2) * 0.6];
      for (let a = 0; a < 2; a++) for (let b = -1; b <= 1; b++) S.dot(n, b, a, note[0], true);
      for (let k = 1; k <= 7; k++) S.dot(n, 2, -k, note[0], true);
      S.dot(n, 3, -7, note[0], true); S.dot(n, 4, -6, note[0], true); S.dot(n, 5, -5, note[0], true);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return japanese_pika_iso;
},
function(){
const horned_frog_iso = (() => {
  // ベルツノガエル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 59, K = 0.72;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const skin = ramp("#4cae3c"), skinHi = ramp("#8cd450", 0.45), brown = ramp("#8a5430"), brownD = ramp("#5e3422"), cream = ramp("#f4e8c8", 0.36);
  const gold = ramp("#ffcb3d", 0.4), horn = ramp("#b86e38"), mouth = ramp("#a31638"), tongue = ramp("#ff7a9c", 0.4), lip = ramp("#d8ec80", 0.4);
  function build(t, S) {
    const u = t % 48;
    const open = u >= 20 && u < 36 ? Math.sin((u - 20) / 16 * Math.PI) : 0;
    const puff = u < 20 ? Math.abs(Math.sin(t * Math.PI / 6)) * 2 : 0;
    const coat = (x, y, z) => {
      const d = (a, b, c, rx, ry) => Math.hypot((x - a) / rx, (y - b) / ry, (z - c) / 9);
      const m = Math.min(d(-3, 0, 31, 13, 4.5), d(-9, 14, 24, 8, 8), d(-9, -14, 24, 8, 8), d(8, 9, 28, 5, 4), d(8, -9, 28, 5, 4), d(-18, 0, 22, 6, 8));
      if (m < 0.8) return speck(x, y, z, 2.4) > 0.8 ? brownD : brown;
      if (m < 1.1) return skinHi;
      return speck(x, y, z, 2.6) > 0.9 ? brown : skin;
    };
    S.push(Rz(0.52), [0, 0, 0]);
    // 後ろ足
    for (const s of [-1, 1]) {
      S.part(() => {
        S.ell(-9, s * 20, 10, 11, 7, 8, skin, coat);
        S.ell(1, s * 21, 2.6, 8, 4.6, 2.6, skinHi);
        for (const k of [-3, 0, 3]) S.ell(8, s * 21 + k, 1.8, 2.6, 1.6, 1.4, skinHi);
      });
    }
    // 下あご
    S.part(() => {
      S.ell(0, 0, 17, 21, 22, 14, skin, (x, y, z, nx, ny, nz, isCut) => {
        if (isCut) return x * x / 400 + y * y / 440 > 0.86 ? lip : mouth;
        if (z < 15 && x > 2) return speck(x, y, z, 2.4) > 0.86 ? gold : cream;
        return coat(x, y, z);
      }, [0, 0, 1, 18]);
      if (puff > 0 || !open) S.ell(10, 0, 9 + puff * 0.3, 11 + puff, 14 + puff, 7 + puff * 0.8, cream);
      if (open > 0.1) S.ell(6, 0, 18.4, 10, 8, 2.2, tongue);
    });
    // 上あごと目
    S.push(Ry(-open * 0.75), [-17, 0, 18]);
    S.part(() => {
      S.ell(0, 0, 18, 21, 22, 15, skin, (x, y, z, nx, ny, nz, isCut) => {
        if (isCut) return mouth;
        return z < 20 ? lip : coat(x, y, z);
      }, [0, 0, -1, -18]);
      for (const s of [-1, 1]) {
        S.ell(8, s * 11, 31, 7.6, 7.6, 7.4, skin, coat);
        S.tube([6, s * 14, 35], [4, s * 20, 46], 4, 0.4, horn);
        const e = [13.6, s * 12.4, 33];
        S.ell(e[0] - 1, e[1], e[2], 3.8, 4.6, 4.6, gold);
        eye([e[0] + 3, e[1], e[2]], false);
      }
      for (const s of [-1, 1]) S.dot([20.5, s * 3, 25], 0, 0, brownD[0]);
    });
    if (open > 0.1) for (let k = -3; k <= 3; k += 2) S.tube([19 - k * k * 0.3, k * 4.4, 18.5], [19 - k * k * 0.3, k * 4.4, 15.5], 1.1, 0.2, cream);
    S.pop();
    // 前足
    for (const s of [-1, 1]) {
      S.part(() => {
        S.tube([15, s * 13, 13], [20, s * 16, 3], 4.4, 3.4, skin);
        for (const k of [-3, 0, 3]) S.ell(23, s * 16 + k, 1.8, 2.8, 1.7, 1.6, skinHi);
      });
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return horned_frog_iso;
},
function(){
const blue_footed_booby_iso = (() => {
  // アオアシカツオドリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 61, K = 0.849;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const white = ramp("#f2eef8", 0.4), shadow = ramp("#d8d0e4", 0.4), brown = ramp("#7c5240"), brownD = ramp("#50342e"), brownHi = ramp("#b08464", 0.45);
  const blue = ramp("#22b8e8", 0.48), blueHi = ramp("#86e8f8", 0.3), blueD = ramp("#14788a"), bill = ramp("#8a88a8", 0.45), yellow = flat("#ffd83c");
  function build(t, S) {
    const w = Math.sin(t * Math.PI / 8);
    const lL = Math.max(0, w) * 11, lR = Math.max(0, -w) * 11;
    const flap = Math.abs(w) * 4, sway = w * 1.6;
    S.push(Rz(-0.02), [0, 0, 0]);
    const leg = (s, lift) => {
      S.part(() => {
        const knee = [1 + lift * 0.5, s * 7, 10 + lift * 0.6];
        S.tube([-2, s * 6, 20], knee, 2.3, 2.1, blueD);
        S.tube(knee, [2 + lift * 0.45, s * 8, 2 + lift], 2.1, 2.1, blueD);
        S.push(Ry(-lift * 0.035), [2 + lift * 0.45, s * 8, 1 + lift]);
        const x = lift * 0.45, y = s * 8, z = lift;
        S.vpr(z, z + 2.2, [[x, y - 2.6], [x + 14, y - 7.5], [x + 11, y - 3], [x + 16, y], [x + 11, y + 3], [x + 14, y + 7.5], [x, y + 2.6]].filter((q, i) => i === 0 || i === 1 || i === 3 || i === 5 || i === 6), blue, (lx, ly, lz, nx, ny, nz) => {
          if (nz > 0.5 && (Math.abs(ly - y) < 0.8 || Math.abs(Math.abs(ly - y) - (lx - x) * 0.34) < 0.8)) return blueHi;
          return blue;
        });
        S.pop();
      });
    };
    leg(-1, lR); leg(1, lL);
    S.push(Rx(sway * 0.05), [0, 0, 18]);
    // 尾
    S.part(() => {
      S.tube([-10, 0, 27], [-33, 0, 19], 6, 1.2, brown);
      S.tube([-12, 0, 25], [-29, 0, 14], 3.5, 0.6, brownD);
    });
    // 体
    S.part(() => {
      S.ell(-2, 0, 29, 14, 11.5, 13, white);
      S.tube([2, 0, 32], [7, 0, 46], 8.5, 6.6, white);
    });
    // 翼
    for (const s of [-1, 1]) {
      S.part(() => {
        const q = s * (11 + flap * 0.7);
        S.ell(-4, q, 31 + flap * 0.4, 11, 3.6, 9, brown, (x, y, z) => ((x * 0.6 + z + 80) % 5 < 1.2 && z < 34 ? brownHi : z < 27 ? brownD : brown));
        S.tube([-9, q, 27 + flap * 0.5], [-23, s * (8 + flap), 18 + flap * 1.4], 3.6, 0.5, brownD);
      });
    }
    // 頭
    S.part(() => {
      const hc = [9, 0, 49], hr = [9, 8.6, 8.4];
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], white, (x, y, z) => {
        const a = Math.atan2(y, z - 40);
        return z > 46 && Math.sin(a * 16 + x * 0.3) > 0.55 && x < 14 ? (z > 53 ? brownHi : brown) : white;
      });
      for (const s of [-1, 1]) {
        const p = on(hc, hr, s * 0.72, 0.14);
        S.ell(p[0] - 1.2, p[1] - s * 0.8, p[2], 2.6, 2.6, 2.8, yellow);
        S.dot(p, 0, 0, INK); S.dot(p, -1, 0, INK); S.dot(p, 0, 1, INK); S.dot(p, -1, -1, WHITE);
      }
      S.tube([15.5, 0, 49], [32, 0, 43], 3.8, 0.5, bill, (x, y, z) => (z < 4 ? bill : speck(x, y, z, 9) > 2 ? shadow : bill));
      S.tube([15, 0, 46], [28, 0, 42], 1.8, 0.4, shadow);
    });
    S.pop();
    S.pop();
    if (t % 16 < 8) S.spark([-16, 16, 52], 2, C("#52a0ea"), C("#a4daff"));
    else S.spark([8, -22, 54], 2, C("#52a0ea"), C("#a4daff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blue_footed_booby_iso;
},
function(){
const oriental_stork_iso = (() => {
  // コウノトリ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 65, K = 0.609;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const white = ramp("#f4f0fa", 0.42), black = ramp("#38323f", 0.5), blackHi = ramp("#66607c", 0.45), red = ramp("#e03438"), redHi = ramp("#ff6a58", 0.4);
  const twig = ramp("#8a5430"), twigHi = ramp("#c88c4c"), twigD = ramp("#5e3422"), bill = ramp("#3c3448", 0.45);
  function build(t, S) {
    const u = t % 48, ease = v => v * v * (3 - 2 * v);
    const bend = u < 10 ? 0 : u < 20 ? ease((u - 10) / 10) : u < 36 ? 1 : u < 46 ? 1 - ease((u - 36) / 10) : 0;
    const clack = (u >= 20 && u < 36 && u % 4 < 2) || (u < 8 && u % 4 < 2);
    // 巣
    S.cyl(0, 0, 0, 5, 17, 22, twigD);
    for (let k = 0; k < 46; k++) {
      const a = k * 2.399, r = 13 + (k * 7) % 11, z = 2 + (k * 5) % 8;
      const b = a + 1.57 + ((k % 5) - 2) * 0.2, l = 6 + (k % 4) * 1.6;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      S.tube([x - Math.cos(b) * l, y - Math.sin(b) * l, z], [x + Math.cos(b) * l, y + Math.sin(b) * l, z + (k % 3) - 1], 1.3, 0.9, [twig, twigHi, twigD, twigHi, twig][k % 5]);
    }
    S.push(Rz(-0.1), [0, 0, 0]);
    // 脚
    S.part(() => {
      for (const s of [-1, 1]) {
        S.tube([-1 + s * 2, s * 4.5, 36], [-5 + s * 2, s * 5, 22], 1.5, 1.4, red);
        S.ell(-5 + s * 2, s * 5, 22, 2, 2, 2, red);
        S.tube([-5 + s * 2, s * 5, 22], [-2 + s * 2, s * 5, 6], 1.4, 1.4, red);
        for (const k of [-1, 0, 1]) S.tube([-2 + s * 2, s * 5, 6.4], [4 + s * 2, s * 5 + k * 3.4, 6], 1.1, 0.8, red);
      }
    });
    // 体と風切り羽
    S.move(0, 0, 11);
    S.part(() => {
      S.ell(-3, 0, 32, 15, 10, 10, white);
      for (const s of [-1, 1]) S.ell(-6, s * 8.4, 33, 11, 2.6, 6.4, white, (x, y, z) => (x < -9 - (z - 33) * 0.6 ? black : white));
    });
    S.part(() => {
      for (const [y, z, l] of [[-5, 31, 25], [0, 34, 28], [5, 31, 25], [8, 28, 21], [-8, 28, 21]]) {
        S.tube([-11, y * 0.9, z], [-l - 1, y * 0.7, z - 8], 3.4, 0.6, black, (x, q, lz) => (speck(x, q, lz, 3) > 0.8 ? blackHi : black));
      }
    });
    // 首と頭
    const mixv = (a, b) => a.map((v, i) => v + (b[i] - v) * bend);
    const mid = mixv([15, 0, 45], [2, 0, 55]), head = mixv([14, 0, 58], [-9, 0, 54]);
    const ang = 0.55 + (-3.6 - 0.55 + Math.PI * 2 - (0.55 + Math.PI * 2 - 3.6 - 0.55)) * 0;
    const a = -0.28 + bend * 1.55;
    const bx = Math.cos(a), bz = Math.sin(a);
    S.part(() => {
      S.chain([[6, 0, 34], mid], 5.6, 3.4, white, null, 1.4);
      S.chain([mid, head], 3.4, 3.4, white, null, 1.4);
    });
    S.part(() => {
      S.ell(head[0], head[1], head[2], 5.4, 5, 5, white);
      const root = [head[0] + bx * 3, 0, head[2] + bz * 3];
      const gape = clack ? 0.2 : 0.03;
      const beak = (turn, l, r) => S.tube(root, [root[0] + Math.cos(a + turn) * l, 0, root[2] + Math.sin(a + turn) * l], r, 0.55, bill);
      beak(gape, 18, 2.3);
      beak(-gape, 16, 1.6);
      for (const s of [-1, 1]) {
        const p = [head[0] + bx * 2.6, s * 4.2, head[2] + 1.4];
        S.ell(p[0], p[1] - s * 0.7, p[2], 2.2, 1.6, 2.2, redHi);
        S.dot(p, 0, 0, INK); S.dot(p, -1, -1, WHITE);
      }
    });
    if (clack) {
      const tip = [head[0] + bx * 21, 0, head[2] + bz * 21];
      for (const s of [-1, 1]) {
        for (const k of [-1.5, 2.5]) {
          S.line([tip[0] + bx * k - bz * s * 4, s * 1.5, tip[2] + bz * k + bx * s * 4], [tip[0] + bx * k * 1.8 - bz * s * 8, s * 3, tip[2] + bz * k * 1.8 + bx * s * 8], C("#ea7424"), true);
        }
      }
    }
    S.pop();
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return oriental_stork_iso;
},
function(){
const japanese_bell_cricket_iso = (() => {
  // スズムシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 59, K = 0.63;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const body = ramp("#6c4038", 0.5), bodyD = ramp("#4a2c30", 0.45), bodyHi = ramp("#a86c48", 0.45), wing = ramp("#c4884c", 0.45), wingHi = ramp("#f0c880", 0.4), vein = ramp("#7a4428");
  const white = flat("#fffaf0"), leg = ramp("#8a5638"), note = flat("#3468c8"), wave = flat("#52a0ea");
  function build(t, S) {
    const u = t % 24, chirp = u < 18;
    const q = chirp ? (t % 2 ? 1 : -1) : 0;
    const raise = chirp ? 1.12 : 0.55;
    S.push(Rz(0.08), [0, 0, 0]);
    const legs = s => {
      S.part(() => {
        S.tube([-4, s * 8, 11], [-17, s * 19, 24], 3.4, 2, leg);
        S.tube([-17, s * 19, 24], [-26, s * 22, 2], 1.5, 1.1, leg);
        S.tube([-26, s * 22, 2], [-32, s * 23, 1.4], 1, 0.8, leg);
      });
      S.part(() => { S.tube([6, s * 8, 10], [10, s * 17, 12], 1.6, 1.4, leg); S.tube([10, s * 17, 12], [13, s * 21, 1.4], 1.3, 0.9, leg); });
      S.part(() => { S.tube([13, s * 7, 10], [21, s * 13, 11], 1.5, 1.3, leg); S.tube([21, s * 13, 11], [27, s * 16, 1.4], 1.2, 0.9, leg); });
    };
    legs(-1); legs(1);
    // 腹・胸・頭
    S.part(() => S.ell(-6, 0, 11, 19, 10, 6.4, body, (x, y, z) => (((x + 60) % 6) < 1.1 ? bodyD : z > 15 ? bodyHi : body)));
    for (const s of [-1, 1]) S.tube([-22, s * 4, 11], [-35, s * 8, 14], 1.4, 0.6, bodyHi);
    S.part(() => S.ell(12, 0, 12, 8, 9, 6.6, bodyD, (x, y, z) => (Math.abs(x - 8) < 1 ? bodyHi : bodyD)));
    S.part(() => {
      S.ell(20, 0, 12, 7, 7.6, 6.4, body);
      for (const s of [-1, 1]) {
        const p = [23.4, s * 6, 15];
        S.ell(p[0] - 1.4, p[1] - s * 0.6, p[2], 3, 2.8, 2.8, bodyD);
        eye([p[0] + 1.4, p[1] + s * 0.4, p[2]], false);
        S.tube([25, s * 3, 9], [31, s * 5, 4], 1.1, 0.7, wingHi);
      }
    });
    // 立てた翅
    for (const s of [-1, 1]) {
      S.push(Rz(-s * 0.55), [8, s * 3, 16]);
      S.push(Ry(raise + q * 0.05 * s), [8, s * 3, 16]);
      S.part(() => {
        S.ell(-9, s * 4, 16.6 + (s > 0 ? 0.8 : 0), 17, 12.5, 1.5, wing, (x, y, z) => {
          const dx = x - 8, dy = y - s * 3, a = Math.atan2(dy, -dx), r = Math.hypot(dx, dy);
          if (Math.hypot((x + 14) / 6, (y - s * 4) / 5) < 1) return Math.hypot((x + 14) / 6, (y - s * 4) / 5) > 0.7 ? vein : wingHi;
          if (Math.hypot((x + 9) / 17, (y - s * 4) / 12.5) > 0.86) return vein;
          return Math.abs(Math.sin(a * 5.5)) < 0.17 * Math.min(2, 16 / (r + 1)) ? vein : wing;
        });
      });
      S.pop(); S.pop();
    }
    // 白い触角
    const sw = Math.sin(t * Math.PI / 12) * 2;
    for (const s of [-1, 1]) {
      const pts = [[24, s * 3, 17], [33, s * 6, 32], [36 + sw, s * 10, 45], [33 + sw * 1.6, s * 16, 53], [27 + sw * 2, s * 21, 55]];
      for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], white[0]);
      for (let i = 0; i < pts.length - 1; i++) S.line([pts[i][0], pts[i][1], pts[i][2] - 1.3], [pts[i + 1][0], pts[i + 1][1], pts[i + 1][2] - 1.3], C("#85809a"));
    }
    S.pop();
    // 音の線と音符
    if (chirp) {
      const r = Math.floor((t % 6) / 2);
      for (const [c, d] of [[[-30, 2, 40], -1], [[2, -28, 36], 1]]) {
        for (let k = 0; k <= r; k++) {
          const R = 4 + k * 3;
          for (let a = -0.75; a <= 0.75; a += 0.1) S.dot(c, Math.round(d * Math.cos(a) * R), Math.round(Math.sin(a) * R) - k, k === r ? wave[0] : note[0], true);
        }
      }
      const n = [-14, -20, 48 + (u % 12) * 0.5];
      for (let a = 0; a < 2; a++) for (let b = -1; b <= 1; b++) S.dot(n, b, a, note[0], true);
      for (let k = 1; k <= 6; k++) S.dot(n, 2, -k, note[0], true);
      S.dot(n, 3, -6, note[0], true); S.dot(n, 4, -5, note[0], true);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return japanese_bell_cricket_iso;
},
function(){
const weevil_iso = (() => {
  // ゾウムシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 32, OY = 62, K = 0.713;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const teal = ramp("#149aa0", 0.56), tealHi = ramp("#4ce0cc", 0.4), tealD = ramp("#0e5e78"), gleam = ramp("#d0fff4", 0.2);
  const nut = ramp("#d8903c"), nutHi = ramp("#ffc25a", 0.4), capC = ramp("#8a5430"), capD = ramp("#5e3422"), capHi = ramp("#c08450"), legC = ramp("#2a6c80"), legF = ramp("#1a4860");
  function build(t, S) {
    const nose = Math.sin(t * Math.PI / 8), step = Math.sin(t * Math.PI / 4) * 2.4, bob = Math.abs(Math.sin(t * Math.PI / 4)) * 1.2;
    S.push(Rz(0.1), [0, 0, 0]);
    // どんぐり
    S.part(() => {
      S.ell(5, 0, 11, 24, 13, 11, nut, (x, y, z) => (Math.abs(y - 3 - Math.sin(x * 0.1) * 2) < 1 && z > 14 ? nutHi : Math.sin(Math.atan2(y, z - 11) * 9) > 0.93 ? capC : nut));
      S.tube([28, 0, 11], [33, 0, 11], 2.4, 0.4, capC);
    });
    S.part(() => {
      S.ell(-17, 0, 11, 11, 15, 13, capC, (x, y, z) => {
        const a = Math.atan2(y, z - 11) * 6, b = x * 0.75;
        const p = ((a + b) % 2 + 2) % 2, q = ((a - b) % 2 + 2) % 2;
        return p < 0.45 || q < 0.45 ? capD : p > 1.2 && q > 1.2 ? capHi : capC;
      });
      S.chain([[-27, 0, 11], [-32, 0, 13], [-34, 0, 17]], 2.2, 1.6, capD);
    });
    const leg = (x, s, ph, col) => S.part(() => {
      const d = step * ph;
      const knee = [x + d * 0.7, s * 17, 30], foot = [x + d * 1.5, s * 16, 17 + Math.max(0, d) * 1.2];
      S.tube([x, s * 7, 29], knee, 2.3, 1.8, col);
      S.tube(knee, foot, 1.8, 1.2, col);
      S.tube(foot, [foot[0] + 4, foot[1], foot[2]], 1.2, 0.9, col);
    });
    leg(-12, -1, 1, legF); leg(-1, -1, -1, legF); leg(8, -1, 1, legF);
    // 腹と胸
    S.part(() => S.ell(-8, 0, 36 + bob, 16, 13.5, 13, teal, (x, y, z) => {
      if (Math.hypot(x + 9, y - 3, z - 49 - bob) < 3.6) return gleam;
      const a = Math.atan2(y, z - 36 - bob);
      if (Math.abs(((a * 3.2) % 1 + 1) % 1 - 0.5) < 0.12 || Math.abs(y) < 0.7) return tealD;
      return speck(x, y, z, 2.4) > 0.84 ? tealHi : teal;
    }));
    S.part(() => S.ell(9, 0, 33 + bob, 8, 9, 8.6, teal, (x, y, z) => (speck(x, y, z, 2.2) > 0.82 ? tealHi : teal)));
    // 頭と長い口先
    const tip = [44 + nose * 0.8, 0, 30 - nose * 7], mid = [32, 0, 40 - nose * 3];
    S.part(() => {
      S.ell(17, 0, 33 + bob, 7, 7, 6.6, teal);
      S.chain([[21, 0, 34 + bob], mid, tip], 3.2, 2, teal, null, 1.2);
      S.ell(tip[0], tip[1], tip[2], 2.4, 2.4, 2, legF);
      for (const s of [-1, 1]) {
        const p = [20, s * 5.6, 36 + bob];
        S.ell(p[0] - 0.6, p[1], p[2], 2.6, 2.6, 2.8, gleam);
        eye([p[0] + 2, p[1] + s * 0.6, p[2]], false);
      }
    });
    // 折れた触角
    for (const s of [-1, 1]) {
      S.part(() => {
        const base = [mid[0], s * 2.4, mid[2] + 1], k = [mid[0] + 1, s * 12, mid[2] + 9 + nose * 2], e = [mid[0] + 10, s * 15, mid[2] + 8 + nose * 3];
        S.tube(base, k, 1, 1, legF);
        S.tube(k, e, 1, 1, legF);
        S.ell(e[0], e[1], e[2], 2.6, 2.6, 2.6, tealD);
      });
    }
    leg(-12, 1, -1, legC); leg(-1, 1, 1, legC); leg(8, 1, -1, legC);
    S.pop();
    if (t % 16 < 6) S.spark([-18, -16, 52], 2, C("#6ce4d4"), C("#d0fff4"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return weevil_iso;
},
function(){
const sea_pen_iso = (() => {
  // ウミエラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 59, K = 0.819;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const stem = ramp("#f07424"), stemHi = ramp("#ffb040", 0.45), branch = ramp("#ff8c30", 0.45), branchD = ramp("#d85420"), tip = ramp("#ffd070", 0.35);
  const sand = ramp("#e4ac68", 0.45), sandD = ramp("#b87c48"), pebble = ramp("#85809a"), shell = ramp("#ff9cb8", 0.4);
  const polyp = C("#ffe870"), glow = C("#fff8c0");
  function build(t, S) {
    const sway = (z, lag) => Math.sin(t * Math.PI / 12 - lag) * 5 * z / 60;
    const bend = z => { const k = sway(z, -z / 27); return [k * 0.8, -k * 0.8, z]; };
    // 砂地
    S.cyl(0, 0, 0, 3, 24, 23, sand, (x, y, z, nx, ny, nz) => (speck(x, y, 0, 2.2) > 0.84 ? sandD : sand));
    S.ell(0, 0, 3, 13, 13, 4, sand, (x, y, z) => (speck(x, y, z, 2) > 0.85 ? sandD : sand));
    S.ell(-6, 15, 4, 4.4, 3.6, 3, pebble);
    S.ell(15, -4, 4, 3.6, 3.6, 2.4, shell, (x, y) => (Math.abs((x - y) % 2.4) < 0.8 ? branch : shell));
    // 羽状の枝
    const lens = [11, 15, 19, 22, 24, 24, 22, 18, 12];
    for (let k = 0; k < 9; k++) {
      const z = 51 - k * 4.4, len = lens[8 - k] * 0.82;
      const lit = (Math.floor(t / 3) + k) % 8;
      for (const d of [-1, 1]) {
        const o = bend(z - 2);
        const wave = Math.sin(t * Math.PI / 8 + k * 0.6 + (d > 0 ? 1.2 : 0)) * 1.8;
        const mid = [o[0] + d * len * 0.45 + len * 0.1, o[1] - d * len * 0.45 + len * 0.1, z + len * 0.12 + wave * 0.5];
        const end = [o[0] + d * len * 0.74 + len * 0.1, o[1] - d * len * 0.74 + len * 0.1, z + len * 0.46 + wave];
        S.part(() => {
          S.chain([o, mid], 2.3, 2.1, branch, null, 1.5);
          S.chain([mid, end], 2.1, 0.9, lit < 2 ? tip : branch, null, 1.4);
        });
        for (const u of [0.45, 1]) {
          S.dot([o[0] + (mid[0] - o[0]) * u, o[1] + (mid[1] - o[1]) * u, o[2] + (mid[2] - o[2]) * u + 2.4], 0, 0, lit < 2 ? glow : polyp);
        }
        if (lit === 0) S.spark([end[0], end[1], end[2] + 2], 1, polyp, glow);
      }
    }
    // 軸
    S.part(() => {
      const pts = [];
      for (let z = 4; z <= 56; z += 6.5) pts.push(bend(z));
      S.chain(pts, 3.8, 1.8, stem, (x, y, z) => (speck(x, y, z, 2.6) > 0.82 ? stemHi : z < 9 ? branchD : stem), 1.2);
      const top = bend(57);
      S.ell(top[0], top[1], top[2], 2.6, 2.6, 4, stemHi);
    });
    for (let k = 0; k < 5; k++) {
      const u = (t + k * 11) % 48;
      const b = [[-22, 16, 18], [18, -20, 28], [-20, 12, 44], [12, -16, 56], [-6, 22, 8]][k];
      if (u < 30) {
        const p = [b[0], b[1], b[2] + u * 0.22];
        S.dot(p, 0, 0, C("#6ce4d4"), true);
        if (u % 10 < 5) for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) S.dot(p, x, y, C("#52a0ea"), true);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_pen_iso;
},
function(){
const glyptodon_iso = (() => {
  // グリプトドン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 45, OY = 56, K = 0.698;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const plate = ramp("#c48448"), plateHi = ramp("#ecb874", 0.45), seam = ramp("#74442c"), rim = ramp("#f0d8ac", 0.45);
  const hide = ramp("#9c7868"), hideD = ramp("#6e5050"), claw = ramp("#f4e8d0", 0.4);
  function build(t, S) {
    const tail = Math.sin(t * Math.PI / 12);
    const out = 2.5 + 2.5 * Math.sin(t * Math.PI / 24 - Math.PI / 2);
    S.push(Rz(0.14), [0, 0, 0]);
    // とげ付きの尾
    const end = [-37, tail * 7, 24 + Math.abs(tail) * 3];
    S.part(() => {
      S.chain([[-16, 0, 18], [-27, tail * 3, 17], end], 6.4, 3.6, hide, (x, y, z) => (((x + 80) % 4.6) < 1.1 ? seam : hide), 1.6);
    });
    S.part(() => {
      for (const d of [[-1, 0, 0.3], [-0.4, 1, 0.3], [-0.4, -1, 0.3], [0, 0, 1], [-0.7, 0.5, 0.8], [-0.7, -0.6, -0.4]]) {
        const l = Math.hypot(d[0], d[1], d[2]);
        S.tube(end, [end[0] + d[0] / l * 12, end[1] + d[1] / l * 12, end[2] + d[2] / l * 12], 2.8, 0.3, claw);
      }
      S.ell(end[0], end[1], end[2], 6, 6, 6, plate, (x, y, z) => (speck(x, y, z, 2.6) > 0.7 ? seam : plate));
    });
    const leg = (x, y, col) => S.part(() => {
      S.cyl(x, y, 2, 20, 5.4, 6.6, col);
      S.ell(x + 1.4, y, 2.6, 6, 5.4, 2.6, col);
      for (const k of [-3, 0, 3]) S.ell(x + 6.4, y + k, 1.6, 1.6, 1.4, 1.5, claw);
    });
    leg(12, -12, hideD); leg(-13, -12, hideD);
    // 頭
    S.part(() => {
      const hx = 22 + out;
      S.chain([[14, 0, 18], [hx, 0, 20]], 7, 6.4, hide, null, 2);
      S.ell(hx + 3, 0, 21, 9, 8.6, 8, hide);
      S.ell(hx + 9, 0, 17.4, 5, 6, 4.6, hideD);
      S.ell(hx + 2, 0, 27, 7.6, 7.6, 4, plate, (x, y, z) => (speck(x, y, z, 3) > 0.72 ? seam : plate));
      for (const s of [-1, 1]) {
        S.tube([hx, s * 6.6, 26], [hx - 2, s * 9, 32], 2.2, 0.8, hide);
        const p = [hx + 9.4, s * 5.6, 23];
        S.ell(p[0] - 1.6, p[1] - s * 0.6, p[2], 2.6, 2.6, 2.8, rim);
        eye(p, false);
        S.dot([hx + 14, s * 2.2, 18.6], 0, 0, INK);
      }
      S.line([hx + 12.6, -3, 14.6], [hx + 10, 5, 14.6], hideD[0]);
    });
    leg(12, 12, hide); leg(-13, 12, hide);
    // 甲羅
    S.part(() => {
      S.ell(-2, 0, 20, 23, 20, 27, plate, (x, y, z, nx, ny, nz, isCut) => {
        if (isCut) return seam;
        if (z < 24) return rim;
        const a = Math.atan2(y, x + 2) * 17, b = Math.acos(Math.min(1, (z - 20) / 27)) * 24;
        const row = Math.round(b / 7), n = Math.max(1, Math.round(row * 7 * 6.283 / 8.4));
        const w = 17 * 6.283 / n;
        const k = Math.round((a - (row & 1) * w / 2) / w);
        const du = Math.abs(a - k * w - (row & 1) * w / 2) * Math.min(1, row * 7 / 17), dv = Math.abs(b - row * 7);
        const d = Math.max(du, dv * 0.9 + du * 0.45);
        return d > 2.9 ? seam : d < 1.5 ? plateHi : plate;
      }, [0, 0, -1, -21]);
      for (let k = 0; k < 18; k++) {
        const a = k * Math.PI / 9;
        S.ell(-2 + Math.cos(a) * 21.6, Math.sin(a) * 18.8, 22, 3.4, 3.4, 3, rim);
      }
    });
    S.pop();
    if (t % 24 < 8) S.spark([4, -14, 52], 2, C("#ffe870"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return glyptodon_iso;
},
function(){
const iguanodon_iso = (() => {
  // イグアノドン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 55, K = 0.66;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), gid = new Int16Array(len);
  let group = 0, groups = 0;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.24), mix(b, [255, 246, 218], 0.56)].map(pack);
  }
  const C = h => pack(rgb(h));
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  const mm = (A, B) => {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  };
  const mv = (M, v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], over = [], under = [], curM = null, curT = [0, 0, 0];
  const stack = [];
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function add(k, o) {
    o.k = k; o.g = group; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)の各辺の法線
    const out = [], n = pts.length;
    let area = 0;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = sg * ey / l, b = -sg * ex / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function screen(p) {
    const w = world(p);
    return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  const S = {
    part(fn) { const g = group; group = ++groups; fn(); group = g; }, // 重なりに輪郭線を引くまとまり
    push(M, pivot, T) { // pivot を中心に M で回し、T だけ動かす（入れ子可）
      stack.push([curM, curT]);
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      const q = mv(m, p), t = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
      if (curM) { const r = mv(curM, t); curT = [r[0] + curT[0], r[1] + curT[1], r[2] + curT[2]]; curM = mm(curM, m); }
      else { curT = t; curM = m; }
    },
    move(x, y, z) { S.push(null, null, [x, y, z]); },
    pop() { [curM, curT] = stack.pop(); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き(y)方向の板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // 楕円体。cut=[a,b,c,d] なら ax+by+cz<=d の側だけ
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    tube(a, b, r0, r1, mat, pat) { // a から b へ向く円柱（ローカル z が軸）
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 0.01;
      const flatLen = Math.hypot(dx, dy);
      const M = flatLen < 1e-6 ? (dz >= 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(-dy, dx, 0, Math.acos(dz / l));
      S.push(M, [0, 0, 0], a);
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      S.pop();
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.9))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // ここから下は画面上の点描き（p は立体の座標、dx・dy は画面のドット数）
    dot(p, dx, dy, c, front) {
      const s = screen(p);
      over.push([s[0] + dx, s[1] + dy, c, front ? 1e9 : s[2]]);
    },
    line(a, b, c, front) {
      const p = screen(a), q = screen(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let k = 0; k <= n; k++) over.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), c, front ? 1e9 : p[2] + (q[2] - p[2]) * k / n]);
    },
    back(p, dx, dy, c) { const s = screen(p); under.push([s[0] + dx, s[1] + dy, c]); },
    spark(p, r, c1, c2) {
      S.dot(p, 0, 0, c2 || c1, true);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? c1 : c2 || c1;
        S.dot(p, -k, 0, c, true); S.dot(p, k, 0, c, true); S.dot(p, 0, -k, c, true); S.dot(p, 0, k, c, true);
      }
    },
    puff(p, r) {
      const s = screen(p), lo = C("#85809a"), md = C("#b4b0c4"), hi = C("#dcdae6"), n = Math.ceil(r);
      for (let y = -n; y <= n; y++) for (let x = -n; x <= n; x++) {
        const q = x * x + y * y;
        if (q <= r * r) over.push([s[0] + x, s[1] + y, q > (r - 1) * (r - 1) ? (x + y > 0 ? lo : md) : hi, 1e9]);
      }
    },
    steam(p, t, off, rise) {
      const u = ((t + off) % 24) / 24, w = Math.sin(u * 6.283) * 1.6;
      S.puff([p[0] + w, p[1] - w, p[2] + u * rise], (1 + Math.sin(u * Math.PI) * 1.5) * Math.min(1.15, K));
    }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hcut = false;
  function hit(p, X0, Y0) {
    let ox = X0, oy = Y0, oz = 0, dx = 1, dy = 1, dz = 1;
    const M = p.M;
    if (M) {
      const t = p.t, ax = X0 - t[0], ay = Y0 - t[1], az = -t[2];
      ox = M[0] * ax + M[3] * ay + M[6] * az; oy = M[1] * ax + M[4] * ay + M[7] * az; oz = M[2] * ax + M[5] * ay + M[8] * az;
      dx = M[0] + M[3] + M[6]; dy = M[1] + M[4] + M[7]; dz = M[2] + M[5] + M[8];
    }
    let s;
    hcut = false;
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (Cc > 0) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const q = p.cut;
      if (q) {
        const den = q[0] * dx + q[1] * dy + q[2] * dz, num = q[3] - (q[0] * ox + q[1] * oy + q[2] * oz);
        if (den > 1e-9) {
          if (num / den < s) {
            s = num / den;
            if (s < (-B - sq) / A) return false;
            hcut = true;
          }
        } else if (den < -1e-9) { if (s < num / den) return false; }
        else if (num < 0) return false;
      }
      if (hcut) {
        const l = Math.hypot(q[0], q[1], q[2]);
        hnx = q[0] / l; hny = q[1] / l; hnz = q[2] / l;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = [0, 0, 0]; stack.length = 0; group = 0; groups = 0;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0); gid.fill(0);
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, hcut);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id; gid[i] = p.g;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    px.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, d = dep[i];
        if (col[i]) {
          const edge = j => col[j] && (oid[j] !== oid[i] && dep[j] > d + 6 || gid[j] && gid[j] !== gid[i] && dep[j] > d + 0.6);
          px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
        } else if (col[i - 1] || col[i + 1] || col[i - size] || col[i + size]) px[i] = OUT;
      }
    }
    for (const q of under) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1 && !px[q[1] * size + q[0]]) px[q[1] * size + q[0]] = q[2];
    for (const q of over) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (dep[i] <= q[3] + 2.5) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  // 共通の小道具
  const hash = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); };
  const speck = (lx, ly, lz, s) => hash(Math.floor(lx / s), Math.floor(ly / s), Math.floor(lz / s));
  const ring = (cx, cy, z, r, rr, mat, n) => {
    const pts = [];
    for (let k = 0; k <= (n || 24); k++) { const a = k * Math.PI * 2 / (n || 24); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z]); }
    S.chain(pts, rr, rr, mat, null, rr * 0.9);
  };
  // 目（2x3ドット＋光）。closed なら笑った目
  const INK = C("#251728");
  const eye = (p, closed) => {
    if (closed) { S.dot(p, -1, 0, INK); S.dot(p, 0, -1, INK); S.dot(p, 1, 0, INK); return; }
    for (let y = -1; y <= 1; y++) { S.dot(p, -1, y, INK); S.dot(p, 0, y, INK); }
    S.dot(p, -1, -1, WHITE);
  };
  // 頭の表面の点（正面は +x、az は左右の角度、el は上下の角度）
  const on = (c, r, az, el) => [c[0] + r[0] * Math.cos(az) * Math.cos(el) * 1.03, c[1] + r[1] * Math.sin(az) * Math.cos(el) * 1.03, c[2] + r[2] * Math.sin(el) * 1.03];

  const skin = ramp("#54a444"), skinD = ramp("#347c3c"), skinHi = ramp("#90cc54", 0.45), belly = ramp("#f0d888", 0.4), bellyD = ramp("#d0a850");
  const claw = ramp("#f8f0dc", 0.4), beakC = ramp("#d8c8a4", 0.45);
  function build(t, S) {
    const tail = Math.sin(t * Math.PI / 12), wave = Math.sin(t * Math.PI / 6), breathe = Math.sin(t * Math.PI / 12 + 1) * 0.7;
    const hideP = (x, y, z) => (speck(x, y, z, 2.6) > 0.88 ? skinD : skin);
    S.push(Rz(-0.04), [0, 0, 0]);
    // 尾
    S.part(() => {
      S.chain([[-8, 0, 25], [-22, tail * 2, 15], [-33, tail * 6, 10 + Math.abs(tail) * 2], [-42, tail * 10, 17 + tail * 3]], 8.6, 1.2, skin, (x, y, z) => (((x + 80) % 7) < 2 && z > 16 ? skinD : hideP(x, y, z)), 1.4);
    });
    const leg = (s, col) => S.part(() => {
      S.ell(-4, s * 8.6, 22, 8.4, 5, 10.6, col, hideP);
      S.tube([-1, s * 9.6, 18], [-6, s * 10, 9], 4.4, 3.2, col);
      S.tube([-6, s * 10, 9], [-1, s * 10, 3], 3.2, 3, col);
      S.ell(3, s * 10, 2.4, 7.4, 4.4, 2.4, col);
      for (const k of [-2.8, 0, 2.8]) S.ell(9.6, s * 10 + k, 1.4, 1.8, 1.4, 1.3, claw);
    });
    const arm = (s, ang, col) => S.part(() => {
      const sh = [7, s * 9, 37], el = [12, s * 14, 29], hand = [23, s * 13, 33 + ang * 2.4];
      S.tube(sh, el, 3.6, 2.8, col);
      S.tube(el, hand, 2.8, 2.6, col);
      S.ell(hand[0], hand[1], hand[2], 3.8, 3.6, 3.6, col);
      for (const k of [-1.8, 1.8]) S.tube([hand[0] + 1, hand[1] + k, hand[2]], [hand[0] + 6, hand[1] + k * 1.6, hand[2] - 2], 1.3, 0.6, col);
      const a = 0.3 - ang * 0.45;
      S.tube([hand[0], hand[1] + s, hand[2] + 2], [hand[0] + Math.sin(a) * 9, hand[1] + s * 3, hand[2] + 2 + Math.cos(a) * 9], 2.4, 0.4, claw);
    });
    leg(-1, skinD);
    arm(-1, -wave, skinD);
    // 胴と首
    S.part(() => {
      S.ell(-3, 0, 27, 13, 10.6, 11, skin, hideP);
      S.chain([[-2, 0, 28], [6, 0, 37 + breathe]], 11, 8.6, skin, (x, y, z) => (x > 6 + (36 - z) * 0.5 && Math.abs(y) < 6.4 ? (((z + 40) % 4) < 1 ? bellyD : belly) : hideP(x, y, z)), 1.6);
      S.chain([[6, 0, 37], [12, 0, 49]], 7, 5, skin, (x, y, z) => (x > 12 + (z - 44) * 0.5 && Math.abs(y) < 3.8 ? belly : skin), 1.6);
      for (let k = 0; k < 6; k++) S.ell(-10 + k * 3.3, 0, 36 + k * 2.4, 2.2, 1.6, 2.4, skinD);
    });
    // 頭
    S.part(() => {
      S.ell(15, 0, 53, 8.4, 6.6, 6.6, skin, hideP);
      S.ell(22, 0, 51, 7.4, 5, 4.4, skin);
      S.ell(28, 0, 50, 3.8, 4.2, 3.6, beakC);
      S.line([28.6, 4.2, 48.4], [17, 6, 48.6], skinD[0]);
      for (const s of [-1, 1]) {
        const p = [19, s * 5.6, 56];
        S.ell(p[0] - 0.8, p[1], p[2], 2.8, 2.4, 2.8, belly);
        eye([p[0] + 1.4, p[1] + s * 0.6, p[2]], false);
        S.dot([29.6, s * 2, 52], 0, 0, INK);
      }
      S.tube([12, 0, 58], [9, 0, 61], 2.4, 1, skinHi);
    });
    leg(1, skin);
    arm(1, wave, skinHi);
    S.pop();
    if (t % 12 < 6) S.spark([30, 16, 48], 2, C("#ffe870"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return iguanodon_iso;
}
]);
