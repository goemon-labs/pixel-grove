window.pixelBatch("5751-iso",[
function(){
const stamina_bolt_iso = (() => {
  // 稲妻の行動力表示　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 46, OY = 53, EDGE = 6, ZM = 0.89;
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

  const yellow = ramp("#ffcb3d", 0.5), face = ramp("#ffe066", 0.4), navy = ramp("#545c76"), slot = flat("#3a2b47"), spark = hex("#fff09a"), gold = hex("#cf8d1e");
  const lost1 = flat("#ff6a58"), lost2 = flat("#fff09a");
  const front = (a, b) => (lx, ly, lz, nx, ny) => (ny > 0.5 ? b : a);
  function base() {}
  function build(f, S) {
    const hop = [0, 2, 3, 2, 0, 0, 1, 0];
    let cells = 5, partial = 0, by = 0, lost = false;
    if (f >= 12 && f < 24) { cells = 4; lost = f < 18; }
    else if (f >= 24 && f < 40) { cells = 4; partial = (f - 23) / 16; }
    if (f >= 40 || f < 8) by = hop[f % 8];
    // 稲妻（厚みのある板を2枚に分けて組む）
    const q = pts => pts.map(p => [p[0], p[1] + by]);
    S.fpr(-9, -1, q([[3, 46], [-13, 27], [-2, 27], [2.6, 33], [11, 46]]), yellow, front(yellow, face));
    S.fpr(-9, -1, q([[-2, 27], [-8, 12], [14, 34], [2.6, 34]]), yellow, front(yellow, face));
    S.line([2, -0.8, 43 + by], [-8, -0.8, 30 + by], WHITE, 2);
    // 五区切りのゲージ
    S.box(2, 9, 2, 27, 6, 2, navy);
    S.box(-25, 9, 6, 1.4, 6, 6, navy);
    S.box(29, 9, 6, 1.4, 6, 6, navy);
    for (let k = 0; k < 5; k++) {
      const x = -18 + k * 10;
      S.box(x, 9, 4.6, 4.2, 4.4, 0.8, slot);
      let h = k < cells ? 1 : k === cells ? partial : 0;
      if (h > 0) S.box(x, 9, 4.4 + 4 * h, 4.2, 4.4, 4 * h, yellow, front(yellow, face));
      if (h === 1) S.line([x - 3, 13.6, 11], [x - 1, 13.6, 11], WHITE, 2);
      if (lost && k === 4) S.box(x, 9, 8.4, 4.2, 4.4, 4, f % 2 ? lost1 : lost2);
    }
    if (lost) {
      const d = f - 12, p = S.P(22, 9, 14);
      S.puff(p[0] + d, p[1] - d, 1.6, spark, gold, OUT);
      S.puff(p[0] - 3 - d * 0.3, p[1] - 4 - d * 1.2, 1, spark, null, OUT);
    }
    const tw = Math.floor(f / 4) % 3, o = S.P(0, 0, 24);
    if (cells === 5) {
      S.spark(o[0] - 23, o[1] - 6 + tw * 2, tw === 1 ? 3 : 2, spark, gold);
      S.spark(o[0] + 22, o[1] - 2 - tw * 2, tw === 2 ? 3 : 2, spark, gold);
      S.spark(o[0] + 17, o[1] - 20 + tw, 1, spark);
    } else S.spark(o[0] - 22, o[1] - 2, 1 + (tw === 0 ? 1 : 0), spark, gold);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stamina_bolt_iso;
},
function(){
const sauna_hut_iso = (() => {
  // 湖畔の薪サウナ小屋　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 54, EDGE = 6, ZM = 0.67;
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

  const water = ramp("#2a55a8"), ripple = hex("#6fbcf0"), deck = ramp("#c47a45"), post = ramp("#4a2320"), seamD = hex("#733828");
  const wall = ramp("#4a3a5c"), seam = flat("#251728"), plankL = ramp("#5a4a6c"), roof = ramp("#8893b6"), roofD = ramp("#545c76");
  const brick = ramp("#545c76"), cap = ramp("#2e3346"), glow = flat("#ffcb3d"), glow2 = flat("#fff09a"), frameW = ramp("#c47a45"), door = ramp("#9c5434");
  const smoke = hex("#e6eefc"), smoke2 = hex("#b9c4de");
  const boards = (lx, ly, lz, nx, ny, nz) => {
    if (nz > 0.5) return wall;
    const u = Math.abs(nx) > 0.5 ? ly : lx;
    const m = ((u % 5) + 5) % 5;
    return m < 1 ? seam : m < 2 ? plankL : wall;
  };
  function base(S) {
    // 湖面
    S.cyl(2, 2, -6, -2, 31, 31, water);
    // 桟橋
    for (const [x, y] of [[14, -8], [14, 8], [28, -8], [28, 8]]) S.cyl(x, y, -4, 3, 1.7, 1.7, post);
    S.box(19, 0, 3, 13, 10, 1.4, deck, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 && ((lx % 5) + 5) % 5 < 1 ? post : deck));
    // 壁と切妻
    S.box(-7, 0, 14, 13, 13, 12, wall, boards);
    S.spr(-20, 6, [[-13, 26], [13, 26], [0, 37]], wall, boards);
    // 煙突
    S.box(-13, -6, 37, 3, 3, 10, brick);
    S.box(-13, -6, 48, 4, 4, 1.4, cap);
    // 屋根
    const tiles = m => (lx, ly, lz, nx) => (Math.abs(nx) < 0.5 && ((lx % 6) + 6) % 6 < 1 ? roofD : m);
    S.spr(-22, 9, [[0, 38], [0, 41.5], [-17, 27], [-15.6, 24.4]], roof, tiles(roof));
    S.spr(-22, 9, [[0, 38], [0, 41.5], [17, 27], [15.6, 24.4]], roof, tiles(roof));
    // 丸窓（左の壁）
    const ringW = [];
    for (let k = 0; k <= 16; k++) { const a = k * Math.PI / 8; ringW.push([-9 + Math.cos(a) * 6, 13.4, 14 + Math.sin(a) * 6]); }
    S.rod([-9, 12, 14], [-9, 13.6, 14], 5.4, 5.4, glow, null, false);
    S.ell(-10.5, 13.8, 15.5, 2.4, 0.5, 2.4, glow2);
    S.chain(ringW, 1.3, 1.3, frameW, 1.2);
    S.line([-9, 14.6, 9], [-9, 14.6, 19], seamD, 3);
    S.line([-14, 14.6, 14], [-4, 14.6, 14], seamD, 3);
    // 扉と隙間の明かり（右の壁）
    S.box(6.4, -1, 12, 0.9, 6, 9.6, door);
    S.box(6.4, 6.2, 12, 0.6, 1.2, 9.6, glow);
    S.line([8, -7, 15], [8, 5, 15], seamD, 3);
    S.line([8, -7, 8], [8, 5, 8], seamD, 3);
    S.ell(7.6, 3, 12, 0.9, 1, 1, glow2);
    // 手桶
    S.cyl(24, -5, 4, 9.5, 2.8, 3.4, deck);
    S.cyl(24, -5, 9.5, 10, 2.4, 2.4, post);
  }
  function build(f, S) {
    const t = f / 48;
    for (let k = 0; k < 8; k++) {
      const x = [27, 20, -4, 6, 30, -16, 14, -10][k] + 2 * Math.sin(Math.PI * 2 * t * 2 + k), y = [14, 20, 25, 21, -4, 22, 25, 18][k];
      S.line([x - 3, y + 1, -2], [x + 1, y - 2, -2], k % 2 ? ripple : hex("#3f86d6"), 0.5);
    }
    const top = S.P(-13, -6, 50);
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      S.puff(top[0] + p * 15 + Math.sin(p * 7) * 1.5, top[1] - 1 - p * 5, 2 + Math.sin(p * Math.PI) * 2.4, smoke, smoke2, OUT);
    }
    const gap = S.P(9, 7, 17);
    for (let k = 0; k < 3; k++) {
      const p = (t * 3 + k / 3) % 1;
      S.puff(gap[0] + p * 9, gap[1] - p * 13 + Math.sin(p * 9 + k) * 1.2, 1 + Math.sin(p * Math.PI) * 1.9, WHITE, smoke);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sauna_hut_iso;
},
function(){
const bandolier_iso = (() => {
  // 斜め掛けの弾帯　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 59, EDGE = 2, ZM = 0.81;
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

  const leather = ramp("#9c5434"), edge = ramp("#733828"), stitch = hex("#e3a566"), brass = ramp("#cf8d1e", 0.5), brassHi = ramp("#ffcb3d", 0.4);
  const copper = ramp("#c4452a"), copperHi = ramp("#ff8a5a", 0.4), loop = ramp("#c47a45"), steel = ramp("#b9c4de"), dark = flat("#2e3346");
  const gl = hex("#fff09a"), gd = hex("#ffcb3d");
  function base() {}
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48, sway = Math.sin(ph) * 3;
    const A = [-31, 34], B = [-4 - sway, 4 - sway], C = [31, 13];
    const at = t => { const u = 1 - t; return [u * u * A[0] + 2 * u * t * B[0] + t * t * C[0], u * u * A[1] + 2 * u * t * B[1] + t * t * C[1]]; };
    const frameAt = t => {
      const p = at(t), a = at(t - 0.02), b = at(t + 0.02), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz);
      return { p, d: [dx / l, dz / l], n: [-dz / l, dx / l] };
    };
    const side = (F, s, y) => [F.p[0] + F.n[0] * s, y, F.p[1] + F.n[1] * s];
    // 帯
    const M = 14;
    for (let i = 0; i < M; i++) {
      const a = frameAt(i / M), b = frameAt((i + 1.04) / M);
      const q = (F, s) => [F.p[0] + F.n[0] * s, F.p[1] + F.n[1] * s];
      S.fpr(-3, 3, [q(a, 7), q(b, 7), q(b, -7), q(a, -7)], leather);
      S.line(side(a, 5.6, 3.4), side(b, 5.6, 3.4), edge[1], 2);
      S.line(side(a, -5.6, 3.4), side(b, -5.6, 3.4), edge[1], 2);
    }
    for (let i = 1; i < 30; i += 2) S.line(side(frameAt(i / 30), 6.2, 3.6), side(frameAt((i + 0.4) / 30), 6.2, 3.6), stitch, 2.5);
    // 真鍮の筒
    const lit = Math.floor(f / 4) % 6;
    for (let k = 0; k < 6; k++) {
      const F = frameAt(0.15 + k * 0.14), on = k === lit;
      S.rod(side(F, -8, 5.2), side(F, 4, 5.2), 2.4, 2.4, on ? brassHi : brass, null, false);
      S.rod(side(F, -9, 5.2), side(F, -7.6, 5.2), 2.9, 2.9, on ? brassHi : brass, null, false);
      S.rod(side(F, 4, 5.2), side(F, 7, 5.2), 2, 1.8, on ? copperHi : copper, null, false);
      S.rod(side(F, 7, 5.2), side(F, 11, 5.2), 1.8, 0.4, on ? copperHi : copper, null, false);
      const o = [F.p[0] - F.n[0] * 2, F.p[1] - F.n[1] * 2];
      S.rod([o[0] - F.d[0] * 3, 7.4, o[1] - F.d[1] * 3], [o[0] + F.d[0] * 3, 7.4, o[1] + F.d[1] * 3], 1.2, 1.2, loop);
      if (on) { const s = side(F, 3, 8), p = S.P(s[0], s[1], s[2]); S.spark(p[0], p[1], 3, gl, gd); }
    }
    // 留め金と端の金具
    const e = at(0.01), z = at(0.99);
    S.rod([e[0], -3, e[1]], [e[0], 7, e[1]], 8, 8, brass, null, false);
    S.rod([e[0], 6, e[1]], [e[0], 8, e[1]], 4, 4, edge, null, false);
    S.box(e[0], 8.6, e[1] + 3, 1.2, 0.8, 5, brassHi);
    S.rod([z[0], -3, z[1]], [z[0], 6.4, z[1]], 6.4, 6.4, steel, null, false);
    S.rod([z[0], 6, z[1]], [z[0], 7, z[1]], 2.4, 2.4, dark, null, false);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bandolier_iso;
},
function(){
const tatzelwurm_iso = (() => {
  // アルプスの猫頭蛇竜　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35, OY = 52, EDGE = 6, ZM = 0.86;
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

  const green = ramp("#3a9a4c"), greenD = ramp("#1f6e4a"), belly = ramp("#ffcb3d", 0.5), fur = ramp("#e3a566"), furD = ramp("#9c5434"), pink = ramp("#ff9a8a", 0.4);
  const muzzle = ramp("#fff0de", 0.35), rock = ramp("#8893b6"), rockD = ramp("#545c76"), moss = ramp("#3a9a4c");
  const K = hex("#251728"), eye = hex("#ffcb3d"), eye2 = hex("#fff09a"), claw = hex("#ffffff"), whisk = hex("#e6eefc"), hissC = hex("#545c76");
  const scale = (lx, ly, lz) => null;
  function base(S) {
    // 岩
    const rk = (z1, pts, m) => S.vpr(-2, z1, pts, m);
    rk(9, [[-22, -10], [-6, -16], [2, -6], [-8, 6], [-20, 4]], rockD);
    rk(13, [[6, -22], [22, -18], [24, -4], [12, -2], [4, -10]], rock);
    rk(6, [[-12, 6], [6, 2], [12, 18], [-4, 24], [-16, 16]], rock);
    rk(4, [[8, 4], [24, 0], [26, 14], [16, 20]], rockD);
    S.ell(-16, -5, 9.4, 3.4, 3.4, 1.2, moss);
    S.ell(17, 9, 4.6, 4, 3, 1, moss);
  }
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48;
    const rise = 2.5 + 2.5 * Math.cos(ph), hiss = f < 16 || f >= 44;
    const wag = Math.sin(ph * 2) * 3;
    // 胴（うろこの縞）
    const pts = [[4, 2, 24 + rise], [-2, -3, 14 + rise * 0.5], [-7, -8, 9], [-4, -16, 8], [6, -18, 14], [15, -14, 17], [22, -12 + wag, 17], [24, -18 + wag, 22]];
    const radii = [7, 7.2, 7, 6.2, 5.2, 4.2, 3, 1.4];
    let n = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), m = Math.ceil(l / 2.1);
      for (let j = 0; j < m; j++, n++) {
        const k = j / m, r = radii[i] + (radii[i + 1] - radii[i]) * k;
        const c = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
        S.ball(c, r, n % 4 === 0 ? greenD : green);
      }
    }
    // 胸の黄色いうろこ
    S.chain([[5.5, 8, 22 + rise], [1, 3.5, 12 + rise * 0.5], [-1, 0, 8]], 3.4, 2.8, belly, 1.6);
    // 短い前脚
    for (const s of [-1, 1]) {
      const foot = [8 + s * 8, 14 - s * 3, 8];
      S.rod([3 + s * 5, 4 - s * 2, 18 + rise], foot, 3, 2.6, green);
      S.ell(foot[0] + 0.5, foot[1] + 2, foot[2] - 0.6, 3.6, 3.6, 2.4, fur);
      const p = S.P(foot[0] + 1.5, foot[1] + 5, foot[2] - 2);
      for (const d of [-2, 0, 2]) S.dot(p[0] + d, p[1] + 1, claw);
    }
    // 猫の頭（左手前向き）
    const h = [6, 6, 33 + rise];
    S.rot(Rz(1.12), h, [0, 0, 0]);
    S.ell(h[0], h[1], h[2], 9.6, 11, 9.6, fur);
    for (const s of [-1, 1]) {
      S.rod([h[0] - 1, h[1] + s * 6.5, h[2] + 6], [h[0] - 2, h[1] + s * 9.5, h[2] + 15], 4.4, 0.3, fur, null, false);
      S.rod([h[0] + 1.4, h[1] + s * 6.6, h[2] + 7], [h[0] + 0.2, h[1] + s * 9, h[2] + 12.4], 2.2, 0.3, pink, null, false);
      S.ell(h[0] + 1, h[1] + s * 8, h[2] - 3.5, 4.4, 4, 3.8, fur);
    }
    S.ell(h[0] + 7.6, h[1], h[2] - 3.2, 3.6, 5.6, 3.6, muzzle);
    for (const y of [-3.4, 0, 3.4]) S.line([h[0] + 7, h[1] + y, h[2] + 7], [h[0] + 4, h[1] + y * 0.8, h[2] + 10], furD[1], 4);
    const eyes = [-1, 1].map(s => S.P(h[0] + 9, h[1] + s * 5, h[2] + 2));
    const nose = S.P(h[0] + 11.4, h[1], h[2] - 1.4), mouth = S.P(h[0] + 11, h[1], h[2] - 5);
    const ws = [-1, 1].map(s => [S.P(h[0] + 9, h[1] + s * 4, h[2] - 3), S.P(h[0] + 8, h[1] + s * 15, h[2] - 2), S.P(h[0] + 8, h[1] + s * 14, h[2] - 6)]);
    S.rot();
    const map = { K, o: eye, p: eye2, W: WHITE };
    eyes.forEach(p => S.stamp(p[0], p[1], [".KKK.", "KpKoK", "KoKoK", "KoKoK", ".KKK."], map));
    S.stamp(nose[0], nose[1], ["xxx", ".x."], { x: hex("#d02432") });
    if (hiss) {
      S.stamp(mouth[0], mouth[1] + 1, [".KKKKK.", "KWKKKWK", "KWKKKWK", "KKcccKK", ".KKKKK."], { K, W: WHITE, c: hex("#ec3d3c") });
      const k = Math.floor(f / 2) % 2;
      S.sline(mouth[0] - 9 - k, mouth[1] + 2, mouth[0] - 13 - k, mouth[1] + 4, hissC);
      S.sline(mouth[0] - 7 - k, mouth[1] + 6, mouth[0] - 10 - k, mouth[1] + 9, hissC);
    } else S.stamp(mouth[0], mouth[1], [".K.", "K.K"], { K });
    for (const w of ws) { S.sline(w[0][0], w[0][1], w[1][0], w[1][1], whisk); S.sline(w[0][0], w[0][1] + 1, w[2][0], w[2][1], whisk); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tatzelwurm_iso;
},
function(){
const locksmith_iso = (() => {
  // 鍵開けの錠前師　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 52, EDGE = 6, ZM = 0.86;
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

  const gold = ramp("#ffcb3d", 0.5), goldD = ramp("#cf8d1e"), steel = ramp("#b9c4de"), dark = flat("#251728"), rivet = ramp("#8a5412");
  const pants = ramp("#2a55a8"), shirt = ramp("#3a9a4c"), apron = ramp("#9c5434"), skin = ramp("#f4b78a", 0.4), hair = ramp("#733828"), capC = ramp("#3f86d6"), boot = ramp("#733828"), floorC = ramp("#8893b6");
  const K = hex("#251728"), tool = hex("#e6eefc"), tool2 = hex("#b9c4de"), lineC = hex("#545c76"), sp = hex("#ffcb3d"), spD = hex("#cf8d1e"), chainC = hex("#ffcb3d");
  function base(S) {
    S.cyl(0, 2, -3, 0, 28, 28, floorC);
  }
  function build(f, S) {
    const open = f >= 28;
    const lift = !open ? 0 : f === 28 ? 3 : f === 29 ? 7 : f < 44 ? 6 : Math.max(0, 6 - (f - 43));
    const jig = f < 26 ? Math.sin(f * Math.PI / 3) : 0;
    // 大きな錠前（左手前の面に鍵穴）
    const X = 13, Y = -4;
    const sh = [[X - 7, Y, 24 + lift], [X - 7, Y, 35 + lift]];
    for (let k = 1; k <= 8; k++) { const a = Math.PI - k * Math.PI / 8; sh.push([X + Math.cos(a) * 7, Y, 35 + lift + Math.sin(a) * 8]); }
    sh.push([X + 7, Y, 26 + lift]);
    S.chain(sh, 2.6, 2.6, steel, 1.3);
    S.box(X, Y, 14, 11, 6, 13, gold, (lx, ly, lz, nx, ny, nz) => (lz < 4 || lz > 24 ? goldD : gold));
    for (const [dx, z] of [[-8, 4], [8, 4], [-8, 23], [8, 23]]) S.ell(X + dx, Y + 6, z, 1.3, 1, 1.3, rivet);
    S.ell(X - 0.5, Y + 6, 16, 3.6, 1, 3.6, dark);
    S.fpr(Y + 5, Y + 6.9, [[X - 2, 15], [X + 1, 15], [X + 3, 7], [X - 4, 7]], dark);
    // しゃがんだ職人（右向き）
    const hipX = -17, hipY = 6;
    for (const s of [-1, 1]) {
      const y = hipY + s * 4.5;
      const knee = [s > 0 ? -7 : -12, y + s, s > 0 ? 13 : 5];
      S.rod([hipX, y, 10], knee, 4, 3.6, pants);
      S.rod(knee, [s > 0 ? -9 : -22, y + s, 3], 3.4, 2.6, pants);
      S.ell((s > 0 ? -7.4 : -22), y + s, 2.4, 4.6, 2.8, 2.4, boot);
    }
    S.ell(hipX, hipY, 11, 6, 7, 5, pants);
    S.rod([hipX, hipY, 13], [-12, hipY - 2, 25], 6.6, 7, shirt);
    S.rod([hipX + 1.5, hipY + 2.5, 11], [-10.5, hipY + 1, 21], 4.6, 4.4, apron);
    // 頭（扉に耳を寄せる）
    const hd = [-7, hipY - 5, 34 + (open ? 1 : 0)];
    S.ell(hd[0], hd[1], hd[2], 8, 8, 8, skin);
    S.ell(hd[0] - 2.6, hd[1] - 1, hd[2] + 1.5, 8, 8.6, 7.6, hair);
    S.ell(hd[0] + 0.6, hd[1], hd[2] + 6, 7.6, 7.8, 4, capC);
    S.ell(hd[0] + 7, hd[1], hd[2] + 5, 4, 4.4, 1.2, capC);
    S.ell(hd[0] + 1.5, hd[1] + 2.5, hd[2] - 1, 7, 6.6, 6, skin);
    S.ell(hd[0] - 2, hd[1] + 7.8, hd[2] - 0.5, 2.4, 1.6, 2.8, skin);
    const eyeP = S.P(hd[0] + 7, hd[1] + 5.5, hd[2] + 0.5), eyeQ = S.P(hd[0] + 8.6, hd[1] - 0.5, hd[2] + 0.5);
    if (open) { S.stamp(eyeP[0], eyeP[1], [".K.", "K.K"], { K }); S.stamp(eyeQ[0], eyeQ[1], [".K.", "K.K"], { K }); }
    else { S.stamp(eyeP[0], eyeP[1], ["WK", "KK", "KK"], { K, W: WHITE }); S.stamp(eyeQ[0], eyeQ[1], ["K", "K", "K"], { K }); }
    const m = S.P(hd[0] + 8, hd[1] + 3.5, hd[2] - 3.6);
    S.stamp(m[0], m[1], open ? ["m.m", ".m."] : ["mm"], { m: hex("#733828") });
    // 腕と細い道具
    const hand = [-2 + jig * 0.6, 7, 17 + jig];
    S.rod([-13, hipY + 4, 25], [-11, 11, 17], 3.4, 3, shirt);
    S.rod([-11, 11, 17], hand, 3, 2.6, shirt);
    S.ball(hand, 3, skin);
    S.line(hand, [X - 2, Y + 7.4, 14], tool, 4);
    S.line([hand[0], hand[1] + 1, hand[2] - 3], [X - 4, Y + 8, 9 - jig], tool2, 4);
    S.line([X - 4, Y + 8, 9 - jig], [X - 1, Y + 7.6, 11 - jig], tool2, 4);
    // 腰の鍵束
    const sw = Math.sin(Math.PI * 2 * f / 16) * 2;
    const hub = [hipX - 1, hipY + 9, 13];
    const ringK = [];
    for (let k = 0; k <= 10; k++) { const a = k * Math.PI / 5; ringK.push([hub[0] + Math.cos(a) * 3, hub[1], hub[2] + Math.sin(a) * 3]); }
    S.chain(ringK, 1, 1, gold, 1);
    [[-4, 7, gold], [0, 9, steel], [4, 8, goldD]].forEach(([dx, l, m2]) => {
      const end = [hub[0] + dx * 1.4 + sw, hub[1] + 1, hub[2] - 1 - l];
      S.rod([hub[0] + dx * 0.5, hub[1] + 0.5, hub[2] - 2], end, 1.1, 1.1, m2);
      S.box(end[0] + 1.6, end[1], end[2], 1.4, 0.8, 1, m2);
    });
    if (!open && f % 8 < 4) {
      const p = S.P(X - 11, Y + 6, 34);
      S.sline(p[0], p[1], p[0] - 1, p[1] - 3, lineC); S.sline(p[0] + 5, p[1] + 1, p[0] + 7, p[1] - 2, lineC);
    }
    if (open && f < 40) {
      const r = f % 4 < 2 ? 3 : 2, p = S.P(X + 8, Y, 44);
      S.spark(p[0] + 4, p[1] + 1, r, sp, spD);
      S.spark(p[0] - 17, p[1] - 3, 5 - r, sp);
      S.sline(p[0] + 7, p[1] + 9, p[0] + 9, p[1] + 8, spD);
      S.sline(p[0] + 7, p[1] + 14, p[0] + 10, p[1] + 14, spD);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return locksmith_iso;
},
function(){
const storage_full_iso = (() => {
  // 保存容量の不足　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 45, OY = 57, EDGE = 6, ZM = 0.72;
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

  const boxC = ramp("#8893b6"), lidC = ramp("#b9c4de"), baseC = ramp("#545c76"), win = ramp("#2e3346"), dark = flat("#2e3346");
  const paper = ramp("#fffaf2", 0.3), fold = ramp("#b9c4de", 0.3), ink = hex("#3f86d6"), ink2 = hex("#8893b6");
  const red = ramp("#d02432"), redHi = ramp("#ff6a58"), amber = ramp("#ffcb3d", 0.5), green = ramp("#3a9a4c"), grayT = ramp("#8893b6"), K = hex("#251728"), tick = hex("#251728"), shine = hex("#e6eefc"), alert = hex("#ff9c32");
  function base(S) {
    S.box(-4, 0, 2, 17, 17, 2, baseC);
  }
  function build(f, S) {
    const t = (f + 30) % 48;
    const level = Math.min(1, 0.12 + t / 30), over = t >= 27, hot = level > 0.72;
    const shake = over && t < 42 ? (f % 2) * 0.8 : 0;
    const cx = -4 + shake;
    const doc = (pos, tilt, spin) => {
      S.rot(mul(Rz(spin), Ry(tilt)), pos, [0, 0, 0]);
      const [x, y, z] = pos;
      S.fpr(y - 1.2, y + 1.2, [[x - 5.5, z - 7], [x + 5.5, z - 7], [x + 5.5, z + 4], [x + 2.5, z + 7], [x - 5.5, z + 7]], paper);
      S.line([x - 3, y + 1.6, z + 3], [x + 1, y + 1.6, z + 3], ink, 3);
      S.line([x - 3, y + 1.6, z], [x + 3, y + 1.6, z], ink2, 3);
      S.line([x - 3, y + 1.6, z - 3], [x + 3, y + 1.6, z - 3], ink2, 3);
      S.rot();
    };
    // 保存箱
    S.box(cx, 0, 22, 14, 14, 18, boxC);
    S.box(cx, 0, 41, 15, 15, 1.4, lidC);
    S.box(cx, -1, 42.6, 10, 2.4, 0.5, dark);
    // 目盛り窓（左の面）
    S.box(cx - 2, 14, 21, 10, 0.8, 14.5, win);
    const h = 13 * level, col = hot ? red : level > 0.45 ? amber : green;
    S.box(cx - 2, 14.8, 7.5 + h, 8.4, 0.7, h, col);
    S.box(cx - 2, 15.6, 7.5 + h * 2 - 0.8, 8.4, 0.3, 0.8, hot ? redHi : col);
    for (let z = 13; z < 33; z += 5) S.line([cx - 10, 16.4, z], [cx - 6, 16.4, z], tick, 2);
    S.line([cx - 9, 16.4, 27], [cx - 9, 16.4, 31], shine, 2);
    // 右の面のランプ
    for (let k = 0; k < 3; k++) S.box(cx + 14.4, 6 - k * 6, 9, 0.6, 1.8, 1.6, k === 0 && hot && f % 4 < 2 ? redHi : k === 1 ? green : dark);
    // 書類
    if (over) {
      const p = (t - 27) / 21;
      doc([-14 - p * 16, 6 + p * 8, 50 + Math.sin(p * 2.6) * 12 - p * p * 40], -p * 3, p * 2);
      const q = ((t - 30 + 48) % 48) / 18;
      if (q < 1) doc([4 + q * 18, -8 - q * 6, 50 + Math.sin(q * 2.4) * 10 - q * q * 34], q * 3, -q * 2);
      doc([cx - 2, -1, 49 + (t % 4 < 2 ? 2 : 0)], 0.3, 0);
    } else if (t < 22) doc([-4, -1, 58 - (t % 11) * 1.3], 0, 0);
    else doc([-4, -1, 47], 0, 0);
    // 三角の注意
    const lit = over && t % 6 < 4;
    const tc = lit ? amber : hot ? ramp("#cf8d1e") : grayT;
    S.fpr(14, 19, [[9, 1], [33, 1], [23, 22], [19, 22]], tc);
    S.box(21, 19.6, 12, 1.6, 0.6, 4.6, dark);
    S.box(21, 19.6, 4.6, 1.6, 0.6, 1.6, dark);
    if (lit) {
      const p = S.P(21, 17, 23);
      S.sline(p[0], p[1] - 3, p[0], p[1] - 6, alert);
      S.sline(p[0] + 7, p[1] + 1, p[0] + 10, p[1] - 2, alert);
      S.sline(p[0] - 7, p[1] + 1, p[0] - 10, p[1] - 2, alert);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return storage_full_iso;
},
function(){
const yeti_crab_iso = (() => {
  // 毛深い雪男ガニ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 53, EDGE = 4, ZM = 0.69;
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

  const rock = ramp("#545c76"), rockHi = ramp("#8893b6"), shell = ramp("#ecd2b8", 0.45), white = ramp("#fff0de", 0.45), fur = ramp("#ffcb3d", 0.45), furD = ramp("#cf8d1e"), leg = ramp("#c9a98f"), ember = flat("#e06a22");
  const K = hex("#251728"), hi = hex("#fff09a"), gold = hex("#ffcb3d"), gold2 = hex("#cf8d1e"), bub = hex("#6fbcf0"), bubD = hex("#3f86d6"), pink = hex("#ff9a8a"), seam = hex("#c9a98f"), mouth = hex("#a85f4a");
  function base(S) {
    S.cyl(0, 0, -5, 0, 27, 25, rock);
    for (const [x, y, z] of [[-18, 8, 13], [8, -20, 17]]) {
      S.cyl(x, y, 0, z, 6, 3.4, rockHi);
      S.cyl(x, y, z, z + 1, 2.4, 2.4, ember);
    }
    for (const [x, y, r] of [[18, 10, 3.4], [-6, 20, 2.8], [14, -10, 2.6], [-20, -8, 3]]) S.ell(x, y, 0, r, r, r * 0.7, rockHi);
  }
  function build(f, S) {
    const ph = Math.PI * 2 * f / 48;
    // 体は右手前向き（+x+y方向）
    const F = [0.64, 0.77], R = [0.77, -0.64];
    const at = (fw, sd, z) => [F[0] * fw + R[0] * sd, F[1] * fw + R[1] * sd, z];
    // 脚
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const m = Math.sin(ph * 2 + k * 2 + s) * 1.6;
        const root = at(3 - k * 4, s * 9, 12), knee = at(5 - k * 7, s * (18 + k * 0.5), 16 + m), tip = at(6 - k * 9, s * (21 + k * 0.5), 1);
        S.rod(root, knee, 2.2, 1.8, leg);
        S.rod(knee, tip, 1.8, 0.9, shell);
      }
    }
    // 胴
    S.ell(0, 0, 13, 12, 12, 9, shell);
    S.ell(F[0] * 3, F[1] * 3, 17, 9, 9, 7.4, white);
    const eyes = [-1, 1].map(s => at(10.6, s * 4, 21));
    for (const e of eyes) S.ball(e, 2.6, white);
    // はさみ腕
    for (const s of [-1, 1]) {
      const w = Math.sin(ph + (s > 0 ? Math.PI : 0));
      const sh = at(5, s * 9, 16), el = at(6, s * (21 + w), 23 + w * 2), wr = at(9 + w, s * (17 - w * 2), 36 + w * 4);
      S.rod(sh, el, 3.6, 3.4, shell);
      S.rod(el, wr, 4, 5, fur);
      S.ball(wr, 5.8, fur);
      const o = Math.sin(ph * 2 + s) > 0 ? 2.4 : 0.6;
      for (const d of [-1, 1]) {
        const a = [wr[0] + R[0] * d * 3, wr[1] + R[1] * d * 3, wr[2] + 3], b = [wr[0] + R[0] * d * (4 + o), wr[1] + R[1] * d * (4 + o), wr[2] + 9], c = [wr[0] + R[0] * d, wr[1] + R[1] * d, wr[2] + 13];
        S.rod(a, b, 2.4, 1.8, white);
        S.rod(b, c, 1.8, 0.6, white);
      }
      // 金色の毛
      for (let k = 0; k <= 9; k++) {
        const q = k / 9, p = [el[0] + (wr[0] - el[0]) * q, el[1] + (wr[1] - el[1]) * q, el[2] + (wr[2] - el[2]) * q];
        const j = Math.sin(k * 2.3 + ph * 3);
        const a = S.P(p[0] + R[0] * s * 4, p[1] + R[1] * s * 4, p[2]);
        S.sline(a[0], a[1], a[0] + s * (2 + Math.round(j)), a[1] + 3, k % 2 ? gold : hi);
        if (k % 3 === 0) { const b = S.P(p[0] + F[0] * 4.4, p[1] + F[1] * 4.4, p[2]); S.sline(b[0], b[1], b[0] + Math.round(j), b[1] + 3, gold2); }
      }
    }
    for (const e of eyes) {
      const p = S.P(e[0] + 1.6, e[1] + 1.6, e[2] + 1.6);
      S.stamp(p[0], p[1], ["WK", "KK", "KK"], { K, W: WHITE });
    }
    const m = S.P(...at(12, 0, 16));
    S.stamp(m[0], m[1], ["pp.....pp", "...m.m...", "....m...."], { p: pink, m: mouth });
    for (const sd of [-6, -2, 2, 6]) { const p = S.P(...at(11, sd, 9)); S.sline(p[0], p[1], p[0], p[1] + 2, gold); S.dot(p[0] + 1, p[1], hi); }
    // 泡
    const o = S.P(0, 0, 14);
    for (let k = 0; k < 7; k++) {
      const p = (f / 48 * (1 + k % 2) + k * 0.37) % 1;
      const bx = o[0] + [-30, 29, -26, 26, 0, -33, 32][k] + Math.sin(p * 9 + k) * 2;
      const by = o[1] + (k === 4 ? -22 : 2) - p * (k === 4 ? 12 : 34);
      S.puff(bx, by, 1 + (k % 3) * 0.6, bub, bubD);
      S.dot(bx - 0.5, by - 0.5, WHITE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yeti_crab_iso;
},
function(){
const vascular_stent_iso = (() => {
  // 血管を広げる網の筒　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 40, EDGE = 6, ZM = 0.74;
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

  const wallIn = ramp("#a3162a", 0.5), wallLit = ramp("#d02432", 0.45), rim = ramp("#ff6a58", 0.45), rimO = ramp("#d02432"), cell = ramp("#ec3d3c", 0.5), cellD = flat("#a3162a");
  const mesh = hex("#e6eefc"), meshD = hex("#8893b6"), meshM = hex("#b9c4de"), arrow = hex("#d02432"), gl = hex("#e6eefc"), ox = hex("#ff9a8a");
  function base() {}
  function build(f, S) {
    const t = (f + 30) % 48;
    const o = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 42 ? 1 : (48 - t) / 6;
    const e = o * o * (3 - 2 * o);
    const half = x => {
      const d = Math.abs(x);
      const k = d < 15 ? 1 : d > 25 ? 0 : 0.5 + 0.5 * Math.cos((d - 15) / 10 * Math.PI);
      return 11 + (5 + 9 * e - 11) * k;
    };
    const P = (x, r, deg) => { const a = deg * Math.PI / 180; return [x, Math.cos(a) * r, Math.sin(a) * r]; };
    const yz = (r, deg) => { const p = P(0, r, deg); return [p[1], p[2]]; };
    // 手前を切り開いた血管（奥と底の壁だけを組む）
    for (let x = -30; x < 30; x += 4) {
      const r = half(x + 2);
      for (let a = 126; a < 330; a += 17) {
        S.spr(x, x + 4.05, [yz(r, a), yz(r, a + 17.4), yz(r + 5, a + 17.4), yz(r + 5, a)], a === 228 || a === 245 ? wallLit : wallIn);
      }
      S.spr(x, x + 4.05, [yz(r - 0.2, 112), yz(r, 126.4), yz(r + 5, 126.4), yz(r + 5, 112)], rim);
      S.spr(x, x + 4.05, [yz(r, 330), yz(r - 0.2, 344), yz(r + 5, 344), yz(r + 5, 330)], rimO);
    }
    // 血の粒
    for (let k = 0; k < 5; k++) {
      const x = -24 + ((k * 48 / 5 + f * (k % 2 ? 2 : 1)) % 48);
      const r = half(x);
      const ly = [-0.35, 0.45, 0.05, -0.45, 0.5][k], lz = [0.2, -0.3, -0.5, -0.1, 0.25][k];
      const c = [x, ly * r, lz * r];
      S.ell(c[0], c[1], c[2], 3.4, 4, 4, cell);
      S.ell(c[0] + 2.8, c[1] + 0.7, c[2] + 0.7, 1, 1.6, 1.6, cellD);
    }
    // 網の筒
    const r = half(0) - 0.6;
    for (let k = 0; k < 3; k++) {
      const x = -15 + k * 10;
      for (let j = 0; j < 8; j++) {
        const a = j * 45 + 20;
        for (const d of [-1, 1]) {
          const p0 = P(x, r, a), p1 = P(x + 5, r, a + 22.5 * d), p2 = P(x + 10, r, a);
          const front = Math.sin((a + 11 * d + 45) * Math.PI / 180) > 0;
          const c = front ? mesh : meshD;
          S.line(p0, p1, c, 2); S.line(p1, p2, c, 2);
        }
      }
    }
    for (const x of [-15, 15]) {
      for (let a = 0; a < 360; a += 20) S.line(P(x, r, a), P(x, r, a + 20), Math.sin((a + 55) * Math.PI / 180) > 0 ? meshM : meshD, 2);
    }
    if (o > 0 && o < 1) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [-9, 9]) {
        const u = S.P(x, -(half(x) + 5) * 0.4, (half(x) + 5) * 0.95), b = S.P(x, (half(x) + 5) * 0.7, -(half(x) + 5) * 0.75);
        for (const [p, s] of [[u, -1], [b, 1]]) {
          const y = p[1] + s * (4 + d);
          S.sline(p[0], y, p[0], y + s * 5, arrow);
          S.sline(p[0] - 2, y + s * 3, p[0], y + s * 5, arrow);
          S.sline(p[0] + 2, y + s * 3, p[0], y + s * 5, arrow);
        }
      }
    } else if (o === 1) {
      const a = S.P(-12, -r * 0.3, r * 0.95), b = S.P(14, r * 0.95, -r * 0.3);
      S.spark(a[0], a[1], f % 8 < 4 ? 2 : 1, gl);
      S.spark(b[0], b[1], f % 8 < 4 ? 1 : 2, gl);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return vascular_stent_iso;
},
function(){
const belly_button_iso = (() => {
  // まんまるおへそ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 61, EDGE = 6, ZM = 0.79;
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

  const skin = ramp("#f4b78a", 0.4), skinL = ramp("#ffd9b3", 0.4), dentC = ramp("#d98e68", 0.4), hole = ramp("#a85f4a"), core = flat("#733828");
  const shirt = ramp("#3a9a4c"), shirtHi = ramp("#72c24e"), cream = ramp("#fffaf2", 0.3), pants = ramp("#2a55a8"), belt = ramp("#3f86d6"), btn = ramp("#ffcb3d");
  const wave = hex("#d98e68"), shine = hex("#fffaf2");
  function base() {}
  function build(f, S) {
    const wob = f >= 10 && f < 34 ? Math.sin((f - 10) * Math.PI / 4) * (1 - (f - 10) / 24) : 0;
    const breath = Math.sin(Math.PI * 2 * f / 48) * 0.6;
    const dent = f < 4 ? 0 : f < 18 ? 1 - (f - 4) / 14 : 0;
    const R = 19 + wob * 2.2 + breath, H = 19 - wob * 2 - breath * 0.5, cz = 25 - wob;
    // 正面は左手前（+y寄り）
    const dir = (az, el) => [Math.cos(az) * Math.cos(el), Math.sin(az) * Math.cos(el), Math.sin(el)];
    const N0 = dir(1.0, 0.02), D0 = dir(0.3, -0.04);
    const ang = (v, x, y, z) => Math.acos(Math.max(-1, Math.min(1, v[0] * x + v[1] * y + v[2] * z)));
    S.cyl(0, 0, 9, 40, 14, 14, skin);
    S.ell(0, 0, cz, R, R, H, skin, (lx, ly, lz) => {
      const x = lx / R, y = ly / R, z = (lz - cz) / H, l = Math.hypot(x, y, z);
      const a = ang(N0, x / l, y / l, z / l);
      if (a < 0.075) return core;
      if (a < 0.15) return hole;
      if (a < 0.23) return z / l > N0[2] ? dentC : skinL;
      if (dent > 0 && ang(D0, x / l, y / l, z / l) < 0.2 * dent + 0.05) return dentC;
      return skin;
    });
    // ズボンと両脚
    const Fx = Math.cos(1.0), Fy = Math.sin(1.0), Rx1 = Fy, Ry1 = -Fx;
    for (const s of [-1, 1]) S.cyl(Rx1 * s * 9, Ry1 * s * 9, -3, 10, 7, 8.4, pants);
    S.cyl(0, 0, 6, 13.5, 17.6, 19, pants);
    S.cyl(0, 0, 11.5, 15, 19.4, 19.6, belt);
    S.ball([Fx * 19.6, Fy * 19.6, 13], 2.4, btn);
    S.line([Fx * 19.5, Fy * 19.5, 11], [Fx * 18.4, Fy * 18.4, 6], belt[1], 4);
    // まくれたシャツと胸・肩
    S.cyl(0, 0, 36, 52, 16, 17.6, shirt);
    S.ell(0, 0, 51, 17.6, 17.6, 6, shirt);
    S.cyl(0, 0, 34.5, 38.5, 18.2, 18.2, cream);
    S.cyl(0, 0, 55, 59, 6, 5.4, skin);
    S.cyl(0, 0, 55.6, 57.4, 8, 7, shirtHi);
    // 両腕
    for (const s of [-1, 1]) {
      const sh = [Rx1 * s * 17, Ry1 * s * 17, 50], el = [Rx1 * s * 23, Ry1 * s * 23, 35 + wob], hand = [Rx1 * s * 23 + Fx * 2, Ry1 * s * 23 + Fy * 2, 21 + wob * 2];
      S.rod(sh, el, 5.4, 4.2, shirt);
      S.rod(el, hand, 3.4, 2.8, skin);
      S.ball(hand, 3.6, skin);
    }
    // ほお紅のような艶
    const g = S.P(...dir(1.55, 0.3).map((v, i) => v * (i === 2 ? H : R) + (i === 2 ? cz : 0)));
    S.stamp(g[0], g[1], [".WW", "WW.", "W.."], { W: shine });
    // 指
    if (f < 12 || f >= 44) {
      const k = f >= 44 ? (f - 44) / 6 : f < 4 ? (f + 1) / 4 : f < 7 ? 1 : Math.max(0, (12 - f) / 6);
      const n = D0, push = (1 - k) * 9 - k * 0.6;
      const tip = [n[0] * (R + push + 2), n[1] * (R + push + 2), cz + n[2] * (H + push + 2)];
      const mid = [tip[0] + 10, tip[1] - 2, tip[2] - 4];
      S.rod(tip, mid, 2.8, 3.4, skinL);
      S.ball([mid[0] + 3, mid[1] - 1, mid[2] - 2], 5, skin);
    }
    if (f >= 10 && f < 30 && f % 4 < 3) {
      const o = S.P(0, 0, cz), w = 34;
      for (const s of [-1, 1]) { S.sline(o[0] + s * w - s, o[1] - 3, o[0] + s * w + s, o[1], wave); S.sline(o[0] + s * w + s, o[1], o[0] + s * w - s, o[1] + 3, wave); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return belly_button_iso;
},
function(){
const blindfold_tag_iso = (() => {
  // 目隠し鬼　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 59, EDGE = 6, ZM = 0.82;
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

  const shirt = ramp("#ffcb3d", 0.5), stripe = ramp("#3f86d6"), pants = ramp("#2a55a8"), pantsD = ramp("#1d2f6b"), shoe = ramp("#9c5434"), skin = ramp("#f4b78a", 0.4), hair = ramp("#733828"), cloth = ramp("#d02432", 0.5), clothD = ramp("#a3162a"), floorC = ramp("#72c24e"), floorD = ramp("#3a9a4c");
  const K = hex("#251728"), lip = hex("#6e0f1e"), blush = hex("#ff9a8a"), palm = hex("#ffd9b3"), palmD = hex("#a85f4a"), pop = hex("#e06a22");
  function base(S) {
    S.cyl(0, 0, -3, 0, 24, 24, floorD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? floorC : floorD));
  }
  function build(f, S) {
    const ph = Math.PI * 2 * f / 24;
    const step = Math.sin(ph);
    const bob = Math.abs(step) > 0.7 ? 0 : 1;
    const lean = Math.sin(Math.PI * 2 * f / 48) * 1.6;
    // 右手前（+x）へ両手を伸ばして歩く。y+が手前の側
    const x = -7, y = lean;
    for (const s of [-1, 1]) {
      const m = step * s, lift = Math.max(0, m) * 4;
      const foot = [x + 9 * m, y + s * 5, 3 + lift];
      const knee = [x + 4 * m + 2, y + s * 5, 10 + lift * 0.6];
      S.rod([x, y + s * 4.5, 17], knee, 3.8, 3.4, s > 0 ? pants : pantsD);
      S.rod(knee, foot, 3.2, 2.6, s > 0 ? pants : pantsD);
      S.ell(foot[0] + 2, foot[1], foot[2] - 0.6, 4.6, 3, 2.4, shoe);
    }
    // 胴（横じま）
    const z0 = 16 + bob;
    S.cyl(x, y, z0, z0 + 15, 7.6, 6.4, shirt, (lx, ly, lz) => (((lz - z0 + 1) % 5) < 2 ? stripe : shirt));
    S.ell(x, y, z0 + 15, 6.4, 6.4, 2.4, shirt);
    // 頭
    const hx = x + 2, hz = z0 + 27;
    S.ell(hx, y, hz, 11, 11, 11, skin);
    S.ell(hx - 2.4, y, hz + 2.6, 11.4, 11.6, 10.6, hair);
    S.ell(hx + 0.5, y, hz + 7, 10, 10.4, 6, hair);
    S.chain([[hx, y, hz + 13], [hx + 3, y, hz + 16], [hx + 6, y, hz + 14.5]], 1.8, 1, hair);
    S.ell(hx - 1, y + 10.6, hz - 2, 2.4, 1.6, 3, skin);
    // 目隠しの帯
    S.cyl(hx, y, hz - 1.6, hz + 3.8, 11.7, 11.6, cloth, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? null : lz < hz - 0.4 ? clothD : cloth));
    // 結び目とたれ
    const fl = Math.sin(ph * 2) * 2.4;
    const k0 = [hx - 12, y, hz + 1];
    S.ball(k0, 3, cloth);
    S.chain([k0, [hx - 17, y + 2, hz + 1 + fl], [hx - 22, y + 3, hz - fl]], 2.4, 1.2, cloth);
    S.chain([k0, [hx - 15, y - 2, hz - 6 - fl], [hx - 19, y - 3, hz - 9 + fl]], 2.2, 1, clothD);
    // 腕（前へ突き出す）
    for (const s of [-1, 1]) {
      const hz2 = z0 + 11 + s * step * 3;
      const elbow = [x + 10, y + s * 9, z0 + 8 + s * step];
      const hand = [x + 19, y + s * 7, hz2];
      S.rod([x + 1, y + s * 7, z0 + 13], elbow, 3, 2.6, shirt);
      S.rod(elbow, hand, 2.4, 2.2, skin);
      S.ell(hand[0] + 1.6, hand[1], hand[2], 3.2, 3.2, 3.4, skin);
      S.rod([hand[0] + 3, hand[1], hand[2] + 1], [hand[0] + 6, hand[1], hand[2] + 4], 1.2, 1, skin);
      S.rod([hand[0] + 3, hand[1], hand[2] - 1], [hand[0] + 7, hand[1], hand[2]], 1.2, 1, skin);
    }
    const mo = S.P(hx + 8.6, y + 6.4, hz - 6), bl = S.P(hx + 5, y + 9.4, hz - 4);
    S.stamp(mo[0], mo[1], f % 24 < 12 ? [".KK.", "KllK", ".KK."] : [".KK."], { K, l: lip });
    S.stamp(bl[0], bl[1], ["bbb"], { b: blush });
    // 手拍子の印
    const clap = (cx, cy, p) => {
      const gap = p < 4 ? 3 - p : 1;
      for (const s of [-1, 1]) {
        for (let r = -3; r <= 3; r++) for (let c = 0; c < 3; c++) {
          if (c === 2 && Math.abs(r) > 2) continue;
          S.dot(cx + s * (gap + c), cy + r + c * 0.5, c === 2 || Math.abs(r) === 3 ? palmD : palm);
        }
      }
      if (p >= 3 && p < 8) {
        S.sline(cx, cy - 6, cx, cy - 8, pop);
        S.sline(cx - 5, cy - 5, cx - 6, cy - 7, pop);
        S.sline(cx + 5, cy - 5, cx + 6, cy - 7, pop);
      }
    };
    const o = S.P(0, 0, 20);
    clap(o[0] + 27, o[1] - 23, (f + 2) % 12);
    clap(o[0] + 28, o[1] + 18, (f + 8) % 12);
    clap(o[0] - 29, o[1] + 14, (f + 5) % 12);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return blindfold_tag_iso;
}
]);
