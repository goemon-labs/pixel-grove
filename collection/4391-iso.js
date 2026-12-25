window.pixelBatch("4391-iso",[
function(){
const conch_horagai_iso = (() => {
  // 法螺貝　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 54, K = 0.96;
  const shell = ramp("#f4e2c4", 0.45, "#4a2418"), shellS = ramp("#e4c8a0", 0.45, "#4a2418"), spot = ramp("#9a5c34", 0.5, "#4a2418");
  const lip = ramp("#fff4e4", 0.35, "#4a2418"), pink = ramp("#ee8c80", 0.45), deep = ramp("#a84450", 0.5), gold = ramp("#eaaa22", 0.5), red = ramp("#d8362c", 0.5);
  const mottle = seed => (x, y, z) => {
    const v = hash(Math.floor((x + y * 0.4) / 3.2) + seed, Math.floor((z + x * 0.2) / 2.8));
    return v < 0.25 ? spot : v < 0.45 ? shellS : shell;
  };
  function build(f, t, S) {
    const sw = Math.sin(TAU * t), bob = Math.sin(TAU * t) * 0.8;
    const z = v => v + bob;
    // 吹き口
    S.rod([-29, 0, z(33)], [-21, 0, z(30.5)], 2.2, 2.2, gold);
    S.ell(-29, 0, z(33), 2, 3.4, 3.4, gold);
    S.rod([-22.5, 0, z(31)], [-20.5, 0, z(30.4)], 3.4, 3.4, gold);
    // 巻き
    const net = (x, y, w) => Math.abs(x) < 4.6 && (Math.abs(x) > 3.6 || wrap((x + w) / 4.6) < 0.18 || wrap((x - w) / 4.6) < 0.18);
    S.ell(-18, 0, z(29.5), 5.5, 5.4, 5.4, shell, mottle(1));
    S.ell(-12, 0, z(27), 6.4, 8, 8, shell, mottle(2));
    S.ell(-4, 0, z(23.5), 8, 11, 11, shell, (x, y, w) => (net(x + 4, y, w) ? red : mottle(3)(x, y, w)));
    const a = [0.5, 0.82, 0.02], al = Math.hypot(...a);
    S.ell(8, 0, z(19), 16, 13.5, 13, shell, (x, y, w, nx, ny, nz) => {
      const m = (nx * a[0] + ny * a[1] + nz * a[2]) / al;
      if (m > 0.93) return deep;
      if (m > 0.86) return pink;
      if (m > 0.77) return lip;
      return mottle(9)(x, y, w);
    });
    S.rod([17, 0, z(17)], [29, 2, z(11)], 7.5, 2.2, shell, mottle(5));
    for (const [x, y, w, r] of [[-13, 2, 35, 2.2], [-6, 4, 34, 2.6], [2, 6, 31.5, 2.8], [10, 6, 31, 2.8]]) S.ell(x, y, z(w), r, r, r, shellS);
    // 房
    const h = [-5, 10, z(17)], e = [-7 + sw * 2.4, 13, z(7)];
    S.rod(h, e, 0.9, 0.9, red);
    S.ell(e[0], e[1], e[2], 3, 3, 2.8, red);
    S.cyl(e[0], e[1], e[2] - 3.4, e[2] - 2.2, 2.8, 2.8, gold);
    for (const [dx, dy] of [[-2.4, 0], [-0.8, 1.4], [0.8, -1.4], [2.4, 0], [0, 0]]) S.rod([e[0] + dx * 0.5, e[1] + dy * 0.5, e[2] - 3], [e[0] + dx + sw * 1.4, e[1] + dy, e[2] - 9], 0.7, 0.7, red);
    // 音の輪
    const o = S.at(19, 12, z(14));
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3), r = 5 + p * 12;
      const c = C(p < 0.4 ? "#ffd447" : p < 0.75 ? "#eaaa22" : "#bb8a58");
      for (let an = 0.05; an <= 1.4; an += 0.04) {
        const x = Math.round(o[0] + Math.cos(an) * r), y = Math.round(o[1] + Math.sin(an) * r);
        S.scr(x, y, c);
        if (p < 0.55) S.scr(x + 1, y, c);
      }
    }
    if (wrap(t * 2) < 0.3) { const q = S.at(-2, 4, z(34)); S.star(q[0], q[1], 2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return conch_horagai_iso;
},
function(){
const oud_lute_iso = (() => {
  // ウード　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 33, OY = 52, K = 0.9;
  const woodA = ramp("#8a4a24", 0.55), woodB = ramp("#d08c44", 0.5), board = ramp("#f4d294", 0.4), boardD = ramp("#dcae6c", 0.4);
  const neck = ramp("#754024", 0.55), dark = ramp("#4a2418", 0.4), bone = ramp("#fff0cc", 0.4), hole = flat("#2a1420"), lattice = ramp("#c89050", 0.4);
  function build(f, t, S) {
    S.xf(mul(Rx(-0.55), Ry(-0.16)), [0, 0, 16]);
    const rose = (x, y, cx, cy, r) => {
      const d = Math.hypot(x - cx, y - cy);
      if (d > r + 1.2) return null;
      if (d > r) return woodA;
      if (d > r - 1) return dark;
      return wrap((x + y) / 3) < 0.34 || wrap((x - y) / 3) < 0.34 ? lattice : hole;
    };
    const skin = (x, y, z) => {
      if (z > 15.9) {
        const lower = Math.hypot(x / 12, (y - 5) / 12), upper = Math.hypot(x / 7, (y + 5) / 11);
        if (Math.min(lower, upper) > 1) return woodA;
        return rose(x, y, 0, -1, 4.6) || rose(x, y, -5, -8, 2) || rose(x, y, 5, -8, 2) || (wrap((x + 30) / 4) < 0.22 ? boardD : board);
      }
      return Math.floor((Math.atan2(16 - z, x) / Math.PI) * 9) % 2 ? woodA : woodB;
    };
    S.ell(0, 4, 16, 14, 14, 14, woodA, skin, 16);
    S.ell(0, -6, 16, 9, 12, 10, woodA, skin, 16);
    S.box(0, 12.5, 16.8, 6, 1.5, 0.9, dark);
    // 棹と指板
    S.box(0, -23, 14.6, 3.6, 9, 2, neck, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (wrap(y / 4) < 0.22 ? bone : dark) : neck));
    S.box(0, -32.5, 15.2, 3.9, 0.9, 2, bone);
    // 後ろに折れた糸巻き部
    S.xf(null);
    S.xf(mul(Rx(-0.55), Ry(-0.16)), [0, 0, 16]);
    const head = [[-33, 15], [-39, 4]];
    S.rod([0, head[0][0], head[0][1]], [0, head[1][0], head[1][1]], 3.2, 2.4, neck);
    for (let i = 0; i < 3; i++) {
      const y = -34 - i * 2, z = 13 - i * 3.6;
      for (const s of [-1, 1]) {
        S.rod([0, y, z], [s * 6.4, y, z], 0.8, 0.8, woodA);
        S.ell(s * 7, y, z, 1.8, 1.8, 1.8, board);
      }
    }
    // 弦
    for (let k = -1; k <= 1; k++) {
      const amp = 1.3 * Math.sin(TAU * t * 8 + k * 2) * (0.6 + 0.4 * Math.sin(TAU * t * 2 + k));
      const x = k * 2.2, pts = [[x, 12.5, 18.2], [x + amp, -6, 18.2], [x * 0.8, -32.5, 17.6]];
      S.line(pts[0], pts[1], C("#fff3e0"), 3);
      S.line(pts[1], pts[2], C("#fff3e0"), 3);
    }
    S.xf(null);
    // 浮かぶ音符
    const note = ["...oo..", "...ooo.", "...o.oo", "...o..o", "...o...", ".ooo...", "ooooo..", ".ooo..."];
    for (const [x0, y0, ph, c] of [[7, 30, 0, "#2f73cc"], [20, 16, 0.45, "#c4507c"], [63, 54, 0.7, "#369447"]]) {
      const p = wrap(t + ph);
      if (p > 0.04 && p < 0.92) S.stamp(x0 + Math.round(2.5 * Math.sin(p * TAU * 1.5)), Math.round(y0 - p * 13), note, { o: C(c) });
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return oud_lute_iso;
},
function(){
const vacuum_tube_amp_iso = (() => {
  // 真空管アンプ　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 53, K = 1.02;
  const silver = ramp("#b4c0dc", 0.6), silverD = ramp("#7a86a8", 0.55), black = ramp("#46405c", 0.6), grey = ramp("#7b859c", 0.55), gold = ramp("#eaaa22", 0.5);
  const gl = ramp("#bcd8f0", 0.35, "#525a70"), glHi = flat("#ffffff", "#525a70"), warm = ramp("#e89a78", 0.3, "#525a70"), hot = flat("#ff9a30", "#525a70"), core = flat("#fff3a8", "#525a70");
  const dial = ramp("#f4e4bc", 0.3), red = ramp("#dc3a38", 0.5), org = ramp("#ff9a30", 0.4);
  function still(S) {
    for (const [x, w] of [[-10, 6.5], [10, 6.5]]) {
      S.box(x, -7, 18, w, 4, 7, black, (px0, y, z) => (z % 3 < 0.9 && z < 23 ? grey : black));
      S.box(x, -7, 26, w - 1, 3, 1.2, grey);
    }
    S.box(0, 0, 6.5, 19, 12, 5, silver, (x, y, z, nx, ny, nz) => (nz > 0.5 && (Math.abs(x) > 17.8 || Math.abs(y) > 10.8) ? silverD : silver));
    for (const x of [-16, 16]) for (const y of [-9, 9]) S.box(x, y, 0.8, 2.4, 2.4, 0.9, black);
  }
  function build(f, t, S) {
    const tube = (x, y, h, r, ph) => {
      const g = 0.5 + 0.5 * Math.sin(TAU * t * 2 + ph), z0 = 11.5;
      S.cyl(x, y, z0, z0 + 2.6, r + 0.8, r + 0.8, black, (a, b, z) => (z > z0 + 1.4 ? gold : black));
      const glow = (lx, ly, lz) => {
        const u = (lx - x - (ly - y)) / 1.414 / r, v = (lz - (z0 + h * 0.45)) / (h * 0.36);
        const d = u * u + v * v;
        if (Math.abs(Math.abs(u) - 0.24) < 0.12 && Math.abs(v) < 0.75) return g > 0.55 ? core : hot;
        if (d < 0.25 + g * 0.3) return hot;
        if (d < 0.65 + g * 0.5) return warm;
        return u < -0.55 && u > -0.8 && v > -0.8 ? glHi : gl;
      };
      S.cyl(x, y, z0 + 2.6, z0 + h - r, r, r, gl, glow);
      S.ell(x, y, z0 + h - r, r, r, r, gl, glow);
      S.cyl(x, y, z0 + h - 0.5, z0 + h + 1.8, 1, 0.6, gl);
      if (g > 0.65) { S.dot(x - r - 1.5, y + r + 1.5, z0 + h * 0.45, C("#ff9a30"), 4); S.dot(x + r + 1.5, y - r - 1.5, z0 + h * 0.45, C("#ff9a30"), 4); }
    };
    tube(-6, -1, 27, 4.6, 0);
    tube(6, -1, 27, 4.6, 1.3);
    tube(-13, 6, 16, 3.6, 2.6);
    tube(13, 6, 16, 3.6, 3.9);
    for (const [x, ph] of [[-13, 0], [-5.5, 1]]) {
      S.disc("y", x, 12.6, 6.5, 3.2, 1.4, black);
      const an = -0.6 + 0.6 * Math.sin(TAU * t + ph) + ph;
      S.line([x, 13.6, 6.5], [x + Math.sin(an) * 2.6, 13.6, 6.5 + Math.cos(an) * 2.6], C("#ffffff"), 2);
    }
    S.box(7, 12.2, 6.6, 6.4, 0.4, 3.4, dial, (x, y, z) => (Math.abs(x - 7) > 5.6 || Math.abs(z - 6.6) > 2.8 ? grey : dial));
    const n = Math.sin(TAU * t * 2) * 3.4 + Math.sin(TAU * t * 5) * 0.8;
    S.line([7, 13, 4.4], [7 + n, 13, 8.8], C("#cc2a34"), 2);
    S.ell(19.4, 2, 7, 1.6, 2.2, 2.2, f % 24 < 18 ? red : org);
    S.dot(20.6, 1, 8.6, WHITE, 3);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return vacuum_tube_amp_iso;
},
function(){
const punch_time_recorder_iso = (() => {
  // タイムレコーダー　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 41, OY = 60, K = 0.93;
  const body = ramp("#96a0b8", 0.6), bodyL = ramp("#b8c2d8", 0.55), silver = ramp("#d6e2f4", 0.6), face = ramp("#f7f4f4", 0.3), black = ramp("#46405c", 0.6), slot = flat("#1c1426");
  const card = ramp("#f8e4b4", 0.4, "#754024"), red = ramp("#dc3a38", 0.5), green = ramp("#62bd50", 0.4), blue = ramp("#2f73cc", 0.5);
  function build(f, t, S) {
    const press = f < 8 ? 0 : f < 16 ? ease((f - 8) / 8) : f < 30 ? 1 : f < 40 ? 1 - ease((f - 30) / 10) : 0;
    const hit = f >= 18 && f < 24, j = hit && f % 2 === 0 ? -1 : 0;
    S.box(0, 0, 2 + j, 18, 8.5, 2, black);
    S.box(0, 0, 20 + j, 16, 7, 16, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) < 9 && Math.abs(y + 1) < 1.6 ? slot : bodyL;
      if (ny > 0.5) {
        if (Math.abs(x) < 10 && z > 7 + j && z < 9.4 + j) return slot;
        if (Math.abs(x) < 12 && z > 5 + j && z < 11.4 + j) return silver;
      }
      return body;
    });
    S.disc("y", 0, 7.4, 23 + j, 10.4, 1.2, silver, (u, v, cap, r) => {
      if (!cap || r > 8.8) return silver;
      const a = Math.atan2(u, v);
      return r > 6 && r < 8 && Math.abs(wrap(a / TAU * 12 + 0.5) - 0.5) < 0.12 ? black : face;
    });
    const a = TAU * t;
    S.line([0, 8.6, 23 + j], [7 * Math.sin(a), 8.6, 23 + j + 7 * Math.cos(a)], C("#251728"), 3);
    S.line([0, 8.6, 23 + j], [4.2, 8.6, 20 + j], C("#251728"), 3, true);
    S.dot(0, 8.8, 23 + j, C("#cc2a34"), 4);
    S.ell(-13, 7.4, 8 + j, 1.8, 1.4, 1.8, f >= 18 && f < 34 ? green : red);
    // 紙の札
    const z = 46.5 - press * 9 + j;
    S.box(0, -1, z, 7, 0.8, 11, card, (x, y, w, nx, ny) => {
      if (ny < 0.5) return card;
      const h = w - z;
      if (h > 6.5 && h < 8.5 && Math.abs(x) < 5.5) return blue;
      if (f >= 20 && h > -1 && h < 1 && (Math.abs(x + 3) < 1.6 || Math.abs(x - 3) < 1)) return blue;
      return Math.abs(x) < 5.5 && h < 5 && (wrap(h / 3.4) < 0.28 || Math.abs(x) < 0.5) ? ramp("#dfb47c", 0.4) : card;
    });
    // 予備の札立て
    S.box(-22, 3, 4, 3, 5.5, 4, black);
    for (let i = 0; i < 2; i++) S.box(-23 + i * 2.4, 3, 11 + i * 1.5, 0.7, 4.5, 6, card, (x, y, w) => (w > 14.5 + i * 1.5 && w < 16 + i * 1.5 ? (i ? red : blue) : card));
    S.box(16.6, 1, 22 + j, 0.8, 3.2, 4.5, black);
    S.dot(18, 1, 24 + j, C(f % 16 < 8 ? "#aee372" : "#369447"), 4);
    S.dot(18, 1, 23 + j, C(f % 16 < 8 ? "#aee372" : "#369447"), 4);
    if (hit) {
      S.star(21, 14, 3); S.star(58, 17, 2);
      for (const [x0, y0, x1, y1] of [[53, 11, 57, 8], [23, 9, 20, 6], [58, 23, 63, 23], [18, 22, 13, 21]]) {
        for (let k = 0; k <= 5; k++) S.scr(Math.round(x0 + (x1 - x0) * k / 5), Math.round(y0 + (y1 - y0) * k / 5), C("#ff9a30"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return punch_time_recorder_iso;
},
function(){
const steel_h_beam_iso = (() => {
  // H形鋼　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 51, K = 1;
  const rust = ramp("#a84434", 0.6), rustL = ramp("#cc6444", 0.55), shine = ramp("#f4a478", 0.45), hole = flat("#2a1018"), cutC = ramp("#bc5a40", 0.5), edge = ramp("#e89870", 0.4);
  function build(f, t, S) {
    const gx = -10 + t * 150;
    const glint = (x, y, z) => { const d = x - y + ((x + y) * 0.5 - z + 40) * 0.7 - gx + 40; return d > 0 && d < 9 && !(d > 5 && d < 7); };
    const beam = (bx, z0) => {
      const part = (cx, z, hx, hz) => S.box(cx, 0, z, hx, 20, hz, rust, (x, y, w, nx, ny, nz) => {
        if (ny > 0.5) return Math.abs(w - z) > hz - 1 || Math.abs(x - cx) > hx - 1 ? edge : cutC;
        if (nx > 0.5 && cx > bx + 4) {
          for (const q of [-13, -4.5, 4.5, 13]) if (Math.hypot(y - q, w - z0 - 8) < 1.9) return Math.hypot(y - q, w - z0 - 8) < 1.3 || y < q ? hole : edge;
        }
        if (nz > 0.5 && cx !== bx) for (const q of [-13, -4.5, 4.5, 13]) if (Math.hypot(x - cx, y - q) < 1.4) return hole;
        return glint(x, y, w) ? shine : nz > 0.5 ? rustL : rust;
      });
      part(bx - 7.5, z0 + 8, 2.8, 8);
      part(bx, z0 + 8, 4.8, 2.6);
      part(bx + 7.5, z0 + 8, 2.8, 8);
    };
    beam(0, 0);
    beam(-1.5, 17.5);
    const p = wrap(t * 2);
    if (p < 0.3) { const q = S.at(-11.8, 20, 33.5); S.star(q[0] + 1, q[1], p < 0.15 ? 3 : 2); }
    if (wrap(t * 2 + 0.5) < 0.3) { const q = S.at(8.8, -20, 33.5); S.star(q[0], q[1], 2); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return steel_h_beam_iso;
},
function(){
const rush_grass_bundle_iso = (() => {
  // い草の束　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 56, K = 0.92;
  const g1 = ramp("#8cbc3c", 0.55, "#35591f"), g2 = ramp("#aed052", 0.5, "#35591f"), g3 = ramp("#6c9c30", 0.55, "#35591f"), tip = ramp("#e2f28a", 0.4, "#35591f");
  const red = ramp("#dc3a38", 0.5), white = ramp("#f4f0ec", 0.35), wood = ramp("#a26030", 0.55);
  const BX = -10, BY = -2;
  function build(f, t, S) {
    const sw = Math.sin(TAU * t);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4, r = Math.sqrt((i + 0.5) / 24), c = Math.cos(a) * r, s = Math.sin(a) * r;
      const m = [g1, g2, g3][i % 3];
      const foot = [BX + c * 8, BY + s * 8, 0], waist = [BX + c * 4, BY + s * 4, 18];
      const mid = [BX + c * 7 + sw * 0.8, BY + s * 7 - sw * 0.8, 31];
      const top = [BX + c * 10 + sw * (1.4 + hash(i, 2)), BY + s * 10 - sw * (1.4 + hash(i, 2)), 40 + hash(i, 1) * 9 - r * 3];
      S.rod(foot, waist, 1.1, 1.1, m);
      S.rod(waist, mid, 1.1, 1, m);
      S.rod(mid, top, 1, 0.7, m);
      S.ell(top[0], top[1], top[2], 0.9, 0.9, 1.2, tip);
    }
    // 紅白の紐
    S.cyl(BX, BY, 15, 22, 5.8, 5.8, red, (x, y, z) => (wrap(Math.atan2(y - BY, x - BX) / TAU * 8 + z * 0.07) < 0.5 ? red : white));
    const k = [BX + 4.5, BY + 5, 19];
    S.rod(k, [k[0] + 3 + sw, k[1] + 3, 9], 1, 1, red);
    S.rod(k, [k[0] - 1 + sw, k[1] + 4, 8], 1, 1, white);
    S.ell(k[0] - 2, k[1] + 1.5, k[2] + 1, 2.4, 2, 2, red);
    S.ell(k[0] + 2.4, k[1] - 0.5, k[2] + 1, 2.4, 2, 2, white);
    S.ell(k[0], k[1] + 1, k[2], 1.8, 1.8, 1.8, red);
    // 編みかけの畳表
    S.box(10, 6, 1.2, 11, 11, 1.2, g1, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return g3;
      if (wrap(y / 7) < 0.13) return g3;
      const a = Math.floor(x / 2), b = Math.floor((y + 40) / 3.5);
      return (a + b) % 2 ? (a % 2 ? g2 : tip) : (a % 2 ? g3 : g1);
    });
    for (let x = 1; x < 21; x += 3.6) S.rod([x, -5, 2], [x, -11, 4 + (x % 2)], 0.8, 0.6, g2);
    // 織っている最中の一本
    const wx = 1 + 18 * ease(t < 0.5 ? t * 2 : 2 - t * 2);
    S.rod([0, -3, 3.4], [wx, -3, 3.4], 1, 1, tip);
    S.box(wx + 1.5, -3, 4.4, 2.4, 2, 2, wood);
    // 香りの線
    for (const [x0, ph] of [[46, 0], [56, 0.35], [65, 0.68]]) {
      const p = wrap(t + ph);
      for (let k2 = 0; k2 < 13; k2++) {
        const y = Math.round(36 - p * 24 + k2);
        if (y > 36 || y < 6) continue;
        const x = x0 + Math.round(2.3 * Math.sin(y * 0.45 + ph * 9));
        S.scr(x, y, C(k2 < 4 ? "#7cd890" : "#38a860")); S.scr(x + 1, y, C("#2e8a54"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return rush_grass_bundle_iso;
},
function(){
const gift_bundle_claim_iso = (() => {
  // 一括受け取りボタン　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 58, K = 0.92;
  const gr = ramp("#48ac4c", 0.5), grD = ramp("#2a7a40", 0.5), grL = ramp("#84d460", 0.4), hole = flat("#122a1c"), gold = ramp("#ffc92c", 0.55, "#7a4a10");
  const red = ramp("#dc3a38", 0.5), blue = ramp("#2f80d4", 0.5), pink = ramp("#ee7ea0", 0.45), teal = ramp("#2cc0a8", 0.45), goldR = ramp("#ffd447", 0.4);
  const round = (hx, hy, c) => [[hx, hy - c], [hx - c, hy], [-hx + c, hy], [-hx, hy - c], [-hx, -hy + c], [-hx + c, -hy], [hx - c, -hy], [hx, -hy + c]];
  function build(f, t, S) {
    const hitP = wrap(t * 3), sq = hitP < 0.18 ? 2 : 0;
    S.zpr(0, 4, round(19, 15, 6), grD);
    S.zpr(4, 10 - sq, round(17, 13, 6), gr, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 8.2 - sq ? grL : gr;
      const d = Math.hypot(x, y);
      if (d < 6.5) return hole;
      if (d < 8.2) return grD;
      return Math.abs(x) > 14.5 || Math.abs(y) > 10.5 ? grL : gr;
    });
    S.ell(0, 13.2, 6 - sq * 0.5, 3, 1, 2.4, gold);
    const gem = S.at(-11, 9, 10 - sq), gem2 = S.at(11, -9, 10 - sq);
    S.star(gem[0], gem[1], 2, WHITE, C("#aee372")); S.star(gem2[0], gem2[1], 2, WHITE, C("#aee372"));
    // 下向き矢印
    const b = 1.8 * Math.sin(TAU * t * 2);
    S.box(0, 0, 27.5 + b, 3.8, 2.6, 5, gold);
    S.ypr(-2.6, 2.6, [[-10, 23 + b], [10, 23 + b], [0, 13 + b]], gold);
    // 吸い込まれる贈り物箱
    const gift = (p, s, col, rib) => {
      const h = Math.max(1.6, 5.4 * s), w = Math.max(2, 6 * s), [x, y, z] = p;
      const pat = (a, c) => (Math.abs(a - x) < 1.2 * s + 0.2 || Math.abs(c - y) < 1.2 * s + 0.2 ? rib : col);
      S.box(x, y, z, w, w, h, col, pat);
      S.box(x, y, z + h, w + 0.6, w + 0.6, Math.max(0.6, 1.5 * s), col, pat);
      const top = z + h + 1.5 * s + 1.6 * s;
      S.ell(x - 2.6 * s, y + 2.6 * s, top, 2.6 * s, 2.6 * s, 1.8 * s, rib);
      S.ell(x + 2.6 * s, y - 2.6 * s, top, 2.6 * s, 2.6 * s, 1.8 * s, rib);
    };
    for (const [p0, ph, col, rib] of [[[-13, 10, 31], 0, red, goldR], [[-13, -13, 33], 1 / 3, blue, pink], [[10, -13, 31], 2 / 3, pink, teal]]) {
      const p = wrap(t - ph + 0.45), end = [0, 0, 11];
      if (p < 0.12) {
        gift(p0, 0.35 + 0.65 * ease(p / 0.12), col, rib);
        if (p < 0.08) { const q = S.at(p0[0], p0[1], p0[2] + 8); S.star(q[0] + 7, q[1], 2); }
      } else if (p < 0.6) {
        gift([p0[0], p0[1], p0[2] + Math.sin(TAU * t * 3 + ph * 9)], 1, col, rib);
      } else if (p < 0.95) {
        const q = (p - 0.6) / 0.35, e = q * q, m = lerp(p0, end, e);
        m[2] += Math.sin(q * Math.PI) * 6;
        gift(m, 1 - 0.65 * e, col, rib);
        for (const k of [0.1, 0.2]) { const tr = lerp(p0, end, Math.max(0, e - k)); S.dot(tr[0], tr[1], tr[2] + 6, C("#ffc92c"), 2); }
      }
    }
    // 弾ける金の星（ボタンの左右と手前）
    const o = S.at(0, 0, 8);
    if (hitP < 0.55) {
      for (const [sx, sy] of [[-1, -0.1], [-0.8, 0.55], [0.8, 0.55], [1, -0.1]]) {
        const r = 17 + hitP * 26;
        S.star(Math.round(o[0] + sx * r), Math.round(o[1] + sy * r * 0.8), hitP < 0.3 ? 3 : 1, C("#fff3a8"), C("#d8901c"));
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return gift_bundle_claim_iso;
},
function(){
const coin_shower_effect_iso = (() => {
  // コインの雨　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 55, K = 0.9;
  const metal = (...c) => { const r = c.map(C); r.ol = C("#7a4a10"); return r; };
  const gold = metal("#b97a17", "#d8941c", "#f4b424", "#ffd447", "#fff3a8"), goldL = metal("#d8941c", "#f4b424", "#ffd447", "#ffe878", "#fff3a8"), goldD = metal("#8a5610", "#b97a17", "#dc981c", "#eaaa22", "#ffd447");
  const PILE = [[-13, -8, 0], [-5, -13, 0], [5, -9, 0], [-9, 1, 0], [0, -2, 0], [10, -1, 0], [-14, 10, 0], [-3, 9, 0], [8, 9, 0], [15, -10, 0], [3, 16, 0], [13, 15, 0], [-6, -6, 1], [2, -5, 2], [-1, 6, 1], [7, 3, 1], [-7, 8, 1]];
  function still(S) {
    for (const [x, y, k] of PILE) {
      const z = k * 2.4;
      S.cyl(x, y, z, z + 2.4, 5.6, 5.6, gold, (a, b, c, nx, ny, nz) => {
        if (nz < 0.5) return gold;
        const r = Math.hypot(a - x, b - y);
        return r > 4.2 ? goldL : r > 2.6 ? goldD : goldL;
      });
    }
  }
  function build(f, t, S) {
    const list = [[-12, 4, 0.0, 6], [-2, -12, 0.55, 6.5], [6, 4, 0.25, 6.4], [11, -9, 0.72, 5.8], [-13, -9, 0.34, 5.4], [3, 13, 0.9, 5.4], [-4, 0, 0.82, 5.8], [13, 7, 0.3, 4.8]];
    list.forEach(([x, y, ph, r], i) => {
      const p = wrap(t + ph);
      let z, dx = 0;
      if (p < 0.6) { const q = p / 0.6; z = 41 - 33 * q * q; }
      else if (p < 0.86) { const q = (p - 0.6) / 0.26; z = 8 + Math.sin(q * Math.PI) * 11; dx = q * (i % 2 ? 2.5 : -2.5); }
      else { const q = (p - 0.86) / 0.14; z = 8 - 3 * q; dx = (i % 2 ? 2.5 : -2.5) * (1 + q * 0.3); }
      const rr = p < 0.08 ? r * (0.5 + p * 6) : p > 0.9 ? r * (1 - (p - 0.9) * 5) : r;
      const c = [x + dx, y - dx, z], spin = TAU * (t * 3 + i * 0.17);
      S.xf(Rz(spin), c);
      S.disc("y", c[0], c[1], c[2], rr, 2, gold, (u, v, cap, q) => {
        if (!cap) return goldD;
        if (q > rr * 0.7) return goldL;
        if (cap > 0) return Math.abs(u) < 1.1 && Math.abs(v) < rr * 0.45 ? goldL : goldD;
        return Math.abs(v) < 1 && Math.abs(u) < rr * 0.45 ? goldL : gold;
      });
      S.xf(null);
      if (p > 0.15 && p < 0.55) { S.line([c[0], c[1], z + rr + 2], [c[0], c[1], z + rr + 6], C("#eaaa22"), 1); }
    });
    for (let i = 0; i < 9; i++) {
      const p = wrap(t * 2 + hash(i, 3));
      if (p > 0.45) continue;
      S.star(Math.round(10 + hash(i, 4) * 60), Math.round(10 + hash(i, 5) * 52), p < 0.12 ? 1 : p < 0.3 ? 3 : 2, WHITE, C("#eaaa22"));
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return coin_shower_effect_iso;
},
function(){
const sai_weapon_iso = (() => {
  // 琉球の釵　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 40, OY = 61, K = 1;
  const steel = ramp("#c4cee6", 0.65), shine = flat("#ffffff"), navy = ramp("#2c3c8c", 0.55), wrapC = ramp("#141838", 0.4), gold = ramp("#eaaa22", 0.55);
  const norm = v => { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  function build(f, t, S) {
    const spin = t < 0.5 ? 0 : TAU * ease((t - 0.5) * 2);
    const glint = t < 0.5 ? -8 + t * 2 * 44 : -99;
    const sai = (mid, dir, lag) => {
      const d = norm(dir), e1 = norm(cross(d, [1, 1, 1])), e2 = cross(d, e1);
      const side = [0, 1, 2].map(i => e1[i] * Math.cos(spin) + e2[i] * Math.sin(spin));
      const P = (s, o) => [0, 1, 2].map(i => mid[i] + d[i] * s + side[i] * (o || 0));
      const blade = (x, y, z) => (Math.abs(z - 5 - glint + lag) < 2.6 ? shine : null);
      S.rod(P(-6), P(20), 2.6, 2.3, steel, blade);
      S.rod(P(20), P(31), 2.3, 0.3, steel);
      for (const s of [-1, 1]) {
        S.chain([P(-6, 0), P(-4.5, s * 6), P(0, s * 8.4), P(8, s * 8.8)], 1.8, 1.6, steel, null, 0.9);
        S.chain([P(8, s * 8.8), P(13, s * 10.4)], 1.5, 0.5, steel, null, 0.8);
      }
      S.rod(P(-9), P(-5), 4, 4, gold);
      S.rod(P(-24), P(-9), 3, 3, navy, (x, y, z) => (wrap((z + Math.atan2(y, x) * 1.6) / 3.6) < 0.26 ? wrapC : navy));
      S.ell(...P(-26.5), 3.6, 3.6, 3.6, gold);
    };
    sai([-1, -5, 21], [0.1, -0.78, 0.66], 4);
    sai([-4, 4, 22], [-0.78, 0.1, 0.66], 0);
    if (t > 0.5 && Math.sin(spin / 2) > 0.45) {
      for (let a = 0; a < 1.1; a += 0.07) {
        S.scr(Math.round(40 + Math.cos(a - 0.5) * 32), Math.round(42 + Math.sin(a - 0.5) * 14), C("#8a94b8"));
        S.scr(Math.round(40 - Math.cos(a - 0.5) * 32), Math.round(42 + Math.sin(a - 0.5) * 14), C("#8a94b8"));
      }
    }
    if (t > 0.38 && t < 0.58) { const r = t < 0.43 ? 2 : t < 0.52 ? 4 : 2; S.star(63, 12, r, WHITE, C("#8aa0d8")); S.star(17, 12, r - 1, WHITE, C("#8aa0d8")); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return sai_weapon_iso;
},
function(){
const katsuobushi_shaver_iso = (() => {
  // 鰹節削り器　12fps・48コマ（2:1アイソメトリック立体）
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

  const OX = 42, OY = 47, K = 0.98;
  const wood = ramp("#b4763c", 0.55), woodD = ramp("#7a4422", 0.55), woodL = ramp("#dca460", 0.5), inside = ramp("#8a5028", 0.5);
  const steel = ramp("#d6e2f4", 0.55), gold = ramp("#eaaa22", 0.5), fish = ramp("#8a5440", 0.55), fishD = ramp("#5c3430", 0.5), fishL = ramp("#b87c54", 0.5), meat = ramp("#c4485c", 0.45);
  const flakeA = ramp("#f4a8a0", 0.35, "#a8485c"), flakeB = ramp("#ffccbc", 0.3, "#a8485c"), flakeC = ramp("#e07c80", 0.4, "#a8485c");
  function flake(S, x, y, z, i) {
    S.xf(Rz(i * 1.7), [x, y, z]);
    S.ell(x, y, z, 3.2, 1.7, 1.1, [flakeA, flakeB, flakeC][i % 3], (a, b) => (Math.abs(b - y) < 0.4 ? flakeB : null));
    S.xf(null);
  }
  function still(S) {
    for (const x of [-15, 15]) for (const y of [-6, 6]) S.box(x, y, 1.2, 3, 3, 1.4, woodD);
    S.box(0, 0, 10, 19, 9, 8, wood, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 17.4 || Math.abs(y) > 7.6 ? woodL : wrap((y + Math.sin(x * 0.2)) / 3.4) < 0.2 ? wood : woodL;
      if (ny > 0.5 && Math.abs(x) < 14 && z > 3.5 && z < 11) return flat("#2a1420");
      return wrap((z + Math.sin((x + y) * 0.18) * 1.2) / 4) < 0.22 ? woodD : wood;
    });
    // 刃
    S.box(1, 0, 18.4, 9, 6, 0.6, woodD);
    S.ypr(-5.5, 5.5, [[-2, 18.5], [3, 18.5], [2.5, 20.6]], steel);
    // 引き出し
    S.box(0, 14, 3.6, 13, 6, 0.8, inside);
    for (const s of [-1, 1]) S.box(s * 12.2, 14, 6.4, 0.9, 6, 2.4, woodL);
    for (let i = 0; i < 14; i++) flake(S, -9 + (i % 5) * 4.4 + hash(i, 1) * 2, 11 + Math.floor(i / 5) * 3 + hash(i, 2), 5.4 + (i % 3) * 0.8, i);
    S.box(0, 20.5, 6, 14, 1.2, 4, wood, (x, y, z) => (z > 9 ? woodL : wood));
    S.ell(0, 22.4, 6.4, 2.8, 1.6, 2, gold);
  }
  function build(f, t, S) {
    const slide = Math.sin(TAU * t * 2), bx = -3 + 8 * slide;
    S.xf(Ry(0.1), [bx, 0, 25]);
    S.ell(bx, 0, 25, 14, 5.6, 5.4, fish, (x, y, z) => {
      if (z < 22) return Math.hypot(x - bx, y) < 6 ? meat : flakeC;
      const n = hash(Math.floor((x - bx) / 2.4), Math.floor((y + z) / 2.2));
      return n < 0.22 ? fishL : n > 0.78 ? fishD : fish;
    });
    S.xf(null);
    const g = C("#7b859c"), c = Math.cos(TAU * t * 2);
    if (c > 0.5) { S.line([bx - 20, 0, 28], [bx - 16, 0, 28], g); S.line([bx - 19, 2, 23], [bx - 16, 2, 23], g); }
    if (c < -0.5) { S.line([bx + 16, 0, 29], [bx + 21, 0, 29], g); S.line([bx + 16, -2, 34], [bx + 19, -2, 34], g); }
    // ふわりと舞う削り節
    for (let k = 0; k < 3; k++) {
      const p = wrap(t * 2 + k / 3);
      flake(S, 14 + p * 10, 3 + p * 12 + Math.sin(p * TAU * 2 + k), 22 - p * p * 17 + Math.sin(p * Math.PI) * 8, k);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return katsuobushi_shaver_iso;
}
]);
