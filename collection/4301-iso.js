window.pixelBatch("4301-iso",[
function(){
const mentaiko_rice_iso = (() => {
  // 明太子ご飯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 64, K = 0.944;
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

  const bowl = ramp("#3458b0"), rim = ramp("#8cc4f4", 0.45), white = ramp("#f6efe4", 0.34), grain = ramp("#ffffff", 0.22);
  const red = ramp("#dc3430"), red2 = ramp("#f2603c"), deep = ramp("#a3162a"), lit = ramp("#ffc25a", 0.3);
  function build(t, S) {
    S.cyl(0, 0, 0, 3.5, 11, 11.5, bowl);
    S.cyl(0, 0, 3, 18, 13, 25, bowl, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.hypot(x, y) > 22.4 ? rim : white;
      if (z > 16) return rim;
      const a = Math.atan2(y, x) * 24 / Math.PI, w = Math.abs(((a % 6) + 6) % 6 - 3);
      return Math.abs(z - (8 + w * 1.6)) < 0.9 ? white : bowl;
    });
    const rice = (x, y, z) => (speck(x, y, z, 2.1) > 0.74 ? grain : white);
    S.ell(0, 0, 17, 21.5, 21.5, 9, white, rice);
    S.ell(-6, -4, 21, 12, 12, 8, white, rice);
    const spine = [[-11, 9, 25], [-5, 6, 28.5], [2, -1, 29.5], [9, -7, 27], [13, -11, 24]];
    const rad = [3, 5.4, 6, 4.8, 2.4];
    const skin = (x, y, z) => {
      const h = speck(x, y, z, 1.7);
      if (h > 0.72) return (Math.floor(t / 4) + Math.floor(h * 97)) % 6 === 0 ? lit : red2;
      return h < 0.14 ? deep : red;
    };
    for (let i = 0; i < spine.length - 1; i++) {
      for (let k = 0; k < 4; k++) {
        const u = k / 4, a = spine[i], b = spine[i + 1], r = rad[i] + (rad[i + 1] - rad[i]) * u;
        S.ell(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, r, r, r * 0.86, red, skin);
      }
    }
    S.ell(13, -11, 24, 2.4, 2.4, 2, red, skin);
    S.ell(11, 8, 25.5, 4, 4, 3.2, red, skin);
    for (const [x, y] of [[16, 3], [6, 15]]) S.ell(x, y, 22.5, 1.4, 1.4, 1.4, red2);
    for (let k = 0; k < 3; k++) if ((Math.floor(t / 4) + k * 2) % 6 < 2) S.spark([[-4, 8, 35], [4, 1, 36], [10, -5, 33]][k], 1, C("#fff8c0"), WHITE);
    S.steam([-9, -9, 32], t, 0, 16);
    S.steam([3, -12, 36], t, 9, 13);
    S.steam([12, -2, 33], t, 16, 14);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mentaiko_rice_iso;
},
function(){
const kiritanpo_hotpot_iso = (() => {
  // きりたんぽ鍋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.708;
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

  const pot = ramp("#4c4660", 0.5), potHi = ramp("#85809a", 0.45), broth = ramp("#cf8d1e"), brothHi = ramp("#ffcb3d", 0.4);
  const rice = ramp("#f3e6d2", 0.36), char = ramp("#b86e38"), hole = ramp("#8a4a2a"), mush = ramp("#8a5a44"), mushHi = ramp("#c89470");
  const meat = ramp("#f0b878", 0.45), skin = ramp("#d8903c"), green = ramp("#3a9a3e"), leaf = ramp("#7ccc46");
  function build(t, S) {
    const bob = k => Math.sin(t * Math.PI / 6 + k) * 0.9;
    for (const s of [-1, 1]) S.box(s * 19, -s * 19, 14, 4.5, 4.5, 2.5, pot);
    S.cyl(0, 0, 0, 5, 18, 25, pot);
    S.cyl(0, 0, 5, 17, 25, 27, pot, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.abs(z - 9 - Math.sin(Math.atan2(y, x) * 14)) < 0.8 ? hole : z > 14.6 ? potHi : pot;
      const r = Math.hypot(x, y);
      if (r > 23) return potHi;
      return speck(x, y, t >> 2, 3) > 0.86 ? brothHi : broth;
    });
    // 舞茸
    for (const [x, y, z, r] of [[-12, 4, 19, 5], [-15, -3, 20, 4.5], [-8, -1, 21, 4], [-10, 9, 18, 4]]) {
      S.ell(x, y, z + bob(0), r, r, r * 0.66, mush, (lx, ly, lz) => (speck(lx, ly, lz, 1.8) > 0.68 ? mushHi : mush));
    }
    // きりたんぽ
    const tan = (a, b, k) => {
      const d = bob(k), l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      S.tube([a[0], a[1], a[2] + d], [b[0], b[1], b[2] + d], 4.8, 4.8, rice, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) { const r = Math.hypot(x, y); return r < 1.6 ? pot : r < 3.1 ? char : rice; }
        const u = (z / l * 3.4) % 1;
        return u > 0.62 && u < 0.92 && speck(x, y, z, 2) > 0.18 ? char : rice;
      });
    };
    tan([5, 8, 16], [-6, -14, 37], 1);
    tan([13, 0, 16], [8, -18, 33], 2.5);
    // 鶏肉
    const chick = (x, y, k) => S.ell(x, y, 19 + bob(k), 5.4, 4.6, 3.8, meat, (lx, ly, lz) => (lz > 19 + bob(k) + 1.2 && speck(lx, ly, lz, 2.4) > 0.35 ? skin : meat));
    chick(0, 16, 3); chick(13, 11, 5); chick(17, -4, 0.5);
    // 芹
    for (const [x, y, k] of [[8, 17, 4], [-1, 8, 2], [19, 5, 1], [-6, 17, 5]]) {
      const d = bob(k);
      S.tube([x + 2, y + 2, 17 + d], [x, y, 23 + d], 0.9, 0.9, green);
      S.ell(x - 1.5, y + 1, 23 + d, 3, 2.2, 1.3, leaf);
      S.ell(x + 1.5, y - 1.5, 22.5 + d, 2.2, 3, 1.3, green);
    }
    for (let k = 0; k < 8; k++) {
      const u = (t + k * 5) % 16, a = [0.2, 0.9, 1.4, 2.2, 0.55, 1.8, 2.7, -0.4][k];
      const p = [Math.cos(a) * 20, Math.sin(a) * 20, 17.6];
      if (u < 5) { S.dot(p, 0, 0, C("#fff8c0")); S.dot(p, 1, 0, C("#ffe870")); }
      else if (u < 10) { S.dot(p, 0, -1, C("#fff8c0")); S.dot(p, -1, 0, C("#ffe870")); S.dot(p, 1, 0, C("#ffe870")); S.dot(p, 0, 1, C("#8a5412")); }
      else if (u < 12) { S.dot(p, -2, -1, C("#fff8c0")); S.dot(p, 2, -1, C("#fff8c0")); }
    }
    S.steam([-18, 8, 26], t, 3, 18);
    S.steam([-10, -14, 36], t, 12, 12);
    S.steam([16, -12, 30], t, 19, 17);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kiritanpo_hotpot_iso;
},
function(){
const hoto_noodles_iso = (() => {
  // ほうとう　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 44, OY = 59, K = 0.764;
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

  const iron = ramp("#585270", 0.52), ironHi = ramp("#908aa8", 0.45), miso = ramp("#c88428"), misoHi = ramp("#e8ac48", 0.4);
  const noodle = ramp("#f6e8c8", 0.36), pump = ramp("#ff9c32"), pumpIn = ramp("#ffc848", 0.4), rind = ramp("#236b38");
  const cap = ramp("#7a4430"), stem = ramp("#e8d4bc", 0.4), leekG = ramp("#6cc24a"), wood = ramp("#c88448"), woodD = ramp("#8a4a2a"), stick = ramp("#a05428");
  function build(t, S) {
    const bob = k => Math.sin(t * Math.PI / 6 + k) * 0.8;
    // 脇に立てた木の蓋
    S.push(Rz(0.12), [-28, -4, 0]);
    S.tube([-31, -4, 20], [-27.5, -4, 20], 20, 20, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return woodD;
      if (Math.hypot(x, y) > 17.6) return wood;
      return Math.abs(((y + 40) % 6) - 3) < 0.55 ? woodD : wood;
    });
    S.box(-26, -4, 20, 2, 11, 2.2, woodD);
    S.pop();
    // 鉄鍋
    for (const a of [-0.6, 2.4]) S.ell(Math.cos(a) * 25, Math.sin(a) * 25, 17, 2.4, 2.4, 3.6, iron);
    S.cyl(0, 0, 0, 5, 14, 22, iron);
    S.cyl(0, 0, 5, 18, 22, 25, iron, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 15.5 ? ironHi : Math.abs(z - 8) < 0.8 && Math.abs(Math.sin(Math.atan2(y, x) * 9)) < 0.3 ? ironHi : iron;
      if (Math.hypot(x, y) > 22) return ironHi;
      return speck(x, y, 0, 3) > 0.8 ? misoHi : miso;
    });
    const udon = (x0, y0, x1, y1, amp, ph) => {
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), n = 9;
      const at = k => { const u = k / n, w = Math.sin(u * 7 + ph) * amp; return [x0 + dx * u - dy / l * w, y0 + dy * u + dx / l * w]; };
      for (let k = 0; k < n; k++) {
        const a = at(k), b = at(k + 1), ex = (b[0] - a[0]) * 0.65, ey = (b[1] - a[1]) * 0.65, q = Math.hypot(ex, ey) || 1;
        const wx = -ey / q * 2.6, wy = ex / q * 2.6, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        S.vpr(17, 19.6 + bob(ph), [[mx - ex - wx, my - ey - wy], [mx + ex - wx, my + ey - wy], [mx + ex + wx, my + ey + wy], [mx - ex + wx, my - ey + wy]], noodle);
      }
    };
    udon(-18, 6, 6, -16, 2.2, 0);
    udon(-8, 17, 18, -3, 2.4, 2.4);
    udon(4, 19, 20, 7, 1.6, 4.2);
    // 南瓜
    const squash = (x, y, a, k) => {
      S.push(Rz(a), [x, y, 0], [0, 0, bob(k)]);
      S.fpr(y - 3.4, y + 3.4, [[x - 8, 24], [x - 4, 18.5], [x + 4, 18.5], [x + 8, 24]], pump, (lx, ly, lz, nx, ny, nz) => (nz > 0.9 ? pumpIn : lz < 20.2 || nz < -0.4 ? rind : pump));
      S.pop();
    };
    squash(8, 8, -0.5, 1); squash(-3, -1, 0.9, 3); squash(13, -7, 0.3, 5);
    // 茸
    for (const [x, y, k] of [[-13, -6, 2], [-10, -12, 4]]) {
      S.cyl(x, y, 17, 22 + bob(k), 1.8, 1.6, stem);
      S.ell(x, y, 22.4 + bob(k), 5, 5, 3.4, cap, null, [0, 0, -1, -(21.8 + bob(k))]);
    }
    // 葱
    for (const [x, y, a] of [[-2, 14, 0.4], [6, -14, 1.3], [-15, 9, 2.1]]) {
      S.tube([x, y, 20], [x + Math.cos(a) * 4, y + Math.sin(a) * 4, 22 + bob(x)], 2.6, 2.6, stem, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(lx, ly) < 1.2 ? stem : leekG) : lz > 2.6 ? leekG : stem));
    }
    // 箸ですくい上げた麺
    const lift = bob(1.5) * 1.6;
    for (const x of [10, 14]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push([x + Math.sin(k * 1.1 + x) * 0.9, 12 + Math.sin(k * 0.9) * 0.9, 18 + k * (16 + lift) / 8]);
      S.chain(pts, 1.7, 1.7, noodle);
    }
    for (const d of [-1.6, 1.8]) S.tube([13 + d, 11, 34 + lift + d * 0.4], [27 + d, -5, 45 + lift], 0.9, 1.2, stick);
    S.steam([-12, 2, 30], t, 0, 20);
    S.steam([0, -10, 30], t, 8, 19);
    S.steam([6, 6, 34], t, 16, 18);
    S.steam([14, -16, 24], t, 13, 16);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hoto_noodles_iso;
},
function(){
const imo_kenpi_iso = (() => {
  // 芋けんぴ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 61, K = 0.753;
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

  const kraft = ramp("#dc9a54"), kraftD = ramp("#a86430"), label = ramp("#f8eedc", 0.3), potato = ramp("#b4447c"), leaf = ramp("#6cc24a");
  const gold = ramp("#ffbc34", 0.5), goldHi = ramp("#ffe878", 0.3), shine = flat("#fffbe0");
  function build(t, S) {
    const sweep = (t % 24) * 3 - 6;
    const stick = (a, b) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const zc = a[2] + (b[2] - a[2]) * 0.5;
      S.tube(a, b, 2.5, 2.3, gold, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return goldHi;
        const h = a[2] + (b[2] - a[2]) * z / l;
        if (Math.abs(h - 27 - sweep) < 1.6) return shine;
        return x * 0.4 + y > 1.1 ? goldHi : gold;
      });
    };
    stick([-6, -3, 26], [-22, -9, 50]); stick([-2, -4, 26], [-8, -10, 56]); stick([6, -3, 26], [21, -10, 49]);
    stick([1, -3, 26], [6, -8, 58]); stick([-8, 2, 26], [-24, 3, 41]); stick([9, 2, 26], [24, 1, 40]);
    stick([-4, 1, 26], [-13, 1, 51]); stick([3, 0, 26], [1, -2, 47]); stick([7, 0, 26], [12, 0, 53]);
    stick([-1, 4, 26], [-2, 5, 45]); stick([-7, 4, 26], [-14, 8, 43]); stick([5, 4, 26], [11, 7, 44]);
    // 紙袋（下すぼまり）
    S.fpr(-8, 9, [[-13, 0], [13, 0], [17, 34], [-17, 34]], kraft, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return kraftD;
      if (ny > 0.5) {
        const u = x + 0.5, v = z - 16;
        if (u * u + v * v < 100) {
          const a = u * 0.8 + v * 0.6, b = -u * 0.6 + v * 0.8;
          if (a * a / 62 + b * b / 17 < 1) return a > 3 && b > 0 ? shine : potato;
          if ((u - 5) * (u - 5) / 8 + (v - 6) * (v - 6) / 4 < 1) return leaf;
          return label;
        }
      }
      if (z > 27.5 && z < 29.2) return kraftD;
      return nx > 0.5 && Math.abs(y - 0.5) < 0.9 ? kraftD : kraft;
    });
    for (let k = 0; k < 6; k++) {
      const x = -17 + k * 34 / 6;
      S.fpr(7.2, 9, [[x, 33.6], [x + 34 / 6, 33.6], [x + 17 / 6, 38]], kraft);
      S.fpr(-8, -6.2, [[x, 33.6], [x + 34 / 6, 33.6], [x + 17 / 6, 38]], kraftD);
    }
    // 飛び出す一本
    const u = t % 24, up = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const ang = -1.1 + (u < 16 ? u / 16 * Math.PI : 0);
    const c = [15 + up * 7, -2 - up * 7, 45 + up * 17];
    stick([c[0] - Math.cos(ang) * 6, c[1] + Math.cos(ang) * 4, c[2] - Math.sin(ang) * 8], [c[0] + Math.cos(ang) * 6, c[1] - Math.cos(ang) * 4, c[2] + Math.sin(ang) * 8]);
    // こぼれた二本
    stick([8, 16, 2.4], [24, 8, 2.4]);
    stick([-14, 18, 2.4], [1, 21, 2.4]);
    if (u >= 16) S.spark([-22, -6, 56], 2, C("#ffe870"), WHITE);
    if (u < 8) S.spark([20, -8, 36], 2, C("#ffe870"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return imo_kenpi_iso;
},
function(){
const yatsuhashi_iso = (() => {
  // 生八ツ橋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 44, K = 0.618;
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

  const wood = ramp("#a8602c"), woodHi = ramp("#d08c48", 0.45), grainC = ramp("#8a4a2a"), an = ramp("#4a2830", 0.45), anHi = ramp("#7a4450", 0.45);
  const nikki = ramp("#eab06c", 0.42), nikkiSp = ramp("#c07c40"), matcha = ramp("#84c454", 0.45), matchaSp = ramp("#569834"), kinako = ramp("#fff0c8", 0.3);
  function build(t, S) {
    S.box(0, 0, 2.5, 27, 27, 2.5, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return wood;
      if (Math.max(Math.abs(x), Math.abs(y)) > 24) return woodHi;
      return Math.abs(((y + 40 + Math.sin(x * 0.16) * 2) % 8) - 4) < 0.55 ? grainC : wood;
    });
    const sweet = (cx, cy, body, sp, idx) => {
      const u = (t - idx * 6 + 48) % 24;
      const d = u < 3 ? -2.2 : u < 6 ? 2.4 : u < 9 ? -0.9 : 0;
      const w = 1 - d * 0.035, h = 8 + d;
      const tri = s => [[cx - 12 * s * w, cy - 9 * s * w], [cx + 13 * s * w, cy - 9 * s * w], [cx - 12 * s * w, cy + 14 * s * w]];
      const tex = (x, y, z) => (speck(x, y, 0, 1.9) > 0.8 ? sp : body);
      // 餡（折り口からのぞく）
      S.vpr(5, 5 + h * 0.62, [[cx - 9, cy + 10], [cx + 10, cy - 9], [cx + 12.6 * w, cy - 7], [cx - 7, cy + 12.6 * w]], an, (x, y, z) => (speck(x, y, z, 2) > 0.72 ? anHi : an));
      S.vpr(5, 6.4, tri(1.06), body, tex);
      S.vpr(5 + h * 0.62, 5 + h, tri(1), body, tex);
      S.ell(cx - 5, cy - 2.5, 5 + h, 6.5, 6.5, 2.6 + d * 0.3, body, tex);
      if (u >= 3 && u < 7) S.spark([cx - 6, cy - 3, 12 + h], 1, C("#fff8c0"), WHITE);
      for (let k = 0; k < 3; k++) S.dot([cx - 9 + k * 3, cy - 6 + k * 4 - k * k, 5 + h + 0.2], 0, 0, kinako[3]);
    };
    sweet(-10, -11, nikki, nikkiSp, 0);
    sweet(13, -12, matcha, matchaSp, 1);
    sweet(-12, 11, matcha, matchaSp, 3);
    sweet(11, 10, nikki, nikkiSp, 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yatsuhashi_iso;
},
function(){
const panettone_iso = (() => {
  // パネトーネ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35, OY = 58, K = 0.764;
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

  const crust = ramp("#c87430"), crustD = ramp("#9c4e22"), crustHi = ramp("#eaa850", 0.45), paper = ramp("#a06838"), paperD = ramp("#6a3c28"), paperHi = ramp("#e09c5a", 0.4);
  const red = ramp("#d42c3c"), redHi = ramp("#ff6a58", 0.4), crumb = ramp("#ffe27a", 0.36), crumbD = ramp("#eeb84c", 0.4);
  const raisin = ramp("#8a1830"), peel = ramp("#ff9c32"), citron = ramp("#6cc24a");
  function build(t, S) {
    const u = t % 48, ease = v => v * v * (3 - 2 * v);
    const dx = 8 * (u < 8 ? 0 : u < 18 ? ease((u - 8) / 10) : u < 34 ? 1 : u < 44 ? 1 - ease((u - 34) / 10) : 0);
    const stripe = (x, y) => Math.floor(Math.atan2(y - 0, x + 9) * 7) & 1;
    const fruit = (x, y, z) => {
      const h = speck(x, y, z, 3.1);
      if (h > 0.93) return raisin;
      if (h < 0.05) return peel;
      if (h > 0.5 && h < 0.53) return citron;
      return Math.abs(x + 9 - y * 0.2) < 1.2 && z > 40 || Math.abs(y - (x + 9) * 0.2) < 1.2 && z > 40 ? crustD : crust;
    };
    // 紙の型
    S.cyl(-9, 0, 0, 24, 17, 19, paper, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return paperHi;
      if (z > 22.4) return paperHi;
      if (z > 9 && z < 16) return z > 14 ? redHi : red;
      return stripe(x, y) ? paperD : paper;
    });
    // ドーム
    S.cyl(-9, 0, 23, 30, 19.5, 19.5, crust, fruit);
    S.ell(-9, 0, 30, 20, 20, 17, crust, (x, y, z) => (z > 43 && Math.hypot(x + 9, y) < 8 && speck(x, y, z, 3.1) < 0.9 && speck(x, y, z, 3.1) > 0.1 ? crustHi : fruit(x, y, z)), [0, 0, -1, -29]);
    // リボン（左手前）
    S.push(Rz(0.62), [-9, 0, 0]);
    for (const s of [-1, 1]) {
      S.ell(10.6, s * 5.2, 14, 1.8, 5, 3.4, red, (x, y, z) => (z > 15 ? redHi : red));
      S.tube([10.4, s * 1.4, 12], [11.2, s * 5.5, 3], 2, 2.4, red);
    }
    S.ell(11.4, 0, 12.5, 2.4, 2.6, 2.8, redHi);
    S.pop();
    // 切り分けた一切れ
    S.push(Rz(-0.16), [17, -5, 0], [dx, -dx * 0.35, 0]);
    const cut = (x, y, z, nx, ny, nz) => {
      if (nz < -0.5) return paperD;
      if (ny > 0.8) {
        const h = speck(x, 0, z, 3);
        if (z > 36 || x > 25.4 && z > 22) return crustD;
        if (h > 0.87) return raisin;
        if (h < 0.08) return peel;
        if (h > 0.45 && h < 0.5) return citron;
        return speck(x, 1, z, 2) > 0.82 ? crumbD : crumb;
      }
      return crust;
    };
    S.fpr(-8, 2, [[15, 7], [29, 7], [28, 29], [24, 37], [19, 41], [15, 42]], crust, cut);
    S.fpr(-8.5, 2.5, [[14.8, 0], [28.6, 0], [29.4, 9], [14.8, 9]], paper, (x, y, z) => (z > 7.6 ? paperHi : Math.floor(x / 2.6) & 1 ? paperD : paper));
    S.pop();
    if (dx >= 6 && u % 8 < 5) S.spark([24 + dx, -4, 50], 2, C("#ffe870"), WHITE);
    if (u < 8) S.spark([-16, -4, 52], 2, C("#ffe870"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return panettone_iso;
},
function(){
const pierogi_dumplings_iso = (() => {
  // ピエロギ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 51, K = 0.739;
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

  const china = ramp("#eeeaf6", 0.34), blue = ramp("#3468c8"), inner = ramp("#8e9cc4", 0.4), dough = ramp("#f6dc9c", 0.46), edge = ramp("#e4b466", 0.5), fried = ramp("#d8883c", 0.45);
  const onion = ramp("#d8902c"), onionD = ramp("#9a5a18"), cream = ramp("#fdfaff", 0.3), herb = ramp("#4cae3c"), butter = ramp("#ffdc48", 0.35);
  function build(t, S) {
    S.cyl(0, 0, 0, 2, 24, 28, china);
    S.cyl(0, 0, 2, 5, 28, 32, china, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return china;
      const r = Math.hypot(x, y);
      return r > 27.5 && r < 30 ? blue : r <= 27.5 ? inner : china;
    });
    const piero = (cx, cy, a) => {
      S.push(Rz(a), [cx, cy, 0]);
      const skin = (x, y, z) => (speck(x, y, z, 3.4) > 0.86 && z > 9 ? fried : dough);
      S.ell(cx, cy, 5, 12, 10.5, 7.2, dough, skin, [0, -1, 0, -(cy - 2.5)]);
      for (let k = 0; k <= 8; k++) {
        const q = Math.PI * k / 8;
        S.ell(cx + Math.cos(q) * 12, cy - 2.5 + Math.sin(q) * 10.5, 6.2, 2.5, 2.5, 1.8, edge);
      }
      S.tube([cx - 10, cy - 2.5, 7], [cx + 10, cy - 2.5, 7], 1.6, 1.6, edge);
      S.pop();
    };
    S.part(() => piero(-9, -12, 0.25));
    S.part(() => piero(-15, 9, -1.15));
    S.part(() => piero(8, -9, 1.35));
    // 炒め玉ねぎ
    for (const [x, y, a] of [[-3, -1, 0.4], [3, 3, 1.9], [-6, 7, 2.6], [8, 8, 0.9], [1, 12, 0.1], [12, 2, 2.2], [-12, -3, 1.1]]) {
      S.tube([x, y, 6], [x + Math.cos(a) * 4.5, y + Math.sin(a) * 4.5, 7.2], 1.4, 1.2, speck(x, y, 0, 1) > 0.5 ? onion : onionD);
    }
    // サワークリーム
    S.part(() => {
    S.ell(12, 13, 5, 9.5, 9.5, 4.4, cream, null, [0, 0, -1, -4]);
    S.ell(12, 13, 8, 6, 6, 3.4, cream);
    S.ell(12, 13, 10.6, 3.2, 3.2, 2.6, cream);
    S.tube([12, 13, 12], [10, 11, 17], 1.6, 0.3, cream);
    });
    for (const [x, y, z] of [[13, 12, 13.4], [-4, 4, 8], [4, 15, 6.5], [-9, -14, 12.6], [-15, 9, 12.6], [9, -7, 12.6], [18, 5, 6], [2, -2, 8.4]]) {
      S.ell(x, y, z, 1.7, 0.9, 0.8, herb);
      S.ell(x + 1.6, y - 1.8, z - 0.3, 0.9, 1.5, 0.7, herb);
    }
    // とろけるバター
    const drip = (t % 24) / 3;
    S.box(-9, -12, 15.4, 3.6, 3.6, 2.4, butter);
    S.ell(-8, -11, 12.6, 5.6, 5.6, 1.6, butter);
    S.tube([-6, -7, 13], [-4, -4, 12 - drip], 1.3, 1.1, butter);
    S.ell(-4, -4, 11.4 - drip, 1.7, 1.7, 2, butter);
    const s = (t % 24) * 2.2;
    S.dot([-22 + s, 16 - s * 0.55, 8], 0, 0, WHITE, true);
    if (t % 16 < 8) S.spark([-10, -13, 20], 2, C("#ffe870"), WHITE);
    else S.spark([10, 13, 15], 1, C("#a4daff"), WHITE);
    S.steam([-18, -10, 20], t, 4, 12);
    S.steam([10, -18, 18], t, 16, 12);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pierogi_dumplings_iso;
},
function(){
const satay_skewers_iso = (() => {
  // サテ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 54, K = 0.81;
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

  const leaf = ramp("#3c9a38"), leafHi = ramp("#74c448", 0.45), vein = ramp("#b4e46a", 0.4), stickC = ramp("#ffc25a", 0.45);
  const meat = ramp("#b86230"), meatHi = ramp("#e09048", 0.45), char = ramp("#5e2a22"), china = ramp("#f0ecf6", 0.34), sauce = ramp("#c4842c"), nut = ramp("#f0bc6c", 0.4), chili = ramp("#d02432");
  function build(t, S) {
    // 緑の葉の皿
    const outline = [[-31, -2], [-20, -19], [0, -23], [19, -17], [31, -1], [20, 17], [0, 22], [-20, 17]];
    S.vpr(0, 3, outline, leaf, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return leaf;
      if (Math.abs(y) < 0.9) return vein;
      const k = (x - Math.abs(y) * 0.8 + 60) % 10;
      return k < 1.2 ? leafHi : y < 0 ? leafHi : leaf;
    });
    const piece = (x, y, z) => S.ell(x, y, z, 4.6, 4.6, 4, meat, (lx, ly, lz) => {
      if (Math.abs((lx - x) - (ly - y) * 0.4 + (lz - z) * 0.3 - 0.6) < 0.9) return char;
      return speck(lx, ly, lz, 2) > 0.78 ? meatHi : meat;
    });
    const skewer = (cx, cy) => {
      S.tube([cx - 2, cy + 24, 6], [cx + 2, cy - 22, 6], 1.1, 1.1, stickC);
      for (const k of [0.35, 0.54, 0.73]) piece(cx - 2 + 4 * k, cy + 24 - 46 * k, 7.4);
    };
    skewer(-19, -2);
    skewer(-7, -2);
    skewer(5, -2);
    // ピーナッツだれ
    S.cyl(17, 14, 2, 11, 7.5, 11.5, china, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x - 17, y - 14);
        if (r > 9.6) return china;
        return speck(x, y, 0, 1.8) > 0.82 ? nut : speck(y, x, 3, 2.4) > 0.9 ? chili : sauce;
      }
      return Math.abs(z - 7) < 0.8 ? ramp("#3468c8") : china;
    });
    // 持ち上げた一本からたれが垂れる
    const lift = Math.sin(t * Math.PI / 12) * 1.4;
    S.tube([33, -4, 41 + lift], [8, 21, 25 + lift], 1.1, 1.1, stickC);
    for (const k of [0.5, 0.72]) {
      const p = [33 - 25 * k, -4 + 25 * k, 41 - 16 * k + lift];
      piece(p[0], p[1], p[2]);
      S.ell(p[0], p[1], p[2] - 2.4, 3.8, 3.8, 2.4, sauce);
    }
    const u = t % 16;
    if (u < 8) S.chain([[15, 14, 22 + lift], [15, 14, 20 + lift - u * 0.5]], 1.1, 1.5, sauce);
    else {
      const z = 20 - (u - 8) * 1.4;
      if (z > 12) S.ell(15, 14, z, 1.6, 1.6, 2.2, sauce);
      else { S.dot([11, 14, 11], 0, 0, sauce[3]); S.dot([19, 13, 11], 0, 0, sauce[3]); S.dot([15, 14, 13], 0, 0, nut[3]); }
    }
    S.steam([-20, -12, 14], t, 0, 24);
    S.steam([-6, -16, 16], t, 11, 18);
    S.steam([8, -18, 14], t, 17, 20);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return satay_skewers_iso;
},
function(){
const arancini_balls_iso = (() => {
  // アランチーニ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 51, K = 0.756;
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

  const gold = ramp("#e89c2c"), goldHi = ramp("#ffc84c", 0.4), goldD = ramp("#b86c1c"), china = ramp("#eeeaf6", 0.34), blue = ramp("#3468c8");
  const rice = ramp("#ffeeb0", 0.36), ragu = ramp("#c82c28"), pea = ramp("#6cc24a"), cheese = ramp("#ffe458", 0.34);
  function build(t, S) {
    S.cyl(0, 0, 0, 3, 28, 31, china, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 27.5 && Math.hypot(x, y) < 29.5 ? blue : china));
    const crumb = (x, y, z) => { const h = speck(x, y, z, 1.9); return h > 0.78 ? goldHi : h < 0.17 ? goldD : gold; };
    // 円錐の揚げ団子
    S.part(() => {
    S.ell(-8, -13, 10, 13, 13, 8, gold, crumb);
    S.cyl(-8, -13, 10, 36, 13, 2, gold, crumb);
    S.ell(-8, -13, 36, 2.4, 2.4, 2, gold, crumb);
    });
    // 丸い団子
    S.part(() => S.ell(15, -10, 13, 11.5, 11.5, 11, gold, crumb));
    // 割れた下半分
    const bx = -3, by = 12;
    S.ell(bx, by, 11, 13, 13, 10, gold, (x, y, z, nx, ny, nz, isCut) => {
      if (!isCut) return crumb(x, y, z);
      const r = Math.hypot(x - bx, y - by);
      if (r > 10.6) return goldD;
      if (r < 5.6) return speck(x, y, 0, 2.6) > 0.82 ? pea : r < 2.4 ? cheese : ragu;
      return rice;
    }, [0, 0, 1, 12]);
    // 持ち上がった上半分
    const lift = 3 - 3 * Math.cos((t % 48) / 48 * Math.PI * 2);
    const hx = 15 + lift * 0.9, hy = 14 - lift * 0.5, hz = 31 + lift * 1.3;
    S.push(Rax(1, -1, 0, 0.95), [hx, hy, hz]);
    S.ell(hx, hy, hz, 12, 12, 10, gold, (x, y, z, nx, ny, nz, isCut) => {
      if (!isCut) return crumb(x, y, z);
      const r = Math.hypot(x - hx, y - hy);
      return r > 9.8 ? goldD : r < 5 ? (r < 2.2 ? cheese : ragu) : rice;
    }, [0, 0, -1, -hz]);
    S.pop();
    // 伸びるチーズ
    for (const [ox, oy, r] of [[1, -1, 1.7], [-4, 3, 1.1], [5, -5, 0.9]]) {
      const a = [bx + ox, by + oy, 12], b = [hx + ox * 0.6 - 2, hy + oy * 0.6 - 2, hz - 2];
      const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 - 4 + lift * 0.5];
      S.chain([a, m, b], r, r, cheese);
    }
    const g = (t % 12) / 12;
    S.dot([bx + (hx - 2 - bx) * g, by + (hy - 2 - by) * g, 13 + (hz - 15) * g], 0, -1, WHITE, true);
    S.steam([-22, 4, 24], t, 2, 14);
    S.steam([20, -18, 24], t, 14, 16);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return arancini_balls_iso;
},
function(){
const pao_de_queijo_iso = (() => {
  // ポンデケージョ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 60, K = 0.81;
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

  const straw = ramp("#d08c40"), strawD = ramp("#96542a"), strawHi = ramp("#f0c070", 0.4), cloth = ramp("#f8f0e4", 0.3), clothR = ramp("#d84450");
  const bread = ramp("#ffd868", 0.4), toast = ramp("#e8a038", 0.45), pale = ramp("#fff0a8", 0.3), inside = ramp("#fff8d8", 0.28), hole = ramp("#eccc80", 0.4);
  function build(t, S) {
    S.cyl(0, 0, 0, 17, 20, 27, straw, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return strawD;
      const row = Math.floor(z / 3.4), a = Math.floor(Math.atan2(y, x) * 10 + (row & 1) * 0.5);
      if (z % 3.4 < 0.8) return strawD;
      return (a + row) & 1 ? straw : strawHi;
    });
    S.cyl(0, 0, 17, 19, 27.6, 27.6, cloth, (x, y, z) => (Math.floor(x / 5) + Math.floor(y / 5) & 1 ? clothR : cloth));
    ring(0, 0, 19, 27, 1.8, strawHi, 40);
    const skin = (x, y, z) => { const h = speck(x, y, z, 2.6); return h > 0.87 ? toast : h < 0.16 ? pale : bread; };
    const bun = (x, y, z, r) => S.part(() => S.ell(x, y, z, r, r, r * 0.88, bread, skin));
    bun(-13, -11, 23, 10.5); bun(5, -15, 23, 10); bun(-16, 6, 23, 10); bun(-2, 0, 25, 11);
    bun(14, -3, 22, 10); bun(3, 15, 22, 10.5); bun(-9, 15, 20, 8.5); bun(16, 12, 20, 8.5);
    // 二つに割れる一個
    const u = t % 48;
    const sep = u < 6 ? 0 : u < 20 ? (u - 6) / 14 * 7 : u < 32 ? 7 : u < 42 ? (42 - u) / 10 * 7 : 0;
    const cz = 43;
    for (const d of [-1, 1]) {
      const m = sep * 0.75 * d;
      S.part(() => {
      S.push(null, null, [m, -m, 0]);
      const n = [-d * 0.7071, d * 0.7071, 0];
      S.ell(0, 0, cz, 11.5, 11.5, 10, bread, (x, y, z, nx, ny, nz, isCut) => {
        if (!isCut) return skin(x, y, z);
        const r = Math.hypot(x * 1.414, z - cz);
        if (r > 8.8) return toast;
        return speck(x, z, 0, 2.6) > 0.76 ? hole : inside;
      }, [n[0], n[1], n[2], 0]);
      S.pop();
      });
    }
    if (sep > 1) {
      const k = sep * 0.75;
      for (const [dz, sag] of [[3, 1], [-2, 3], [-6, 1.5]]) {
        S.chain([[-k, k, cz + dz], [0, 0, cz + dz - sag], [k, -k, cz + dz]], sep > 5 ? 0.8 : 1.3, sep > 5 ? 0.8 : 1.3, pale);
      }
    }
    if (sep > 2) { S.steam([0, 0, 54], t, 0, 8); S.steam([-6, 2, 52], t, 12, 9); }
    else { S.steam([-14, 2, 36], t, 4, 18); S.steam([10, -14, 36], t, 16, 18); }
    if (t % 16 < 8) S.spark([-18, 10, 38], 2, C("#fff8c0"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pao_de_queijo_iso;
}
]);
