window.pixelBatch("4381-iso",[
function(){
const bagatelle_board_iso = (() => {
  // コリントゲーム　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49, K = 1;
  const wood = ramp("#b6743a", 0.55), woodD = ramp("#7a4422", 0.55), woodL = ramp("#e0a860", 0.5), field = ramp("#f0d098", 0.4), fieldD = ramp("#dcb478", 0.4);
  const silver = ramp("#c4d0ea", 0.55), red = ramp("#dc3a38", 0.5), blue = ramp("#2f73cc", 0.5), green = ramp("#46a84c", 0.5), gold = ramp("#ffc92c", 0.5), hole = flat("#2a1420");
  const TILT = -0.3;
  const P = (x, y) => [(x - 36) * 0.45, (y - 36) * 0.68];
  const HOLES = [[13, 51, red], [25, 51, blue], [37, 51, green], [47, 39, red], [33, 31, gold]];
  const PINS = [[24, 20], [33, 17], [42, 20], [20, 31], [26, 25], [41, 26], [45, 31], [18, 40], [26, 40], [34, 41], [41, 44]];
  function still(S) {
    S.xf(Rx(TILT), [0, 0, 12]);
    S.box(0, 0, 10, 14, 20, 2.4, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 11 ? woodL : wood;
      for (const [hx, hy, m] of HOLES) {
        const q = P(hx, hy), d = Math.hypot(x - q[0], y - q[1]);
        // 下段4穴は重ならない大きさにする
        if (d < 1.8) return hole;
        if (d < 2.7) return m;
      }
      if (Math.abs(y - P(36, 19)[1]) < 1.4 && Math.abs(x) < 5) return field;
      return Math.floor((x + 30 + Math.floor(y / 6)) / 3) % 3 === 0 ? fieldD : field;
    });
    // 外枠
    S.box(-13.4, 0, 14, 1.2, 20, 2, woodL);
    S.box(13.4, 0, 13.4, 1.2, 20, 1.4, wood);
    S.box(0, -19.4, 14, 14.6, 1.2, 2, woodL);
    S.box(0, 19.4, 13.4, 14.6, 1.2, 1.4, woodD);
    S.rod([5.5, -8, 13], [8, 17, 13], 0.8, 0.8, woodD);
    for (const [x, y] of PINS) { const q = P(x, y); S.cyl(q[0], q[1], 12, 14.4, 0.8, 0.8, silver); }
    S.xf(null);
    for (const s of [-1, 1]) {
      S.box(s * 11, -16, 6.5, 2, 2, 6.5, woodD);
      S.box(s * 11, 16, 2, 2, 2, 2, woodD);
    }
  }
  function build(f, t, S) {
    S.xf(Rx(TILT), [0, 0, 12]);
    const path = [[0, 56, 50], [8, 56, 50], [14, 51, 22], [18, 42, 14], [22, 31, 13], [26, 23, 18], [29, 29, 23], [32, 23, 30], [35, 31, 37], [38, 27, 43], [41, 32, 44], [44, 25, 51], [47, 25, 51]];
    let bx = 56, by = 50;
    for (let i = 0; i < path.length - 1; i++) {
      const a = path[i], b = path[i + 1];
      if (f >= a[0] && f <= b[0]) {
        const u = (f - a[0]) / (b[0] - a[0]);
        bx = a[1] + (b[1] - a[1]) * u;
        by = a[2] + (b[2] - a[2]) * u;
      }
    }
    const pull = f >= 40 ? 5 * ease((f - 40) / 6) : f < 6 ? 5 : 0;
    if (f >= 46) by = 50 + pull;
    if (f < 6) by = 55;
    if (f >= 6 && f < 8) by = 50;
    if (f >= 46 || f < 8) bx = 52;
    // ばね式の打ち出し棒
    const top = P(53, 54 + pull)[1] + 1.5;
    for (let y = top + 1; y < 19; y += 2.4) S.disc("y", 8.5, y, 14, 2, 0.9, silver);
    S.rod([8.5, top, 14], [8.5, 23 + pull * 0.7, 14], 0.9, 0.9, silver);
    S.box(8.5, top, 14, 2.4, 0.8, 1.8, silver);
    S.ell(8.5, 23 + pull * 0.7, 14, 2.6, 2.6, 2.6, red);
    const q = P(bx, by);
    S.ell(q[0], q[1], 14.6, 2.4, 2.4, 2.4, silver);
    S.dot(q[0] - 1, q[1], 16.4, C("#ffffff"), 4);
    const h = S.at(P(25, 51)[0], P(25, 51)[1], 14);
    const s1 = S.at(P(26, 20)[0], P(26, 20)[1], 16), s2 = S.at(P(32, 38)[0], P(32, 38)[1], 16);
    if (f >= 44) S.star(h[0], h[1], 1);
    if (f > 25 && f < 29) S.star(s1[0], s1[1], 2);
    if (f > 34 && f < 38) S.star(s2[0], s2[1], 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return bagatelle_board_iso;
},
function(){
const cherry_blossom_river_iso = (() => {
  // 桜並木の川辺　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 48, K = 1;
  const grass = ramp("#62bd50", 0.5), path = ramp("#d8b078", 0.45), soil = ramp("#8a5c3c", 0.55), water = ramp("#3f94dc", 0.45), waterD = ramp("#2a68bc", 0.45);
  const pinkA = ramp("#f08cae", 0.4, "#8c2f5c"), pinkB = ramp("#ffaec6", 0.4, "#8c2f5c"), trunk = ramp("#754024", 0.55), red = ramp("#dc3a38", 0.5);
  const HX = 17, HY = 17;
  const bank = x => 5.5 + (x + 17) * 0.06 + Math.sin(x * 0.3) * 0.8;
  function still(S) {
    S.land(HX, HY, -7, 4, (x, y) => (Math.abs(y) < bank(x) ? 0 : Math.abs(y) < bank(x) + 2 ? 2.4 : 3.5),
      (x, y, z, side) => {
        const d = Math.abs(y) - bank(x);
        if (side) return d < 0 && z <= 0.4 && z > -3.5 ? waterD : z > 2 && d > 0 ? grass : soil;
        if (d < 0) return d > -1.4 ? waterD : water;
        return d < 2 ? path : hash(Math.floor(x / 2), Math.floor(y / 2)) < 0.2 ? pinkB : grass;
      });
    // 赤い橋（奥）
    for (let y = -11; y <= 11; y++) {
      const z = 3 + 6 * Math.cos(y / 12 * Math.PI / 2);
      S.box(-7, y, z, 3, 0.7, 0.9, ramp("#c8884c", 0.5), (x) => (Math.abs(x + 7) > 2 ? red : null));
      for (const s of [-1, 1]) {
        S.box(-7 + s * 2.8, y, z + 3.6, 0.5, 0.7, 0.5, red);
        if (((y + 11) % 5) === 0) S.box(-7 + s * 2.8, y, z + 2, 0.6, 0.6, 2, red);
      }
    }
    for (const y of [-4, 4]) S.box(-7, y, 3.5, 1.2, 0.9, 4.5, red);
    const tree = (x, y, h, r, s) => {
      S.rod([x, y, 3], [x, y - Math.sign(y) * 1.5, h], 1.6, 1, trunk);
      const blobs = [[0, 0, 2, 1], [-r * 0.7, 0, -1, 0.75], [r * 0.6, -1, 0, 0.75], [0, -Math.sign(y) * r * 0.8, -1.5, 0.7], [1, Math.sign(y) * r * 0.5, 0.5, 0.65]];
      blobs.forEach(([dx, dy, dz, k], i) => {
        const bx = x + dx, by = y + dy, bz = h + dz;
        S.ell(bx, by, bz, r * k, r * k, r * k * 0.8, i % 2 ? pinkB : pinkA, (lx, ly, lz) => {
          const v = hash(Math.floor(lx * 0.8) + s, Math.floor(ly * 0.8 + lz * 1.3));
          return v < 0.12 ? flat("#ffffff") : v < 0.3 ? (i % 2 ? pinkA : pinkB) : null || (i % 2 ? pinkB : pinkA);
        });
      });
    };
    tree(-14, -13, 21, 6, 1);
    tree(0, -13.5, 18, 6, 2);
    tree(12, -13.5, 13, 4.5, 3);
    tree(-14, 13, 11, 4.5, 4);
    tree(13, 13, 9, 4, 5);
  }
  function build(f, t, S) {
    for (let i = 0; i < 9; i++) {
      const p = wrap(hash(i, 2) + t), y = (hash(i, 3) - 0.5) * 8, x = -6 + i * 2.6 + Math.sin(TAU * t + i) * 1.5;
      if (Math.abs(x) < 16) S.line([x, y, 0.3], [x + 2.5, y, 0.3], C("#a8dcff"), 0.5);
      const fx = -15 + p * 30, fy = (hash(i, 9) - 0.5) * 9 + Math.sin(TAU * t + i) * 1.2;
      S.dot(fx, fy, 0.4, C("#ffaec0"), 0.5);
      S.dot(fx + 1, fy, 0.4, C("#ffdbe2"), 0.5);
    }
    // 舞う花びら
    for (let i = 0; i < 18; i++) {
      const p = wrap(hash(i, 5) + t);
      const x = -12 + hash(i, 6) * 26 + 2 * Math.sin(TAU * (t + hash(i))), y = -12 + hash(i, 7) * 22 + p * 5;
      const z = 27 - p * 26;
      S.dot(x, y, z, C("#ffaec0"), 3);
      S.dot(x + 1, y, z, C("#ffdbe2"), 3);
      if ((f + i) % 8 < 4) S.dot(x + 0.5, y + 0.5, z - 0.5, C("#c4507c"), 3);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return cherry_blossom_river_iso;
},
function(){
const milkyway_mountain_hut_iso = (() => {
  // 天の川と山小屋　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 52, K = 0.93;
  const skyT = ramp("#1a2050", 0.25), H = 17;
  const sk = h => { const r = flat(h, "#0e1030"); r.tag = 1; return r; };
  const S0 = sk("#141a44"), S1 = sk("#1e2860"), S2 = sk("#2a3874"), M0 = sk("#4c4a94"), M1 = sk("#6a68b8"), M2 = sk("#a7a4e4"), M3 = sk("#f4ecff");
  const mount = ramp("#242450", 0.45), mountN = ramp("#1c1c3c", 0.4), ground = ramp("#1f3540", 0.45), soil = ramp("#3a2c40", 0.45), path = ramp("#8a6a50", 0.4);
  const wood = ramp("#a26030", 0.55), woodD = ramp("#754024", 0.55), roof = ramp("#8c1f34", 0.55), stone = ramp("#7b859c", 0.55), pine = ramp("#1d4a44", 0.5);
  const lit = flat("#ffd447"), litD = flat("#eaaa22"), frame = flat("#4a2418"), smoke = ramp("#8a90a8", 0.4, "#333749");
  function sky(x, y, z) {
    const sx = x - y, sy = (x + y) * 0.5 - z;
    const d = (sy + 30 + sx * 0.46) * 0.9 + 2 * Math.sin(sx * 0.25) + (hash(Math.floor(sx), Math.floor(sy)) - 0.5) * 3;
    const a = Math.abs(d), n = hash(Math.floor(sy), Math.floor(sx));
    if (a < 4 && n < 0.07) return M3;
    if (a < 2.6) return n < 0.45 ? M2 : M1;
    if (a < 5.2) return n < 0.55 ? M0 : S2;
    return z > 26 ? S0 : z > 15 ? S1 : S2;
  }
  function still(S) {
    S.box(0, 0, -3, H, H, 3, ground, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(x - 3 - y * 0.2) < 2 && y > 3 ? path : ground) : z > -1.6 ? ground : soil));
    S.box(-H - 0.5, 0, 17, 0.5, H, 17, S1, sky);
    S.box(0, -H - 0.5, 17, H, 0.5, 17, S1, sky);
    // 稜線（左の壁沿いと右の壁沿い）
    S.xpr(-H, -H + 2, [[-17, 0], [17, 0], [17, 7], [8, 17], [2, 10], [-7, 21], [-13, 13], [-17, 16]], mount);
    S.ypr(-H, -H + 2, [[-17, 0], [-17, 16], [-9, 8], [1, 0]], mount);
    S.ypr(-H, -H + 2, [[-9, 0], [3, 14], [8, 9], [11, 0]], mount);
    S.ypr(-H, -H + 2, [[2, 0], [12, 16], [17, 10], [17, 0]], mount);
    const tree = (x, y, h) => {
      S.cyl(x, y, 0, 2, 0.8, 0.8, woodD);
      S.cyl(x, y, 1.5, h * 0.65, h * 0.3, 0.6, pine);
      S.cyl(x, y, h * 0.4, h, h * 0.22, 0.2, pine);
    };
    tree(-11, -10, 13); tree(-12, -2, 10); tree(9, -11, 12); tree(13, -6, 8); tree(-10, 11, 11); tree(13, 12, 7);
    // 山小屋
    S.box(-1, -1, 5, 7, 6, 5, wood, (x, y, z, nx, ny, nz) => (z % 3 < 0.8 ? woodD : wood));
    S.xpr(-8, 6, [[-7, 10], [5, 10], [-1, 17]], woodD);
    S.xpr(-9, 7.5, [[-9, 9], [-1, 17.2], [-1, 19.4], [-9.5, 10.5]], roof);
    S.xpr(-9, 7.5, [[-1, 17.2], [7, 9], [7.5, 10.5], [-1, 19.4]], roof);
    S.box(-4, -4, 17, 1.4, 1.4, 4, stone);
    const pane = (u, v) => (Math.abs(u) < 0.6 || Math.abs(v) < 0.6 ? frame : u < 0 && v > 0 ? flat("#fff3a8") : lit);
    S.box(-4, 5.2, 5.5, 2.4, 0.4, 2.4, frame, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(x + 4) < 1.8 && Math.abs(z - 5.5) < 1.8 ? pane(x + 4, z - 5.5) : frame));
    S.box(2.5, 5.2, 3.8, 2, 0.4, 3.8, frame, (x, y, z, nx, ny) => (ny > 0.5 && z > 4 && z < 6.8 && Math.abs(x - 2.5) < 1.2 ? lit : ny > 0.5 ? woodD : frame));
    S.box(6.2, -1, 6, 0.4, 2.4, 2.4, frame, (x, y, z, nx) => (nx > 0.5 && Math.abs(y + 1) < 1.8 && Math.abs(z - 6) < 1.8 ? (Math.abs(y + 1) < 0.6 || Math.abs(z - 6) < 0.6 ? frame : litD) : frame));
  }
  function build(f, t, S) {
    // 星のまたたき
    for (let i = 0; i < 44; i++) {
      const x = 9 + Math.floor(hash(i, 1) * 62), y = 6 + Math.floor(hash(i, 2) * 38);
      const tw = wrap(t * 2 + hash(i, 3));
      if (i < 9) {
        S.scr(x, y, C("#ffffff"), 0, 1);
        if (tw < 0.5) for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) S.scr(x + a, y + b, C(tw < 0.25 ? "#dfe8ff" : "#8ea4e0"), 0, 1);
      } else S.scr(x, y, C(tw < 0.7 ? (i % 3 ? "#dfe8ff" : "#ffe9b0") : "#6070b4"), 0, 1);
    }
    // 流れ星
    if (f >= 14 && f < 28) {
      const p = (f - 14) / 13, x = 16 + p * 40, y = 12 + p * 17, L = 13 * Math.sin(Math.PI * clamp(p * 0.9 + 0.05, 0, 1));
      for (let k = 0; k <= L; k++) S.scr(Math.round(x - k), Math.round(y - k * 0.42), C(k < L / 2 ? "#ffffff" : "#8ea4e0"), 0, 1);
      S.star(Math.round(x), Math.round(y), 1);
    }
    if (f % 10 < 2) S.dot(-4, 6.5, 6, C("#eaaa22"), 2);
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      S.ell(-4 + p * 3, -4 - p * 3, 22 + p * 9, 1.2 + p * 1.2, 1.2 + p * 1.2, 1 + p, smoke);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return milkyway_mountain_hut_iso;
},
function(){
const autumn_railway_gorge_iso = (() => {
  // 紅葉渓谷の鉄橋　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 46, K = 1;
  const rock = ramp("#b96a3a", 0.55), rockD = ramp("#8a4a34", 0.55), soil = ramp("#754024", 0.55), water = ramp("#2f73cc", 0.45), waterL = ramp("#51a5ea", 0.45);
  const leaves = [ramp("#cc2a34", 0.5), ramp("#ea701c", 0.5), ramp("#ff9a30", 0.45), ramp("#ee4b41", 0.5), ramp("#eaaa22", 0.5), ramp("#b0202c", 0.5)];
  const bridge = ramp("#d8302c", 0.55), teal = ramp("#1f918c", 0.5), green = ramp("#3a9448", 0.5), cream = ramp("#f4e4bc", 0.45), glass = flat("#23489a"), dark = flat("#251728");
  const HX = 17, HY = 17, R2 = Math.SQRT1_2;
  const river = y => 4 + y * 0.05 + Math.sin(y * 0.22) * 1.2;
  const dist = (x, y) => Math.abs(x - Math.sin(y * 0.2) * 2) - river(y);
  function height(x, y) {
    const d = dist(x, y);
    if (d < 0) return 0;
    const top = x < 0 ? 15 : 8;
    return Math.min(1.5 + d * 1.1 + Math.sin(x * 0.7) * Math.cos(y * 0.6) * 1.2, top);
  }
  function still(S) {
    S.land(HX, HY, -7, 17, height, (x, y, z, side) => {
      const d = dist(x, y);
      if (d < 0) return side ? (z > -3 ? water : soil) : d > -1.5 ? waterL : water;
      if (side) return z < 0 ? soil : Math.sin(z * 1.1 + (x + y) * 0.15) > 0.5 ? rockD : rock;
      return leaves[Math.floor(hash(Math.floor(x / 2.5), Math.floor(y / 2.5)) * 6)];
    });
    for (let i = 0; i < 130; i++) {
      const x = -15 + hash(i, 1) * 30, y = -15 + hash(i, 2) * 30;
      if (dist(x, y) < 3 || Math.abs(y) < 5) continue;
      const r = x > 0 || y > 0 ? 1.7 : 2.3;
      S.ell(x, y, height(x, y) + 0.8, r, r, r * 1.2, leaves[i % 6]);
    }
    // 赤い鉄橋
    S.box(0, 0, 16, 18, 3.2, 0.9, bridge);
    for (const s of [-1, 1]) {
      S.box(0, s * 2.8, 10, 12, 0.5, 0.6, bridge);
      for (let u = -12; u < 12; u += 6) {
        S.rod([u, s * 2.8, 15.5], [u + 3, s * 2.8, 10], 0.5, 0.5, bridge);
        S.rod([u + 3, s * 2.8, 10], [u + 6, s * 2.8, 15.5], 0.5, 0.5, bridge);
      }
      for (const u of [-7, 7]) S.rod([u * 1.3, s * 3, 1], [u, s * 3, 15], 1.1, 1.1, bridge);
    }
  }
  function build(f, t, S) {
    // 川の流れ
    for (let i = 0; i < 8; i++) {
      const p = wrap(t + i / 8), y = -16 + p * 31, x = Math.sin(y * 0.2) * 2 + (hash(i, 4) - 0.5) * 5;
      S.line([x, y, 0.3], [x, y + 1.8, 0.3], C("#dff2ff"), 0.5);
    }
    // 二両の列車
    const head = -44 + t * 90;
    for (const [off, m] of [[0, teal], [13, green]]) {
      const a = Math.max(-17.5, head + off), b = Math.min(17.5, head + off + 12);
      if (b - a < 1) continue;
      S.box((a + b) / 2, 0, 20.6, (b - a) / 2, 2.8, 3.4, cream, (x, y, z, nx, ny, nz) => {
        if (z < 19.4) return m;
        if (ny > 0.5 && z > 20.4 && z < 22.8 && wrap((x - head - off) / 4) > 0.3) return glass;
        return cream;
      });
      S.box((a + b) / 2, 0, 24.5, (b - a) / 2, 2.4, 0.6, m);
    }
    // 散る紅葉
    for (let i = 0; i < 16; i++) {
      const p = wrap(hash(i, 14) + t);
      const sx = 10 + hash(i, 15) * 58 + 3 * Math.sin(TAU * (p * 2 + hash(i, 0))), sy = 8 + p * 62;
      const x = Math.round(sx), y = Math.round(sy), c = leaves[i % 6][2];
      S.scr(x, y, c); S.scr(x + 1, y, c);
      if ((f + i) % 8 < 4) S.scr(x, y + 1, leaves[i % 6][1]); else S.scr(x + 1, y - 1, leaves[i % 6][3]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return autumn_railway_gorge_iso;
},
function(){
const giant_branch_bridge_iso = (() => {
  // 大樹の枝の橋　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49, K = 0.81;
  const bark = ramp("#9a6030", 0.6), barkD = ramp("#6e3c20", 0.55), barkL = ramp("#c08448", 0.5), cut = ramp("#dfb47c", 0.45);
  const rock = ramp("#8a94ac", 0.6), moss = ramp("#5aac3c", 0.55, "#173f2c"), leafA = ramp("#62bd50", 0.5, "#173f2c"), leafB = ramp("#8cd44c", 0.45, "#173f2c"), leafY = ramp("#ffc92c", 0.5, "#7a4a10");
  const vine = ramp("#3c8a40", 0.5, "#173f2c");
  const grain = (x, y, z) => { const a = Math.atan2(y, x); return Math.sin(a * 9 + Math.sin(z * 0.22) * 2) > 0.7 ? barkD : bark; };
  function leaf(S, x, y, z, a, mat, k) {
    S.xf(Rz(a), [x, y, z]);
    S.ell(x, y, z, 4.2 * (k || 1), 2.4 * (k || 1), 1.1, mat, (lx, ly) => (Math.abs(ly - y) < 0.45 ? leafB : null) || mat);
    S.xf(null);
  }
  function still(S) {
    // 左の古い幹
    S.cyl(-23, 0, -4, 36, 7, 5.5, bark, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x + 23, y) % 2 < 0.8 ? barkL : cut) : grain(x + 23, y, z)));
    for (const [dx, dy] of [[6, 4], [-3, 7], [6, -5], [-6, -2]]) S.rod([-23, 0, 3], [-23 + dx * 1.3, dy * 1.3, -4], 3, 1.2, barkD);
    // 右の切り立つ岩
    S.taper(21, 0, -5, 17, 7.5, 8, 5.5, 6, rock, (x, y, z, nx, ny, nz) => (nz > 0.5 ? moss : null) || (Math.sin(z * 0.9 + x * 0.5 + y * 0.3) > 0.85 ? ramp("#525a70", 0.5) : rock));
    // 太い枝の橋
    const pts = [[-21, 0, 19], [-10, 0, 21], [2, 0, 21.5], [12, 0, 20], [23, 0, 17.5]];
    for (let i = 0; i < pts.length - 1; i++) {
      const r0 = 6 - i * 0.55, r1 = 6 - (i + 1) * 0.55;
      S.rod(pts[i], pts[i + 1], r0, r1, bark, (x, y, z) => grain(x, y, z + i * 11));
      S.ell(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], r1, r1, r1, bark);
    }
    S.disc("x", 26, 0, 17.3, 3.6, 2, barkD, (u, v, c, r) => (c ? (r % 1.6 < 0.6 ? barkL : cut) : barkD));
    S.disc("y", -3, 5.2, 20, 2.3, 1, barkD, (u, v, c, r) => (r < 1.2 ? flat("#3a1c14") : barkL));
    for (const [x, y, z, r] of [[-15, 1, 25, 3.6], [-11, -2, 26, 2.8], [1, 1, 26, 3.4], [5, -1, 25.8, 2.6], [15, 1, 23, 3]]) S.ell(x, y, z, r * 1.3, r, r * 0.55, moss);
    // 上の枝
    S.rod([-23, 0, 30], [-12, -9, 40], 2, 0.8, barkD);
  }
  function build(f, t, S) {
    const sw = Math.sin(TAU * t);
    for (const [x, y, z, a] of [[-12, -9, 40, 0.3], [-9, -12, 38, -0.9], [-15, -8, 42, 1.8], [-10, -7, 43, -0.2], [-28, 3, 39, 2.6], [-25, -5, 40, -2.4], [-19, 5, 37, 0.8], [-27, 6, 33, 1.5], [23, -5, 23, -0.5], [25, 4, 21, 0.7]]) {
      leaf(S, x + sw * 0.6 * (z % 3 - 1), y, z, a + sw * 0.16, (x + z) % 2 ? leafA : leafB);
    }
    // 揺れる蔓
    [[-13, 5, 17, 17, 0], [-6, 5.4, 17, 10, 1.7], [6, 4.8, 17, 19, 3.1], [13, 4, 16, 12, 4.5]].forEach(([x, y, z, L, ph]) => {
      const pt = k => [x + Math.sin(TAU * t + ph) * 3 * (k / L) * (k / L), y + Math.sin(k * 0.55) * 0.7, z - k];
      for (let k = 0; k <= L; k += 1.2) { const p = pt(k); S.ell(p[0], p[1], p[2], 0.9, 0.9, 0.9, vine); }
      for (let k = 6; k <= L; k += 7) { const p = pt(k); leaf(S, p[0] + (k % 2 ? 2 : -2), p[1] + 0.5, p[2], 0.5, leafA, 0.65); }
      const e = pt(L); leaf(S, e[0], e[1], e[2] - 1.5, 1.4, leafB, 0.7);
    });
    // ひらりと落ちる一枚
    if (t < 0.92) leaf(S, 1 + 5 * Math.sin(TAU * t * 2), 12, 30 - t * 38, Math.sin(TAU * t * 2) * 1.2 + 0.4, t > 0.5 ? leafY : leafB);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return giant_branch_bridge_iso;
},
function(){
const tombolo_sandbar_iso = (() => {
  // 潮の引いた砂の道　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 45, K = 1;
  const sea = ramp("#1f9c98", 0.45), seaD = ramp("#15636b", 0.45), shallow = ramp("#58ccb4", 0.4), foam = ramp("#c8f4e4", 0.35);
  const sand = ramp("#f0d498", 0.4), sandD = ramp("#d0a870", 0.45), soil = ramp("#8a5c3c", 0.55);
  const grass = ramp("#4aa446", 0.55), leaf = ramp("#62bd50", 0.5, "#173f2c"), trunk = ramp("#754024", 0.5), rock = ramp("#9aa4ba", 0.55);
  const HX = 22, HY = 13;
  const mid = x => 3.2 * Math.sin((x + 6) * 0.17);
  const half = x => 2.2 + Math.pow((x + 22) / 44, 2) * 1.2 + Math.max(0, x - 8) * 0.22 + Math.max(0, -x - 2) * 0.12;
  const isle = (x, y) => Math.hypot((x + 12) / 1.15, y + 1);
  function still(S) {
    S.land(HX, HY, -8, 9, (x, y) => {
      const r = isle(x, y);
      if (r < 8) return 2 + Math.sqrt(Math.max(0, 1 - (r / 8) ** 2)) * 6;
      return r < 9.5 ? 1.2 : Math.abs(y - mid(x)) < half(x) ? 1 : 0;
    }, (x, y, z, side) => {
      const r = isle(x, y), d = Math.abs(y - mid(x)) - half(x);
      if (side) return z > 0 ? sandD : z > -5 ? (z > -2.5 ? sea : seaD) : soil;
      if (r < 7.4) return grass;
      if (r < 9.5 || d < 0) return d > -1 && r >= 9.5 ? sandD : hash(Math.floor(x), Math.floor(y)) < 0.07 ? sandD : sand;
      if (d < 1.6 || r < 11) return foam;
      if (d < 4 || r < 13) return shallow;
      return hash(Math.floor(x / 5), Math.floor(y / 3)) < 0.18 ? seaD : sea;
    });
    S.ell(-8, 3, 4, 2.4, 2, 2.4, rock);
    S.ell(-6, 4.5, 2.5, 1.4, 1.4, 1.6, rock);
    S.ell(19, mid(19) - 1, 1.2, 1.2, 1.2, 0.9, rock);
  }
  function build(f, t, S) {
    const sw = Math.sin(TAU * t) * 0.9;
    for (const [x, y, h, r] of [[-16, 0, 17, 4.6], [-10, -4, 20, 4.2], [-9, 2, 14, 3.4]]) {
      S.rod([x, y, 6], [x + sw * 0.4, y, h], 1.1, 0.8, trunk);
      S.ell(x + sw, y - sw, h + 1, r, r, r * 0.75, leaf);
      S.ell(x + sw + 2, y - sw + 1.5, h - 1, r * 0.65, r * 0.65, r * 0.5, leaf);
    }
    // 両側から寄せる小波
    for (let k = 0; k < 2; k++) {
      const p = wrap(t * 2 + k / 2), dist = 7.5 * (1 - p) + 0.6;
      for (let x = -1; x < 20; x++) {
        if (Math.sin(x * 0.8 + k * 2) < -0.35) continue;
        for (const s of [-1, 1]) {
          const y = mid(x) + s * (half(x) + dist) + Math.sin(x * 0.9) * 0.6;
          if (Math.abs(y) < HY - 0.5) S.line([x, y, 0.3], [x + 0.9, y, 0.3], C(p > 0.55 ? "#ffffff" : "#a8ead0"), 0.5);
        }
      }
    }
    // 砂の道のきらめき
    for (let i = 0; i < 5; i++) {
      const x = -1 + i * 5, p = wrap(t * 2 + hash(i, 5));
      if (p < 0.35) { const q = S.at(x, mid(x), 2); S.star(q[0], q[1], p < 0.18 ? 2 : 1, C("#ffffff"), C("#fff3a8")); }
    }
    // かもめ
    const gx = 60 + Math.round(3 * Math.sin(TAU * t)), w = f % 12 < 6 ? 2 : 0;
    for (let i = 0; i <= 3; i++) {
      S.scr(gx - i, 16 - Math.round(w * i / 3), C("#525a70"));
      S.scr(gx + i, 16 - Math.round(w * i / 3), C("#525a70"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return tombolo_sandbar_iso;
},
function(){
const caldera_lake_iso = (() => {
  // カルデラ湖　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 46, K = 0.95;
  const green = ramp("#4aa446", 0.55), greenD = ramp("#2e7a3c", 0.55), greenL = ramp("#7cc454", 0.5), cliff = ramp("#a4703c", 0.6), cliffD = ramp("#754024", 0.55), cliffL = ramp("#cc9858", 0.5), soil = ramp("#6a4430", 0.55);
  const lake = ramp("#2866bc", 0.4), lakeD = ramp("#1a3e80", 0.4), lakeL = ramp("#3a84d4", 0.4), steam = ramp("#eeeaf4", 0.2, "#7b859c"), isle = ramp("#dfb47c", 0.45), pine = ramp("#3a9448", 0.55, "#173f2c");
  const HX = 18, HY = 18, RL = 13;
  function height(x, y) {
    const r = Math.hypot(x, y), a = Math.atan2(y, x), front = (x + y) / (r || 1) / 1.414;
    const peak = 9 - front * 5.5 + Math.sin(a * 7) * 1.2 + Math.sin(a * 3 + 1) * 1.1;
    if (r < RL) return 2;
    if (r < RL + 2.5) return 2 + (peak - 2) * (r - RL) / 2.5;
    return Math.max(1.5, peak - (r - RL - 2.5) * (peak - 1.5) / 6);
  }
  function still(S) {
    S.land(HX, HY, -7, 17, height, (x, y, z, side) => {
      const r = Math.hypot(x, y), a = Math.atan2(y, x);
      if (side) return z > 0 ? greenD : soil;
      if (r < RL) return lake;
      if (r < RL + 2.6) { const s = Math.sin(a * 13 + Math.sin(z * 0.6)); return s > 0.8 ? cliffL : s < -0.85 ? cliffD : cliff; }
      const s = Math.sin(a * 11 + r * 0.6);
      return s > 0.6 ? greenL : s < -0.7 ? greenD : green;
    });
    for (let i = 0; i < 26; i++) {
      const a = i / 26 * TAU + 0.1, r = 19 + hash(i, 1) * 2;
      const x = clamp(Math.cos(a) * r, -16, 16), y = clamp(Math.sin(a) * r, -16, 16), z = height(x, y);
      S.cyl(x, y, z - 0.5, z + 3.5 + hash(i, 2) * 1.5, 1.6, 0.3, pine);
    }
  }
  function build(f, t, S) {
    const sx = -30 + t * 60;
    // 雲の影が水面を渡る
    S.cyl(0, 0, 2, 2.15, RL, RL, lake, (x, y) => {
      const shadow = c => Math.min(Math.hypot((x - y - c) / 8, (x + y) / 6), Math.hypot((x - y - c - 7) / 6, (x + y - 4) / 5)) < 1;
      if (shadow(sx) || shadow(sx + 60) || shadow(sx - 60)) return lakeD;
      return Math.hypot(x, y) > RL - 1.5 ? lakeD : Math.hypot(x - 2, y + 6) < 4 ? lakeL : lake;
    });
    S.cyl(2, 3, 2, 3.2, 5, 4.2, isle);
    S.cyl(1.5, 2.5, 3, 10, 3.8, 0.4, green);
    S.cyl(4.5, 4.5, 3, 7, 2, 0.3, pine);
    for (let i = 0; i < 7; i++) {
      const a = hash(i, 1) * TAU, r = 5.5 + hash(i, 2) * 4;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if (wrap(t * 2 + hash(i, 3)) < 0.5) S.line([x, y, 2.3], [x + 1.6, y - 1.6, 2.3], C("#a8dcff"), 0.3);
    }
    // 湯気
    for (let k = 0; k < 4; k++) {
      const p = wrap(t + k / 4), r = 3 * Math.sin(Math.PI * clamp(p * 0.85 + 0.1, 0, 1));
      S.ell(-14 + 2 * Math.sin(p * 4), 1 - p * 3, 12 + p * 17, r, r, r * 0.8, steam);
    }
    // 空の雲
    const d = 2 * Math.sin(TAU * t);
    S.ell(-2 + d, -16 - d, 24, 5, 5, 3, steam);
    S.ell(2 + d, -18 - d, 23, 3.6, 3.6, 2.4, steam);
    S.ell(-4 + d, -12 - d, 23, 3.4, 3.4, 2.2, steam);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return caldera_lake_iso;
},
function(){
const lead_pencil_extender_iso = (() => {
  // 鉛筆の補助軸　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 69, K = 0.95;
  const silver = ramp("#c2ccE4", 0.6), grey = ramp("#8a94b4", 0.55), black = ramp("#46405c", 0.6), grip = ramp("#2a2438", 0.4);
  const yel = ramp("#ffc92c", 0.5), yelD = ramp("#eaa018", 0.5), wood = ramp("#f0cc94", 0.45), lead = ramp("#4c4660", 0.5);
  function build(f, t, S) {
    const roll = t * 2, sway = 1.5 * Math.sin(TAU * t);
    const P = s => [sway * 0.3, -s, 31 + s * 0.5 + sway * s / 32];
    const ang = (x, y) => wrap(Math.atan2(y, x) / TAU + roll);
    S.rod(P(-32), P(-28), 3.4, 4.2, silver);
    S.rod(P(-28), P(8), 5.4, 5.4, silver, (x, y, z) => (z > 31 && z % 2.4 < 1.1 ? grey : silver));
    S.rod(P(-20), P(-2), 6.6, 6.6, black, (x, y, z) => (wrap(ang(x, y) * 6 + z * 0.09) < 0.25 ? grip : black));
    for (const s of [-21, -2]) S.rod(P(s), P(s + 2.4), 7, 7, silver);
    S.rod(P(8), P(21), 4.8, 4.8, yel, (x, y) => { const a = wrap(ang(x, y) * 2); return a < 0.33 ? yel : a < 0.4 || a > 0.93 ? wood : a < 0.66 ? yel : yelD; });
    S.rod(P(21), P(30), 4.8, 1.3, wood, (x, y, z) => (z < 2 && wrap(ang(x, y) * 6) < 0.5 ? yelD : wood));
    S.rod(P(29.5), P(34), 1.6, 0.3, lead);
    // クリップ
    const Q = (s, k) => { const p = P(s); return [p[0] - 3.6 * k, p[1] + 2.4 * k, p[2] + 6 * k]; };
    S.rod(Q(-27, 0.6), Q(-27, 1.35), 1.6, 1.6, silver);
    S.rod(Q(-27, 1.35), Q(-9, 1.35), 1.2, 1.2, silver);
    S.ell(...Q(-9, 1.3), 1.8, 1.8, 1.8, silver);
    const tip = S.at(...P(34)), p = wrap(t * 2);
    if (p < 0.5) S.star(tip[0] - 1, tip[1] + 1, p < 0.12 ? 1 : p < 0.3 ? 4 : 2, WHITE, C("#8aa0d8"));
    if (wrap(t * 2 + 0.5) < 0.3) { const q = S.at(...P(-4)); S.star(q[0] + 9, q[1] + 8, 2, WHITE, C("#8aa0d8")); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return lead_pencil_extender_iso;
},
function(){
const ink_blotter_iso = (() => {
  // インク吸取器　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49, K = 0.95;
  const wood = ramp("#b06a34", 0.55), woodD = ramp("#7a4422", 0.55), woodL = ramp("#dc9c54", 0.5), pink = ramp("#f8ccd4", 0.4), gold = ramp("#eaaa22", 0.5);
  const paper = ramp("#f4f0e8", 0.35), ink = ramp("#2f63cc", 0.4), inkL = ramp("#5c98e8", 0.4);
  const R = 30, ARC = [];
  for (let u = -20; u <= 20; u += 4) ARC.push([u, R - Math.sqrt(R * R - u * u) + 1.5]);
  function build(f, t, S) {
    const ang = 0.17 * Math.sin(TAU * t), cx = R * ang;
    // 下敷きの紙とインクの跡
    S.box(0, 0, 0.5, 25, 11, 0.6, paper, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return paper;
      for (let i = 0; i < 6; i++) {
        const bx = -20 + i * 8, by = 7 + (i % 2) * 1.5, near = Math.abs(cx - bx) < 6;
        const d = Math.hypot((x - bx) / (near ? 1.4 : 3 + (i % 2)), (y - by) / (near ? 1.2 : 2));
        if (d < 1) return d < 0.55 && !near ? ink : inkL;
      }
      return paper;
    });
    S.xf(Ry(ang), [0, 0, R + 1.5], [cx, 0, 0]);
    const body = ARC.concat([[20, 13], [-20, 13]]);
    S.ypr(-8, 8, body, wood, (x, y, z, nx, ny, nz) => {
      const d = Math.hypot(x, z - R - 1.5);
      if (d > R - 2.6 || (nz < -0.3)) {
        const blot = (hash(Math.floor((x + 40) / 3), 3) < 0.4 && d > R - 1.6) || (Math.abs(x + 8) < 3 && d > R - 2) || Math.abs(x - 9) < 1.6;
        return blot ? inkL : pink;
      }
      if (nz > 0.5) return woodL;
      return Math.sin(z * 1.4 + Math.sin(x * 0.17) * 2.5) > 0.8 ? woodD : wood;
    });
    S.box(0, 0, 14.6, 21.5, 9, 1.8, woodL);
    for (const s of [-1, 1]) S.box(s * 15, 0, 16.8, 2, 7, 0.5, gold);
    S.cyl(0, 0, 16, 18, 6.4, 6.4, gold);
    S.cyl(0, 0, 18, 24, 3.6, 2.8, wood);
    S.ell(0, 0, 28, 7.4, 7.4, 6, wood, (x, y, z) => (Math.sin(z * 1.5 + x * 0.3) > 0.85 ? woodD : wood));
    S.dot(-3, 1, 34.5, C("#f4d6a0"), 6); S.dot(-4, 1, 33.8, C("#f4d6a0"), 6); S.dot(-2, 1, 34.5, C("#f4d6a0"), 6);
    S.xf(null);
    // 転がる向きの線
    const c = Math.cos(TAU * t), g = C("#7b859c");
    if (c > 0.55) { S.line([cx - 24, 4, 8], [cx - 23, 4, 13], g, 99); S.line([cx - 25, 5, 3], [cx - 24, 5, 5], g, 99); }
    if (c < -0.55) { S.line([cx + 24, 4, 8], [cx + 23, 4, 13], g, 99); S.line([cx + 25, 5, 3], [cx + 24, 5, 5], g, 99); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ink_blotter_iso;
},
function(){
const rainstick_iso = (() => {
  // レインスティック　12fps・48コマ（2:1アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len), olc = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), tag = new Uint8Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218], OUT = C("#251728"), WHITE = C("#ffffff");
  // 基準色から5段階（暗→明）の色を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk, ol) {
    const b = rgb(h), d = dk || 0.58;
    const r = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
    if (ol) r.ol = C(ol);
    return r;
  }
  function flat(h, ol) { const c = C(h), r = [c, c, c, c, c]; if (ol) r.ol = C(ol); return r; }
  const hash = (i, k) => { const v = Math.sin(i * 127.1 + (k || 0) * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wrap = v => v - Math.floor(v);
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const ease = v => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  const ap = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]];
  // z軸を方向dへ向ける回転
  function toward(d) {
    const l = Math.hypot(d[0], d[1], d[2]), x = d[0] / l, y = d[1] / l, z = d[2] / l;
    if (z < -0.9999) return [1, 0, 0, 0, -1, 0, 0, 0, -1];
    const k = 1 / (1 + z);
    return [1 - x * x * k, -x * y * k, x, -x * y * k, 1 - y * y * k, y, -x, -y, z];
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  const shade = l => l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0;

  let prims = [], ops = [], curM = null, curT = null, idBase = 0;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = idBase + prims.length + 1;
    if (curM) { const b = ap(curM, o.c); o.bc = [b[0] + curT[0], b[1] + curT[1], b[2] + curT[2]]; } else o.bc = o.c;
    prims.push(o);
  }
  function poly2(pts) { // 凸多角形の辺の法線
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const P = area < 0 ? pts.slice().reverse() : pts;
    return P.map((p, i) => {
      const q = P[(i + 1) % P.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      return [ey / l, -ex / l, (ey * p[0] - ex * p[1]) / l];
    });
  }
  function prism(axis, a0, a1, pts, mat, pat) {
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2, pl = [];
    for (const [a, b, d] of poly2(pts)) { const n = [0, 0, 0, d]; n[u] = a; n[v] = b; pl.push(...n); }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0]; hi[axis] = 1; lo[axis] = -1; pl.push(...hi, ...lo);
    const c = [0, 0, 0]; c[axis] = (a0 + a1) / 2;
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    c[u] = (Math.min(...us) + Math.max(...us)) / 2; c[v] = (Math.min(...vs) + Math.max(...vs)) / 2;
    const r = Math.hypot((a1 - a0) / 2, (Math.max(...us) - Math.min(...us)) / 2, (Math.max(...vs) - Math.min(...vs)) / 2);
    add(0, { pl, c, r, mat, pat });
  }
  function screen(x, y, z) {
    if (curM) { const p = ap(curM, [x, y, z]); x = p[0] + curT[0]; y = p[1] + curT[1]; z = p[2] + curT[2]; }
    return [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z)), x + y + z];
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回転してmoveだけ平行移動
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = ap(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(a, b, pts, mat, pat) { prism(0, a, b, pts, mat, pat); }, // ptsは(y,z)
    ypr(a, b, pts, mat, pat) { prism(1, a, b, pts, mat, pat); }, // ptsは(x,z)
    zpr(a, b, pts, mat, pat) { prism(2, a, b, pts, mat, pat); }, // ptsは(x,y)
    taper(cx, cy, z0, z1, hx0, hy0, hx1, hy1, mat, pat) { // 四角すい台
      const h = z1 - z0, pl = [0, 0, 1, z1, 0, 0, -1, -z0];
      const side = (nx, ny, c0, w0, w1) => { const k = (w0 - w1) / h, l = Math.hypot(1, k); pl.push(nx / l, ny / l, k / l, (c0 + w0 + k * z0) / l); };
      side(1, 0, cx, hx0, hx1); side(-1, 0, -cx, hx0, hx1); side(0, 1, cy, hy0, hy1); side(0, -1, -cy, hy0, hy1);
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(hx0, hx1), Math.max(hy0, hy1), h / 2), mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, cut) { // cutより上は平らに切る
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, cut });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱（ローカルzが軸方向）
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]);
      if (L < 0.01) return;
      const oM = curM, oT = curT, R = toward(d);
      if (oM) { const q = ap(oM, a); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = a; }
      S.cyl(0, 0, 0, L, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    disc(axis, x, y, z, r, th, mat, pat) { // X軸・Y軸向きの円板。pat(u右, v上, 表面か, 半径)
      const oM = curM, oT = curT, R = axis === "x" ? Ry(Math.PI / 2) : Rx(-Math.PI / 2);
      if (oM) { const q = ap(oM, [x, y, z]); curM = mul(oM, R); curT = [q[0] + oT[0], q[1] + oT[1], q[2] + oT[2]]; } else { curM = R; curT = [x, y, z]; }
      S.cyl(0, 0, -th / 2, th / 2, r, r, mat, pat && ((lx, ly, lz, nx, ny, nz) => {
        const u = axis === "x" ? -ly : lx, v = axis === "x" ? -lx : -ly;
        return pat(u, v, nz > 0.5 ? 1 : nz < -0.5 ? -1 : 0, Math.hypot(u, v));
      }));
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, p = lerp(pts[i], pts[i + 1] || pts[i], k), r = r0 + (r1 - r0) * j / n;
        S.ell(p[0], p[1], p[2], r, r, r, mat, pat);
      }
    },
    land(hx, hy, z0, z1, h, color) { // 地形。h(x,y)が高さ、color(x,y,z,側面か)が色
      add(3, { c: [0, 0, (z0 + z1) / 2], r: Math.hypot(hx, hy, (z1 - z0) / 2), hx, hy, z0, z1, h, color, mat: null });
    },
    // ここから下は点や線の描き込み（奥行き判定つき）
    scr(x, y, c, d, only) { ops.push([x, y, d === undefined ? 1e9 : d, c, only || 0]); },
    dot(x, y, z, c, bias) { const p = screen(x, y, z); ops.push([p[0], p[1], p[2] + (bias === undefined ? 1 : bias), c, 0]); },
    line(a, b, c, bias, wide) {
      const p = screen(a[0], a[1], a[2]), q = screen(b[0], b[1], b[2]), bb = bias === undefined ? 1 : bias;
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) {
        const k = i / n, x = Math.round(p[0] + (q[0] - p[0]) * k), y = Math.round(p[1] + (q[1] - p[1]) * k), d = p[2] + (q[2] - p[2]) * k + bb;
        ops.push([x, y, d, c, 0]);
        if (wide) ops.push([x, y + 1, d, c, 0]);
      }
    },
    star(x, y, r, c1, c2) { // 画面座標のきらめき
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || C("#ffd447")) : (c1 || WHITE);
        ops.push([x + k, y, 1e9, c, 0], [x, y + k, 1e9, c, 0]);
      }
    },
    stamp(x, y, rows, pal) {
      rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (pal[row[i]]) ops.push([x + i, y + j, 1e9, pal[row[i]], 0]); });
    },
    at(x, y, z) { return screen(x, y, z); }
  };

  let hs = 0, hnx = 0, hny = 0, hnz = 0, hlx = 0, hly = 0, hlz = 0, hside = false;
  function hit(p, X0, Y0) {
    if (p.k === 3) {
      let out = 0;
      for (let s = p.z1; s >= p.z0; s -= 0.4) {
        const x = X0 + s, y = Y0 + s;
        if (x > p.hx || y > p.hy) { out = x - p.hx > y - p.hy ? 1 : 2; continue; }
        if (x < -p.hx || y < -p.hy) return false;
        const h = p.h(x, y);
        if (s > h) { out = 0; continue; }
        hs = s; hlx = x; hly = y; hlz = s; hside = out > 0;
        if (out) { hnx = out === 1 ? 1 : 0; hny = out === 2 ? 1 : 0; hnz = 0; }
        else {
          const gx = (p.h(Math.min(p.hx, x + 1), y) - p.h(Math.max(-p.hx, x - 1), y)) / 2;
          const gy = (p.h(x, Math.min(p.hy, y + 1)) - p.h(x, Math.max(-p.hy, y - 1))) / 2;
          const l = Math.hypot(gx, gy, 1);
          hnx = -gx / l; hny = -gy / l; hnz = 1 / l;
        }
        return true;
      }
      return false;
    }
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
      let lo = -1e9, hi = 1e9;
      if (Math.abs(A) > 1e-9) {
        const D = B * B - A * Cc;
        if (D < 0) return false;
        const sq = Math.sqrt(D);
        lo = (-B - sq) / A; hi = (-B + sq) / A;
        if (lo > hi) { const w = lo; lo = hi; hi = w; }
      } else if (Cc > 0) return false;
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) { za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz; if (za > zb) { const w = za; za = zb; zb = w; } }
      else if (oz < q[2] || oz > q[3]) return false;
      if (hi >= zb) {
        if (zb < lo) return false;
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        if (hi < za) return false;
        s = hi;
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
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
      if (p.cut !== undefined && oz + s * dz > p.cut) {
        const sc = (p.cut - oz) / dz;
        if (dz <= 0 || sc < (-B - sq) / A) return false;
        s = sc; hnx = 0; hny = 0; hnz = 1;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function raster() {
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
          if (p.k === 3) r = p.color(hlx, hly, hlz, hside);
          else if (p.pat) r = p.pat(hlx, hly, hlz, hnx, hny, hnz) || p.mat;
          dep[i] = dv; oid[i] = p.id; tag[i] = r.tag || 0;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0]; olc[i] = r.ol || OUT;
        }
      }
    }
  }

  let saved = null;
  function render(f) {
    if (!saved) {
      col.fill(0); dep.fill(-1e9); oid.fill(0); tag.fill(0);
      prims = []; ops = []; curM = null; curT = null; idBase = 0;
      if (typeof still === "function") { still(S); raster(); }
      saved = [col.slice(), lin.slice(), olc.slice(), dep.slice(), oid.slice(), tag.slice(), ops];
    }
    col.set(saved[0]); lin.set(saved[1]); olc.set(saved[2]); dep.set(saved[3]); oid.set(saved[4]); tag.set(saved[5]);
    prims = []; ops = saved[6].slice(); curM = null; curT = null; idBase = 2000;
    build(f, f / N, S);
    raster();
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7, o = oid[i];
          const edge = (x > 0 && col[i - 1] && oid[i - 1] !== o && dep[i - 1] > d) || (x < size - 1 && col[i + 1] && oid[i + 1] !== o && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== o && dep[i - size] > d) || (y < size - 1 && col[i + size] && oid[i + size] !== o && dep[i + size] > d);
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = x > 0 && col[i - 1] ? olc[i - 1] : x < size - 1 && col[i + 1] ? olc[i + 1] : y > 0 && col[i - size] ? olc[i - size] : y < size - 1 && col[i + size] ? olc[i + size] : 0;
        }
      }
    }
    for (const q of ops) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[4] ? tag[i] !== q[4] : col[i] && q[2] < dep[i]) continue;
      px[i] = q[3];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 66, K = 0.89;
  const bam = ramp("#d09a52", 0.55), woodD = ramp("#7a4422", 0.55), red = ramp("#dc3a38", 0.5), gold = ramp("#ffc92c", 0.5), teal = ramp("#1f918c", 0.5);
  const glass = ramp("#bfe0f0", 0.3), glassL = flat("#f4fdff"), rim = ramp("#8a5c3c", 0.5);
  const grains = [red, gold, ramp("#46a84c", 0.5), woodD, ramp("#ea701c", 0.5), ramp("#2f73cc", 0.5)];
  function build(f, t, S) {
    const b = -0.1 + 0.58 * Math.sin(TAU * t), L = 62;
    const d = [Math.cos(b), 0, -Math.sin(b)];
    const P = s => [(s - L / 2) * d[0], 0, 30 + (s - L / 2) * d[2]];
    const M = toward(d), view = [M[0] + M[3] + M[6], M[1] + M[4] + M[7]], vl = Math.hypot(view[0], view[1]);
    const wx = view[0] / vl, wy = view[1] / vl;
    let dx = -M[6], dy = -M[7];
    const k = dx * wx + dy * wy; dx -= k * wx; dy -= k * wy;
    const dl = Math.hypot(dx, dy) || 1; dx /= dl; dy /= dl;
    const pile = 30 + 9.5 * Math.tanh(2.6 * Math.sin(TAU * t - 0.45)), down = Math.cos(TAU * t - 0.5) > 0 ? 1 : -1;
    S.rod(P(0), P(L), 6.6, 6.6, bam, (x, y, z) => {
      const r = Math.hypot(x, y) || 1, face = (x * wx + y * wy) / r, q = (x * dx + y * dy) / r;
      if (z > L - 0.1 || z < 0.1) return r < 4 ? rim : bam;
      if (z > 16 && z < 44 && face > 0.5) {
        const off = Math.abs(z - pile);
        if (off < 9 && q > off / 9 * 0.85 - 0.35) return grains[Math.floor(hash(Math.floor(z / 1.7), Math.floor(q * 4)) * 6)];
        const moving = z - down * t * L * 3;
        if (hash(Math.floor(moving / 2.4), Math.floor(q * 3.4)) < 0.11) return grains[Math.floor(hash(Math.floor(moving / 2.4), 7) * 6)];
        return q < -0.5 && face > 0.75 ? glassL : glass;
      }
      if (z > 14.6 && z < 45.4 && face > 0.38) return rim;
      return bam;
    });
    const band = s => {
      const cols = [red, gold, teal, gold, red];
      for (let i = 0; i < 5; i++) S.rod(P(s + i * 1.6), P(s + i * 1.6 + 1.6), 7.4, 7.4, cols[i]);
    };
    band(5); band(49);
    for (const s of [0, L - 2.2]) S.rod(P(s), P(s + 2.2), 7.2, 7.2, woodD, (x, y, z) => (z > 2.1 && Math.hypot(x, y) < 4.6 ? rim : woodD));
    // さらさら音
    const base = S.at(...P(down > 0 ? L - 8 : 8));
    for (let i = 0; i < 3; i++) {
      const p = wrap(t * 3 + i / 3);
      if (p > 0.7) continue;
      const x = base[0] - down * i * 6 - 2, y = Math.round(base[1] + 11 + p * 6 - down * i * 2);
      S.scr(x, y, C("#51a5ea")); S.scr(x, y + 1, C("#2f73cc")); S.scr(x + 3, y + 3, C("#51a5ea"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rainstick_iso;
}
]);
