window.pixelBatch("4321-iso",[
function(){
const fireworks_artisan_iso = (() => {
  // 花火職人　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 68, K = 0.794;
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

  const coat = ramp("#27408c"), coatHi = ramp("#3468c8"), cloth = ramp("#f8f0e8", 0.34), dot_ = ramp("#3468c8"), skin = ramp("#f7ba8c", 0.4), hair = ramp("#38323f", 0.5), hairHi = ramp("#5a5468");
  const pants = ramp("#4a4458"), sandal = ramp("#dcdae6", 0.4), shell = ramp("#e8a860", 0.45), shellD = ramp("#a06838"), band = ramp("#d02432"), fuse = ramp("#e09c5a"), black = ramp("#38323f");
  function build(t, S) {
    const b = Math.sin(t * Math.PI / 12) * 0.6 + 0.4;
    // 背後の小花火
    for (const [p, off, c, c2] of [[[-18, 10, 56], 0, "#d02432", "#ffc25a"], [[6, -20, 58], 16, "#52a0ea", "#d0fff4"], [[10, -21, 26], 32, "#e0608c", "#ffe870"], [[-20, 12, 24], 40, "#3a9a3e", "#ffe870"]]) {
      const u = (t + off) % 48;
      if (u >= 24) continue;
      const r = 1 + Math.min(8, u * 0.6);
      for (let k = 0; k < 10; k++) {
        const a = k * Math.PI / 5;
        const at = q => [Math.round(Math.cos(a) * r * q), Math.round(Math.sin(a) * r * q)];
        S.back(p, at(1)[0], at(1)[1], C(u > 16 && k % 2 ? c2 : c));
        if (u < 18) S.back(p, at(0.65)[0], at(0.65)[1], C(c2));
      }
      if (u < 6) S.spark(p, 2, C(c), WHITE);
    }
    S.push(Rz(0.55), [0, 0, 0]);
    // 脚
    for (const s of [-1, 1]) {
      S.part(() => {
        S.cyl(0, s * 6, 3, 15, 4.4, 5.2, pants);
        S.ell(2.6, s * 6.4, 2.2, 6, 4, 2.2, sandal);
        S.line([4, s * 6.4, 4.6], [8, s * 6.4, 3], C("#27408c"));
      });
    }
    // 半纏
    S.part(() => {
      S.cyl(0, 0, 12, 34, 13.5, 9.4, coat, (x, y, z) => {
        if (x > 3 && Math.abs(Math.abs(y) - (1.6 + (z - 12) * 0.22)) < 1.3) return cloth;
        if (z < 17 && z > 14.4 && Math.floor(Math.atan2(y, x) * 5) & 1) return cloth;
        return coat;
      });
    });
    // 頭
    S.part(() => {
      const hc = [0, 0, 45 + b], hr = [12, 13, 12];
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], skin, (x, y, z) => {
        const zz = z - 45 - b;
        if (zz > 6.4 || x < -3 && zz > -6 || Math.abs(y) > 10.6 && zz > -1) return speck(x, y, z, 2.4) > 0.84 ? hairHi : hair;
        return skin;
      });
      for (const s of [-1, 1]) {
        S.ell(-1, s * 13, 43.5 + b, 2.2, 2, 3, skin);
        eye(on(hc, hr, s * 0.42, -0.04), false);
        S.line(on(hc, hr, s * 0.6, 0.22), on(hc, hr, s * 0.28, 0.17), C("#3a1c1e"));
        for (const k of [0, 1]) S.dot(on(hc, hr, s * 0.74, -0.3), k, 0, C("#ec3d3c"));
      }
      S.line(on(hc, hr, -0.14, -0.4), on(hc, hr, 0, -0.5), C("#6e0f1e"));
      S.line(on(hc, hr, 0, -0.5), on(hc, hr, 0.14, -0.4), C("#6e0f1e"));
    });
    // 鉢巻き
    S.part(() => {
      S.cyl(0, 0, 50 + b, 53.6 + b, 11.9, 10.6, cloth, (x, y, z, nx, ny, nz) => (nz > 0.5 ? hair : Math.floor(Math.atan2(y, x) * 5.4) % 3 === 0 && Math.abs(z - 51.8 - b) < 1 ? dot_ : cloth));
      const w = Math.sin(t * Math.PI / 6) * 1.6;
      S.ell(-9, 8.6, 51 + b, 2.4, 2.4, 2.2, cloth);
      S.tube([-9, 9.4, 50 + b], [-12, 13.6, 46 + b + w * 0.6], 1.7, 0.9, cloth);
      S.tube([-9, 9.4, 50 + b], [-10, 13, 42 + b - w * 0.6], 1.7, 0.9, cloth);
    });
    // 花火玉
    const bc = [14, 0, 25];
    S.part(() => {
      S.ell(bc[0], bc[1], bc[2], 10.6, 10.6, 10.6, shell, (x, y, z) => {
        const dz = z - bc[2];
        if (dz < -1 && dz > -5) return band;
        if (Math.abs((y - bc[1]) - 4) < 0.8 || Math.abs((y - bc[1]) + 4) < 0.8) return shellD;
        return speck(x, y, z, 2.6) > 0.9 ? shellD : shell;
      });
      S.cyl(bc[0], bc[1], 35, 37.6, 3.4, 3, black);
      S.chain([[14, 0, 37], [15, 3, 40], [18, 8, 40], [19, 10, 37.6]], 1.1, 1.1, fuse);
    });
    // 腕と手
    for (const s of [-1, 1]) {
      S.part(() => {
        S.tube([1, s * 10, 31], [6, s * 15, 23], 4.6, 4.4, coatHi);
        S.tube([6, s * 15, 23], [12, s * 12.4, 20], 4.4, 3.6, coatHi);
        S.ell(14, s * 11, 20, 3.8, 3.4, 4, skin);
      });
    }
    const spark = [19, 10, 36.6];
    S.spark(spark, 2 + (t % 4 < 2 ? 1 : 0), C(t % 6 < 3 ? "#ff9c32" : "#ffcb3d"), C("#fff8c0"));
    for (let k = 0; k < 4; k++) {
      const u = (t + k * 3) % 8, a = k * 1.7 + Math.floor((t + k * 3) / 8);
      S.dot(spark, Math.round(Math.cos(a) * (2 + u * 0.8)), Math.round(Math.sin(a) * (2 + u * 0.8)), C(u < 4 ? "#ffe870" : "#ea7424"), true);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fireworks_artisan_iso;
},
function(){
const lighthouse_keeper_iso = (() => {
  // 灯台守　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 27, OY = 65, K = 0.814;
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

  const coat = ramp("#27408c"), coatHi = ramp("#3468c8"), skin = ramp("#f7ba8c", 0.4), nose = ramp("#e89878", 0.4), beard = ramp("#f4f0f8", 0.4), beardD = ramp("#cac4d8", 0.4);
  const pants = ramp("#4a4458"), boot = ramp("#5e2f22"), brass = ramp("#e0a028", 0.5), brassD = ramp("#9a6414"), glass = flat("#ffcb3d"), flame = flat("#fff8c0"), core = flat("#ffffff"), black = ramp("#38323f"), capC = ramp("#2c4896");
  function build(t, S) {
    const turn = Math.sin(t * Math.PI / 24), sway = Math.sin(t * Math.PI / 8);
    const lamp = [9, -19, 30];
    // 回る灯の光
    const dir = Math.cos(t * Math.PI / 24);
    for (const side of [-1, 1]) {
      const power = Math.max(0, side * turn + 0.45), l = Math.round(5 + power * 8);
      for (const tilt of [-0.55, 0, 0.55]) {
        for (let r = 9; r < 9 + l; r++) {
          if (r % 4 === 3) continue;
          const a = tilt + dir * 0.18, x = Math.round(side * Math.cos(a) * r), y = Math.round(Math.sin(a) * r);
          S.back(lamp, x, y, C(r < 14 ? "#ffcb3d" : "#cf8d1e"));
          S.back(lamp, x, y + 1, C(r < 14 ? "#ffe870" : "#ffcb3d"));
        }
      }
    }
    S.push(Rz(0.55), [0, 0, 0]);
    for (const s of [-1, 1]) {
      S.part(() => {
        S.cyl(0, s * 6, 4, 13, 4.2, 5, pants);
        S.ell(2.4, s * 6.4, 3, 6.4, 4.4, 3.2, boot);
      });
    }
    // 上着
    S.part(() => {
      S.cyl(0, 0, 9, 34, 14, 9.6, coat, (x, y, z) => {
        if (x > 3 && Math.abs(y) < 0.9) return black;
        if (x > 3 && Math.abs(Math.abs(y) - 4.6) < 1.5 && (Math.abs(z - 15) < 1.5 || Math.abs(z - 22) < 1.5)) return brass;
        return z < 11 ? black : coat;
      });
    });
    // 左腕
    S.part(() => {
      S.tube([0, 9, 31], [3, 15, 19], 4.4, 3.6, coatHi);
      S.ell(3.6, 15.4, 17, 3.4, 3.4, 3.6, skin);
    });
    // 顔
    const hc = [0, 0, 44], hr = [11.4, 12, 11.4];
    S.part(() => {
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], skin, (x, y, z) => (x < -2 && z < 48 || Math.abs(y) > 9.6 && z < 48 ? beard : skin));
      for (const s of [-1, 1]) {
        eye(on(hc, hr, s * 0.4, 0.04), false);
        S.tube(on(hc, hr, s * 0.66, 0.28), on(hc, hr, s * 0.2, 0.26), 1.5, 1.2, beard);
      }
    });
    // ひげ
    S.part(() => {
      const w = sway * 2.4;
      const tuft = (x, y, z, r, k) => S.ell(x, y + w * k, z, r * 0.8, r, r * 1.15, beard, (lx, ly, lz) => (speck(lx, ly, lz, 2) > 0.84 ? beardD : beard));
      tuft(8.6, -7.4, 37, 4.4, 0.2); tuft(8.6, 7.4, 37, 4.4, 0.2); tuft(10.4, -3.6, 34, 5, 0.5); tuft(10.4, 3.6, 34, 5, 0.5);
      tuft(11, 0, 30, 4.6, 0.9);
      S.tube([11, w, 29], [12, w * 1.8, 22], 3.2, 0.5, beard);
      for (const s of [-1, 1]) S.tube([12.4, s * 0.6, 39.6], [10.4, s * 7.6, 37.4 + w * 0.2], 2.2, 0.7, core);
    });
    S.ell(12, 0, 42, 2.8, 2.8, 2.6, nose);
    // 帽子
    S.part(() => {
      S.cyl(0, 0, 50.6, 54, 11.4, 11.4, black);
      S.cyl(0, 0, 54, 57, 11, 11.8, capC, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 10.6 ? coatHi : capC));
      S.ell(10, 0, 50.6, 5.6, 8.6, 1.2, black);
      S.ell(11.2, 0, 54.6, 1.6, 2.6, 2.4, brass);
    });
    S.pop();
    // 灯を掲げる腕（画面右手側）
    S.part(() => {
      S.tube([5, -9, 30], [7, -18, 29], 4.6, 4, coatHi);
      S.tube([7, -18, 29], [9, -19, 42], 4, 3.4, coatHi);
    });
    const lx = 14, ly = -23;
    // 手提げ灯
    S.part(() => {
      S.cyl(lx, ly, 22, 25, 7.4, 6.6, brass);
      S.cyl(lx, ly, 25, 37, 5.6, 5.6, glass, (x, y, z) => {
        const a = Math.atan2(y - ly, x - lx), d = Math.hypot((a - 0.78 - turn * 0.6) * 5.6, (z - 31) * 0.62);
        if (Math.abs(Math.sin(a * 2 - 0.2)) < 0.17) return brassD;
        return d < 1.8 ? core : d < 3.6 ? flame : glass;
      });
      S.cyl(lx, ly, 37, 40, 7.4, 4, brass);
      S.chain([[lx - 4, ly + 4, 40], [lx - 1.6, ly + 1.6, 45], [lx + 1.6, ly - 1.6, 45], [lx + 4, ly - 4, 40]], 0.9, 0.9, brassD);
    });
    S.part(() => S.ell(13, -22, 46, 3.4, 3.4, 3.2, skin));
    if (Math.abs(turn) > 0.85) S.spark([lx + 5, ly + 5, 31], 4, C("#ffe870"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lighthouse_keeper_iso;
},
function(){
const nursery_teacher_iso = (() => {
  // 保育士　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 29, OY = 66, K = 0.81;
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

  const hair = ramp("#8a4a2a"), hairHi = ramp("#c07440", 0.45), skin = ramp("#ffd0a8", 0.36), shirt = ramp("#ffc040", 0.45), apron = ramp("#ff8cac", 0.42), apronD = ramp("#d85884"), white = ramp("#fdfaff", 0.3);
  const pants = ramp("#3468c8"), shoe = ramp("#e0608c"), puppet = ramp("#f8f4fc", 0.34), pink = ramp("#ffa8c4", 0.35), body = ramp("#52a0ea", 0.45);
  function build(t, S) {
    const u = t % 24;
    const bow = u < 6 ? 0 : u < 18 ? Math.sin((u - 6) / 12 * Math.PI) : 0;
    const b = Math.sin(t * Math.PI / 12) * 0.5 + 0.5;
    S.push(Rz(0.6), [0, 0, 0]);
    for (const s of [-1, 1]) {
      S.part(() => {
        S.cyl(0, s * 5.4, 3, 14, 3.8, 4.4, pants);
        S.ell(2.6, s * 5.8, 2.6, 5.8, 3.8, 2.8, shoe);
      });
    }
    // 服と前掛け
    S.part(() => S.cyl(0, 0, 14, 34, 10.6, 8.2, shirt));
    S.part(() => {
      S.cyl(1.2, 0, 10, 28, 12.4, 9, apron, (x, y, z) => {
        if (x < 1) return null;
        const d = Math.hypot(y, z - 18), a = Math.atan2(z - 18, y);
        if (d < 1.8) return shirt;
        if (d < 4.4 + Math.cos(a * 5 - Math.PI / 2) * 1.2) return white;
        return z < 12 ? white : z > 26 ? apronD : apron;
      });
      for (const s of [-1, 1]) S.tube([8, s * 4.6, 28], [5.4, s * 7, 33.4], 1.2, 1.2, apronD);
    });
    // 頭
    const hc = [0, 0, 45 + b], hr = [11.6, 12.4, 11.6];
    S.part(() => {
      const bob = Math.sin(t * Math.PI / 12 + 1) * 1.4;
      S.ell(-6, 13 + bob * 0.4, 39 + b + bob * 0.4, 4.6, 4.6, 7, hair);
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], skin, (x, y, z) => {
        const zz = z - 45 - b;
        const fringe = 5.6 - Math.abs(Math.sin(y * 0.42)) * 2.4;
        if (zz > fringe || x < -1 || Math.abs(y) > 10 && zz > -5) return Math.abs(zz - 8.4 + Math.abs(y) * 0.2) < 0.9 ? hairHi : hair;
        return skin;
      });
      S.ell(-1, 7.6, 55 + b, 3.4, 3.6, 3, pink);
      S.ell(-1, 7.6, 57.4 + b, 1.4, 1.4, 1.2, shirt);
      for (const s of [-1, 1]) {
        eye(on(hc, hr, s * 0.42, -0.08), true);
        for (const k of [0, 1]) S.dot(on(hc, hr, s * 0.7, -0.33), k, 0, C("#ff6a88"));
      }
      const m = on(hc, hr, 0, -0.44);
      for (let k = -2; k <= 2; k++) S.dot(m, k, Math.abs(k) === 2 ? -1 : 0, C("#8c1830"));
      for (let k = -1; k <= 1; k++) S.dot(m, k, 1, C("#ec3d3c"));
    });
    // 左腕
    S.part(() => {
      S.tube([0, 7.4, 31], [3, 13.4, 19], 3.8, 3.2, shirt);
      S.ell(3.6, 13.8, 17, 3.2, 3.2, 3.2, skin);
    });
    S.pop();
    // 指人形の腕（画面右手側）
    S.part(() => {
      S.tube([2, -8, 31], [6, -16, 24], 4, 3.2, shirt);
      S.tube([6, -16, 24], [15, -19, 28], 3.2, 2.8, shirt);
    });
    const px_ = 16, py_ = -20;
    S.part(() => S.ell(px_, py_, 29, 4, 4, 3.6, skin));
    // うさぎの指人形
    S.part(() => S.cyl(px_, py_, 29, 40, 5.4, 4.2, body, (x, y, z) => (z < 31 || Math.hypot(x - px_ - y + py_, z - 35) < 1.4 ? white : body)));
    const fx = bow * 5.4, head = [px_ + fx, py_ + fx * 0.7, 45 - bow * 5];
    S.part(() => {
      for (const s of [-1, 1]) {
        const root = [head[0] + s * 3, head[1] - s * 3, head[2] + 3];
        const top = [head[0] + s * 5 + bow * 7, head[1] - s * 5 + bow * 5, head[2] + 15 - bow * 8];
        S.chain([root, top], 2.6, 2.2, puppet, null, 1.2);
        S.line([root[0] * 0.6 + top[0] * 0.4 + 2, root[1] * 0.6 + top[1] * 0.4 + 2, root[2] * 0.6 + top[2] * 0.4], [top[0] + 1.6, top[1] + 1.6, top[2]], pink[2]);
      }
      S.ell(head[0], head[1], head[2], 7.4, 7.4, 6.6, puppet);
      const f = (dx, dz) => [head[0] + 5 + dx * 0.707, head[1] + 5 - dx * 0.707, head[2] + dz];
      for (const s of [-1, 1]) {
        const e = f(s * 3.2, 0.6 - bow * 1.6);
        if (bow > 0.5) { S.dot(e, -1, 0, INK); S.dot(e, 0, 0, INK); S.dot(e, 1, 0, INK); }
        else { S.dot(e, 0, -1, INK); S.dot(e, 0, 0, INK); S.dot(e, 0, 1, INK); }
        S.dot(f(s * 5, -2 - bow), 0, 0, pink[2]);
      }
      S.dot(f(0, -1.6 - bow), 0, 0, C("#e0608c")); S.dot(f(0, -1.6 - bow), -1, 0, C("#e0608c"));
    });
    if (bow > 0.4) { S.spark([26, -27, 56], 2, C("#e0608c"), C("#ffd0dc")); S.spark([6, -24, 60], 1, C("#ffcb3d"), C("#fff8c0")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return nursery_teacher_iso;
},
function(){
const manga_artist_iso = (() => {
  // 漫画家　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 33, OY = 58, K = 0.657;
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

  const shirt = ramp("#3a9a3e"), shirtD = ramp("#236b38"), skin = ramp("#f7ba8c", 0.4), hair = ramp("#38323f", 0.5), hairHi = ramp("#85809a", 0.45), band = ramp("#d02432");
  const wood = ramp("#c88448"), woodHi = ramp("#e8ac68", 0.4), woodD = ramp("#8a4a2a"), paper = ramp("#fdfaf4", 0.26), ink = flat("#38323f"), pen = ramp("#27408c"), lens = flat("#b8e8ff"), chair = ramp("#5a5468");
  function build(t, S) {
    const b = Math.abs(Math.sin(t * Math.PI / 3));
    S.push(Rz(0.34), [0, 0, 0]);
    // 椅子と体
    S.part(() => { S.box(-9, 0, 9, 8, 10, 9, chair); });
    S.part(() => S.cyl(-7, 0, 17, 39, 12, 8.6, shirt, (x, y, z) => (x > -2 && Math.abs(Math.abs(y) - (z - 30) * 0.5) < 0.9 && z > 30 ? shirtD : shirt)));
    // 頭
    const hc = [-4, 0, 50 + b], hr = [12, 12.8, 11.8];
    S.part(() => {
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], skin, (x, y, z) => {
        const zz = z - 50 - b;
        const fringe = 6 - Math.abs(Math.sin(y * 0.6)) * 3;
        if (zz > fringe || x < -7 && zz > -6 || Math.abs(y) > 10.6 && zz > -2) return speck(x, y, z, 2.6) > 0.86 ? hairHi : hair;
        return skin;
      });
      for (const [a, c] of [[[-6, 10, 58], [-10, 18, 62]], [[-5, 5, 61], [-7, 9, 69]], [[-4, -3, 61], [-5, -6, 70]], [[-4, -10, 58], [-5, -18, 63]], [[-10, -4, 59], [-19, -8, 62]], [[-10, 6, 57], [-18, 11, 57]]]) {
        S.tube([a[0], a[1], a[2] + b], [c[0], c[1], c[2] + b], 4, 0.4, hair);
      }
    });
    // 鉢巻き
    S.part(() => {
      S.cyl(hc[0], 0, 55 + b, 58.4 + b, 11.6, 10, band, (x, y, z, nx, ny, nz) => (nz > 0.5 ? hair : band));
      const w = Math.sin(t * Math.PI / 6) * 1.8;
      S.tube([-8, 11.6, 56 + b], [-14, 19, 57 + b + w], 2.2, 0.8, band);
      S.tube([-8, 11.6, 56 + b], [-13, 19, 51 + b - w], 2, 0.6, band);
    });
    // 眼鏡
    for (const s of [-1, 1]) {
      const p = on(hc, hr, s * 0.42, -0.04);
      for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) {
        const d = Math.abs(x) + Math.abs(y);
        if (d > 5) continue;
        S.dot(p, x, y, Math.abs(x) === 3 || Math.abs(y) === 3 || d === 5 ? INK : lens[0]);
      }
      for (let y = -1; y <= 1; y++) { S.dot(p, 0, y, INK); S.dot(p, -s, y, INK); }
      const g = t % 24 - 4;
      if (g > -3 && g < 3) for (let k = -1; k <= 1; k++) S.dot(p, g + k, -k, WHITE);
      S.dot(p, -1, -1, WHITE);
      for (const k of [0, 1]) S.dot(on(hc, hr, s * 0.82, -0.36), k, 0, C("#ff6a88"));
    }
    const m = on(hc, hr, 0, -0.46);
    for (let k = -2; k <= 2; k++) S.dot(m, k, k & 1, C("#6e0f1e"));
    // 机
    S.part(() => {
      for (const [x, y] of [[2, -23], [2, 23], [21, -23], [21, 23]]) S.box(x, y, 9, 2, 2, 9, woodD);
      S.box(11.5, 0, 20, 13, 27, 2.4, wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(((x + 40 + Math.sin(y * 0.2)) % 6) - 3) < 0.4 ? wood : woodHi) : wood));
    });
    // 原稿
    S.part(() => {
      S.box(13, 2, 23, 8.6, 11, 0.6, paper, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return paper;
        const u = x - 13, v = y - 2;
        if (Math.abs(u) > 7 || Math.abs(v) > 9.4) return paper;
        if (Math.abs(u) > 6 || Math.abs(v) > 8.4 || Math.abs(u + 0.6) < 0.6 || u > 0 && Math.abs(v - 1) < 0.6) return ink;
        return u < -2 && Math.hypot(u + 3.6, v + 3) < 2 ? hairHi : paper;
      });
    });
    // めくれる原稿の束
    S.part(() => {
      S.box(12, -18, 23.6, 7, 6.4, 1.2, paper, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y + 18) < 4.6 && Math.abs(((x + 40) % 3.4) - 1.7) < 0.4 ? hairHi : paper));
      const u = t % 24;
      if (u < 14) {
        const a = u / 14 * Math.PI;
        S.push(Rax(1, 0, 0, a * 0.9), [12, -24.4, 25], [0, 0, Math.sin(a) * 7]);
        S.box(12, -18, 25.4, 7, 6.4, 0.6, paper, (x, y, z) => (Math.abs(y + 18) < 4.6 && Math.abs(((x + 40) % 3.4) - 1.7) < 0.4 ? hairHi : paper));
        S.pop();
      }
    });
    // ペンを走らせる手
    const hx = 16 + Math.sin(t * Math.PI * 2 / 3) * 0.8, hy = 3 + Math.sin(t * Math.PI / 3) * 3.6;
    S.part(() => {
      S.tube([-5, -8, 36], [1, -15, 28], 4, 3.4, shirt);
      S.tube([1, -15, 28], [hx - 2, hy - 5, 26], 3.4, 2.8, shirt);
      S.ell(hx, hy - 2, 26.6, 3.6, 3.6, 3, skin);
    });
    S.part(() => S.tube([hx + 3, hy, 23.6], [hx - 3, hy - 3, 36], 0.9, 1.4, pen));
    S.part(() => {
      S.tube([-5, 8, 36], [3, 15, 26], 4, 3.2, shirt);
      S.ell(9, 14, 24.6, 4.4, 3.6, 2.4, skin);
    });
    // 汗のしずく
    for (const off of [0, 12]) {
      const u = (t + off) % 24;
      if (u >= 14) continue;
      const s = off ? 1 : -1;
      const p = [-4 - s * (7 + u * 0.3), s * (14 + u * 0.5), 58 + Math.sin(u / 14 * Math.PI) * 5 - u * 0.4];
      const N_ = C("#3468c8");
      for (const [x, y, c] of [[0, -2, N_], [-1, -1, N_], [0, -1, C("#a4daff")], [1, -1, N_], [-1, 0, N_], [0, 0, C("#52a0ea")], [1, 0, N_], [0, 1, N_]]) S.dot(p, x, y, c, true);
    }
    S.pop();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return manga_artist_iso;
},
function(){
const zashiki_warashi_iso = (() => {
  // 座敷童子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 63, K = 0.756;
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

  const kimonoA = ramp("#3468c8"), kimonoB = ramp("#86b8ec", 0.36), redA = ramp("#d02432"), redB = ramp("#ee7c9c", 0.34);
  const hairA = ramp("#38323f", 0.5), hairB = ramp("#6c6890", 0.4), hairHi = ramp("#85809a", 0.45), skinA = ramp("#ffd4b0", 0.36), skinB = ramp("#fbeef4", 0.3);
  const white = ramp("#fdfaff", 0.3), gold = ramp("#ffcb3d", 0.4), ball = ramp("#e0453c"), green = ramp("#3a9a3e"), wisp = ramp("#6ce4d4", 0.3), wispD = ramp("#22b8b4", 0.3);
  function build(t, S) {
    const u = t % 24, pale = u >= 14 && u < 22;
    const fl = Math.sin(t * Math.PI / 12) * 1.4;
    const bounce = Math.sin(u / 24 * Math.PI) * 15;
    const squash = u < 2 || u > 22 ? 1 : 0;
    const red = pale ? redB : redA, hair = pale ? hairB : hairA, skin = pale ? skinB : skinA, kimono = pale ? kimonoB : kimonoA;
    // ほのかな光と人魂
    for (let k = 0; k < 18; k++) {
      const a = k * Math.PI / 9 + t * Math.PI / 24;
      if ((k + Math.floor(t / 3)) % 3 === 0) S.back([0, 0, 30], Math.round(Math.cos(a) * 30), Math.round(Math.sin(a) * 33), C(pale ? "#6ce4d4" : "#52a0ea"));
    }
    for (const [x, y, z, ph] of [[-22, 16, 46, 0], [12, -26, 40, 3]]) {
      const by = z + Math.sin(t * Math.PI / 12 + ph) * 4;
      S.part(() => {
        S.ell(x, y, by, 4, 4, 4, wisp, (lx, ly, lz) => (lz < by - 1 ? wispD : wisp));
        S.tube([x, y, by + 2], [x + Math.sin(t * Math.PI / 6 + ph) * 2, y, by + 11], 2.8, 0.3, wisp);
      });
    }
    S.push(Rz(0.66), [0, 0, 0], [0, 0, fl]);
    // 素足
    for (const s of [-1, 1]) {
      S.part(() => {
        S.cyl(0, s * 5.4, 2, 10, 2.8, 3, skin);
        S.ell(2.4, s * 5.6, 2, 5, 3.4, 2.2, skin);
      });
    }
    // 着物とちゃんちゃんこ
    S.part(() => S.cyl(0, 0, 8, 32, 13.6, 8.4, kimono, (x, y, z) => (z < 11.6 && Math.floor(Math.atan2(y, x) * 6) % 2 === 0 && z > 9.4 ? white : kimono)));
    S.part(() => {
      S.cyl(0, 0, 15, 33.6, 13.2, 9, red, (x, y, z) => {
        const gap = 3.4 - (z - 15) * 0.02;
        if (x > 3 && Math.abs(y) < gap) return null;
        if (x > 3 && Math.abs(y) < gap + 1.4) return white;
        const a = Math.atan2(y, x) * 4.4, q = Math.floor(z / 6.4);
        return Math.hypot((((a + q * 0.5) % 1) + 1) % 1 * 3 - 1.5, (z % 6.4) - 3.2) < 1.25 ? gold : red;
      });
    });
    // 頭（おかっぱ）
    const hc = [0, 0, 44], hr = [12, 12.8, 11.8];
    S.part(() => {
      S.cyl(-2.6, 0, 37, 46, 14.2, 13.6, hair, (x, y, z) => (x > 2 && Math.abs(y) < 11 ? null : hair));
      S.ell(hc[0], hc[1], hc[2], hr[0], hr[1], hr[2], skin, (x, y, z) => {
        if (z > 49.4 || x < -1 || Math.abs(y) > 10.2) return Math.abs(z - 52.6 + Math.abs(y) * 0.12) < 0.9 ? hairHi : z > 47.8 && z < 49.6 && Math.floor(y * 0.6) & 1 ? hairB : hair;
        return skin;
      });
      S.ell(-1, 8.4, 54, 3.4, 3.6, 2.8, red);
      const look = bounce > 8 ? 0 : 1;
      for (const s of [-1, 1]) {
        const p = on(hc, hr, s * 0.42, -0.08);
        for (let y = -2; y <= 2; y++) for (let x = -1; x <= 1; x++) if (Math.abs(y) < 2 || x === 0) S.dot(p, x, y, INK);
        S.dot(p, -1, look - 1, WHITE); S.dot(p, 0, look - 1, WHITE);
        for (const k of [0, 1]) S.dot(on(hc, hr, s * 0.72, -0.36), k, 0, C("#ff6a88"));
      }
      const m = on(hc, hr, 0, -0.48);
      S.dot(m, -1, 0, C("#8c1830")); S.dot(m, 0, 1, C("#8c1830")); S.dot(m, 1, 0, C("#8c1830"));
    });
    // 毬
    const bz = 13 + bounce - squash;
    S.part(() => {
      S.ell(20, 0, bz, 8.4 + squash, 8.4 + squash, 8.4 - squash, ball, (x, y, z) => {
        const dx = x - 20, dz = z - bz;
        if (Math.hypot(dx - y, dz - 1) < 2.6 && dx + y > 0) return gold;
        if (Math.abs(dz + 2.6) < 0.8) return gold;
        if (Math.abs(dz - 4) < 0.8) return green;
        return Math.abs(dx) < 0.8 || Math.abs(y) < 0.8 ? white : ball;
      });
    });
    // 腕と手
    const hz = 17 + bounce * 0.55;
    for (const s of [-1, 1]) {
      S.part(() => {
        S.tube([1, s * 9, 30], [10, s * 14, hz + 2], 3.8, 4.4, red);
        S.ell(17, s * 10, hz, 3.4, 3, 3.2, skin);
      });
    }
    S.pop();
    if (pale) { S.spark([22, -18, 16], 2, C("#6ce4d4"), C("#d0fff4")); S.spark([-14, 20, 30], 1, C("#6ce4d4"), C("#d0fff4")); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return zashiki_warashi_iso;
},
function(){
const genbu_tortoise_iso = (() => {
  // 玄武　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 56, K = 0.881;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const shell = C("#1f5e3e"), shellLine = F("#12382e"), shellHi = C("#3d9a52"), rim = C("#55b84e"), skin = C("#2f8a4a");
  const snake = C("#17a08c"), belly = C("#f4d060"), claw = C("#f4e4c0"), eye = F("#ffcb3d"), ink = F("#17121f"), red = H("#ec3d3c");
  function hexEdge(x, y) { // 亀甲模様：六角形の境目からの近さ
    const w = 11, h = w * 0.866;
    let best = 1e9, second = 1e9;
    const j0 = round(y / h), i0 = round(x / w);
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 2; i <= i0 + 1; i++) {
      const d = hypot(x - (i + (j & 1) * 0.5) * w, y - j * h);
      if (d < best) { second = best; best = d; } else if (d < second) second = d;
    }
    return [second - best, best];
  }
  function build(t, ph, S) {
    const w = sin(ph * 2);
    for (const [x, y] of [[-13, -12], [13, -12], [-14, 12], [14, 12]]) {
      S.cyl(x, y, 0, 10, 5.4, 4.6, skin);
      S.ell(x, y + 1, 1.6, 5.8, 6, 2, skin);
      for (const d of [-2.6, 0.4, 3.4]) S.ball([x + d, y + 6, 1.4], 1.2, claw);
    }
    S.chain([[0, -20, 9], [0, -26, 6], [3, -30, 4]], 3, 1, skin);
    S.zp(6, 11, ngon(0, 0, 18.5, 16, 22), rim);
    S.ell(0, 0, 10, 17.5, 21, 16, shell, (x, y, z) => {
      if (z < 10.6) return null;
      const [e, c] = hexEdge(x, y);
      return e < 1.3 ? shellLine : c < 2.4 ? shellHi : shell;
    });
    // 亀の頭
    S.chain([[0, 18, 10], [0, 25, 13]], 5.5, 5, skin);
    S.ell(0, 28, 15, 7.2, 8, 6.2, skin);
    for (const x of [-4.2, 5.2]) {
      if (t % 24 > 20) S.path([[x - 0.5, 34, 17], [x + 1.8, 33, 17]], ink[0]);
      else { S.ball([x, 33.2, 17.4], 2.2, eye); S.ball([x + 0.5, 35, 17.4], 0.9, ink); }
    }
    S.path([[-3, 36, 12.6], [2, 36, 12.4], [6, 32, 12.6]], shellLine[0]);
    // 甲羅に巻き付く蛇
    const coil = [];
    for (let i = 0; i <= 14; i++) {
      const a = -1.7 + i * 0.4, z = 13 + i * 0.55 + sin(i * 1.1 + ph * 2) * 1.2, k = Math.sqrt(max(0.15, 1 - ((z - 10) / 16) ** 2));
      coil.push([cos(a) * 18.5 * k, sin(a) * 22 * k, z]);
    }
    S.chain(coil, 2, 3.4, snake);
    for (let i = 2; i <= 14; i += 2) S.dot([coil[i][0], coil[i][1], coil[i][2] + 4], belly[2]);
    const neck = [coil[14], [-10 + w * 2, -6, 30], [-4 - w * 2, -12, 39], [1 - w, -5, 46], [w, 3, 47]];
    S.chain(neck, 3.4, 3.1, snake);
    for (let i = 1; i < 5; i++) S.ball([neck[i][0] + 1.4, neck[i][1] + 1.4, neck[i][2] - 1], 1.9, belly);
    S.ell(w, 8, 47, 5.2, 6.8, 4.2, snake);
    for (const x of [-3.2, 4]) { S.ball([w + x, 11.5, 48.6], 1.7, eye); S.dot([w + x + 1, 13, 49], ink[0]); }
    if (t % 12 < 6) {
      const l = t % 12 < 2 || t % 12 > 3 ? 4 : 7;
      S.gl([w, 14.5, 45], [w, 14.5 + l, 44], red);
      S.gl([w, 14.5 + l, 44], [w - 2, 17 + l, 43.5], red);
      S.gl([w, 14.5 + l, 44], [w + 2, 16 + l, 45.5], red);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return genbu_tortoise_iso;
},
function(){
const quetzalcoatl_iso = (() => {
  // ケツァルコアトル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36, OY = 65, K = 0.668;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const body = C("#2f8a4a"), body2 = C("#55b84e"), belly = C("#ffcb3d"), red = C("#d02432"), blue = C("#3b87d4"), jade = C("#2fb8a0");
  const white = F("#ffffff"), ink = F("#17121f"), mouth = F("#6e0f1e"), gold = H("#fff09a");
  function build(t, ph, S) {
    const bob = 1.8 * sin(ph), flap = sin(ph * 2);
    S.mv(0, 0, bob);
    // 翼（肩を支点に羽ばたく）
    for (const d of [-1, 1]) {
      S.xf(Ry(-d * flap * 0.28), [d * 3, -10, 32], [0, 0, bob]);
      for (let k = 4; k >= 0; k--) {
        const tipX = d * (38 - k * 4), tipZ = 54 - k * 8;
        S.yp(-12 - k * 0.3, -10 - k * 0.3, [[d * 4, 34 - k], [d * 16, 44 - k * 4], [tipX, tipZ], [tipX - d * 4, tipZ - 6], [d * 4, 24 - k]], k % 2 ? body : red);
        S.ball([tipX - d * 1, -10, tipZ - 1], 1.3, belly);
      }
      S.chain([[d * 3, -10, 34], [d * 18, -10, 47], [d * 36, -10, 56]], 2.8, 1.4, body2);
    }
    S.mv(0, 0, bob);
    // とぐろ
    const coil = [];
    for (let i = 0; i <= 30; i++) {
      const a = 2.6 - i * 0.37, r = 19 - i * 0.28;
      coil.push([cos(a) * r, sin(a) * r, 5 + i * 0.52]);
    }
    S.chain(coil, 2.6, 5.4, body, (x, y, z) => ((floor((x - y) / 5) + floor(z / 4)) % 5 === 0 ? body2 : body));
    for (let i = 4; i < 30; i += 3) S.ball([coil[i][0] * 1.17, coil[i][1] * 1.17, coil[i][2] - 1], 1.7, belly);
    // 尾の羽飾り
    const [ex, ey, ez] = coil[0];
    [[red, -13, 8 + flap * 2], [belly, -15, 1 + flap], [jade, -11, -4]].forEach(([m, dx, dz]) => S.chain([[ex, ey, ez], [ex + dx * 0.7, ey + 4, ez + dz]], 2.8, 1, m));
    const end = coil[30];
    const neck = [end, [3, -5, 26], [1, -2, 34], [0, 3, 40]];
    S.chain(neck, 5.4, 4.6, body);
    S.chain([[end[0] + 1, end[1] + 4, end[2] - 1], [4, 0, 26], [2, 3, 33], [1, 6, 36]], 2.4, 2.2, belly);
    // 首まわりの羽飾り
    for (let k = 0; k < 9; k++) {
      const a = -0.5 + k * 0.5 + 0.08 * sin(ph * 3 + k);
      S.chain([[0, 1, 43], [cos(a) * 13, -1, 43 + sin(a) * 13]], 3.4, 1.3, [red, belly, blue][k % 3]);
    }
    S.ell(0, 6, 44, 7.6, 8, 6.6, body);
    S.ell(0, 14, 43, 5, 6.4, 3.8, body2);
    const open = t % 24 < 8;
    if (open) {
      S.ell(0, 14, 39, 4, 5.6, 2, mouth);
      S.ell(0, 14, 36.4, 4.2, 5.6, 1.8, body);
      for (const x of [-2.5, 2.5]) S.ell(x, 18, 40, 0.9, 0.9, 1.6, white);
    } else S.path([[-3, 20, 41.4], [3, 20, 41.4], [6, 12, 41]], mouth[0]);
    for (const x of [-4.6, 5.4]) { S.ball([x, 11.5, 47.6], 2.4, belly); S.ball([x + 0.6, 13.6, 47.8], 1.1, ink); }
    for (const x of [-1.8, 1.8]) S.dot([x, 19.5, 45.5], ink[0]);
    S.xf(null);
    S.spark([18, -4, 12], t % 24 < 12 ? 2 : 1, H("#fff09a"), H("#ffcb3d"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return quetzalcoatl_iso;
},
function(){
const gnome_fairy_iso = (() => {
  // 大地の小人ノーム　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 57, K = 0.835;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const coat = C("#2f8a4a"), boot = C("#733828"), belt = C("#4a2418"), gold = C("#ffcb3d"), skin = C("#f2b48c", 0.42), nose = C("#ee8a72");
  const beard = C("#eef1fc", 0.4), hat = C("#d02432"), hatHi = C("#ec3d3c"), wood = C("#a0542c"), iron = C("#9a9fbc"), dirt = C("#a0542c"), grass = C("#55b84e");
  const stem = C("#f4e4c0"), ink = F("#17121f"), white = F("#ffffff");
  function build(t, ph, S) {
    const hop = t % 24 < 12 ? sin((t % 12) * PI / 12) * 3 : 0, tip = 3.5 * sin(ph * 2);
    S.zp(-4, 0, ngon(0, 0, 23, 12), dirt, (x, y, z, nx, ny, nz) => (nz > 0.5 ? grass : z > -1.4 ? grass : dirt));
    for (const x of [-6, 6]) S.ell(x, 2, 3, 5, 7, 3.6, boot);
    S.mv(0, 0, hop);
    // 肩に担いだつるはし
    S.chain([[8, 13, 14], [11, -2, 25], [13, -14, 36]], 1.7, 1.7, wood);
    S.chain([[13, -14, 36], [6, -15, 41], [-2, -15, 40]], 2.8, 0.9, iron);
    S.chain([[13, -14, 36], [18, -13, 30], [20, -12, 22]], 2.8, 0.9, iron);
    S.ball([13, -14, 36], 3.2, iron);
    S.cyl(0, 0, 4, 20, 11.5, 8, coat, (x, y, z) => (z < 11 && z > 8 ? belt : coat));
    S.box(0.5, 10.4, 9.5, 2.4, 1.2, 2.2, gold);
    S.ell(0, 0, 25, 9.6, 9.6, 8.6, skin);
    for (const x of [-9.6, 9.6]) S.ell(x, 0, 25, 2.2, 2.6, 3.2, skin);
    // ひげ
    for (const [x, y, z, r] of [[-7, 6, 20, 4.2], [7, 6, 20, 4.2], [-4, 9, 17.5, 4.8], [4, 9, 17.5, 4.8], [0, 10, 14.5, 4.6], [0, 10, 11, 2.8], [-1, 8, 19, 5]]) S.ball([x, y, z], r, beard);
    for (const x of [-3.6, 3.6]) S.ell(x, 10.4, 21.6, 4.2, 2.4, 2, beard);
    S.ball([0, 11, 24], 2.8, nose);
    for (const x of [-3.8, 4.2]) {
      if (t % 24 > 20) S.path([[x - 1.6, 9.8, 28], [x + 1.4, 9.8, 28]], ink[0]);
      else { S.ell(x, 8.6, 28, 1.5, 1.3, 2, ink); S.dot([x - 0.4, 10.4, 29], white[0]); }
      S.ell(x, 8, 30.8, 2.8, 1.6, 1, beard);
    }
    // とんがり帽子
    S.cyl(0, -1, 30, 33, 12, 11.4, hat);
    S.cyl(0, -1, 33, 46, 10.4, 4, hatHi);
    S.chain([[0, -1, 45], [tip * 0.7, -2, 50], [tip * 2, -2, 51.5]], 4, 1.8, hatHi);
    S.ball([20.5, 9, 16], 3.4, skin);
    S.ball([-11, 4, 14], 3.4, skin);
    S.ball([11, 8, 14], 3.4, skin);
    S.xf(null);
    // 足元のきのこ
    for (const [x, y, r, g] of [[-17, 9, 5.6, 1 + sin(ph)], [17, 7, 6, (1 - sin(ph)) * 2], [11, 18, 3.4, 0]]) {
      S.cyl(x, y, 0, 4 + g, 2.2, 1.8, stem);
      S.ell(x, y, 5 + g, r, r, r * 0.72, hat, (lx, ly, lz) => {
        if (lz < 4 + g) return null;
        const a = lx - x, b = ly - y;
        return hypot(a - 1, b - 2) < 1.5 || hypot(a + 3, b) < 1.3 || hypot(a - 3, b + 2) < 1.2 ? white : hat;
      });
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gnome_fairy_iso;
},
function(){
const greenhouse_vinyl_iso = (() => {
  // ビニールハウス　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 43, K = 0.595;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const soil = C("#a0542c"), soil2 = C("#733828"), film = C("#dfe8f8", 0.34), filmLo = C("#b4dcf0", 0.34), rib = C("#8a8fac"), frame = C("#cdd4e8");
  const leaf = C("#55b84e"), berry = C("#d02432"), inside = C("#1f5e3e"), dirtIn = C("#733828"), sparkC = H("#c6f0ff");
  function build(t, ph, S) {
    S.box(0, 0, -3, 22, 34, 3, soil, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x + 22) % 7 < 3) ? soil2 : soil));
    const berryAt = (u, v) => hypot(u, v * 0.9) < 2.3 ? berry : hypot(u, v - 2.8) < 2.4 ? leaf : null;
    for (let i = 0; i < 6; i++) {
      const y0 = -30 + i * 10, k = 1 + 0.028 * sin(ph * 2 - i * 1.1);
      const arch = [[17, 0]];
      for (let j = 1; j < 8; j++) arch.push([17 * cos(j * PI / 8) * k, 24 * sin(j * PI / 8) * k]);
      arch.push([-17, 0]);
      S.yp(y0, y0 + 10, arch, film, (x, y, z, nx, ny, nz) => {
        if (ny > 0.9) { // 手前の妻面と入口
          if (i < 5) return null;
          const door = abs(x) < 10 && z < 18 - x * x * 0.06;
          if (!door) return abs(x) < 11.4 && z < 19.4 - x * x * 0.05 ? frame : film;
          if (abs(x) < 0.8) return frame;
          for (const [u, v] of [[-5.5, 5], [5.5, 5], [-3.5, 11], [3.5, 11]]) { const b = berryAt(x - u, z - v); if (b) return b; }
          return z < 3 ? dirtIn : inside;
        }
        if (y - y0 < 1.2 && i > 0) return rib;
        if (z < 14) { // 膜の向こうに透ける苺の列
          const u = ((y + 30) % 7) - 3.5, b = berryAt(u, z - 5);
          if (b) return b;
          return (floor(y) + floor(z)) % 2 ? filmLo : z < 3 ? inside : film;
        }
        return z > 21 ? frame : film;
      });
    }
    for (const y of [30]) {
      const pts = [];
      for (let j = 0; j <= 8; j++) pts.push([17 * cos(j * PI / 8), y, 24 * sin(j * PI / 8)]);
      S.chain(pts, 1.5, 1.5, rib);
    }
    S.path([[8, -30, 22.4], [8, 30, 22.4]], H("#ffffff"));
    const dew = [[10, 16, 20], [12, -8, 19], [3, -24, 25], [-8, 30, 22]];
    const n = floor(t / 12);
    S.spark(dew[n], t % 12 < 3 || t % 12 > 8 ? 1 : 3, sparkC, H("#6cc4ee"));
    S.glint(dew[(n + 2) % 4], sparkC);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return greenhouse_vinyl_iso;
},
function(){
const thatched_tea_stall_iso = (() => {
  // 峠の茶屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 50, K = 0.595;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を進め、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const { sin, cos, abs, min, max, floor, round, hypot, PI } = Math;
  const TAU = PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (round(c[2]) << 16) | (round(c[1]) << 8) | round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function C(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function F(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const H = h => pack(rgb(h));
  const OUT = H("#251728"), WHITE = H("#ffffff");
  const Rx = a => [1, 0, 0, 0, cos(a), -sin(a), 0, sin(a), cos(a)];
  const Ry = a => [cos(a), 0, sin(a), 0, 1, 0, -sin(a), 0, cos(a)];
  const Rz = a => [cos(a), -sin(a), 0, sin(a), cos(a), 0, 0, 0, 1];
  const ngon = (u, v, r, n, rv) => Array.from({ length: n }, (_, i) => [u + r * cos(i * TAU / n), v + (rv || r) * sin(i * TAU / n)]);
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = curM ? world(o.c) : o.c;
    if (o.vs && curM) o.vs = o.vs.map(world);
    prims.push(o);
  }
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  // 凸多角形を指定の2軸(ia,ib)に置き、残りの軸(ic)方向に c0〜c1 まで押し出す
  function prism(ia, ib, ic, c0, c1, pts, mat, pat) {
    let area = 0;
    const n = pts.length;
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (let i = 0; i < n; i++) {
      const p = list[i], q = list[(i + 1) % n];
      const l = hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (q[1] - p[1]) / l, v = -(q[0] - p[0]) / l;
      const f = [0, 0, 0, u * p[0] + v * p[1]];
      f[ia] = u; f[ib] = v; pl.push(...f);
      a0 = min(a0, p[0]); a1 = max(a1, p[0]); b0 = min(b0, p[1]); b1 = max(b1, p[1]);
    }
    const top = [0, 0, 0, c1], bot = [0, 0, 0, -c0];
    top[ic] = 1; bot[ic] = -1; pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[ia] = (a0 + a1) / 2; c[ib] = (b0 + b1) / 2; c[ic] = (c0 + c1) / 2;
    const vs = [];
    for (const p of list) for (const h of [c0, c1]) { const v = [0, 0, 0]; v[ia] = p[0]; v[ib] = p[1]; v[ic] = h; vs.push(v); }
    add(0, { pl, c, r: hypot(a1 - a0, b1 - b0, c1 - c0) / 2, vs, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // 以後の部品を pivot 中心に M で回し、move だけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]) + v[i]);
    },
    mv(x, y, z) { S.xf([1, 0, 0, 0, 1, 0, 0, 0, 1], null, [x, y, z]); },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      const vs = [];
      for (let i = 0; i < 8; i++) vs.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      add(0, { pl, c: [cx, cy, cz], r: hypot(hx, hy, hz), vs, mat, pat });
    },
    zp(z0, z1, pts, mat, pat) { prism(0, 1, 2, z0, z1, pts, mat, pat); }, // ptsはxy
    yp(y0, y1, pts, mat, pat) { prism(0, 2, 1, y0, y1, pts, mat, pat); }, // ptsはxz
    xp(x0, x1, pts, mat, pat) { prism(1, 2, 0, x0, x1, pts, mat, pat); }, // ptsはyz
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: hypot(max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = max(1, round(tot / (step || max(0.8, min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
      }
    },
    // ここから下は輪郭を付けずに上へ描く細部。ln/dot は手前の立体に隠れ、gl/glint/spark は常に前面
    ln(a, b, c) { over.push([0, world(a), world(b), c]); },
    path(pts, c) { for (let i = 0; i < pts.length - 1; i++) S.ln(pts[i], pts[i + 1], c); },
    dot(p, c, dx, dy) { over.push([1, world(p), c, dx || 0, dy || 0]); },
    gl(a, b, c) { over.push([2, world(a), world(b), c]); },
    glint(p, c, dx, dy) { over.push([3, world(p), c, dx || 0, dy || 0]); },
    spark(p, r, c1, c2) {
      const w = world(p);
      for (let k = -r; k <= r; k++) {
        const c = abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (k ? c1 || WHITE : WHITE);
        over.push([3, w, c, k, 0], [3, w, c, 0, k]);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      const sq = Math.sqrt(max(0, D)), ra = (-B - sq) / A, rb = (-B + sq) / A;
      let cap, side;
      if (A > 1e-9) { // 急な側面：二つの解の間が内側
        if (D < 0) return false;
        cap = rb >= zb; side = rb;
        if (cap ? zb < max(ra, za) : rb < max(ra, za)) return false;
      } else { // ゆるい側面（傘など）：二つの解の外が内側
        cap = D < 0 || zb <= min(ra, rb) || zb >= max(ra, rb); side = min(ra, rb);
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, Cc = x * x + y * y + z * z - 1, D = B * B - A * Cc;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  const sxOf = p => OX + K * (p[0] - p[1]), syOf = p => OY + K * ((p[0] + p[1]) * 0.5 - p[2]);
  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  const cache = [];
  function render(t) {
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); return; }
    prims = []; over = []; curM = null; curT = null;
    build(t, t * TAU / N, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = sxOf(p.bc), by = syOf(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      let x0 = bx - rx, x1 = bx + rx, y0 = by - ry, y1 = by + ry;
      if (p.vs) {
        x0 = y0 = 1e9; x1 = y1 = -1e9;
        for (const v of p.vs) { const u = sxOf(v), w = syOf(v); x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, w); y1 = max(y1, w); }
      }
      const xa = max(2, floor(x0)), xb = min(size - 3, Math.ceil(x1));
      const ya = max(2, floor(y0)), yb = min(size - 3, Math.ceil(y1));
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
    // 手前の部品の縁には濃い線、外周には輪郭線
    for (let i = 0; i < len; i++) {
      if (col[i]) {
        const d = dep[i] + 6;
        const edge = j => col[j] && oid[j] !== oid[i] && dep[j] > d;
        px[i] = edge(i - 1) || edge(i + 1) || edge(i - size) || edge(i + size) ? lin[i] : col[i];
      } else {
        px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
      }
    }
    for (const q of over) {
      if (q[0] === 0 || q[0] === 2) {
        const a = q[1], b = q[2];
        const n = max(1, round(max(abs(sxOf(b) - sxOf(a)), abs(syOf(b) - syOf(a)))));
        for (let k = 0; k <= n; k++) {
          const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, a[2] + (b[2] - a[2]) * k / n];
          const x = floor(sxOf(p)), y = floor(syOf(p));
          if (q[0] === 2 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[3]);
        }
      } else {
        const p = q[1], x = floor(sxOf(p)) + q[3], y = floor(syOf(p)) + q[4];
        if (q[0] === 3 || p[0] + p[1] + p[2] + 2.5 >= dep[y * size + x]) put(x, y, q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
    if (t === (t | 0)) cache[t] = px.slice();
  }

  const ground = C("#b08a5a"), grass = C("#55b84e"), wall = C("#8a4a30"), post = C("#a0542c"), thatch = C("#cf9d32"), thatch2 = C("#a8741e"), ridge = C("#8a5a34");
  const red = C("#d02432"), red2 = C("#ec5a44"), flag = C("#2a52a0"), white = C("#eef1fc"), cream = C("#f4e4c0"), pot = C("#1f5e3e"), gold = C("#ffcb3d");
  function build(t, ph, S) {
    S.box(0, 0, -3, 30, 26, 3, ground, (x, y, z, nx, ny, nz) => (nz > 0.5 && (x < -22 || y < -18) ? grass : ground));
    // 店の奥と柱
    S.box(-6, -16, 13, 18, 2, 13, wall, (x, y, z) => (abs(x + 6) < 11 && z > 9 && z < 20 ? (z % 5 < 1 ? post : thatch2) : (x + 30) % 8 < 1 ? thatch2 : wall));
    for (const x of [-22, 10]) for (const y of [-14, 4]) S.box(x, y, 14, 1.6, 1.6, 14, post);
    // 茅葺き屋根
    S.xp(-28, 16, [[-23, 26], [12, 26], [-6, 44]], thatch, (x, y, z, nx) => {
      if (nx > 0.9) return (floor(y + z) % 4 === 0 ? thatch2 : thatch);
      return floor(z) % 5 === 0 ? thatch2 : (floor(x) * 3 + floor(z / 5) * 2) % 5 === 0 ? gold : thatch;
    });
    S.chain([[-29, -6, 44], [17, -6, 44]], 2.8, 2.8, ridge);
    for (let x = -23; x <= 12; x += 8) S.box(x, -6, 45, 1, 4, 3, wall);
    // 毛氈の腰掛け
    for (const x of [-17, 8]) for (const y of [10, 17]) S.box(x, y, 3, 1.3, 1.3, 3, post);
    S.box(-4.5, 13.5, 7.4, 15, 6, 1.6, red, (x, y, z, nx, ny, nz) => (nz > 0.5 ? red2 : (x + 30) % 6 < 1 ? thatch2 : red));
    // 急須と湯呑み
    S.ell(-9, 13, 12.6, 4.6, 4.6, 3.6, pot);
    S.ball([-9, 13, 16.6], 1.4, pot);
    S.chain([[-5, 13, 12], [-1, 13, 15]], 1.5, 1, pot);
    S.cyl(3, 14, 9, 13, 2.2, 2.6, cream);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const p = [-1 + sin(u * 6 + k) * 2.5, 13, 17 + u * 13];
      S.glint(p, WHITE); S.glint(p, H("#cdd4e8"), 0, -1);
      if (u < 0.6) S.glint(p, H("#eef1fc"), 1, 0);
    }
    // 旗布
    S.cyl(-27, 19, 0, 34, 1.1, 1.1, post);
    for (let i = 0; i < 6; i++) {
      const d = sin(ph * 2 - i * 0.8) * i * 0.42, x = -26 + i * 2;
      S.box(x + 1, 19 + d, 23, 1.05, 0.8, 9, flag, (a, b, z) => (z > 29 || z < 17 ? white : i > 1 && i < 4 && z > 20 && z < 26 ? white : flag));
    }
    // 赤い野点傘
    S.cyl(23, 8, 0, 34, 1.2, 1.2, post);
    S.cyl(23, 8, 29, 39, 17, 1, red, (x, y, z) => {
      if (z < 30.4) return gold;
      const a = Math.atan2(y - 8, x - 23);
      return (floor(a / TAU * 16 + 16) % 2) ? red2 : red;
    });
    S.ball([23, 8, 40], 1.8, gold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return thatched_tea_stall_iso;
}
]);
