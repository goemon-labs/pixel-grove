window.pixelBatch("5271-iso",[
function(){
const articulated_bus_iso = (() => {
  // 蛇腹でつながる連節バス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  const hexCache = {};
  function C(h) { return hexCache[h] || (hexCache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], posts = [], curM = null, curT = null, baseM = null;
  function frameM() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function frameT() { return baseM ? mv(baseM, curT || [0, 0, 0]) : curT || [0, 0, 0]; }
  function world(p) {
    const M = frameM();
    if (!M) return p;
    const v = mv(M, p), t = frameT();
    return [v[0] + t[0], v[1] + t[1], v[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = frameM(); o.t = frameT(); o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  const S = {
    base(M) { baseM = M; },
    // 以降の部品を pivot 中心に回して T だけ動かす
    xf(M, pivot, T) {
      if (!M && !T) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
      curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const b = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const b = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    slab(pts, th, mat, pat) { // 空間内の好きな向きの凸多角形に厚みをつけた板
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const m = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
      const d = n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let e = unit(cross(sub(q, p), n));
        if (e[0] * (m[0] - p[0]) + e[1] * (m[1] - p[1]) + e[2] * (m[2] - p[2]) > 0) e = [-e[0], -e[1], -e[2]];
        pl.push(e[0], e[1], e[2], e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様の座標は (横, 縦, aからの距離)
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]) || 1, w = unit(d);
      const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const m0 = curM, t0 = curT;
      curM = m0 ? mul(m0, R) : R;
      if (m0) { const q = mv(m0, a); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; } else curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, bias) { marks.push([world(a), world(b), C(c), bias === undefined ? 1.5 : bias]); }, // 立体に隠れる線
    dot(p, c, bias) { S.line(p, p, c, bias); },
    glint(p, c, dx, dy) { posts.push([0, world(p), C(c), 0, dx || 0, dy || 0]); }, // 輪郭のない光の粒
    trail(a, b, c) { posts.push([2, world(a), C(c), world(b), 0, 0]); },
    spark(p, r, c, dx, dy) { posts.push([1, world(p), C(c || "#ffffff"), r, dx || 0, dy || 0]); }
  };

  function scr(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (Math.abs(A) < 1e-9) { if (E > 0) return false; s = hi; }
      else if (A < 0) { // 傾きの急な円すい
        if (D < 0) s = hi;
        else {
          const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
          if (hi >= Math.max(sa, sb)) s = hi;
          else if (lo <= Math.min(sa, sb)) s = Math.min(hi, sa, sb);
          else return false;
        }
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const near = Math.max(sa, sb), far = Math.min(sa, sb);
        if (near < lo || far > hi) return false;
        s = Math.min(near, hi);
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      if (s === hi && x * x + y * y <= r * r + 1e-6) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; posts = []; curM = null; curT = null; baseM = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(b[0] - rx)), xb = Math.min(size - 2, Math.ceil(b[0] + rx));
      const ya = Math.max(1, Math.floor(b[1] - ry)), yb = Math.min(size - 2, Math.ceil(b[1] + ry));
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
    for (const m of marks) {
      const a = m[0], b = m[1], A = scr(a), B = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(A[0] + (B[0] - A[0]) * k), y = Math.floor(A[1] + (B[1] - A[1]) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + m[3];
        if (dv < dep[i]) continue;
        col[i] = lin[i] = m[2];
        if (!oid[i]) { dep[i] = dv; oid[i] = -1; }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
      }
    }
    for (const q of posts) {
      const p = scr(q[1]), x = Math.floor(p[0]) + q[4], y = Math.floor(p[1]) + q[5];
      if (q[0] === 0) put(x, y, q[2]);
      else if (q[0] === 1) {
        const r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[2] : WHITE;
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const e = scr(q[3]), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - p[0]), Math.abs(e[1] - p[1]))));
        for (let j = 0; j <= n; j++) put(Math.floor(p[0] + (e[0] - p[0]) * j / n), Math.floor(p[1] + (e[1] - p[1]) * j / n), q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 50.73, K = 0.65;

const blue = ramp("#3b7ddd"), blueLo = ramp("#2a50a8", 0.5), blueHi = ramp("#63aef5", 0.4), roof = ramp("#e8ecf6", 0.3), roofLo = ramp("#b9c0d4", 0.45);
const glass = ramp("#8fd0ff", 0.45), shine = ramp("#e4f8ff", 0.2), rib = ramp("#4a4660", 0.45), ribLo = ramp("#2c2840", 0.4);
const tire = ramp("#2c2840", 0.4), hub = ramp("#b9c0d4", 0.4), road = ramp("#5e5e7c", 0.45), gold = ramp("#ffcb3d", 0.4);
const white = flat("#ffffff"), red = flat("#ec3d3c"), dash = flat("#fff09a");

function build(t, S) {
  const ph = t * TAU / N;
  const stretch = 2.2 * Math.sin(ph * 2);
  const bend = 2.4 * Math.sin(ph * 2 + 1.4);
  const spin = t * TAU / 12;
  const bounce = k => (Math.floor((t + k * 6) / 6) % 2 ? 0.9 : 0);
  // 道路
  S.box(0, 0, 1.5, 41, 13, 1.5, road, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y - 10.5) < 0.9 && ((x + t * 2 + 120) % 12) < 6 ? dash : road));
  const rx = -37 - stretch / 2, fx = 6 + stretch / 2;
  const ry = -bend / 2, fy = bend / 2;
  const rz = 8 + bounce(0), fz = 8 + bounce(1);
  // 蛇腹
  const x0 = rx + 30, x1 = fx + 1;
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9, x = x0 + (x1 - x0) * u, y = ry + (fy - ry) * u, z = rz + (fz - rz) * u;
    const big = i % 2 === 0;
    S.box(x, y, z + 11.5, (x1 - x0) / 18 + 0.3, big ? 8.6 : 6.6, big ? 11 : 9.4, big ? rib : ribLo);
  }
  const body = (x, y, z, w, front) => {
    S.box(x + w / 2, y, z + 12, w / 2, 9, 12, blue, (lx, ly, lz, nx, ny, nz) => {
      const h = lz - z, a = lx - x;
      if (nz > 0.5) return roof;
      if (h > 21.5) return roof;
      if (nx > 0.5) {
        if (front) {
          if (h > 8 && h < 20 && Math.abs(ly - y) < 7.4) return (ly - y) + h > 20 ? shine : glass;
          if (h < 6 && Math.abs(ly - y) > 4.8 && h > 3) return gold;
          return h < 3 ? blueLo : blueHi;
        }
        return blueLo;
      }
      if (ny > 0.5) {
        if (front && a > w - 9.5 && a < w - 3 && h > 3 && h < 20) return Math.abs(a - w + 6.2) < 0.6 || h < 7 ? ribLo : glass;
        if (h > 11 && h < 19) {
          const q = (a + 40 - 2) % 8;
          if (q < 6 && a > 1.5 && a < w - (front ? 10 : 1.5)) return Math.abs(q - (h - 11) * 0.7) < 0.9 ? shine : glass;
          return blueHi;
        }
        if (h > 8.6 && h < 11) return white;
        if (h < 3.4) return blueLo;
        if (!front && a < 2.2 && h < 8) return red;
      }
      return blue;
    });
    // 屋根の機器
    S.box(x + w / 2 - 1, y, z + 25.6, w / 4, 5.6, 1.8, roofLo);
  };
  body(rx, ry, rz, 31, false);
  body(fx, fy, fz, 31, true);
  // 車輪
  for (const [x, y] of [[rx + 9, ry], [fx + 8, fy], [fx + 25, fy]]) {
    for (const s of [-1, 1]) {
      S.rod([x, y + s * 7.5, 9], [x, y + s * 11, 9], 6, 6, tire, (lx, ly, lz) => {
        const d = Math.hypot(lx, ly);
        if (d > 3.6 || (s > 0 ? lz < 3 : lz > 0.5)) return tire;
        if (d < 1.2) return white;
        return Math.cos((Math.atan2(ly, -lx) - spin) * 3) > 0.5 ? rib : hub;
      });
    }
  }
  // 走行の風
  for (let k = 0; k < 3; k++) {
    const u = ((t * 2 + k * 8) % 24) / 24;
    S.trail([-38 - u * 7, k * 5 - 5, 36 - k * 6], [-34 - u * 7, k * 5 - 5, 36 - k * 6], "#8a8ea8");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return articulated_bus_iso;
},
function(){
const solar_car_iso = (() => {
  // 太陽電池カー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  const hexCache = {};
  function C(h) { return hexCache[h] || (hexCache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], posts = [], curM = null, curT = null, baseM = null;
  function frameM() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function frameT() { return baseM ? mv(baseM, curT || [0, 0, 0]) : curT || [0, 0, 0]; }
  function world(p) {
    const M = frameM();
    if (!M) return p;
    const v = mv(M, p), t = frameT();
    return [v[0] + t[0], v[1] + t[1], v[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = frameM(); o.t = frameT(); o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  const S = {
    base(M) { baseM = M; },
    // 以降の部品を pivot 中心に回して T だけ動かす
    xf(M, pivot, T) {
      if (!M && !T) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
      curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const b = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const b = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    slab(pts, th, mat, pat) { // 空間内の好きな向きの凸多角形に厚みをつけた板
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const m = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
      const d = n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let e = unit(cross(sub(q, p), n));
        if (e[0] * (m[0] - p[0]) + e[1] * (m[1] - p[1]) + e[2] * (m[2] - p[2]) > 0) e = [-e[0], -e[1], -e[2]];
        pl.push(e[0], e[1], e[2], e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様の座標は (横, 縦, aからの距離)
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]) || 1, w = unit(d);
      const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const m0 = curM, t0 = curT;
      curM = m0 ? mul(m0, R) : R;
      if (m0) { const q = mv(m0, a); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; } else curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, bias) { marks.push([world(a), world(b), C(c), bias === undefined ? 1.5 : bias]); }, // 立体に隠れる線
    dot(p, c, bias) { S.line(p, p, c, bias); },
    glint(p, c, dx, dy) { posts.push([0, world(p), C(c), 0, dx || 0, dy || 0]); }, // 輪郭のない光の粒
    trail(a, b, c) { posts.push([2, world(a), C(c), world(b), 0, 0]); },
    spark(p, r, c, dx, dy) { posts.push([1, world(p), C(c || "#ffffff"), r, dx || 0, dy || 0]); }
  };

  function scr(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (Math.abs(A) < 1e-9) { if (E > 0) return false; s = hi; }
      else if (A < 0) { // 傾きの急な円すい
        if (D < 0) s = hi;
        else {
          const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
          if (hi >= Math.max(sa, sb)) s = hi;
          else if (lo <= Math.min(sa, sb)) s = Math.min(hi, sa, sb);
          else return false;
        }
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const near = Math.max(sa, sb), far = Math.min(sa, sb);
        if (near < lo || far > hi) return false;
        s = Math.min(near, hi);
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      if (s === hi && x * x + y * y <= r * r + 1e-6) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; posts = []; curM = null; curT = null; baseM = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(b[0] - rx)), xb = Math.min(size - 2, Math.ceil(b[0] + rx));
      const ya = Math.max(1, Math.floor(b[1] - ry)), yb = Math.min(size - 2, Math.ceil(b[1] + ry));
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
    for (const m of marks) {
      const a = m[0], b = m[1], A = scr(a), B = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(A[0] + (B[0] - A[0]) * k), y = Math.floor(A[1] + (B[1] - A[1]) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + m[3];
        if (dv < dep[i]) continue;
        col[i] = lin[i] = m[2];
        if (!oid[i]) { dep[i] = dv; oid[i] = -1; }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
      }
    }
    for (const q of posts) {
      const p = scr(q[1]), x = Math.floor(p[0]) + q[4], y = Math.floor(p[1]) + q[5];
      if (q[0] === 0) put(x, y, q[2]);
      else if (q[0] === 1) {
        const r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[2] : WHITE;
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const e = scr(q[3]), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - p[0]), Math.abs(e[1] - p[1]))));
        for (let j = 0; j <= n; j++) put(Math.floor(p[0] + (e[0] - p[0]) * j / n), Math.floor(p[1] + (e[1] - p[1]) * j / n), q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 45.25, OY = 57.5, K = 0.7;

const shell = ramp("#e8ecf6", 0.38), orange = ramp("#ff9c32", 0.45), belly = ramp("#8a8ea8", 0.5);
const cell = ramp("#2a50a8", 0.5), cellHi = ramp("#3b7ddd", 0.45), grid = flat("#63aef5"), gridLit = flat("#e4f8ff"), lit = flat("#b4e0ff");
const bubble = ramp("#63d0e8", 0.45), tire = ramp("#2c2840", 0.4), hub = ramp("#b9c0d4", 0.4), sun = ramp("#ffcb3d", 0.3), gold = ramp("#ffe466", 0.3);
const white = flat("#ffffff"), red = flat("#ec3d3c");

function build(t, S) {
  const ph = t * TAU / N;
  const bob = Math.floor(t / 6) % 2 ? 0.8 : 0;
  const spin = t * TAU / 12;
  const sweep = ((t * 2) % 48) / 48 * 100 - 50;
  const wheel = (x, y) => {
    S.rod([x, y - 2.4, 6.5], [x, y + 2.4, 6.5], 6.5, 6.5, tire, (lx, ly, lz) => {
      const d = Math.hypot(lx, ly);
      if (lz < 4 || d > 4) return tire;
      if (d < 1.3) return white;
      return Math.cos((Math.atan2(ly, -lx) - spin) * 3) > 0.5 ? belly : hub;
    });
  };
  // 三輪（前に二つ、後ろに一つ）
  for (const [x, y] of [[-23, 3], [17, -12], [17, 13]]) {
    wheel(x, y);
    S.rod([x, y, 7], [x * 0.85, y * 0.7, 17 + bob], 2.2, 2.6, shell);
  }
  // 平たい流線型の車体
  S.ell(0, 0, 20 + bob, 33, 15, 6.5, shell, (x, y, z) => {
    const h = z - 20 - bob;
    if (h > 1.4) {
      // 屋根いっぱいの電池板
      const q = (x / 33) * (x / 33) + (y / 15) * (y / 15);
      if (q > 0.8) return shell;
      const d = Math.abs(x + y * 0.6 - sweep);
      if (((x + 80) % 7.5) < 1.1 || ((y + 80) % 6.5) < 1) return d < 4 ? gridLit : grid;
      if (d < 2.6) return lit;
      if (d < 6) return cellHi;
      return cell;
    }
    if (h > -1.6) return orange;
    if (x > 27 && h > -4) return gold;
    if (x < -28) return red;
    return h < -4 ? belly : shell;
  });
  S.ell(13, -2, 25.5 + bob, 9, 7.2, 6, bubble, (x, y, z) => (z < 26 + bob ? shell : bubble));
  S.glint([13, 1, 32 + bob], "#ffffff");
  S.glint([13, 1, 32 + bob], "#ffffff", 1, 0);
  S.glint([13, 1, 32 + bob], "#ffffff", 0, 1);
  if (sweep > -26 && sweep < 24) S.spark([sweep, 0, 28 + bob], t % 4 < 2 ? 3 : 2, "#b4e0ff");
  // 太陽
  const s = [-24, 2, 50];
  S.ell(s[0], s[1], s[2], 6.6, 6.6, 6.6, sun);
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + ph;
    const at = r => [s[0] + Math.cos(a) * r * 0.707, s[1] - Math.cos(a) * r * 0.707, s[2] + Math.sin(a) * r];
    S.trail(at(10), at(k % 2 ? 12 : 14), "#e8a828");
  }
  // 速度線と路面
  for (let k = 0; k < 3; k++) {
    const u = ((t * 3 + k * 10) % 24) / 24;
    const x = -33 - u * 9, y = -6 + k * 9;
    S.trail([x, y, 20 - k * 5], [x + 5, y, 20 - k * 5], "#63aef5");
  }
  for (let x = -30; x < 30; x += 1.5) if (((x + t * 3 + 160) % 16) < 8) S.glint([x, 21, 0], "#8a8ea8");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return solar_car_iso;
},
function(){
const photo_mode_frame_iso = (() => {
  // 写真撮影モードの枠　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  const hexCache = {};
  function C(h) { return hexCache[h] || (hexCache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], posts = [], curM = null, curT = null, baseM = null;
  function frameM() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function frameT() { return baseM ? mv(baseM, curT || [0, 0, 0]) : curT || [0, 0, 0]; }
  function world(p) {
    const M = frameM();
    if (!M) return p;
    const v = mv(M, p), t = frameT();
    return [v[0] + t[0], v[1] + t[1], v[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = frameM(); o.t = frameT(); o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  const S = {
    base(M) { baseM = M; },
    // 以降の部品を pivot 中心に回して T だけ動かす
    xf(M, pivot, T) {
      if (!M && !T) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
      curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const b = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const b = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    slab(pts, th, mat, pat) { // 空間内の好きな向きの凸多角形に厚みをつけた板
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const m = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
      const d = n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let e = unit(cross(sub(q, p), n));
        if (e[0] * (m[0] - p[0]) + e[1] * (m[1] - p[1]) + e[2] * (m[2] - p[2]) > 0) e = [-e[0], -e[1], -e[2]];
        pl.push(e[0], e[1], e[2], e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様の座標は (横, 縦, aからの距離)
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]) || 1, w = unit(d);
      const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const m0 = curM, t0 = curT;
      curM = m0 ? mul(m0, R) : R;
      if (m0) { const q = mv(m0, a); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; } else curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, bias) { marks.push([world(a), world(b), C(c), bias === undefined ? 1.5 : bias]); }, // 立体に隠れる線
    dot(p, c, bias) { S.line(p, p, c, bias); },
    glint(p, c, dx, dy) { posts.push([0, world(p), C(c), 0, dx || 0, dy || 0]); }, // 輪郭のない光の粒
    trail(a, b, c) { posts.push([2, world(a), C(c), world(b), 0, 0]); },
    spark(p, r, c, dx, dy) { posts.push([1, world(p), C(c || "#ffffff"), r, dx || 0, dy || 0]); }
  };

  function scr(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (Math.abs(A) < 1e-9) { if (E > 0) return false; s = hi; }
      else if (A < 0) { // 傾きの急な円すい
        if (D < 0) s = hi;
        else {
          const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
          if (hi >= Math.max(sa, sb)) s = hi;
          else if (lo <= Math.min(sa, sb)) s = Math.min(hi, sa, sb);
          else return false;
        }
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const near = Math.max(sa, sb), far = Math.min(sa, sb);
        if (near < lo || far > hi) return false;
        s = Math.min(near, hi);
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      if (s === hi && x * x + y * y <= r * r + 1e-6) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; posts = []; curM = null; curT = null; baseM = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(b[0] - rx)), xb = Math.min(size - 2, Math.ceil(b[0] + rx));
      const ya = Math.max(1, Math.floor(b[1] - ry)), yb = Math.min(size - 2, Math.ceil(b[1] + ry));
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
    for (const m of marks) {
      const a = m[0], b = m[1], A = scr(a), B = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(A[0] + (B[0] - A[0]) * k), y = Math.floor(A[1] + (B[1] - A[1]) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + m[3];
        if (dv < dep[i]) continue;
        col[i] = lin[i] = m[2];
        if (!oid[i]) { dep[i] = dv; oid[i] = -1; }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
      }
    }
    for (const q of posts) {
      const p = scr(q[1]), x = Math.floor(p[0]) + q[4], y = Math.floor(p[1]) + q[5];
      if (q[0] === 0) put(x, y, q[2]);
      else if (q[0] === 1) {
        const r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[2] : WHITE;
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const e = scr(q[3]), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - p[0]), Math.abs(e[1] - p[1]))));
        for (let j = 0; j <= n; j++) put(Math.floor(p[0] + (e[0] - p[0]) * j / n), Math.floor(p[1] + (e[1] - p[1]) * j / n), q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 71.6, K = 0.8;

const frame = ramp("#e8ecf6", 0.5), gold = ramp("#ffcb3d", 0.45), green = ramp("#74cf4e", 0.45), red = ramp("#ec3d3c"), redLo = ramp("#a3162a", 0.45);
const ring = ramp("#b9c0d4", 0.45), cell = ramp("#3aa845", 0.45), dark = flat("#251728"), white = flat("#ffffff"), pale = flat("#fff6b0");

function build(t, S) {
  let inset = 0, flash = 0, press = 0;
  if (t >= 16 && t < 28) inset = Math.round((t - 15) / 12 * 6);
  else if (t >= 28 && t < 36) { inset = 6; flash = t >= 30 ? 36 - t : 0; press = t < 33 ? 1 : 0; }
  else if (t >= 36 && t < 44) inset = Math.round((44 - t) / 8 * 6);
  S.base(Rz(-0.2));
  const x0 = -30 + inset, x1 = 30 - inset, z0 = 22 + inset * 0.5, z1 = 68 - inset;
  // 三分割の線
  for (let k = 1; k <= 2; k++) {
    const x = x0 + (x1 - x0) * k / 3, z = z0 + (z1 - z0) * k / 3;
    for (let v = z0 + 3; v < z1 - 4; v += 6) S.trail([x, 0, v], [x, 0, v + 3], "#5c74ac");
    for (let v = x0 + 3; v < x1 - 4; v += 6) S.trail([v, 0, z], [v + 3, 0, z], "#5c74ac");
  }
  // 四隅の厚い角枠
  for (const [x, sx] of [[x0, 1], [x1, -1]]) {
    for (const [z, sz] of [[z0, 1], [z1, -1]]) {
      S.box(x + sx * 7.5, 0, z + sz * 2.4, 7.5, 3.4, 2.4, frame);
      S.box(x + sx * 2.4, 0, z + sz * 7.5, 2.4, 3.4, 7.5, frame);
    }
  }
  // 中央のピント枠
  const lock = inset >= 6, mz = (z0 + z1) / 2, s = 10 - inset / 3;
  const fc = lock ? green : gold;
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      S.line([a * s, 0, mz + b * s], [a * (s - 5), 0, mz + b * s], lock ? "#74cf4e" : "#e8961c", 3);
      S.line([a * s, 0, mz + b * s], [a * s, 0, mz + b * (s - 5)], lock ? "#74cf4e" : "#e8961c", 3);
    }
  }
  S.ell(0, 0, mz, 1.8, 1.8, 1.8, fc);
  // 録画の印と電池
  S.ell(x0 + 12.5, 1, z1 - 12, 3.2, 3.2, 3.2, t % 24 < 16 ? red : redLo);
  S.box(x1 - 14, 0, z1 - 12, 5.6, 2, 3.4, frame, (x, y, z) => {
    if (y > 1 && Math.abs(z - z1 + 12) < 2.2 && Math.abs(x - x1 + 14) < 4.4) return x < x1 - 11.6 ? cell : dark;
    return frame;
  });
  S.box(x1 - 7.6, 0, z1 - 12, 1, 1.4, 1.6, frame);
  // 丸い撮影ボタン
  S.rod([0, -2, 9], [0, 3, 9], 10, 10, ring);
  S.rod([0, 3, 9], [0, press ? 4.6 : 7.5, 9], press ? 6 : 7.4, press ? 6 : 7, press ? redLo : red);
  if (!press) { S.glint([-3, 8, 13], "#ffffff"); S.glint([-3, 8, 13], "#ffffff", 1, 0); S.glint([-3, 8, 13], "#ffffff", 0, 1); }
  // ぱしゃっと白く光る
  if (flash > 0) {
    const r = flash * 3.8;
    for (let i = 0; i < 8; i++) {
      const a = i * TAU / 8, len = i % 2 ? r * 0.7 : r;
      S.slab([[Math.cos(a - 0.5) * r * 0.3, 5, mz + Math.sin(a - 0.5) * r * 0.3], [Math.cos(a) * len, 5, mz + Math.sin(a) * len], [Math.cos(a + 0.5) * r * 0.3, 5, mz + Math.sin(a + 0.5) * r * 0.3]], 1, pale);
    }
    S.ell(0, 5, mz, r * 0.4, 2, r * 0.4, white);
    if (flash > 3) for (let x = x0 + 6; x <= x1 - 6; x += 3) for (let z = z0 + 6; z <= z1 - 6; z += 3) S.glint([x, 0, z], "#ffffff");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return photo_mode_frame_iso;
},
function(){
const damage_direction_iso = (() => {
  // 被弾方向の赤い弧　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  const hexCache = {};
  function C(h) { return hexCache[h] || (hexCache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], posts = [], curM = null, curT = null, baseM = null;
  function frameM() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function frameT() { return baseM ? mv(baseM, curT || [0, 0, 0]) : curT || [0, 0, 0]; }
  function world(p) {
    const M = frameM();
    if (!M) return p;
    const v = mv(M, p), t = frameT();
    return [v[0] + t[0], v[1] + t[1], v[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = frameM(); o.t = frameT(); o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  const S = {
    base(M) { baseM = M; },
    // 以降の部品を pivot 中心に回して T だけ動かす
    xf(M, pivot, T) {
      if (!M && !T) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
      curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const b = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const b = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    slab(pts, th, mat, pat) { // 空間内の好きな向きの凸多角形に厚みをつけた板
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const m = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
      const d = n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let e = unit(cross(sub(q, p), n));
        if (e[0] * (m[0] - p[0]) + e[1] * (m[1] - p[1]) + e[2] * (m[2] - p[2]) > 0) e = [-e[0], -e[1], -e[2]];
        pl.push(e[0], e[1], e[2], e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様の座標は (横, 縦, aからの距離)
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]) || 1, w = unit(d);
      const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const m0 = curM, t0 = curT;
      curM = m0 ? mul(m0, R) : R;
      if (m0) { const q = mv(m0, a); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; } else curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, bias) { marks.push([world(a), world(b), C(c), bias === undefined ? 1.5 : bias]); }, // 立体に隠れる線
    dot(p, c, bias) { S.line(p, p, c, bias); },
    glint(p, c, dx, dy) { posts.push([0, world(p), C(c), 0, dx || 0, dy || 0]); }, // 輪郭のない光の粒
    trail(a, b, c) { posts.push([2, world(a), C(c), world(b), 0, 0]); },
    spark(p, r, c, dx, dy) { posts.push([1, world(p), C(c || "#ffffff"), r, dx || 0, dy || 0]); }
  };

  function scr(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (Math.abs(A) < 1e-9) { if (E > 0) return false; s = hi; }
      else if (A < 0) { // 傾きの急な円すい
        if (D < 0) s = hi;
        else {
          const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
          if (hi >= Math.max(sa, sb)) s = hi;
          else if (lo <= Math.min(sa, sb)) s = Math.min(hi, sa, sb);
          else return false;
        }
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const near = Math.max(sa, sb), far = Math.min(sa, sb);
        if (near < lo || far > hi) return false;
        s = Math.min(near, hi);
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      if (s === hi && x * x + y * y <= r * r + 1e-6) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; posts = []; curM = null; curT = null; baseM = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(b[0] - rx)), xb = Math.min(size - 2, Math.ceil(b[0] + rx));
      const ya = Math.max(1, Math.floor(b[1] - ry)), yb = Math.min(size - 2, Math.ceil(b[1] + ry));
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
    for (const m of marks) {
      const a = m[0], b = m[1], A = scr(a), B = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(A[0] + (B[0] - A[0]) * k), y = Math.floor(A[1] + (B[1] - A[1]) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + m[3];
        if (dv < dep[i]) continue;
        col[i] = lin[i] = m[2];
        if (!oid[i]) { dep[i] = dv; oid[i] = -1; }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
      }
    }
    for (const q of posts) {
      const p = scr(q[1]), x = Math.floor(p[0]) + q[4], y = Math.floor(p[1]) + q[5];
      if (q[0] === 0) put(x, y, q[2]);
      else if (q[0] === 1) {
        const r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[2] : WHITE;
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const e = scr(q[3]), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - p[0]), Math.abs(e[1] - p[1]))));
        for (let j = 0; j <= n; j++) put(Math.floor(p[0] + (e[0] - p[0]) * j / n), Math.floor(p[1] + (e[1] - p[1]) * j / n), q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 38.76, K = 0.62;

const stages = [["#ff5a48", 0.4], ["#e82c34", 0.5], ["#b01c2c", 0.5], ["#7c1424", 0.45]].map(q => ramp(q[0], q[1]));
const hot = ramp("#ff9a80", 0.35), idle = ramp("#dce4f2", 0.4), hitDot = ramp("#ec3d3c"), bar = ramp("#f4f8ff", 0.4), disc = ramp("#5e5e7c", 0.45), discHi = ramp("#8a8ea8", 0.4);

function build(t, S) {
  // 地面に寝かせた厚みのある三日月の弧
  const arc = (dir, age) => {
    if (age >= 30) return;
    const R = 37 - (age < 3 ? age - 2 : 0) * 1.6;
    const half = 0.8;
    const thick = age < 3 ? 12 : age < 14 ? 10 : 8;
    const m = age < 3 ? stages[0] : age < 14 ? stages[1] : age < 22 ? stages[2] : stages[3];
    const height = age < 3 ? 9 : age < 14 ? 7 : age < 22 ? 5 : 2.5;
    const n = 12;
    for (let i = 0; i < n; i++) {
      if (age >= 26 && i % 2) continue;
      const a0 = dir - half + i * 2 * half / n, a1 = a0 + 2 * half / n;
      const w = a => 1 + thick * Math.max(0, 1 - Math.pow((a - dir) / half, 2));
      const pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
      const k = 1 - Math.pow(((a0 + a1) / 2 - dir) / half, 2);
      S.vpr(0, 2 + height * k, [pt(a0, R), pt(a1, R), pt(a1, R - w(a1)), pt(a0, R - w(a0))], m, (x, y, z, nx, ny, nz) => {
        if (age >= 22 && (Math.floor(x / 2.4 + 80) + Math.floor(y / 2.4 + 80)) % 2) return null;
        if (nz > 0.5 && age < 14 && Math.hypot(x, y) > R - 3) return hot;
        return m;
      });
    }
    if (age < 8) {
      for (let k = -2; k <= 2; k++) {
        const a = dir + k * 0.22, r = 21 - age * 0.7, len = 6 - Math.abs(k);
        S.trail([Math.cos(a) * r, Math.sin(a) * r, 3], [Math.cos(a) * (r - len), Math.sin(a) * (r - len), 3], age < 3 ? "#ff7a62" : "#d02432");
      }
    }
  };
  // 右、左、後ろの順
  const dirs = [-Math.PI / 4, Math.PI * 3 / 4, Math.PI / 4];
  dirs.forEach((d, i) => arc(d, (t - i * 16 + N) % N));
  // 中央の点と照準
  const hit = t % 16 < 3;
  S.cyl(0, 0, 0, 2.4, 7, 6.4, disc, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x, y) > 5 ? discHi : disc));
  S.ell(0, 0, 7.5, 6, 6, 6, hit ? hitDot : idle);
  S.glint([-1, 2, 13], "#ffffff");
  S.glint([-1, 2, 13], "#ffffff", 1, 0);
  const g0 = hit ? 13 : 10.5;
  for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    S.box(a * (g0 + 4), b * (g0 + 4), 1.4, a ? 4.6 : 1.2, b ? 4.6 : 1.2, 1.4, bar);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return damage_direction_iso;
},
function(){
const department_store_iso = (() => {
  // 百貨店の本館　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.54;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.52), b, mix(b, LIGHT, 0.26), mix(b, LIGHT, 0.6)].map(pack);
  }
  const hexCache = {};
  function C(h) { return hexCache[h] || (hexCache[h] = pack(rgb(h))); }
  function flat(h) { const c = C(h); return [c, c, c, c, c]; }
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function mv(M, v) { return [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], M[3] * v[0] + M[4] * v[1] + M[5] * v[2], M[6] * v[0] + M[7] * v[1] + M[8] * v[2]]; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], posts = [], curM = null, curT = null, baseM = null;
  function frameM() { return baseM ? (curM ? mul(baseM, curM) : baseM) : curM; }
  function frameT() { return baseM ? mv(baseM, curT || [0, 0, 0]) : curT || [0, 0, 0]; }
  function world(p) {
    const M = frameM();
    if (!M) return p;
    const v = mv(M, p), t = frameT();
    return [v[0] + t[0], v[1] + t[1], v[2] + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = frameM(); o.t = frameT(); o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function polyPlanes(src, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < src.length; i++) { const p = src[i], q = src[(i + 1) % src.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const pts = area < 0 ? src.slice().reverse() : src, out = [];
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  function bounds(pts) {
    const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < a[i]) a[i] = p[i]; if (p[i] > b[i]) b[i] = p[i]; }
    return [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2];
  }
  const S = {
    base(M) { baseM = M; },
    // 以降の部品を pivot 中心に回して T だけ動かす
    xf(M, pivot, T) {
      if (!M && !T) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = mv(m, p);
      curM = m; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const b = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向に厚みを持つ板（pts は xz）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const b = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c: b[0], r: b[1], mat, pat });
    },
    slab(pts, th, mat, pat) { // 空間内の好きな向きの凸多角形に厚みをつけた板
      const n = unit(cross(sub(pts[1], pts[0]), sub(pts[2], pts[0])));
      const m = [0, 0, 0];
      for (const p of pts) for (let i = 0; i < 3; i++) m[i] += p[i] / pts.length;
      const d = n[0] * pts[0][0] + n[1] * pts[0][1] + n[2] * pts[0][2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        let e = unit(cross(sub(q, p), n));
        if (e[0] * (m[0] - p[0]) + e[1] * (m[1] - p[1]) + e[2] * (m[2] - p[2]) > 0) e = [-e[0], -e[1], -e[2]];
        pl.push(e[0], e[1], e[2], e[0] * p[0] + e[1] * p[1] + e[2] * p[2]);
      }
      const b = bounds(pts);
      add(0, { pl, c: b[0], r: b[1] + th, mat, pat });
    },
    poly(planes, c, r, mat, pat) { add(0, { pl: planes, c, r, mat, pat }); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ丸棒。模様の座標は (横, 縦, aからの距離)
      const d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]) || 1, w = unit(d);
      const u = Math.abs(w[2]) > 0.999 ? [1, 0, 0] : unit(cross([0, 0, 1], w)), v = cross(w, u);
      const R = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const m0 = curM, t0 = curT;
      curM = m0 ? mul(m0, R) : R;
      if (m0) { const q = mv(m0, a); curT = [q[0] + t0[0], q[1] + t0[1], q[2] + t0[2]]; } else curT = a;
      S.cyl(0, 0, 0, l, r0, r1, mat, pat);
      curM = m0; curT = t0;
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（管・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const d = sub(pts[i + 1], pts[i]), l = Math.hypot(d[0], d[1], d[2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    line(a, b, c, bias) { marks.push([world(a), world(b), C(c), bias === undefined ? 1.5 : bias]); }, // 立体に隠れる線
    dot(p, c, bias) { S.line(p, p, c, bias); },
    glint(p, c, dx, dy) { posts.push([0, world(p), C(c), 0, dx || 0, dy || 0]); }, // 輪郭のない光の粒
    trail(a, b, c) { posts.push([2, world(a), C(c), world(b), 0, 0]); },
    spark(p, r, c, dx, dy) { posts.push([1, world(p), C(c || "#ffffff"), r, dx || 0, dy || 0]); }
  };

  function scr(p) { return [OX + K * (p[0] - p[1]), OY + K * ((p[0] + p[1]) * 0.5 - p[2])]; }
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, E = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * E;
      let lo = -1e9, hi = 1e9;
      if (Math.abs(dz) > 1e-9) {
        const za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
        lo = Math.min(za, zb); hi = Math.max(za, zb);
      } else if (oz < q[2] || oz > q[3]) return false;
      if (Math.abs(A) < 1e-9) { if (E > 0) return false; s = hi; }
      else if (A < 0) { // 傾きの急な円すい
        if (D < 0) s = hi;
        else {
          const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
          if (hi >= Math.max(sa, sb)) s = hi;
          else if (lo <= Math.min(sa, sb)) s = Math.min(hi, sa, sb);
          else return false;
        }
      } else {
        if (D < 0) return false;
        const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
        const near = Math.max(sa, sb), far = Math.min(sa, sb);
        if (near < lo || far > hi) return false;
        s = Math.min(near, hi);
      }
      const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
      if (s === hi && x * x + y * y <= r * r + 1e-6) { hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else { const l = Math.hypot(x, y, kk * r) || 1; hnx = x / l; hny = y / l; hnz = -kk * r / l; }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, E = x * x + y * y + z * z - 1, D = B * B - A * E;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function put(x, y, c) { if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = c; }
  function render(t) {
    prims = []; marks = []; posts = []; curM = null; curT = null; baseM = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const b = scr(p.bc), rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(b[0] - rx)), xb = Math.min(size - 2, Math.ceil(b[0] + rx));
      const ya = Math.max(1, Math.floor(b[1] - ry)), yb = Math.min(size - 2, Math.ceil(b[1] + ry));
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
    for (const m of marks) {
      const a = m[0], b = m[1], A = scr(a), B = scr(b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(B[0] - A[0]), Math.abs(B[1] - A[1]))));
      for (let j = 0; j <= n; j++) {
        const k = j / n, x = Math.floor(A[0] + (B[0] - A[0]) * k), y = Math.floor(A[1] + (B[1] - A[1]) * k);
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
        const i = y * size + x, dv = a[0] + a[1] + a[2] + (b[0] + b[1] + b[2] - a[0] - a[1] - a[2]) * k + m[3];
        if (dv < dep[i]) continue;
        col[i] = lin[i] = m[2];
        if (!oid[i]) { dep[i] = dv; oid[i] = -1; }
      }
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 7;
        px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = (x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size]) ? OUT : 0;
      }
    }
    for (const q of posts) {
      const p = scr(q[1]), x = Math.floor(p[0]) + q[4], y = Math.floor(p[1]) + q[5];
      if (q[0] === 0) put(x, y, q[2]);
      else if (q[0] === 1) {
        const r = q[3];
        for (let k = -r; k <= r; k++) {
          const c = Math.abs(k) === r && r > 1 ? q[2] : WHITE;
          put(x + k, y, c); put(x, y + k, c);
        }
      } else {
        const e = scr(q[3]), n = Math.max(1, Math.ceil(Math.max(Math.abs(e[0] - p[0]), Math.abs(e[1] - p[1]))));
        for (let j = 0; j <= n; j++) put(Math.floor(p[0] + (e[0] - p[0]) * j / n), Math.floor(p[1] + (e[1] - p[1]) * j / n), q[2]);
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40.69, OY = 54.49, K = 0.69;

const stone = ramp("#d8bc9c", 0.45), stoneHi = ramp("#eed8b8", 0.35), stoneLo = ramp("#b4947c", 0.5), joint = ramp("#c4a688", 0.5);
const lit = flat("#ffd456"), litHi = flat("#fff6b0"), litLo = flat("#f48a25"), unlit = flat("#3b5a94"), unlitHi = flat("#8fd0ff"), bar = flat("#1c2f6b"), barLit = flat("#b4621c");
const soft = h => { const r = ramp(h, 0.5); return [r[0], r[1], r[1], r[2], r[2]]; };
const awn = soft("#c81c2c"), awnHi = soft("#f4604c"), wood = ramp("#733828", 0.45), gold = ramp("#ffcb3d", 0.45), face = flat("#fffaf0");
const pave = ramp("#8a8ea8", 0.45), pole = ramp("#b9c0d4", 0.4), dark = flat("#251728"), green = flat("#3aa845"), blueG = flat("#3b7ddd"), redG = flat("#ec3d3c"), warm = flat("#ffe9a8");

function build(t, S) {
  const order = Math.floor(t / 4) % 12;
  // 窓1枚の絵（a=横, h=下からの高さ）
  const pane = (a, h, w, tall, idx) => {
    const on = idx <= order && order < 11;
    if (Math.abs(a) > w || h < 0 || h > tall || (h > tall - 1.6 && Math.abs(a) > w - 1.4)) return null;
    if (Math.abs(a) < 0.55) return on ? barLit : bar;
    if (on) return h > tall - 3 ? litHi : h < 2 ? litLo : lit;
    return Math.abs(a + w * 0.4 - (h - tall * 0.6) * 0.6) < 0.7 ? unlitHi : unlit;
  };
  const courses = (a, z, base) => ((z % 5) < 0.9 && ((a + 80) % 9) < 6 ? joint : base);
  // 歩道
  S.box(0, 1, 1.2, 31, 19, 1.2, pave);
  // 両翼の本体（正面は左面、側面は右面）
  S.box(0, 0, 19, 26, 11, 17, stone, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return stoneLo;
    if (ny > 0.5) {
      for (const [i, cx] of [[0, -20.5], [1, -13], [5, 13], [6, 20.5]]) {
        const up = pane(x - cx, z - 24, 2.7, 9, i);
        if (up) return up;
        const mid = pane(x - cx, z - 16, 2.7, 6, i < 2 ? i + 7 : i + 4);
        if (mid) return mid;
      }
      if (Math.abs(Math.abs(x) - 18) < 9 && z > 3 && z < 11) {
        const c = x < 0 ? redG : green, a = Math.abs(x) - 18;
        if (Math.hypot(a + 2, z - 7.4) < 1.7 || (Math.abs(a + 2) < 1.2 && z < 7)) return c;
        if (Math.abs(a - 3) < 1.5 && z < 6.4) return blueG;
        return z < 4.4 ? wood : warm;
      }
    }
    if (nx > 0.5) {
      for (const [i, cy] of [[9, -5], [10, 4]]) {
        const up = pane(y - cy, z - 23, 2.6, 9, i);
        if (up) return up;
        const mid = pane(y - cy, z - 8, 2.6, 9, i - 2);
        if (mid) return mid;
      }
    }
    return courses(nx > 0.5 ? y : x, z, stone);
  });
  S.box(0, 0, 36.8, 27.4, 12.4, 1.4, stoneHi);
  // 中央の塔屋
  S.box(0, 2, 24, 10, 12, 22, stoneHi, (x, y, z, nx, ny) => {
    if (ny > 0.5) {
      for (const [i, cx] of [[2, -6], [3, 0], [4, 6]]) {
        const w = pane(x - cx, z - 17, 2.2, 11, i);
        if (w) return w;
      }
      if (Math.abs(x) < 6 && z < 13) {
        if (Math.abs(x) < 0.6 || Math.abs(x) > 5 || z > 11.8) return wood;
        return Math.abs(z - 7) < 0.8 && Math.abs(x) < 2.2 ? dark : z > 9.6 ? litHi : lit;
      }
    }
    return courses(nx > 0.5 ? y : x, z, stoneHi);
  });
  S.box(0, 2, 46.8, 11.4, 13.4, 1.2, stoneHi);
  S.fpr(-10, 15, [[-11, 48], [11, 48], [0, 57]], stone, (x, y, z, nx, ny, nz) => (nz > 0.4 ? stoneLo : stone));
  // 丸時計
  const cz = 40;
  S.rod([0, 13, cz], [0, 15.4, cz], 6.8, 6.8, gold);
  S.rod([0, 15.4, cz], [0, 16, cz], 5, 5, face);
  for (const [a, b] of [[0, -4], [4, 0], [0, 4], [-4, 0]]) S.dot([a, 16.2, cz + b], "#5e5e7c", 3);
  const m = t * TAU / N - Math.PI / 2;
  S.line([0, 16.2, cz], [Math.cos(m) * 3.8, 16.2, cz - Math.sin(m) * 3.8], "#251728", 4);
  S.line([0, 16.2, cz], [-2.2, 16.2, cz + 1.2], "#251728", 4);
  // 赤い日よけ
  const awning = (a, b, y) => S.slab([[a, y, 15.5], [b, y, 15.5], [b, y + 6, 11.5], [a, y + 6, 11.5]], 1.4, awn, (x, q, z) => (Math.floor((x + 80) / 3) % 2 ? awnHi : awn));
  awning(-26, -11, 11);
  awning(11, 26, 11);
  awning(-8, 8, 14);
  // 旗
  const wv = Math.sin(t * TAU / 16) * 2;
  S.rod([0, 3, 55], [0, 3, 68], 0.9, 0.9, pole);
  S.slab([[1, 3, 68], [13, 3 + wv, 67], [13, 3 + wv, 61], [1, 3, 61]], 1.4, awn);
  if (order >= 9 && order < 11) {
    S.spark([-24, 4, 52], 2, "#ffcb3d");
    S.spark([22, -6, 52], t % 4 < 2 ? 3 : 2, "#ffcb3d");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return department_store_iso;
},
function(){
const gerbera_iso = (() => {
  // 大輪のガーベラ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40.5, OY = 71, K = 0.985, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const petal = ramp("#fb8415", 0.45), petalIn = ramp("#ffab2c", 0.42), petalTop = ramp("#f46a12", 0.45);
  const green = ramp("#3f8f3d"), eye = ramp("#eeb01e"), seed = flat("#a35f0e"), seedHi = flat("#fff58a"), core = ramp("#8a4a10");

  function build(t, S) {
    const ph = t * TAU / N, sway = 1.4 * Math.sin(ph);
    const nv = unit([0.42, 0.52, 0.74]), e1 = unit([1, -0.8, 0]), e2 = unit(cross(nv, e1));
    const C = [sway * 0.7, -sway * 0.6, 40];
    const at = (a, r, up) => vadd(C, vadd(vadd(vmul(e1, Math.cos(a) * r), vmul(e2, Math.sin(a) * r)), vmul(nv, up)));
    S.curve([0, 0, 0], [3, -3, 22], vadd(C, vmul(nv, -3)), 2.8, 2.4, green);
    for (const d of [-1, 1]) {
      const tip = [d * 18, -d * 13, 9 + Math.sin(ph + d)];
      S.leaf([d, -d, 3], tip, 6.5, 2, green, null, [0.2, 0.2, 0.95]);
      S.wire([d * 3, -d * 2, 7], [d * 14, -d * 10, 11 + Math.sin(ph + d)], green[1]);
    }
    const ring = (n, len, off, mat, wid, lag, up) => {
      for (let i = 0; i < n; i++) {
        const a = i * TAU / n + off, l = len * (0.86 + 0.14 * Math.sin(ph - i * TAU / n + lag));
        S.leaf(at(a, 3, up * 0.4), at(a, l, up), wid, 1.1, mat, null, nv);
      }
    };
    ring(17, 22, 0.1, petal, 2.6, 0, 0);
    ring(13, 16.5, 0.32, petalIn, 2.4, 1.6, 4);
    ring(10, 11.5, 0.05, petalTop, 1.9, 3.2, 7);
    const r = 6 + 1.1 * Math.sin(ph), top = vadd(C, vmul(nv, 7));
    S.ell(top[0], top[1], top[2], r, r, r * 0.7, eye);
    for (let i = 0; i < 16; i++) {
      const rr = r * 0.85 * Math.sqrt((i + 0.5) / 16), a = i * 2.4;
      S.mark(at(a, rr, 7 + r * 0.6), i % 2 ? seed[0] : seedHi[0], 1, 1, 9);
    }
    S.mark(at(0, 0, 8 + r * 0.7), core[2], 2, 2, 9);
    if (t % 24 < 6) S.spark(at(2.4, 24, 6), t % 24 < 3 ? 1 : 2, flat("#fff6c0")[0], flat("#ffd070")[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gerbera_iso;
},
function(){
const bougainvillea_iso = (() => {
  // 白壁のブーゲンビリア　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 47.7, OY = 58.6, K = 0.906, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wall = ramp("#e6e4ee", 0.4), stone = ramp("#c0c2d6", 0.42), blue = ramp("#2b5f9e"), frameC = ramp("#8fc4ee", 0.45);
  const sill = ramp("#b9684a"), wood = ramp("#6e4430"), leafC = ramp("#3f8a46");
  const bractA = ramp("#d4218f", 0.45), bractB = ramp("#f24aa6", 0.45), bractC = ramp("#a8147a", 0.5);
  const heart = flat("#fff3b0"), seam = flat("#cfd0e0");

  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 21, 15, 10, 21, wall, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        const u = x - 3, v = z - 20;
        if (Math.abs(u) < 5.5 && v > -8 && v < 6 + Math.sqrt(Math.max(0, 30 - u * u))) {
          if (Math.abs(u) > 4.2 || Math.abs(u) < 0.6 || Math.abs(v - 1) < 0.6) return frameC;
          return blue;
        }
        return (Math.floor(x * 3 + z * 7) % 29) === 0 ? stone : wall;
      }
      return nx > 0.5 && (Math.floor(y + z * 3) % 13) === 0 ? stone : wall;
    });
    S.box(0, 0, 1.6, 17, 12, 1.6, stone);
    S.box(3, 11, 11, 7.5, 1.6, 1.4, sill);
    S.path([[15, 9, 40], [4, 11, 45], [-9, 12, 43], [-15, 12, 31], [-16, 12, 17], [-14, 12, 6]], 1.7, 0.9, wood);
    const CL = [
      [-13, 9, 45], [-7, 11, 47], [-1, 8, 46], [6, 10, 46], [12, 8, 44], [-15, 3, 44], [-6, 0, 45], [3, -2, 44], [10, 1, 44],
      [-15, 12, 38], [-8, 12, 40], [-1, 12, 41], [8, 12, 40], [14, 11, 38], [-17, 12, 31], [-11, 13, 33], [-18, 11, 23], [-13, 13, 24],
      [-16, 13, 15], [-11, 12, 17], [-15, 12, 8], [15, 6, 41]
    ];
    for (let i = 0; i < 16; i++) {
      const c = CL[(i * 7 + 2) % CL.length], dx = Math.sin(ph + c[2] * 0.14);
      S.ell(c[0] + dx - 1, c[1] - 0.5, c[2] - 2, 4.2, 3, 2.4, leafC);
    }
    CL.forEach((c, i) => {
      const dx = Math.sin(ph + c[2] * 0.14) * 1.4, p = [c[0] + dx, c[1] + 0.8, c[2] + Math.sin(ph * 2 + i) * 0.6];
      const mat = [bractA, bractB, bractC][i % 3], s = i % 3 === 0 ? 3.3 : 2.9, rot = i * 1.7 + Math.sin(ph + i) * 0.2;
      for (let k = 0; k < 3; k++) {
        const a = rot + k * TAU / 3;
        S.ell(p[0] + Math.cos(a) * s * 0.7, p[1] - Math.cos(a) * s * 0.3 + Math.sin(a) * 0.8, p[2] + Math.sin(a) * s * 0.75, s * 0.85, s * 0.8, s * 0.7, mat);
      }
      S.mark([p[0] + 1.5, p[1] + 1.5, p[2] + 1], heart[0], 2, 1, 5);
    });
    for (let k = 0; k < 4; k++) {
      const q = ((t + k * 13) % N) / N, st = [[-8, 14, 38], [-15, 15, 32], [8, 14, 40], [-18, 14, 22]][k];
      const x = st[0] - q * 4 + Math.sin(q * TAU * 2) * 3, y = st[1] + q * 5, z = Math.max(2, st[2] - q * [34, 29, 38, 20][k]);
      S.ell(x, y, z, 2.3, 1.8, 1.2, k % 2 ? bractA : bractB);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bougainvillea_iso;
},
function(){
const chestnut_burr_iso = (() => {
  // はじける栗のいが　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 49.4, K = 0.985, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const nutC = ramp("#8a3a18"), nutBase = ramp("#dbb47e", 0.45), stemC = ramp("#6a4128"), leafC = ramp("#55a046");
  const G = ["#4b7d28", "#2f5a22", "#d4ea72"], B = ["#a86420", "#5e3214", "#f0bc52"];
  const inner = ramp("#b99458", 0.55), rimC = ramp("#f4e2b0", 0.4), dust = flat("#f0dca4");

  function build(t, S) {
    const q = (t + 24) % N;
    const ripe = q < 8 ? 0 : q < 18 ? (q - 8) / 10 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const open = q < 12 ? 0 : q < 20 ? (q - 12) / 8 : q < 40 ? 1 : 1 - (q - 40) / 8;
    const shell = ramp(hmix(G[0], B[0], ripe)), shade2 = ramp(hmix(G[1], B[1], ripe)), tip = ramp(hmix(G[2], B[2], ripe), 0.45);
    const sh = q >= 8 && q < 14 ? Math.round(Math.sin(q * TAU / 8)) : 0;
    const c = [sh * 0.7, -sh * 0.7, 18], e1 = unit([1, -1, 0]), fw = unit([1, 1, 0]);
    const hole = (x, y, z) => { // 手前側の裂け目
      const dx = x - c[0], dy = y - c[1], dz = z - c[2];
      const u = (dx - dy) * 0.707, f = (dx + dy) * 0.707;
      if (f + dz * 0.45 < 6 || dz > 9) return 9;
      const w = open * 9 * Math.max(0.15, Math.min(1, (dz + 17) / 20));
      return Math.abs(u) - w + (((u + dz) % 3) < 1 ? 0.6 : 0);
    };
    S.ell(c[0], c[1], c[2], 16, 16, 15, shell, (x, y, z) => {
      const h = hole(x, y, z);
      if (open > 0 && h < 0) return null;
      if (open > 0 && h < 1.8) return rimC;
      return (Math.floor(x * 1.3 + 90) + Math.floor(y * 1.1 + 90) + Math.floor(z * 1.7)) % 5 < 2 ? shade2 : shell;
    });
    if (open > 0) S.ell(c[0], c[1], c[2], 12.6, 12.6, 12, inner);
    for (let i = 0; i < 84; i++) {
      const zz = 1 - 2 * (i + 0.5) / 84, rr = Math.sqrt(1 - zz * zz), a = i * 2.399963;
      const n = [Math.cos(a) * rr, Math.sin(a) * rr, zz];
      if (zz < -0.8 || (open > 0 && hole(c[0] + n[0] * 16, c[1] + n[1] * 16, c[2] + n[2] * 15) < 1.5)) continue;
      const len = 20.5 + (i % 3) * 1.4;
      S.rod(vadd(c, vmul(n, 14.5)), vadd(c, vmul(n, len)), 1.05, 0.45, i % 3 ? shell : shade2, null, true);
      S.mark(vadd(c, vmul(n, len)), tip[2], 1, 1, 2);
    }
    S.curve([c[0], c[1], 33], [c[0] + 1, c[1] - 3, 40], [c[0] + 9, c[1] - 9, 41], 1.9, 1.4, stemC);
    S.leaf([c[0] + 2, c[1] - 4, 36], [c[0] + 18, c[1] - 12, 35], 6, 1.6, leafC);
    S.wire([c[0] + 3, c[1] - 4, 39], [c[0] + 16, c[1] - 11, 37], leafC[1]);
    const nut = (p, tilt) => {
      S.ell(p[0], p[1], p[2], 5.6, 5.6, 6.6, nutC, (x, y, z) => (z - p[2] < -2.8 ? nutBase : nutC));
      S.rod([p[0], p[1], p[2] + 5.5], [p[0] + tilt * 2, p[1] - tilt * 2, p[2] + 8.2], 1.4, 0.4, nutBase);
      S.mark([p[0] + 2, p[1] + 5, p[2] + 3], flat("#ffd9a0")[0], 1, 3, 4);
    };
    if (open > 0.3) {
      const front = (u, f, z) => vadd(c, vadd(vadd(vmul(e1, u), vmul(fw, f)), [0, 0, z]));
      nut(front(-6.5, 11.5, 0), -0.6);
      nut(front(6.5, 11.5, 0), 0.6);
      let dz = 0, k = 0;
      if (q >= 24 && q < 34) { k = (q - 24) / 10; dz = k * k * 18; }
      else if (q >= 34 && q < 40) { k = 1; dz = 18 - [0, 3, 4, 3, 1, 0][q - 34]; }
      if (q < 40) nut(front(k * 4, 14 + k * 7, -7 - dz * 0.72), k);
    }
    if (q >= 34 && q < 37) for (const d of [-1, 1]) S.spark(vadd(c, [13 + d * (7 + q - 34), 13 - d * (7 + q - 34), -18]), 1, dust[0]);
    if (q >= 20 && q < 26) S.spark(vadd(c, [2, 14, 7]), q % 2 + 1, flat("#fff6d0")[0], flat("#ffd070")[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chestnut_burr_iso;
},
function(){
const gladius_sword_iso = (() => {
  // 剣闘の短剣グラディウス　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 12.8, OY = 68.2, K = 0.971, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const steel = ramp("#98a8c8"), steelHi = ramp("#c4d4ea", 0.45), steelDk = ramp("#6d7aa2"), shine = flat("#ffffff"), shine2 = flat("#dff6ff");
  const wood = ramp("#964a22"), hide = ramp("#a43c22"), strap = ramp("#76281c"), strapHi = ramp("#f08c48"), gold = ramp("#ffcb3d", 0.5);

  function build(t, S) {
    const q = (t + 10) % N, sweep = q < 24 ? 20 + q * 2.4 : -99;
    const tight = t % 24 < 5 ? [0, 0.6, 0.8, 0.5, 0.2][t % 24] : 0;
    const U = unit([0.22, -0.68, 0.7]), V = unit(cross([0.5, 0.72, 0.48], U)), W = cross(U, V);
    S.xf(basis(U, V, W));
    const blade = (mat) => (u, v, w) => {
      const d = u - sweep + v * 0.6;
      if (Math.abs(d) < 2) return shine;
      if (Math.abs(d + 4) < 1) return shine2;
      return Math.abs(v) < 0.8 && u < 60 ? shine2 : mat;
    };
    const half = (s, mat) => {
      S.vpr(-2, 2, [[23, 0], [23, 5 * s], [27, 7 * s], [48, 5.6 * s], [48, 0]], mat, blade(mat));
      S.vpr(-2, 2, [[48, 0], [48, 5.6 * s], [56, 6.4 * s], [69, 0]], mat, blade(mat));
    };
    half(1, V[2] > 0 ? steelHi : steelDk);
    half(-1, V[2] > 0 ? steelDk : steelHi);
    const r = 3.3 - tight * 0.7;
    S.rod([8, 0, 0], [21, 0, 0], r, r, hide, (x, y, z) => (z % 3 < 1.1 ? (tight > 0.4 ? strapHi : strap) : hide));
    S.box(22.5, 0, 0, 3, 9.5, 4, wood);
    S.ell(22.5, 0, 3.6, 2.4, 2.4, 2, gold);
    S.ell(3, 0, 0, 6.2, 6.4, 6, wood, (x, y, z) => (Math.abs(x - 3 - y * 0.3) < 0.7 ? strap : wood));
    S.ball([-3.8, 0, 0], 2.2, gold);
    if (q >= 17 && q < 25) S.spark([66, 0, 2], [1, 2, 3, 4, 3, 3, 2, 1][q - 17], shine[0], flat("#9fe0ff")[0]);
    if (q >= 30 && q < 36) S.spark([36, -4, 3], 1, shine[0]);
    S.xf(null);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gladius_sword_iso;
},
function(){
const sasumata_iso = (() => {
  // 捕り物のさすまた　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 15.8, OY = 65.4, K = 0.781, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  function hmix(a, b, k) { return "#" + mix(rgb(a), rgb(b), k).map(v => (256 + Math.round(v)).toString(16).slice(1)).join(""); }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）。影は紫寄り、光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.28), mix(b, LIGHT, 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function vadd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vsub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vmul(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function unit(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function basis(x, y, z) { return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2]]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], curM = null, curT = null;
  function add(k, o, M, t) {
    o.k = k; o.M = M; o.t = t; o.id = prims.length + 1;
    o.bc = M ? vadd(app(M, o.c), t) : o.c;
    prims.push(o);
  }
  function world(p) { return curM ? vadd(app(curM, p), curT) : p; }
  function screen(p) { const w = world(p); return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]]; }
  function local(k, o, Ml, a) { // 部品ごとの向き Ml・位置 a を、グループの向きに重ねる
    add(k, o, curM ? mul(curM, Ml) : Ml, world(a));
  }
  function planes2d(pts, ai, bi) {
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l;
      const n = [0, 0, 0]; n[ai] = a; n[bi] = b;
      out.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
    }
    return out;
  }
  function prism(pts, ai, bi, ci, c0, c1, mat, pat) {
    const pl = planes2d(pts, ai, bi), up = [0, 0, 0], dn = [0, 0, 0];
    up[ci] = 1; dn[ci] = -1;
    pl.push(up[0], up[1], up[2], c1, dn[0], dn[1], dn[2], -c0);
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) {
      lo[ai] = Math.min(lo[ai], p[0]); hi[ai] = Math.max(hi[ai], p[0]);
      lo[bi] = Math.min(lo[bi], p[1]); hi[bi] = Math.max(hi[bi], p[1]);
    }
    lo[ci] = c0; hi[ci] = c1;
    add(0, { pl, c: vmul(vadd(lo, hi), 0.5), r: Math.hypot(...vsub(hi, lo)) / 2, mat, pat }, curM, curT);
  }

  const S = {
    xf(M, pivot, move) { // 以降の部品を pivot まわりに回して move だけ動かす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0];
      curM = M; curT = vadd(vsub(p, app(M, p)), move || [0, 0, 0]);
    },
    box(x, y, z, hx, hy, hz, mat, pat) { prism([[x - hx, y - hy], [x + hx, y - hy], [x + hx, y + hy], [x - hx, y + hy]], 0, 1, 2, z - hz, z + hz, mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(pts, 0, 1, 2, z0, z1, mat, pat); }, // 上へ伸びる柱（xy多角形）
    fpr(y0, y1, pts, mat, pat) { prism(pts, 0, 2, 1, y0, y1, mat, pat); }, // 奥行きのある板（xz多角形）
    cyl(x, y, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [x, y, (z0 + z1) / 2], q: [x, y, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat }, curM, curT);
    },
    ell(x, y, z, rx, ry, rz, mat, pat) { add(2, { c: [x, y, z], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }, curM, curT); },
    ball(p, r, mat, pat) { S.ell(p[0], p[1], p[2], r, r, r, mat, pat); },
    rod(a, b, r0, r1, mat, pat, open) { // 2点を結ぶ円柱（open でなければ端を丸める）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]);
      if (len < 0.05) { S.ball(a, r0, mat, pat); return; }
      const w = vmul(d, 1 / len), u = unit(cross(Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0], w)), v = cross(w, u);
      local(1, { c: [0, 0, len / 2], q: [0, 0, 0, len, r0, (r1 - r0) / len], r: Math.hypot(Math.max(r0, r1), len / 2), mat, pat }, basis(u, v, w), a);
      if (!open) { S.ball(a, r0, mat, pat); S.ball(b, r1, mat, pat); }
    },
    path(pts, r0, r1, mat, pat) {
      const n = pts.length - 1;
      for (let i = 0; i < n; i++) S.rod(pts[i], pts[i + 1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, mat, pat);
    },
    curve(a, b, c, r0, r1, mat, pat, n) { // 2次曲線の管
      const m = n || 6, pts = [];
      for (let i = 0; i <= m; i++) {
        const k = i / m, u = 1 - k;
        pts.push([0, 1, 2].map(j => u * u * a[j] + 2 * u * k * b[j] + k * k * c[j]));
      }
      S.path(pts, r0, r1, mat, pat);
    },
    leaf(a, b, wid, th, mat, pat, up) { // a から b へ伸びる平たい楕円体（花弁・羽・葉）
      const d = vsub(b, a), len = Math.hypot(d[0], d[1], d[2]) || 1, w = vmul(d, 1 / len);
      const n = up || [0.4, 0.4, 0.82], k = n[0] * w[0] + n[1] * w[1] + n[2] * w[2];
      const y = unit(vsub(n, vmul(w, k))), x = cross(y, w);
      local(2, { c: [0, 0, len / 2], e: [wid, th, len / 2], r: Math.max(wid, th, len / 2), mat, pat }, basis(x, y, w), a);
    },
    // ここから下は立体の上に重ねるドット（座標は立体と同じ）
    mark(p, c, w, h, lift) { // 目や模様。手前に隠れていれば描かない
      const s = screen(p), d = s[2] + (lift === undefined ? 4 : lift);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) over.push([s[0] + i, s[1] + j, c, d]);
    },
    wire(p, q, c, free) { // 線
      const a = screen(p), b = screen(q), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
      for (let i = 0; i <= n; i++) over.push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c, free ? 1e9 : a[2] + (b[2] - a[2]) * i / n + 4]);
    },
    dot(p, c, dx, dy) { const s = screen(p); over.push([s[0] + (dx || 0), s[1] + (dy || 0), c, 1e9]); },
    spark(p, r, c1, c2) {
      const s = screen(p), a = c1 || flat("#ffffff")[0], b = c2 || a;
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? b : a;
        over.push([s[0] + k, s[1], c, 1e9], [s[0], s[1] + k, c, 1e9]);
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
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (Math.abs(A) < 1e-9 || (A > 0 && D < 0)) return false;
      const sq = Math.sqrt(Math.max(0, D));
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      let cap, side;
      if (A > 0) {
        const sa = (-B - sq) / A, sb = (-B + sq) / A, lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if (cap ? zb < lo : sb < lo) return false;
      } else {
        side = (-B + sq) / A;
        cap = D < 0 || zb <= side || zb >= (-B - sq) / A;
        if (!cap && side < za) return false;
      }
      if (cap) {
        s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1;
      } else {
        s = side;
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

  function render(t) {
    prims = []; over = []; curM = null; curT = null;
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
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz);
            if (!r) continue;
          }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目に濃い線、外周に輪郭線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const l = x > 0 ? i - 1 : i, r = x < size - 1 ? i + 1 : i, u = y > 0 ? i - size : i, d = y < size - 1 ? i + size : i;
        if (col[i]) {
          const z = dep[i] + 6, id = oid[i];
          px[i] = (oid[l] !== id && dep[l] > z) || (oid[r] !== id && dep[r] > z) || (oid[u] !== id && dep[u] > z) || (oid[d] !== id && dep[d] > z) ? lin[i] : col[i];
        } else px[i] = col[l] || col[r] || col[u] || col[d] ? OUT : 0;
      }
    }
    for (const q of over) {
      const x = q[0], y = q[1];
      if (x < 2 || y < 2 || x > size - 3 || y > size - 3) continue;
      if (q[3] >= dep[y * size + x]) px[y * size + x] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const pole = ramp("#964a22"), band = ramp("#e8c070", 0.45), iron = ramp("#7f8cac"), ironTip = ramp("#b4c2da", 0.45);
  const tas = ramp("#d82c30", 0.5), tasB = ramp("#ff5a48", 0.45), gold = ramp("#ffcb3d", 0.5), wind = flat("#c4d4ea");

  function build(t, S) {
    const q = t % 24;
    const d = [3, 3, 3, 3, 3, 2.5, 2, 1.5, 1, 0.5, 0, -0.5, -1, -1.5, -2, -2.5, -3, -3, -3, -3, -2, 0, 1.5, 2.5][q] * 1.2;
    const U = unit([0.16, -0.7, 0.68]), V = unit(cross([0.56, 0.6, 0.48], U)), W = cross(U, V);
    const P = (u, v, w) => vadd(vadd(vmul(U, u + d), vmul(V, v)), vmul(W, w || 0));
    S.rod(P(-2, 0), P(43, 0), 2.4, 2.4, pole);
    for (const u of [1, 13, 17, 21]) S.rod(P(u, 0), P(u + 1.8, 0), 3, 3, band, null, true);
    S.rod(P(-4, 0), P(0, 0), 3.2, 3.2, iron);
    S.path([P(61, -11), P(51, -11), P(45, -8), P(43, 0), P(45, 8), P(51, 11), P(61, 11)], 2.5, 2.5, iron);
    for (const s of [-1, 1]) {
      S.rod(P(61, s * 11), P(67, s * 9.5), 2.3, 0.5, ironTip);
      S.rod(P(53, s * 11), P(49, s * 16.5), 1.6, 0.5, ironTip);
      S.rod(P(58, s * 11), P(55, s * 15.5), 1.3, 0.4, ironTip);
    }
    S.rod(P(36, 0), P(44, 0), 3.4, 3.4, iron);
    const fast = q >= 20 || q < 5;
    for (let i = 0; i < 4; i++) {
      const w = Math.sin(t * TAU / 8 + i * 1.7) * (fast ? 1.4 : 2.4);
      const a = P(38, 0, 1 + i * 0.6), b = vadd(P(30 - i, 2 + i * 1.4, 4), [w, w * 0.4, -3]);
      const c = vadd(P((fast ? 20 : 29) + i * 2, 3 + i * 2, 4), [-w, w, -(fast ? 5 : 13) - i]);
      S.curve(a, b, c, 1.8, 0.7, i % 2 ? tasB : tas);
    }
    S.ball(P(38, 0, 1.6), 3.4, gold);
    if (q < 7) {
      S.spark(P(q < 4 ? 65 : 56, q < 4 ? -10 : 11, 2), [3, 4, 3, 2, 2, 1, 1][q], flat("#ffffff")[0], flat("#9fe0ff")[0]);
      if (q < 4) S.spark(P(46, -7, 3), 1);
    }
    if (q >= 22 || q < 3) for (const [u, v] of [[16, -8], [26, -11], [6, -7]]) S.wire(P(u, v), P(u - 8, v), wind[0], true);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sasumata_iso;
}
]);
