window.pixelBatch("5771-iso",[
function(){
const butter_dish_iso = (() => {
  // ふた付きバターケース　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 47, EDGE = 3, ZM = 0.61;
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

  const dish = ramp("#f2f6ff", 0.4), dishD = ramp("#b9c4de"), porc = ramp("#e6eefc", 0.35), blue = ramp("#3f86d6"), butter = ramp("#ffcb3d", 0.4), butterT = ramp("#ffe680", 0.3), cut = ramp("#cf8d1e");
  const blade = ramp("#e3a566", 0.45), handle = ramp("#733828"), wood = ramp("#c47a45"), woodD = ramp("#9c5434");
  const shine = hex("#ffffff"), sp = hex("#ffcb3d"), gr = hex("#733828");
  const oct = (hx, hy, c) => [[-hx + c, -hy], [hx - c, -hy], [hx, -hy + c], [hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c]];
  function base(S) {
    S.box(0, 0, -4, 30, 24, 1.4, woodD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? wood : woodD));
    for (const y of [-14, -5, 4, 13]) S.line([-29, y, -2.5], [29, y, -2.5], gr, 1);
    S.vpr(-2.6, 0, oct(24, 18, 8), dishD);
    S.vpr(0, 3, oct(27, 21, 9), dish);
    S.vpr(3, 3.6, oct(22, 16, 7), porc);
  }
  function build(f, S) {
    const t = (f + 20) % 48;
    const ease = q => q * q * (3 - 2 * q);
    const up = t < 4 ? 0 : t < 14 ? ease((t - 4) / 10) : t < 38 ? 1 : t < 46 ? 1 - ease((t - 38) / 8) : 0;
    const lz = up * 23;
    const scooped = t >= 22 && t < 46;
    // バター
    S.box(-2, -1, 10, 15, 9, 6.6, butter, (lx, ly, z, nx, ny, nz) => {
      if (nz < 0.5) return butter;
      if (scooped) {
        const d = Math.hypot((lx - 6) / 7, (ly - 1) / 5.4);
        if (d < 0.6) return butter;
        if (d < 1) return cut;
      }
      return butterT;
    });
    S.line([-15, 8.4, 11], [-7, 8.4, 11], butterT[3], 3);
    // ふた（持ち上がると影の下のバターが見える）
    S.vpr(3.6 + lz, 18 + lz, oct(20, 14, 5), porc, (lx, ly, z, nx, ny, nz) => {
      const h = z - lz;
      if (nz < 0.5 && h > 7.4 && h < 9) return blue;
      if (nz < 0.5 && h > 5.6 && h < 7.4 && ((Math.round(lx - ly) % 7) + 7) % 7 < 2) return blue;
      return porc;
    });
    S.vpr(18 + lz, 20.6 + lz, oct(17.6, 11.6, 5), dish);
    S.cyl(0, 0, 20.6 + lz, 23 + lz, 3, 2.4, dishD);
    S.ell(0, 0, 25 + lz, 5, 5, 3.4, dish);
    for (let z = 6; z < 15; z++) S.dot(...S.P(-17, 14.4, z + lz), shine);
    // 木のナイフ
    let k = [6, 17, 5], d = [1, -0.25, 0.05];
    if (t >= 14 && t < 22) { const q = (t - 14) / 8; k = [6 - q * 6, 17 - q * 16, 5 + ease(q) * 16]; }
    else if (t >= 22 && t < 31) { const q = Math.min(1, (t - 22) / 6); k = [0 + q * 8, 1, 17 + ease(q) * 4]; }
    else if (t >= 31 && t < 38) { const q = (t - 31) / 7; k = [8 - q * 2, 1 + q * 16, 21 - q * 16]; }
    const e = [k[0] + d[0] * 12, k[1] + d[1] * 12, k[2] + 1];
    S.aim(k, d);
    S.ell(0, 0, 6, 2, 3.4, 7.4, blade);
    S.aim();
    S.rod(e, [e[0] + d[0] * 9, e[1] + d[1] * 9, e[2] + 1.5], 2.4, 2.8, handle);
    if (scooped && t < 35) {
      S.ell(k[0] + 3, k[1] - 0.7, k[2] + 3, 4.6, 4, 3.2, butterT);
      S.ell(k[0] + 4, k[1] - 0.7, k[2] + 5.4, 2.4, 2, 1.4, butter);
    }
    if (up === 1) {
      const n = f % 8 < 4 ? 2 : 1, a = S.P(-18, 18, 24), b = S.P(18, -18, 18);
      S.spark(a[0] - 2, a[1], n, sp);
      S.spark(b[0] + 2, b[1], 3 - n, sp);
    } else if (up === 0) {
      const a = S.P(-8, -8, 38);
      S.spark(a[0] - 8, a[1], f % 4 < 2 ? 2 : 1, sp);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return butter_dish_iso;
},
function(){
const sonic_cone_iso = (() => {
  // 音速突破の円錐雲　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 40, EDGE = 4, ZM = 0.55;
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

  const body = ramp("#ffcb3d", 0.45), bodyL = ramp("#fff09a", 0.35), bodyD = ramp("#cf8d1e"), wingT = ramp("#b9c4de"), wingB = ramp("#545c76"), canopy = ramp("#2a55a8");
  const cw = ramp("#f4f8ff", 0.3), cv = ramp("#c2ecff", 0.35), cd = ramp("#9fd8ff", 0.4);
  const r0 = hex("#c2ecff"), r1 = hex("#6fbcf0"), r2 = hex("#3f86d6"), flame = hex("#fff09a"), flame2 = hex("#ffcb3d"), flame3 = hex("#ff9c32"), gl = hex("#fff09a"), gd = hex("#ffcb3d"), edgeC = hex("#c2ecff");
  function base() {}
  function build(f, S) {
    const t = f / 48, jit = f % 4 < 2 ? 0 : 1;
    // 後方へ抜ける衝撃の輪
    for (let k = 0; k < 2; k++) {
      const p = (t * 4 + k / 2) % 1;
      const x = -24 - p * 20, r = 9 + p * 11, col = p < 0.4 ? cw : p < 0.7 ? cd : ramp("#3f86d6", 0.4);
      const pts = [];
      for (let a = 0; a <= 36; a++) { const g = a * Math.PI / 18; pts.push([x, Math.cos(g) * r, Math.sin(g) * r]); }
      S.chain(pts, p < 0.5 ? 1.8 : 1.1, p < 0.5 ? 1.8 : 1.1, col, 1.2);
    }
    // 円錐形の雲
    S.aim([17, 0, 0], [-1, 0, 0]);
    S.cyl(0, 0, 0, 31, 3, 15.6, cw, (lx, ly, lz) => {
      const a = Math.atan2(ly, lx);
      const s = Math.sin(a * 9 + lz * 0.18 + 1);
      if (lz > 27) return s > 0.3 ? cd : cv;
      if (s > 0.72) return cv;
      if (lz > 18 && s < -0.75) return cd;
      return cw;
    });
    for (let k = 0; k < 11; k++) {
      const a = k * Math.PI * 2 / 11, m = (k + jit) % 2;
      S.ball([Math.cos(a) * 15, Math.sin(a) * 15, 30.4 + m * 1.4], 2.2 + m * 0.6, m ? cv : cw);
    }
    S.aim();
    // 光の機体（鋭い先端）
    S.rod([-20, 0, 0], [8, 0, 0], 2.6, 3.6, body, null, false);
    S.fpr(-0.8, 0.8, [[-20, 2], [-25, 15], [-13, 3]], wingT);
    S.rod([8, 0, 0], [26, 0, 0], 3.6, 4, body, null, false);
    S.rod([26, 0, 0], [42, 0, 0], 4, 0.2, bodyL, null, false);
    S.ball([8, 0, 0], 3.6, bodyD);
    S.vpr(-0.8, 0.8, [[24, 3], [7, 22], [3, 21], [10, 3]], wingB);
    S.vpr(-0.8, 0.8, [[24, -3], [7, -22], [3, -21], [10, -3]], wingT);
      S.ell(27, 0, 3.2, 5, 2.4, 2, canopy);
    S.line([17, 1.6, 4.4], [34, 1, 3], bodyL[4], 4);
    const tip = S.P(43, 0, 0);
    S.spark(tip[0], tip[1], 3 - jit, gl, gd);
    const u = S.P(35, -10 - jit, 6), v = S.P(41, -2, 1), w = S.P(35, 10 + jit, -6), x2 = S.P(41, 2, -1);
    S.sline(u[0], u[1], v[0], v[1], edgeC);
    S.sline(w[0], w[1], x2[0], x2[1], edgeC);
    // 噴射と流線
    const L = 5 + (f % 3) * 2, n = S.P(-22, 0, 0);
    S.sline(n[0], n[1], n[0] - L * 1.4, n[1] - L * 0.7, flame);
    S.sline(n[0], n[1] + 1, n[0] - L, n[1] + 1 - L * 0.5, flame2);
    S.sline(n[0] - 1, n[1] + 2, n[0] - L * 0.8, n[1] + 2 - L * 0.4, flame3);
    for (let k = 0; k < 4; k++) {
      const x = 34 - ((f * 4 + k * 13) % 52);
      const [y, z] = [[-25, 14], [25, -14], [-20, -4], [18, 8]][k];
      const a = S.P(x, y, z), b = S.P(x - 9, y, z);
      S.sline(a[0], a[1], b[0], b[1], k % 2 ? r1 : r2);
      S.dot(a[0], a[1], r0);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sonic_cone_iso;
},
function(){
const moonbow_iso = (() => {
  // 夜の白い月虹　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 50, EDGE = 5, ZM = 0.61;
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

  const water = ramp("#2a55a8"), soil = ramp("#2e3346"), rockC = ramp("#545c76"), rockD = ramp("#3a2b47"), rockT = ramp("#8893b6"), mistC = ramp("#b9c4de", 0.4), mistL = ramp("#e6eefc", 0.3);
  const night = flat("#1d2f6b"), night2 = flat("#2e3346"), nightL = flat("#2a4486"), halo = flat("#2a55a8"), moon = flat("#fff0de"), moonW = flat("#fffaf2"), crater = flat("#ecd2b8");
  const c = ["#8893b6", "#ff9a8a", "#fff09a", "#fff0de", "#c2ecff", "#c99ae8"].map(h => flat(h));
  const d = ["#545c76", "#d9a5a8", "#e8e2b8", "#e6eefc", "#b9c4de", "#9c8ac0"].map(h => flat(h));
  const star = flat("#ffffff"), starD = flat("#8893b6"), fall = flat("#6fbcf0"), fallW = flat("#ffffff"), fallL = flat("#c2ecff"), fallD = flat("#3f86d6");
  const rip = hex("#3f86d6"), rip2 = hex("#c2ecff"), mote = hex("#e6eefc"), moteD = hex("#b9c4de");
  const H = 40;
  const stars = [[2, -54], [15, -50], [-8, -59], [27, -44], [-27, -30], [23, -52], [9, -57]];
  function base(S) {
    S.box(0, 0, -5, 26, 26, 4, soil, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? water : lz > -3 ? water : soil));
  }
  function build(f, S) {
    const t = f / 48;
    // 夜空の二面（画面上の位置で月・虹・星を描く）
    const sky = axis => (lx, ly, lz) => {
      const sx = lx - ly, sy = (lx + ly) / 2 - lz;
      const mx = sx + 17, my = sy + 47, md = Math.hypot(mx, my);
      if (md < 7) return Math.hypot(mx + 2, my + 1.5) < 1.6 || Math.hypot(mx - 2.5, my - 2) < 1.8 || Math.hypot(mx + 1, my - 3.6) < 1.1 ? crater : md < 5 ? moonW : moon;
      if (md < 9.6) return halo;
      const ax = sx - 3, ay = (sy + 17) * 1.1, r = Math.hypot(ax, ay);
      if (r > 16 && r < 28.5) {
        const wave = Math.sin(Math.atan2(ay, ax) * 6 + Math.PI * 2 * t * 2) > 0.3;
        const ck = ((Math.round(sx) + Math.round(sy)) & 1) === 0;
        if (r > 27) return ck ? c[0] : nightL;
        if (r > 25.2) return wave ? c[1] : d[1];
        if (r > 23.2) return wave ? c[2] : d[2];
        if (r > 21.2) return c[3];
        if (r > 19.2) return wave ? c[4] : d[4];
        if (r > 17.4) return wave ? c[5] : d[5];
        return ck ? d[0] : nightL;
      }
      for (let k = 0; k < stars.length; k++) {
        const b = (f + k * 7) % 24, dx = Math.abs(sx - stars[k][0]), dy = Math.abs(sy - stars[k][1]);
        if (dx < 1 && dy < 1) return b < 8 ? star : starD;
        if (b < 4 && dx + dy < 2.4) return starD;
      }
      return sy > -20 ? nightL : axis ? night : night2;
    };
    S.box(-27, -0.5, H / 2 - 1, 1, 26.5, H / 2, night, sky(0));
    S.box(0, -27, H / 2 - 1, 26, 1, H / 2, night, sky(1));
    // 崖と滝（右手の岩）
    S.box(15, -19, 9, 9, 7, 10, rockC, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? rockT : ((Math.round(lz + lx * 0.4) % 6) + 6) % 6 < 1 ? rockD : rockC));
    S.box(23, -13, 3, 3, 8, 4, rockC, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? rockT : rockC));
    S.box(13, -11.6, 9, 5, 0.6, 10, fall, (lx, ly, lz) => {
      const k = (((lz + f * 1.5 + lx * 2.4) % 9) + 9) % 9;
      return k < 2 ? fallW : k < 4 ? fallL : k < 6 ? fall : fallD;
    });
    S.box(13, -17, 19.2, 5, 5, 0.4, fall);
    S.ell(-20, 16, 0, 8, 7, 8, rockD);
    S.ell(-13, 21, -1, 5, 4.4, 5, rockC);
    // 水面の波紋
    for (let k = 0; k < 7; k++) {
      const x = [-12, 4, -2, 14, 2, 19, -18][k], y = [-4, 6, -14, 8, 18, 18, -12][k], s = Math.sin(Math.PI * 2 * t * 2 + k) * 2;
      S.line([x - 3 + s, y + 3 - s, -0.8], [x + 3 + s, y - 3 - s, -0.8], k % 2 ? rip : rip2, 0.5);
    }
    // 霧
    for (let k = 0; k < 10; k++) {
      const p = ((k * 4.8 + t * 48) % 48) / 48;
      const x = 17 - p * 34, y = -8 + p * 22 + (k % 3) * 2;
      const r = (2.4 + (k % 3)) * (0.55 + 0.45 * Math.sin(p * Math.PI));
      S.ball([x, y, 1 + Math.sin(Math.PI * 2 * t + k * 2) * 1.2], r + 0.6, k % 2 ? mistL : mistC);
    }
    for (let k = 0; k < 8; k++) {
      const p = (t * 2 + k * 0.31) % 1, q = S.P(10 - k * 3.6, -4 + k * 3, 3 + p * 9);
      S.dot(q[0] + Math.sin(p * 6 + k) * 2, q[1], p < 0.5 ? mote : moteD);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moonbow_iso;
},
function(){
const adze_iso = (() => {
  // 木をはつる手斧ちょうな　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 60, EDGE = 4, ZM = 0.72;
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

  const bark = ramp("#733828"), barkD = ramp("#4a2320"), face = ramp("#e3a566", 0.45), faceL = ramp("#ffc46a", 0.4), endC = ramp("#d99a5c", 0.45), ring = ramp("#9c5434"), handle = ramp("#c47a45", 0.5), grip = ramp("#733828");
  const steel = ramp("#b9c4de", 0.55), steelD = ramp("#545c76"), lash = ramp("#3a2b47"), chipC = ramp("#ffd9a0", 0.35);
  const waveD = hex("#9c5434"), waveL = hex("#fff0de"), act = hex("#e06a22");
  function base(S) {
    for (const x of [-18, 18]) S.box(x, 0, 2, 3.4, 15, 2.4, barkD);
  }
  function build(f, S) {
    const t = f % 24;
    const lift = t < 3 ? 0.1 * t : t < 16 ? 0.2 + 0.55 * Math.sin((t - 3) / 13 * Math.PI / 2) : t < 20 ? 0.75 : 0.75 * (1 - (t - 19) / 5);
    const hitting = t < 3, sink = t < 2 ? 1 : 0;
    // 丸太（上を平らにはつる）
    const logS = (lx, ly, lz, nx, ny, nz) => ((((Math.round(lx) + Math.floor(lz / 3) * 5) % 9) + 9) % 9 < 2 && Math.round(lz) % 3 === 0 ? barkD : bark);
    S.spr(-27, 27, [[-10, 6], [-13, 11], [-13, 16], [-10, 20 - sink], [10, 20 - sink], [13, 16], [13, 11], [10, 6], [4, 3], [-4, 3]], bark, logS);
    S.box(0, 0, 20.4 - sink, 27, 10, 0.5, face);
    S.spr(27, 27.6, [[-9, 7], [-12, 12], [-12, 15], [-9, 19], [9, 19], [12, 15], [12, 12], [9, 7], [3, 4.4], [-3, 4.4]], endC, (lx, ly, lz) => {
      const r = Math.hypot(ly, (lz - 11.6) * 1.5);
      return (r > 8 && r < 9.6) || (r > 3.6 && r < 5) || r < 1.2 ? ring : endC;
    });
    for (let x = -24; x < 22; x += 8) {
      for (const [y, c] of [[-4, waveD], [4, waveD]]) {
        S.line([x, y, 21.2 - sink], [x + 3, y - 3, 21.2 - sink], c, 2);
        S.line([x + 3, y - 3, 21.2 - sink], [x + 6, y, 21.2 - sink], c, 2);
        S.line([x + 1, y + 1.4, 21.2 - sink], [x + 3, y - 0.6, 21.2 - sink], waveL, 2);
      }
    }
    // ちょうな（手元を支点に振る）
    const piv = [22, 0, 49];
    const rot = p => {
      const dx = p[0] - piv[0], dz = p[2] - piv[2], c = Math.cos(lift), s = Math.sin(lift);
      return [piv[0] + dx * c + dz * s, p[1], piv[2] - dx * s + dz * c];
    };
    const curve = [];
    const A = [22, 0, 49], B = [-6, 0, 60], C = [-11, 0, 36];
    for (let k = 0; k <= 16; k++) {
      const q = k / 16, u = 1 - q;
      curve.push(rot([u * u * A[0] + 2 * u * q * B[0] + q * q * C[0], 0, u * u * A[2] + 2 * u * q * B[2] + q * q * C[2]]));
    }
    S.chain(curve, 2.6, 2.8, handle, 1);
    S.rod(rot([23, 0, 48.6]), rot([15, 0, 51.6]), 3.4, 3.4, grip);
    // 刃（横向き）
    const q = (x, z) => { const r = rot([x, 0, z]); return [r[0], r[2]]; };
    S.fpr(-4, 4, [q(-15, 38), q(-7, 38), q(-7, 32), q(-13, 31)], steelD);
    S.fpr(-8, 8, [q(-14, 34), q(-9, 33), q(-12, 22), q(-18, 22)], steel);
    S.line(rot([-18, 8.2, 22]), rot([-12, 8.2, 22]), WHITE, 4);
    S.rod(rot([-13, 0, 39]), rot([-9.6, 0, 35.6]), 3.6, 3.6, lash, null, false);
    // 木片
    if (t < 12) {
      const w = t / 11;
      const chip = (p, a) => {
        S.rot(mul(Ry(a), Rz(a * 0.6)), p, [0, 0, 0]);
        S.box(p[0], p[1], p[2], 4, 2.4, 0.9, chipC);
        S.rot();
      };
      chip([-15 - w * 12, 4 + w * 8, 24 + Math.sin(w * 2.4) * 18 - w * 12], w * 5);
      chip([-7 + w * 8, 9 + w * 8, 25 + Math.sin(w * 2.6) * 13 - w * 9], -w * 6 + 1);
      chip([-18 - w * 5, -5 - w * 4, 23 + Math.sin(w * 2.8) * 8 - w * 17], w * 3 + 2);
    }
    if (hitting) {
      const a = S.P(-18, 6, 24), b = S.P(-8, -8, 24);
      S.sline(a[0] - 2, a[1] - 1, a[0] - 6, a[1] - 4, act);
      S.sline(a[0] - 1, a[1] - 5, a[0] - 3, a[1] - 9, act);
      S.sline(b[0] + 3, b[1] - 1, b[0] + 7, b[1] - 4, act);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return adze_iso;
},
function(){
const sea_spider_iso = (() => {
  // 脚ばかりのウミグモ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 51, EDGE = 3, ZM = 0.78;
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

  const leg = ramp("#e06a22", 0.55), legL = ramp("#ff9c32", 0.5), joint = ramp("#ffc46a", 0.45), foot = ramp("#a8401c"), bodyC = ramp("#ff9c32", 0.5), eyeB = ramp("#d02432");
  const K = hex("#251728"), seg = hex("#a8401c"), bub = hex("#c2ecff"), bubD = hex("#6fbcf0");
  function base() {}
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48;
    const cz = 17 + Math.sin(ph) * 1.6;
    const order = [0, 4, 2, 6, 1, 5, 3, 7];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + Math.PI / 8 + 0.12;
      const q = ph + order[i] * Math.PI / 4;
      const swing = Math.sin(q) * 0.14, lift = Math.max(0, Math.cos(q));
      const p = (r, ang, z) => [Math.cos(ang) * r, Math.sin(ang) * r, z];
      const root = p(3, a, cz);
      const k1 = p(14, a + swing * 0.5, cz + 10 + lift * 3);
      const k2 = p(24, a + swing, cz + 1 + lift * 3);
      const tip = p(30, a + swing * 1.5, 1 + lift * 5);
      S.rod(root, k1, 2.2, 1.7, leg);
      S.rod(k1, k2, 1.7, 1.5, legL);
      S.rod(k2, tip, 1.4, 0.7, leg);
      S.ball(k1, 2.3, joint);
      S.ball(k2, 2.1, joint);
      S.ball(tip, 1, foot);
    }
    // 極小の胴・吻・目
    const F = [0.98, 0.2];
    S.ell(0, 0, cz, 5.4, 5.4, 4.4, bodyC);
    S.ell(-F[0] * 4, -F[1] * 4, cz - 0.4, 3.6, 3.6, 3, leg);
    S.rod([F[0] * 4, F[1] * 4, cz], [F[0] * 13, F[1] * 13, cz - 3], 2.8, 2, bodyC);
    S.ball([F[0] * 13, F[1] * 13, cz - 3], 2.2, eyeB);
    S.cyl(0, 0, cz + 3, cz + 7, 2.6, 2, legL);
    S.ell(0, 0, cz + 8, 3, 3, 2.4, joint);
    for (const s of [-1, 1]) {
      const e = S.P(F[0] * 2.6 - s * F[1] * 2.2, F[1] * 2.6 + s * F[0] * 2.2, cz + 8.4);
      S.stamp(e[0], e[1], ["WK", "KK"], { K, W: WHITE });
    }
    S.line([-2, 4, cz + 3], [4, -2, cz + 3], seg, 3);
    const o = S.P(0, 0, 12);
    for (let k = 0; k < 5; k++) {
      const p = (f / 48 + k * 0.23) % 1;
      const x = o[0] + [-30, 30, -20, 24, -2][k] + Math.sin(p * 8) * 1.5, y = o[1] + [-2, 8, -14, -18, -16][k] - p * 13;
      S.dot(x, y, bub); S.dot(x + 1, y, bubD); S.dot(x, y + 1, bubD);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_spider_iso;
},
function(){
const double_slit_iso = (() => {
  // 二重スリットの干渉縞　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36.4, OY = 57.6, K = 0.8;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const rail = ramp("#8d97b0"), steel = ramp("#7a84a0"), plate = ramp("#574766"), screen = ramp("#4a2a38");
  const red = ramp("#d02432"), redHi = flat("#ff7a62"), redMid = flat("#ec3d3c"), redLo = flat("#a3162a"), white = flat("#ffffff");
  const off = flat("#2c1a2c"), frame9 = ramp("#bcc5d8");

  function build(f, S) {
    const t = (f + 34) % N;
    S.box(0, 0, 2, 7, 31, 2, rail, (x, y, z, nx) => (nx > 0.5 && ((y + 40) % 6) < 1.3 ? steel : rail));
    // 奥の壁（縞が中央から順に浮かぶ）
    S.box(0, -27, 22, 18, 2, 18, screen, (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return nz > 0.5 ? frame9 : screen;
      if (Math.abs(x) > 16 || z < 6 || z > 38) return frame9;
      const d = Math.abs(x), k = Math.floor((d + 2.5) / 5), ph = (d + 2.5) % 5;
      if (t <= 4 + k * 7 || ph < 1.2) return off;
      if (ph < 2 || ph > 4.3) return redLo;
      return k === 0 ? (z > 16 && z < 28 ? white : redHi) : k < 3 ? redMid : redLo;
    });
    // 二本の細い穴の板
    S.box(0, 0, 15, 11, 1.6, 11, plate, (x, y, z, nx, ny) => {
      if (ny > 0.5 && z > 9 && z < 22 && Math.abs(Math.abs(x) - 4.5) < 1.3) return Math.abs(z - 15) < 3 ? white : redMid;
      return plate;
    });
    // 光源
    S.box(0, 24, 8, 2.5, 2.5, 4, steel);
    S.ypr(17, 29, circle(0, 15, 5, 5), steel, (x, y) => (y > 26 ? plate : steel));
    S.ypr(14, 17, circle(0, 15, 2.6, 2.6, 10), red);
    S.dot([0, 29.5, 18], f % 8 < 4 ? redHi : redLo, 2);
    // ビーム
    for (let y = 2; y < 14; y += 1) S.fx([0, y, 15], [0, y + 1, 15], (y + f) % 4 < 2 ? white : redHi);
    // 二つの穴から広がる波紋
    const shift = (f * 7 / 12) % 7;
    for (const sx of [-4.5, 4.5]) {
      for (let r = 4 + shift; r < 24; r += 7) {
        const c = r < 10 ? redHi : r < 17 ? redMid : redLo;
        for (let a = -1.15; a <= 1.15; a += 0.8 / r) {
          const x = sx + Math.sin(a) * r, y = -2 - Math.cos(a) * r;
          if (y > -25) S.dot([x, y, 15], c);
        }
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return double_slit_iso;
},
function(){
const waistcoat_vest_iso = (() => {
  // 仕立てのいいジレ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39.424, OY = 67.085, K = 1.153;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wine = ramp("#8e1a30"), gray = ramp("#8d97b0"), grayD = ramp("#5d6580"), lapel = ramp("#bcc5d8");
  const gold = ramp("#ffc12e", 0.5), goldF = flat("#ffcb3d"), goldD = flat("#cf8d1e"), ink = flat("#2f2a3e"), white = flat("#fff6c8");

  function build(f, S) {
    const ph = f * TAU / N;
    const D = 4;
    // 後ろ身（臙脂）。首まわりの奥にも見える
    S.ypr(-D, -D + 2, [[-16, 2], [16, 2], [17, 30], [-17, 30]], wine);
    S.ypr(-D, -D + 2, [[-15, 30], [-5, 30], [-5, 46], [-12, 45]], wine);
    S.ypr(-D, -D + 2, [[5, 30], [15, 30], [12, 45], [5, 46]], wine);
    S.ypr(-D, -D + 2, [[-5, 30], [5, 30], [5, 42], [-5, 42]], wine);
    const front = (x, y, z, nx, ny, nz) => {
      if (ny < 0.5) return nz > 0.5 ? lapel : grayD;
      if (Math.abs(x) < 0.7 && z < 24) return ink;
      if (x < 0 && x > -1.8 && z < 24) return lapel;
      // ポケット
      for (const p of [-9, 9]) if (Math.abs(x - p) < 4.5 && Math.abs(z - 11) < 1.6) return z > 11 ? ink : lapel;
      if (Math.abs(x + 9) < 3.5 && Math.abs(z - 26) < 0.8) return ink;
      return ((Math.floor(x + 40) * 2 + Math.floor(z)) % 7) === 0 ? grayD : gray;
    };
    // 前身頃（裾はとがる）
    for (const s of [-1, 1]) {
      const m = pts => (s < 0 ? pts : pts.map(p => [-p[0], p[1]]).reverse());
      S.ypr(-D + 2, D, m([[-16, 4], [-6, 0], [-0.1, 6], [-0.1, 24], [-15.5, 24]]), gray, front);
      S.ypr(-D + 2, D, m([[-15.5, 24], [-0.1, 24], [-4, 31], [-11, 31]]), gray, front);
      S.ypr(-D + 2, D, m([[-11, 31], [-4, 31], [-8, 40], [-12, 40]]), gray, front);
      S.ypr(-D + 2, D, m([[-12.5, 36], [-7, 36], [-6, 46], [-12, 45]]), gray, front);
      // 襟
      S.ypr(D, D + 1.2, m([[-0.3, 23], [-4, 26], [-10, 38], [-7, 40]]), lapel);
      S.ypr(D, D + 1.2, m([[-10, 40], [-7, 40], [-6, 46], [-11, 44]]), lapel);
    }
    // ボタン
    const done = Math.floor(f / 8);
    for (let k = 0; k < 4; k++) {
      const z = 22 - k * 5;
      if (k < done) {
        S.ell(2.2, D + 0.6, z, 2, 1.6, 2, gold);
        if (f - (k + 1) * 8 < 3) S.spark([3, D + 4, z + 1], 3, white, goldF);
      } else {
        S.fx([1, D + 0.5, z], [3.5, D + 0.5, z], ink);
      }
    }
    // 金の鎖
    const sway = Math.sin(ph * 2) * 1.8;
    const pts = [];
    for (let k = 0; k <= 22; k++) {
      const u = k / 22;
      pts.push([2.5 + 11 * u + Math.sin(u * Math.PI) * sway, D + 2, 17 - 3 * u - Math.sin(u * Math.PI) * 9]);
    }
    pts.forEach((p, k) => { S.dot([p[0], p[1], p[2] - 0.9], goldD); S.dot(p, k % 3 === 0 ? goldD : goldF); });
    S.ell(13.5 + sway * 0.2, D + 1, 13, 1.8, 1.4, 1.8, gold);
    if (f % 24 < 12) S.spark(pts[(f * 2) % 23], 2, white, goldF);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return waistcoat_vest_iso;
},
function(){
const aquarium_filter_iso = (() => {
  // 水槽のろ過フィルター　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 37.133, OY = 57.205, K = 0.819;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const water = ramp("#2f9be0", 0.42), waterHi = ramp("#5cc0f0", 0.4), deep = ramp("#2463b8", 0.42), foam = flat("#dff6ff"), sky = flat("#8fd8f8");
  const frame = ramp("#8d97b0"), black = ramp("#463c5c"), slot = flat("#1d1430"), leaf = ramp("#3a9a48"), leafHi = ramp("#6cc652"), leafD = ramp("#236b3c");
  const stones = [ramp("#c4813f"), ramp("#8d97b0"), ramp("#cf8d1e"), ramp("#d6c0a8")];
  const ledOn = flat("#b5e86c"), ledOff = flat("#3a9a48"), white = flat("#ffffff");

  function build(f, S) {
    const ph = f * TAU / N;
    const HX = 21, HY = 13, surf = 23;
    S.box(0, 0, 1, HX + 2, HY + 2, 2, black);
    S.box(0, 0, 5.5, HX, HY, 2.5, stones[0], (x, y, z) => stones[((Math.floor((x + y + 60) / 3.2) * 3 + Math.floor(z / 1.7) + Math.floor((x - y + 60) / 4)) % 4 + 4) % 4]);
    // 水（水面に波、前面に水草）
    S.box(0, 0, (8 + surf) / 2, HX, HY, (surf - 8) / 2, water, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(x - 1, y + 2);
        if (d < 4.5) return foam;
        return Math.sin(d * 0.9 - ph * 4) > 0.6 ? sky : waterHi;
      }
      const u = ny > 0.5 ? x : y;
      if (z > surf - 1.2) return foam;
      if (ny > 0.5) {
        for (const [bx, h, m, o] of [[-14, 14, leaf, 0], [-18, 9, leafD, 2], [-9, 8, leafHi, 4]]) {
          const q = (z - 8) / h;
          if (q < 1 && Math.abs(x - bx - Math.sin(ph * 2 + q * 3 + o) * 2.5 * q) < 2.4 * (1 - q) + 0.5) return m;
        }
      }
      if (u > -HX + 2 && u < -HX + 4 && z > 12) return sky;
      return z > 18 ? waterHi : z > 12 ? water : deep;
    });
    // 泡
    for (let k = 0; k < 9; k++) {
      const u = ((f * (k % 2 ? 1 : 2) + k * 11) % 24) / 24;
      const x = 2 + (k % 3 - 1) * 5 + u * (k - 4) * 1.3 + Math.sin(ph * 4 + k) * 1.1;
      S.dot([x, HY + 0.3, 10 + u * 11], k % 3 === 0 ? white : foam, k % 3 === 0 ? 2 : 1);
    }
    // ガラスの枠
    for (const [x, y] of [[-HX, -HY], [HX, -HY], [-HX, HY], [HX, HY]]) S.line([x, y, 3], [x, y, 30], frame);
    for (const [a, b] of [[[-HX, -HY], [HX, -HY]], [[-HX, -HY], [-HX, HY]], [[-HX, HY], [HX, HY]], [[HX, -HY], [HX, HY]]]) {
      S.line([a[0], a[1], 30], [b[0], b[1], 30], frame, 2);
    }
    // 縁にかけた黒いフィルター箱
    S.box(9, -HY - 3, 36, 11, 7, 10, black, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && x > 5 && x < 17 && z < 38 && z > 29 && (z % 3) < 1.2) return slot;
      if (nz > 0.5 && (Math.abs(x - 9) > 9 || Math.abs(y + HY + 3) > 5)) return frame;
      return black;
    });
    S.box(9, -HY - 3, 47, 12, 8, 1.3, frame);
    S.dot([17, -HY + 4.5, 42], f % 24 < 12 ? ledOn : ledOff, 2);
    S.box(19, -HY - 2, 17, 2, 2, 12, black);
    S.box(1, -HY + 3, 36, 6, 4, 1.5, frame);
    // 滝
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const y = -HY + 6 + Math.sqrt(u) * 6, z = 35 - u * u * 12;
      for (let k = -4; k <= 4; k++) {
        const s = ((i - f + k * 3) % 8 + 8) % 8;
        S.dot([1 + k, y, z], Math.abs(k) === 4 ? water[2] : s < 3 ? white : foam, 2);
      }
    }
    for (let k = 0; k < 7; k++) {
      const t = (f + k * 7) % 12, d = (k - 3) * 1.2;
      S.dot([1 + d * (1 + t * 0.25), -HY + 13 + (k % 3), surf + Math.sin(t / 12 * Math.PI) * 5], t < 7 ? white : foam);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return aquarium_filter_iso;
},
function(){
const letter_rack_iso = (() => {
  // 仕切りのレターラック　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 53.5, K = 1;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#c4813f"), woodD = ramp("#8f5230"), gold = ramp("#ffc12e", 0.5);
  const envs = {
    white: [ramp("#e9eef8", 0.4), ramp("#9aa6c4")], blue: [ramp("#5cc0f0"), ramp("#2463b8")],
    pink: [ramp("#f57fa8"), ramp("#c8457a")], yellow: [ramp("#ffc12e", 0.45), ramp("#cf8d1e")]
  };
  const seals = { r: flat("#d02432"), g: flat("#cf8d1e"), w: flat("#ffffff"), b: flat("#2f86d6") };
  const paper = flat("#fff09a"), slot = flat("#4a2418");

  function build(f, S) {
    let dy = 0, tilt = 0;
    const t = (f + 6) % N;
    if (t < 10) dy = -16 + Math.round(Math.sin(t / 10 * Math.PI) * -1);
    else if (t < 17) dy = -16 + 16 * Math.pow((t - 10) / 7, 2);
    else if (t < 34) { const u = t - 17; tilt = Math.sin(u * 1.1) * 4 * Math.max(0, 1 - u / 16); dy = u < 2 ? 1 : 0; }
    else if (t >= 38) dy = -16 * (t - 38) / 10;
    const HX = 21;
    const envelope = (cx, y, z, w, h, m, seal) => {
      S.box(cx, y, z + h / 2, w / 2, 1.1, h / 2, m[0], (x, yy, zz, nx, ny) => {
        if (ny < 0.5) return m[0];
        const u = (x - cx) / (w / 2), v = (z + h - zz);
        const flap = (1 - Math.abs(u)) * h * 0.34 + 0.5;
        if (Math.hypot(x - cx, v - h * 0.32) < 2) return seal;
        if (Math.abs(v - flap) < 0.8) return m[1];
        if (u > 0.5 && u < 0.85 && v < 5 && v > 1.5) return seals.b;
        return m[0];
      });
    };
    S.box(0, 0, 2, HX + 2, 11, 2, woodD);
    S.box(0, -9.5, 13, HX, 1.5, 10, wood, (x, y, z) => (z > 21.5 ? gold : woodD));
    envelope(-9, -6, 5, 18, 26, envs.white, seals.r);
    envelope(11, -5, 5, 16, 23, envs.blue, seals.g);
    S.box(0, -2.5, 8, HX, 0.9, 5, wood);
    envelope(-5, 0.5, 4, 18, 23, envs.pink, seals.w);
    // 差し込まれる一通
    S.xf(Ry(tilt * 0.045), [8, 4, 4]);
    envelope(8, 4, 4 - dy, 19, 24, envs.yellow, seals.r);
    S.xf(null);
    // 前板と側板
    S.box(0, 9, 9, HX, 1.6, 6, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return gold;
      if (ny > 0.5 && Math.abs(x) < 6 && Math.abs(z - 9) < 3) return Math.abs(x) < 4 && Math.abs(z - 9) < 1.2 ? slot : gold;
      return ((Math.floor(x + 40 + Math.sin(z * 1.3) * 3)) % 9) === 0 ? woodD : wood;
    });
    for (const s of [-1, 1]) {
      S.xpr(s * HX - 1.5, s * HX + 1.5, [[-11, 3], [11, 3], [11, 15], [-7, 24], [-11, 24]], wood);
    }
    if (t >= 17 && t < 23) {
      S.spark([20, 6, 30], t < 20 ? 3 : 2, paper, gold);
      S.spark([-3, 6, 34], 1, paper);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return letter_rack_iso;
},
function(){
const omikuji_rack_iso = (() => {
  // おみくじ結び所　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 60.568, K = 0.84;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, d = 0.56) {
    const b = rgb(h);
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], lines = [], overs = [], curM = null, curT = null;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function prism(pts, a0, a1, axis, mat, pat) { // 凸多角形(反時計回り)を1軸方向に押し出す。axis: 0=x 1=y 2=z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    let mu = 0, mv = 0;
    for (const p of pts) { mu += p[0] / pts.length; mv += p[1] / pts.length; }
    let rr = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[u] = ey / l; n[v] = -ex / l; n[3] = n[u] * p[0] + n[v] * p[1];
      pl.push(...n);
      rr = Math.max(rr, Math.hypot(p[0] - mu, p[1] - mv));
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0], c = [0, 0, 0];
    hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    c[axis] = (a0 + a1) / 2; c[u] = mu; c[v] = mv;
    add(0, { pl, c, r: Math.hypot(rr, (a1 - a0) / 2), mat, pat });
  }
  function circle(cu, cv, ru, rv, n = 18) {
    const p = [];
    for (let i = 0; i < n; i++) p.push([cu + Math.cos(i * TAU / n) * ru, cv + Math.sin(i * TAU / n) * rv]);
    return p;
  }
  const S = {
    // 回転：pivot を中心に M を掛け、pivot を T の位置へ置く
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || p;
      curM = M;
      curT = [v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, x0, x1, 0, mat, pat); }, // 断面 [y,z]
    ypr(y0, y1, pts, mat, pat) { prism(pts, y0, y1, 1, mat, pat); }, // 断面 [x,z]
    zpr(z0, z1, pts, mat, pat) { prism(pts, z0, z1, 2, mat, pat); }, // 断面 [x,y]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, w) { lines.push([a, b, c, w || 1, false]); },   // 奥行き判定のある実線（輪郭つき）
    fx(a, b, c, w) { lines.push([a, b, c, w || 1, true]); },      // 輪郭なしの線・点（光・水・模様）
    dot(a, c, w) { lines.push([a, a, c, w || 1, true]); },
    proj(x, y, z) { // 立体座標から画面上の位置
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [OX + K * (X - Y), OY + K * ((X + Y) * 0.5 - Z), X + Y + Z];
    },
    px(x, y, c) { overs.push([Math.round(x), Math.round(y), c]); }, // 画面座標の最前面ドット
    spark(a, r, c1, c2) {
      const q = S.proj(a[0], a[1], a[2]), x = Math.round(q[0]), y = Math.round(q[1]);
      S.px(x, y, WHITE);
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? (c2 || c1) : c1;
        S.px(x - k, y, c); S.px(x + k, y, c); S.px(x, y - k, c); S.px(x, y + k, c);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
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

  function stroke(L, over) {
    const [a, b, c, w, fx] = L;
    if (fx !== over) return;
    const ax = OX + K * (a[0] - a[1]), ay = OY + K * ((a[0] + a[1]) * 0.5 - a[2]);
    const bx = OX + K * (b[0] - b[1]), by = OY + K * ((b[0] + b[1]) * 0.5 - b[2]);
    const da = a[0] + a[1] + a[2], db = b[0] + b[1] + b[2];
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    const color = Array.isArray(c) ? c[2] : c, edge = Array.isArray(c) ? c[0] : OUT;
    for (let k = 0; k <= n; k++) {
      const u = k / n, x0 = Math.floor(ax + (bx - ax) * u), y0 = Math.floor(ay + (by - ay) * u), d = da + (db - da) * u + 1.5;
      for (let j = 0; j < w; j++) {
        for (let i = 0; i < w; i++) {
          const x = x0 + i, y = y0 + j;
          if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
          const q = y * size + x;
          if (d < dep[q]) continue;
          if (over) px[q] = color;
          else { col[q] = color; lin[q] = edge; dep[q] = d; oid[q] = -1; }
        }
      }
    }
  }

  function render(t) {
    prims = []; lines = []; overs = []; curM = null; curT = null;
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
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const L of lines) stroke(L, false);
    // 手前の立体の縁に濃い線、外周に輪郭
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (!col[i]) { px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0; continue; }
        const z = dep[i] + 7;
        px[i] = (col[l] && oid[l] !== oid[i] && dep[l] > z) || (col[r] && oid[r] !== oid[i] && dep[r] > z) ||
          (col[u] && oid[u] !== oid[i] && dep[u] > z) || (col[d] && oid[d] !== oid[i] && dep[d] > z) ? lin[i] : col[i];
      }
    }
    for (const L of lines) stroke(L, true);
    for (const q of overs) if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = Array.isArray(q[2]) ? q[2][2] : q[2];
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#b06a38"), woodD = ramp("#7a4426"), stone = ramp("#8d97b0"), red = ramp("#c82838"), redD = ramp("#8e1a30"), ridge = ramp("#463c5c");
  const paper = ramp("#f8f2e4", 0.34), paper2 = ramp("#e4dccc", 0.36), knot = ramp("#ffffff", 0.36);
  const rope = flat("#e8b06a"), ropeD = flat("#9c5a2c"), spk = flat("#fff09a"), gold = flat("#ffcb3d");

  function build(f, S) {
    const ph = f * TAU / N;
    const HX = 22;
    for (const s of [-1, 1]) {
      S.box(s * HX, 0, 2.5, 4.5, 6, 2.5, stone);
      S.cyl(s * HX, 0, 5, 43, 2.6, 2.6, wood);
    }
    S.box(0, 0, 39, HX + 4, 1.8, 2, wood);
    S.xpr(-HX - 5, HX + 5, [[-8, 43], [8, 43], [0, 50]], red, (x, y, z, nx, ny) => (((x + 40) % 5) < 1.2 ? redD : red));
    S.box(0, 0, 50.3, HX + 3, 1.3, 1.3, ridge);
    const ropeZ = (x, z) => z - Math.sin((x + HX) / (2 * HX) * Math.PI) * 2.5;
    for (const z of [32, 19]) {
      for (let x = -HX; x < HX; x += 4) S.line([x, 1.5, ropeZ(x, z)], [x + 4, 1.5, ropeZ(x + 4, z)], [ropeD[2], rope[2], rope[2]]);
    }
    const knotAt = (x, z, k, width) => {
      const sw = Math.sin(ph * 2 + k * 1.7) * 1.4;
      const hw = width === undefined ? 1.6 : width;
      const long = k % 3;
      S.ypr(2.2, 3.4, [[x - 1.8 - hw * 0.5 + sw, z - 9 + long], [x - 0.2 + sw, z - 10 + long], [x + 0.2, z], [x - hw, z]], paper);
      S.ypr(2.2, 3.4, [[x + 1.2 + sw, z - 8 - long], [x + 2.2 + hw * 0.5 + sw, z - 7 - long], [x + hw, z], [x + 0.6, z]], paper2);
      S.box(x, 2.6, z + 0.4, hw, 1.4, 1.7, knot);
    };
    const spots = [[-17, 0, 0], [-8.5, 0, 1], [0, 0, 2], [8.5, 0, 4], [17, 0, 6], [-17, 1, 7], [-8.5, 1, 8], [9, 1, 11], [17, 1, 13]];
    for (const [x, row, k] of spots) knotAt(x, ropeZ(x, row ? 19 : 32), k);
    // 新しい一枚がくるりと結ばれる
    const t = (f + 20) % N;
    if (t < 20) {
      const u = t / 20;
      knotAt(0, ropeZ(0, 19) - 6 + 6 * u, 10, Math.abs(Math.cos(u * Math.PI * 3)) * 2.2 + 0.4);
      if (t > 3) S.spark([-7 + u * 14, 7, 9 + u * 6], 1, spk);
    } else {
      knotAt(0, ropeZ(0, 19), 10);
      if (t < 26) S.spark([5, 6, 21], t < 23 ? 3 : 2, spk, gold);
    }
    S.ell(-8, 10, 1.5, 4, 3, 2, stone);
    S.ell(12, 9, 1.2, 3, 2.5, 1.6, stone);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return omikuji_rack_iso;
}
]);
