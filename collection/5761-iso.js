window.pixelBatch("5761-iso",[
function(){
const card_catalog_iso = (() => {
  // 図書の目録カード棚　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 60, EDGE = 3, ZM = 0.77;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c47a45", 0.55), woodD = ramp("#9c5434"), woodL = ramp("#e3a566", 0.5), hole = flat("#4a2320"), brass = ramp("#cf8d1e"), label = ramp("#fff0de", 0.3);
  const card = ramp("#fffaf2", 0.3), card2 = ramp("#e6eefc", 0.35), tabs = ["#ec3d3c", "#ffcb3d", "#72c24e", "#6fbcf0"].map(c => ramp(c)), ink = hex("#8893b6");
  const bookR = ramp("#d02432"), bookB = ramp("#3f86d6"), pot = ramp("#e06a22"), leaf = ramp("#3a9a4c"), leafH = ramp("#72c24e"), sp = hex("#ffcb3d"), pageC = ramp("#fff0de", 0.3);
  const drawer = (S, x, y, z) => {
    S.box(x, y, z, 7, 0.8, 5.2, woodL);
    S.box(x, y + 1, z + 1.6, 3.6, 0.4, 2, brass);
    S.box(x, y + 1.5, z + 1.6, 2.6, 0.3, 1.1, label);
    S.box(x, y + 1.4, z - 2.4, 1.6, 0.8, 1, brass);
  };
  function base(S) {
    for (const [x, y] of [[-21, -8], [21, -8], [-21, 8], [21, 8]]) S.box(x, y, 4, 2.2, 2.2, 4, woodD);
    S.box(0, 0, 25, 24, 11, 17, wood);
    S.box(0, 0, 43.4, 26, 13, 1.8, woodL);
    S.box(0, 0, 8.6, 25, 12, 1.2, woodD);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
      const x = -15.4 + c * 15.4, z = 36.2 - r * 11;
      S.box(x, 11.2, z, 7.4, 0.3, 5.3, hole);
      if (!(r === 1 && c === 1)) drawer(S, x, 11.6, z);
    }
    // 棚の上の本と鉢植え
    S.box(-13, -2, 47, 8, 6, 1.8, bookB);
    S.box(-13, -2, 50.4, 7, 5.4, 1.6, bookR);
    S.box(-13, 3.7, 50.4, 6.4, 0.3, 0.8, pageC);
    S.cyl(13, -3, 45, 52, 3.4, 4.6, pot);
    for (const [x, y, z, r, m] of [[10, -3, 55, 3.4, leaf], [16, -3, 56, 3.2, leaf], [13, -1, 58, 3.6, leafH], [13, -5, 61, 2.8, leafH]]) S.ell(x, y, z, r, r, r * 1.2, m);
  }
  function build(f, S) {
    const o = f < 30 ? 1 : f < 36 ? (36 - f) / 6 : f < 42 ? 0 : (f - 41) / 7;
    const d = o * 17, fy = 11.6 + d;
    if (d > 1) {
      S.box(0, 11 + d / 2, 21, 6.4, d / 2, 2.2, woodD);
      for (const s of [-1, 1]) S.box(s * 6, 11 + d / 2, 24, 0.8, d / 2, 3, woodD);
      for (let k = 0; k < 4; k++) {
        const wave = f < 30 ? Math.sin(Math.PI * 2 * f / 16 - k * 1.6) * 3 : 0;
        const up = o * (17 - k * 3.4 + wave);
        const y = 11.6 + d * (k + 0.6) / 4.8;
        if (up > 1) {
          const x = (k - 1.5) * o * 1.6, z = 23 + up;
          S.box(x, y, 23 + up / 2, 5.2, 0.7, up / 2, k % 2 ? card2 : card);
          S.box(x - 3 + k * 2, y, z + 1.2, 1.8, 0.7, 1.4, tabs[k]);
          S.line([x - 3.4, y + 0.9, z - 2.4], [x + 3.4, y + 0.9, z - 2.4], ink, 2);
        }
      }
    }
    drawer(S, 0, fy, 25.2);
    if (o === 1 && f < 30) {
      const a = S.P(-4, -2, 66), b = S.P(8, 4, 58);
      S.spark(a[0] - 8, a[1] + 1, f % 8 < 4 ? 2 : 1, sp);
      S.spark(b[0] + 16, b[1] - 3, f % 8 < 4 ? 1 : 2, sp);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return card_catalog_iso;
},
function(){
const jaljeera_iso = (() => {
  // 香辛料のジャルジーラ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 58, EDGE = 4, ZM = 0.75;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const clay = ramp("#b4613a", 0.55), clayL = ramp("#d98e68", 0.45), clayD = ramp("#733828"), inner = ramp("#4a2320"), drink = ramp("#5f9a3c", 0.45), drinkL = ramp("#8cbf4a", 0.4), drinkD = ramp("#3a7a3a");
  const mat = ramp("#a3162a"), matG = ramp("#ffcb3d"), mint = ramp("#3a9a4c"), mintL = ramp("#72c24e"), stem = ramp("#1f6e4a"), boondi = ramp("#ffcb3d", 0.45), boondiD = ramp("#e06a22"), lemon = ramp("#ffcb3d"), pulp = ramp("#fff09a", 0.3);
  const dotC = hex("#fff0de"), vein = hex("#1f6e4a"), seg = hex("#fffaf2"), bubC = hex("#bde66a"), drop = hex("#c2ecff"), dropD = hex("#6fbcf0"), splash = hex("#c2ecff");
  function base(S) {
    S.cyl(0, 0, -4, -1, 27, 27, mat);
    for (let k = 0; k < 20; k++) { const a = k * Math.PI / 10; S.ell(Math.cos(a) * 23.5, Math.sin(a) * 23.5, -0.8, 1.3, 1.3, 0.5, matG); }
    // 素焼きの杯
    S.cyl(0, 0, -1, 3, 12, 11, clayD);
    S.cyl(0, 0, 3, 33, 13, 20, clay, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx) * 180 / Math.PI;
      if (lz > 14 && lz < 16) return clayD;
      if (lz > 16 && lz < 17.4) return clayL;
      const u = ((a + 360) % 30) - 15;
      if (lz > 6.5 && lz < 12.5 && Math.abs(u) / 5 + Math.abs(lz - 9.5) / 3 < 1) return clayL;
      return clay;
    });
  }
  function build(f, S) {
    const t = f / 48;
    // 口の内側と飲み物
    S.cyl(0, 0, 32.6, 33.4, 19.4, 19.4, inner);
    S.cyl(0, 0, 33, 34, 17.6, 17.6, drink, (lx, ly) => {
      const d = Math.hypot(lx + 4, ly - 2);
      if (d < 9) return drinkL;
      if (Math.hypot(lx, ly) > 15.6) return drinkD;
      return drink;
    });
    const lip = [];
    for (let k = 0; k <= 40; k++) { const a = k * Math.PI / 20; lip.push([Math.cos(a) * 19.4, Math.sin(a) * 19.4, 34]); }
    S.chain(lip, 2, 2, clayL, 1.2);
    // レモンの輪切り
    S.rod([13, -15.6, 40], [14.2, -14.4, 40], 8.4, 8.4, lemon, null, false);
    S.rod([14.2, -14.4, 40], [14.6, -14, 40], 6.4, 6.4, pulp, null, false);
    for (let k = 0; k < 6; k++) { const a = k * 1.047; S.line([15, -13.6, 40], [15 + Math.cos(a) * 4, -13.6 - Math.cos(a) * 4, 40 + Math.sin(a) * 5.6], seg, 6); }
    // ミント
    const sw = Math.sin(Math.PI * 2 * t) * 1.2;
    S.rod([-8, -6, 33], [-12, -8, 47], 1, 1, stem);
    S.ell(-15 + sw, -4, 43, 4.6, 6.4, 2.6, mint);
    S.ell(-12 + sw * 0.6, -9, 51, 4.6, 4.6, 6, mintL);
    S.ell(-6 + sw, -13, 44, 6.4, 4.6, 2.6, mint);
    for (const [a, b] of [[[-15 + sw, -8, 45], [-15 + sw, 1, 45]], [[-12 + sw * 0.6, -9, 47], [-12 + sw * 0.6, -9, 56]]]) S.line(a, b, vein, 5);
    // 浮かぶ揚げ粒
    const fl = [[-2, 9], [8, -3], [11, 7], [2, -1], [-9, 6], [4, 13]];
    fl.forEach(([x, y], k) => S.ell(x, y, 34.8 + Math.sin(Math.PI * 2 * t * 3 + k * 1.7), 2.6, 2.6, 2.3, k % 3 === 2 ? boondiD : boondi));
    // 落ちてくる揚げ粒
    for (let k = 0; k < 4; k++) {
      const p = (t * 2 + k * 0.25) % 1;
      const x = [-3, 8, 2, 11][k], y = [6, -1, -3, 6][k];
      if (p < 0.85) S.ell(x, y, 65 - p * p * 40, 2.6, 2.6, 2.6, k % 2 ? boondiD : boondi);
      else {
        const q = S.P(x, y, 36);
        S.sline(q[0] - 3, q[1] - 1, q[0] - 4, q[1] - 3, splash);
        S.sline(q[0] + 3, q[1] - 1, q[0] + 4, q[1] - 3, splash);
      }
    }
    // 泡と水滴
    for (let k = 0; k < 6; k++) {
      const p = (t * 3 + k * 0.17) % 1;
      const q = S.P(Math.cos(k * 1.1) * 12, Math.sin(k * 1.1) * 12, 34 + Math.sin(p * Math.PI) * 2.6);
      if (p < 0.7) { S.dot(q[0], q[1], bubC); if (p > 0.2 && p < 0.5) { S.dot(q[0] + 1, q[1], WHITE); S.dot(q[0], q[1] - 1, bubC); } }
    }
    for (const [a, z, o] of [[1.9, 29, 0], [0.5, 27, 0.5], [1.1, 17, 0.3]]) {
      const dy = ((t * 2 + o) % 1) * 6, r = 13.4 + (z - 3) * 7 / 30, q = S.P(Math.cos(a) * r, Math.sin(a) * r, z);
      S.dot(q[0], q[1] + dy, drop); S.dot(q[0], q[1] + dy - 1, dropD);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jaljeera_iso;
},
function(){
const straw_rocket_iso = (() => {
  // 吹いて飛ばすストローロケット　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37, OY = 56, EDGE = 4, ZM = 0.61;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const straw = ramp("#3f86d6", 0.5), strawL = ramp("#9fd8ff", 0.35), mouth = ramp("#1d2f6b"), body = ramp("#fffaf2", 0.3), nose = ramp("#ec3d3c"), fin = ramp("#d02432"), band = ramp("#ffcb3d"), glass = ramp("#6fbcf0"), rimW = ramp("#2a55a8");
  const mat = ramp("#72c24e"), matD = ramp("#3a9a4c");
  const air = ramp("#c2ecff", 0.3), trail = hex("#3f86d6"), trailD = hex("#1d2f6b"), wind = hex("#6fbcf0"), dust = hex("#b9c4de"), dustD = hex("#8893b6"), fx = hex("#e6eefc");
  const S0 = [-26, 14, 4], S2 = [-8, -2, 22];
  const dir = [S2[0] - S0[0], S2[1] - S0[1], S2[2] - S0[2]], L = Math.hypot(...dir), U = dir.map(v => v / L);
  function base(S) {
    S.box(0, -2, -3, 28, 18, 2, matD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? mat : matD));
    S.rod(S0, S2, 4.6, 4.6, straw, (lx, ly, lz) => ((lz % 8) < 2 ? strawL : straw), false);
    S.rod(S2, S2.map((v, i) => v + U[i] * 1.2), 3, 3, mouth, null, false);
  }
  const at = q => [-6 + 24 * q, -4 - 14 * q, 26 + 42 * Math.sin(q * Math.PI * 0.82) - 45 * q * q];
  function build(f, S) {
    const t = (f + 30) % 48;
    const rocket = (pos, d) => {
      S.aim(pos, d);
      S.cyl(0, 0, -8, 9, 5.6, 5.6, body, (lx, ly, lz) => (lz < -3.5 && lz > -6 ? band : body));
      S.cyl(0, 0, 9, 17, 5.6, 0.3, nose);
      for (const [a, b] of [[1, 0], [-0.5, 0.87], [-0.5, -0.87]]) {
        for (let k = 0; k < 5; k++) S.ball([a * (6 + k * 1.3), b * (6 + k * 1.3), -5 - k * 1.3], 2.6 - k * 0.3, fin);
      }
      for (const [a, b] of [[1, 0], [0, 1], [0.7, 0.7]]) S.ball([a * 5, b * 5, 2.5], 1.8, glass);
      S.aim();
    };
    // 息の波
    if (t < 16) {
      const q = t / 15, p = S0.map((v, i) => v + dir[i] * q);
      S.ball(p, 6, air);
      const s = S.P(...S0), k = t % 4;
      S.sline(s[0] - 7 + k, s[1] - 3 - k * 0.5, s[0] - 4 + k, s[1] - 5 - k * 0.5, wind);
      S.sline(s[0] + 1 + k, s[1] + 8 - k, s[0] + 4 + k, s[1] + 6 - k, wind);
    }
    const dots = (from, to, step) => {
      for (let s = from; s > to; s -= step) {
        const p = S.P(...at(s));
        for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) S.dot(p[0] + a, p[1] + b, a + b < 2 ? trail : trailD);
      }
    };
    const tang = q => { const a = at(Math.max(0, q - 0.03)), b = at(Math.min(1, q + 0.03)); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
    if (t < 16) {
      const sq = t > 11 ? (t % 2) * 0.8 : 0;
      rocket(S2.map((v, i) => v + U[i] * (2 + sq)), U);
    } else if (t < 40) {
      const q = (t - 16) / 24;
      dots(q - 0.15, 0, 0.07);
      const p = at(q), d = tang(q), m = q < 0.15 ? q / 0.15 : 1;
      rocket(p, d.map((v, i) => v / Math.hypot(...d) * m + U[i] * (1 - m)));
    } else {
      rocket([18, -18, 6], [0.8, -0.4, -0.25 + (t < 43 ? (t % 2) * 0.15 : 0)]);
      dots(0.86 - (t - 40) * 0.09, 0, 0.07);
      if (t < 44) {
        const a = S.P(8, -12, 1), b = S.P(24, -24, 1);
        S.puff(a[0] - (t - 40), a[1] + 1, 2.4, dust, dustD);
        S.puff(b[0] + (t - 40), b[1] + 1, 2.4, dust, dustD);
      }
    }
    if (t >= 16 && t < 22) {
      const r = t - 16, a = S.P(S2[0], S2[1], S2[2]);
      S.puff(a[0] - 7 - r, a[1] - r, 2.6 - r * 0.3, fx, dust);
      S.puff(a[0] + 8 + r, a[1] + 4 + r * 0.5, 2.6 - r * 0.3, fx, dust);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return straw_rocket_iso;
},
function(){
const wheelchair_basket_iso = (() => {
  // 車いすバスケのシュート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 54, EDGE = 4, ZM = 0.69;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const court = ramp("#e3a566", 0.45), courtD = ramp("#9c5434"), tire = ramp("#3a2b47"), rimC = ramp("#b9c4de"), red = ramp("#ec3d3c"), jersey = ramp("#d02432"), white = ramp("#fffaf2", 0.3);
  const pants = ramp("#2a55a8"), shoe = ramp("#733828"), skin = ramp("#f4b78a", 0.4), hair = ramp("#733828"), band = ramp("#ffcb3d"), frame = ramp("#8893b6"), seat = ramp("#2e3346");
  const ball = ramp("#e06a22", 0.5), board = ramp("#e6eefc", 0.35), post = ramp("#545c76"), hoop = ramp("#ec3d3c");
  const K = hex("#251728"), seam = hex("#4a2320"), net = hex("#e6eefc"), netD = hex("#8893b6"), spoke = hex("#8893b6"), spokeL = hex("#e6eefc"), sp = hex("#ffcb3d"), spD = hex("#cf8d1e"), act = hex("#e06a22"), linew = hex("#fff0de");
  const HX = 23, HZ = 41;
  function base(S) {
    S.box(0, 0, -2, 31, 18, 2, courtD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? court : courtD));
    S.line([6, -18, 0.3], [6, 18, 0.3], linew, 1);
    for (let k = -6; k < 6; k++) { const a = k * Math.PI / 12 + Math.PI, b = a + Math.PI / 12; S.line([30 + Math.cos(a) * 15, Math.sin(a) * 15, 0.3], [30 + Math.cos(b) * 15, Math.sin(b) * 15, 0.3], linew, 1); }
    // ゴール
    S.box(32, -2, 19.5, 1.6, 1.6, 19.5, post);
    // 透明な板は枠だけにして、奥の輪が見えるようにする
    for (const [a, b] of [[[30, -12, 39], [30, 8, 39]], [[30, 8, 39], [30, 8, 56]], [[30, 8, 56], [30, -12, 56]], [[30, -12, 56], [30, -12, 39]]]) S.rod(a, b, 1.1, 1.1, board);
    S.line([30, -6, 42], [30, 2, 42], red[2], 3); S.line([30, -6, 50], [30, 2, 50], red[2], 3);
    S.line([30, -6, 42], [30, -6, 50], red[2], 3); S.line([30, 2, 42], [30, 2, 50], red[2], 3);
  }
  function build(f, S) {
    const t = (f + 14) % 48, throwing = t >= 8, up = throwing && t < 40;
    const roll = f * Math.PI / 12, dx = Math.sin(Math.PI * 2 * f / 48) * 1.4;
    const x = -17 + dx;
    const wheel = (y, col) => {
      const c = [x, y, 13], ring = (r, th, m) => {
        const pts = [];
        for (let k = 0; k <= 24; k++) { const a = k * Math.PI / 12; pts.push([c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r]); }
        S.chain(pts, th, th, m, 1.3);
      };
      ring(12, 1.6, tire);
      ring(9.4, 0.8, col);
      for (let k = 0; k < 6; k++) { const a = roll + k * Math.PI / 3; S.line(c, [c[0] + Math.cos(a) * 9, c[1], c[2] + Math.sin(a) * 9], k % 3 === 0 ? spokeL : spoke, 1); }
      S.ball(c, 2.4, band);
    };
    wheel(-11, rimC);
    // 座面と脚
    S.box(x + 1, 0, 14, 8, 8, 1.6, seat);
    S.box(x - 7.4, 0, 21, 1.2, 8, 7, seat);
    for (const s of [-1, 1]) {
      S.rod([x, s * 4, 18], [x + 13, s * 4, 19], 3.8, 3.2, pants);
      S.rod([x + 13, s * 4, 19], [x + 17, s * 3.6, 7], 3, 2.4, pants);
      S.ell(x + 19, s * 3.6, 6, 4, 2.6, 2.2, shoe);
      S.rod([x + 9, s * 7, 12], [x + 19, s * 3, 4], 1, 1, frame);
    }
    S.box(x + 18, 0, 3.4, 4, 7, 0.8, frame);
    S.ball([x + 20, 0, 2], 2, tire);
    // 胴と頭
    S.rod([x - 2, 0, 18], [x, 0, 31], 6.4, 7.4, jersey);
    S.box(x + 6.6, 0, 26, 0.9, 3, 1, white);
    const hd = [x + 2, 0, 42];
    S.ell(hd[0], hd[1], hd[2], 8, 8, 8, skin);
    S.ell(hd[0] - 2, hd[1], hd[2] + 1.6, 8.2, 8.6, 7.8, hair);
    S.cyl(hd[0], hd[1], hd[2] + 3.4, hd[2] + 5.6, 8.4, 7.8, band, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? null : band));
    S.ell(hd[0], hd[1], hd[2] + 5.4, 8, 8, 3.4, hair);
    S.ell(hd[0] - 0.5, hd[1] + 7.8, hd[2] - 0.6, 2, 1.4, 2.4, skin);
    const e1 = S.P(hd[0] + 7, hd[1] + 4, hd[2]), m = S.P(hd[0] + 7, hd[1] + 3, hd[2] - 4);
    S.stamp(e1[0], e1[1], ["WK", "KK"], { K, W: WHITE });
    S.stamp(m[0], m[1], up ? ["m", "m"] : ["mm"], { m: seam });
    // 腕
    for (const s of [-1, 1]) {
      const sh = [x, s * 7.4, 30];
      const el = up ? [x + 8, s * 8, 34] : [x + 3, s * 10, 22];
      const hand = up ? [x + 13, s * 4, 46] : [x + 11, s * 5, 28];
      S.rod(sh, el, 3, 2.6, s > 0 ? skin : skin);
      S.ball(sh, 3.8, jersey);
      S.rod(el, hand, 2.6, 2, skin);
      S.ball(hand, 2.6, skin);
    }
    wheel(11, red);
    // 球（放物線を描いて輪を通り、手元へ戻る）
    const R = 6.4;
    const hands = [x + 15, 0, 29], top = [x + 15, 0, 49];
    let b;
    if (!throwing) b = hands;
    else if (t < 32) {
      const q = (t - 8) / 24;
      b = [top[0] + (HX - top[0]) * q, 0, top[2] + (HZ + 7 - top[2]) * q + Math.sin(q * Math.PI) * 14];
    } else if (t < 40) b = [HX, 0, HZ + 7 - (t - 32) * 4.6];
    else {
      const q = (t - 40) / 8;
      b = [HX + (hands[0] - HX) * q, 0, 8.8 + (hands[2] - 8.8) * q + Math.sin(q * Math.PI) * 8];
    }
    S.ell(b[0], b[1], b[2], R, R, R, ball, (lx, ly, lz) => (Math.abs(lz - b[2]) < 0.8 || Math.abs((lx - b[0]) - (ly - b[1])) < 1 ? flat("#4a2320") : ball));
    // 輪と網
    const rimPts = [];
    for (let k = 0; k <= 24; k++) { const a = k * Math.PI / 12; rimPts.push([HX + Math.cos(a) * 7.6, Math.sin(a) * 7.6, HZ]); }
    S.chain(rimPts, 1, 1, hoop, 1);
    const sh = t >= 32 && t < 40 ? (f % 2) * 2 - 1 : 0;
    for (let k = 0; k < 10; k++) {
      const a = k * Math.PI / 5, p = [HX + Math.cos(a) * 7.4, Math.sin(a) * 7.4, HZ - 1];
      for (const d of [-1, 1]) S.line(p, [HX + Math.cos(a + d * 0.45) * 4.6 + sh, Math.sin(a + d * 0.45) * 4.6, HZ - 10], k % 2 ? net : netD, 1.5);
    }
    for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5; S.line([HX + Math.cos(a) * 4.6 + sh, Math.sin(a) * 4.6, HZ - 10], [HX + Math.cos(a + Math.PI / 5) * 4.6 + sh, Math.sin(a + Math.PI / 5) * 4.6, HZ - 10], netD, 1.5); }
    if (t >= 33 && t < 39) { const p = S.P(HX, 0, 62); S.spark(p[0] - 6, p[1], t % 2 ? 3 : 2, sp, spD); }
    if (throwing && t < 20) {
      const p = S.P(x + 6, 0, 56);
      S.sline(p[0] - 1, p[1] - 1, p[0] + 2, p[1] - 4, act);
      S.sline(p[0] - 8, p[1], p[0] - 8, p[1] - 3, act);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return wheelchair_basket_iso;
},
function(){
const gazpacho_iso = (() => {
  // 冷製トマトスープのガスパチョ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 52, EDGE = 3, ZM = 0.76;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const plate = ramp("#e6eefc", 0.35), plateD = ramp("#b9c4de"), glass = ramp("#bfe6f5", 0.35), glassD = ramp("#6fbcf0"), soup = ramp("#e8502a", 0.45), soupL = ramp("#ff7a32", 0.4), soupD = ramp("#b8321e"), side = ramp("#c9452a");
  const ice = ramp("#d8f4ff", 0.35), cuc = ramp("#bde66a", 0.45), cucD = ramp("#3a9a4c"), pep = ramp("#d02432"), basil = ramp("#1f6e4a"), basilL = ramp("#72c24e");
  const oil = hex("#ffcb3d"), oil2 = hex("#ff9c32"), shine = hex("#ffffff"), shineD = hex("#c2ecff"), chill = hex("#6fbcf0"), sp = hex("#fff09a");
  function base(S) {
    S.cyl(0, 0, -5, -2, 29, 31, plate);
    S.cyl(0, 0, -2, -1.4, 26, 26, plateD);
    // 硝子の鉢（下は中のスープが透けて見える）
    S.cyl(0, 0, -1.4, 2, 12, 13, glass);
    S.cyl(0, 0, 2, 17, 15, 27, side, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx) * 180 / Math.PI;
      if (lz > 15) return glass;
      if (a > 100 && a < 112 && lz > 5) return flat("#ffffff");
      if (a > 116 && a < 121 && lz > 8) return flat("#c2ecff");
      if (a > -24 && a < -16 && lz > 6) return flat("#ffb198");
      if (lz < 4) return soupD;
      return side;
    });
    S.cyl(0, 0, 17, 20, 27, 28.4, glass);
  }
  function build(f, S) {
    const t = f / 48, Z = 21;
    S.cyl(0, 0, 19.6, 20.4, 26, 26, soup, (lx, ly) => {
      const r = Math.hypot(lx, ly), a = Math.atan2(ly, lx);
      const s = (((a - r * 0.19 - Math.PI * 2 * t) / (Math.PI * 2) * 3) % 1 + 1) % 1;
      if (r > 23.6) return soupD;
      if (r > 5 && r < 21 && s < 0.07) return flat("#ffcb3d");
      if (r > 5 && r < 21 && s < 0.13) return flat("#ff9c32");
      return r < 14 ? soupL : soup;
    });
    const lip = [];
    for (let k = 0; k <= 56; k++) { const a = k * Math.PI / 28; lip.push([Math.cos(a) * 27.4, Math.sin(a) * 27.4, 21.6]); }
    S.chain(lip, 1.5, 1.5, glass, 1.1);
    for (let k = 0; k < 7; k++) { const a = 1.9 + k * 0.09; S.line([Math.cos(a) * 28.6, Math.sin(a) * 28.6, 22.4], [Math.cos(a + 0.09) * 28.6, Math.sin(a + 0.09) * 28.6, 22.4], shine, 4); }
    // 氷（回りながら浮かぶ）
    for (let k = 0; k < 3; k++) {
      const a = Math.PI * 2 * (t + k / 3), p = [Math.cos(a) * 13, Math.sin(a) * 13, Z + 1.5];
      S.rot(Rz(a * 1.0 + k), p, [0, 0, 0]);
      S.box(p[0], p[1], p[2], 4.6, 4.6, 3.6, ice);
      S.line([p[0] - 3, p[1] + 1, p[2] + 3.8], [p[0] + 1, p[1] - 3, p[2] + 3.8], shine, 2);
      S.rot();
    }
    for (let k = 0; k < 6; k++) {
      const a = Math.PI * 2 * (t + k / 6 + 0.09), r = k % 2 ? 19.5 : 8, p = [Math.cos(a) * r, Math.sin(a) * r, Z + 0.6];
      if (k % 2) {
        S.rot(Rz(a + k), p, [0, 0, 0]);
        S.box(p[0], p[1], p[2], 2.6, 2.6, 2.2, cuc, (lx, ly, lz, nx) => (Math.abs(nx) > 0.5 ? cucD : cuc));
        S.rot();
      } else {
        S.rot(Rz(a * 2 + k), p, [0, 0, 0]);
        S.box(p[0], p[1], p[2], 2.3, 2.3, 1.8, pep);
        S.rot();
      }
    }
    // バジル
    S.ell(-1, 1, Z + 1, 5.6, 3, 1.6, basil);
    S.ell(2, -3, Z + 2.4, 2.6, 4.4, 1.4, basilL);
    if (f % 24 < 8) { const p = S.P(-20, 20, 22); S.spark(p[0] + 3, p[1], f % 24 < 4 ? 2 : 1, shine); }
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const q = S.P(0, 0, 40), x = q[0] + [-20, -2, 20][k], y = q[1] + [3, -5, 1][k] - p * 8;
      S.sline(x, y - 1, x, y + 1, chill); S.sline(x - 1, y, x + 1, y, chill);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gazpacho_iso;
},
function(){
const laser_engraver_iso = (() => {
  // 卓上レーザー彫刻機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 57, EDGE = 4, ZM = 0.74;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const baseC = ramp("#8893b6"), baseT = ramp("#b9c4de", 0.45), foot = ramp("#2e3346"), hoodF = ramp("#e06a22", 0.45), hoodB = ramp("#b4501c"), hoodL = ramp("#ff9c32"), bed = ramp("#4a2320"), wood = ramp("#e3a566", 0.4), woodS = ramp("#c47a45");
  const rail = ramp("#b9c4de"), head = ramp("#545c76"), lens = ramp("#2e3346"), green = ramp("#3a9a4c"), greenL = ramp("#72c24e"), knob = ramp("#d02432"), dark = flat("#2e3346");
  const burn = hex("#4a2320"), grain = hex("#c47a45"), laser = hex("#ec3d3c"), laserL = hex("#ff9a8a"), spk = hex("#fff09a"), spk2 = hex("#ffcb3d"), smoke = hex("#e6eefc"), smoke2 = hex("#b9c4de"), smokeE = hex("#8893b6"), glare = hex("#ffc46a");
  const BZ = 13;
  const star = [];
  for (let k = 0; k <= 10; k++) {
    const a = -Math.PI * 0.75 + k * Math.PI / 5, r = k % 2 ? 5 : 11.6;
    star.push([Math.cos(a) * r - 1, Math.sin(a) * r]);
  }
  function base(S) {
    for (const [x, y] of [[-21, -17], [21, -17], [-21, 17], [21, 17]]) S.box(x, y, 1, 2.4, 2.4, 1.4, foot);
    S.box(0, 0, 7, 25, 21, 5, baseC, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? baseT : baseC));
    S.box(0, 0, 12.2, 22, 17, 0.4, bed);
    S.box(-1, 0, 13, 17, 14, 1, wood);
    for (const y of [-9, -3, 4, 10]) S.line([-17, y, 14.2], [15, y, 14.2], grain, 1);
    // 覆い（奥の二面と手前の枠だけにして中を見せる）
    S.box(-23.5, 0, 27, 1.5, 21, 15, hoodB);
    S.box(0, -19.5, 27, 25, 1.5, 15, hoodF);
    S.box(23.5, 19.5, 27, 1.5, 1.5, 15, hoodL);
    S.box(23.5, 0, 42, 1.5, 21, 1.5, hoodL);
    S.box(0, 19.5, 42, 25, 1.5, 1.5, hoodL);
    S.box(0, -19.5, 42, 25, 1.5, 1.5, hoodL);
    S.box(-23.5, 0, 42, 1.5, 21, 1.5, hoodL);
    // 操作盤
    S.box(-9, 21.2, 7, 10, 0.4, 2.4, dark);
    S.ell(9, 21.4, 7, 2.4, 1.4, 2.4, knob);
  }
  function build(f, S) {
    const t = f / 48;
    const prog = Math.min(1, ((f + 14) % 48) / 40);
    S.box(-18 + 8 * prog, 21.8, 7, Math.max(0.8, 8 * prog), 0.3, 1.1, greenL);
    S.ell(17, 21.4, 7, 1.8, 1.2, 1.8, f % 8 < 4 ? greenL : green);
    // 焼き模様
    const n = prog * 10;
    for (let k = 0; k < Math.min(10, Math.ceil(n)); k++) {
      const q = Math.min(1, n - k), a = star[k], b = star[k + 1];
      const e = [a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q];
      S.line([a[0], a[1], 14.3], [e[0], e[1], 14.3], burn, 2);
      S.line([a[0] + 0.8, a[1], 14.3], [e[0] + 0.8, e[1], 14.3], burn, 2);
    }
    if (prog >= 1) S.vpr(13.8, 14.3, [2, 4, 6, 8, 0].map(k => star[k + (k % 2 ? 0 : 1)]), woodS);
    // レールと光の頭（左右に走る）
    const hx = -1 + Math.sin(Math.PI * 2 * f / 16) * 11;
    S.box(0, -3, 34, 23, 1.6, 1.6, rail);
    S.box(hx, 0, 33, 4.6, 4.6, 5, head);
    S.box(hx, 4.8, 34, 2, 0.4, 2, f % 4 < 2 ? knob : dark);
    S.cyl(hx, 0, 25.6, 28, 1.6, 2.6, lens);
    const tip = [hx, 1, 14.6];
    S.line([hx, 0, 26], tip, laser, 6);
    S.line([hx + 1, 0, 26], [hx + 1, 1, 14.6], laserL, 6);
    const p = S.P(...tip), s = f % 3;
    S.spark(p[0], p[1], s === 0 ? 2 : 1, spk, spk2);
    S.dot(p[0] - 3 - s, p[1] - 1 - s, spk2);
    S.dot(p[0] + 3 + s, p[1] - 2 + s, spk);
    // 煙
    for (let k = 0; k < 4; k++) {
      const q = (t * 4 + k / 4) % 1;
      const c = S.P(-1 + Math.sin(Math.PI * 2 * t * 3 - q * 2) * 9, 1, 17 + q * 8);
      S.puff(c[0] + q * 4, c[1], 0.8 + q * 1.3, smoke2, smokeE);
    }
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      const c = S.P(8, -12, 45);
      S.puff(c[0] + q * 6 + Math.sin(q * 6), c[1] - q * 7, 1.4 + q * 1.4, smoke, smoke2, smokeE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return laser_engraver_iso;
},
function(){
const sunflower_field_iso = (() => {
  // 一面のひまわり畑　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 47, EDGE = 6, ZM = 0.61;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#733828"), soilD = ramp("#4a2320"), grass = ramp("#3a9a4c"), grassD = ramp("#1f6e4a"), grassL = ramp("#72c24e"), row = ramp("#2a7a42");
  const sky1 = flat("#2a78d0"), sky2 = flat("#4a9ae4"), sky3 = flat("#6fbcf0"), sky4 = flat("#a8dcff"), skyS1 = flat("#2568b8"), skyS2 = flat("#3f86cc"), skyS3 = flat("#5fa4d8"), skyS4 = flat("#8cc4ee");
  const cloud = flat("#ffffff"), cloudS = flat("#d4e4fa"), hill = flat("#3a9a4c"), hillS = flat("#2a7a42");
  const P = { K: hex("#251728"), m: hex("#8a5412"), n: hex("#cf8d1e"), o: hex("#ffcb3d"), p: hex("#fff09a"), f: hex("#4a2320"), g: hex("#733828"), h: hex("#9c5434"), 1: hex("#14453d"), 3: hex("#3a9a4c"), 4: hex("#72c24e") };
  const big = [
    ".....mmm.....",
    "..mm.opo.mm..",
    ".mopmopomoom.",
    ".moopooooonm.",
    "..moohgghom..",
    "mmoohgfgfhoomm".slice(0, 13),
    "mooogfgfggoom",
    "mmnohgfgfhonm",
    "..nnnhgghon..",
    ".nnonnnnnoom.",
    ".mnm.non.mnm.",
    "..mm.nnn.mm..",
    ".....mmm....."
  ];
  const mid = [
    "...mmm...",
    ".mmopomm.",
    ".mooooom.",
    "moohghoom",
    "moogfgoom",
    "mnohghonm",
    ".mnnnnnm.",
    ".mmnnnmm.",
    "...mmm..."
  ];
  const small = [
    "..mmm..",
    ".mopom.",
    "moghgom",
    "mohfhom",
    "mnghgnm",
    ".mnnnm.",
    "..mmm.."
  ];
  const tiny = [
    ".mmm.",
    "mopom",
    "mogom",
    "mnnnm",
    ".mmm."
  ];
  const H = 28;
  const wall = (axis, shadeSet) => (lx, ly, lz) => {
    const u = axis === 0 ? ly : lx;
    const drift = (((u + wall.t + (axis ? 24 : 0)) % 48) + 48) % 48;
    for (const [cu, cz, r] of [[8, 20, 4.4], [13, 21.5, 5.4], [18, 20, 4], [34, 13, 3], [38, 14, 4], [42, 13, 2.8]]) {
      let du = drift - cu; if (du > 24) du -= 48; if (du < -24) du += 48;
      if (du * du + (lz - cz) * (lz - cz) * 1.6 < r * r && lz > (cu < 24 ? 18.5 : 12)) return lz < (cu < 24 ? 20 : 13) ? cloudS : cloud;
    }
    if (lz < 5 + Math.sin(u * 0.2 + axis * 2) * 1.6) return shadeSet === 0 ? hill : hillS;
    const s = shadeSet === 0 ? [sky4, sky3, sky2, sky1] : [skyS4, skyS3, skyS2, skyS1];
    return lz < 9 ? s[0] : lz < 15 ? s[1] : lz < 23 ? s[2] : s[3];
  };
  const plants = [];
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 5; j++) {
      const x = -16 + i * 9.6 + (j % 2) * 2.2, y = -16 + j * 9.6 - (i % 2) * 1.6;
      plants.push([x, y, (x + y + 40) / 80]);
    }
  }
  plants.sort((a, b) => a[0] + a[1] - b[0] - b[1]);
  function base(S) {
    S.box(0, 0, -5, 26, 26, 4, soil, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? grass : lz > -3 ? grassD : ((lx * 7 + ly * 3 + lz * 11) % 13 + 13) % 13 < 2 ? soilD : soil));
    for (let y = -20; y <= 22; y += 9.6) S.line([-25, y - 4, -0.9], [25, y - 4, -0.9], row[2], 0.5);
  }
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48;
    wall.t = -f;
    S.box(-27, -0.5, 13, 1, 26.5, 15, sky2, wall(0, 1));
    S.box(0, -27, 13, 26, 1, 15, sky2, wall(1, 0));
    for (const [x, y, d] of plants) {
      const sway = Math.round(Math.sin(ph - d * 4) * 1.4);
      const rows = d < 0.25 ? tiny : d < 0.5 ? small : d < 0.76 ? mid : big;
      const h = d < 0.25 ? 6 : d < 0.5 ? 8 : d < 0.76 ? 10 : 12;
      const g = S.P(x, y, -1), top = [g[0] + sway, g[1] - Math.round(h * 0.9)];
      S.sline(g[0] - 1, g[1], top[0] - 1, top[1], P[1]);
      S.sline(g[0], g[1], top[0], top[1], P[3]);
      S.sline(g[0] + 1, g[1], top[0] + 1, top[1], P[1]);
      for (const s of [-1, 1]) {
        const ly = g[1] - (s > 0 ? 2 : 4);
        S.sline(g[0] + s, ly, g[0] + s * 4, ly - 2, P[4]);
        S.sline(g[0] + s, ly + 1, g[0] + s * 4, ly - 1, P[3]);
        S.sline(g[0] + s * 2, ly + 1, g[0] + s * 3, ly, P[1]);
      }
      S.stamp(top[0], top[1], rows, P);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sunflower_field_iso;
},
function(){
const tundra_polygons_iso = (() => {
  // 凍土の多角形模様　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 44, EDGE = 4, ZM = 0.61;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const earth = ramp("#733828"), earthD = ramp("#4a2320"), ice = ramp("#9fd8ff", 0.4), iceL = ramp("#e6eefc", 0.35), stone = ramp("#9c5434"), rockG = ramp("#8893b6");
  const mossA = flat("#3a9a4c"), mossB = flat("#1f6e4a"), mossC = flat("#2f8a46"), mossD = flat("#72c24e"), rimM = flat("#9fce55"), moss3 = flat("#cf8d1e");
  const w1 = flat("#2a55a8"), w2 = flat("#3f86d6"), w3 = flat("#c2ecff"), w4 = flat("#ffffff"), frost = flat("#e6eefc"), frost2 = flat("#ffffff"), frost3 = flat("#b9c4de"), iceCrack = flat("#9fd8ff");
  const stem = hex("#1f6e4a"), stem2 = hex("#72c24e"), petal = hex("#fff09a"), snow = hex("#c2ecff"), snow2 = hex("#6fbcf0"), soilLine = hex("#9c5434");
  const seeds = [];
  for (let j = -3; j <= 3; j++) {
    for (let i = -3; i <= 3; i++) {
      const h = ((i * 37 + j * 91) % 7 + 7) % 7, k = ((i * 53 + j * 29) % 5 + 5) % 5;
      seeds.push([i * 17 + (j % 2) * 8.5 + (h - 3) * 0.7, j * 15 + (k - 2) * 0.9]);
    }
  }
  function cell(x, y) {
    let a = 1e9, b = 1e9, id = 0;
    for (let k = 0; k < seeds.length; k++) {
      const d = Math.hypot(x - seeds[k][0], y - seeds[k][1]);
      if (d < a) { b = a; a = d; id = k; } else if (d < b) b = d;
    }
    return [b - a, id];
  }
  // 平原の模様はあらかじめ表にしておく
  const G = 29, table = [];
  for (let y = -G; y <= G; y++) for (let x = -G; x <= G; x++) table.push(cell(x, y));
  function base() {}
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48;
    const cover = 0.5 - 0.5 * Math.cos(ph + 1.6), edge = -40 + cover * 80;
    S.box(0, 0, -7, 27, 27, 7, earth, (lx, ly, lz, nx, ny, nz) => {
      const isTop = nz > 0.5;
      const along = isTop ? 0 : Math.abs(nx) > 0.5 ? ly : lx;
      if (!isTop) {
        const u = lz + Math.sin(along * 0.45) * 1.2;
        if (u > -2) return mossB;
        if (u > -4.5) return earth;
        if (u > -7) return iceL;
        if (u > -8) return ice;
        return ((Math.round(along) * 5 + Math.round(lz) * 7) % 13 + 13) % 13 < 2 ? stone : u < -11 ? earthD : earth;
      }
      const x = Math.max(-G, Math.min(G, Math.round(lx))), y = Math.max(-G, Math.min(G, Math.round(ly)));
      const [gap, id] = table[(y + G) * (2 * G + 1) + x + G];
      const fr = lx + Math.sin(ly * 0.5) * 3 + Math.sin(lx * 0.4) * 2 < edge;
      const n = ((x * 7 + y * 13) % 11 + 11) % 11;
      if (gap < 1.7) {
        if (fr) return iceCrack;
        const w = (((x + y * 0.6 - f * 1.5) % 20) + 20) % 20;
        return w < 2 ? w4 : w < 5 ? w3 : gap < 0.8 ? w1 : w2;
      }
      if (gap < 3.6) return fr ? frost2 : n < 2 ? mossD : rimM;
      if (fr) return n === 0 ? frost2 : n === 1 ? frost3 : frost;
      return n === 0 ? mossD : n === 1 ? mossB : n === 2 && id % 3 === 0 ? moss3 : id % 4 === 1 ? mossC : mossA;
    });
    S.ell(-20, 14, 0, 4, 3.4, 2.6, rockG);
    S.ell(16, -18, 0, 3, 3, 2, rockG);
    for (const [x, y, o] of [[-16, -12, 0], [15, 8, 2], [-6, 17, 4], [6, -15, 1]]) {
      const s = Math.sin(ph * 2 + o) * 1.4;
      S.line([x, y, 0], [x + s, y - s, 6], stem, 2);
      S.line([x + 1.6, y, 0], [x + 3 + s, y - s, 5], stem2, 2);
      S.ball([x + s, y - s, 7.4], 2, frost2);
      const p = S.P(x + 3 + s, y - s, 6);
      S.dot(p[0], p[1], petal);
    }
    const top = S.P(0, 0, 0);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 + k * 0.29) % 1;
      const x = top[0] - 27 + k * 9 + Math.sin(p * 8 + k) * 2, y = top[1] - 33 + p * 18 + (k % 3) * 3;
      S.dot(x, y, snow);
      if (k % 2 === 0) { S.dot(x - 1, y, snow2); S.dot(x + 1, y, snow2); S.dot(x, y - 1, snow2); S.dot(x, y + 1, snow2); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tundra_polygons_iso;
},
function(){
const revolving_lantern_iso = (() => {
  // 影が巡る走馬灯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 61, EDGE = 5, ZM = 0.81;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const woodC = ramp("#733828"), woodL = ramp("#c47a45"), roofC = ramp("#4a2320"), roofL = ramp("#9c5434"), gold = ramp("#ffcb3d", 0.45), red = ramp("#d02432"), redD = ramp("#a3162a");
  const glowP = flat("#fff09a"), glow1 = flat("#ffcb3d"), glow2 = flat("#ffb04a"), glow3 = flat("#ff9c32"), shadeR = flat("#e06a22"), shadeR2 = flat("#c4501c");
  const sil = flat("#4a2320"), sil2 = flat("#38181c");
  const flick = hex("#ffc46a");
  const horse = [
    "............##....",
    "...........####...",
    "..........######..",
    "..........###.###.",
    ".##......####.....",
    "###.#########.....",
    "#.###########.....",
    "..###########.....",
    "..##########......",
    "..###....####.....",
    ".##.##...##..##...",
    ".#...##..#....##..",
    "##...#...##......."
  ];
  const boat = [
    "........#.........",
    "........##........",
    "......#.###.......",
    ".....##.####......",
    "....###.#####.....",
    "...####.######....",
    "..#####.#######...",
    "........#.........",
    "##################",
    ".################.",
    "..##############..",
    "...############...",
    ".................."
  ];
  const R = 19, AP = R * Math.cos(Math.PI / 6);
  const hexa = r => [0, 1, 2, 3, 4, 5].map(k => { const a = k * Math.PI / 3 + Math.PI / 12; return [Math.cos(a) * r, Math.sin(a) * r]; });
  function base(S) {
    // 台
    S.vpr(0, 3, hexa(R + 3), roofC);
    S.vpr(3, 8, hexa(R + 1), woodC);
    S.vpr(8, 10, hexa(R + 2.6), woodL);
    // 屋根
    S.vpr(40, 43, hexa(R + 5), roofL);
    for (let k = 0; k < 6; k++) S.vpr(43 + k * 1.8, 45 + k * 1.8, hexa(R + 2 - k * 2.6), k % 2 ? roofC : woodC);
    S.cyl(0, 0, 53, 56, 4.4, 3.6, gold);
    const ring = [];
    for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8; ring.push([Math.cos(a) * 3, -Math.cos(a) * 3, 59 + Math.sin(a) * 3.4]); }
    S.chain(ring, 1.1, 1.1, gold, 1);
    for (const p of hexa(R + 0.4)) S.rod([p[0], p[1], 10], [p[0], p[1], 40], 1.4, 1.4, woodC, null, false);
    for (const p of hexa(R + 5.4)) S.ball([p[0], p[1], 41], 2, gold);
  }
  function build(f, S) {
    const fl = [0, 1, 0, 0, 1, 1, 0, 1][Math.floor(f / 2) % 8];
    // 紙の胴（影絵が一周する）
    S.vpr(10, 40, hexa(R), glow2, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return glow3;
      const u = ((Math.atan2(ly, lx) / (Math.PI * 2) * 96 - f * 1 + 960) % 48 + 48) % 48;
      const row = Math.floor((31 - lz) / 1.3);
      const dim = nx > 0.6;
      if (row >= 0 && row < 13) {
        const m = Math.floor(u);
        if ((m >= 3 && m < 21 && horse[row][m - 3] === "#") || (m >= 27 && m < 45 && boat[row][m - 27] === "#")) return dim ? sil2 : sil;
      }
      if (lz < 13.5 || lz > 37) return dim ? shadeR2 : shadeR;
      const d = Math.hypot(Math.atan2(ly, lx) * 18 - 14, (lz - 24) * 1.2) - (fl ? 2 : 0);
      if (dim) return d < 14 ? glow3 : shadeR;
      return d < 9 ? glowP : d < 16 ? glow1 : d < 23 ? glow2 : glow3;
    });
    // 房
    const sw = Math.sin(Math.PI * 2 * f / 48) * 2.4;
    for (const [x, y] of [[-14, 19.5], [22, -8]]) {
      S.line([x, y, 40], [x + sw * 0.4, y - sw * 0.4, 33], gold[2], 3);
      S.ball([x + sw * 0.5, y - sw * 0.5, 32], 2.4, gold);
      S.rod([x + sw * 0.6, y - sw * 0.6, 31], [x + sw, y - sw, 22], 1.6, 3.4, red, (lx, ly) => (lx * ly > 0 ? redD : red), false);
    }
    const o = S.P(0, 0, 25), k = fl ? 1 : 0;
    for (const [x, y] of [[-27, -6], [27, -6], [-26, 8], [26, 8]]) S.sline(o[0] + x - k - 1, o[1] + y, o[0] + x + k, o[1] + y, flick);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return revolving_lantern_iso;
},
function(){
const crumhorn_iso = (() => {
  // 鉤形の古笛クルムホルン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 34, OY = 70, EDGE = 4, ZM = 0.88;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + x - y、画面y = OY + (x + y) / 2 - z（+xは右手前、+yは左手前、+zは上）
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const out = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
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
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], over = [], curM = null, curT = null, nextId = 1;

  function world(p) {
    if (!curM) return p;
    const q = app(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) { const w = world(p); return [OX + ZM * (w[0] - w[1]), OY + ZM * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function push(k, o, corners) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const p of corners) {
      const s = screen(p);
      if (s[0] < a) a = s[0]; if (s[0] > c) c = s[0];
      if (s[1] < b) b = s[1]; if (s[1] > d) d = s[1];
    }
    o.bb = [a, b, c, d];
    prims.push(o);
  }
  // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
  function prism(ax, lo, hi, pts, mat, pat) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    const pl = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else if (ax === 1) pl.push(a, 0, b, d); else pl.push(0, a, b, d);
    }
    const at = (p, w) => (ax === 0 ? [p[0], p[1], w] : ax === 1 ? [p[0], w, p[1]] : [w, p[0], p[1]]);
    const n = ax === 0 ? [0, 0, 1] : ax === 1 ? [0, 1, 0] : [1, 0, 0];
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    push(0, { pl, mat, pat }, P.map(p => at(p, lo)).concat(P.map(p => at(p, hi))));
  }
  const S = {
    rot(M, pivot, move) { // pivotを中心に回し、moveだけずらす。引数なしで解除
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = app(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? hx : -hx), cy + (i & 2 ? hy : -hy), cz + (i & 4 ? hz : -hz)]);
      push(0, { pl, mat, pat }, c);
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 上向きの柱（ptsはxy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // y方向の板（ptsはxz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // x方向の板（ptsはyz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1), c = [];
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, R = rm * 1.09; c.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R, z0], [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z1]); }
      push(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, c);
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体
      const c = [];
      for (let i = 0; i < 8; i++) c.push([cx + (i & 1 ? rx : -rx), cy + (i & 2 ? ry : -ry), cz + (i & 4 ? rz : -rz)]);
      push(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, c);
    },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, caps) { // 2点を結ぶ円柱。capsで両端を丸める
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const th = Math.acos(Math.max(-1, Math.min(1, dz / l))), ph = Math.atan2(dy, dx);
      const M = curM, T = curT, R = mul(Rz(ph), Ry(th)), o = world(a);
      curM = M ? mul(M, R) : R; curT = o;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = M; curT = T;
      if (caps !== false) { S.ball(a, r0, mat); S.ball(b, r1, mat); }
    },
    chain(pts, r0, r1, mat, step) { // 点列に沿って球を並べる（ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat);
      }
    },
    aim(pos, dir) { // 部品のz軸をdirへ向けてposに置く。aim()で解除
      if (!pos) { curM = null; curT = null; return; }
      const l = Math.hypot(dir[0], dir[1], dir[2]);
      curM = mul(Rz(Math.atan2(dir[1], dir[0])), Ry(Math.acos(Math.max(-1, Math.min(1, dir[2] / l))))); curT = pos;
    },
    stamp(cx, cy, rows, map) { // 中心合わせでドット絵を重ねる
      const h = rows.length, w = rows[0].length, x0 = Math.round(cx) - (w >> 1), y0 = Math.round(cy) - (h >> 1);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = map[rows[j][i]]; if (c) S.dot(x0 + i, y0 + j, c); }
    },
    line(a, b, c, bias) { lines.push([world(a), world(b), c, bias === undefined ? 1.5 : bias]); }, // 奥行き判定つきの1px線
    poly(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    P(x, y, z) { const s = screen([x, y, z]); return [Math.round(s[0]), Math.round(s[1])]; },
    dot(x, y, c) { over.push([Math.round(x), Math.round(y), c]); }, // ここから下は画面に直接重ねる効果
    sline(x0, y0, x1, y1, c) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
      for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    },
    puff(cx, cy, r, c, c2, edge) {
      const inside = (x, y) => (x - cx) * (x - cx) + (y - cy) * (y - cy) <= r * r;
      for (let y = Math.floor(cy - r) - 1; y <= Math.ceil(cy + r) + 1; y++) {
        for (let x = Math.floor(cx - r) - 1; x <= Math.ceil(cx + r) + 1; x++) {
          if (inside(x, y)) S.dot(x, y, c2 && (x - cx) * 0.5 + (y - cy) > r * 0.35 ? c2 : c);
          else if (edge && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) S.dot(x, y, edge);
        }
      }
    },
    spark(x, y, r, c1, c2) {
      S.dot(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && c2 ? c2 : c1 || WHITE;
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A < 1e-9) { if (C > 0 || Math.abs(dz) < 1e-9) return false; s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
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

  function draw() {
    for (const p of prims) {
      const xa = Math.max(1, Math.floor(p.bb[0]) - 1), xb = Math.min(size - 2, Math.ceil(p.bb[2]));
      const ya = Math.max(1, Math.floor(p.bb[1]) - 1), yb = Math.min(size - 2, Math.ceil(p.bb[3]));
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / ZM, sy = (y + 0.5 - OY) / ZM;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }
  function reset() { prims = []; lines = []; over = []; curM = null; curT = null; }

  // 動かない部分は最初の1回だけ描いて使い回す
  let still = null;
  function prepare() {
    reset(); col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0); nextId = 1;
    base(S);
    draw();
    still = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), lines, over, id: nextId };
  }

  function render(t) {
    if (!still) prepare();
    reset();
    col.set(still.col); lin.set(still.lin); dep.set(still.dep); oid.set(still.oid); nextId = still.id;
    build(t, S);
    draw();
    for (const [a, b, c, bias] of still.lines.concat(lines)) {
      const ax = OX + ZM * (a[0] - a[1]), ay = OY + ZM * ((a[0] + a[1]) * 0.5 - a[2]);
      const bx = OX + ZM * (b[0] - b[1]), by = OY + ZM * ((b[0] + b[1]) * 0.5 - b[2]);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
      for (let k = 0; k <= n; k++) {
        const x = Math.floor(ax + (bx - ax) * k / n), y = Math.floor(ay + (by - ay) * k / n);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, d = da + (db - da) * k / n;
        if (d + bias < dep[i]) continue;
        col[i] = c; lin[i] = c;
        if (dep[i] < d) dep[i] = d;
      }
    }
    // 立体どうしの境目（奥側）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { out[i] = 0; continue; }
        const d = dep[i] + EDGE, o = oid[i];
        out[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (col[i + size] && oid[i + size] !== o && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        out[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of still.over.concat(over)) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) out[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#9c5434", 0.55), woodL = ramp("#c47a45", 0.5), band = ramp("#ffcb3d", 0.45), reed = ramp("#ecd2b8", 0.45), hole = ramp("#251728"), inside = ramp("#4a2320"), skin = ramp("#f4b78a", 0.4), cord = ramp("#cf8d1e");
  const K = hex("#251728"), nail = hex("#fffaf2"), n1 = hex("#3f86d6"), n2 = hex("#e06a22"), n3 = hex("#d02432");
  const AX = 0.86, AY = -0.5;
  const at = (u, z) => [AX * u, AY * u, z];
  function base() {}
  function build(f, S) {
    const closed = Math.floor(f / 6) % 8, bob = Math.sin(Math.PI * 2 * f / 24) * 1.2;
    const X = -10, R = 13, CZ = 20 + bob;
    // 吹き口
    S.rod(at(X, 68 + bob), at(X, 62 + bob), 1.8, 2.4, reed);
    S.rod(at(X, 62 + bob), at(X, 52 + bob), 4, 4.6, woodL);
    // 管（下で杖の柄のように曲がる）
    const pts = [at(X, 52 + bob), at(X, CZ)];
    for (let k = 1; k <= 14; k++) { const a = Math.PI + k * Math.PI / 14; pts.push(at(X + R + Math.cos(a) * R, CZ + Math.sin(a) * R)); }
    pts.push(at(X + 2 * R, 30 + bob));
    S.chain(pts, 5, 5.4, wood, 1.6);
    S.rod(at(X + 2 * R, 30 + bob), at(X + 2 * R, 39 + bob), 5.6, 7.4, woodL, null, false);
    S.rod(at(X + 2 * R, 38 + bob), at(X + 2 * R, 41 + bob), 8, 8, band, null, false);
    S.rod(at(X + 2 * R, 41 + bob), at(X + 2 * R, 41.6 + bob), 5.4, 5.4, inside, null, false);
    // 金の輪
    for (const z of [50, 17]) S.rod(at(X, z + bob), at(X, z + 3.4 + bob), 5.8, 5.8, band, null, false);
    S.rod(at(X + R, CZ - R - 4), at(X + R, CZ - R - 9), 1.4, 1.4, cord);
    // 指穴と指
    const nx = 0.42, ny = 0.9;
    for (let k = 0; k < 6; k++) {
      const z = 45 - k * 4.6 + bob, c = at(X, z), h = [c[0] + nx * 4.6, c[1] + ny * 4.6, z];
      if (k < closed) {
        S.rod([h[0] + nx * 0.8, h[1] + ny * 0.8, z], [h[0] + nx * 1.4 - AX * 7, h[1] + ny * 1.4 - AY * 7, z - 1], 1.9, 2.3, skin);
      } else S.ell(h[0], h[1], h[2], 1.8, 1.8, 1.8, hole);
    }
    if (closed > 0) {
      const n = Math.min(closed, 6), c = at(X - 7, 46 - n * 2.3 + bob);
      S.ell(c[0] + nx * 3, c[1] + ny * 3, c[2], 3.6, 3.8, 3.4 + n * 1.9, skin);
    }
    // 音符
    const note = (x, y, col, dbl) => {
      const list = [[0, 0], [1, 0], [0, 1], [1, 1], [-1, 1], [-1, 0], [2, -1], [2, -2], [2, -3], [2, -4], [2, -5], [2, 0], [3, -4], [4, -3], [4, -2]];
      if (dbl) list.push([7, -1], [8, -1], [7, 0], [8, 0], [6, 0], [6, -1], [9, -2], [9, -3], [9, -4], [9, -5], [9, -1], [3, -5], [4, -5], [5, -6], [6, -6], [7, -6], [8, -5]);
      for (const [a, b] of list) for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.dot(x + a + u, y + b + v, K);
      for (const [a, b] of list) S.dot(x + a, y + b, col);
    };
    const bell = S.P(...at(X + 2 * R, 46));
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * 2 + k / 3) % 1;
      const x = bell[0] - 2 + p * 9 + Math.sin(p * 7 + k) * 3 - (k === 1 ? 7 : 0);
      note(Math.round(x), Math.round(bell[1] - 2 - p * 17), [n1, n2, n3][k], k === 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return crumhorn_iso;
}
]);
