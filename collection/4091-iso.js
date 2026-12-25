window.pixelBatch("4091-iso",[
function(){
const handpan_drum_iso = (() => {
  // ハンドパン　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 50, K = 0.89, EDGE = 6;
  const bronze = ramp("#b87838", 0.55), bronzeD = ramp("#86522c", 0.55), bronzeL = ramp("#d99a4c"), band = ramp("#5a3424"), dimple = ramp("#8c5430"), rim = ramp("#e8b866");
  const glow = ramp("#ffcb3d", 0.3), glowL = ramp("#fff09a", 0.2), core = flat("#ffffff");
  const R1 = hex("#fff09a"), R2 = hex("#ffcb3d"), U1 = hex("#d99a4c"), U2 = hex("#8c5430"), O = hex("#ffcb3d"), W = hex("#ffffff");
  const notes = [];
  for (let k = 0; k < 7; k++) {
    const a = Math.PI / 4 + k * TAU / 7;
    notes.push([Math.cos(a) * 16.5, Math.sin(a) * 16.5]);
  }
  const top = (d) => 14.5 - 6 * (d / 25) * (d / 25);

  function build(f, s) {
    const step = Math.floor(f / 6) % 8;
    const order = [0, 3, 5, 1, 6, 2, 4];
    const lit = step === 7 ? -1 : order[step];
    // 下の椀と合わせ目
    s.ell(0, 0, 8, 25, 25, 8.6, bronzeD, (lx, ly, lz) => (lz > 8 ? null : bronzeD));
    s.cyl(0, 0, 7.4, 9.2, 26, 26, band);
    // 上の椀
    s.ell(0, 0, 8.6, 25, 25, 9, bronze, (lx, ly, lz) => {
      if (lz < 8.6) return null;
      for (let k = 0; k < 7; k++) {
        const d = Math.hypot(lx - notes[k][0], ly - notes[k][1]);
        if (d > 6.6) continue;
        if (k === lit) return d > 5.4 ? rim : d > 4 ? glow : d > 2 ? glowL : core;
        if (d > 5.4) return rim;
        if (d > 3.6) return bronzeD;
        return d > 2.2 ? dimple : (lx - notes[k][0]) + (ly - notes[k][1]) < 0 ? bronzeD : bronzeL;
      }
      return Math.hypot(lx, ly) > 23.6 ? rim : bronze;
    });
    // 中央の丸い山
    const c = step === 7;
    s.ell(0, 0, 16.4, 7.2, 7.2, 4.2, c ? glow : bronzeL, (lx, ly) => (Math.hypot(lx, ly) > 6 ? (c ? glowL : rim) : c ? glow : bronzeL));
    // 同心円の響き
    const u = (f % 6) / 6;
    const [sx, sy] = lit < 0 ? [0, 0] : notes[lit];
    for (let ring = 0; ring < 2; ring++) {
      const r = 6.6 + (u + ring) * 5;
      for (let a = 0; a < 6.28; a += 0.07) {
        const x = sx + Math.cos(a) * r, y = sy + Math.sin(a) * r;
        const d = Math.hypot(x, y);
        if (d < 24 && d > 7.4 && (ring === 0 || Math.floor(a * 7) % 2)) s.dot(x, y, top(d) + 0.6, ring ? R2 : R1, 2.5);
      }
    }
    // 上へ広がる音
    for (let k = 0; k < 3; k++) {
      const v = (f / 24 + k / 3) % 1;
      const rx = 10 + v * 21;
      for (let a = -2.3; a <= -0.84; a += 0.04) {
        const x = 40 + Math.cos(a) * rx, y = 36 + Math.sin(a) * (8 + v * 20);
        if (y < 27 && (v < 0.65 || Math.floor(a * 14) % 2)) s.pix(x, y, v < 0.4 ? U1 : U2);
      }
    }
    if (lit >= 0 && u < 0.5) {
      const p = s.at(sx, sy, 17);
      s.spark(p[0], p[1] - 3, 2, O, W);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return handpan_drum_iso;
},
function(){
const hurdy_gurdy_iso = (() => {
  // ハーディ・ガーディ　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 37, OY = 52, K = 0.77, EDGE = 5;
  const amber = ramp("#d8902c", 0.55), amberD = ramp("#9a5620", 0.55), amberL = ramp("#f0b44c"), wood = ramp("#7a4526"), dark = ramp("#3b2c48", 0.5);
  const box = ramp("#bd6a2c"), keyW = ramp("#fff3dc", 0.3), lit = ramp("#ffcb3d"), black = ramp("#5a2f3c"), steel = ramp("#c3cbdb", 0.6), knob = ramp("#d02432"), peg = ramp("#e3cbb0"), gold = ramp("#ffcb3d");
  const STR = hex("#fff3dc"), STR2 = hex("#e3cbb0"), HOLE = hex("#4a2418"), W = hex("#ffffff"), NG = hex("#ffcb3d"), NL = hex("#fff09a"), NR = hex("#ec3d3c"), NK = hex("#251728");
  // 胴はx方向（右端がハンドル）、表板は上向き

  function outline(grow) {
    const pts = [];
    for (let k = 0; k <= 8; k++) { const a = Math.PI / 2 + k / 8 * Math.PI; pts.push([-9 + Math.cos(a) * (9 + grow), Math.sin(a) * (11 + grow)]); }
    pts.push([-2, -(8 + grow)]);
    for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 + k / 8 * Math.PI; pts.push([10 + Math.cos(a) * (12 + grow), Math.sin(a) * (15 + grow)]); }
    pts.push([-2, 8 + grow]);
    return pts;
  }

  function still(s) {
    // くびれた胴：左右のふくらみと中央を別々に組む
    const lobe = (cx, rx, ry) => {
      const pts = [];
      for (let k = 0; k < 16; k++) pts.push([cx + Math.cos(k / 16 * TAU) * rx, Math.sin(k / 16 * TAU) * ry]);
      s.zpr(2, 12, pts, amberD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? ((Math.hypot((lx - cx) / (rx - 1.6), ly / (ry - 1.6)) > 1) ? wood : (Math.floor(ly + 40) % 4 === 0 ? amber : amberL)) : lz > 10.6 || lz < 3.4 ? wood : amberD));
    };
    lobe(-10, 11, 12);
    lobe(11, 14, 16);
    s.box(0, 0, 6.9, 9, 8.6, 5, amberD, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? (Math.floor(ly + 40) % 4 === 0 ? amber : amberL) : amberD));
    // 糸倉と渦巻き
    s.box(-23, 0, 9, 5, 3.4, 3, wood);
    s.diskX(0, 13, -31, -26.5, 0.1, wood);
    s.disk(-29, 13, -3, 3, 5.4, amberD, (lx, ly) => { const d = Math.hypot(lx, ly); return d < 1.4 ? gold : d < 3 ? wood : amber; });
    for (const x of [-25, -20]) for (const d of [-1, 1]) {
      s.rod([x, d * 3, 10], [x, d * 7.5, 10], 0.9, 0.9, black);
      s.ell(x, d * 8.4, 10, 2, 1.6, 2.2, peg);
    }
    // 緒止め
    s.box(24, 0, 13, 2.6, 4.4, 1.2, black);
    // 弦
    for (const y of [-6.4, 7]) s.line([-23, y * 0.4, 14], [23, y, 14.6], y > 0 ? STR : STR2, 1);
    // 響き穴
    for (const x of [6, 8]) for (const d of [-1, 1]) {
      s.line([x, d * 10, 12.4], [x + 3, d * 12, 12.4], HOLE, 1);
      s.line([x + 3, d * 12, 12.4], [x + 5, d * 10, 12.4], HOLE, 1);
    }
    // 車輪カバー
    s.group(Rx(Math.PI / 2), [0, 0, 0], [15, 0, 12], () => {
      s.cyl(0, 0, -8, 8, 6, 6, box, (lx, ly, lz, nx, ny, nz) => (ly < -0.5 ? null : Math.abs(nz) > 0.5 ? (Math.hypot(lx, ly) > 4.4 ? gold : box) : Math.abs(lz) > 6.4 ? gold : box));
    });
  }

  function build(f, s) {
    const ph = f / N * TAU;
    // 鍵の箱と手前に突き出た鍵
    const press = Math.floor(f / 4) % 6;
    const seq = [0, 2, 4, 1, 5, 3];
    s.box(-4, 0, 16.6, 12.5, 5, 4.4, box, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(ly) > 3.6 ? gold : Math.abs(ly) < 1 ? dark : box;
      return lz < 13.4 ? gold : lz > 19.6 ? amberL : box;
    });
    for (let k = 0; k < 6; k++) {
      const x = -14 + k * 4, d = k === seq[press];
      const y = d ? 7.4 : 9.8;
      s.box(x, (y + 4) / 2, 15, 1.1, (y - 4) / 2, 1.1, black);
      s.box(x, y + 1.4, 15, 1.7, 1.8, 1.8, d ? lit : keyW);
    }
    // 回るハンドル
    const a = ph * 2;
    const ey = Math.cos(a) * 8, ez = 11 + Math.sin(a) * 8;
    s.diskX(0, 11, 24, 27, 3.6, steel);
    s.rod([28, 0, 11], [28, ey, ez], 1.5, 1.4, steel);
    s.rod([27, ey, ez], [32, ey, ez], 1.2, 1.2, steel);
    s.ell(33, ey, ez, 3, 3, 3, knob);
    const q = s.at(33, ey, ez);
    s.pix(q[0] - 1, q[1] - 1, W);
    // 漂う音符
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = Math.round(26 + k * 15 + u * 6 + Math.sin(u * 8 + k) * 2);
      const y = Math.round(31 - u * 20);
      if (u > 0.9) { s.pix(x, y, NL); continue; }
      const c = k === 1 ? NR : NG, P = (i, j, v) => s.pix(x + i, y + j, v);
      for (let j = -6; j < 0; j++) { P(1, j, c); P(0, j, NK); P(2, j, NK); }
      for (const [i, j] of [[0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2]]) P(i, j, c);
      for (const [i, j] of [[0, -1], [-1, 0], [-2, 1], [-2, 2], [-1, 3], [0, 3], [1, 2], [2, 1], [2, 0]]) P(i, j, NK);
      P(2, -6, c); P(3, -5, c); P(3, -4, c); P(2, -7, NK); P(3, -6, NK); P(4, -5, NK); P(4, -4, NK);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return hurdy_gurdy_iso;
},
function(){
const instant_camera_iso = (() => {
  // インスタントカメラ　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 41, OY = 61, K = 0.9, EDGE = 5;
  const white = ramp("#fff6e8", 0.3), blue = ramp("#79a8c8", 0.45), blueD = ramp("#54809f", 0.45), dark = ramp("#4d4270", 0.55), black = ramp("#2b2440", 0.4);
  const silver = ramp("#c3cbdb", 0.5), red = ramp("#d02432"), flashG = ramp("#9be2f4", 0.4), flashY = ramp("#fff09a", 0.3), glassA = ramp("#3f5fa8", 0.5), pure = flat("#ffffff");
  const photo = ramp("#fff9ee", 0.25), pSky = ramp("#6788cc", 0.35), pHill = ramp("#e8708a", 0.35), pLand = ramp("#8fd05a", 0.35), sun = ramp("#ffcb3d", 0.3);
  const rainbow = ["#d02432", "#ffcb3d", "#fff09a", "#3aa655", "#4a93e0", "#8b4fc0"].map((h) => ramp(h, 0.4));
  const W = hex("#ffffff"), Y = hex("#fff09a"), P = hex("#ffcb3d");
  // 正面は左面（+y）

  function build(f, s) {
    const t = (f / N + 0.55) % 1;
    const out = t < 0.14 ? 0 : t < 0.52 ? (t - 0.14) / 0.38 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const flash = t < 0.1;
    const down = t > 0.02 && t < 0.14 ? 1.6 : 0;
    // 本体（下が水色、上が白の角丸）
    const body = [[-20, 16], [20, 16], [22, 18], [22, 46], [19, 49], [-19, 49], [-22, 46], [-22, 18]];
    s.ypr(-8, 8, body, white, (lx, ly, lz, nx, ny, nz) => {
      if (lz < 30) return ny > 0.5 && lz < 18.6 ? blueD : lz < 30 && lz > 28.6 ? white : blue;
      if (ny > 0.5 && lx > 9 && lx < 20 && lz < 30) return blue;
      return white;
    });
    // 虹色の帯
    for (let k = 0; k < 6; k++) s.box(5 + k * 2, 8.2, 22.4, 1.02, 0.5, 6.4, rainbow[k]);
    // 上のふくらみとシャッター
    s.box(-7, -1, 50.4, 10, 6, 1.6, white);
    s.cyl(15, 0, 49, 52.6 - down, 3.6, 3.6, red);
    // ファインダーと閃光窓
    s.box(-13, 8.4, 41.6, 6.4, 0.8, 4.6, black, (lx, ly, lz, nx, ny) => {
      if (ny < 0.5 || Math.abs(lx + 13) > 5 || Math.abs(lz - 41.6) > 3.2) return black;
      return flash ? pure : (Math.floor(lx + lz + 60) % 3 === 0 ? pure : lx < -13 ? flashY : flashG);
    });
    s.box(13, 8.4, 41.6, 5, 0.8, 4.2, dark, (lx, ly, lz) => (Math.hypot(lx - 13, lz - 41.6) < 2.6 ? glassA : dark));
    s.disk(-16, 27, 8, 9, 2, red);
    // レンズ
    s.disk(0, 33, 8, 11, 12.4, white, (lx, ly) => (Math.hypot(lx, ly) > 10.6 ? silver : white));
    s.disk(0, 33, 11, 13, 10, silver, (lx, ly) => (Math.hypot(lx, ly) > 8.4 ? silver : black));
    s.disk(0, 33, 13, 15, 7.4, dark, (lx, ly) => {
      const d = Math.hypot(lx, ly);
      if (Math.hypot(lx + 2.6, ly + 2.8) < 2) return pure;
      if (Math.hypot(lx - 2.4, ly - 2.6) < 1.4) return flashG;
      return d < 3 ? black : d < 5.4 ? glassA : dark;
    });
    // 排出口
    s.box(0, 1, 15.4, 17, 6, 0.8, black);
    // 写真（下の口から出てくる）
    const h = out * 15;
    if (h > 0.8) {
      const z0 = 15 - h;
      s.box(0, 3, (15 + z0) / 2, 14, 0.9, h / 2, photo, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return photo;
        const v = lz - z0;
        if (Math.abs(lx) > 11.6 || v < 3 || v > 13.4) return photo;
        if (Math.hypot(lx - 6, v - 10.6) < 2.2) return sun;
        if (v < 5.4) return pLand;
        return v < 10.4 - Math.abs(lx + 2) * 0.55 ? pHill : pSky;
      });
    }
    // 閃光
    const p = s.at(-13, 10, 42);
    if (flash) {
      const r = t < 0.05 ? 10 : 7;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4;
        for (let d = 3; d <= r; d++) s.pix(p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d, d < 6 ? W : Y);
      }
      s.spark(p[0], p[1], 6, Y, W);
    } else if (t > 0.6 && t < 0.72) s.spark(68, 30, t < 0.63 || t > 0.69 ? 1 : 3, P, W);
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return instant_camera_iso;
},
function(){
const floppy_disk_iso = (() => {
  // フロッピーディスク　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 39, OY = 63, K = 0.89, EDGE = 5;
  const blue = ramp("#3a74d4", 0.5), blueD = ramp("#24468c", 0.5), blueL = ramp("#6fb0f0", 0.3), black = ramp("#2b2440", 0.4), blackL = ramp("#4d4270");
  const silver = ramp("#c3cbdb", 0.55), silverL = ramp("#e8edf5", 0.3), silverD = ramp("#8a93a8"), label = ramp("#fff6e4", 0.25), line = ramp("#8cc6f6", 0.3), red = ramp("#ec3d3c", 0.4), pure = flat("#ffffff");
  const O = hex("#ffcb3d"), W = hex("#ffffff");
  // 少し後ろに傾けて立て、正面は左面（+y）

  function build(f, s) {
    const t = f / N;
    const bob = Math.round(Math.sin(t * Math.PI * 4));
    const open = t < 0.15 ? 0 : t < 0.38 ? (t - 0.15) / 0.23 : t < 0.65 ? 1 : t < 0.88 ? 1 - (t - 0.65) / 0.23 : 0;
    const slide = ease(open) * 11;
    const g0 = ((t * 2) % 1) * 150 - 50;
    const shine = (x, z) => { const d = x - z * 0.7 - g0 + 22; return d >= 0 && d <= 4; };
    s.group(Rx(0.14), [0, 0, 0], [0, 0, 2 + bob], () => {
      // 本体（右上の角を落とす）
      const body = [[-23, 0], [23, 0], [23, 40], [16, 47], [-23, 47]];
      s.ypr(-3.6, 3.6, body, blue, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return blue;
        if (lx < -21 || lz > 45.4) return blueL;
        if (lx > 20.8 || lz < 1.8) return blueD;
        // 窓（シャッターの下の磁気面）
        if (lz > 28.6 && lz < 44.6 && lx > -15 && lx < 15) return (Math.floor(lx + lz + 90) % 7 < 2) ? blackL : black;
        for (const x of [-19, 19]) if (Math.abs(lx - x) < 1.6 && lz > 3 && lz < 7) return black;
        if (lz > 22 && lz < 26 && lx > 17 && lx - 17 < (lz - 22)) return black;
        return shine(lx, lz) ? blueL : blue;
      });
      // 白いラベル
      s.box(0, 3.8, 12, 17, 0.5, 11, label, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return label;
        if (lz > 19.4) return red;
        if (shine(lx, lz)) return pure;
        return lz < 17 && lz > 3 && Math.floor(lz) % 4 === 0 && Math.abs(lx) < 14.6 ? line : label;
      });
      // 銀のシャッター
      const x0 = -13 + slide;
      s.box(x0 + 9.5, 4.2, 37, 11.5, 1, 9.6, silver, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return silver;
        const u = lx - x0;
        if (u > 12.4 && u < 18 && lz > 29.6 && lz < 43.6) return u < 13.6 ? black : blue;
        if (lz > 45) return silverL;
        if (lz < 29 || u > 19.6) return silverD;
        if (Math.abs(u - 3) < 0.7 || Math.abs(u - 6.4) < 0.7) return silverD;
        return shine(lx, lz) || ((Math.floor(u - lz + 100) % 22) < 4) ? silverL : silver;
      });
    });
    if (t > 0.38 && t < 0.56) {
      const p = s.at(-10 + slide, 1, 50 + bob);
      s.spark(p[0], p[1], t < 0.42 || t > 0.52 ? 1 : 3, O, W);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return floppy_disk_iso;
},
function(){
const jade_rough_iso = (() => {
  // 翡翠の原石　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 52, K = 1, EDGE = 8;
  const rock = ramp("#b4b0b8", 0.55), rockD = ramp("#8a8698", 0.55), rockL = ramp("#d4d0d4", 0.45), crack = ramp("#4a4660");
  const jade = ["#0c5a48", "#127a58", "#1f9a68", "#3cbc7c", "#86e0a4", "#d8ffdc"].map((h) => ramp(h, 0.4));
  const CR = hex("#8fe8b0"), W = hex("#ffffff");
  const DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

  // 不規則な多面体の岩。面は法線と中心からの距離で指定
  function chunk(s, cx, cy, cz, faces, ext, mat, pat) {
    const pl = faces.map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, d + (x * cx + y * cy + z * cz) / l]; });
    const pts = [];
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([cx + x * ext[0], cy + y * ext[1], cz + z * ext[2]]);
    for (let k = 0; k < 6; k++) { const [x, y, z] = DIR[k]; pl.push([x, y, z, ext[k >> 1] + x * cx + y * cy + z * cz]); }
    s.hull(pl, pts, mat, pat);
  }

  function build(f, s) {
    const T = f / N;
    const g0 = T * 100 - 40;
    const faces = [
      [1, 0.15, 0.1, 19], [-1, -0.1, 0.2, 19], [0.1, 1, 0.05, 18], [-0.15, -1, 0.1, 18],
      [0, 0.1, 1, 17], [0.7, 0.7, 0.35, 19], [-0.7, 0.7, 0.5, 19], [0.7, -0.6, 0.55, 18],
      [-0.6, -0.6, 0.7, 17], [0.2, 0.7, 0.85, 17], [0.85, 0.1, 0.65, 18], [-0.4, 0.2, 1, 18],
      [0.8, 0.6, -0.1, 21], [-0.2, 0.95, -0.25, 19], [0.95, -0.3, -0.25, 20]
    ];
    // 割れた面から覗く翡翠
    chunk(s, 0, 0, 16, faces, [21, 20, 18], rock, (lx, ly, lz, nx, ny, nz) => {
      const u = lx - ly, v = lz - (lx + ly) * 0.5;
      const edge = 14 + 3 * Math.sin(u * 0.45) + 2 * Math.sin(u * 1.1 + 1);
      const r = Math.hypot((u - 1) * 0.9, (v - 14) * 1.15);
      const rr = r - 2.2 * Math.sin(Math.atan2(v - 14, u - 1) * 5);
      if (rr < edge) {
        const d = u - v * 0.55 - g0 + 24;
        let l = 2;
        if (ny > 0.6 || nz > 0.75) l = 3;
        else if (nx > 0.6) l = 1;
        if (v < 8) l -= 1;
        if (Math.abs(u + 2 * v - 30) < 1.4) l += 1;
        if (d >= 0 && d < 9) l += d > 2 && d < 6 ? 2 : 1;
        return jade[clamp(l, 0, 5)];
      }
      if (rr < edge + 1.4) return crack;
      const n = ((Math.floor(lx * 1.9 + 100) * 37 + Math.floor(ly * 1.9 + 100) * 91 + Math.floor(lz * 1.9 + 100) * 53) % 67);
      return n < 3 ? rockL : n < 7 ? rockD : rock;
    });
    // 欠け片
    chunk(s, -3, 23, 3, [[1, 0.3, 0.6, 4], [-0.6, 0.4, 0.8, 4], [0.2, 1, 0.5, 3.6], [0.1, -0.5, 1, 3.6]], [5, 4, 3], jade[2]);
    chunk(s, 22, 10, 2.6, [[1, 0.3, 0.6, 3.4], [-0.6, 0.4, 0.8, 3.4], [0.2, 1, 0.5, 3], [0.1, -0.5, 1, 3]], [4, 4, 2.6], rock);
    // 覗く面のきらめき
    for (const [x, y, o] of [[34, 30, 0], [48, 40, 0.33], [33, 49, 0.66]]) {
      const u = (T * 2 + o) % 1;
      if (u < 0.3) s.spark(x, y, u < 0.08 || u > 0.22 ? 1 : 3, CR, W);
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return jade_rough_iso;
},
function(){
const marble_block_iso = (() => {
  // 大理石ブロック　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 42, OY = 53, K = 0.86, EDGE = 8;
  const m = ["#8c92a8", "#aab0c2", "#c6cad8", "#dfe2ea", "#f4f5f8", "#ffffff"].map((h) => ramp(h, 0.34));
  const vein = ramp("#8a90a8", 0.4), veinL = ramp("#b4bacc", 0.35);
  const P = hex("#fff09a"), W = hex("#ffffff");
  const A = 17, H = 31;
  const VEINS = {
    top: [[[-15, -6], [-7, -4], [-2, -9], [7, -3], [11, 4], [17, 5]], [[-2, -9], [1, -17]], [[-8, 7], [0, 9], [6, 17]]],
    left: [[[-17, 24], [-11, 22], [-8, 15], [0, 11], [2, 4], [9, 0]], [[-8, 15], [-12, 7], [-10, 3]], [[0, 11], [7, 13], [12, 20], [17, 21]]],
    right: [[[-17, 9], [-9, 11], [-5, 19], [3, 20], [9, 27], [17, 29]], [[-5, 19], [0, 27], [-2, 31]], [[2, 4], [8, 8], [14, 6]]]
  };
  function near(list, u, v) {
    let best = 99;
    for (const line of list) {
      for (let i = 1; i < line.length; i++) {
        const [ax, ay] = line[i - 1], [bx, by] = line[i];
        const dx = bx - ax, dy = by - ay;
        const k = clamp(((u - ax) * dx + (v - ay) * dy) / (dx * dx + dy * dy), 0, 1);
        const d = Math.hypot(ax + k * dx - u, ay + k * dy - v);
        if (d < best) best = d;
      }
    }
    return best;
  }

  function build(f, s) {
    const T = f / N;
    const g0 = T * 150 - 75;
    const face = (lx, ly, lz, nx, ny, nz) => {
      const top = nz > 0.6, left = !top && ny > nx;
      const d = near(top ? VEINS.top : left ? VEINS.left : VEINS.right, top ? lx : left ? lx : -ly, top ? ly : lz);
      if (d < 0.65) return vein;
      let l = top ? 3 : left ? 3 : 2;
      if (d < 1.9) l = -1;
      const sd = (lx - ly) * 0.9 - lz * 0.7 + (lx + ly) * 0.3 - g0 + 10;
      let add = 0;
      if (sd >= 0 && sd < 10) add = sd > 2 && sd < 7 ? 2 : 1;
      if (l < 0) return add ? m[2] : veinL;
      // 稜線の明るい縁
      if (lz > H - 1 && !top) return m[5];
      if (top && (lx > A - 1.2 || ly > A - 1.2)) return m[5];
      return m[clamp(l + add, 0, 5)];
    };
    // 右奥の角を欠けさせた直方体
    const r3 = Math.sqrt(3);
    const pl = [1, 0, 0, A, -1, 0, 0, A, 0, 1, 0, A, 0, -1, 0, A, 0, 0, 1, H, 0, 0, -1, 0,
      1 / r3, -1 / r3, 1 / r3, (A + A + H - 9) / r3,
      -1 / r3, 1 / r3, -1 / r3, (A + A - 7) / r3];
    const pts = [];
    for (const x of [-A, A]) for (const y of [-A, A]) for (const z of [0, H]) pts.push([x, y, z]);
    s.hull([pl], pts, m[3], face);
    // 足元の欠片
    s.box(23, -1, 1.8, 2.2, 2.6, 1.8, m[3]);
    s.box(20.6, 7, 1, 1.4, 1.4, 1, m[2]);
    s.box(-3, 23, 1.4, 2.6, 1.8, 1.4, m[2]);
    // 角のきらめき
    for (const [x, y, z, o] of [[A, A, H, 0], [-A, A, H, 0.4], [A - 6, -A, H, 0.68]]) {
      const u = (T - o + 1 - 0.34) % 1;
      if (u < 0.22) {
        const p = s.at(x, y, z);
        s.spark(p[0], p[1], u < 0.05 ? 2 : u < 0.15 ? 5 : 2, P, W);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return marble_block_iso;
},
function(){
const login_bonus_calendar_iso = (() => {
  // ログインボーナス表　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 63, K = 0.87, EDGE = 4;
  const gold = ramp("#ffcb3d", 0.5), goldD = ramp("#cf8d1e", 0.5), goldL = ramp("#fff09a", 0.3), board = ramp("#8a2a3a", 0.5);
  const cell = ramp("#fff6e4", 0.25), cellS = ramp("#e3cbb0", 0.3), today = ramp("#fff09a", 0.3);
  const red = ramp("#d02432"), redL = ramp("#ec3d3c"), redD = ramp("#a3162a"), gem = ramp("#59bfe4", 0.4), gemD = ramp("#2f8fc4", 0.4), gemL = ramp("#b6e6fb", 0.3), coinD = ramp("#8a5412"), pure = flat("#ffffff");
  const wood = ramp("#7a4526");
  const O = hex("#ffcb3d"), W = hex("#ffffff");
  // 盤を立てて、正面（+y）に4列3段の升を並べる
  const CW = 12, CH = 13;
  const center = (k) => [((k % 4) - 1.5) * CW, 36 - Math.floor(k / 4) * CH];
  const icons = ["coin", "coin", "gem", "box", "coin", "gem", "coin", "coin", "box", "gem", "coin", "box"];

  function still(s) {
    for (const x of [-18, 18]) s.box(x, -2, 1.4, 3, 7, 1.4, goldD);
    s.box(0, -2, 24.5, 26.6, 2.4, 22.5, gold, (lx, ly, lz, nx, ny) => {
      if (ny < 0.5) return goldD;
      if (Math.abs(lx) > 24.4 || lz < 4.2 || lz > 44.8) return (Math.floor(lx + lz + 90) % 9 < 3) ? goldL : gold;
      return board;
    });
    // 見出しの帯
    s.box(0, -1, 49.6, 19, 2.4, 4, red, (lx, ly, lz, nx, ny) => {
      if (ny < 0.5) return redD;
      for (const x of [-10, 0, 10]) if (Math.abs(lx - x) + Math.abs(lz - 49.6) < 3.2) return goldL;
      return Math.abs(lz - 49.6) > 2.6 ? redL : red;
    });
  }

  // 升の上の絵（u, v は升の中心から、vは下向き）
  function icon(kind, u, v) {
    const d = Math.hypot(u, v);
    if (kind === "coin") {
      if (d > 4.4) return null;
      if (d > 3.3) return coinD;
      return Math.abs(u) < 0.7 && Math.abs(v) < 2 ? coinD : u + v < -1.6 ? goldL : gold;
    }
    if (kind === "gem") {
      if (Math.abs(u) + Math.abs(v) > 5.2) return null;
      return u + v < -1.4 ? gemL : u - v > 1.5 ? gemD : gem;
    }
    if (Math.abs(u) > 4.2 || Math.abs(v) > 4) return null;
    if (Math.abs(u) < 1 || Math.abs(v + 0.6) < 0.8) return gold;
    return u > 1 ? redD : red;
  }
  const check = (a, b) => (a > -2.4 && a <= -0.5 && Math.abs(b - a - 0.8) < 0.9) || (a > -0.5 && a < 2.6 && Math.abs(b + a - 0.2) < 0.9);

  function build(f, s) {
    const t = (f / N + 0.62) % 1;
    const stamped = t > 0.42;
    const hop = t > 0.42 && t < 0.66 ? Math.sin((t - 0.42) / 0.24 * Math.PI) * 5 : 0;
    const TODAY = 6;
    for (let k = 0; k < 12; k++) {
      const [cx, cz] = center(k);
      const isToday = k === TODAY, lit = isToday && stamped;
      const y = 1 + (isToday ? 0.8 + hop : 0), z = cz + (isToday ? hop * 0.5 : 0);
      s.box(cx, y, z, CW / 2 - 0.7, 1.1, CH / 2 - 0.7, lit ? gold : isToday ? today : cell, (lx, ly, lz, nx, ny) => {
        if (ny < 0.5) return lit ? goldD : isToday ? gold : cellS;
        const u = lx - cx, v = z - lz;
        if (lit) {
          const d = Math.hypot(u, v);
          if (d < 5.4 && d > 3.9) return red;
          if (check(u, v)) return redL;
        }
        if (k < TODAY) {
          const a = u - 1.8, b = v - 2;
          if (Math.hypot(a, b) < 3.8) return check(a, b) ? pure : red;
        }
        const art = icon(icons[k], u, v);
        if (art) return art;
        if (v > 4.4) return lit ? goldD : isToday ? gold : cellS;
        return lit ? goldL : isToday ? today : cell;
      });
    }
    const [tx, tz] = center(TODAY);
    // 手前から押される判子
    if (t > 0.14 && t < 0.42) {
      const u = Math.min(1, (t - 0.14) / 0.26);
      const y = 2.8 + 24 * (1 - u * u), x = tx + 4 * (1 - u), z = tz + 6 * (1 - u);
      s.disk(x, z, y, y + 2, 6, redD);
      s.disk(x, z, y + 2, y + 5, 5.4, redL);
      s.disk(x, z, y + 5, y + 10, 2.2, wood);
      s.ell(x, y + 12, z, 4.2, 3.4, 4.2, red);
    }
    if (t > 0.42 && t < 0.72) {
      const u = (t - 0.42) / 0.3;
      const c = s.at(tx, 3 + hop, tz + hop * 0.5);
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.4, r = 10 + u * 10;
        s.spark(c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, u < 0.6 ? (k % 2 ? 2 : 1) : 0, O, W);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return login_bonus_calendar_iso;
},
function(){
const idea_lightbulb_burst_iso = (() => {
  // ひらめきエフェクト　12fps・36コマ（アイソメトリック立体）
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

  const N = 36, OX = 40, OY = 72, K = 1, EDGE = 6;
  const bulb = ramp("#ffcb3d", 0.3), bulbB = ramp("#ffe066", 0.28), bulbF = ramp("#ffec80", 0.3), amber = ramp("#e8a020", 0.35), pure = flat("#ffffff");
  const metal = ramp("#c3cbdb", 0.55), metalD = ramp("#8a93a8", 0.55), tip = ramp("#5a5a78", 0.5);
  const ray = ramp("#ffcb3d", 0.45), rayL = ramp("#fff09a", 0.35);
  const BL = hex("#59bfe4"), PK = hex("#ff7a8c"), OR = hex("#ffcb3d"), NV = hex("#cf8d1e"), PY = hex("#fff09a"), W = hex("#ffffff"), FIL = hex("#cf5a10"), FB = hex("#ffffff");

  function build(f, s) {
    const t = (f / N + 0.36) % 1;
    let sc = 1, hop = 0;
    if (t < 0.14) { sc = 0.45 + t / 0.14 * 0.75; hop = -(1 - t / 0.14) * 6; }
    else if (t < 0.24) { sc = 1.2 - (t - 0.14) / 0.1 * 0.25; hop = 1; }
    else if (t < 0.32) { sc = 0.95 + (t - 0.24) / 0.08 * 0.05; }
    else if (t > 0.86) { sc = 1 - (t - 0.86) / 0.14 * 0.55; hop = -(t - 0.86) / 0.14 * 6; }
    const bright = t > 0.28 && t < 0.72;
    const flash = t > 0.3 && t < 0.4;
    const body = flash ? bulbF : bright ? bulbB : bulb;
    const r = 14.5 * sc, z0 = 12 + hop;
    const cz = z0 + 26 * sc;
    // 放射線（画面を向いた面に並べる）
    if (t > 0.2 && t < 0.82) {
      const u = (t - 0.2) / 0.62;
      const inner = 20 + (u < 0.25 ? u * 8 : 2), len = u < 0.2 ? u * 35 : u < 0.7 ? 7 : 7 * (1 - (u - 0.7) / 0.3);
      for (let k = 0; k < 8; k++) {
        if (k === 4) continue;
        const a = k * Math.PI / 4 - Math.PI / 2;
        const l = k % 2 ? len * 0.7 : len;
        if (l < 1) continue;
        const P = (d) => {
          const X = Math.cos(a) * d, Y = Math.sin(a) * d;
          return [X / 2, -X / 2, cz - Y];
        };
        s.rod(P(inner), P(inner + l), 1.9, 1.5, k % 2 ? ray : rayL);
      }
    }
    // 口金（らせんの溝）
    const base = z0 - 1;
    s.cyl(0, 0, base - 2.6 * sc, base, 2.6 * sc, 4 * sc, tip);
    s.cyl(0, 0, base, base + 7.6 * sc, 6.4 * sc, 6.4 * sc, metal, (lx, ly, lz) => {
      const v = (lz - base) / sc + Math.atan2(ly, lx) * 0.45 + 9;
      return v % 2.6 < 1 ? metalD : metal;
    });
    // 電球：すぼまる首と丸い頭
    s.cyl(0, 0, base + 7.4 * sc, cz - r * 0.45, 6.2 * sc, 11.6 * sc, flash ? bulbF : amber);
    s.ell(0, 0, cz, r, r, r, body);
    // 中の光る芯
    const c = s.at(0, 0, cz);
    const fil = flash ? FIL : bright ? FB : NV;
    for (const d of [-1, 1]) for (let y = 1; y < 11 * sc; y++) s.pix(c[0] + d * 4 * sc, c[1] + y, fil);
    for (let k = 0; k <= 8 * sc; k++) s.pix(c[0] - 4 * sc + k, c[1] + 1 - (Math.floor(k / 2) % 2) * 3, fil);
    s.spark(c[0] - 6 * sc, c[1] - 6 * sc, sc > 0.8 ? 2 : 1, PY, W);
    // 星と粒
    const stars = [[11, 12, BL, 0], [68, 13, PK, 0.1], [9, 47, PK, 0.18], [71, 46, BL, 0.06], [19, 66, OR, 0.14], [61, 65, OR, 0.22]];
    for (const [x, y, col2, o] of stars) {
      const u = (t - 0.28 - o * 0.5) / 0.5;
      if (u < 0 || u > 1) continue;
      const k = 0.65 + Math.min(1, u * 1.6) * 0.35;
      s.spark(40 + (x - 40) * k, 34 + (y - 34) * k, u < 0.12 ? 1 : u < 0.6 ? 3 : u < 0.8 ? 2 : 1, col2, W);
    }
    if (t > 0.55) {
      const u = (t - 0.55) / 0.45;
      for (let k = 0; k < 12; k++) {
        const a = k * 0.5236 + 0.26;
        const d = 21 + u * 10;
        const x = 40 + Math.cos(a) * d, y = 34 + Math.sin(a) * d + u * u * 5;
        s.pix(x, y, k % 3 ? OR : PY);
        if (u < 0.6) s.pix(x + 1, y, NV);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return idea_lightbulb_burst_iso;
},
function(){
const oni_kanabo_iso = (() => {
  // 鬼の金棒　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 36, OY = 62, K = 0.88, EDGE = 5;
  const iron = ramp("#5a5a74", 0.6), ironL = ramp("#74748e", 0.55), cap = ramp("#8a8aa4", 0.5);
  const stud = ramp("#c3cbdb", 0.5), studL = flat("#ffffff"), goldR = ramp("#ffcb3d"), leather = ramp("#d02432"), leatherD = ramp("#6e0f1e");
  const P = hex("#fff09a"), W = hex("#ffffff"), C = hex("#d02432"), T1 = hex("#9a9ab8"), T2 = hex("#6a6a88");

  function build(f, s) {
    const ph = f / N * TAU, t = f / N;
    const swing = 0.13 * Math.sin(ph * 2) + 0.03 * Math.sin(ph * 4);
    // 画面の右上へ傾ける軸（画面と平行な向き）
    const tilt = Ra(1, 1, 0, 0.62 + swing);
    const pivot = [0, 0, 27];
    const lit = Math.floor(t * 20) % 10;
    const studs = [];
    for (let row = 0; row < 5; row++) {
      const z = 29 + row * 7.2;
      const R = 4.6 + (z - 23) * 0.115;
      for (let side = 0; side < 6; side++) {
        const a = side * TAU / 6 + Math.PI / 6 + Math.PI / 4;
        studs.push([Math.cos(a) * R * 0.9, Math.sin(a) * R * 0.9, z + (side % 2) * 3.6, row * 2 + (side % 2)]);
      }
    }
    s.group(tilt, pivot, null, () => {
      // 六角の太い棒（先ほど太い）
      const hexR = (r, z) => {
        const out = [];
        for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + Math.PI / 4; out.push([Math.cos(a) * r, Math.sin(a) * r, z]); }
        return out;
      };
      const frustum = (z0, z1, r0, r1, mat) => {
        const a = hexR(r0, z0), b = hexR(r1, z1), faces = [];
        for (let k = 0; k < 6; k++) {
          const ang = (k + 0.5) * TAU / 6 + Math.PI / 4;
          const h0 = r0 * Math.cos(Math.PI / 6), h1 = r1 * Math.cos(Math.PI / 6);
          const slope = (h1 - h0) / (z1 - z0);
          const l = Math.hypot(1, slope);
          const n = [Math.cos(ang) / l, Math.sin(ang) / l, -slope / l];
          faces.push([n[0], n[1], n[2], (h0 - slope * z0) / l]);
        }
        faces.push([0, 0, 1, z1], [0, 0, -1, -z0]);
        s.hull(faces, a.concat(b), mat);
      };
      frustum(23, 63, 5.2, 9.8, iron);
      frustum(63, 66, 9.8, 6, cap);
      // 銀の鋲
      for (const [x, y, z, k] of studs) {
        const on = k === 9 - lit;
        s.ell(x, y, z, 2, 2, 2, on ? studL : stud);
      }
      // 鍔・柄・柄尻
      s.cyl(0, 0, 20, 23.4, 5.8, 5.8, goldR);
      s.cyl(0, 0, 5, 20, 3.6, 3.6, leather, (lx, ly, lz) => {
        const v = lz + Math.atan2(ly, lx) * 1.6 + 20;
        return v % 3.6 < 1 ? leatherD : leather;
      });
      s.cyl(0, 0, 2, 5.4, 4.8, 4.8, goldR);
      s.ell(0, 0, 1.8, 3, 3, 2.2, goldR);
    });
    // 柄尻の位置（回転後）から房紐を下げる
    const off = app(tilt, 0, 0, 2 - pivot[2]);
    const g = [off[0] + pivot[0], off[1] + pivot[1], off[2] + pivot[2]];
    const sway = Math.sin(ph * 2 - 1.2) * 2.4;
    const h = [g[0] + 7 + sway * 0.6, g[1] - 7 - sway * 0.6, g[2] - 1];
    const mid = [(g[0] + h[0]) / 2, (g[1] + h[1]) / 2, g[2] - 4.5];
    s.chain([g, mid, h], 1, leather);
    s.ell(h[0], h[1], h[2], 2.6, 2.6, 2.6, goldR);
    for (let k = -2; k <= 2; k++) {
      s.rod([h[0], h[1], h[2] - 2], [h[0] + k * 1.3 + sway * 0.5, h[1] - k * 1.3 - sway * 0.5, h[2] - 10 + Math.abs(k)], 1.1, 0.8, k < 0 ? leather : k > 0 ? leatherD : leather);
    }
    // 振りの軌跡
    if (Math.abs(Math.cos(ph * 2)) > 0.6) {
      const dir = Math.cos(ph * 2) > 0 ? -1 : 1;
      const top = app(tilt, 0, 0, 30), o = s.at(pivot[0], pivot[1], pivot[2]);
      const head = s.at(top[0], top[1], top[2] + pivot[2]);
      const base = Math.atan2(head[1] - o[1], head[0] - o[0]);
      for (let k = 0; k < 2; k++) {
        for (let a = 0.05; a < 0.42; a += 0.025) {
          const rad = 38 - k * 8;
          const th = base + dir * (0.24 + a);
          s.pix(o[0] + Math.cos(th) * rad, o[1] + Math.sin(th) * rad, a < 0.22 ? T1 : T2);
        }
      }
    }
    // 光る鋲のきらめき
    for (const [x, y, z, k] of studs) {
      if (k !== 9 - lit || x + y < 2) continue;
      const q = app(tilt, x, y, z - pivot[2]);
      const p = s.at(q[0] + pivot[0], q[1] + pivot[1], q[2] + pivot[2]);
      s.spark(p[0], p[1], 3, P, W);
      break;
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return oni_kanabo_iso;
},
function(){
const alarm_bell_clock_iso = (() => {
  // ベル目覚まし時計　12fps・24コマ（アイソメトリック立体）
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

  const N = 24, OX = 40, OY = 63, K = 0.84, EDGE = 5;
  const red = ramp("#d02432"), redD = ramp("#a3162a"), silver = ramp("#c3cbdb", 0.55), silverD = ramp("#8a93a8", 0.55), rimS = ramp("#e8edf5", 0.45);
  const face = ramp("#fff6e4", 0.18), faceS = ramp("#e3cbb0", 0.25), gold = ramp("#ffcb3d"), black = flat("#251728");
  const BK = hex("#251728"), RD = hex("#d02432"), W = hex("#ffffff"), AM = hex("#cf8d1e");
  // 文字盤は左面（+y）を向く

  function build(f, s) {
    const ph = f / N * TAU;
    const ringing = f < 18;
    const jump = ringing ? [0, 2, 3.4, 2, 0, 0][f % 6] : 0;
    const hit = ringing ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
    const tilt = ringing ? hit * 0.05 : 0;
    s.group(Ry(tilt), [0, 0, 4], [0, 0, jump], () => {
      // 短い脚
      for (const d of [-1, 1]) {
        s.rod([d * 10, 0, 14], [d * 17, 2, 2], 2.4, 1.8, redD);
        s.ell(d * 17.4, 2, 2, 3, 3, 2.4, silver);
      }
      // 持ち手の弧
      const arc = [];
      for (let k = 0; k <= 10; k++) { const a = Math.PI * (0.12 + 0.76 * k / 10); arc.push([-Math.cos(a) * 17, -2, 36 + Math.sin(a) * 23]); }
      s.chain(arc, 1.3, silverD);
      // 銀のベル
      for (const d of [-1, 1]) {
        const shake = hit === d ? d * 1.2 : 0;
        s.rod([d * 9, 0, 40], [d * 14, 0, 45], 1.6, 1.6, silverD);
        s.group(Ry(d * 0.62), [d * 15 + shake, 0, 46], null, () => {
          const x = d * 15 + shake;
          s.ell(x, 0, 45, 9.6, 9.6, 9, silver, (lx, ly, lz) => (lz < 45 ? null : silver));
          s.cyl(x, 0, 43.4, 45.6, 10.4, 10.2, rimS);
          s.ell(x, 0, 54.6, 2.4, 2.4, 2.2, gold);
        });
      }
      // 叩き棒
      s.rod([0, 0, 42], [hit * 5.6, 0, 54], 1.1, 1.1, silverD);
      s.ell(hit * 6, 0, 55, 3.2, 3.2, 3.2, silver);
      // 本体
      s.disk(0, 25, -8, 7, 20, red, (lx, ly, lz) => (lz < -5 ? redD : red));
      s.disk(0, 25, 7, 8.6, 17, silver, (lx, ly) => (Math.hypot(lx, ly) > 15.4 ? rimS : silver));
      s.disk(0, 25, 8.4, 9, 14.6, face, (lx, ly) => (Math.hypot(lx, ly) > 13.4 ? faceS : face));
      const at = (a, r) => [Math.cos(a) * r, 9.4, 25 - Math.sin(a) * r];
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        const p = at(a, 12);
        s.dot(p[0], p[1], p[2], BK, 2);
        if (k % 3 === 0) { const q = at(a, 10.8); s.dot(q[0], q[1], q[2], BK, 2); }
      }
      const c = [0, 9.4, 25];
      s.line(c, at(Math.PI * 1.2, 7), BK, 2);
      s.line([0, 9.4, 26], at(Math.PI * 1.2, 7), BK, 2);
      s.line(c, at(-Math.PI * 0.22, 10), BK, 2);
      s.line(c, at(ph, 10.5), RD, 3);
      s.disk(0, 25, 9, 10, 2, gold);
      for (const [x, z] of [[-10.5, 29], [-9.5, 31], [-8, 33]]) s.dot(x, 9.4, z, W, 3);
    });
    // 振動の線
    if (ringing) {
      const u = (f % 3) * 1.1;
      for (const d of [-1, 1]) {
        for (let a = -0.5; a <= 0.5; a += 0.06) s.pix(40 + d * (28 + Math.cos(a) * 5 + u), 30 + Math.sin(a) * 15, AM);
        for (let k = 0; k <= 4; k++) s.pix(40 + d * (27 + u + k * 0.9), 52 + k * 0.9, AM);
      }
    }
  }

  return function(frame = 0) {
    return render(((frame % N) + N) % N);
  };
})();
return alarm_bell_clock_iso;
}
]);
