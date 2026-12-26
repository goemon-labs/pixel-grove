window.pixelBatch("5261-iso",[
function(){
const croquet_set_iso = (() => {
  // 芝生のクロッケー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 56.65, K = 0.74;

const grass = ramp("#3aa845", 0.45), grassHi = ramp("#4cbc4a", 0.45), soil = ramp("#9c5230", 0.5), tuft = ramp("#c4f07a", 0.35);
const wire = ramp("#e8ecf6", 0.4), wood = ramp("#9c5230"), head = ramp("#e6a65c", 0.45), stripe = ramp("#d02432");
const grip = ramp("#444a78", 0.5), red = ramp("#ec3d3c"), blue = ramp("#3b7ddd"), white = flat("#ffffff");

function build(t, S) {
  let a;
  if (t < 10) a = 0.25 * Math.sin(t / 10 * Math.PI / 2);
  else if (t < 13) a = 0.25 - (t - 9) / 3 * 0.45;
  else if (t < 24) a = -0.2;
  else if (t < 36) a = -0.2 * (36 - t) / 12;
  else a = 0;
  let b1 = 27, b2 = 54;
  if (t >= 12 && t < 28) b1 = 27 + (t - 12) / 16 * 14;
  else if (t >= 28 && t < 40) { b1 = 41; b2 = 54 + Math.sin((t - 28) / 12 * Math.PI / 2) * 4; }
  else if (t >= 40) { const u = (t - 40) / 8; b1 = 41 - 14 * u; b2 = 58 - 4 * u; }
  // 芝の台
  S.vpr(0, 6, [[-32, -14], [-28, -17], [28, -17], [32, -14], [32, 14], [28, 17], [-28, 17], [-32, 14]], grass, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return Math.floor((x + 40) / 8) % 2 ? grass : grassHi;
    return z > 4.2 ? grass : soil;
  });
  for (let i = 0; i < 16; i++) {
    const x = -28 + (i * 19) % 57, y = -14 + (i * 7) % 29;
    S.line([x, y, 6], [x, y, 8.4], "#c4f07a", 1);
  }
  // 白い小門
  const gx = 9;
  S.chain([[gx, -10, 6], [gx, -10, 18], [gx, -7, 23], [gx, 0, 25.5], [gx, 7, 23], [gx, 10, 18], [gx, 10, 6]], 1.35, 1.35, wire);
  // 色の球
  const ball = (x, m, c, dist) => {
    S.ell(x, 0, 12, 6, 6, 6, m, (lx, ly, lz) => (Math.abs((lx - x) * Math.cos(dist / 6) + (lz - 12) * Math.sin(dist / 6)) < 1 ? c : m));
  };
  ball((b1 - 36) * 1.25, red, white, b1 - 27);
  ball((b2 - 36) * 1.25, blue, white, b2 - 54);
  // 長柄の木槌
  S.xf(Ry(a), [-22, 0, 54]);
  S.rod([-22, 0, 14], [-22, 0, 54], 1.8, 1.8, wood);
  S.rod([-22, 0, 44], [-22, 0, 55], 2.6, 2.6, grip);
  S.rod([-30, 0, 13], [-14, 0, 13], 5.6, 5.6, head, (x, y, z) => ((z > 2 && z < 4.4) || (z > 11.6 && z < 14) ? stripe : head));
  S.xf(null);
  if (t >= 12 && t < 16) S.spark([-12, 4, 14], 3, "#ffcb3d");
  if (t >= 28 && t < 32) S.spark([(54 - 36) * 1.25 - 6, 4, 18], 3, "#ffcb3d");
  if (t >= 14 && t < 28) for (let i = 0; i < 6; i++) S.glint([(b1 - 36) * 1.25 - 8 - i, 2, 9], i < 3 ? "#ffffff" : "#c4f07a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return croquet_set_iso;
},
function(){
const artistic_swim_iso = (() => {
  // 水面の脚技演技　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 54.62, K = 0.79;

const water = ramp("#3b7ddd", 0.45), waterHi = ramp("#63aef5", 0.35), waterLo = ramp("#2a50a8", 0.45), foam = ramp("#e4f6ff", 0.2);
const skin = ramp("#f4b184", 0.45), suit = ramp("#e04498", 0.5), gold = flat("#ffe680");

function build(t, S) {
  const ph = t * TAU / N;
  const open = 0.5 - 0.5 * Math.cos(ph * 2 + 1.6);
  const sink = 4 - 4 * Math.cos(ph);
  // 脚の開く向きがゆっくり回る
  const dir = -Math.PI / 4 + 0.75 * Math.sin(ph);
  const ax = Math.cos(dir), ay = Math.sin(dir);
  // 厚みのある水面
  S.cyl(0, 0, 0, 9, 29, 30, water, (x, y, z, nx, ny, nz) => {
    const w = Math.sin(Math.atan2(y, x) * 6 + ph * 3);
    if (nz < 0.5) return z + w * 1.5 > 6.5 ? waterHi : z + w * 1.5 > 3 ? water : waterLo;
    for (const [cx, cy] of [[-10, 10], [10, -10]]) {
      for (let k = 0; k < 2; k++) {
        const u = ((t + k * 24) % 48) / 48;
        if (Math.abs(Math.hypot(x - cx, y - cy) - (8 + u * 14)) < 0.8 && Math.floor(Math.atan2(y - cy, x - cx) * 4 + 40) % 5) return foam;
      }
    }
    return Math.sin(x * 0.32 + y * 0.32 + ph * 3) > 0.55 ? waterHi : water;
  });
  for (const [cx, cy] of [[-11, 11], [11, -11]]) {
    const hip = 13 - sink * 0.75;
    for (const s of [-1, 1]) {
      const spread = 0.8 + open * 8;
      const P = (off, z) => [cx + ax * s * off, cy + ay * s * off, z];
      const knee = P(2.6 + spread * 0.5, hip + 19 - open * 4);
      const foot = P(2.4 + spread, hip + 37 - open * 11);
      S.rod(P(2.4, hip), knee, 4.4, 3, skin);
      S.ell(knee[0], knee[1], knee[2], 3, 3, 3, skin);
      S.rod(knee, foot, 3, 1.8, skin);
      S.rod(foot, P(2.4 + spread + open * 3, hip + 44 - open * 13), 2, 1, skin);
    }
    S.ell(cx, cy, hip + 1, 7.4, 7.4, 6, suit, (x, y, z) => (z < 9 ? null : suit));
    S.dot([cx + 4, cy + 4, hip + 5], "#ffe680", 4); S.dot([cx + 1, cy + 5.6, hip + 3], "#ffffff", 4);
  }
  // 水しぶき
  for (let k = 0; k < 8; k++) {
    const u = ((t * 2 + k * 6) % 24) / 24;
    const s = k % 2 ? 1 : -1, r = 12 + u * (8 + k);
    const p = [s * r * 0.7, -s * r * 0.7, 9 + Math.sin(u * Math.PI) * (8 + k % 3 * 3)];
    S.glint(p, k % 3 ? "#63aef5" : "#ffffff");
    S.glint(p, "#ffffff", 0, 1);
  }
  if (open > 0.9) { S.spark([-24, 6, 40], 2, "#ffcb3d"); S.spark([6, -24, 40], 2, "#ffcb3d"); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return artistic_swim_iso;
},
function(){
const garnet_crystals_iso = (() => {
  // 柘榴石の結晶　12fps・48コマ（アイソメトリック立体）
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

  const OX = 39.15, OY = 53.6, K = 0.85;

const rock = ramp("#6c6c86", 0.55), rockHi = ramp("#9094a8", 0.5), rockLo = ramp("#4e4c66", 0.5);
const gem = ramp("#b01434", 0.64), gemLit = ramp("#f43c58", 0.55), white = flat("#ffffff"), pale = flat("#ffb4b8");

function build(t, S) {
  // ごつごつした母岩
  const speck = base => (x, y, z) => {
    const h = (Math.floor(x / 2.5 + 40) * 7 + Math.floor(y / 2.5 + 40) * 13 + Math.floor(z / 2.5 + 40) * 5) % 11;
    return h === 0 ? rockLo : h === 1 ? rockHi : base;
  };
  S.vpr(0, 9, [[-27, -12], [-12, -22], [14, -21], [27, -7], [25, 14], [8, 23], [-16, 21], [-28, 7]], rock, speck(rock));
  S.xf(Rz(0.3), [-8, -6, 9]);
  S.box(-8, -6, 10, 13, 11, 4, rock, speck(rockHi));
  S.xf(Rz(-0.5), [10, 4, 9]);
  S.box(10, 4, 9, 11, 10, 3.5, rock, speck(rock));
  S.xf(null);
  // 菱形十二面体の結晶（面ごとに明暗が変わる）
  const gems = [[-13, -8, 23, 10, 0.25], [8, -12, 29, 13, -0.35], [2, 12, 18, 11.5, 0.55], [19, 8, 14, 7.5, 0.1], [-19, 10, 13, 6.5, -0.2]];
  const order = [1, 0, 2, 3, 4];
  const now = Math.floor(t / 9.6);
  const dirs = [[1, 1, 0], [1, -1, 0], [-1, 1, 0], [-1, -1, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 1], [0, 1, -1], [0, -1, 1], [0, -1, -1]];
  gems.forEach(([cx, cy, cz, r, turn], i) => {
    const on = order[now] === i;
    const M = mul(Rz(turn), mul(Rx(i % 2 ? 0.14 : -0.1), Ry(i % 3 ? -0.12 : 0.16)));
    const planes = [];
    for (const d of dirs) {
      const n = unit(mv(M, d));
      planes.push(n[0], n[1], n[2], n[0] * cx + n[1] * cy + n[2] * cz + r * 0.9);
    }
    const face = Math.floor(t / 2) % 6;
    S.poly(planes, [cx, cy, cz], r * 1.3, gem, (x, y, z, nx, ny, nz) => {
      if (on && Math.floor((Math.atan2(ny, nx) + Math.PI) / TAU * 6 + (nz > 0.5 ? 3 : 0)) % 6 === face) return gemLit;
      return gem;
    });
    S.dot([cx - r * 0.1, cy + r * 0.35, cz + r * 0.75], "#ffb4b8", 6);
    S.dot([cx + r * 0.1, cy + r * 0.2, cz + r * 0.8], "#ffffff", 6);
    if (on) {
      const u = t - Math.ceil(now * 9.6);
      S.spark([cx, cy + r * 0.3, cz + r * 0.85], u < 2 ? 2 : u < 6 ? 4 : 1, "#ffb4b8");
    }
  });
  // 走る小さな星
  const u = (t % 24) / 24;
  const path = v => [-18 + v * 34, 12 - v * 34, 38 + Math.sin(v * Math.PI) * 10];
  S.spark(path(u), 1, "#ff5c6c");
  for (let k = 1; k < 5; k++) S.glint(path(u - k * 0.035), k < 3 ? "#ff5c6c" : "#a0102e");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return garnet_crystals_iso;
},
function(){
const velvet_bolt_iso = (() => {
  // 深紅のベルベット巻き　12fps・48コマ（アイソメトリック立体）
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

  const OX = 37.94, OY = 65.75, K = 1.03;

const V = ["#52103e", "#7c1850", "#a82462", "#d44a80"].map(h => { const r = ramp(h, 0.5); return [r[0], r[1], r[2], r[2], r[3]]; });
const edge = ramp("#d44a80", 0.45), core = ramp("#d4ae86", 0.45), hole = ramp("#4a2318", 0.4);

function build(t, S) {
  const sheen = (t / N) * 80 - 16;
  const lit = (base, s) => {
    const d = Math.abs(s - sheen);
    return V[Math.max(0, Math.min(3, base + (d < 3.5 ? 2 : d < 8 ? 1 : 0)))];
  };
  S.base(Rz(0.12));
  const cz = 27, R = 13.5;
  // 斜めに置かれた反（筒）
  S.rod([-21, -4, cz], [17, -4, cz], R, R, V[1], (x, y, z) => {
    if (z > 37.6) {
      const r = Math.hypot(x, y);
      if (r < 2) return hole;
      if (r < 4.4) return core;
      return Math.floor((r + Math.atan2(y, x) * 0.5) / 2.4) % 2 ? V[2] : V[0];
    }
    const down = Math.atan2(-y, x);
    return lit(Math.sin(down * 9) > 0.93 ? 0 : 1, z * 1.3 + 8);
  });
  S.rod([-23, -4, cz], [-21, -4, cz], R - 2, R - 2, V[0]);
  // 垂れた布（ひだ）
  for (let i = 0; i <= 24; i++) {
    const x = -21 + i * 1.05;
    const fold = Math.sin(i * 0.8);
    const low = 1.5 + Math.abs(Math.sin(i * 0.55)) * 2.5;
    const y = 8.6 + fold * 2.4;
    const base = fold > 0.55 ? 2 : fold > -0.35 ? 1 : 0;
    const cloth = (lx, ly, lz) => (lz < low + 1.8 ? edge : lit(base, i * 1.3 + (cz - lz) * 0.3 + 6));
    S.vpr(low, cz + 1, [[x, y - 2.4], [x + 1.6, y - 2.4], [x + 1.6, y + 1.4], [x, y + 1.4]], V[1], cloth);
  }
  // 床に広がる布端
  S.vpr(0, 2.6, [[-22, 7], [6, 7], [3, 15], [-6, 13], [-13, 17], [-22, 14]], V[2], (x, y) => (y > 12.6 ? edge : lit(Math.sin(x * 0.7) > 0 ? 2 : 1, x + 26)));
  // 毛足のつぶ
  for (let i = 0; i < 34; i++) {
    const x = -19 + (i * 17) % 35 + (i % 3) * 0.6, q = 0.15 + ((i * 29) % 41) / 41 * 1.4;
    S.dot([x, -4 + Math.sin(q) * R, cz + Math.cos(q) * R], i % 2 ? "#d44a80" : "#7c1850", 1.6);
  }
  if (sheen > 0 && sheen < 52) {
    const x = Math.max(-19, Math.min(15, sheen * 0.75 - 22));
    S.spark([x, 2, cz + R - 1], t % 6 < 3 ? 3 : 2, "#f48cb0");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return velvet_bolt_iso;
},
function(){
const plastic_pellets_iso = (() => {
  // 樹脂の成形ペレット　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40.35, OY = 59.53, K = 0.71;

const steel = ramp("#8a8ea8", 0.55), steelHi = ramp("#b9c0d4", 0.45), steelLo = ramp("#5e5e7c", 0.5), inside = ramp("#3c3a52", 0.4);
const tones = ["#ec3d3c", "#4a94ee", "#4cbc4a", "#ffcb3d", "#a45cd8", "#e8ecf6"].map(h => ramp(h, 0.45));
const gaps = tones.map(r => [r[0], r[0], r[0], r[1], r[2]]);

function build(t, S) {
  const ph = t * TAU / N;
  const grow = 2 + 2 * Math.sin(ph);
  const peak = 24 + grow;
  const bead = (x, y, z, k, r) => S.ell(x, y, z, r || 1.9, r || 1.9, r ? r * 0.8 : 1.5, tones[k % 6]);
  const hash = (a, b, c) => ((a * 7 + b * 5 + c * 3 + ((a * b) % 3) + ((b * c) % 5)) % 6 + 6) % 6;
  // 粒の山（表面を粒の模様で埋める）
  S.cyl(0, 0, 0, peak, 29, 2.5, tones[0], (x, y, z) => {
    const v = z / 4.2, b = Math.floor(v);
    const n = Math.max(3, Math.round((29 - (b + 0.5) * 4.2 / peak * 26.5) * TAU / 4.8));
    const u = (Math.atan2(y, x) / TAU + 1) * n + (b % 2) * 0.5, a = Math.floor(u);
    const k = hash(a % n, b, 2);
    return Math.hypot(u - a - 0.5, v - b - 0.5) > 0.47 ? gaps[k] : tones[k];
  });
  for (let i = 0; i < 48; i++) {
    const q = i * 2.4, z = (i * 5) % Math.floor(peak - 4), r = 29 - z / peak * 26.5;
    bead(Math.cos(q) * r, Math.sin(q) * r, z + 1.4, i, 2);
  }
  // 投入口の漏斗
  const Z = 44;
  S.cyl(0, 0, Z - 4, Z, 6, 6, steelLo);
  S.cyl(0, 0, Z, Z + 15, 6, 23, steel, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5 && z > Z + 14) return Math.hypot(x, y) > 20 ? steelHi : inside;
    const q = Math.atan2(y, x);
    return q > 1.2 && q < 2 ? steelHi : steel;
  });
  for (let i = 0; i < 34; i++) {
    const q = i * 2.39996, r = Math.sqrt((i + 0.5) / 34) * 18;
    bead(Math.cos(q) * r, Math.sin(q) * r, Z + 15.6 + ((i + Math.floor(t / 4)) % 5 === 0 ? 1.4 : 0) + (r < 9 ? 1 : 0), i * 5 + 1, 2.4);
  }
  // 落ちる粒
  for (let i = 0; i < 16; i++) {
    const u = ((t * 3 + i * 9) % 48) / 48;
    const z = Z - 4 - u * u * (Z - 4 - peak);
    const x = ((i * 7) % 9) - 4 + ((i % 3) - 1) * u * 3;
    if (z > peak) bead(x, ((i * 5) % 7) - 3, z, i);
  }
  // 跳ねる粒と光
  for (let i = 0; i < 4; i++) {
    const u = ((t * 2 + i * 12) % 24) / 24;
    const s = i % 2 ? 1 : -1, r = 5 + u * 17;
    const p = [s * r * 0.8, -s * r * 0.5 + 4, peak - u * peak * 0.55 + Math.sin(u * Math.PI) * 9];
    bead(p[0], p[1], p[2], i);
  }
  const spots = [[10, 22, 6], [22, 4, 8], [8, 10, 17], [-4, 27, 3]];
  if (t % 12 < 6) S.spark(spots[Math.floor(t / 12) % 4], t % 12 === 3 ? 3 : 2, "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return plastic_pellets_iso;
},
function(){
const body_pillow_iso = (() => {
  // 猫形の抱き枕　12fps・48コマ（アイソメトリック立体）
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

  const OX = 45.78, OY = 52.24, K = 0.68;

const fur = ramp("#9498b0", 0.52), furLo = ramp("#6e6e8c", 0.52), furHi = ramp("#c4cad8", 0.4), cream = ramp("#e8ecf4", 0.3);
const pink = ramp("#ff9cb4", 0.35), nose = flat("#e0587c"), dark = flat("#251728"), heart = flat("#ff5c8a");

function build(t, S) {
  const u = (t + 30) % 48;
  const squeeze = u < 20 ? 0 : u < 28 ? (u - 20) / 8 : u < 36 ? 1 : u < 42 ? 1 - (u - 36) / 6 * 1.2 : -0.2 * (48 - u) / 6;
  const puff = Math.max(0, squeeze);
  const wag = Math.sin(t * TAU / N * 2) * 4;
  S.base(Rz(-0.12));
  // しっぽ
  S.chain([[21, 0, 8], [28, 2, 8], [31, 4 + wag * 0.3, 14], [30 + wag * 0.4, 4, 23]], 4.4, 3.4, fur, (x, y, z) => (z > 19 ? furLo : fur), 1.6);
  // 長い胴（真ん中がくびれる）
  const belly = (x, y, z) => {
    for (let k = 0; k < 4; k++) if (z > 13 && Math.abs(x - (-1 + k * 6.4) - (y * 0.12)) < 1.3) return furLo;
    return y > 6.5 && z < 11 ? cream : fur;
  };
  for (let i = 0; i <= 34; i++) {
    const v = i / 34, d = (v - 0.55) / 0.17;
    const r = 11.5 - squeeze * 5 * Math.exp(-d * d) + puff * 1.2 * (Math.exp(-(v - 0.2) * (v - 0.2) / 0.02) + Math.exp(-(v - 0.92) * (v - 0.92) / 0.02));
    S.ell(-11 + 33 * v, 0, 11.5, r, r, r, fur, belly);
  }
  // 足
  for (const [x, y] of [[-5, 10.5], [18, 10.5]]) {
    S.ell(x, y, 3.6, 5, 4.4, 3.6, furHi);
    S.dot([x - 1.5, y + 4.6, 3.5], "#4c4a66", 4); S.dot([x + 1.5, y + 4.6, 3.5], "#4c4a66", 4);
  }
  // 顔（手前を向ける）
  const hx = -19, hy = 11, hz = 26;
  S.xf(Rz(-0.5), [hx, hy, hz]);
  for (const s of [-1, 1]) {
    S.slab([[hx + s * 4, hy, hz + 10], [hx + s * 14, hy, hz + 5], [hx + s * 12.5, hy, hz + 20]], 4, fur, (x, y, z) => {
      if (y > 0 && Math.hypot(x - (hx + s * 10.4), z - (hz + 11.5)) < 3.2) return pink;
      return fur;
    });
  }
  S.ell(hx, hy, hz, 15, 11.5, 13, fur, (x, y, z) => {
    if (y > hy + 4) {
      if (Math.hypot((x - hx) / 8.4, (z - hz + 1.5) / 5.6) < 1) return cream;
      for (let k = -1; k <= 1; k++) if (Math.abs(x - hx - k * 4) < 0.9 && z > hz + 8.5) return furLo;
      if (Math.hypot(Math.abs(x - hx) - 10, (z - hz) * 1.5) < 2.8) return pink;
    }
    return fur;
  });
  const F = (a, b) => { const q = 1 - (a / 15) * (a / 15) - (b / 13) * (b / 13); return [hx + a, hy + 11.5 * Math.sqrt(Math.max(0.05, q)), hz + b]; };
  const up3 = 3.5;
  const L = (a, b, c, d, col) => S.line(F(a, b + up3), F(c, d + up3), col || "#251728", 4);
  for (const s of [-1, 1]) {
    for (const w of [0, 1.3]) {
      if (puff > 0.5) { L(s * 9, 4 + w, s * 4, 1.5 + w); L(s * 4, 1.5 + w, s * 9, -1 + w); }
      else { L(s * 9.5, 2 + w, s * 7.5, w); L(s * 7.5, w, s * 4.5, w); L(s * 4.5, w, s * 3, 2 + w); }
    }
    S.line(F(s * 10, 0), [hx + s * 19, hy + 7, hz + 2], "#ffffff", 4);
    S.line(F(s * 10, -2), [hx + s * 18, hy + 7, hz - 4], "#ffffff", 4);
  }
  L(-1, -2.4, 1, -2.4, "#e0587c"); L(-0.5, -3.4, 0.5, -3.4, "#e0587c");
  L(0, -4, -2, -6); L(-2, -6, -4, -5); L(0, -4, 2, -6); L(2, -6, 4, -5);
  S.xf(null);
  // ハート
  if (puff > 0.5) {
    const up = (u - 28) * 0.8;
    for (const p of [[6, -10, 33 + up], [24, -8, 27 + up * 0.6]]) {
      for (const [a, b] of [[-2, -1], [-1, -2], [1, -2], [2, -1], [-2, 0], [-1, -1], [0, -1], [1, -1], [2, 0], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1], [0, 2]]) {
        S.glint(p, a === -1 && b === -1 ? "#ffffff" : "#ff5c8a", a, b);
      }
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return body_pillow_iso;
},
function(){
const toothpick_holder_iso = (() => {
  // 小鳥の爪楊枝入れ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40.43, OY = 57.63, K = 0.86;

const wood = ramp("#c47a3e"), woodHi = ramp("#e6a65c"), woodLo = ramp("#733828"), gold = ramp("#ffcb3d", 0.45);
const pick = ramp("#ffe4a8", 0.45), teal = ramp("#3cb4c8"), tealLo = ramp("#2a86a8"), tealHi = ramp("#70dcdc", 0.4);
const cream = ramp("#fff0d4", 0.3), dark = flat("#251728"), cheek = flat("#ff9a8a");

function build(t, S) {
  let bow = 0, lift = 0;
  const smooth = u => u * u * (3 - 2 * u);
  const u = (t + 28) % 48;
  if (u < 8) bow = 0;
  else if (u < 16) bow = smooth((u - 8) / 8);
  else if (u < 24) { bow = 1 - smooth((u - 16) / 8); lift = 1; }
  else if (u < 36) { lift = 1; bow = -0.25; }
  else if (u < 44) { bow = smooth((u - 36) / 8) * 1.25 - 0.25; lift = 1; }
  else bow = 1 - smooth((u - 44) / 4);
  // 木の筒（上は空洞）
  S.cyl(17, 0, 0, 27, 12, 13.5, wood, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5 && z > 26) return Math.hypot(x - 17, y) > 10.5 ? woodHi : woodLo;
    if (z > 19 && z < 22) return z > 20 && z < 21.2 ? gold : woodLo;
    if (z < 3.5 && z > 2) return woodLo;
    const q = Math.atan2(y, x - 17) * 13;
    if (Math.abs(((q + 80) % 9) - 4.5) + Math.abs(z - 11) < 2.6) return gold;
    return Math.floor((q + 80) / 4.5) % 2 ? wood : woodHi;
  });
  // 筒の中の楊枝
  const picks = [[[13, -1, 24], [9, -2, 43]], [[16, -5, 24], [15, -9, 49]], [[19, 1, 24], [22, -1, 46]], [[21, 5, 24], [27, 7, 40]], [[16, 6, 24], [16, 9, 41]]];
  picks.forEach((p, i) => {
    if (i === 0 && lift) return;
    S.rod(p[0], p[1], 1.3, 0.9, pick);
  });
  // 止まり台
  S.box(-17, 0, 9, 14, 7, 2.6, woodHi, (x, y, z, nx, ny, nz) => (nz > 0.5 ? woodHi : wood));
  S.box(-21, 0, 3.4, 3.4, 4.4, 3.4, woodLo);
  // 小鳥（おじぎ）
  for (const s of [-1, 1]) {
    S.rod([-13, s * 3, 12], [-14, s * 3, 19], 1, 1, gold);
    S.rod([-13, s * 3, 12.4], [-9, s * 3, 12.4], 1, 0.8, gold);
  }
  S.xf(Ry(bow * 0.75), [-13, 0, 16]);
  S.slab([[-19, 0, 22], [-32, 0, 34], [-29, 0, 21], [-19, 0, 17]], 6, tealLo, (x, y, z) => (z - 22 > (-x - 19) * 0.5 ? tealHi : tealLo));
  S.ell(-15, 0, 24, 11, 9, 9.5, teal, (x, y, z) => (x > -13 && z < 25 ? cream : teal));
  S.ell(-8, 0, 36, 8.8, 8.4, 8.4, teal, (x, y, z) => (z < 33 && x > -7 ? cream : z > 41 ? tealHi : teal));
  for (const s of [-1, 1]) S.ell(-18, s * 8, 25, 8, 2.6, 5, tealLo, (x, y, z) => (Math.abs(z - 25 - (x + 18) * 0.2) < 0.8 ? tealHi : tealLo));
  S.rod([-9, 0, 43], [-13, 0, 49], 1.6, 0.6, tealHi);
  S.rod([-6, 0, 43], [-6, 0, 49], 1.4, 0.6, teal);
  S.rod([-1, 0, 35], [8.5, 0, 33], 3.6, 0.6, gold);
  S.ell(-4, 6.8, 38, 2.6, 2, 3, dark);
  S.glint([-4, 9, 39.6], "#ffffff");
  S.ell(-5, 7.6, 33, 2.4, 1.2, 1.6, cheek);
  if (lift) S.rod([1, 1, 29], [12, 1, 47], 1.3, 0.9, pick);
  S.xf(null);
  if (u >= 26 && u < 36) S.spark([14, -20, 46], u % 4 < 2 ? 3 : 2, "#ffcb3d");
  if (u >= 28 && u < 34) S.spark([-24, 6, 48], 2, "#63aef5");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return toothpick_holder_iso;
},
function(){
const rewind_clock_fx_iso = (() => {
  // 時の巻き戻し　12fps・48コマ（アイソメトリック立体）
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

  const OX = 42.77, OY = 57.78, K = 0.79;

const gold = ramp("#ffcb3d", 0.5), goldLo = ramp("#cf8d1e", 0.5), face = flat("#e4f8ff"), faceRim = flat("#cdeeff"), swirl = flat("#b4e0ff"), swirlLo = flat("#8fcaf6");
const tick = flat("#2a50a8"), blue = ramp("#1c2f6b", 0.4), violet = ramp("#3a2468", 0.4), ghost = flat("#63aef5"), ghostHi = flat("#8fcaf6");

function build(t, S) {
  const ph = t * TAU / N;
  S.base(Rz(-0.18));
  const cz = 30, R = 24;
  // 文字盤の上の点（a=右, b=上, y=手前への出っ張り）
  const P = (a, b, y) => [a, y, cz + b];
  // 厚みのある時計の胴
  S.rod([0, -5, cz], [0, 4, cz], R, R, gold, (x, y, z) => {
    if (z < 8.6) return gold;
    const a = -x, b = y, r = Math.hypot(a, b);
    if (r > 20) return r > 22.8 || r < 21 ? goldLo : gold;
    for (let k = 0; k < 3; k++) {
      let d = Math.atan2(-b, a) - (k * TAU / 3 - ph * 2 + (r - 5) * 0.15);
      d = Math.atan2(Math.sin(d), Math.cos(d));
      if (r > 5 && r < 17.5 && Math.abs(d) * r < 1.2) return r < 9 ? swirl : swirlLo;
    }
    return r > 17.6 ? faceRim : face;
  });
  for (let k = 0; k < 12; k++) {
    const a = k * TAU / 12, big = k % 3 === 0, r0 = big ? 14 : 16.5;
    S.line(P(Math.cos(a) * r0, Math.sin(a) * r0, 4.2), P(Math.cos(a) * 18.5, Math.sin(a) * 18.5, 4.2), "#2a50a8", 2);
  }
  // 逆回転する針と残像
  const tip = (a, len, y) => P(Math.cos(a) * len, -Math.sin(a) * len, y);
  for (let k = 3; k >= 1; k--) {
    const a = -Math.PI / 2 - ph * 4 + k * 0.22;
    S.line(tip(a, 5, 4.4), tip(a, 16, 4.4), k === 1 ? "#3b7ddd" : "#63aef5", 2);
  }
  S.rod(P(0, 0, 6), tip(-Math.PI / 2 - ph * 4, 17, 6), 1.5, 0.8, blue);
  S.rod(P(0, 0, 7.5), tip(Math.PI - 0.5 - ph, 11.5, 7.5), 2.1, 1, violet);
  S.ell(0, 8, cz, 3, 2.4, 3, gold);
  S.glint([-1, 10.4, cz + 1.4], "#ffffff");
  // 上の竜頭
  S.cyl(0, -0.5, cz + R - 1, cz + R + 3, 3, 3, goldLo);
  S.cyl(0, -0.5, cz + R + 3, cz + R + 8, 5.4, 5.4, gold);
  // 内へ吸い込まれる残像の輪
  for (let k = 0; k < 3; k++) {
    const u = ((t * 2 + k * 16) % 48) / 48;
    const r = 34 - u * 8;
    const c = u < 0.35 ? "#2a50a8" : u < 0.7 ? "#3b7ddd" : "#63aef5";
    for (let i = 0; i < 160; i++) {
      const a = i * TAU / 160 - ph + k;
      if (i % 53 < 26) continue;
      S.glint(P(Math.cos(a) * r, Math.sin(a) * r, 0), c);
      if (i % 53 > 42) S.glint(P(Math.cos(a) * (r - 1.4), Math.sin(a) * (r - 1.4), 0), c);
    }
  }
  // 昇る砂粒
  for (let i = 0; i < 16; i++) {
    const u = ((t + i * 11) % 24) / 24;
    const s = i % 2 ? 1 : -1;
    const p = P(s * (27 + (i * 5) % 9) + Math.sin(u * TAU + i) * 1.5, -30 + u * 58 - (i % 4), 6);
    S.glint(p, i % 3 ? "#ffcb3d" : "#cf8d1e");
    S.glint(p, "#8a5412", 0, 1);
    if (i % 4 === 0) S.glint(p, "#fff09a", 1, 0);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rewind_clock_fx_iso;
},
function(){
const ofuda_storm_iso = (() => {
  // 舞い飛ぶ護符の嵐　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 55.7, K = 0.73;

const paper = ramp("#f8f4e8", 0.3), paperRed = ramp("#ffe8cc", 0.3), ink = flat("#c8242c"), inkLit = flat("#ff2a1e");
const violet = ramp("#a45cd8", 0.45), red = ramp("#ff3a28", 0.4), gold = ramp("#ffcb3d", 0.3), white = flat("#ffffff");

function build(t, S) {
  const ph = t * TAU / N;
  let aim = 0, glow = 0, rad = 26;
  if (t >= 24 && t < 30) aim = (t - 24) / 6;
  else if (t >= 30 && t < 36) { aim = 1; glow = 1; rad = 26 - (t - 29) * 0.9; }
  else if (t >= 36 && t < 40) { aim = 1; glow = 1; rad = 21 + (t - 35) * 2; }
  else if (t >= 40) { const u = (48 - t) / 8; aim = u; rad = 26 + 3 * u; }
  // 足元の渦の筋
  for (let k = 0; k < 4; k++) {
    for (let i = 0; i < 26; i++) {
      const a = k * TAU / 4 + ph * 2 + i * 0.08, r = 5 + i * 0.62;
      S.line([Math.cos(a) * r, Math.sin(a) * r, 0], [Math.cos(a + 0.08) * (r + 0.6), Math.sin(a + 0.08) * (r + 0.6), 0],
        glow ? (i < 13 ? "#ffcb3d" : "#ff5a48") : (i < 13 ? "#c890f0" : "#9c6cd0"), 0);
    }
  }
  // 渦を巻いて舞う7枚の札
  const n = 7;
  for (let k = 0; k < n; k++) {
    const a = k * TAU / n + ph;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    const z = 17 + 6 * Math.sin(ph * 2 + k * TAU * 2 / n) * (1 - aim);
    const swirl = a + 0.3 * Math.sin(ph * 3 + k * 2) + 0.2, inward = a - Math.PI / 2;
    let d = inward - swirl;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    S.xf(Rz(swirl + d * aim), [x, y, z]);
    S.box(x, y, z, 5.6, 0.9, 10, glow ? paperRed : paper, (lx, ly, lz, nx, ny) => {
      const p = lx - x, q = lz - z, c = glow ? inkLit : ink;
      if (Math.abs(ny) > 0.5) {
        if ((Math.abs(p) < 0.8 && q > -6 && q < 8) || (Math.abs(p) < 3.4 && (Math.abs(q - 7) < 0.8 || Math.abs(q - 2.6) < 0.8 || Math.abs(q + 4) < 0.8))) return c;
        if ((Math.abs(p + 3) < 0.8 && q > 0 && q < 2.6) || (Math.abs(p - 3) < 0.8 && q > -2 && q < 1) || (Math.abs(Math.abs(p) - 2.4) < 0.8 && Math.abs(q + 6.6) < 0.8)) return c;
      }
      return glow ? paperRed : paper;
    });
    S.xf(null);
  }
  if (glow) {
    const r = 4 + (t - 30) * 0.5;
    S.ell(0, 0, 17, r, r, r, red);
    S.ell(r * 0.5, r * 0.5, 17 + r * 0.5, r * 0.55, r * 0.55, r * 0.55, gold);
    for (let k = 0; k < 8; k++) {
      const a = k * TAU / 8 + ph;
      S.trail([Math.cos(a) * (r + 3), Math.sin(a) * (r + 3), 17], [Math.cos(a) * (r + 10), Math.sin(a) * (r + 10), 17], k % 2 ? "#ff5a48" : "#ffcb3d");
    }
  } else {
    S.ell(0, 0, 17, 4.6, 4.6, 4.6, violet);
    S.glint([2, 2, 21], "#ffffff");
  }
  for (let i = 0; i < 8; i++) {
    const a = i * TAU / 8 - ph * 2;
    if ((t + i * 3) % 12 < 6) S.spark([Math.cos(a) * 33, Math.sin(a) * 33, 26 + (i % 3) * 4], 1, glow ? "#ff5a48" : "#ffcb3d");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ofuda_storm_iso;
},
function(){
const car_carrier_iso = (() => {
  // 車を積むキャリアカー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 42.22, OY = 52.58, K = 0.74;

const steel = ramp("#a8aec2", 0.5), steelLo = ramp("#74788e", 0.5), blue = ramp("#3b7ddd"), blueLo = ramp("#2a50a8", 0.5);
const glass = ramp("#8fd0ff", 0.45), tire = ramp("#2c2840", 0.4), hub = ramp("#b9c0d4", 0.4), gold = ramp("#ffcb3d", 0.45);
const cars = ["#ffcb3d", "#3aa845", "#ec3d3c", "#a45cd8"].map(h => ramp(h, 0.52));
const dark = flat("#2c2840"), white = flat("#f4f8ff"), redLamp = flat("#ec3d3c");

function build(t, S) {
  const spin = t * TAU / 12;
  // 回るホイール
  const wheel = (x, y, z, r) => {
    S.rod([x, y - 2, z], [x, y + 2, z], r, r, tire, (lx, ly, lz) => {
      if (lz < 3.4) return tire;
      const d = Math.hypot(lx, ly);
      if (d > r * 0.6) return tire;
      if (d < 1.1) return white;
      return Math.cos((Math.atan2(ly, -lx) - spin) * 3) > 0.5 ? steelLo : hub;
    });
  };
  const car = (x, z, m, j) => {
    const Z = z + j;
    S.box(x, 0, Z + 3.6, 8.6, 6.4, 2.6, m, (lx, ly, lz, nx) => (nx > 0.5 && Math.abs(ly) > 3 && lz > Z + 3.4 && lz < Z + 5 ? gold : nx < -0.5 && Math.abs(ly) > 3 ? redLamp : m));
    S.fpr(-5.6, 5.6, [[x - 6, Z + 6], [x + 5, Z + 6], [x + 2, Z + 11], [x - 3.6, Z + 11]], m, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.9) return m;
      if (lz > Z + 6.8 && lz < Z + 10 && (Math.abs(ny) < 0.5 || Math.abs(lx - x + 0.6) > 0.8)) return glass;
      return m;
    });
    for (const dx of [-5, 5]) wheel(x + dx, 6.2, Z + 2, 2.8);
  };
  const j = k => (Math.floor((t + k * 5) / 4) % 2 ? 0.9 : 0);
  // 支柱
  for (const y of [-9, 9]) for (const x of [-37, -16, 8]) S.rod([x, y, 10], [x, y, 27], 1.2, 1.2, steelLo);
  // 下段の荷台と車
  S.box(-14, 0, 9.5, 25, 10, 2.5, steel, (x, y, z, nx, ny) => (ny > 0.5 && z < 9.2 && Math.floor(x + 80) % 6 < 2 ? steelLo : steel));
  car(-27, 12, cars[0], j(0));
  car(-4, 12, cars[1], j(1));
  // 上段
  S.box(-15, 0, 28, 24, 9.6, 1.4, steel);
  car(-27, 29, cars[2], j(2));
  car(-4, 29, cars[3], j(3));
  // 運転席
  S.box(14, 0, 11, 4, 8, 3, steelLo);
  S.fpr(-10, 10, [[15, 9], [33, 9], [33, 22], [28, 33], [15, 33]], blue, (x, y, z, nx, ny, nz) => {
    if (nz > 0.9) return blue;
    if (nx > 0.3) {
      if (z > 21.5 && z < 31 && Math.abs(y) < 8.4) return y > 0 && y + z > 32 ? white : glass;
      if (z < 13) return steel;
      if (Math.abs(y) > 5.4 && z < 17) return gold;
      return blueLo;
    }
    if (ny > 0.5) {
      if (x > 20 && x < 27 && z > 22 && z < 30) return x + z > 50 ? glass : white;
      if (Math.abs(z - 19.5) < 0.8) return white;
      if ((Math.abs(x - 19) < 0.6 || Math.abs(x - 29) < 0.6) && z < 31) return blueLo;
      if (x > 20.5 && x < 23.5 && Math.abs(z - 17) < 0.7) return dark;
    }
    return blue;
  });
  // 車輪
  for (const y of [-9, 10]) for (const x of [-31, -19, 3, 26]) wheel(x, y, 6, 6);
  // 路面の流れ
  for (let k = 0; k < 6; k++) {
    const x = 32 - ((t * 3 + k * 12) % 68);
    S.trail([x, 15, 0], [x + 4, 15, 0], "#8a8ea8");
  }
  if (t % 24 < 8) S.spark([33.5, 4, 29], t % 24 < 4 ? 2 : 1, "#b4e0ff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return car_carrier_iso;
}
]);
