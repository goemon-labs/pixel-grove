window.pixelBatch("5181-iso",[
function(){
const menpo_mask_iso = (() => {
  // 武者の面頬　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 46, OY = 55, K = 0.93;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const lac = ramp("#a6322c"), lacD = ramp("#781e24"), iron = ramp("#5c627a", 0.5), lace = ramp("#b42c38");
  const gold = flat("#ffd45c"), hair = ramp("#e4e8f4", 0.36), tooth = ramp("#f4e8cc", 0.3), black = flat("#14080c");
  const cord = ramp("#d8a84c"), breath = ramp("#eef2fc", 0.24);
  function build(t, S) {
    const ph = t * TAU / N;
    const sweep = -34 + (t % 48) * 1.6;
    const gleam = (base, hi) => (x, y, z) => (Math.abs(x * 0.9 + (z - 30) * 0.5 - sweep) < 2.2 ? hi : base);
    const hiL = ramp("#e0684c"), hiI = ramp("#a4aac2", 0.4);
    S.rot(Rz(-0.42), [0, 0, 0]);
    // 喉垂れ（三段の小札）
    for (let k = 0; k < 3; k++) {
      const z = 6 - k * 5, r = 9.6 + k * 2.2;
      S.cyl(0, -3, z - 3.5, z + 2.5, r + 1.6, r, iron, (x, y, zz, nx, ny, nz) => {
        if (nz > 0.9) return iron;
        if (y < -5) return null;
        const a = Math.floor(Math.atan2(y + 3, x) * 9);
        if (zz > z + 0.4) return lace;
        if (zz < z - 0.6 && zz > z - 2.4 && a % 3 === 0) return gold;
        return Math.abs(x * 0.9 - sweep) < 2 ? hiI : iron;
      });
    }
    // 面の裏の暗がり
    S.ell(0, -3, 33, 14.4, 11, 15, lacD, (x, y, z) => (z > 37.6 + Math.abs(x) * 0.22 || y < -5 ? null : black));
    // 面の本体（鼻から下を覆う器）
    S.ell(0, -1, 33, 16, 14, 17, lac, (x, y, z, nx, ny) => {
      const lz = z - 33, ax = Math.abs(x);
      if (y < -1) return null;
      if (lz > 6 + ax * 0.22 - (ax < 4 ? -(4 - ax) * 0.9 : 0)) return null;
      if (lz < -13) return lacD;
      if (lz > 3.6 + ax * 0.22) return lacD;
      // 口
      const mx = x / 10.4, mz = (lz + 6.2) / 5.2;
      if (mx * mx + mz * mz < 1 && y > 6) {
        if (mz > 0.35 && Math.floor((x + 21) / 3) % 2 === 0) return tooth;
        if (mz < -0.35 && Math.floor((x + 22.5) / 3) % 2 === 0) return tooth;
        return black;
      }
      if (mx * mx + mz * mz < 1.55 && y > 6) return lacD;
      // 頬のしわ
      if (Math.abs(lz - (-1.5 - (ax - 9) * (ax - 9) * 0.12)) < 0.8 && ax > 6 && ax < 13) return lacD;
      return Math.abs(x * 0.9 + lz * 0.5 - sweep) < 2.4 ? hiL : lac;
    });
    // 鼻
    S.ell(0, 12.4, 37, 3.2, 3.6, 4.6, lac, gleam(lac, hiL));
    for (const sg of [-1, 1]) {
      S.ell(sg * 2.8, 13.4, 34.8, 2.2, 2.2, 1.8, lac);
      S.dot([sg * 2.8, 15.8, 34], hex("#14080c"), 2, 1, 4);
      // 鋲と耳金
      S.ball([sg * 13.6, 6.6, 34], 1.5, gold);
      S.ell(sg * 16, -2, 36, 2.6, 3.4, 5, iron);
      // 緒
      S.chain([[sg * 16, -1, 34], [sg * 21, 1, 27], [sg * 19.5, 4, 16]], 1.3, 1.3, cord, null, 1);
      S.ball([sg * 19.5, 4, 15], 2.2, lace);
    }
    // 牙
    for (const sg of [-1, 1]) {
      S.chain([[sg * 7.4, 12, 31.6], [sg * 7.8, 14, 26.4]], 1.5, 0.5, tooth, null, 0.8);
      S.chain([[sg * 5, 12.4, 21.6], [sg * 5.4, 14, 26]], 1.3, 0.4, tooth, null, 0.8);
    }
    // 白髭
    const q = Math.sin(ph * 2);
    for (const sg of [-1, 1]) {
      S.chain([[sg * 2.4, 15, 33.6], [sg * 9, 15, 34.6], [sg * 14.4, 12.4, 33], [sg * 17.5, 9, 28 + q * 1.4]], 1.4, 0.6, hair, null, 0.9);
    }
    // 顎髭
    S.chain([[0, 12, 17.6], [0, 14, 14], [q * 0.6, 14.6, 8]], 2.4, 0.5, hair, null, 0.9);
    S.chain([[-2.4, 12, 17.4], [-3, 14, 12.5]], 1.4, 0.4, hair, null, 0.9);
    S.chain([[2.4, 12, 17.4], [3, 14, 12.5]], 1.4, 0.4, hair, null, 0.9);
    // 白い息
    for (const sg of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        const p = ((t + (sg > 0 ? 6 : 0)) / 24 + k * 0.5) % 1;
        if (p > 0.9) continue;
        const r = 0.9 + Math.sin(p * Math.PI) * 2.6;
        const x = sg * (14 + p * 10), y = 15 + p * 2, z = 26 + p * 8;
        S.ell(x, y, z, r, r, r * 0.8, breath);
        S.ball([x + sg * r * 0.8, y, z + 1], r * 0.6, breath);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return menpo_mask_iso;
},
function(){
const talos_giant_iso = (() => {
  // 青銅の番人タロス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 42.3, OY = 63.1, K = 0.782;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const br = ramp("#c4842e"), brD = ramp("#93571f"), pat = ramp("#54b496", 0.5), patL = ramp("#8cd8b8", 0.45);
  const rock = ramp("#8d8798"), rockD = ramp("#6a6474"), dust = ramp("#ece0c4", 0.3), dark = flat("#2a1420");
  function build(t, S) {
    const ph = t * TAU / N, u = t / N;
    const lift = u < 0.4 ? Math.sin(u / 0.4 * Math.PI) * 6 : 0;
    const bob = u >= 0.4 && u < 0.52 ? -(t % 2) : u < 0.4 ? lift * 0.2 : 0;
    const hot = (Math.sin(ph * 3) + 1) / 2;
    const c1 = flat(hot > 0.66 ? "#fff098" : hot > 0.33 ? "#ffb52e" : "#ff6a1c"), c2 = flat(hot > 0.5 ? "#ff6a1c" : "#c8261a");
    const green = (m, seed) => (x, y, z) => {
      const n = Math.sin(x * 0.55 + seed) + Math.sin(z * 0.47 + seed * 2.3) + Math.sin(y * 0.6 + x * 0.23 + seed);
      return n > 2.35 ? patL : n > 1.8 ? pat : m;
    };
    // 脚（左は踏みしめ、右は持ち上げて踏み込む）
    for (const sg of [-1, 1]) {
      const l = sg > 0 ? lift : 0, x = sg * 7.6;
      S.chain([[x * 0.75, 0, 19 + bob], [x, l * 0.6, 11 + l]], 4.6, 4, br, green(br, sg * 2), 1.4);
      S.chain([[x, l * 0.6, 11 + l], [x * 1.1, l * 0.3, 4 + l]], 4, 3.6, brD, green(brD, sg * 4), 1.4);
      S.box(x * 1.12, 2.4 + l * 0.3, 2 + l, 4.6, 6.4, 2, br, green(br, sg));
      S.ball([x, l * 0.6 + 2, 11 + l], 3, br);
    }
    // 腰と胴
    S.cyl(0, 0, 17 + bob, 23 + bob, 8.4, 7.2, brD, (x, y, z) => ((Math.floor(Math.atan2(y, x) * 4 + 20) % 2) ? brD : br));
    S.cyl(0, 0, 22.5 + bob, 37 + bob, 7.4, 12, br, (x, y, z, nx, ny, nz) => {
      const lz = z - bob - 22;
      const crack = lz > 12 ? -1 : lz > 8 ? -2.4 + (12 - lz) : lz > 5 ? 1.6 - (8 - lz) : -1.4 + (5 - lz) * 0.6;
      if (y > 2 && lz > 2 && lz < 14) {
        const d = Math.abs(x - crack);
        if (d < 1.4) return c1;
        if (d < 2.8) return c2;
        if (Math.abs(lz - 9 + (x - crack) * 0.2) < 0.7 && d < 7) return c2;
      }
      return green(br, 1)(x, y, z);
    });
    // 肩
    for (const sg of [-1, 1]) S.ell(sg * 12.5, 0, 35 + bob, 5.6, 5.6, 5.2, br, green(br, sg * 3));
    // 頭
    S.ell(0, 3, 41.5 + bob, 6, 6, 6.2, br, green(br, 5));
    S.box(0, 8.4, 41.6 + bob, 4.8, 1, 1.4, dark);
    for (const sg of [-1, 1]) S.dot([sg * 2.4, 10, 42 + bob], hex(hot > 0.5 ? "#fff098" : "#ffb52e"), 2, 2, 4);
    S.box(0, 6, 46 + bob, 1.2, 4, 3, brD);
    // 腕（大岩を抱え上げる）
    for (const sg of [-1, 1]) {
      S.chain([[sg * 13, 0, 36 + bob], [sg * 19, 3, 40 + bob]], 3.8, 3.2, br, green(br, sg), 1.3);
      S.chain([[sg * 19, 3, 40 + bob], [sg * 14, 4, 53 + bob]], 3, 3.2, brD, green(brD, sg * 5), 1.3);
      S.ball([sg * 13.6, 4.4, 54 + bob], 4, br);
    }
    // 大岩
    const rk = (x, y, z) => {
      const n = Math.abs(Math.floor(x * 0.7) * 3 + Math.floor(z * 0.8) * 5 + Math.floor(y * 0.6) * 7) % 13;
      return n === 0 ? rockD : rock;
    };
    S.ell(0, 0, 59 + bob, 15, 10, 9, rock, rk);
    S.ell(-8, 2, 57 + bob, 8, 8, 7, rock, rk);
    S.ell(8, -1, 61 + bob, 8, 8, 7.4, rock, rk);
    S.ell(3, 3, 64 + bob, 7, 6, 5, rock, rk);
    S.path([[-3, 10, 62 + bob], [0, 11, 58 + bob], [-1, 10, 54 + bob]], hex("#45404e"), 4);
    // 着地の砂煙
    if (u >= 0.4 && u < 0.66) {
      const p = (u - 0.4) / 0.26;
      for (const [x, y] of [[16 + p * 6, 5], [8, 13 + p * 6], [13 + p * 5, 11 + p * 5]]) S.ball([x, y, 2.5 + p * 4], 3.6 - p * 2.2, dust);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return talos_giant_iso;
},
function(){
const mokumokuren_iso = (() => {
  // 目だらけ障子の目目連　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40, OY = 63, K = 0.767;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#8f5c33"), woodD = ramp("#643c22"), paper = ramp("#f4ecd6", 0.3), paperD = ramp("#d8cbac", 0.3);
  const white = ramp("#f8f4ff", 0.3), black = flat("#1c1024"), void_ = flat("#2e1c3c"), lid = ramp("#e2d0b0", 0.34);
  const irises = [["#ffc83e", "#d8871c"], ["#f07a6c", "#b4303a"], ["#a87090", "#7a4a68"]].map(a => [flat(a[0]), flat(a[1])]);
  // x, z, 半径, まばたきの時刻, 色
  const eyes = [[-12, 46, 6, 6, 0], [3, 33, 6.4, 22, 1], [14, 35, 4.4, 34, 0], [-12, 22, 5, 40, 2], [13, 13, 5.8, 14, 0], [4, 47, 4, 30, 2], [-13, 34, 3.6, 2, 1], [14, 25, 4.6, 44, 1], [2, 22, 3.6, 18, 0], [-9, 11, 3.6, 26, 2], [14, 48, 3.4, 10, 1]];
  const holes = [[[-19, 6], [-13, 6], [-15, 11], [-19, 15]], [[11, 56], [19, 56], [19, 48], [16, 52], [13, 50]], [[0, 6], [8, 6], [6, 11], [3, 9], [1, 13]]];
  function inside(x, z, p) {
    let r = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) r = !r;
    }
    return r;
  }
  function build(t, S) {
    const ph = t * TAU / N;
    // 本体の板（紙）
    S.box(0, 0, 31, 20, 2, 26, paper, (x, y, z, nx, ny) => {
      if (ny < 0.9) return paperD;
      for (const h of holes) if (inside(x, z, h)) return void_;
      return paper;
    });
    // 枠と桟
    for (const x of [-21, 21]) S.box(x, 0.5, 31, 2, 3, 28, wood);
    S.box(0, 0.5, 58, 23, 3, 2, wood);
    S.box(0, 0.5, 4.5, 21, 3, 2.5, woodD);
    for (const x of [-6.5, 8]) S.box(x, 2, 31, 0.8, 0.8, 26, wood);
    for (const z of [18, 29, 41]) S.box(0, 2, z, 20, 0.8, 0.8, wood);
    for (const x of [-17, 17]) S.box(x, 0, 2, 4, 6, 2, woodD);
    // 目
    const lx = Math.sin(ph) * 1.5, lz = Math.sin(ph * 2) * 0.8;
    eyes.forEach(([x, z, r, at, c], n) => {
      const d = (t - at + N) % N;
      const open = d === 0 || d === 4 ? 0.5 : d >= 1 && d <= 3 ? 0 : 1;
      const dx = n % 4 === 3 ? -lx : lx, rz = r * 0.76;
      S.ell(x, 3, z, r + 1, 1.4, rz + 1, black);
      S.ell(x, 3.6, z, r, 2.4, rz, open ? white : lid, (px, py, pz) => {
        const ez = pz - z;
        if (!open) return Math.abs(ez + 1 - (px - x) * (px - x) / (r * r) * 1.4) < 0.7 ? black : lid;
        if (Math.abs(ez) > rz * open) return lid;
        const a = (px - x - dx) / (r * 0.55), b = (ez - lz * 0.6) / (r * 0.6), q = a * a + b * b;
        if (q < 0.3) return black;
        return q < 1 ? irises[c][b < -0.1 ? 0 : 1] : white;
      });
      if (open === 1) S.dot([x + dx - 1.4, 7, z + 1.6], WHITE, r > 4 ? 2 : 1, 1, 6);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mokumokuren_iso;
},
function(){
const sashigane_iso = (() => {
  // 大工の曲尺　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 39.7, OY = 42.2, K = 0.617;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const board = ramp("#d99c58"), boardD = ramp("#b5763c"), grain = ramp("#c4884a");
  const steel = ramp("#bcc6da", 0.46), tick = flat("#46505e"), yel = ramp("#ffc830", 0.42), yelD = ramp("#eca418"), tip = ramp("#f0c480", 0.4);
  const band = ramp("#98a2bc"), eraser = ramp("#e0505a"), lead = hex("#2a2a3c"), glowA = hex("#b4f0ff"), glowB = hex("#38b8e8");
  function build(t, S) {
    // 木の板
    S.box(0, 0, 0, 27, 26, 4, board, (x, y, z, nx, ny, nz) => {
      if (nz < 0.9) return ((Math.floor(z * 1.3 + Math.sin((x + y) * 0.2)) % 3) ? boardD : grain);
      const v = y + Math.sin(x * 0.14) * 2 + 40;
      if (Math.hypot((x - 13) / 1.6, y - 13) < 2.2) return boardD;
      return Math.floor(v) % 8 === 0 && Math.abs(x - y) % 23 > 3 ? boardD : Math.floor(v) % 8 === 4 ? grain : board;
    });
    // 曲尺（L字）
    S.box(1, -11, 6, 20, 4.2, 2, steel, (x, y, z, nx, ny, nz) => {
      const m = ((Math.round(x) % 3) + 3) % 3;
      return nz > 0.9 && m === 0 && y > -11 + (Math.round(x) % 9 === 0 ? -0.4 : 1.4) ? tick : steel;
    });
    S.box(-14.8, 4.4, 6, 4.2, 19.6, 2, steel, (x, y, z, nx, ny, nz) => {
      const m = ((Math.round(y) % 3) + 3) % 3;
      return nz > 0.9 && m === 0 && x > -14.8 + (Math.round(y) % 9 === 0 ? -0.4 : 1.4) ? tick : steel;
    });
    S.ell(-14.8, -11, 8, 1.8, 1.8, 0.5, tick);
    // 内側の直角に沿って線を引く
    const L1 = 28, L2 = 27, L = L1 + L2;
    const pos = l => l <= L1 ? [-9.4, 21 - l, 4.2] : [-9.4 + (l - L1), -5.6, 4.2];
    const drawn = Math.min(1, t / 30) * L, erase = t >= 41 ? (t - 41) / 7 : 0, glow = t >= 30 && t < 41 && t % 4 < 3;
    for (let l = Math.floor(erase * L); l <= drawn; l++) {
      const p = pos(l), d = l <= L1 ? [1, 0, 0] : [0, 1, 0];
      if (glow) {
        S.dot([p[0] + d[0], p[1] + d[1], p[2]], glowA, 1, 1, 3);
        S.dot([p[0] + d[0] * 2.2, p[1] + d[1] * 2.2, p[2]], glowB, 1, 1, 3);
      } else S.dot([p[0] + d[0], p[1] + d[1], p[2]], lead, 1, 1, 3);
      S.dot(p, glow ? WHITE : lead, 2, 1, 3);
    }
    // 鉛筆
    let at;
    if (t <= 30) at = pos(drawn);
    else {
      const u = (t - 30) / 18, e = u * u * (3 - 2 * u), a = pos(L), b = pos(0);
      at = [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, 4.2 + Math.sin(u * Math.PI) * 10];
    }
    S.rot(mul(Rz(-Math.PI / 4), mul(Ry(0.72), Rz(Math.PI / 4))), [0, 0, 0], at);
    S.cyl(0, 0, 0, 2, 0.6, 1.4, tick);
    S.cyl(0, 0, 1.8, 6, 1.3, 3, tip);
    S.cyl(0, 0, 5.8, 23, 3, 3, yel, (x, y) => ((Math.floor(Math.atan2(y, x) * 1.9 + 9) % 2) ? yel : yelD));
    S.cyl(0, 0, 23, 26, 3.1, 3.1, band);
    S.cyl(0, 0, 26, 30, 2.9, 2.9, eraser);
    S.off();
    if (glow) {
      S.spark([-9.4, -5.6, 5], t % 8 < 4 ? 3 : 2, WHITE, glowA);
      S.spark(t < 36 ? [-9.4, 21, 5] : [17.6, -5.6, 5], 2, WHITE, glowA);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sashigane_iso;
},
function(){
const sheep_shears_iso = (() => {
  // 羊毛刈りの握りばさみ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 43.9, OY = 65.4, K = 0.857;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#98a2bc", 0.52), steelL = ramp("#cdd6ea", 0.4), spring = ramp("#7a849e"), grip = ramp("#9a5c30"), gripD = ramp("#6a3a20");
  const wool = ramp("#f8f2ee", 0.26), woolD = ramp("#e2dae8", 0.3);
  function build(t, S) {
    const phase = t % 24;
    const open = phase < 10 ? 1 : phase < 13 ? [0.6, 0.25, 0][phase - 10] : phase < 17 ? 0 : Math.min(1, (phase - 16) / 7);
    const gap = 1 + open * 9, hx = 3.4 + open * 3.2;
    const tuft = (x, y, z, r) => {
      for (const [dx, dy, dz, k] of [[0, 0, 0, 1], [-0.8, 0.5, 0, 0.72], [0.8, -0.4, 0.1, 0.72], [0, 0, 0.7, 0.72], [0.4, 0.8, -0.1, 0.68], [-0.5, -0.6, 0.4, 0.62]]) {
        S.ball([x + dx * r, y + dy * r, z + dz * r], r * k, k < 0.7 ? woolD : wool);
      }
    };
    // 刈った毛の山
    tuft(0, 0, 3.5, 5.4);
    tuft(-9, 6, 3, 4);
    tuft(10, -5, 3, 4);
    tuft(6, 9, 2.6, 3.4);
    // ふわりと落ちる房
    for (let k = 0; k < 2; k++) {
      const p = ((t + k * 24) % 48) / 48, sg = k ? 1 : -1;
      const x = sg * (13 + Math.sin(p * Math.PI * 0.5) * 6 + Math.sin(p * 9) * 1.4);
      tuft(x, -x * 0.4 + 4, 52 - p * 47, p < 0.12 ? 2 + p * 16 : 4);
    }
    // U字のばね
    const Z = 7;
    const P = (x, z, y) => [x, y || 0, z + Z];
    S.chain([P(-hx, 24), P(-hx - 5, 18), P(-hx - 4, 12), P(-5, 8), P(0, 7), P(5, 8), P(hx + 4, 12), P(hx + 5, 18), P(hx, 24)], 2.5, 2.5, spring, null, 1.1);
    // 刃（交差して重なる）
    for (const sg of [1, -1]) {
      const bx = -sg * hx, tipx = sg * gap, y = sg * 1.6;
      S.chain([P(bx, 24, y), P(-sg * 2, 31, y)], 2.6, 2.6, steel, null, 1);
      S.fpr(y - 1.4, y + 1.4, [[-sg * 6, 36], [sg * 3, 38], [tipx + sg * 3.4, 52], [tipx, 64], [tipx - sg * 1.6, 56]], steel, (x, yy, z, nx, ny) => {
        if (ny < 0.9) return steelL;
        const u = (z - 36) / 28, edge = -sg * 6 + (tipx + sg * 1.6 + sg * 6) * Math.max(0, Math.min(1, u * 1.4));
        return Math.abs(x - edge) < 2.2 ? steelL : steel;
      });
      S.line([tipx - sg * 0.5, y + 1.6, 57], [-sg * 3, y + 1.6, 37], WHITE, 3);
    }
    S.ball([0, 3.4, 37], 1.6, spring);
    // 持ち手の革巻き
    for (const sg of [-1, 1]) {
      S.chain([P(sg * (hx + 5), 19), P(sg * (hx + 4.2), 12)], 3.2, 3.2, grip, (x, y, z) => ((Math.floor(z * 0.8 + x * 0.4) % 3 + 3) % 3 ? grip : gripD), 1);
    }
    if (phase >= 12 && phase < 16) {
      S.spark([0, 2, 66], phase === 13 || phase === 14 ? 3 : 2, WHITE, hex("#cdd6ea"));
      for (const x of [-6, 6]) { S.dot([x, 0, 64], hex("#98a2bc"), 1, 2, 20); S.dot([x * 1.2, 0, 60], hex("#98a2bc"), 2, 1, 20); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sheep_shears_iso;
},
function(){
const knitting_needles_iso = (() => {
  // 編み針と編みかけ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 40.8, OY = 59.5, K = 0.764;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#dc3440", 0.48), redD = ramp("#a81c30", 0.5), redL = ramp("#ff6a62", 0.4);
  const wood = ramp("#d8a052"), woodD = ramp("#b47a3a");
  function build(t, S) {
    const ph = t * TAU / N;
    const rows = 4 + Math.floor(t / 12), click = [0, 1, 2, 1][Math.floor(t / 3) % 4];
    const top = 38, bot = top - rows * 4.6;
    // 編み地（厚みのある布）
    S.fpr(-2, 2, [[-20, top], [10, top], [10, bot], [5, bot - 1.6], [0, bot], [-5, bot - 1.6], [-10, bot], [-15, bot - 1.6], [-20, bot]], red, (x, y, z, nx, ny) => {
      if (ny < 0.9) return redD;
      const u = ((x + 20) % 5 + 5) % 5, v = ((top - z + (u < 2.5 ? u : 5 - u) * 1.2) % 4.6 + 4.6) % 4.6;
      if (u < 0.9) return redD;
      return v < 1.1 ? redD : v < 2.7 ? redL : red;
    });
    // 針にかかった目
    for (let x = -18; x <= 8; x += 4.4) S.ell(x, 0, top + 0.8, 2, 2.8, 2.6, redL);
    // 木の針（交差する）
    const needle = (a, b) => {
      S.chain([a, b], 1.7, 1.2, wood, (x, y, z) => ((Math.floor(x * 0.25) % 4) ? wood : woodD), 0.8);
      S.ball(a, 3.2, woodD);
    };
    needle([24 - click, 1, 49], [-24 - click, 1, 37]);
    needle([-27 + click, -1, 52], [15 + click, -1, 36]);
    // 毛糸玉
    const C = [19, 10, 11];
    S.ball(C, 11.5, red, (x, y, z) => {
      const dx = x - C[0], dy = y - C[1], dz = z - C[2];
      const a = dx * 0.7 + dz * 0.7 + Math.sin(dy * 0.2) * 2, b = dy * 0.8 - dz * 0.6 + dx * 0.2;
      const band = dz + dx * 0.25 > 1.5 ? a : b;
      const k = ((band % 4) + 4) % 4;
      return k < 0.9 ? redD : k < 1.9 ? redL : red;
    });
    // 毛糸玉へ伸びる糸
    const sw = Math.sin(ph * 2) * 2;
    S.chain([[9, 0, 40], [17 + sw, 1, 38], [23 + sw * 0.5, 3, 31], [22, 7, 21]], 1.1, 1.1, red, null, 0.8);
    S.chain([[25, 17, 4], [16, 22, 1.5], [6, 19 + Math.sin(ph) * 2, 1.5], [-2, 21, 2 + Math.sin(ph) * 1.5]], 1.1, 1.1, red, null, 0.8);
    if (t % 12 < 5) S.spark([9, 2, 46], t % 12 < 2 ? 2 : 1, WHITE, hex("#fbe2a4"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return knitting_needles_iso;
},
function(){
const lacquer_artisan_iso = (() => {
  // 漆塗りの職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 42.5, OY = 52.8, K = 0.85;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const indigo = ramp("#32489a", 0.5), indigoD = ramp("#24326e", 0.5), skin = ramp("#f0b488", 0.42), hair = ramp("#4c302c");
  const band = ramp("#e8e4f0", 0.36), lac = ramp("#d8262a", 0.52), lacD = ramp("#8e1018"), lacL = ramp("#ff6e52"), bamboo = ramp("#c89248"), bristle = ramp("#5a3a34");
  const mat = ramp("#c8a060"), matD = ramp("#a07c44"), ink = hex("#251728"), blush = hex("#e88878");
  function build(t, S) {
    const ph = t * TAU / N, nod = Math.sin(ph) * 0.8;
    // 作業台の敷物
    S.box(0, 3, 1, 21, 19, 1.2, mat, (x, y, z, nx, ny, nz) => ((Math.floor(x) % 4 === 0 && nz > 0.9) ? matD : mat));
    // あぐら
    for (const sg of [-1, 1]) {
      S.chain([[sg * 5, -2, 6], [sg * 15, 8, 6], [sg * 3, 13, 5]], 4.8, 3.6, sg < 0 ? indigo : indigoD, null, 1.4);
      S.ell(-sg * 1.5, 13.5, 4.4 + (sg > 0 ? 0.6 : 0), 3.4, 2.6, 2, skin);
    }
    // 胴
    S.cyl(0, -4, 5, 24, 10.5, 8, indigo, (x, y, z, nx, ny, nz) => {
      if (y > 0 && z > 14) {
        const w = (z - 14) * 0.45;
        if (Math.abs(x) < w - 1) return skin;
        if (Math.abs(x) < w + 1) return band;
      }
      return z > 8 && z < 10.4 ? indigoD : indigo;
    });
    S.ell(0, -4, 23, 10, 8, 5, indigo);
    // 頭
    S.ball([0, -1, 35 + nod], 10.5, skin, (x, y, z) => {
      const lz = z - 35 - nod;
      if (lz > 6.6 || y < -3 || (lz > 3.6 && Math.abs(x) > 7)) return hair;
      return skin;
    });
    for (const sg of [-1, 1]) S.ell(sg * 10.4, -1, 34 + nod, 1.8, 2, 2.8, skin);
    S.cyl(0, -1, 39 + nod, 42 + nod, 10, 9, band);
    S.chain([[-8, -8, 40 + nod], [-13, -10, 37 + nod]], 2.2, 0.8, band);
    // 伏し目の顔
    for (const sg of [-1, 1]) {
      const x = sg * 3.8;
      S.line([x - 1.8, 9.2, 34 + nod], [x + 1.8, 9.2, 34 + nod], ink, 5);
      S.line([x - 1.6, 9.2, 37 + nod], [x + 1.6, 9.2, 37.4 + nod], hex("#4c302c"), 5);
      S.dot([sg * 6, 8, 31.5 + nod], blush, 2, 1, 5);
    }
    S.dot([0, 10, 29.6 + nod], hex("#8e1018"), 2, 1, 5);
    // 椀（回しながら塗る）
    const bx = -4, by = 13, bz = 14;
    S.cyl(bx, by, bz - 7, bz - 5.4, 4.4, 4.4, lacD);
    S.cyl(bx, by, bz - 6, bz + 3, 4.6, 10, lac, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x - bx, y - by);
      if (nz > 0.9) return d > 8.4 ? lac : d > 5 ? lacD : lac;
      const a = Math.atan2(y - by, x - bx) - ph * 2;
      return Math.cos(a * 3) > 0.92 ? lacL : lac;
    });
    for (let k = 0; k < 8; k++) {
      const a = ph - k * 0.17;
      S.dot([bx + Math.cos(a) * 9.6, by + Math.sin(a) * 9.6, bz + 3.2], k < 3 ? WHITE : hex("#ff9a80"), k < 2 ? 2 : 1, 1, 6);
    }
    S.spark([bx + Math.cos(ph) * 9.6, by + Math.sin(ph) * 9.6, bz + 4], 2, WHITE, hex("#ff9a80"));
    // 左腕（椀を支える）
    S.chain([[-9, -3, 23], [-16, 2, 16], [-13, 10, 11]], 3.8, 3, indigo, null, 1.2);
    S.ball([-12.5, 11.5, 11], 3, skin);
    // 右腕と刷毛
    const s = Math.sin(ph * 3) * 3.5, c = Math.cos(ph * 3);
    const hand = [8 + s, 12 - s * 0.4, 25 + c * 0.6];
    S.chain([[9, -3, 23], [16, 2, 19], hand], 3.8, 2.6, indigoD, null, 1.2);
    S.ball(hand, 3, skin);
    S.chain([[hand[0] + 5, hand[1] - 1, hand[2] + 7], [hand[0] - 2, hand[1], hand[2] - 1]], 1.2, 1.2, bamboo);
    S.chain([[hand[0] - 2.4, hand[1], hand[2] - 1.6], [hand[0] - 7, hand[1] + 0.6, bz + 5]], 2.4, 1.8, bristle, (x, y, z) => (z < bz + 6.6 ? lac : bristle), 0.8);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lacquer_artisan_iso;
},
function(){
const fire_breather_iso = (() => {
  // 火吹き芸人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 30.1, OY = 61.2, K = 0.731;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const purple = ramp("#7a48c8", 0.5), stripe = ramp("#e8d8ff", 0.4), yellow = ramp("#ffb627", 0.4), skin = ramp("#e8a478", 0.42);
  const hair = ramp("#6a3420"), pants = ramp("#635a80"), shoe = ramp("#5a2c20"), belt = ramp("#d0303a"), stick = ramp("#b9783a"), iron = ramp("#635a80");
  const fR = flat("#c0241c"), fO = flat("#f86a14"), fY = flat("#ffb627"), fZ = flat("#ffe862"), fW = flat("#fffbe0");
  function build(t, S) {
    const ph = t * TAU / N;
    const u = (t + 14) % N;
    const blow = u < 34 ? Math.min(1, (u + 6) / 16) : Math.max(0.25, 1 - (u - 34) / 9);
    // 炎の玉（手前へ少しずらして芯を見せる）
    const flame = (p, r) => {
      const layer = (k, m) => { const o = r * (1 - k) * 0.72; S.ball([p[0] + o, p[1] + o, p[2] + o], r * k, m); };
      layer(1, fR); layer(0.8, fO); layer(0.58, fY); layer(0.34, fZ);
    };
    // 脚
    for (const sg of [-1, 1]) {
      S.chain([[0, sg * 4, 18], [sg < 0 ? -3 : 1, sg * 8, 4]], 4, 3.2, pants, null, 1.2);
      S.ell(sg < 0 ? -1.4 : 2.6, sg * 8.4, 2.4, 4.6, 3, 2.4, shoe);
    }
    // 縞の衣装
    S.cyl(0, 0, 16, 33, 8.4, 7, purple, (x, y, z) => ((Math.floor((Math.atan2(y, x) + 7) * 3.2) % 2) ? stripe : purple));
    S.ell(0, 0, 32, 7.4, 8, 4.6, yellow);
    S.cyl(0, 0, 16, 19.6, 8.8, 8.6, belt, (x, y, z) => (x > 6 && Math.abs(y) < 2.6 ? fZ : belt));
    // 頭（上を向く）
    const H = [1, 0, 42];
    S.ball(H, 8.4, skin, (x, y, z) => {
      const lx = x - H[0], lz = z - H[2];
      return lz > -lx * 0.55 + 3.6 || (lx < -3 && lz > -5) ? hair : skin;
    });
    S.ell(-6, 0, 40, 4.6, 6, 6.4, hair);
    S.ell(0, 8.2, 41, 2, 1.6, 2.4, skin);
    S.line([5, 6.6, 45], [8.2, 3.6, 46], hex("#251728"), 4);
    S.dot([6, 7, 41.4], hex("#e86a5a"), 2, 1, 4);
    S.ell(8.6, -1.4, 43.4, 2.4, 2.4, 2.6, skin);
    S.dot([11, -1.6, 44], hex("#251728"), 2, 2, 4);
    // 松明の腕
    S.chain([[-1, 7, 31], [-4, 15, 28], [-6, 18, 35]], 3, 2.4, purple, null, 1.1);
    S.chain([[-6, 18, 31], [-7, 19, 49]], 1.3, 1.3, stick);
    S.cyl(-7, 19, 47, 51, 2.4, 3.2, iron);
    S.ball([-6, 18.4, 36], 2.8, skin);
    const fl = Math.sin(t * TAU / 8);
    flame([-7, 19, 54], 4.6 + fl * 0.4);
    flame([-7 + fl * 0.8, 19 - fl * 0.8, 58.6], 2.8);
    S.ball([-7 + fl * 1.6, 19 - fl * 1.6, 62], 1.3, fO);
    // 手前の腕
    S.chain([[2, -7, 31], [9, -10, 25], [13, -9, 31]], 3, 2.4, purple, null, 1.1);
    S.ball([13.4, -9, 32], 2.6, skin);
    // 吹き出す炎
    for (let k = 0; k < 8; k++) {
      const w = k / 7 * blow, wob = Math.sin(ph * 4 - k * 1.4) * k * 0.28;
      const p = [11 + w * 15 + wob * 0.3, -3 - w * 18, 45 + w * 10 + wob];
      flame(p, 1.6 + w * 7 + Math.sin(ph * 6 + k * 2) * 0.5);
      if (k < 3) S.ball([p[0] + 3, p[1] + 3, p[2] + 3], 1.4, fW);
    }
    // 火の粉
    for (let k = 0; k < 14; k++) {
      const p = (t / 24 + k / 14) % 1;
      const s = [25 + (k % 3) * 2 + p * 3, -18 - (k * 5) % 9 - p * 4, 54 - (k * 7) % 17 + p * 8 - p * p * 22];
      const c = hex(p < 0.3 ? "#ffe862" : p < 0.65 ? "#ffb627" : "#f86a14");
      S.dot(s, c, p < 0.5 ? 2 : 1, p < 0.5 ? 2 : 1, 60);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fire_breather_iso;
},
function(){
const dondurma_seller_iso = (() => {
  // 伸びるアイスの露店商　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 33, OY = 60.7, K = 0.782;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const vest = ramp("#e23a34", 0.5), shirt = ramp("#f6ecd8", 0.36), pants = ramp("#46446a"), shoe = ramp("#3a2420");
  const skin = ramp("#e8a478", 0.42), fez = ramp("#c42c2c", 0.5), gold = ramp("#ffd048", 0.4), stache = ramp("#3a241c");
  const steel = ramp("#b4bdd4", 0.48), steelD = ramp("#7c86a2"), ice = ramp("#fbf4e4", 0.26), cone = ramp("#e8b060"), coneD = ramp("#c8843c"), ink = hex("#251728");
  function build(t, S) {
    const ph = t * TAU / N, circle = ph * 2;
    const tip = [13 + Math.cos(circle) * 4, -9 - Math.cos(circle) * 2, 54 + Math.sin(circle) * 5];
    const spin = t >= 24 && t < 40 ? (t - 24) / 16 * TAU : 0;
    const bob = Math.sin(circle) * 0.8;
    // 屋台の樽
    const B = [18, 4];
    S.cyl(B[0], B[1], 0, 17, 9, 10.4, steel, (x, y, z, nx, ny, nz) => (nz > 0.9 ? (Math.hypot(x - B[0], y - B[1]) > 8 ? steel : ice) : (z > 3 && z < 5) || (z > 12 && z < 14) ? gold : steel));
    // 脚と靴
    for (const sg of [-1, 1]) {
      S.cyl(-7 + sg * 5, -2, 2, 17, 3.2, 3.6, pants);
      S.ell(-7 + sg * 5, 0.5, 2, 3.6, 4.6, 2.2, shoe);
    }
    // 体と赤いベスト
    S.cyl(-7, -2, 16, 31, 8, 7, shirt, (x, y, z) => {
      const lx = x + 7;
      if (z < 19) return gold;
      if (y > 0 && Math.abs(lx) < 2.6) return (Math.abs(lx - 1.8) < 0.8 && Math.floor(z) % 4 === 0) ? gold : shirt;
      return vest;
    });
    S.ell(-7, -2, 30, 7.6, 6.4, 4, vest, (x, y, z) => (y > -1 && Math.abs(x + 7) < 2.6 ? shirt : vest));
    // 頭
    S.ball([-7, -1, 39 + bob], 8.4, skin, (x, y, z) => (y < -3 || (z - 39 - bob > 3 && y < 2) ? stache : skin));
    const wink = t >= 30 && t < 40;
    S.dot([-9.6, 7.2, 41.6 + bob], ink, 2, 3, 5);
    if (wink) S.line([-5.4, 7.4, 40.6 + bob], [-2.6, 7, 40.8 + bob], ink, 6);
    else S.dot([-4.4, 7.4, 41.6 + bob], ink, 2, 3, 5);
    for (const sg of [-1, 1]) S.chain([[-7, 8.4, 36.6 + bob], [-7 + sg * 3.6, 7.6, 35.6 + bob], [-7 + sg * 6, 6, 38 + bob]], 1.5, 0.7, stache);
    S.dot([-7.4, 8.8, 34 + bob], hex("#8e1018"), 3, 1, 5);
    // 房つき帽子
    S.cyl(-7, -1.5, 45 + bob, 54 + bob, 6.8, 5.2, fez, (x, y, z) => (z < 46.6 + bob ? gold : fez));
    const sw = Math.sin(circle) * 2;
    S.chain([[-7, -1, 54.4 + bob], [-12, 4, 54 + bob], [-14 - sw * 0.3, 5.5, 48 + bob]], 0.7, 0.7, stache);
    S.ell(-14.4 - sw * 0.4, 5.8, 45.6 + bob, 1.8, 1.8, 3.2, gold);
    // 伸びるアイス
    const mid = [(tip[0] + B[0]) / 2 + 6 - Math.sin(circle) * 4, (tip[1] + B[1]) / 2 + 4, (tip[2] + 18) / 2 - 2];
    S.chain([[B[0], B[1], 17], [B[0] + 2, B[1] - 1, 24], mid, [tip[0] + 1, tip[1] + 1, tip[2] - 5]], 3.6, 2.4, ice, null, 1.2);
    S.ell(B[0], B[1], 17.6, 6, 6, 3, ice);
    // 長い棒
    const hand = [2, 4, 32 + Math.sin(circle)];
    S.chain([[-9, 6, 27], hand, tip], 1.2, 1.2, steelD);
    // コーンとアイス（くるりと回る）
    const M = mul(Rz(-Math.PI / 4), mul(Ry(spin), Rz(Math.PI / 4)));
    S.rot(M, [0, 0, 0], tip);
    S.cyl(0, 0, -6, 2, 0.6, 4.6, cone, (x, y, z) => ((Math.floor(z * 0.8 + Math.atan2(y, x) * 2 + 20) % 3) ? cone : coneD));
    S.ball([0, 0, 5], 5, ice);
    S.ball([1, -0.5, 9.6], 2.8, ice);
    S.off();
    // 腕
    S.chain([[-14, -2, 30], [-17, 4, 23], [-9, 7, 27]], 3, 2.6, shirt, null, 1.1);
    S.chain([[0, -2, 30], [4, 2, 26], hand], 3, 2.6, shirt, null, 1.1);
    S.ball([-9, 7.6, 27.4], 2.8, skin);
    S.ball([hand[0], hand[1] + 1, hand[2]], 2.8, skin);
    if (t >= 40) S.spark([tip[0] + 8, tip[1] - 4, tip[2] + 10], t % 4 < 2 ? 2 : 1, WHITE, hex("#ffd048"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dondurma_seller_iso;
},
function(){
const video_grid_call_iso = (() => {
  // ビデオ会議の分割画面　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // 画面右下が+x（右面・暗）、左下が+y（左面・中間）、上が+z（上面・明）。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const OX = 39.1, OY = 67.1, K = 0.875;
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
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.24), mix(b, L, 0.55)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const apply = (m, p) => [m[0] * p[0] + m[1] * p[1] + m[2] * p[2], m[3] * p[0] + m[4] * p[1] + m[5] * p[2], m[6] * p[0] + m[7] * p[1] + m[8] * p[2]];

  // 光は左上手前から
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = apply(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(w) { return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) { o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c); prims.push(o); }
  function planes(pts, ax) { // 凸多角形を2軸平面に取り、側面の平面を作る（ax: 0=xy 1=xz 2=yz）
    let area = 0;
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area >= 0 ? 1 : -1;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey) || 1; ex /= l; ey /= l;
      const a = ey * sg, b = -ex * sg, d = a * p[0] + b * p[1];
      out.push(...(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]));
    }
    return out;
  }
  function prism(ax, a0, a1, pts, mat, pat) {
    const v = ax === 0 ? p => [p[0], p[1], a0] : ax === 1 ? p => [p[0], a0, p[1]] : p => [a0, p[0], p[1]];
    const w = ax === 0 ? p => [p[0], p[1], a1] : ax === 1 ? p => [p[0], a1, p[1]] : p => [a1, p[0], p[1]];
    const all = pts.map(v).concat(pts.map(w)), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of all) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    const cap = ax === 0 ? [0, 0, 1, a1, 0, 0, -1, -a0] : ax === 1 ? [0, 1, 0, a1, 0, -1, 0, -a0] : [1, 0, 0, a1, -1, 0, 0, -a0];
    add(0, { pl: planes(pts, ax).concat(cap), c: [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], r: Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2, mat, pat });
  }
  const S = {
    // M を pivot 中心に適用し、shift だけずらす
    rot(M, pivot, shift) {
      const p = pivot || [0, 0, 0], v = shift || [0, 0, 0], q = apply(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    move(x, y, z) { curM = [1, 0, 0, 0, 1, 0, 0, 0, 1]; curT = [x, y, z]; },
    off() { curM = null; curT = null; },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); }, // 縦の多角柱（xy）
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // 左面を向く板（xz）
    spr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // 右面を向く板（yz）
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（棒・ひも・手足）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, Math.min(r0, r1) * 0.8), n = Math.max(1, Math.ceil(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a;
        S.ball([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k], r0 + (r1 - r0) * j / n, mat, pat);
      }
    },
    // 表面に描く1pxの線と点（奥にある分は隠れる）
    line(a, b, c, bias) { over.push([0, world(a), world(b), c, bias === undefined ? 1.5 : bias]); },
    path(pts, c, bias) { for (let i = 0; i < pts.length - 1; i++) S.line(pts[i], pts[i + 1], c, bias); },
    dot(p, c, w, h, bias) { over.push([1, world(p), null, c, bias === undefined ? 1.5 : bias, w || 1, h || w || 1]); },
    spark(p, r, c1, c2) { over.push([2, world(p), null, c1 || WHITE, r, c2 || c1 || WHITE]); }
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
      if (D < 0 || Math.abs(A) < 1e-9 || Math.abs(dz) < 1e-9) return false;
      const sq = Math.sqrt(D), s1 = (-B - sq) / A, s2 = (-B + sq) / A, sa = Math.min(s1, s2), sb = Math.max(s1, s2);
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      // 開きの大きい円すい（A<0）は内側と外側の範囲が逆になる
      const cap = A > 0 ? zb >= sa && zb <= sb : zb <= sa || zb >= sb;
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = A > 0 ? sb : sa;
        if (s < za || s > zb) return false;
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

  function set(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function seen(x, y, d) { if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) return false; const i = y * size + x; return !col[i] || d >= dep[i]; }

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(2, Math.floor(bx - rx)), xb = Math.min(size - 3, Math.ceil(bx + rx));
      const ya = Math.max(2, Math.floor(by - ry)), yb = Math.min(size - 3, Math.ceil(by + ry));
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
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 6;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
        }
      }
    }
    for (const o of over) {
      const a = screen(o[1]), d = o[1][0] + o[1][1] + o[1][2];
      if (o[0] === 0) {
        const b = screen(o[2]), e = o[2][0] + o[2][1] + o[2][2];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let i = 0; i <= n; i++) {
          const x = Math.round(a[0] + (b[0] - a[0]) * i / n), y = Math.round(a[1] + (b[1] - a[1]) * i / n);
          if (seen(x, y, d + (e - d) * i / n + o[4])) set(x, y, o[3]);
        }
      } else if (o[0] === 1) {
        for (let j = 0; j < o[6]; j++) for (let i = 0; i < o[5]; i++) if (seen(a[0] + i, a[1] + j, d + o[4])) set(a[0] + i, a[1] + j, o[3]);
      } else {
        const r = o[4];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? o[5] : o[3];
          set(a[0] + k, a[1], c); set(a[0], a[1] + k, c);
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const frameM = ramp("#3c466e", 0.5), bar = ramp("#525e8c", 0.45), base = ramp("#8d97b4"), green = flat("#2ad46a"), greenL = flat("#b4ffc8");
  const skins = ["#f0b488", "#bc7a50", "#ffd2ac", "#e8b070"].map(c => ramp(c, 0.4));
  const hairs = ["#7a3a20", "#2c1c24", "#f4c048", "#3a2a3a"].map(c => ramp(c, 0.42));
  const tops = ["#4aa8d8", "#8ad6b8", "#e86a90", "#c8b4f0"].map(c => ramp(c, 0.42));
  const backs = ["#b4a0e0", "#ffd9a0", "#8ad6b8", "#7cc4ec"].map(c => flat(c));
  const amber = flat("#f4c048"), btn = ramp("#6873a0"), btnR = ramp("#d8343c"), ink = hex("#251728");
  function build(t, S) {
    const speak = Math.floor(t / 12);
    const order = [0, 1, 3, 2];
    const tiles = [[-20, 33], [2, 33], [-20, 15], [2, 15]];
    // 土台
    S.box(0, -1, 1, 14, 5, 1.4, base);
    S.box(0, -2, 6, 4, 2, 4, base);
    S.move(0, 0, 5);
    // 画面
    S.fpr(-3, 1, [[-22, 6], [22, 6], [24, 8], [24, 52], [22, 54], [-22, 54], [-24, 52], [-24, 8]], frameM, (x, y, z, nx, ny) => {
      if (ny < 0.9) return bar;
      if (z > 50) return (Math.abs(z - 52) < 1 && x < -12 && ((Math.floor(x + 30)) % 4) < 2) ? (x < -18 ? btnR : x < -15 ? amber : green) : bar;
      for (let i = 0; i < 4; i++) {
        const [tx, tz] = tiles[i];
        const on = order[speak] === i;
        if (on && x >= tx - 1.8 && x <= tx + 19.8 && z >= tz - 1.8 && z <= tz + 17.8) {
          if (x < tx || x > tx + 18 || z < tz || z > tz + 16) return green;
        }
        if (x >= tx && x <= tx + 18 && z >= tz && z <= tz + 16) return backs[i];
      }
      return frameM;
    });
    tiles.forEach(([tx, tz], i) => {
      const on = order[speak] === i;
      const bob = on && t % 6 < 3 ? 0.9 : 0;
      const cx = tx + 9, hz = tz + 9 - bob;
      // 肩と頭（画面から少し浮き出る胸像）
      S.ell(cx, 1.4, tz + 1.6, 7, 2.2, 4.2, tops[i], (x, y, z) => (z < tz ? null : tops[i]));
      S.ell(cx, 2, hz, 4.8, 3, 5.2, skins[i], (x, y, z) => (z - hz > 2.4 + (i === 0 && x < cx ? -1 : 0) || (i !== 1 && Math.abs(x - cx) > 3.9 && z > hz - 1) ? hairs[i] : skins[i]));
      if (i === 1) S.ball([cx, 1.6, hz + 5.4], 2.4, hairs[i]);
      if (i === 2) for (const sg of [-1, 1]) S.ell(cx + sg * 4.6, 1.4, hz - 2, 1.8, 1.8, 4, hairs[i]);
      const blink = (t + i * 13) % 48 < 2;
      for (const s of [-1.9, 1.9]) S.dot([cx + s, 5.4, hz + 0.6], ink, 1, blink ? 1 : 2, 8);
      if (on && t % 6 < 3) S.dot([cx - 0.6, 5.4, hz - 2.4], hex("#8e1018"), 2, 2, 8);
      else S.line([cx - 1, 5.4, hz - 2.8], [cx + 1, 5.4, hz - 2.8], hex("#8e1018"), 8);
      if (i === 3) for (const s of [-1.9, 1.9]) S.path([[cx + s - 1.6, 5.4, hz + 1.8], [cx + s + 1.6, 5.4, hz + 1.8]], hex("#6873a0"), 8);
      if (on) {
        for (let b = 0; b < 3; b++) {
          const h = 1 + Math.floor((Math.sin(t * 1.7 + b * 2.3) + 1) * 1.8);
          for (let k = 0; k <= h; k++) S.dot([tx + 1.4 + b * 2, 1.4, tz + 1.4 + k], greenL[2], 1, 1, 12);
        }
      }
    });
    // 通話ボタン
    for (const [x, m] of [[-11, btn], [0, btn], [12, btnR]]) S.ell(x, 1.6, 10, 3.2, 2, 3.2, m);
    S.dot([-11.8, 4, 12.6], WHITE, 2, 3, 8); S.line([-13, 4, 9.6], [-9, 4, 9.6], WHITE, 8); S.line([-11, 4, 9], [-11, 4, 8], WHITE, 8);
    S.dot([-2, 4, 11.4], WHITE, 4, 3, 8); S.dot([2.4, 4, 11], WHITE, 1, 2, 8);
    S.line([9.8, 4, 10.8], [14.2, 4, 10.8], WHITE, 8); S.dot([9.6, 4, 10], WHITE, 1, 2, 8); S.dot([14, 4, 10], WHITE, 1, 2, 8);
    S.off();
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return video_grid_call_iso;
}
]);
