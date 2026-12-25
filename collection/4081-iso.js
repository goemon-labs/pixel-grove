window.pixelBatch("4081-iso",[
function(){
const water_ring_game_iso = (() => {
  // ウォーターリングゲーム　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 62, K = 0.87, EDGE = 6;
  const blue = ramp("#59bfe4"), blueD = ramp("#2f8fc4"), blueL = ramp("#9be2f4", 0.35), win = ramp("#cdf4fb", 0.3), win2 = ramp("#9be2f4", 0.3), win3 = ramp("#59bfe4", 0.35);
  const red = ramp("#d02432"), yellow = ramp("#ffcb3d"), green = ramp("#3aa655"), purple = ramp("#8b4fc0"), rose = ramp("#ec3d3c"), seat = ramp("#1c5f8f");
  const W = hex("#ffffff"), H = hex("#59bfe4");
  // 正面は左面（+y）。横幅x、高さz、奥行きy

  function still(s) {
    // 本体：角を丸めた箱（奥の枠と下の台）
    const body = (x0, z0, x1, z1, r) => [[x0 + r, z0], [x1 - r, z0], [x1, z0 + r], [x1, z1 - r], [x1 - r, z1], [x0 + r, z1], [x0, z1 - r], [x0, z0 + r]];
    s.ypr(-7, 7, body(-21, 0, 21, 56, 5), blue, (lx, ly, lz, nx, ny) => {
      if (ny > 0.5) {
        if (lz < 16) return Math.abs(lz - 15) < 1 ? blueL : blueD;
        if (Math.abs(lx) < 17 && lz > 20 && lz < 52) return Math.abs(lx) > 15.6 || lz < 21.6 || lz > 50.4 ? seat : lz > 42 ? win : lz > 29 ? win2 : win3;
        return lz > 54 ? blueL : blue;
      }
      return lz < 16 ? blueD : blue;
    });
    // 二本の棒
    for (const x of [-8, 8]) {
      s.box(x, 8, 23.5, 4.6, 1.2, 1.8, yellow);
      s.cyl(x, 8, 24, 39, 1.1, 1.1, yellow);
      s.ell(x, 8, 39.5, 1.8, 1.8, 1.8, yellow);
    }
    s.disk(-14, 8, 7, 9.4, 2.8, yellow);
    s.disk(14, 8, 7, 9.4, 2.8, yellow);
    s.disk(0, 8.5, 7, 8, 8, seat);
  }

  // 正面に浮かぶ輪（画面内の楕円として重ね描き）
  function ring(s, x, z, tilt, c1, c2) {
    for (let a = 0; a < TAU; a += 0.07) {
      for (const [r, c] of [[5.2, c1], [4.4, c2]]) {
        const u = Math.cos(a) * r, v = Math.sin(a) * r * tilt;
        s.dot(x + u, 10, z + v + 0.4, v > 0 ? c2[3] : c, 3);
      }
    }
  }

  function build(f, s) {
    const t = f / N;
    const lift = t < 0.08 ? 0 : t < 0.36 ? Math.sin((t - 0.08) / 0.28 * Math.PI / 2) : 0.5 + 0.5 * Math.cos((t - 0.36) / 0.64 * Math.PI);
    const rings = [[red, -11, 25.5, 15, 0], [yellow, 0, 25, 24, 1.7], [green, 11, 26, 16, 3.1], [purple, 2, 36, 10, 4.4]];
    for (const [c, x0, z0, h, p0] of rings) {
      const x = x0 + 2.4 * Math.sin(t * Math.PI * 4 + p0) * (0.3 + lift);
      const tilt = 0.45 + 0.35 * Math.abs(Math.sin(t * Math.PI * 4 + p0));
      ring(s, x, z0 + h * lift, tilt, c[1], c);
    }
    // 泡
    if (t > 0.04 && t < 0.6) {
      const u = (t - 0.04) / 0.56;
      for (let k = 0; k < 11; k++) {
        const x = ((k * 7) % 13 - 6) * (0.5 + u * 1.6) + Math.sin(k + f * 0.5);
        const z = 22 + u * (14 + (k * 5) % 14);
        s.dot(x, 9, z, W, 4, k % 3 === 0);
      }
    }
    // ガラスの反射
    for (let k = 0; k < 14; k++) s.dot(-13 + k * 0.4, 8, 36 + k, W, 0.5);
    for (let k = 0; k < 6; k++) s.dot(-10 + k * 0.4, 8, 42 + k, W, 0.5);
    // 押しボタン
    const down = t > 0.02 && t < 0.18 ? 1.8 : 0;
    s.disk(0, 8.5, 8, 11.8 - down, 6, red);
    const b = s.at(-2.5, 11.8 - down, 10.5);
    s.pix(b[0], b[1], W); s.pix(b[0] + 1, b[1], W);
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return water_ring_game_iso;
},
function(){
const senbon_torii_path_iso = (() => {
  // 千本鳥居の小道　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 49, K = 0.78, EDGE = 6;
  const soil = ramp("#4a3a34"), moss = ramp("#2f6a46"), mossD = ramp("#24503a"), mossL = ramp("#4f8f52");
  const stone = ramp("#b6b4c0"), stoneD = ramp("#8a889a"), joint = ramp("#5c5a70");
  const red = ramp("#e8482c"), redD = ramp("#c63222"), black = ramp("#3b2c48", 0.5), glow = ramp("#ffcb3d", 0.3), glowC = flat("#fff09a");
  const GW = hex("#ffffff"), GY = hex("#fff09a"), GO = hex("#ffcb3d");
  // 参道はy方向に伸び、手前(+y)が入口

  function still(s) {
    s.box(0, 0, -3, 20, 24, 3, soil, (lx, ly, lz, nx, ny, nz) => {
      if (nz < 0.5) return lz > -1.4 ? moss : soil;
      if (Math.abs(lx) < 9) {
        const row = Math.floor((ly + 24) / 5);
        if ((ly + 24) % 5 < 1 || Math.abs(((lx + (row % 2) * 3 + 30) % 6)) < 0.9) return joint;
        return (row + Math.floor((lx + 30) / 6)) % 3 === 0 ? stoneD : stone;
      }
      return (Math.floor(lx * 1.7 + ly * 0.9 + 60) % 7 < 2) ? mossL : moss;
    });
    // 両脇の深緑
    for (const [x, y, z, r] of [[-17, -20, 7, 7], [-18, -7, 5, 5], [-17, 6, 4, 4], [-18, 17, 2.5, 3.5], [16, -21, 6, 6], [17, -8, 4, 4.5], [17, 7, 3, 3.5], [16, 18, 2, 3]]) {
      s.ell(x, y, z, r, r, r, mossD, (lx, ly, lz) => ((Math.floor(lx * 0.9) + Math.floor(ly * 1.1) + Math.floor(lz)) % 4 === 0 ? moss : mossD));
      s.ell(x + 1, y + 1, z + r * 0.6, r * 0.55, r * 0.55, r * 0.5, moss);
    }
    // 鳥居（奥から手前へ）
    for (let k = 0; k < 5; k++) {
      const y = -20 + k * 10.4;
      for (const x of [-9.5, 9.5]) {
        s.cyl(x, y, 0, 28, 1.7, 1.5, red);
        s.cyl(x, y, 0, 3.6, 2.2, 2.2, black);
      }
      s.box(0, y, 23, 11.4, 0.9, 1.2, redD);
      s.box(0, y, 29, 12.4, 1.4, 1.5, red);
      s.box(0, y, 31.4, 13.8, 1.8, 1.1, black);
      s.box(0, y, 25.8, 1.6, 0.8, 1.8, redD);
    }
  }

  function build(f, s) {
    const ph = f / N * TAU;
    const g = 0.5 + 0.5 * Math.sin(ph * 2);
    // 奥の明かり
    s.ell(0, -23, 9, 4 + g * 1.6, 1.4, 6 + g * 2, glow);
    s.ell(0, -22, 8, 2 + g, 1.2, 3.6 + g, glowC);
    // 参道に落ちる光
    for (let k = 0; k < 9; k++) {
      if (Math.sin(ph * 2 + k * 2.1) < 0.2) continue;
      const x = ((k * 7) % 13) - 6, y = -18 + ((k * 11) % 40);
      s.dot(x, y, 0.3, GY, 1, k % 2 === 0);
    }
    // 木漏れ日の粒
    for (let k = 0; k < 14; k++) {
      const u = (f / N + k * 0.137) % 1;
      const x = -26 + (k * 23) % 49 + Math.sin(ph + k) * 2;
      const y = -30 + (k * 13) % 30 + u * 14;
      const on = Math.sin(u * Math.PI);
      if (on > 0.75) s.spark(OX + x + 2, OY + y, 1, GO);
      else if (on > 0.3) s.pix(OX + x + 2, OY + y, GY);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return senbon_torii_path_iso;
},
function(){
const sky_lantern_night_iso = (() => {
  // 天灯の夜空　12fps・60コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 60, OX = 40, OY = 55, K = 0.88, EDGE = 6;
  const night = ramp("#2a3470", 0.5), nightD = ramp("#1c2352", 0.5);
  const hill = ramp("#2b2f5c", 0.5), hillF = ramp("#3a3f78", 0.5), hillT = ramp("#4a548c", 0.45);
  const paper = ramp("#f7902c", 0.45), paperL = ramp("#ffb648", 0.35), inner = ramp("#ffd976", 0.25), mouth = ramp("#a3401e", 0.4), fire = flat("#fff6c0");
  const SW = hex("#ffffff"), SY = hex("#b9c6ff"), SD = hex("#6d7cc0"), LA = hex("#ff8a3c"), LB = hex("#ffd060");
  // 下に山の島、その上の夜空を切り取った柱に灯籠を浮かべる

  function peak(s, x, y, r, h, mat) {
    s.cyl(x, y, 0, h, r, 0.6, mat, (lx, ly, lz) => (lz > h * 0.72 ? hillT : mat));
  }
  function still(s) {
    s.box(0, 0, -3, 18, 18, 3, nightD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? night : nightD));
    peak(s, -9, -9, 9, 10, hill);
    peak(s, 8, -11, 7, 7, hillF);
    peak(s, -11, 8, 6, 6, hillF);
    peak(s, 6, 5, 9, 6, hill);
    for (const [x, y] of [[12, 13], [3, 15], [15, 4], [-3, 14]]) s.ell(x, y, 1, 1.6, 1.6, 1.4, inner);
  }

  function lantern(s, x, y, z, r, h, lit) {
    s.cyl(x, y, z, z + h * 0.66, r * 0.68, r, lit ? paperL : paper, (lx, ly, lz) => {
      const q = (lz - z) / h;
      return q < 0.3 ? inner : q < 0.5 && lit ? paperL : lit ? paperL : paper;
    });
    s.ell(x, y, z + h * 0.66, r, r, h * 0.34, paper, (lx, ly, lz) => (lz < z + h * 0.66 ? null : lit ? paperL : paper));
    s.cyl(x, y, z - 1, z, r * 0.52, r * 0.6, mouth);
    s.dot(x + r * 0.45, y + r * 0.45, z - 0.5, fire[0], 6, r > 4);
    if (r > 4) {
      s.line([x + r * 0.71, y + r * 0.71, z + 1], [x + r * 0.71, y + r * 0.71, z + h * 0.66], mouth[3], 1);
      s.dot(x - r * 0.3, y + r * 0.95, z + h * 0.35, fire[0], 4, true);
    }
  }

  function build(f, s) {
    const T = f / N;
    for (let k = 0; k < 24; k++) {
      const x = 8 + (k * 37) % 64, y = 6 + (k * 17) % 36;
      const on = Math.sin(T * Math.PI * 4 + k * 1.7);
      s.pix(x, y, on > 0.5 ? SW : on > -0.3 ? SY : SD);
    }
    // 遠くの小さな灯籠
    [[13, 0.1], [27, 0.55], [52, 0.8], [68, 0.35], [40, 0.28], [20, 0.83]].forEach(([x, o], k) => {
      const u = (T + o) % 1;
      const y = Math.round(52 - u * 46), X = x + Math.round(Math.sin(T * Math.PI * 4 + k));
      for (let j = 0; j < 4; j++) for (let i = 0; i < 3 + (j > 0 && j < 3 ? 1 : 0); i++) s.pix(X + i, y + j, j === 3 ? LB : LA);
    });
    // 大きな灯籠
    [[-14, 6, 0.62, 8, 16], [8, -13, 0.2, 9, 18], [6, 6, 0.95, 6.4, 13], [13, -6, 0.68, 5.6, 11], [-8, 9, 0.3, 6, 12]].forEach(([x, y, o, r, h], k) => {
      const u = (T + o) % 1;
      const z = 2 + u * 36;
      const w = 1.4 * Math.sin(T * Math.PI * 4 + k * 2);
      // 出始めは小さく、上端では縮んで消える
      const sc = Math.min(1, u * 6, (1 - u) * 6);
      if (sc < 0.2) return;
      lantern(s, x + w, y - w, z, r * sc, h * sc, Math.sin(T * Math.PI * 12 + k * 2) > 0);
    });
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return sky_lantern_night_iso;
},
function(){
const firefly_stream_iso = (() => {
  // 蛍舞う夜の小川　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 48, K = 0.77, EDGE = 6;
  const soil = ramp("#3b2c3a"), grass = ramp("#2f6a56"), grassD = ramp("#22504c"), grassL = ramp("#4f9060");
  const water = ramp("#2a4a86", 0.45), waterL = ramp("#4a74b4", 0.4), foam = ramp("#a9d4f0", 0.3), rock = ramp("#7c86a8"), rockD = ramp("#596084");
  const moon = flat("#fff3dc"), moonD = flat("#e3cbb0");
  const WH = hex("#ffffff"), F1 = hex("#d8ff6a"), F2 = hex("#8fd84a"), F3 = hex("#3f8f4a"), M1 = hex("#fff3dc"), M2 = hex("#e3cbb0"), ST = hex("#dfe8ff"), SD = hex("#7f8ad0");
  const G1 = hex("#5fae5a"), G2 = hex("#2f6a46"), J = hex("#a9d4f0");
  const mid = (y) => 6 * Math.sin(y * 0.14 + 0.3);
  const wid = (y) => 6 + (y + 22) * 0.12;

  function still(s) {
    s.box(0, 0, -5, 22, 22, 5, soil, (lx, ly, lz, nx, ny, nz) => {
      const d = Math.abs(lx - mid(ly)) - wid(ly);
      if (nz < 0.5) {
        if (ny > 0.5 && d < 0 && lz > -5.5) return lz > -2 ? waterL : water;
        return lz > -2 ? grassD : soil;
      }
      if (d < -1.4) return water;
      if (d < 0.4) return rockD;
      const n = Math.floor(lx * 5 + ly * 11 + 600) % 19;
      return n < 2 ? grassL : n < 6 ? grassD : grass;
    });
    for (const [x, y, rx, rz] of [[-2, -4, 4.6, 3], [5, 8, 4, 2.6], [-5, 16, 5, 3]]) s.ell(x + mid(y) * 0.5, y, 0, rx, rx * 0.85, rz, rock);
    for (const [x, y, r] of [[-18, -18, 6], [-19, -6, 4], [17, -17, 5]]) {
      s.ell(x, y, 3, r, r, r, grassD);
      s.ell(x + 1, y + 1, 3 + r * 0.6, r * 0.6, r * 0.6, r * 0.55, grass);
    }
  }

  function build(f, s) {
    const T = f / N, ph = T * TAU;
    // 月と星
    for (let k = 0; k < 9; k++) s.pix(6 + (k * 29) % 68, 4 + (k * 11) % 13, Math.sin(ph * 2 + k) > 0 ? ST : SD);
    for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
      if (x * x + y * y > 34) continue;
      s.pix(62 + x, 13 + y, (x - 2) * (x - 2) + (y - 1) * (y - 1) < 5 || x * x + y * y > 27 ? M2 : M1);
    }
    // 流れ
    for (let y = -21; y < 22; y += 1.6) {
      for (let j = 0; j < 4; j++) {
        const x = mid(y) - wid(y) + 2 + j * 3.6;
        if (x > mid(y) + wid(y) - 2) continue;
        const wave = ((y - f / 2 + j * 5 + 480) % 12);
        if (wave < 1.6) s.dot(x, y, 0.2, J, 0.6, false), s.dot(x + 1, y, 0.2, waterL[3], 0.6);
      }
    }
    // 月の映り込み
    for (let y = -14; y < 20; y += 3.4) {
      const x = mid(y) + 3 + Math.sin(ph * 2 + y);
      for (let k = 0; k < 3; k++) s.dot(x + k * 1.1, y - k * 1.1, 0.3, k === 1 ? M1 : M2, 0.6);
    }
    // 石の下手の白い水
    for (const [x, y, r] of [[-2, -4, 4.6], [5, 8, 4], [-5, 16, 5]]) {
      const cx = x + mid(y) * 0.5;
      for (let a = 0.1; a < 3.1; a += 0.22) {
        if ((Math.floor(a * 5) + Math.floor(f / 3)) % 4 < 2) s.dot(cx + Math.cos(a) * (r + 1.2), y + Math.sin(a) * (r + 0.6), 0.6, foam[3], 0.6);
      }
    }
    // 草むら
    for (const [x, y, h] of [[-15, 2, 9], [-17, 17, 11], [16, -6, 9], [17, 8, 11], [14, 20, 8], [-14, -12, 7]]) {
      for (let k = -3; k <= 3; k++) {
        const sway = Math.sin(ph + x + k) * 1.2;
        s.line([x + k * 0.7, y - k * 0.7, 0], [x + k * 1.6 + sway, y - k * 1.6 - sway, h - Math.abs(k) * 1.5], k % 2 ? G1 : G2, 1);
      }
    }
    // 蛍
    [[12, 30], [24, 24], [46, 22], [66, 40], [38, 36], [13, 48], [52, 56], [34, 14], [68, 28]].forEach(([x0, y0], k) => {
      const x = Math.round(x0 + 3.5 * Math.sin(ph + k * 2.1));
      const y = Math.round(y0 + 3 * Math.sin(ph * 2 + k * 1.3));
      const on = Math.sin(ph * 2 + k * 2.4);
      const P = (a, b, c) => s.pix(x + a, y + b, c);
      if (on > 0.3) {
        P(0, 0, WH); P(1, 0, F1); P(0, 1, F1); P(1, 1, F1);
        for (const [a, b] of [[-1, 0], [-1, 1], [2, 0], [2, 1], [0, -1], [1, -1], [0, 2], [1, 2]]) P(a, b, F2);
        if (on > 0.8) { P(-3, 0, F3); P(4, 1, F3); P(0, -3, F3); P(1, 4, F3); }
        if (y > 34) { P(0, 9, F3); P(1, 9, F3); }
      } else if (on > -0.5) { P(0, 0, F2); P(1, 0, F2); }
      else P(0, 0, F3);
    });
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return firefly_stream_iso;
},
function(){
const cloud_platform_iso = (() => {
  // 雲の足場　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 41, K = 0.72, EDGE = 9;
  const cloud = ramp("#cfe4fb", 0.34), top = ramp("#f2f9ff", 0.2), shadow = ramp("#93bcec", 0.42), flatTop = flat("#ffffff"), blue = flat("#b6dcf6");
  const GO = hex("#ffcb3d"), GY = hex("#fff09a"), BL = hex("#6fc0ee"), W = hex("#ffffff");

  function build(f, s) {
    const ph = f / N * TAU;
    const bob = 2.4 * Math.sin(ph);
    s.group(null, null, [0, 0, bob], () => {
      // 下面のふくらみ
      for (const [x, y, z, r] of [[0, 0, -9, 13], [-11, 6, -5, 9], [11, -5, -5, 9], [9, 11, -4, 8.5], [-9, -10, -4, 8.5], [17, 3, -1, 7], [-18, -2, -1, 7], [1, 17, -1, 7], [-2, -17, -1, 7]]) {
        s.ell(x, y, z, r, r, r * 0.82, z < -4 ? shadow : cloud, (lx, ly, lz) => (lz > 1.5 ? null : z < -4 ? shadow : lz < -4 ? shadow : cloud));
      }
      // ふちのもこもこ
      for (let k = 0; k < 14; k++) {
        const a = k / 14 * TAU, r = 18 + (k % 3);
        s.ell(Math.cos(a) * r, Math.sin(a) * r, -0.5, 5.6, 5.6, 4.2 + (k % 2), cloud);
      }
      // 手前下に垂れるふくらみ
      for (const [x, y, z, r] of [[16, 12, -7, 7.5], [5, 18, -8, 7], [19, 0, -8, 6.5], [-7, 19, -6, 6], [20, -11, -5, 5.5]]) s.ell(x, y, z, r, r, r * 0.9, shadow);
      // 平らな上面
      s.cyl(0, 0, -1, 4.2, 19, 18, cloud, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return cloud;
        if (Math.hypot(lx, ly) > 16) return top;
        for (const [x, y] of [[-8, -4], [5, -9], [7, 7], [-6, 9], [11, -1]]) if (Math.abs((lx - x) + (ly - y)) < 1.6 && Math.abs((lx - x) - (ly - y)) < 7) return blue;
        return flatTop;
      });
    });
    // ちぎれて戻る小雲
    const out = 0.5 - 0.5 * Math.cos(ph);
    const small = (x, y, z, r) => {
      s.ell(x - r * 0.8, y + r * 0.8, z - 1, r, r, r * 0.8, cloud);
      s.ell(x + r * 0.8, y - r * 0.8, z - 1, r * 0.9, r * 0.9, r * 0.7, cloud);
      s.ell(x, y, z + 0.6, r * 1.2, r * 1.2, r, top);
    };
    small(-10 - out * 4, 19 + out * 4, -10 + Math.sin(ph * 2), 3.2);
    small(18 + out * 4, -9 - out * 4, -12 - Math.sin(ph * 2), 3.6);
    small(-13 - out * 3, -20 - out * 3, 3 + out * 4, 2.6);
    // きらめき
    if (f % 24 < 12) s.spark(13, 17 + Math.round(bob), f % 24 < 4 || f % 24 > 8 ? 1 : 3, GO, GY);
    else s.spark(52, 67, f % 24 < 16 || f % 24 > 20 ? 1 : 2, BL, W);
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return cloud_platform_iso;
},
function(){
const stepping_stones_iso = (() => {
  // 飛び石の小川　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 40, K = 0.8, EDGE = 6;
  const soil = ramp("#7a5236"), soilD = ramp("#5a3a2c"), grass = ramp("#5fae4a"), grassD = ramp("#3f8a3c"), grassL = ramp("#8fd05a");
  const water = ramp("#3f9cd8", 0.45), deep = ramp("#2a70b8", 0.45), stone = ramp("#a4a8b8"), stoneD = ramp("#6c6f86"), moss = ramp("#5c9a40"), petal = flat("#ffffff"), eye = flat("#ffcb3d");
  const W = hex("#ffffff"), WL = hex("#bfe8fa"), G1 = hex("#8fd05a"), G2 = hex("#2f6a34");
  // 流れはx方向。飛び石は川を斜めに渡る
  const bank = (x) => 2.2 * Math.sin(x * 0.2);
  const stones = [[-6, 14, 6.4], [1, 4.5, 6], [-1, -5.5, 5.8], [6, -14.5, 6]];

  function still(s) {
    s.box(0, 0, -5, 22, 22, 5, soil, (lx, ly, lz, nx, ny, nz) => {
      const d = Math.abs(ly - bank(lx)) - 14;
      if (nz < 0.5) {
        if (nx > 0.5 && d < 0 && lz > -5.5) return lz > -2.4 ? water : deep;
        return lz > -1.8 ? grassD : lz < -6.5 ? soilD : soil;
      }
      if (d < -3) return Math.abs(ly - bank(lx)) < 6 ? deep : water;
      if (d < 0) return water;
      if (d < 1.4) return soil;
      const n = Math.floor(lx * 5 + ly * 11 + 600) % 19;
      return n < 2 ? grassL : n < 6 ? grassD : grass;
    });
    for (const [x, y, r] of stones) {
      s.cyl(x, y, 0, 3.4, r, r - 0.8, stone, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? ((Math.floor(lx * 3 + ly * 7 + 90) % 17 === 0) ? stoneD : stone) : stoneD));
      s.ell(x + r * 0.45, y - r * 0.2, 3.3, 2.4, 2.8, 0.9, moss);
    }
    for (const [x, y, r] of [[-17, -18, 3.6], [17, 18, 3], [19, -19, 2.6]]) s.ell(x, y, 0.5, r, r, r * 0.8, stone);
    for (const [x, y] of [[-12, -19], [14, 19], [-19, 18]]) {
      for (const [a, b] of [[1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]]) s.ell(x + a, y + b, 1.2, 1.1, 1.1, 0.8, petal);
      s.ell(x, y, 1.8, 0.9, 0.9, 0.9, eye);
    }
  }

  function build(f, s) {
    const T = f / N, ph = T * TAU;
    // 流れる筋
    for (let k = 0; k < 18; k++) {
      const u = (T + k * 0.29) % 1;
      const x = -21 + u * 42;
      const y = -12 + (k * 11) % 25 + bank(x) + Math.sin(u * 9 + k);
      for (let j = 0; j < 4; j++) {
        const xx = x + j;
        if (xx > 21 || stones.some(([sx, sy, r]) => Math.hypot(xx - sx, y - sy) < r + 1)) continue;
        s.dot(xx, y, 0.3, j === 1 || j === 2 ? W : WL, 0.4);
      }
    }
    // 波紋
    stones.forEach(([x, y, r], k) => {
      const u = (T * 2 + k * 0.27) % 1;
      const rr = r + 0.8 + u * 3.6;
      for (let a = 0; a < 6.28; a += 0.08) {
        if (u > 0.5 && Math.floor(a * 6) % 2) continue;
        s.dot(x + Math.cos(a) * rr, y + Math.sin(a) * rr, 0.3, u < 0.45 ? W : WL, 0.6);
      }
    });
    // 草
    for (const [x, y] of [[-16, 19], [-4, -19], [11, -20], [18, 13], [2, 19], [-20, -16]]) {
      for (let k = -2; k <= 2; k++) {
        const sw = Math.sin(ph + x) * 1.2;
        s.line([x + k * 0.6, y - k * 0.6, 0], [x + k * 1.7 + sw, y - k * 1.7 - sw, 9 - Math.abs(k) * 2.2], k < 1 ? G1 : G2, 1);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return stepping_stones_iso;
},
function(){
const tea_field_rows_iso = (() => {
  // 茶畑の畝　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 44, K = 0.76, EDGE = 5;
  const soil = ramp("#a0683c"), soilD = ramp("#744428"), earth = ramp("#c29058"), earthD = ramp("#a4764a");
  const tea = ["#1d5232", "#2b6e34", "#3f8c34", "#5aa838", "#82c440", "#b4e060"].map((h) => ramp(h, 0.45));
  const L1 = hex("#d8f47a"), L2 = hex("#82c440"), L3 = hex("#2b6e34");
  // 畝はx方向に伸び、奥(-y)ほど高い緩斜面
  const ground = (y) => (20 - y) * 0.2;

  function still(s) {
    s.xpr(-22, 22, [[-22, -6], [22, -6], [22, ground(22)], [-22, ground(-22)]], soil, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return (Math.floor(lx * 3 + ly * 5 + 300) % 13 === 0) ? earthD : earth;
      return lz > ground(ly) - 1.8 ? earthD : lz < -2.5 ? soilD : soil;
    });
  }

  function build(f, s) {
    const T = f / N;
    const wave = T * 100 - 50;
    for (let row = 0; row < 4; row++) {
      const y = -15.5 + row * 10.4, z = ground(y);
      const pat = (lx, ly, lz) => {
        const n = (Math.floor(lx * 1.3 + 100) * 7 + Math.floor((lz + ly) * 1.3 + 100) * 13 + row * 5) % 11;
        let lvl = lz > z + 4 ? 2 : lz > z + 2 ? 1 : 0;
        if (n < 2) lvl += 1; else if (n > 8) lvl -= 1;
        const d = Math.abs(lx - ly * 0.4 - wave);
        if (d < 8 && lz > z + 2) lvl += d < 4 ? 2 : 1;
        return tea[clamp(lvl, 0, 5)];
      };
      // かまぼこ形の畝
      s.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => s.cyl(0, 0, -18, 18, 4.4, 4.4, tea[2], (lx, ly, lz) => pat(lz, y + ly, z - lx)));
      for (const x of [-18, 18]) s.ell(x, y, z, 3.6, 4.4, 4.4, tea[2], pat);
      for (let x = -15; x <= 15; x += 6) s.ell(x, y, z + 1.2, 3.8, 4.2, 4.2, tea[2], pat);
    }
    // 風の葉と光
    for (let k = 0; k < 4; k++) {
      const u = (T + k * 0.25) % 1;
      const x = 10 + u * 56, y = 10 + k * 3 + Math.sin(u * 12 + k) * 2;
      s.pix(x, y, L1); s.pix(x + 1, y, L2); s.pix(x + 1, y - 1, L2); s.pix(x + 2, y - 1, L3);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return tea_field_rows_iso;
},
function(){
const tanzaku_paper_iso = (() => {
  // 短冊と色紙　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 37, OY = 56, K = 0.93, EDGE = 5;
  const gold = ramp("#ffcb3d", 0.45), goldD = ramp("#cf8d1e"), goldL = ramp("#fff09a", 0.35), paper = ramp("#fff3dc", 0.25), paperD = ramp("#e3cbb0", 0.3);
  const red = ramp("#d02432"), red2 = ramp("#ec3d3c"), blueW = ramp("#4a93e0"), stand = ramp("#7a4526");
  const pink = ramp("#ff93a0", 0.4), pinkD = ramp("#d8607c", 0.45), pinkL = ramp("#ffc4cc", 0.3);
  const sky = ramp("#8cd4ee", 0.4), skyD = ramp("#4aa4cc", 0.45), skyL = ramp("#c4ecf8", 0.3);
  const CORD = hex("#cf8d1e"), W = hex("#ffffff"), O = hex("#ffcb3d");

  // 色紙の絵（u=横, v=下から）
  function art(u, v) {
    if (Math.abs(u) > 13.4 || v < 2.6 || v > 29.4) {
      return (Math.floor(u + v + 80) % 7 < 3) ? gold : goldD;
    }
    const leaf = (cx, cz, r, c) => {
      const dx = u - cx, dz = v - cz, d = Math.hypot(dx, dz);
      return d < r * (0.45 + 0.55 * Math.pow(Math.abs(Math.cos(Math.atan2(dz, dx) * 2.5 - 1.4)), 1.5)) ? (d < 1.2 ? gold : c) : null;
    };
    const a = leaf(3, 21, 7.6, red) || leaf(-6, 14, 5.6, red2);
    if (a) return a;
    if (Math.abs(v - 25 - (u + 9) * -0.3) < 0.8 && u < -2) return goldD;
    if (Math.abs(v - 9 - 1.8 * Math.sin(u * 0.5)) < 0.9 || Math.abs(v - 6 - 1.8 * Math.sin(u * 0.5 + 1.5)) < 0.9) return blueW;
    return (Math.floor(u * 5 + v * 9 + 300) % 23 === 0) ? paperD : paper;
  }

  function build(f, s) {
    const ph = f / N * TAU;
    // 色紙（少し後ろに傾けて立てる）
    const g0 = (f % 48) * 1.6 - 22;
    s.group(Rx(0.16), [0, 6, 0], [-6, 2, 0], () => {
      s.box(0, 6, 16, 16, 1.6, 16, gold, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return gold;
        const d = lx + lz - g0 - 16;
        if ((Math.abs(lx) > 13.4 || lz < 2.6 || lz > 29.4) && d >= 0 && d < 5) return d > 1.5 && d < 3 ? flat("#ffffff") : goldL;
        return art(lx, lz);
      });
      s.box(0, 8, 1, 10, 1.6, 1, stand);
    });
    // 短冊（紐で下がり、ひらりと回る）
    const slip = (x, y, top, len, turn, swing, c, cd, cl) => {
      s.group(Ry(swing), [x, y, top + 8], null, () => {
        s.line([x, y, top + 8], [x, y, top], CORD, 1);
        s.group(Rz(turn), [x, y, 0], null, () => {
          s.box(x, y, top - len / 2, 4.6, 0.8, len / 2, c, (lx, ly, lz, nx, ny) => {
            if (Math.abs(ny) < 0.5) return cd;
            const v = top - lz;
            if (v < 2 || (v > len - 5 && v < len - 3)) return gold;
            if (ny < 0) return cd;
            const u = lx - x;
            for (let j = 0; j < 3; j++) if (Math.abs(u - (j % 2 ? 1 : -1)) + Math.abs(v - 9 - j * 8) < 2.4) return cl;
            return c;
          });
        });
        s.ell(x, y, top + 8, 2, 2, 2, red);
      });
    };
    const turnA = 0.5 + 1.05 * Math.sin(ph), turnB = 0.4 + 1.15 * Math.sin(ph + 2.2);
    slip(12, -4, 40, 33, turnA, 0.09 * Math.sin(ph), pink, pinkD, pinkL);
    slip(20, -13, 40, 37, turnB, 0.07 * Math.sin(ph + 1.7), sky, skyD, skyL);
    if (f % 24 > 14) s.spark(10, 24, f % 24 > 17 && f % 24 < 21 ? 3 : 1, O);
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return tanzaku_paper_iso;
},
function(){
const date_stamp_rotary_iso = (() => {
  // 回転日付印　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 40, OY = 57, K = 0.89, EDGE = 5;
  const silver = ramp("#c3cbdb", 0.55), silverD = ramp("#8a93a8", 0.55), black = ramp("#4d4270", 0.55), rubber = ramp("#5a4a50", 0.55), rubberL = ramp("#8a7478", 0.5);
  const paper = ramp("#fff3dc", 0.25), paperE = ramp("#e3cbb0", 0.3), white = ramp("#fff3dc", 0.3), pad = ramp("#d02432"), line = ramp("#8cc6f6", 0.3), red = ramp("#e8482c", 0.4);
  const W = hex("#ffffff"), O = hex("#ffcb3d"), Y = hex("#cf8d1e");

  function build(f, s) {
    const t = (f / N + 0.62) % 1;
    const down = t < 0.25 ? 0 : t < 0.36 ? (t - 0.25) / 0.11 : t < 0.48 ? 1 : t < 0.62 ? 1 - (t - 0.48) / 0.14 : 0;
    const marked = t >= 0.36;
    const slide = t > 0.9 ? (t - 0.9) / 0.1 : 0;
    // 紙片（印の付いた紙は左手前へ抜け、次の紙が奥から入る）
    const sheet = (dy, mark, scale) => {
      if (scale < 0.15) return;
      s.box(0, dy, 0.8, 17 * scale, 13 * scale, 0.8, paper, (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5) return paperE;
        const u = lx, v = ly - dy;
        if (mark) {
          const d = Math.hypot(u, v);
          if (d > 8.4 && d < 10.6) return red;
          if (d < 8 && (Math.abs(Math.abs(v) - 2.6) < 0.7)) return red;
          if (d < 7 && Math.abs(v) < 1.2 && Math.floor(u + 40) % 3) return red;
        }
        return u < -13 && Math.floor(v + 40) % 4 === 0 ? line : paper;
      });
    };
    sheet(slide * 14, marked, 1 - slide);
    if (slide) sheet(-(1 - slide) * 14, false, slide);
    // 印本体
    const lift = 13 - down * 11.4;
    s.group(null, null, [0, 0, lift], () => {
      s.box(0, 0, 1.6, 10, 5.4, 1, pad);
      s.box(0, 0, 3.2, 10.6, 6, 0.8, silverD);
      // 回転ゴム輪（4本の帯）
      const turn = t > 0.62 && t < 0.86 ? Math.floor((t - 0.62) * 60) : 0;
      for (let k = 0; k < 4; k++) {
        const x = -7.2 + k * 4.8;
        s.box(x, 0, 12, 2, 4.8, 9, rubber, (lx, ly, lz, nx, ny, nz) => {
          const v = Math.floor(lz + turn * (k === 3 ? 1 : 0) + k * 2 + 40) % 4;
          if (ny > 0.5 && lz > 9.5 && lz < 15) return (Math.abs(lx - x) < 0.6 && lz > 10.5 && lz < 14) ? black : white;
          return v === 0 ? black : v === 1 ? rubberL : rubber;
        });
      }
      // 金属枠
      for (const x of [-11.4, 11.4]) {
        s.box(x, 0, 12, 1.5, 4, 11, silver);
        s.diskX(0, 13, x > 0 ? x + 1.2 : x - 3, x > 0 ? x + 3 : x - 1.2, 3.4, silverD);
      }
      s.box(0, 0, 23.6, 13, 5, 1.8, silver);
      // 持ち手
      s.cyl(0, 0, 25, 28, 7, 5, silver);
      s.cyl(0, 0, 28, 36, 3.6, 3.2, black);
      s.ell(0, 0, 39, 8, 8, 6, black);
      const h = s.at(-3, 1, 44);
      s.pix(h[0], h[1], silver[3]); s.pix(h[0] + 1, h[1], silver[3]); s.pix(h[0] - 1, h[1] + 1, silver[3]);
    });
    // 押した瞬間の衝撃
    if (t >= 0.36 && t < 0.46) {
      const u = (t - 0.36) * 60;
      for (const d of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          s.pix(40 + d * (26 + u + k), 52 - k, O);
          s.pix(40 + d * (25 + u + k), 44 - k * 2, Y);
        }
      }
    }
    if (t > 0.62 && t < 0.78) s.spark(62, 16, t < 0.66 || t > 0.74 ? 1 : 3, O);
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return date_stamp_rotary_iso;
},
function(){
const harpsichord_iso = (() => {
  // チェンバロ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面x = OX + K(x - y)、画面y = OY + K((x + y) / 2 - z)
  const SIZE = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(SIZE, SIZE);
  const px = new Uint32Array(img.data.buffer);
  const LEN = SIZE * SIZE;
  const col = new Uint32Array(LEN), lin = new Uint32Array(LEN);
  const dep = new Float32Array(LEN), oid = new Int16Array(LEN);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 18, 48], LIGHT = [255, 248, 224];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.56 : dk;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.24), mix(b, LIGHT, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function hex(h) { return pack(rgb(h)); }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { const k = clamp(v, 0, 1); return k * k * (3 - 2 * k); };
  const TAU = Math.PI * 2;

  const Rz = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; };
  const Rx = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; };
  const Ry = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; };
  // 任意の軸まわりの回転
  const Ra = (x, y, z, a) => {
    const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  };
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const app = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z, M[3] * x + M[4] * y + M[5] * z, M[6] * x + M[7] * y + M[8] * z];

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = (l) => (l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0);

  let prims = [], overs = [], curM = null, curT = null, nextId = 1;

  const world = (x, y, z) => {
    if (!curM) return [x, y, z];
    const q = app(curM, x, y, z);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  };
  const toScreen = (p) => [Math.round(OX + K * (p[0] - p[1])), Math.round(OY + K * ((p[0] + p[1]) * 0.5 - p[2]))];

  function add(k, o, pts) {
    o.k = k; o.M = curM; o.t = curT; o.id = nextId++;
    let xa = 1e9, ya = 1e9, xb = -1e9, yb = -1e9;
    for (const q of pts) {
      const w = world(q[0], q[1], q[2]);
      const sx = OX + K * (w[0] - w[1]), sy = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (sx < xa) xa = sx; if (sx > xb) xb = sx;
      if (sy < ya) ya = sy; if (sy > yb) yb = sy;
    }
    o.xa = Math.max(1, Math.floor(xa) - 1); o.xb = Math.min(SIZE - 2, Math.ceil(xb) + 1);
    o.ya = Math.max(1, Math.floor(ya) - 1); o.yb = Math.min(SIZE - 2, Math.ceil(yb) + 1);
    prims.push(o);
  }
  const corners = (x0, x1, y0, y1, z0, z1) => [[x0, y0, z0], [x1, y0, z0], [x0, y1, z0], [x1, y1, z0], [x0, y0, z1], [x1, y0, z1], [x0, y1, z1], [x1, y1, z1]];
  // 凸多角形の各辺から側面の平面を作る（頂点の回り順はどちらでもよい）
  function sides(pts, map) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = ey / l, b = -ex / l;
      out.push(...map(a, b), a * p[0] + b * p[1]);
    }
    return out;
  }

  const T = {
    // まとめて回転・移動：world = M * (p - pivot) + pivot + move
    group(M, pivot, move, fn) {
      const oM = curM, oT = curT;
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      const q = app(m, p[0], p[1], p[2]);
      const t = [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]];
      curT = world(t[0], t[1], t[2]);
      curM = oM ? mul(oM, m) : m;
      fn();
      curM = oM; curT = oT;
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, mat, pat }, corners(cx - hx, cx + hx, cy - hy, cy + hy, cz - hz, cz + hz));
    },
    // 真上に伸びる多角柱（pts は xy）
    zpr(z0, z1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, b, 0]).concat([0, 0, 1, z1, 0, 0, -1, -z0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], p[1], z0]).concat(pts.map((p) => [p[0], p[1], z1])));
    },
    // y方向に厚みを持つ板（pts は xz）。左面に絵が出る
    ypr(y0, y1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [a, 0, b]).concat([0, 1, 0, y1, 0, -1, 0, -y0]);
      add(0, { pl, mat, pat }, pts.map((p) => [p[0], y0, p[1]]).concat(pts.map((p) => [p[0], y1, p[1]])));
    },
    // x方向に厚みを持つ板（pts は yz）。右面に絵が出る
    xpr(x0, x1, pts, mat, pat) {
      const pl = sides(pts, (a, b) => [0, a, b]).concat([1, 0, 0, x1, -1, 0, 0, -x0]);
      add(0, { pl, mat, pat }, pts.map((p) => [x0, p[0], p[1]]).concat(pts.map((p) => [x1, p[0], p[1]])));
    },
    // 任意の凸多面体（faces は [nx,ny,nz,d]、pts は外形の頂点）
    hull(faces, pts, mat, pat) { add(0, { pl: faces.flat(), mat, pat }, pts); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      const rm = Math.max(r0, r1);
      add(1, { q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, corners(cx - rm, cx + rm, cy - rm, cy + rm, z0, z1));
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], mat, pat }, corners(cx - rx, cx + rx, cy - ry, cy + ry, cz - rz, cz + rz));
    },
    // 2点を結ぶ丸棒（円すい台）
    rod(a, b, r0, r1, mat, pat) {
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz);
      if (l < 0.01) return;
      const ang = Math.acos(clamp(dz / l, -1, 1));
      const M = Math.hypot(dx, dy) < 1e-6 ? (dz > 0 ? null : Rx(Math.PI)) : Ra(-dy, dx, 0, ang);
      T.group(M, [0, 0, 0], a, () => T.cyl(0, 0, 0, l, r0, r1, mat, pat));
    },
    // 軸がy方向の円盤（左面に円が出る）。patの座標は lx=横、ly=下向き、lz=奥行き
    disk(x, z, y0, y1, r, mat, pat) { T.group(Rx(-Math.PI / 2), [0, 0, 0], [x, 0, z], () => T.cyl(0, 0, y0, y1, r, r, mat, pat)); },
    // 軸がx方向の円盤（右面に円が出る）
    diskX(y, z, x0, x1, r, mat, pat) { T.group(Ry(Math.PI / 2), [0, 0, 0], [0, y, z], () => T.cyl(0, 0, x0, x1, r, r, mat, pat)); },
    chain(pts, r, mat, pat) {
      for (let i = 0; i < pts.length - 1; i++) {
        T.rod(pts[i], pts[i + 1], r, r, mat, pat);
        if (i) T.ell(pts[i][0], pts[i][1], pts[i][2], r, r, r, mat, pat);
      }
    },
    // ここから下は重ね描き。line と dot は奥行きを見て隠れる
    line(a, b, c, bias) {
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]);
      const n = Math.max(1, Math.ceil(K * Math.max(Math.abs(q[0] - q[1] - p[0] + p[1]), Math.abs((q[0] + q[1] - p[0] - p[1]) * 0.5 - q[2] + p[2]))));
      for (let i = 0; i <= n; i++) {
        const k = i / n, w = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
        const s = toScreen(w);
        overs.push([s[0], s[1], c, w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias)]);
      }
    },
    dot(x, y, z, c, bias, big) {
      const w = world(x, y, z), s = toScreen(w), d = w[0] + w[1] + w[2] + (bias === undefined ? 1.5 : bias);
      overs.push([s[0], s[1], c, d]);
      if (big) overs.push([s[0] + 1, s[1], c, d], [s[0], s[1] + 1, c, d], [s[0] + 1, s[1] + 1, c, d]);
    },
    // 画面座標の点（常に手前）
    pix(x, y, c) { overs.push([Math.round(x), Math.round(y), c, 1e9]); },
    spark(x, y, r, c, core) {
      x = Math.round(x); y = Math.round(y);
      T.pix(x, y, core || WHITE);
      for (let k = 1; k <= r; k++) {
        const q = k === r ? c : core || WHITE;
        T.pix(x - k, y, q); T.pix(x + k, y, q); T.pix(x, y - k, q); T.pix(x, y + k, q);
      }
    },
    at(x, y, z) { return toScreen(world(x, y, z)); }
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
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let sa = -1e9, sb = 1e9;
      if (A > 1e-9) {
        const D = B * B - A * C;
        if (D < 0) return false;
        const sq = Math.sqrt(D); sa = (-B - sq) / A; sb = (-B + sq) / A;
      } else if (C > 0) return false;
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

  function raster() {
    for (const p of prims) {
      const M = p.M;
      for (let y = p.ya; y <= p.yb; y++) {
        for (let x = p.xa; x <= p.xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * SIZE + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || null;
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
  }

  let base = null;
  function render(f) {
    // 動かない部分は最初に一度だけ描いて使い回す
    if (!base) {
      col.fill(0); lin.fill(0); dep.fill(-1e9); oid.fill(0);
      prims = []; overs = []; nextId = 1;
      if (typeof still === "function") { still(T); raster(); }
      base = { col: col.slice(), lin: lin.slice(), dep: dep.slice(), oid: oid.slice(), next: nextId };
    }
    col.set(base.col); lin.set(base.lin); dep.set(base.dep); oid.set(base.oid);
    prims = []; overs = []; nextId = base.next;
    build(f, T);
    raster();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const i = y * SIZE + x;
        if (col[i]) {
          // 手前の部品の縁に濃い線を入れる
          const d = dep[i] + EDGE, o = oid[i];
          px[i] = (col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (col[i - SIZE] && oid[i - SIZE] !== o && dep[i - SIZE] > d) || (col[i + SIZE] && oid[i + SIZE] !== o && dep[i + SIZE] > d) ? lin[i] : col[i];
        } else {
          px[i] = (x > 0 && col[i - 1]) || (x < SIZE - 1 && col[i + 1]) || (y > 0 && col[i - SIZE]) || (y < SIZE - 1 && col[i + SIZE]) ? OUT : 0;
        }
      }
    }
    for (const q of overs) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x > SIZE - 2 || y > SIZE - 2) continue;
      const i = y * SIZE + x;
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
    return canvas;
  }

  const N = 48, OX = 44, OY = 62, K = 0.8, EDGE = 5;
  const green = ramp("#1f6a5a", 0.5), greenD = ramp("#16504a", 0.5), greenL = ramp("#2f8a6c"), lid = ramp("#2f8a6c", 0.45), gold = ramp("#ffcb3d"), goldD = ramp("#cf8d1e");
  const white = ramp("#fff9ee", 0.3), dark = ramp("#3b2c48", 0.5), lit = ramp("#fff09a", 0.3), pink = ramp("#ff93a0", 0.4), cream = ramp("#fff3dc", 0.3), leaf = ramp("#8fd05a"), blue = ramp("#8cc6f6");
  const NG = hex("#ffcb3d"), NL = hex("#fff09a"), NK = hex("#251728"), NS = hex("#cf8d1e");
  // 鍵盤は手前(+y)側。胴は奥へ行くほど左が長い翼形
  const shape = [[-21, -20], [-9, -22], [-2, -14], [6, -8], [21, -4], [21, 9], [-21, 9]];

  function still(s) {
    // 脚
    for (const [x, y] of [[-18, 6], [18, 6], [-17, -17]]) {
      s.cyl(x, y, 8, 13, 1.6, 2.6, gold);
      s.cyl(x, y, 1.5, 8, 1.2, 1.6, greenD);
      s.ell(x, y, 1.6, 2, 2, 1.6, gold);
    }
    // 胴（金の縁取り）
    s.zpr(13, 25, shape, green, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return goldD;
      if (lz > 23.6 || lz < 14.2) return gold;
      if (lz > 16.6 && lz < 21.6 && nx > 0.5) return Math.abs(lz - 19) > 1.8 ? goldD : green;
      return green;
    });
    // 響板
    s.zpr(24.6, 25.4, [[-19, -18.4], [-10, -20], [-3, -12], [5, -6], [19, -2.4], [19, -0.4], [-19, -0.4]], goldD, (lx, ly) => (Math.floor(lx + 40) % 3 === 0 ? gold : goldD));
    // 鍵盤の台
    s.box(0, 12, 15.6, 19, 5.6, 1.6, greenD);
    for (const x of [-20, 20]) s.box(x, 11.6, 18.4, 1.6, 6.2, 4.4, green, (lx, ly, lz) => (lz > 21.6 ? gold : green));
    // 開いた蓋（左の長辺から立ち上がり、内側の花の絵が右手前を向く）
    const lidPts = [[9, 25], [9, 34], [4, 39], [-5, 43], [-11, 51], [-17, 55], [-22, 51], [-22, 25]];
    const inner = lidPts.map(([y, z]) => [-6 + (y + 6) * 0.9, 39 + (z - 39) * 0.89]);
    s.xpr(-22.6, -20.8, lidPts, gold);
    s.xpr(-21, -20.2, inner, lid, (lx, ly, lz) => {
      for (const [cy, cz, r] of [[-14, 43, 6], [-3, 33, 5], [-16, 31, 3.4], [6, 31, 2.8]]) {
        const dy = ly - cy, dz = lz - cz, d = Math.hypot(dy, dz);
        if (d < 1.6) return gold;
        if (d < r * (0.6 + 0.4 * Math.abs(Math.cos(Math.atan2(dz, dy) * 2.5)))) return r > 5 ? pink : r > 4 ? cream : r > 3 ? blue : pink;
        if (Math.abs(d - r - 1) < 0.9 && Math.sin(Math.atan2(dz, dy) * 3) > 0.6) return leaf;
      }
      return lid;
    });
    s.line([14, -6, 25.6], [-20, -10, 46], gold[2], 1);
  }

  function build(f, s) {
    const press = Math.floor(f / 3) % 16;
    const order = [0, 4, 8, 2, 10, 6, 12, 14, 1, 5, 9, 3, 11, 7, 13, 15];
    // 二段の鍵盤
    const keys = (y, z, n, on) => {
      const w = 36 / n;
      for (let k = 0; k < n; k++) {
        const x = -18 + w * (k + 0.5), d = k === on ? 1.4 : 0;
        s.box(x, y, z - d, w / 2 - 0.1, 2.4, 1, white, (lx, ly, lz) => {
          if (Math.abs(lx - x) > w / 2 - 0.75) return dark;
          return d ? lit : white;
        });
        if (k % 7 !== 2 && k % 7 !== 6 && k < n - 1) s.box(x + w / 2, y - 1.2, z + 1.4, 0.7, 1.3, 0.7, dark);
      }
    };
    keys(10.6, 20.4, 14, order[(press + 7) % 16] % 14);
    keys(15.2, 17.6, 15, order[press] % 15);
    // 立ち昇る音符
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = Math.round(42 + k * 9 + Math.sin(u * 9 + k) * 2.5);
      const y = Math.round(31 - u * 20);
      if (u > 0.92) { s.pix(x, y, NL); continue; }
      const P = (a, b, c) => s.pix(x + a, y + b, c);
      const head = (hx, hy) => {
        for (const [a, b] of [[0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2]]) P(hx + a, hy + b, b === 0 ? NL : NG);
        for (const [a, b] of [[0, -1], [-1, 0], [-2, 1], [-2, 2], [-1, 3], [0, 3], [1, 2], [2, 1], [2, 0]]) P(hx + a, hy + b, NK);
      };
      for (let j = -7; j < 0; j++) { P(1, j, NG); P(2, j, NS); P(0, j, NK); P(3, j, NK); }
      head(0, 0);
      if (k % 2) { P(3, -7, NG); P(4, -6, NG); P(4, -5, NG); P(4, -7, NK); P(5, -6, NK); P(5, -5, NK); }
      else {
        for (let j = -7; j < -1; j++) { P(7, j, NG); P(8, j, NK); }
        for (let i = 3; i < 7; i++) { P(i, -7, NG); P(i, -6, NS); P(i, -8, NK); }
        head(6, -1);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return harpsichord_iso;
}
]);
