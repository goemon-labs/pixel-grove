window.pixelBatch("5251-iso",[
function(){
const dala_horse_iso = (() => {
  // 赤い木彫りの馬飾り　12fps・48コマ（アイソメトリック立体）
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

  const OX = 35.15, OY = 62.31, K = 0.97;

const red = ramp("#d02432"), cream = ramp("#f4e2c4", 0.4), blue = ramp("#3b7ddd"), green = ramp("#3aa845");
const gold = ramp("#ffcb3d", 0.45), white = ramp("#f4f8ff", 0.35), dark = flat("#251728");

function build(t, S) {
  const ph = t * TAU / N, lit = Math.floor(t / 8) % 3;
  S.base(Rz(-0.22));
  // 花模様の鞍（側面の絵柄）
  const flower = (x, z, cx, cz, c, on) => {
    const dx = x - cx, dz = z - cz;
    if (dx * dx + dz * dz < 1.6) return on ? white : gold;
    for (const [a, b] of [[2.4, 0], [-2.4, 0], [0, 2.4], [0, -2.4]]) if (Math.hypot(dx - a, dz - b) < 1.75) return on ? flat(c === red ? "#ff7a62" : c === blue ? "#8fd0ff" : "#c4f07a") : c;
    return null;
  };
  const body = (x, y, z, nx, ny, nz) => {
    const saddle = x > -13 && x < 8 && z > 18.5;
    if (saddle && (ny > 0.5 || nz > 0.5)) {
      if (z > 31) return blue;
      if (z > 29.5) return Math.floor(x + 40) % 3 ? blue : white;
      if (ny > 0.5) return flower(x, z, -3, 25, red, lit === 0) || flower(x, z, -9.5, 26, blue, lit === 1) || flower(x, z, 3.5, 26, green, lit === 2) || (z < 21 && Math.floor(x + 40) % 4 < 2 ? green : cream);
      return cream;
    }
    return red;
  };
  const leg = (x, y, z) => (z < 4.5 && z > 2.5 ? gold : z > 9 && z < 10.6 ? white : red);
  // 脚（奥と手前）
  for (const y of [-5.2, 5.2]) {
    S.fpr(y - 2.6, y + 2.6, [[-19, 0], [-11, 0], [-9, 20], [-18, 20]], red, leg);
    S.fpr(y - 2.6, y + 2.6, [[7, 0], [15, 0], [14, 20], [5, 20]], red, leg);
  }
  // 丸い胴
  S.fpr(-8, 8, [[-16, 16], [-12, 13], [10, 13], [15, 18], [15, 28], [11, 32], [-12, 32], [-18, 27]], red, body);
  S.ell(-13, 0, 23, 7.5, 8.6, 10, red, body);
  S.ell(11, 0, 22, 7, 8.6, 9.5, red, body);
  // 首と頭（小さく傾ける）
  S.xf(Ry(0.09 * Math.sin(ph)), [8, 0, 28]);
  const mane = (x, y, z, nx) => {
    if (nx < -0.2 || y > 4.6) {
      const s = Math.floor((z - 28) / 3.4);
      return x < 6 + (z - 28) * 0.62 ? [blue, white, green][((s % 3) + 3) % 3] : red;
    }
    return red;
  };
  S.fpr(-5.5, 5.5, [[2, 27], [17, 24], [17, 38], [20, 48], [11, 49], [6, 40]], red, mane);
  S.ell(16, 0, 44, 8.6, 6, 8, red);
  S.rod([17, 0, 45], [27, 0, 35.5], 5.6, 4, red);
  S.ell(27, 0, 35.5, 4.2, 4.2, 4.2, red, (x, y, z) => (z > 34 && z < 35.4 ? white : red));
  for (const y of [-3.6, 3.6]) S.fpr(y - 1.3, y + 1.3, [[11, 47], [17, 48], [13, 57]], red);
  // 目と手綱
  S.ell(18, 5.6, 44, 3.3, 1.4, 3.3, white);
  S.ell(19, 7.2, 43.6, 1.8, 0.9, 1.9, dark);
  S.glint([18.6, 8.4, 44.8], "#ffffff");
  S.line([23, 5.8, 45], [27, 5.8, 36], "#ffcb3d", 3);
  S.line([25, 5.8, 40], [12, 6, 32], "#ffcb3d", 3);
  S.xf(null);
  const spot = [[-3, 8.8, 29], [-10, 8.8, 30], [4, 8.8, 30]][lit];
  if (t % 8 < 5) S.spark(spot, t % 8 === 2 ? 3 : 2, "#fff09a");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dala_horse_iso;
},
function(){
const dogu_figure_iso = (() => {
  // 遮光器の土偶　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40.84, OY = 66.46, K = 0.84;

const clay = ramp("#b46c42", 0.56), clayHi = ramp("#d4915a", 0.56), clayLo = ramp("#8a4a30", 0.5);
const rope = flat("#5a2c22"), ropeLit = flat("#ffe0a8"), dark = flat("#251728");

function build(t, S) {
  const ph = t * TAU / N;
  const glow = Math.sin(ph * 2) > 0.3 ? 2 : Math.sin(ph * 2) > -0.4 ? 1 : 0;
  const bob = Math.sin(ph) > 0.5 ? 1 : 0;
  const wave = Math.floor(t / 6) % 4;
  S.base(Rz(-0.3));
  // 縄模様：段ごとに順に浮かび上がる
  const cord = (k, on) => (on ? (k === wave ? ropeLit : rope) : null);
  S.xf(null, null, [0, 0, bob]);
  // 脚
  const leg = (x, y, z) => cord(3, y > 2 && z > 7 && z < 10 && Math.floor(x + 40) % 3 === 0) || clay;
  for (const s of [-1, 1]) {
    S.ell(s * 8, 0, 10, 7.2, 7, 10, clay, leg);
    S.ell(s * 9, 2, 2.5, 6.4, 7, 2.8, clay);
  }
  // 腰と胴
  S.vpr(16, 22, [[-13, -6], [13, -6], [13, 6], [-13, 6]], clay, (x, y, z) => cord(2, y > 4 && z > 18 && z < 20.4 && Math.floor(x + 40) % 3 !== 0) || clayHi);
  S.cyl(0, 0, 21, 27, 8, 7.5, clay, (x, y) => cord(1, y > 3 && Math.abs(x) % 4 < 1.4) || clay);
  S.ell(0, 0, 31, 13, 8.2, 8, clay, (x, y, z) => {
    if (y > 3) {
      if (Math.abs(z - 31 - Math.abs(x) * 0.45 + 3) < 1) return cord(0, true);
      if (Math.abs(x) < 1.2 && z < 30) return cord(1, true);
    }
    return clay;
  });
  // ふくらんだ肩と腕
  for (const s of [-1, 1]) {
    const shoulder = (x, y, z) => cord(3, y > 1 && Math.abs(Math.hypot(x - s * 14, z - 35) - 3.6) < 0.9) || clay;
    S.ell(s * 14, 0, 34, 7, 6.6, 6, clay, shoulder);
    S.ell(s * 18, 1, 26, 5, 5, 7.5, clay);
    S.ell(s * 19, 2.5, 19, 3.6, 3.6, 3, clayHi);
  }
  // 頭
  S.ell(0, 0, 47, 15.5, 10, 10.5, clay);
  // 冠
  S.cyl(0, 0, 55, 59.5, 10, 9, clayLo, (x, y, z) => (z > 56.5 && z < 58 && Math.floor(Math.atan2(y, x) * 6 + 40) % 2 ? rope : clayHi));
  S.ell(0, 0, 63, 5.5, 5.5, 4.5, clay, (x, y, z) => (Math.abs(x) + Math.abs(z - 63) < 2.4 && y > 2 ? rope : clay));
  S.ell(-7, 0, 61, 3.4, 3.4, 3.4, clayHi);
  S.ell(7, 0, 61, 3.4, 3.4, 3.4, clayHi);
  // 大きな遮光器の目
  const slit = flat(["#b06a1c", "#ffc23a", "#fff6b0"][glow]);
  for (const s of [-1, 1]) {
    S.ell(s * 7.4, 8, 47, 8, 4, 7, clayHi, (x, y, z) => {
      const d = Math.hypot((x - s * 7.4) / 6.4, (z - 47) / 5.4);
      if (d < 1) {
        if (Math.abs(z - 47) < 0.8) return dark;
        if (Math.abs(z - 45.6) < 0.8) return slit;
        if (glow === 2 && Math.abs(z - 48.4) < 0.7) return flat("#ffcb3d");
        return d > 0.78 ? clayLo : clay;
      }
      return clayHi;
    });
  }
  // 鼻と口
  S.ell(0, 10, 43, 1.8, 1.8, 1.6, clayHi);
  S.ell(0, 9.6, 39.8, 2.4, 1.2, 1.3, dark);
  if (glow === 2) {
    S.spark([-11, 12, 49], 2, "#ffcb3d");
    S.spark([11, 12, 49], 2, "#ffcb3d");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dogu_figure_iso;
},
function(){
const harmonium_iso = (() => {
  // 手漕ぎふいごのハルモニウム　12fps・48コマ（アイソメトリック立体）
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

  const OX = 38.4, OY = 58.4, K = 0.8;

const wood = ramp("#9c5230"), woodHi = ramp("#c47a3e"), woodLo = ramp("#733828"), gold = ramp("#ffcb3d", 0.45);
const ivory = ramp("#f4e8d0", 0.3), black = flat("#251728"), fold = ramp("#a8434a"), foldLo = ramp("#5c1f2c", 0.45);
const skin = ramp("#f4b184", 0.4), cuff = ramp("#3b7ddd");

function build(t, S) {
  const Z = 3;
  const ph = t * TAU / N;
  const open = Math.round(5 + 4 * Math.sin(ph * 2));
  const key = [0, 1, 2, 4, 3, 5, 4, 2][Math.floor(t / 6) % 8];
  const press = t % 6 < 4 ? 1 : 0;
  // 本体の箱と脚
  S.box(0, -2, 13.5, 24, 11, 10.5, wood, (x, y, z, nx, ny, nz) => {
    if (ny > 0.5) {
      if (Math.abs(z - 21) < 0.7) return gold;
      if (Math.abs(x) < 18 && z > 6 && z < 18) {
        const u = ((x + 42) % 7) - 3.5;
        return Math.abs(u) + Math.abs(z - 12) < 3.2 ? gold : woodLo;
      }
      return Math.abs(x) > 22 || z < 4.5 ? woodHi : wood;
    }
    return nz > 0.5 ? woodHi : wood;
  });
  for (const x of [-20, 20]) for (const y of [-10, 6]) S.box(x, y, 1.8, 3, 3, 1.8, woodLo);
  // 鍵盤の台と鍵
  S.box(0, 12, 19 + Z, 24, 5, 1.6, woodHi);
  for (let i = 0; i < 10; i++) {
    const down = i === key + 2 && press;
    S.box(-18 + i * 4, 13, (down ? 21 : 22) + Z, 1.8, 4.4, 1, down ? gold : ivory);
  }
  for (let i = 0; i < 9; i++) if (i !== 2 && i !== 6) S.box(-16 + i * 4, 10.6, 23 + Z, 1.1, 2.4, 1.2, black);
  // 背のふいご（左を蝶番にして開閉）
  const h = 3 + open;
  S.fpr(-12, -5, [[-23, 24], [23, 24], [23, 24 + h * 1.5], [-23, 25]], fold, (x, y, z) => {
    const k = (z - 24) / Math.max(1, (x + 23) / 46 * h * 1.5 + 1);
    return Math.floor(k * 5) % 2 ? fold : foldLo;
  });
  S.slab([[-24, -13, 26], [24, -13, 25.5 + h * 1.5], [24, -4, 25.5 + h * 1.5], [-24, -4, 26]], 2.6, woodHi);
  // ふいごを押す手（右奥から）
  const top = 27 + h * 1.5 * 0.9;
  S.ell(16, -8, top + 2, 5, 4, 2.6, skin);
  S.rod([17, -8, top + 3], [25, -10, top + 5], 2.4, 2.6, skin);
  S.rod([25, -10, top + 5], [31, -11, top + 6], 3.4, 3.6, cuff);
  S.rod([13, -5, top + 2], [11, -3, top - 1], 1.4, 1.2, skin);
  // 鍵盤を弾く手（手前から）
  const hx = -10 + key * 4, hz = 30 - press;
  for (let k = -1; k <= 2; k++) S.rod([hx + k * 2.7, 17, hz + 0.6], [hx + k * 2.7, 12, hz - 2], 1.3, 1.2, skin);
  S.ell(hx + 1.4, 18.4, hz + 1, 5.4, 4, 2.6, skin);
  S.rod([hx + 2, 20, hz], [hx + 4, 25, hz - 5], 3, 3.2, skin);
  S.rod([hx + 4, 25, hz - 5], [hx + 6, 29, hz - 10], 3.8, 4, cuff);
  // 音符
  for (let k = 0; k < 2; k++) {
    const u = ((t + k * 24) % 48) / 48;
    const p = [-26 + k * 8 + Math.sin(u * TAU) * 2, -8 - k * 4, 30 + u * 14];
    for (const [a, b] of [[0, 3], [1, 3], [0, 4], [1, 4], [2, 3], [2, 2], [2, 1], [2, 0], [3, 0], [4, 1]]) S.glint(p, k ? "#3b7ddd" : "#e8961c", a, b - 2);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return harmonium_iso;
},
function(){
const ney_flute_iso = (() => {
  // 葦笛ネイ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 33.37, OY = 62.23, K = 0.78;

const reed = ramp("#c89848"), band = ramp("#8a5c28", 0.5), bandLit = ramp("#ffe070", 0.3), pipe = ramp("#7a6478", 0.56);
const hole = flat("#251728");

function build(t, S) {
  const ph = t * TAU / N;
  const bob = Math.round(Math.sin(ph));
  const A = [-4, -24, 40 + bob], B = [4, 24, 4 + bob];
  const at = u => [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u];
  const L = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]);
  const lit = Math.floor(t / 8) % 6;
  const nodes = [0.17, 0.32, 0.47, 0.62, 0.77, 0.92];
  // 葦の筒
  S.rod(A, B, 4.6, 5.6, reed, (x, y, z) => {
    for (let i = 0; i < nodes.length; i++) if (Math.abs(z - nodes[i] * L) < 1.3) return i === lit ? bandLit : band;
    return reed;
  });
  nodes.forEach((u, i) => {
    const r = 5.3 + u;
    S.rod(at(u - 0.012), at(u + 0.012), r, r, i === lit ? bandLit : band);
  });
  // 吹き口
  S.rod(at(-0.09), at(0.03), 5.4, 5.6, pipe);
  S.rod(at(-0.11), at(-0.085), 3.6, 3.6, hole);
  // 指穴（手前の上側）
  for (const u of [0.395, 0.545, 0.695, 0.845]) {
    const q = at(u);
    S.ell(q[0] + 4.2, q[1] + 1, q[2] + 2.6, 1.9, 1.9, 1.9, hole);
  }
  if (lit >= 0) S.spark([nodes[lit] * 8 - 4 + 5, at(nodes[lit])[1], at(nodes[lit])[2] + 5], t % 8 > 2 && t % 8 < 6 ? 3 : 1, "#ffcb3d");
  // 息の白い筋
  for (let k = 0; k < 3; k++) {
    const u = ((t * 2 + k * 16) % 48) / 48;
    const y = -40 + u * 9 - k * 2, z = 52 - u * (10 - k * 2) - k * 4 + bob;
    S.trail([0, y, z], [0, y + 5, z - 2], k % 2 ? "#8fb8e8" : "#b4d0f4");
  }
  // 音の細い曲線
  for (let k = 0; k < 3; k++) {
    const u = ((t + k * 16) % 48) / 48;
    const c = ["#3b7ddd", "#a45cd8", "#3aa845"][k];
    const n = 6 + Math.round(u * 12);
    for (let i = 0; i < n; i++) {
      const v = i / (n - 1) - 0.5;
      const w = Math.sin(v * TAU * 1.5 + ph * 2) * 2.2;
      const p = [7 + u * 12 + v * 6, 15 - u * 26 - v * 6, 3 + u * 8 + w + k];
      S.glint(p, c);
      S.glint(p, c, 1, 0);
    }
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ney_flute_iso;
},
function(){
const autoharp_iso = (() => {
  // 和音ボタンのオートハープ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 37.99, OY = 43.02, K = 0.67;

const wood = ramp("#c47a3e"), woodHi = ramp("#e6a65c"), woodLo = ramp("#733828"), bar = ramp("#6e5880"), barDown = ramp("#46304c", 0.5);
const tag = ramp("#f4e8d0", 0.3), gold = ramp("#ffcb3d", 0.45), hole = flat("#251728"), skin = ramp("#f4b184", 0.4);
const red = ramp("#ec3d3c"), cuff = ramp("#3b7ddd");

function build(t, S) {
  const step = t % 24;
  const chord = Math.floor(t / 24) % 2 ? 3 : 1;
  const down = step < 18 ? 1 : 0;
  // 台形の木胴
  const shape = [[-26, -22], [6, -22], [31, 22], [-26, 22]];
  S.vpr(0, 8, shape, wood, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) {
      const d = Math.hypot(x - 17, y - 14);
      if (d < 4.4) return hole;
      if (d < 6) return gold;
      if (x < -21 || y < -19.5 || y > 19.5 || x > 6 + (y + 22) * 0.568 - 3.4) return woodHi;
      return Math.floor(y + 40 + Math.sin(x / 6) * 1.6) % 6 ? wood : woodLo;
    }
    return z > 6 || z < 1.6 ? woodHi : wood;
  });
  // 調律ピンと駒
  S.box(-23.5, 0, 9, 2.6, 21, 1.4, woodLo);
  for (let y = -18; y <= 18; y += 4.5) S.ell(-23.5, y, 11, 1.3, 1.3, 1.3, tag);
  S.rod([5, -20, 9.5], [27, 20, 9.5], 1.5, 1.5, hole);
  // 弦（棒が下がると爪の通った弦が虹色に震える）
  const RAIN = ["#ff5a5a", "#ff9c32", "#ffe04a", "#6ede5a", "#4ad8e8", "#5a8cff", "#c06cf0"];
  const pickY = step < 14 ? -20 + step * 3 : 19 - (step - 14) * 3.9;
  for (let i = 0; i < 9; i++) {
    const y = -18 + i * 4.5;
    const x1 = 5 + (y + 22) * 0.54;
    const passed = step < 14 ? pickY - y : 24;
    const ring = passed >= 0 && step < 22 && passed < 34;
    const c = ring ? RAIN[(i + Math.floor(t / 2)) % 7] : "#e8ecf6";
    let prev = [-21, y, 9];
    for (let j = 1; j <= 8; j++) {
      const x = -21 + (x1 + 21) * j / 8;
      const w = ring ? Math.sin(j / 8 * Math.PI) * Math.sin(j * 2.2 + t * 2.4) * 1.2 : 0;
      const q = [x, y + w, 9];
      S.line(prev, q, c);
      prev = q;
    }
  }
  // 和音の押し棒
  for (let k = 0; k < 4; k++) {
    const x = -19 + k * 4.6, d = k === chord && down ? 1.8 : 0;
    S.box(x, 0, 12.5 - d, 1.5, 21.5, 1.6, d ? barDown : bar, (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5 && ((ly + 40) % 10) < 3.2) return d ? gold : tag;
      return d ? barDown : bar;
    });
    for (const y of [-21, 21]) S.box(x, y, 9.5 - d * 0.5, 1.5, 1.4, 2, woodLo);
  }
  // 爪を持つ手
  const py = pickY;
  S.slab([[10, py - 1, 11], [17, py - 3.4, 15], [17, py + 3.4, 15]], 1.6, red);
  S.ell(20, py, 17, 4.8, 4.4, 3.2, skin);
  S.rod([17, py - 2, 17], [14, py - 1.4, 14], 1.6, 1.3, skin);
  S.rod([22, py + 1, 18], [29, py + 3, 20], 2.8, 3, skin);
  S.rod([29, py + 3, 20], [34, py + 4, 21], 3.6, 3.8, cuff);
  if (step < 14) S.spark([9, py, 12], step % 3 === 0 ? 3 : 2, RAIN[step % 7]);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return autoharp_iso;
},
function(){
const toy_doctor_kit_iso = (() => {
  // お医者さんごっこセット　12fps・48コマ（アイソメトリック立体）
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

  const OX = 34.8, OY = 59.2, K = 0.8;

const white = ramp("#dce4f2", 0.4), red = ramp("#ec3d3c"), gold = ramp("#ffcb3d", 0.45), blue = ramp("#3b7ddd");
const green = ramp("#3aa845"), pink = ramp("#ff9cc0", 0.45), gray = ramp("#b9c0d4", 0.45), inner = ramp("#8fc4ee", 0.45);
const dark = flat("#5e5e7c");

function build(t, S) {
  const u = (t + 14) % 48;
  const open = u < 6 ? u / 6 : u < 38 ? 1 : u < 44 ? (44 - u) / 6 : 0;
  const hop = open >= 1 ? Math.abs(Math.sin((u - 6) * Math.PI / 16)) : 0;
  // 箱（中が見えるように底と壁で作る）
  S.box(0, 0, 1.5, 22, 13, 1.5, white);
  S.box(0, -12, 9, 22, 1.5, 9, white);
  S.box(-21, 0, 9, 1.5, 12, 9, white);
  S.box(21, 0, 9, 1.5, 12, 9, white, (x, y, z) => (z > 14.5 && z < 16 ? gray : white));
  S.box(0, 11.5, 9, 22, 1.5, 9, white, (x, y, z, nx, ny) => {
    if (ny > 0.5) {
      const v = z - x * 0.3; // 斜めの面でもハートの形が読めるように傾きを少し戻す
      const lobe = Math.hypot(Math.abs(x) - 4, v - 11) < 4.6, tip = v <= 11 && v > 2 && Math.abs(x) < (v - 2) * 0.96;
      if (lobe || tip) return Math.hypot(x + 4.8, v - 12.4) < 1.5 ? white : red;
      if (z > 14.5 && z < 16) return gray;
    }
    return white;
  });
  for (const x of [-15, 15]) S.box(x, 13.4, 15, 2.4, 1, 3.4, gold);
  S.box(0, 0, 9, 20, 11, 1, gray);
  // ふた（奥の辺を軸に開く）
  S.xf(Rx(open * 1.85), [0, -13, 18]);
  S.box(0, 0, 21, 22, 13, 3, white, (x, y, z, nx, ny, nz) => (nz < -0.5 && Math.abs(x) < 19 && Math.abs(y) < 10.5 ? inner : white));
  S.chain([[-8, 4, 24], [-8, 4, 28], [8, 4, 28], [8, 4, 24]], 2, 2, red);
  S.xf(null);
  if (open > 0.3) {
    // 聴診器
    const z = 3 + open * 17 + hop * 5;
    S.chain([[-17, 0, z + 14], [-16, 1, z + 4], [-11, 2, z], [-6, 1, z + 4], [-5, 0, z + 14]], 2, 2, blue);
    S.chain([[-11, 2, z], [-8, 4, z - 6], [0, 6, z - 5]], 1.7, 1.7, blue);
    for (const x of [-17, -5]) S.ell(x, 0, z + 15, 3, 3, 3, red);
    S.ell(2, 7, z - 4, 5.6, 4.4, 5.6, gold);
    S.ell(3, 10.6, z - 3.6, 3.2, 1.2, 3.2, gray);
    // 注射の玩具
    const z2 = 2 + open * 17 + (open >= 1 ? Math.abs(Math.sin((u + 2) * Math.PI / 16)) * 6 : 0);
    S.xf(Ry(0.45), [11, -2, z2 + 8]);
    S.cyl(11, -2, z2, z2 + 17, 3.4, 3.4, pink, (x, y, z3) => (y > -2 && (z3 - z2) % 3.4 < 1 && z3 > z2 + 2 && z3 < z2 + 14 ? white : pink));
    S.cyl(11, -2, z2 - 1.6, z2 + 1, 4.6, 4.6, gold);
    S.cyl(11, -2, z2 + 16, z2 + 18, 6, 6, gold);
    S.cyl(11, -2, z2 + 18, z2 + 24, 1.6, 1.6, green);
    S.cyl(11, -2, z2 + 23, z2 + 25.5, 4, 4, green);
    S.cyl(11, -2, z2 - 8, z2 - 1, 0.8, 2.2, gray);
    S.xf(null);
  }
  if (open >= 1 && u % 8 < 4) {
    S.spark([-30, 2, 34 + (u % 16 < 8 ? 0 : 5)], 2, "#ffcb3d");
    S.spark([20, -16, 34 - (u % 16 < 8 ? 0 : 6)], 2, "#63aef5");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return toy_doctor_kit_iso;
},
function(){
const pond_yacht_iso = (() => {
  // 池に浮かべる帆走玩具　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 58, K = 0.8;

const water = ramp("#3b7ddd", 0.4), waterHi = ramp("#63aef5", 0.3), foam = ramp("#b4e0ff", 0.25);
const red = ramp("#d02432"), redLo = ramp("#8a1224", 0.5), deck = ramp("#e6a65c", 0.45), mast = ramp("#9c5230");
const sail = ramp("#eef3fc", 0.28), sailStripe = ramp("#ff7a62", 0.4), white = flat("#f4f8ff"), dark = flat("#251728"), gold = ramp("#ffcb3d", 0.45);

function build(t, S) {
  const ph = t * TAU / N;
  const tilt = 0.09 * Math.sin(ph * 2);
  const bob = 1.4 * Math.sin(ph * 2 + 1);
  const dx = 2 * Math.sin(ph);
  // 水面と広がる波の輪
  S.cyl(0, 0, 0, 4, 28, 29, water, (x, y, z, nx, ny, nz) => {
    if (nz < 0.5) return z > 2.8 ? waterHi : water;
    const r = Math.hypot(x - dx, y);
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (Math.abs(r - (18 + u * 10)) < 0.8 && Math.floor(Math.atan2(y, x) * 5 + 40) % 6) return foam;
    }
    return r < 22 ? waterHi : water;
  });
  S.xf(Rx(tilt), [0, 0, 6], [dx, 0, bob]);
  // 船体
  const hull = [[-20, -8], [8, -9], [23, 0], [8, 9], [-20, 8]];
  const paint = (x, y, z, nx, ny, nz) => (nz > 0.5 ? deck : z > 11.4 ? deck : z > 9.6 && z < 10.8 ? sail : z < 6.6 ? redLo : red);
  S.vpr(3, 7, [[-18, -5], [8, -6], [18, 0], [8, 6], [-18, 5]], redLo);
  S.vpr(6.5, 12.5, hull, red, paint);
  S.dot([18, 4, 9.5], "#ffcb3d", 3);
  // 帆柱と二枚の帆
  S.rod([1, 0, 12], [1, 0, 56], 1.4, 1.2, mast);
  const emblem = (x, y, z) => (Math.hypot(x + 7, z - 28) < 4.2 ? sailStripe : z > 40 && z < 42 ? foam : sail);
  S.slab([[-1.5, 0, 52], [-19, 0, 17], [-1.5, 0, 16]], 1.8, sail, emblem);
  S.slab([[3.5, 0, 47], [21, 0, 15], [3.5, 0, 17]], 1.8, sail, (x, y, z) => (z > 18.5 && z < 20.5 ? sailStripe : sail));
  S.rod([1, 0, 15], [-20, 0, 15.5], 1, 1, mast);
  // 旗
  const w = Math.sin(ph * 4) * 1.8;
  S.slab([[1, 0, 57], [-12, w, 55], [1, 0, 50]], 1.6, red);
  const bow = [22, 0, 11];
  const hullPoint = [bow[0] * 1 + dx, bow[1], bow[2] + bob];
  S.xf(null);
  // 引き紐と持ち手の輪
  const end = [30, 14, 8];
  let prev = hullPoint;
  for (let i = 1; i <= 10; i++) {
    const u = i / 10;
    const q = [hullPoint[0] + (end[0] - hullPoint[0]) * u, hullPoint[1] + (end[1] - hullPoint[1]) * u, hullPoint[2] + (end[2] - hullPoint[2]) * u - Math.sin(u * Math.PI) * 4];
    S.line(prev, q, i % 3 ? "#d4ae86" : "#8a5412", 6);
    prev = q;
  }
  const ring = [];
  for (let i = 0; i <= 16; i++) ring.push([end[0] + 1 + Math.cos(i * TAU / 16) * 3.4, end[1] + 1.5 + Math.sin(i * TAU / 16) * 3.4, 7]);
  S.chain(ring, 1.2, 1.2, gold);
  // 船首のしぶき
  for (let k = 0; k < 3; k++) if ((t + k * 5) % 12 < 6) S.glint([23 + dx + k * 2, 5 - k * 4, 7 + k * 3 + bob], "#ffffff");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pond_yacht_iso;
},
function(){
const bouncy_hopper_iso = (() => {
  // ぴょんぴょん乗用バルーン馬　12fps・48コマ（アイソメトリック立体）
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

  const OX = 38.86, OY = 62.8, K = 0.76;

const blue = ramp("#3078e0", 0.52), blueLo = ramp("#2450b8", 0.52), blueHi = ramp("#52a4f6", 0.4), muzzle = ramp("#a8dcff", 0.4);
const red = ramp("#ec3d3c"), gold = ramp("#ffcb3d", 0.45), pink = flat("#ff8ab0"), dark = flat("#251728"), white = flat("#ffffff"), gray = ramp("#8a8ea8");

function build(t, S) {
  const u = ((t + 13) % 24) / 24;
  let h = 0, sx = 1, sz = 1;
  if (u < 0.14) { sx = 1.14; sz = 0.82; }
  else if (u < 0.24) { sx = 1.06; sz = 0.93; }
  else {
    const v = (u - 0.24) / 0.76;
    h = 9 * Math.sin(v * Math.PI);
    if (v < 0.2 || v > 0.85) { sx = 0.95; sz = 1.05; }
  }
  S.base(Rz(-0.1));
  // つぶれ・のび
  const P = (x, y, z) => [x * sx, y * sx, z * sz + h];
  const E = (x, y, z, rx, ry, rz, m) => { const p = P(x, y, z); S.ell(p[0], p[1], p[2], rx * sx, ry * sx, rz * sz, m); };
  const R = (a, b, r0, r1, m) => S.rod(P(a[0], a[1], a[2]), P(b[0], b[1], b[2]), r0 * sx, r1 * sx, m);
  // 脚
  for (const y of [-8, 8]) for (const x of [-13, 11]) {
    const fx = x + (x > 0 ? 3 : -3);
    R([x, y * 0.8, 17], [fx, y * 1.2, 4], 5.4, 5, y < 0 ? blueLo : blue);
    E(fx, y * 1.2, 4, 5.4, 5.4, 4.2, y < 0 ? blueLo : blue);
  }
  // しっぽ
  R([-17, 0, 23], [-25, 0, 31], 3.6, 2.6, blue);
  E(-25, 0, 33, 3, 3, 3, blueHi);
  // 丸い胴と首
  E(-2, 0, 21, 19, 12.5, 12.5, blue);
  R([8, 0, 24], [15, 0, 39], 8, 7, blue);
  for (let k = 0; k < 4; k++) E(5.5 + k * 1.6, 0, 33 + k * 4.6, 4.4, 3.2, 3.8, red);
  // 頭と鼻先
  E(17, 0, 43, 9.5, 8.6, 9, blue);
  R([18, 0, 42], [28, 0, 36], 6.8, 5.8, blue);
  E(28.5, 0, 35.5, 6.2, 6.4, 5.8, muzzle);
  S.dot(P(33, 3.5, 38), "#251728", 4); S.dot(P(31, 5.8, 38), "#251728", 4);
  S.line(P(30, 6.6, 33), P(33.5, 3, 32.5), "#251728", 4);
  // 耳の取っ手
  for (const s of [-1, 1]) {
    R([15, s * 4, 48], [11, s * 9, 59], 3, 2.6, s < 0 ? blueLo : blue);
    E(10.5, s * 10, 60, 4.2, 4.2, 4.2, gold);
  }
  // 顔
  if (h < 0.5) {
    S.line(P(20, 8.8, 44), P(22, 8.8, 46), "#251728", 5); S.line(P(22, 8.8, 46), P(24, 8.6, 44), "#251728", 5);
  } else {
    E(22, 7.4, 45.5, 2.8, 2, 3.4, dark);
    S.glint(P(22, 9.6, 47), "#ffffff"); S.glint(P(22, 9.6, 47), "#ffffff", 1, 0);
  }
  E(21, 7.8, 39.5, 2.6, 1.4, 1.8, pink);
  // 鞍
  E(-6, 0, 32.5, 9, 9, 3.4, red);
  for (const s of [-1, 1]) S.line(P(-13, s * 8.6, 33), P(1, s * 8.6, 33), "#ffcb3d", 4);
  E(-4, 11.6, 22, 3, 1.4, 5, muzzle);
  if (h < 0.5 && u < 0.24) {
    const d = u * 16;
    for (const [x, y] of [[-26, 10], [-22, 16], [20, 16]]) S.spark([x - d * 0.6, y + d * 0.6, 3], 1, "#8a8ea8");
    for (const [x, y] of [[28, 0], [24, -12]]) S.spark([x + d * 0.6, y - d * 0.6, 3], 1, "#8a8ea8");
  }
  if (h > 6) for (let k = 0; k < 4; k++) S.trail([-16 + k * 10, 10, 0], [-14 + k * 10, 10, 0], "#8a8ea8");
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bouncy_hopper_iso;
},
function(){
const paper_popper_iso = (() => {
  // 紙でっぽう　12fps・48コマ（アイソメトリック立体）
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

  const OX = 44.68, OY = 61.24, K = 0.72;

const top = ramp("#63aef5", 0.45), mid = ramp("#3b7ddd"), low = ramp("#2a50a8");
const gold = ramp("#ffcb3d", 0.4), goldHi = ramp("#ffe680", 0.3), goldLo = ramp("#e8a828", 0.45), orange = ramp("#ff9c32", 0.45);
const skin = ramp("#f4b184", 0.4), cuff = ramp("#d02432"), white = ramp("#fff8e0", 0.2);

function build(t, S) {
  const u = (t + 24) % 48;
  let ang, pop = 0;
  if (u < 12) ang = -0.9 - 0.15 * Math.sin(u / 12 * Math.PI);
  else if (u < 18) ang = -0.9 + (u - 11) / 7 * 1.15;
  else if (u < 38) { ang = 0.12; pop = u < 20 ? (u - 17) / 3 : 1; }
  else ang = 0.12 - (u - 37) / 11 * 1.02;
  const py = -20, pz = 46;
  // 手首を中心にした縦の面の上で振る（a=左向き, b=下向き, x=奥行き）
  const P = (a, b, x) => {
    const dx = -a * Math.cos(ang) - b * Math.sin(ang), dz = -a * Math.sin(ang) + b * Math.cos(ang);
    return [x || 0, py - dx * 0.9, pz - dz * 0.9];
  };
  if (pop > 0) {
    const L = 14 + pop * 14;
    S.slab([P(3, 2, 0), P(18, 2 + L * 0.9, 3), P(24, 4 + L, 3)], 1.6, goldHi);
    S.slab([P(3, 2, 0), P(24, 4 + L, 3), P(19, -2 + L * 0.7, -3)], 1.6, gold);
    S.slab([P(3, 2, 0), P(19, -2 + L * 0.7, -3), P(30, -2 + L * 0.75, 2)], 1.6, goldLo);
    S.slab([P(3, 2, 0), P(30, -2 + L * 0.75, 2), P(24, -10 + L * 0.5, -2)], 1.6, goldHi);
  }
  // 折った色紙（山折りで二つの面）
  S.slab([P(0, 0, 0), P(42, 8, 0), P(27, 14, 9)], 2, top);
  S.slab([P(0, 0, 0), P(27, 14, 9), P(26, 25, 1)], 2, mid);
  S.slab([P(0, 0, 0), P(42, 8, 0), P(27, 14, -9)], 2, low);
  S.line(P(2, 1, 1), P(39, 8, 1), "#b4e0ff", 3);
  if (pop === 0) S.line(P(8, 5, 8), P(28, 14, 10.4), "#ffe680", 3);
  // 持つ手
  const a = P(-1, -1, 2), b = P(-8, -7, 2), c = P(-13, -11, 2);
  S.ell(a[0], a[1], a[2], 5.6, 5.4, 5.4, skin);
  S.rod(a, P(3, 3, 7), 2.4, 2, skin);
  S.rod(a, b, 3.8, 3.6, skin);
  S.rod(b, c, 4.6, 4.6, cuff);
  if (u >= 14 && u < 19) {
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 20; i++) {
        const q = -2.2 - i * 0.04 - (18 - u) * 0.03;
        S.glint(P(-Math.cos(q + k * 0.05) * (30 + k * 5), -Math.sin(q) * (20 + k * 5), 0), k === 1 ? "#8a8ea8" : "#b9c0d4");
      }
    }
  }
  if (u >= 18 && u < 34) {
    // ぱんと弾ける立体の星
    const g = Math.min(1, (u - 17) / 3) * (u < 26 ? 1 : 0.7);
    const C0 = [0, 20, 9];
    for (let i = 0; i < 8; i++) {
      const q = i * TAU / 8 + 0.2, r = (i % 2 ? 9 : 14) * g;
      S.rod(C0, [C0[0] + Math.cos(q) * r * 0.55, C0[1] - Math.cos(q) * r * 0.55, C0[2] + Math.sin(q) * r], 3.6 * g, 0.5, orange);
    }
    S.ell(C0[0] + 2, C0[1] + 2, C0[2] + 2, 5 * g, 5 * g, 5 * g, gold);
    S.ell(C0[0] + 4, C0[1] + 4, C0[2] + 4, 2.6 * g, 2.6 * g, 2.6 * g, white);
    const d = (u - 18) * 0.5;
    S.spark([10, 2 - d, 3], 2, "#ffcb3d");
    S.spark([-10, 34 + d, 26 + d * 0.6], 2, "#ff9c32");
    S.spark([16, -12 - d, 14 - d * 0.3], 1, "#ec3d3c");
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return paper_popper_iso;
},
function(){
const windsurfing_iso = (() => {
  // ウインドサーフィン　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40.8, OY = 56.8, K = 0.8;

const sea = ramp("#3b7ddd", 0.45), seaHi = ramp("#63aef5", 0.35), seaLo = ramp("#2a50a8", 0.45), foam = ramp("#b4e0ff", 0.2);
const board = ramp("#eef3fc", 0.3), red = ramp("#d02432"), orangeRed = ramp("#ff7a62", 0.35), yellow = ramp("#ffd030", 0.4);
const teal = ramp("#3cc8c0", 0.45), blue = ramp("#3b7ddd"), mast = ramp("#8a8ea8"), boom = ramp("#3c3a52", 0.5);
const skin = ramp("#f4b184", 0.4), suit = ramp("#3a4070", 0.5), vest = ramp("#ff9c32", 0.45), hair = ramp("#9c5230");

function build(t, S) {
  const ph = t * TAU / N;
  const lean = 0.08 * Math.sin(ph * 2);
  const bob = Math.sin(ph * 2 + 1.2);
  // 波打つ海の板
  S.vpr(0, 7, [[-30, -12], [28, -12], [32, -6], [32, 12], [-30, 12]], sea, (x, y, z, nx, ny, nz) => {
    const w = Math.sin(x * 0.42 - ph * 6 + y * 0.25);
    if (nz > 0.5) return w > 0.82 ? foam : w > -0.1 ? seaHi : sea;
    return z + w * 1.4 > 5 ? seaHi : z + w * 1.4 > 2.4 ? sea : seaLo;
  });
  S.xf(Rx(lean), [0, 0, 8], [0, 0, bob]);
  // 板
  S.vpr(7, 10.5, [[-24, -5.5], [14, -6], [28, 0], [14, 6], [-24, 5.5]], board, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.abs(y) < 1.6 ? red : board) : z < 8.8 ? red : board));
  // 帆柱と帆
  const cloth = (x, y, z) => {
    const s = 62 - z + x * 0.3;
    if (s < 16) return orangeRed;
    if (s < 26) return yellow;
    if (s < 35) return board;
    if (s < 44) return teal;
    return blue;
  };
  S.slab([[1, 0, 59], [12, 0, 54], [23, 0, 42], [27, 0, 26], [21, 0, 17], [1, 0, 14]], 2, board, cloth);
  S.line([2, 1.4, 47], [18, 1.4, 45], "#251728", 2);
  S.line([2, 1.4, 25], [26, 1.4, 29], "#251728", 2);
  S.rod([0, 0, 9], [1, 0, 61], 1.5, 1.2, mast);
  // 選手（後ろに体を反らす）
  S.rod([-8, 3, 11], [-15, 4, 17], 2.6, 3, skin);
  S.rod([-15, 4, 17], [-17, 5, 24], 3, 3.6, suit);
  S.rod([-3, 6, 11], [-10, 7, 18], 2.8, 3.2, skin);
  S.rod([-10, 7, 18], [-16, 6, 24], 3.4, 4, suit);
  S.rod([-17, 5.5, 23], [-21, 5.5, 35], 4.8, 4.8, suit, (x, y, z) => (z > 4 && z < 10 ? vest : suit));
  S.ell(-21.5, 5.5, 36, 4.8, 5.4, 4, vest);
  S.ell(-21, 5.5, 43, 5.4, 5.4, 5.4, skin);
  S.ell(-22, 5.2, 45.4, 5.8, 5.8, 4.2, hair);
  S.dot([-16, 8.4, 43], "#251728", 4);
  // 腕とブーム
  S.rod([-12, 2, 30], [23, 1.5, 30], 1.4, 1.4, boom);
  S.rod([-21, 8, 37], [-15, 8, 30], 2.4, 2, skin);
  S.rod([-15, 8, 30], [-6, 3, 30], 1.9, 1.7, skin);
  S.ell(-5, 2.5, 30, 2.2, 2.2, 2.2, skin);
  S.xf(null);
  // 白い航跡としぶき
  for (let k = 0; k < 3; k++) {
    const u = ((t * 2 + k * 16) % 48) / 48;
    const x = -25 - u * 8, y = -6 + k * 8;
    S.trail([x, y, 7.5], [x + 4 + u * 9, y, 7.5], "#ffffff");
  }
  for (let k = 0; k < 6; k++) {
    const u = ((t * 3 + k * 8) % 24) / 24;
    const p = [27 + u * 7 - k, (k % 3 - 1) * 5, 9 + Math.sin(u * Math.PI) * (6 + k % 3 * 3)];
    S.glint(p, k % 2 ? "#ffffff" : "#63aef5");
    S.glint(p, "#ffffff", 0, 1);
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return windsurfing_iso;
}
]);
