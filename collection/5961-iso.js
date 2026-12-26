window.pixelBatch("5961-iso",[
function(){
const leapfrog_iso = (() => {
  // ぴょんと馬跳び　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39, OY = 57, EDGE = 4;
  const grass = ramp("#4aab45"), soil = ramp("#a05a2c"), tuft = flat("#8bd458"), stone = flat("#cdf589");
  const skin = ramp("#f5bd8e", 0.45), shoe = ramp("#4a4a68"), ink = flat("#251728"), white = flat("#ffffff"), cheek = flat("#f57aa0"), dust = flat("#d4d9e6");
  const teams = [
    { top: ramp("#d02432"), pants: ramp("#6e0f1e", 0.45), hair: ramp("#73381f") },
    { top: ramp("#3d7fd6"), pants: ramp("#2b4d9c"), hair: ramp("#4a2418", 0.4) }
  ];

  function build(t, S) {
    const f = (t + 10) % 48, half = f < 24 ? 0 : 1, u24 = f % 24;
    const colA = teams[half ? 0 : 1], colB = teams[half ? 1 : 0];
    const scroll = u24 > 18 ? ease((u24 - 18) / 6) * 17 : 0;
    // 芝の地面
    S.box(0, 0, 1, 23, 9, 1, soil);
    S.box(0, 0, 2.8, 23, 9, 0.8, grass);
    for (let k = 0; k < 9; k++) {
      const x = ((k * 11 - scroll - half * 17 + 340) % 34) - 15, y = ((k * 7) % 15) - 7;
      S.dot(x, y, 4.4, tuft[2], 1, 2); S.dot(x + 1.4, y - 0.6, 4, stone[2]);
    }
    const G = 3.6;
    function head(x, y, z, c) {
      S.ell(x, y, z, 6.8, 6.8, 6.6, skin, (lx, ly, lz) => (lz > z + 3 || (lx < x - 1.6 && lz > z - 3) ? c.hair : skin));
      S.ell(x - 1, y, z + 3, 7, 7, 4.8, c.hair, (lx, ly, lz) => (lz > z + 2.6 || lx < x - 3 ? c.hair : null));
      S.chain([[x + 1, y, z + 7], [x + 3, y, z + 9]], 1.4, 0.8, c.hair);
      for (const ey of [-2.4, 2.8]) {
        S.dot(x + 6.8, y + ey, z + 0.8, ink[2], 2, 2, 3);
        S.dot(x + 6.8, y + ey, z + 1, white[2], 1, 1, 4);
      }
      S.dot(x + 5, y + 5, z - 2, cheek[2], 2, 1, 3);
    }
    // 前かがみの子
    function bent(x, c) {
      for (const y of [-3.6, 3.6]) {
        S.chain([[x - 5, y, G + 12], [x - 6, y, G + 2]], 2.6, 2.4, c.pants);
        S.ell(x - 5, y, G + 1.4, 3.4, 2.4, 1.6, shoe);
        S.chain([[x + 3, y * 1.35, G + 14], [x, y * 1.35, G + 7]], 2, 1.7, skin);
      }
      S.chain([[x - 5, 0, G + 13], [x + 2.6, 0, G + 15.4]], 5.4, 5.6, c.top);
      S.ell(x - 5.4, 0, G + 12.6, 5.2, 5.6, 4.8, c.pants);
      head(x + 8.6, 0, G + 16.4, c);
    }
    // 跳ぶ子
    function jumper(x, z, c, pose) {
      for (const s of [-1, 1]) {
        if (pose === 1) {
          S.chain([[x, s * 3, z + 1], [x + 2, s * 11, z + 4]], 3, 2.6, c.pants);
          S.chain([[x + 2, s * 11, z + 4], [x + 3, s * 15, z + 5]], 2, 1.9, skin);
          S.ell(x + 3.6, s * 16.6, z + 5.6, 2.4, 2.6, 2.6, shoe);
        } else {
          S.chain([[x, s * 3, z + 1], [x + 2, s * 4, z - 4]], 2.8, 2.6, c.pants);
          S.chain([[x + 2, s * 4, z - 4], [x, s * 4, z - 9]], 2, 1.9, skin);
          S.ell(x + 1, s * 4, z - 10, 3.4, 2.4, 1.8, shoe);
        }
      }
      S.chain([[x, 0, z + 1], [x + 2, 0, z + 7]], 5.2, 4.8, c.top);
      S.ell(x, 0, z, 4.8, 5.4, 3.6, c.pants);
      head(x + 4, 0, z + 14.5, c);
      for (const s of [-1, 1]) {
        const end = pose === 1 ? [x + 5, s * 5, z - 3] : [x + 4, s * 9, z + 3];
        S.chain([[x + 2, s * 4.6, z + 7], end], 2, 1.8, skin);
        S.ell(end[0], end[1], end[2], 2.1, 2.1, 2.1, skin);
      }
    }
    let jx, jz, pose = 0;
    if (u24 < 4) { jx = -17; jz = G + 11.6 - (u24 > 1 ? 2 : 0); }
    else if (u24 < 18) {
      const u = (u24 - 3) / 15;
      jx = -17 + 34 * u;
      jz = G + 11.6 + Math.sin(u * Math.PI) * 13;
      pose = u > 0.15 && u < 0.85 ? 1 : 0;
    } else { jx = 17 - scroll; jz = G + 11.6 - (u24 < 21 ? 2 : 0); }
    bent(-scroll, colA);
    if (u24 < 21) jumper(jx, jz, colB, pose);
    else bent(jx, colB);
    if (u24 >= 18 && u24 < 21) for (const s of [-1, 1]) { S.dot(jx + 2, s * 9, 6, dust[2], 2, 1); S.dot(jx + 3, s * 11, 8, dust[2]); }
    if (u24 >= 6 && u24 < 12) for (const s of [-4, 4]) S.line([jx - 9, s, jz - 6], [jx - 13, s, jz - 10], dust[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return leapfrog_iso;
},
function(){
const speech_lectern_iso = (() => {
  // 表彰式の演台　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39, OY = 58, EDGE = 4;
  const wood = ramp("#a05a2c"), woodHi = ramp("#cc8447"), woodDk = ramp("#73381f"), top = ramp("#eab676"), gold = ramp("#ffcb3d"), goldDk = ramp("#cf8d1e");
  const metal = ramp("#a9adc4"), mic = ramp("#4a4a68", 0.5), leaf = ramp("#4aab45"), vase = ramp("#3d7fd6"), white = flat("#ffffff"), yellow = flat("#fff09a");
  const petals = [ramp("#d02432"), ramp("#fff0de", 0.45), ramp("#f57aa0"), ramp("#f57aa0")], lamp = ramp("#77789a");

  function build(t, S) {
    const ph = t * TAU / N;
    S.box(0, 0, 1.6, 17, 13, 1.6, woodDk);
    S.box(0, 0, 4.4, 15, 11.4, 1.4, wood);
    const sweep = -30 + (t * 2) % 96;
    // 胴（前面の飾り枠と金の紋章）
    S.box(0, 0, 17, 12.5, 9, 11.4, wood, (x, y, z, nx, ny) => {
      const a = ny > 0.5 ? x : y, w = ny > 0.5 ? 12.5 : 9;
      if (Math.abs(a) > w - 1.8) return woodHi;
      if (z > 25.6 || z < 8.4) return woodDk;
      if (Math.abs(a) > w - 3.4 || z > 24 || z < 10) return woodDk;
      if (ny > 0.5) {
        const d = Math.hypot(x, (z - 17) * 1.05);
        if (d < 2) return yellow;
        if (d < 3.6) return gold;
        if (d > 4.6 && d < 6.6 && z < 20 && Math.floor(Math.atan2(z - 17, x) * 4 + 20) % 2 === 0) return gold;
        if (d > 4.6 && d < 6.6 && z < 20) return goldDk;
      }
      return (Math.floor(a * 1.3 + Math.sin(z * 0.3) * 2 + 40) % 7 === 0) ? woodDk : wood;
    });
    // 傾いた天板
    S.xf(Rx(-0.18), [0, 0, 30], [0, 0, 0]);
    S.box(0, 0, 30, 15.4, 11.6, 1.8, top, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 30.2 ? gold : goldDk;
      const d = x + y * 0.6 - sweep;
      if (d > 0 && d < 3.6) return yellow;
      return Math.abs(x) > 13.4 || Math.abs(y) > 9.6 ? woodHi : top;
    });
    S.xf(null);
    // 細いマイク
    S.cyl(4, -8, 31, 33.6, 2.8, 2.4, mic);
    S.chain([[4, -8, 33], [4, -8, 41], [5, -5, 46], [7, 0, 47]], 0.8, 0.8, metal, null, 0.7);
    S.ell(7, 2.8, 47, 2.8, 3.4, 2.8, mic, (x, y, z) => ((Math.floor(x * 1.2) + Math.floor(z * 1.2)) % 3 === 0 ? metal : mic));
    S.ell(7.2, 1, 47, 2.2, 1.2, 2.2, gold);
    // 花
    S.cyl(-10, -1, 31, 36, 2.8, 4, vase);
    for (const [dx, dy] of [[-5, 1], [1, 5], [-3, -4], [4, 2]]) S.chain([[-10, -1, 36], [-10 + dx, dy - 1, 40]], 2, 0.8, leaf);
    [[-13.5, 0, 40], [-10, -2, 44], [-7, 2, 40], [-11, 3.5, 38]].forEach(([x, y, z], i) => {
      const sw = Math.sin(ph * 2 + i * 1.7) * 0.6;
      for (let k = 0; k < 5; k++) {
        const a = k * TAU / 5 - 1.5;
        S.ell(x + sw + Math.cos(a) * 1.7, y - Math.cos(a) * 1.7, z + Math.sin(a) * 2.2, 1.8, 1.8, 1.8, petals[i]);
      }
      S.ell(x + sw + 1.6, y + 1.6, z + 0.6, 1.3, 1.3, 1.3, gold);
    });
    // ライトと光
    const L = [13, -13, 49];
    S.line([L[0] + 2, L[1] - 2, L[2]], [L[0] + 4, L[1] - 4, L[2] + 4], lamp[1]);
    S.chain([[L[0] + 1.6, L[1] - 1.6, L[2] + 1.6], [L[0] - 1.4, L[1] + 1.4, L[2] - 1.4]], 2.6, 4, lamp, null, 0.8);
    S.ell(L[0] - 1.6, L[1] + 1.6, L[2] - 1.6, 4.4, 4.4, 4.4, mic, (x, y, z) => (x - L[0] - (y - L[1]) + (z - L[2]) < -4 ? (Math.sin(ph * 4) > 0 ? yellow : gold) : null));
    S.ell(L[0] - 1.2, L[1] + 3, L[2] - 3.2, 2.8, 2.8, 2.8, Math.sin(ph * 4) > 0 ? yellow : gold);
    for (let k = 0; k < 9; k++) {
      const u = ((k + t * 9 / N) % 9) / 9;
      for (const [tx, ty, tz] of [[-4, 8, 45], [10, 8, 33]]) {
        const a = [L[0] - 4, L[1] + 4, L[2] - 4];
        if (k % 2 === 0) S.dot(a[0] + (tx - a[0]) * u, a[1] + (ty - a[1]) * u, a[2] + (tz - a[2]) * u, u < 0.5 ? gold[2] : yellow[2], 1, 1, -30);
      }
    }
    const u = t % 24;
    if (u < 10) { const p = S.at(6.4, 5, 48); S.spark(p[0], p[1], u < 2 || u > 7 ? 2 : u < 4 || u > 5 ? 3 : 4, white[2], gold[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return speech_lectern_iso;
},
function(){
const frozen_daiquiri_iso = (() => {
  // 凍らせダイキリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 38, OY = 64, EDGE = 4;
  const glass = ramp("#6fbdf0", 0.45), glassB = ramp("#3d7fd6", 0.45), stem = ramp("#bdeeff", 0.45), rimC = ramp("#dcf8ee", 0.35);
  const ice = ramp("#dcf8ee", 0.36), iceB = ramp("#c0f0d0", 0.4), white = flat("#ffffff"), frost = flat("#bdeeff");
  const rind = ramp("#2a7a3c"), pith = ramp("#e2ec62", 0.4), pulp = ramp("#8bd458"), strawR = ramp("#d02432"), strawW = ramp("#fff0de", 0.4);

  function build(t, S) {
    const ph = t * TAU / N;
    const slump = Math.pow(Math.max(0, Math.sin(ph - 0.6)), 2);
    // 台座と脚
    S.cyl(0, 0, 0, 2.4, 11, 9, glassB);
    S.cyl(0, 0, 2.4, 4, 8, 3, stem);
    S.cyl(0, 0, 4, 13, 2.4, 2.4, stem, (x, y) => (x - y > 2 ? glassB : stem));
    // 広口のグラス
    S.cyl(0, 0, 12, 18, 4, 12, glassB);
    S.cyl(0, 0, 18, 32, 12, 19, glass, (x, y, z) => {
      const a = Math.atan2(y, x);
      if (Math.abs(a - 2.0) < 0.12 || Math.abs(a - 2.3) < 0.05) return white;
      return ((Math.floor(x) * 3 + Math.floor(z) * 5) % 17 === 0) ? frost : glass;
    });
    S.cyl(0, 0, 32, 33.4, 19.6, 19.6, rimC);
    // 白緑の氷の山
    const top = 43 - slump * 6, wide = slump * 1.4;
    const speck = base => (x, y, z) => {
      const h = ((Math.floor(x * 1.3) * 7 + Math.floor(y * 1.3) * 13 + Math.floor(z * 1.3) * 5) % 29 + 29) % 29;
      return h === 0 ? white : h < 3 ? iceB : base;
    };
    S.ell(0, 0, 33, 16.6 + wide, 16.6 + wide, 3.4, iceB, speck(iceB));
    for (const [x, y, z, r] of [[-7, -2, 36, 8.4], [3, -8, 36, 8.4], [5, 5, 35.5, 8.4], [-5, 6, 35, 8]]) S.ell(x, y, z - slump * 1.5, r + wide, r + wide, r * 0.75, ice, speck(ice));
    S.ell(0, 0, top - 4, 9.6 + wide, 9.6 + wide, 8.4 - slump * 2.4, ice, speck(ice));
    S.ell(-slump * 2, slump * 2, top + 2, 5.4 + wide, 5.4 + wide, 4.6 - slump, ice, speck(ice));
    // 短い管
    S.chain([[-5, 7, 39], [-10, 12, 52]], 1.8, 1.8, strawW, (x, y, z) => ((Math.floor((z + x * 0.4) / 3) % 2) ? strawR : strawW), 0.8);
    // とろりと垂れる
    const drip = slump * 10;
    if (drip > 1) {
      S.chain([[5, 18.6, 33], [5.2, 19.4, 33 - drip]], 2.2, 1.7, ice, null, 0.8);
      S.ell(5.2, 19.6, 32 - drip, 2.4, 2.4, 2.8, ice);
    }
    // ライムの輪切り（縁に差す）
    const disc = r => { const p = []; for (let k = 0; k < 12; k++) { const a = k * TAU / 12; p.push([16 + Math.cos(a) * r, 36 + Math.sin(a) * r]); } return p; };
    S.fpr(-4, -1, disc(9.6), rind, (x, y, z, nx, ny) => {
      if (ny < 0.5) return rind;
      const d = Math.hypot(x - 16, z - 36), a = Math.atan2(z - 36, x - 16) - 0.3;
      if (d > 8.2) return rind;
      if (d > 6.6 || d < 1.4) return pith;
      return ((a / (TAU / 8)) % 1 + 1) % 1 < 0.16 ? pith : pulp;
    });
    // 霜のきらめき
    for (const [x, y, z, lag] of [[-10, 8, 37, 0], [4, -6, 44, 16], [14, 12, 26, 32], [-14, 12, 24, 8]]) {
      const u = (t + lag) % 48;
      if (u < 10) { const p = S.at(x, y, z); S.spark(p[0], p[1], u < 3 || u > 6 ? 2 : 3, white[2], frost[2]); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return frozen_daiquiri_iso;
},
function(){
const squeeze_acrobat_iso = (() => {
  // 握ると回る体操人形　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 61, EDGE = 4;
  const wood = ramp("#cc8447"), woodDk = ramp("#73381f"), knob = ramp("#d02432"), string = flat("#4a4a68"), stringB = flat("#d4d9e6");
  const shirt = ramp("#d02432"), pants = ramp("#3d7fd6"), skin = ramp("#eab676", 0.45), hair = ramp("#73381f"), ink = flat("#251728"), white = flat("#ffffff"), pink = flat("#f57aa0");
  const gold = flat("#ffcb3d"), goldHi = flat("#fff09a");

  function build(t, S) {
    let squeeze = 0, ang;
    if (t < 6) { squeeze = t / 6; ang = 0; }
    else if (t < 30) { squeeze = 1; ang = ease((t - 6) / 24) * TAU; }
    else {
      squeeze = t < 36 ? 1 - (t - 30) / 6 : 0;
      const u = t - 30;
      ang = 0.55 * Math.sin(u * Math.PI / 6) * (1 - u / 18);
    }
    const d = squeeze * 3.4, PZ = 28;
    // 握り台
    S.box(0, 0, 1.4, 17.5, 5.4, 1.4, woodDk);
    const xAt = (sg, z) => sg * (13 + (z / 44) * (d + 1.6) + (1 - z / 44) * (1.6 - d * 0.5));
    // 二本の棒
    for (const sg of [-1, 1]) {
      S.chain([[xAt(sg, 2), 0, 2], [xAt(sg, 44), 0, 44]], 2.2, 2.2, wood, (x, y, z) => (Math.floor(z * 0.4 + y * 0.3) % 6 === 0 ? woodDk : wood), 0.9);
      S.ell(xAt(sg, 44), 0, 46, 3.2, 3.2, 3.2, knob);
    }
    // 下の横棒
    S.chain([[xAt(-1, 8), 0, 8], [xAt(1, 8), 0, 8]], 1.6, 1.6, woodDk, null, 0.9);
    // ねじれ糸
    const xl = xAt(-1, PZ), xr = xAt(1, PZ);
    let pa = null, pb = null;
    for (let x = xl; x <= xr + 0.01; x += (xr - xl) / 30) {
      const o = Math.abs(x) < 8 ? Math.sin(x * 0.9 + (t >= 6 && t < 30 ? t : 0)) * 1.4 : 0;
      const a = [x, 0, PZ + o], b = [x, 0, PZ - o];
      if (pa) { S.line(pa, a, string[2], 2); S.line(pb, b, stringB[2], 2); }
      pa = a; pb = b;
    }
    // 木の人形（手を支点に回る）
    S.xf(Rx(ang), [0, 0, PZ], [0, 0, 0]);
    const flop = t >= 6 && t < 30 ? Math.sin((t - 6) * Math.PI / 12) * 4 : Math.sin(ang) * -4;
    const h = PZ - 6.5;
    // 腕
    for (const s of [-1, 1]) {
      S.chain([[s * 5, 0, h - 6.5], [s * 8.4, 0.4, h - 1]], 1.8, 1.6, shirt, null, 0.8);
      S.chain([[s * 8.6, 0.4, h - 1], [s * 7, 0, PZ]], 1.5, 1.5, skin, null, 0.8);
      S.ell(s * 7, 0, PZ, 2.3, 2.3, 2.3, skin);
    }
    // 頭
    S.ell(0, 0.6, h - 0.4, 6, 5.8, 6, skin, (x, y, z) => (z > h + 2.8 || (y < -1 && z > h - 2) ? hair : skin));
    for (const x of [-2.4, 2]) { S.dot(x, 6.6, h, ink[2], 2, 2, 3); S.dot(x - 0.2, 6.6, h + 0.6, white[2], 1, 1, 4); }
    S.line([-1.2, 6.4, h - 3.4], [1.2, 6.4, h - 3.4], knob[0], 3);
    S.dot(4.4, 4.6, h - 2, pink[2], 2, 1, 3);
    // 胴と脚
    S.chain([[0, 0, h - 6], [0, 0, h - 9.5]], 4.6, 4.4, shirt);
    S.ell(0, 3.8, h - 7.5, 1.3, 1.3, 1.3, gold);
    S.ell(0, 0, h - 11, 4.8, 4, 3.2, pants);
    for (const s of [-1, 1]) {
      S.chain([[s * 2.8, 0, h - 12], [s * 4 + flop * 0.4, flop * 0.6, h - 14]], 2.2, 2, pants, null, 0.8);
      S.chain([[s * 4 + flop * 0.4, flop * 0.6, h - 14], [s * 4 + flop * 0.6, flop, h - 16]], 1.7, 1.7, skin, null, 0.8);
      S.ell(s * 4 + flop * 0.6, flop + 0.8, h - 16.5, 2.4, 2.8, 1.8, knob);
    }
    S.xf(null);
    // 回転の軌跡
    if (t >= 12 && t < 27) {
      for (let k = 3; k < 13; k++) {
        const a = ang - k * 0.16;
        S.dot(-2, Math.sin(a) * 21, PZ - Math.cos(a) * 21, k < 7 ? gold[2] : goldHi[2], k < 6 ? 2 : 1, 1, 0);
      }
    }
    // 握る力の印
    if (squeeze >= 0.99 && t < 30 && t % 6 < 4) {
      for (const sg of [-1, 1]) {
        const x = xAt(sg, 8);
        for (const [dz, k] of [[4, 1], [0, 0], [-4, -1]]) S.line([x + sg * 4, 0, 9 + dz], [x + sg * 7, 0, 9 + dz + k * 2], gold[2], 2);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return squeeze_acrobat_iso;
},
function(){
const dog_agility_iso = (() => {
  // 犬の障害くぐり競技　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 53, EDGE = 4;
  const grass = ramp("#4aab45"), soil = ramp("#73381f"), tuft = flat("#8bd458");
  const tRed = ramp("#d02432"), tBlue = ramp("#3d7fd6"), mouth = flat("#1a0f1c"), lipC = ramp("#d4d9e6");
  const pole = ramp("#d4d9e6"), barR = ramp("#d02432"), barW = ramp("#fff0de", 0.4), ball = ramp("#ffcb3d"), foot = ramp("#77789a");
  const coat = ramp("#4a4a68", 0.5), coatW = ramp("#eefaff", 0.35), ink = flat("#251728"), white = flat("#ffffff"), tongue = flat("#f57aa0"), dust = flat("#d4d9e6");

  function build(t, S) {
    const f = (t + 14) % 48, ph = f * TAU / N;
    S.box(0, 0, 1, 21.5, 9.5, 1, soil);
    S.box(0, 0, 2.6, 21.5, 9.5, 0.6, grass);
    for (let x = -18; x < 21; x += 7) { S.dot(x, 7, 3.6, tuft[2], 1, 2); S.dot(x + 3, -7, 3.6, tuft[2], 1, 2); }
    // 筒状トンネル
    const arch = [[-10, 3], [10, 3], [10, 12], [7, 18], [3, 20.6], [-3, 20.6], [-7, 18], [-10, 12]];
    S.spr(-21.5, -11, arch, tRed, (x, y, z, nx) => {
      if (nx > 0.5) {
        const r = Math.hypot(y / 7.6, (z - 4) / 13.6);
        return r < 1 ? mouth : r < 1.18 ? lipC : tBlue;
      }
      return Math.floor((x + 21.5) / 2.7) % 2 ? tBlue : tRed;
    });
    // 障害の支柱と横棒
    for (const y of [-8.4, 8.4]) {
      S.box(11, y, 4, 2.6, 2.2, 0.8, foot);
      S.cyl(11, y, 4, 18, 1.2, 1.2, pole);
      S.ell(11, y, 19, 1.9, 1.9, 1.9, ball);
    }
    S.chain([[11, -7.6, 13], [11, 7.6, 13]], 1.2, 1.2, barW, (x, y) => (Math.floor((y + 20) / 3.2) % 2 ? barR : barW), 0.8);
    // 牧羊犬
    function dog(x, z, dir, tilt, legs) {
      const P = (u, w, v) => [x + dir * (u * Math.cos(tilt) - v * Math.sin(tilt)), w, z + u * Math.sin(tilt) + v * Math.cos(tilt)];
      const ball_ = (u, w, v, rx, ry, rz, m, pat) => { const p = P(u, w, v); S.ell(p[0], p[1], p[2], rx, ry, rz, m, pat); };
      const limb = (a, b, r0, r1, m) => S.chain([P(a[0], a[1], a[2]), P(b[0], b[1], b[2])], r0, r1, m, null, 0.8);
      const flap = Math.sin(ph * 6);
      const L = legs === 0 ? [[[6, -2], [11, -5], [15, -4]], [[-6, -2], [-11, -5], [-15, -7]]] :
        legs === 1 ? [[[6, -2], [8, -6], [8, -10]], [[-6, -2], [-8, -6], [-7, -10]]] :
          [[[6, -2], [11, -5], [9, -9]], [[-6, -2], [-3, -6], [-8, -9]]];
      for (const side of [-3.4, 3.4]) for (const [a, b, c] of L) {
        limb([a[0], side, a[1]], [b[0], side, b[1]], 2.2, 1.8, coat);
        limb([b[0], side, b[1]], [c[0], side, c[1]], 1.5, 1.5, coatW);
        ball_(c[0] + 1, side, c[1], 2.2, 1.8, 1.4, coatW);
      }
      // 尾
      limb([-9, 0, 2], [-13, 0, 6 + flap * 2], 2.6, 2.2, coat);
      limb([-13, 0, 6 + flap * 2], [-15, 0, 10 - flap * 2], 2.2, 1.2, coatW);
      limb([-6, 0, 0], [3, 0, 0.6], 4.8, 5.4, coat);
      ball_(6, 0, -0.6, 4.6, 5, 4.8, coatW);
      // 首輪と頭
      limb([8, 0, 3], [8.6, 0, 3.4], 4, 4, barR);
      ball_(10.6, 0, 6.6, 5.4, 5.2, 5.2, coat);
      ball_(14.6, 0, 4.6, 4.4, 3, 2.8, coatW);
      limb([11.5, 0, 11], [13.6, 0, 6.4], 1.2, 1.6, coatW);
      ball_(18.8, 0, 5.4, 1.5, 1.6, 1.4, coat);
      const tg = P(15.4, 1.5, 1.4); S.dot(tg[0], tg[1], tg[2], tongue[2], 2, 2, 3);
      for (const side of [-3, 3.2]) {
        const e = P(14, side * 1.25, 7.6);
        S.dot(e[0], e[1], e[2], white[2], 2, 2, 2.5);
        S.dot(e[0], e[1], e[2], ink[2], 1, 2, 3.5);
      }
      for (const side of [-3.6, 3.6]) {
        S.poly([P(7.4, side, 9.6), P(11.4, side, 10.6), P(7 - flap, side * 1.35, 16 + flap * 1.4)], coat, null, 1);
      }
    }
    if (f < 30) {
      const u = f / 30;
      dog(-16 + 28 * u, 15 + Math.sin(u * Math.PI) * 12 - u, 1, -0.45 * Math.cos(u * Math.PI) * -1, u < 0.8 ? 0 : 1);
    } else if (f < 36) {
      dog(12 - (f - 30) * 0.3, f < 33 ? 13 : 14, 1, 0, 1);
      if (f < 34) for (const y of [-7, 7]) { S.dot(20, y, 5, dust[2], 2, 1); S.dot(23, y, 7, dust[2]); }
    } else {
      const u = (f - 36) / 12;
      dog(9 - 25 * u, 14 + Math.abs(Math.sin(u * Math.PI * 2)) * 3, -1, 0, ((f >> 1) & 1) ? 2 : 1);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return dog_agility_iso;
},
function(){
const khinkali_iso = (() => {
  // つまんで食べるヒンカリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 39, OY = 56, EDGE = 4;
  const dough = ramp("#fff0de", 0.42), doughS = ramp("#ecd2b8", 0.45), crease = ramp("#cc8447", 0.4), plate = ramp("#d4d9e6", 0.45), plateIn = ramp("#eefaff", 0.35), band = ramp("#3d7fd6");
  const finger = ramp("#d99066", 0.45), tip = ramp("#f5bd8e", 0.45), nail = ramp("#ffc0d0", 0.4), steam = flat("#a9adc4"), steamHi = flat("#d4d9e6"), pepper = flat("#a05a2c");

  function build(t, S) {
    let st = 0, pinch = 0;
    if (t >= 6 && t < 14) pinch = (t - 6) / 8;
    else if (t >= 14 && t < 26) { pinch = 1; st = Math.min(1, (t - 14) / 6); }
    else if (t >= 26 && t < 30) pinch = 1 - (t - 26) / 4;
    if (t >= 26) st = Math.cos((t - 26) * 0.7) * Math.exp(-(t - 26) / 7);
    // 皿
    S.cyl(0, 0, 0, 3, 21, 23.6, plate);
    S.cyl(0, 0, 3, 3.8, 22.4, 22.4, plateIn, (x, y) => { const r = Math.hypot(x, y); return r > 19.4 && r < 21 ? band : plateIn; });
    // 袋の胴（下がふくらみ上へすぼまる）
    const H = 23 + st * 4, W = 18.6 - st * 1.8, Z0 = 3.6;
    const prof = [[0, 0.74], [0.1, 0.93], [0.22, 1], [0.38, 0.95], [0.54, 0.8], [0.7, 0.58], [0.84, 0.39], [1, 0.28]];
    const pleat = (x, y, z) => {
      const v = (z - Z0) / H, a = Math.atan2(y, x) + v * v * 0.55;
      const k = ((a / (TAU / 16)) % 1 + 1) % 1;
      if (v > 0.3 && k < 0.13 + Math.max(0, v - 0.6) * 0.2) return crease;
      if (v > 0.3 && k < 0.42) return doughS;
      return dough;
    };
    for (let i = 0; i < prof.length - 1; i++) {
      S.cyl(0, 0, Z0 + prof[i][0] * H, Z0 + prof[i + 1][0] * H, prof[i][1] * W, prof[i + 1][1] * W, dough, pleat);
    }
    for (const [x, y, z] of [[6, 17, 8], [-4, 17.4, 12], [16, 8, 7], [13, 11, 13]]) S.dot(x, y, z, pepper[2], 1, 1, 3);
    // ねじった持ち手
    const top = Z0 + H;
    const knot = (x, y, z) => (((Math.atan2(y, x) * 2.6 + z * 0.55) % 1 + 1) % 1 < 0.28 ? crease : dough);
    S.cyl(0, 0, top - 0.6, top + 7, 4.6, 4, dough, knot);
    S.ell(0, 0, top + 7.4, 5.4, 5.4, 2.8, dough, knot);
    S.ell(0, 0, top + 9.6, 2.2, 2.2, 1.2, crease);
    // つまむ指（左の指は上から回り込み、右の指は横から挟む）
    if (t >= 3 && t < 34) {
      const away = t >= 28 ? (t - 28) * 0.7 : 0;
      const g = 3.3 + (1 - pinch) * 3.4, z = top + 3.4 + (1 - pinch) * 2.6 + away;
      const hand = [12, -12, z + 10];
      for (const [end, mid] of [[[-g, g, z], [-0.5, -0.5, z + 9]], [[g, -g, z], [g + 5, -g - 5, z + 2]]]) {
        S.chain([hand, mid], 3, 2.5, finger, null, 0.9);
        S.chain([mid, end], 2.5, 2.2, tip, null, 0.8);
        S.dot(end[0] + 0.6, end[1] + 1.4, end[2] + 1.6, nail[2], 2, 2, 4);
      }
      S.ell(hand[0] + 1, hand[1] - 1, hand[2], 4.8, 4.8, 4.2, finger);
    }
    // 湯気
    for (const [x0, lag] of [[13, 0], [20, 24], [60, 12]]) {
      const u = ((t + lag) % 48) / 48;
      const y = 34 - u * 24, len = u < 0.8 ? 10 : 5;
      for (let k = 0; k < len; k++) {
        const x = x0 + Math.round(Math.sin((y + k) * 0.55) * 2);
        S.px(x, y + k, steam[2]); S.px(x + 1, y + k, steamHi[2]);
      }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return khinkali_iso;
},
function(){
const earth_cutaway_iso = (() => {
  // 地球内部の断面模型　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 36, EDGE = 6;
  const sea = ramp("#3d7fd6"), land = ramp("#4aab45"), sand = ramp("#eab676"), cloud = ramp("#eefaff", 0.35);
  const crustO = ramp("#73381f"), crustI = ramp("#a05a2c"), mantle = ramp("#d02432"), mantleHi = ramp("#ec4a3c"), mantleDk = ramp("#a3162a");
  const outer = ramp("#ffcb3d"), outerDk = ramp("#cf8d1e"), core = ramp("#fff09a", 0.35), coreHot = flat("#ffffff"), border = ramp("#6e0f1e", 0.3);
  const brass = ramp("#cf8d1e"), brassHi = ramp("#ffcb3d"), white = flat("#ffffff"), pale = flat("#fff09a");
  // [経度(0..60), 高さ(-1..1), 横半径, 縦半径]
  const lands = [[4, 0.35, 8, 0.24], [13, -0.25, 6, 0.34], [27, -0.5, 9, 0.24], [39, 0.2, 7, 0.4], [51, -0.3, 7, 0.2], [20, 0.62, 7, 0.16]];

  function build(t, S) {
    const ph = t * TAU / N, R = 23, sc = t * 60 / N;
    // 台
    S.cyl(0, 0, -30, -27, 14, 12, brass);
    S.cyl(0, 0, -27, -21, 4, 3, brassHi);
    // 地表（手前の四分の一は切り欠き）
    S.ell(0, 0, 0, R, R, R, sea, (x, y, z) => {
      if (y > 0 && z > 0) return null;
      const lon = (Math.atan2(y, x) / TAU * 60 - sc + 1200) % 60, v = z / R;
      for (const [lx, ly, rx, ry] of lands) {
        let dx = Math.abs(lon - lx); if (dx > 30) dx = 60 - dx;
        const dy = v - ly, d = (dx / rx) ** 2 + (dy / ry) ** 2 - Math.sin(lon * 1.3 + z * 0.9) * 0.25;
        if (d < 1) return d > 0.66 ? sand : land;
      }
      return v > 0.86 || v < -0.88 ? cloud : sea;
    });
    // 断面：地殻・橙の層・黄色い核
    const layer = (x, y, z) => {
      const r = Math.hypot(x, y, z);
      if (r > R - 1.6) return crustO;
      if (r > R - 3.2) return crustI;
      const a = Math.atan2(y + z, x);
      if (r > 14.6) {
        const w = Math.sin(a * 9 + Math.sin(r * 0.6 - ph * 2) * 2.2 - ph);
        return w > 0.55 ? mantleHi : w > -0.3 ? mantle : mantleDk;
      }
      if (r > 13.6) return border;
      if (r > 8) return Math.sin(a * 6 - r * 0.7 + ph * 2) > 0.2 ? outer : outerDk;
      return r < 4.6 + Math.sin(ph * 4) * 0.9 ? coreHot : core;
    };
    const half = [];
    for (let k = 0; k <= 16; k++) { const a = -Math.PI / 2 + k * Math.PI / 16; half.push([Math.cos(a) * R, Math.sin(a) * R]); } // [半円の張り出し, 横位置]
    S.poly(half.map(p => [p[1], p[0], 0]), mantle, layer);
    S.poly(half.map(p => [p[1], 0, p[0]]), mantle, layer);
    // 対流の矢印
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 16) % 48) / 48, a = 0.3 + u * 2.5, r = 18.2;
      for (const face of [0, 1]) {
        const p = face ? [Math.cos(a) * r, Math.sin(a) * r, 0.3] : [Math.cos(a) * r, 0.3, Math.sin(a) * r];
        S.dot(p[0], p[1], p[2], pale[2], 2, 2, 2);
        S.dot(p[0], p[1], p[2] + 1.4, white[2], 1, 1, 3);
      }
    }
    S.line([-R + 1, 0.3, 0.3], [R - 1, 0.3, 0.3], border[0], 3);
    // 地表の照り返し
    S.dot(-16, 12, -6, white[2], 3, 1, 4); S.dot(-16, 12, -7, white[2], 1, 2, 4);
    if (t % 24 < 8) { const p = S.at(4, 4, 4); S.spark(p[0], p[1], t % 24 < 3 ? 2 : 3, white[2], pale[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return earth_cutaway_iso;
},
function(){
const ruff_collar_iso = (() => {
  // 中世のひだ襟　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 45, EDGE = 6;
  const lace = ramp("#fff6ee", 0.36), laceB = ramp("#d4d9e6", 0.42), holeIn = flat("#77789a"), seam = flat("#a9adc4");
  const band = ramp("#eefaff", 0.3), inner = ramp("#77789a"), deep = flat("#251728"), ribbon = ramp("#d02432"), white = flat("#ffffff"), blue = flat("#6fbdf0");

  function build(t, S) {
    const ph = t * TAU / N, PL = 14;
    const rot = t / N * (TAU / PL) * 2;
    const R = 24.6, r0 = 10;
    const P = (r, a) => [Math.cos(a) * r, Math.sin(a) * r];
    // 首穴の底
    S.cyl(0, 0, -5, -3, r0 + 1, r0 + 1, inner, (x, y) => (Math.hypot(x, y) < 8 ? deep : inner));
    // 八の字に連なるひだ
    for (let k = 0; k < PL * 2; k++) {
      const a0 = k * Math.PI / PL + rot, a1 = a0 + Math.PI / PL, am = (a0 + a1) / 2;
      const crest = k % 2 === 0;
      const wave = Math.sin(am * 3 - ph * 2 - rot * 3) * 1.9;
      const z0 = -5 + wave, z1 = 4.6 + wave + (crest ? 1.4 : -0.6);
      const ro0 = crest ? R - 2.8 : R, ro1 = crest ? R : R - 2.8;
      const m = crest ? lace : laceB;
      S.vpr(z0, z1, [P(r0, a0), P(ro0, a0), P(ro1, a1), P(r0, a1)], m, (x, y, z, nx, ny, nz) => {
        if (nz > 0.5) return Math.hypot(x, y) < 13 ? laceB : m;
        return laceB;
      });
      if (!crest) continue;
      // 外周の丸い折り山と八の字
      const c = P(R - 3.6, a1);
      S.cyl(c[0], c[1], z0, z1, 3.5, 3.5, lace, (x, y, z) => {
        if (z > z1 - 0.3) return lace;
        const da = Math.atan2(Math.sin(Math.atan2(y - c[1], x - c[0]) - a1), Math.cos(Math.atan2(y - c[1], x - c[0]) - a1)) * 1.5;
        const h = z - (z0 + z1) / 2;
        const e = Math.min(da * da + ((h - 2.2) / 2.3) ** 2, da * da + ((h + 2.2) / 2.3) ** 2);
        if (e < 0.3) return holeIn;
        return e < 1.1 ? lace : laceB;
      });
    }
    // 首を通す立ち襟
    for (let k = 0; k < 14; k++) {
      const a0 = k * TAU / 14, a1 = (k + 1) * TAU / 14;
      S.vpr(2, 8.4, [P(r0 - 1.4, a0), P(r0 + 1.6, a0), P(r0 + 1.6, a1), P(r0 - 1.4, a1)], band, (x, y, z, nx, ny, nz) => (nz > 0.5 ? lace : k % 2 ? band : laceB));
    }
    // 前で結ぶ細いひも
    const q = 0.707;
    for (const s of [-1, 1]) {
      S.ell((12.4 - s * 2.4) * q, (12.4 + s * 2.4) * q, 8.8, 2.4, 2.4, 1.8, ribbon);
      S.chain([[13 * q, 13 * q, 8.4], [(19 - s * 3) * q, (19 + s * 3) * q, 8], [(23 - s * 4.6) * q, (23 + s * 4.6) * q, 6.4]], 1, 0.9, ribbon);
    }
    S.ell(12.6 * q, 12.6 * q, 9.6, 1.7, 1.7, 1.7, ribbon);
    if (t % 24 < 7) { const p = S.at(-20, 4, 7); S.spark(p[0], p[1], t % 24 < 3 ? 2 : 3, white[2], blue[2]); }
    if ((t + 12) % 24 < 7) { const p = S.at(18, 6, 7); S.spark(p[0], p[1], 2, white[2], blue[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ruff_collar_iso;
},
function(){
const eye_wash_cup_iso = (() => {
  // 目を洗う洗眼カップ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 48, OX = 40, OY = 62, EDGE = 5;
  const glass = ramp("#3d7fd6", 0.5), glassHi = ramp("#6fbdf0", 0.45), rimC = ramp("#bdeeff", 0.4), deep = ramp("#2b4d9c");
  const liq = flat("#bdeeff"), liqMid = flat("#6fbdf0"), liqHi = flat("#eefaff"), white = flat("#ffffff"), bub = ramp("#bdeeff", 0.4), drop = ramp("#6fbdf0", 0.4);

  function build(t, S) {
    const ph = t * TAU / N;
    // 台と脚
    S.cyl(0, 0, 0, 2.6, 14, 12.6, deep);
    S.cyl(0, 0, 2.6, 4.6, 11, 4.6, glass);
    S.cyl(0, 0, 4.6, 14, 4.6, 6.4, glass, (x, y) => (x - y < -4 ? glassHi : glass));
    // 楕円の椀
    const RX = 24, RY = 16.5, Z = 27;
    S.ell(0, 0, Z, RX - 0.8, RY - 0.8, 16, glass, (x, y, z) => {
      if (z > Z) return null;
      const a = Math.atan2(y / RY, x / RX);
      if (z < Z - 2 && z > Z - 11 && Math.abs(a - 1.9) < 0.1 + (z - Z + 11) * 0.008) return white;
      if (z < Z - 3 && z > Z - 8 && Math.abs(a - 2.25) < 0.06) return liq;
      return z > Z - 5 ? glassHi : glass;
    });
    // 液面の波紋
    const top = [], ring = [];
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28;
      top.push([Math.cos(a) * (RX - 1), Math.sin(a) * (RY - 1), Z]);
      ring.push([Math.cos(a) * RX, Math.sin(a) * RY, Z + 1.6]);
    }
    S.poly(top, rimC, (x, y) => {
      const r = Math.hypot(x, y * 1.4);
      if (r > 20.4) return (x + y < 0 ? deep : glass);
      const w = Math.sin(r * 0.72 - ph * 3);
      return w > 0.84 ? white : w > 0.35 ? liqHi : w > -0.55 ? liq : liqMid;
    });
    // 厚い縁
    ring.push(ring[0]);
    S.chain(ring, 1.7, 1.7, rimC, null, 1.3);
    S.line([-17, 9, Z + 3.8], [-6, 15, Z + 3.8], white[2], 3);
    // 液の中の泡
    for (let k = 0; k < 5; k++) {
      const u = ((t + k * 10) % 48) / 48;
      const x = -12 + k * 6 + Math.sin(u * 9 + k), y = (k % 2 ? 5 : -3) - u * 3;
      S.dot(x, y, Z + 0.4, white[2], u < 0.7 ? 2 : 1, u < 0.7 ? 2 : 1, 3);
      S.dot(x + 0.8, y + 0.8, Z + 0.2, glass[3], 1, 1, 4);
    }
    // はねる雫
    const u = (t % 24) / 24;
    if (u < 0.85) {
      const h = Math.sin(u / 0.85 * Math.PI) * 19;
      for (const [x, y, k, r] of [[0, 0, 1, 2.8], [-9, 2, 0.6, 1.9], [8, -3, 0.74, 1.9]]) {
        const px = x * (1 + u * 0.5), py = y * (1 + u * 0.5), z = Z + 2 + h * k;
        S.ell(px, py, z, r, r, r, drop);
        if (r > 2) S.cyl(px, py, z + 1.4, z + 6, 2, 0, drop);
        S.dot(px - 0.6, py + 0.6, z + r * 0.4, white[2], 1, 2, 5);
      }
    } else {
      for (const [x, y] of [[-5, 1], [-2, -4], [4, 3], [6, -1]]) { S.dot(x, y, Z + 2.4, white[2]); S.dot(x * 1.4, y * 1.4, Z + 3.6, liq[2]); }
    }
    // 宙の泡
    for (const [sx, sy, lag] of [[14, 20, 0], [66, 16, 16], [70, 62, 32]]) {
      const s = (t + lag) % 48;
      if (s < 14) {
        const r = s < 4 || s > 9 ? 1 : 2;
        S.px(sx - r, sy - r + 1, bub[0], r * 2 + 1, r * 2 - 1); S.px(sx - r + 1, sy - r, bub[0], r * 2 - 1, r * 2 + 1);
        S.px(sx - r + 1, sy - r + 1, bub[3], r * 2 - 1, r * 2 - 1); S.px(sx - r + 1, sy - r + 1, white[2]);
      }
    }
    if ((t + 6) % 24 < 8) { const p = S.at(-19, 8, 22); S.spark(p[0], p[1], (t + 6) % 24 < 4 ? 2 : 3, white[2], liq[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return eye_wash_cup_iso;
},
function(){
const glasswing_butterfly_iso = (() => {
  // 透きとおる翅の蝶　12fps・24コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function hex(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.56, D = [36, 20, 52], L = [255, 248, 228];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.28), mix(b, L, 0.6)].map(pack);
  }
  function flat(h) { const c = hex(h); return [c, c, c, c, c]; }
  const OUT = hex("#251728"), WHITE = hex("#ffffff");
  const ease = k => { k = k < 0 ? 0 : k > 1 ? 1 : k; return k * k * (3 - 2 * k); };

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(nx, ny, nz) { const l = (nx * LX + ny * LY + nz * LZ) / LL; return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], extras = [], tops = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const m = curM, t = curT, x = p[0], y = p[1], z = p[2];
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function screen(w) { return [OX + w[0] - w[1], OY + (w[0] + w[1]) * 0.5 - w[2]]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    let xa, xb, ya, yb;
    if (o.lo) { // 多面体は外接する箱の8頂点から描く範囲を絞る
      xa = ya = 1e9; xb = yb = -1e9;
      for (let i = 0; i < 8; i++) {
        const q = screen(world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]));
        xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); ya = Math.min(ya, q[1]); yb = Math.max(yb, q[1]);
        const w = world([i & 1 ? o.hi[0] : o.lo[0], i & 2 ? o.hi[1] : o.lo[1], i & 4 ? o.hi[2] : o.lo[2]]);
        o.dmax = Math.max(o.dmax || -1e9, w[0] + w[1] + w[2]);
      }
    } else if (k === 1 && !curM) {
      const c = o.q, R = Math.max(c[4], (c[4] + c[5] * (c[3] - c[2]))), lo = screen([c[0], c[1], c[2]]), hi = screen([c[0], c[1], c[3]]);
      xa = lo[0] - R * 1.4143; xb = lo[0] + R * 1.4143; ya = hi[1] - R * 0.7072; yb = lo[1] + R * 0.7072;
    } else {
      const q = screen(world(o.c)), rx = o.r * 1.4143, ry = o.r * 1.2248;
      xa = q[0] - rx; xb = q[0] + rx; ya = q[1] - ry; yb = q[1] + ry;
    }
    if (!o.lo) { const w = world(o.c); o.dmax = w[0] + w[1] + w[2] + o.r * 1.7321; } // 奥行きの上限
    o.xa = Math.max(1, Math.floor(xa)); o.xb = Math.min(size - 2, Math.ceil(xb));
    o.ya = Math.max(1, Math.floor(ya)); o.yb = Math.min(size - 2, Math.ceil(yb));
    prims.push(o);
  }
  function solid(planes, pts, mat, pat) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    add(0, { pl: planes, lo, hi, mat, pat });
  }
  function sides(pts, ax) { // 凸多角形の各辺から側面を作る
    const out = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sg = area < 0 ? -1 : 1;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = sg * (q[1] - p[1]) / l, b = -sg * (q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) out.push(a, b, 0, d); else if (ax === 1) out.push(a, 0, b, d); else out.push(0, a, b, d);
    }
    return out;
  }
  const S = {
    // 回転：pivotを中心にMで回してから move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [0, 1, 2].map(i => p[i] + v[i] - (M[i * 3] * p[0] + M[i * 3 + 1] * p[1] + M[i * 3 + 2] * p[2]));
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      add(0, { pl: [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz], lo: [cx - hx, cy - hy, cz - hz], hi: [cx + hx, cy + hy, cz + hz], mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 縦に伸びる多角柱（ptsはxy）
      solid(sides(pts, 0).concat([0, 0, 1, z1, 0, 0, -1, -z0]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // y方向の厚みをもつ板（ptsはxz）
      solid(sides(pts, 1).concat([0, 1, 0, y1, 0, -1, 0, -y0]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // x方向の厚みをもつ板（ptsはyz）
      solid(sides(pts, 2).concat([1, 0, 0, x1, -1, 0, 0, -x0]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    poly(pts, mat, pat, bias) { extras.push({ t: 0, p: pts.map(world), mat, pat, bias: bias || 0 }); },
    line(a, b, color, bias) { extras.push({ t: 1, a: world(a), b: world(b), color, bias: bias === undefined ? 1.5 : bias }); },
    dot(x, y, z, color, w, h, bias) { extras.push({ t: 2, a: world([x, y, z]), color, w: w || 1, h: h || 1, bias: bias === undefined ? 2 : bias }); },
    at(x, y, z) { const s = screen(world([x, y, z])); return [Math.round(s[0]), Math.round(s[1])]; },
    px(x, y, color, w, h) { tops.push({ x: Math.round(x), y: Math.round(y), color, w: w || 1, h: h || 1 }); },
    spark(x, y, r, c1, c2) {
      for (let k = -r; k <= r; k++) {
        const c = Math.abs(k) === r && r > 1 ? (c2 || c1 || WHITE) : (c1 || WHITE);
        S.px(x + k, y, c); S.px(x, y + k, c);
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
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
      if (A * zb * zb + 2 * B * zb + C <= 0) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        const D = B * B - A * C;
        if (D < 0 || Math.abs(A) < 1e-9) return false;
        const sq = Math.sqrt(D), r1 = (-B - sq) / A, r2 = (-B + sq) / A;
        const big = Math.max(r1, r2), small = Math.min(r1, r2);
        if (big >= za && big <= zb) s = big; else if (small >= za && small <= zb) s = small; else return false;
        const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]);
        const l = Math.hypot(x, y, kk * r) || 1;
        hnx = x / l; hny = y / l; hnz = -kk * r / l;
      }
    } else {
      const c = p.c, e = p.e;
      const x = (ox - c[0]) / e[0], y = (oy - c[1]) / e[1], z = (oz - c[2]) / e[2], ex = dx / e[0], ey = dy / e[1], ez = dz / e[2];
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / e[0], ny = (y + s * ey) / e[1], nz = (z + s * ez) / e[2], l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function plot(x, y, d, color, line, id) {
    if (x < 1 || y < 1 || x > size - 2 || y > size - 2) return;
    const i = y * size + x;
    if (d < dep[i]) return;
    dep[i] = d; col[i] = color; lin[i] = line; oid[i] = id;
  }

  function extra(e, id) {
    if (e.t === 2) {
      const s = screen(e.a), x = Math.round(s[0]), y = Math.round(s[1]), d = e.a[0] + e.a[1] + e.a[2] + e.bias;
      for (let j = 0; j < e.h; j++) for (let i = 0; i < e.w; i++) plot(x + i, y + j, d, e.color, e.color, id);
      return;
    }
    if (e.t === 1) {
      const a = screen(e.a), b = screen(e.b);
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      const da = e.a[0] + e.a[1] + e.a[2], db = e.b[0] + e.b[1] + e.b[2];
      for (let i = 0; i <= n; i++) {
        const k = i / n;
        plot(Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), da + (db - da) * k + e.bias, e.color, e.color, id);
      }
      return;
    }
    const P = e.p, q = P.map(screen);
    let nx = 0, ny = 0, nz = 0, cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]);
      cx += a[0] / P.length; cy += a[1] / P.length; cz += a[2] / P.length;
    }
    let l = Math.hypot(nx, ny, nz) || 1;
    if (nx + ny + nz < 0) l = -l;
    nx /= l; ny /= l; nz /= l;
    const den = nx + ny + nz;
    if (den < 0.02) return;
    const pd = nx * cx + ny * cy + nz * cz, sh = shade(nx, ny, nz);
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const p of q) { xa = Math.min(xa, p[0]); xb = Math.max(xb, p[0]); ya = Math.min(ya, p[1]); yb = Math.max(yb, p[1]); }
    for (let y = Math.max(1, Math.floor(ya)); y <= Math.min(size - 2, Math.ceil(yb)); y++) {
      for (let x = Math.max(1, Math.floor(xa)); x <= Math.min(size - 2, Math.ceil(xb)); x++) {
        const fx = x + 0.5, fy = y + 0.5;
        let inside = false;
        for (let i = 0, j = q.length - 1; i < q.length; j = i++) {
          if ((q[i][1] > fy) !== (q[j][1] > fy) && fx < (q[j][0] - q[i][0]) * (fy - q[i][1]) / (q[j][1] - q[i][1]) + q[i][0]) inside = !inside;
        }
        if (!inside) continue;
        const u = fx - OX, v = fy - OY, X0 = v + u * 0.5, Y0 = v - u * 0.5;
        const s = (pd - nx * X0 - ny * Y0) / den;
        let r = e.mat;
        if (e.pat) { r = e.pat(X0 + s, Y0 + s, s); if (!r) continue; }
        plot(x, y, X0 + Y0 + 3 * s + e.bias, r[sh], r[0], id);
      }
    }
  }

  function render(t) {
    prims = []; extras = []; tops = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    prims.sort((a, b) => b.dmax - a.dmax); // 手前から描くと隠れる部分の計算を省ける
    for (const p of prims) {
      const M = p.M, xa = p.xa, xb = p.xb, ya = p.ya, yb = p.yb;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * size + x;
          if (dep[i] >= p.dmax) continue;
          const u = x + 0.5 - OX, v = y + 0.5 - OY;
          const X0 = v + u * 0.5, Y0 = v - u * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) { r = p.pat(hlx, hly, hlz, hnx, hny, hnz); if (!r) continue; }
          dep[i] = dv; oid[i] = p.id; col[i] = r[shade(nx, ny, nz)]; lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < extras.length; i++) extra(extras[i], 1000 + i);
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        const L = x > 0 ? i - 1 : i, R = x < size - 1 ? i + 1 : i, U = y > 0 ? i - size : i, D = y < size - 1 ? i + size : i;
        if (col[i]) {
          const d = dep[i] + EDGE, id = oid[i];
          px[i] = (col[L] && oid[L] !== id && dep[L] > d) || (col[R] && oid[R] !== id && dep[R] > d) ||
            (col[U] && oid[U] !== id && dep[U] > d) || (col[D] && oid[D] !== id && dep[D] > d) ? lin[i] : col[i];
        } else px[i] = col[L] || col[R] || col[U] || col[D] ? OUT : 0;
      }
    }
    for (const q of tops) {
      for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) {
        if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = q.color;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const N = 24, OX = 40, OY = 53, EDGE = 4;
  const leafL = ramp("#4aab45"), leafD = ramp("#2a7a3c"), midrib = flat("#cdf589"), vein = flat("#8bd458");
  const border = ramp("#73381f", 0.45), borderHi = ramp("#a05a2c"), glass = ramp("#c4ecf4", 0.34), glassHi = flat("#ffffff");
  const thruA = ramp("#a2ecd8", 0.4), thruB = ramp("#43c2b0", 0.45), body = ramp("#73381f", 0.5), head = ramp("#a05a2c"), eye = flat("#d02432"), ink = flat("#4a2418"), white = flat("#ffffff"), blue = flat("#6fbdf0");

  const leaf = [[-24, 2], [-17, -10], [-4, -16], [10, -13], [19, -4], [23, 9], [13, 8], [6, 16], [-8, 17], [-19, 12]];
  const fore = [[1, 1.5], [9, 9], [15, 19], [15, 25], [9, 27], [1, 24], [-3, 12], [-1, 2]];
  const hind = [[-1, 1.5], [-2, 13], [-7, 21], [-15, 20], [-18, 12], [-12, 4], [-4, 1.5]];

  function inPoly(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c;
    return c;
  }
  function edgeDist(p, x, y) {
    let min = 99;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length], vx = b[0] - a[0], vy = b[1] - a[1];
      let k = ((x - a[0]) * vx + (y - a[1]) * vy) / (vx * vx + vy * vy || 1);
      k = k < 0 ? 0 : k > 1 ? 1 : k;
      min = Math.min(min, Math.hypot(a[0] + vx * k - x, a[1] + vy * k - y));
    }
    return min;
  }
  function build(t, S) {
    const ph = t * TAU / N, flap = Math.abs(Math.sin(ph));
    const th = 0.05 + flap * 0.44, c = Math.cos(th) * 0.89, s = Math.sin(th) * 0.89;
    const Z = 15 + Math.sin(ph) * 1.4;
    // 葉（二段の厚みと葉脈）
    S.poly(leaf.map(p => [p[0], p[1], 1]), leafD, () => leafD);
    S.poly(leaf.map(p => [p[0], p[1], 3]), leafL, (x, y) => (x * 0.2 - y < 0 ? leafD : leafL));
    S.line([-28, 4.6, 3], [23, 9, 3], borderHi[2], 1);
    S.line([-23, 2.6, 3.4], [22, 8.6, 3.4], midrib[2], 1.5);
    for (const x of [-15, -6, 3, 12]) {
      const y = 2.6 + (x + 23) * 0.133;
      S.line([x, y, 3.4], [x + 6, y - 10, 3.4], vein[2], 1.5);
      S.line([x, y, 3.4], [x + 4, y + 7, 3.4], leafD[3], 1.5);
    }
    // 翅：縁取りだけが濃く、内側は後ろの色が透ける
    for (const side of [-1, 1]) {
      for (const [shape, lift, veins] of [[hind, -0.7, [[-7, 16], [-13, 12]]], [fore, 0, [[12, 22], [4, 21]]]]) {
        const world = shape.map(([u, v]) => [-u, side * v * c, Z + v * s + lift]);
        S.poly(world, glass, (x, y, z) => {
          const u = -x, v = side * y / c, e = edgeDist(shape, u, v);
          if (e < 1) return border;
          if (e < 1.7) return borderHi;
          const d = z - 3, lx = x - d, ly = y - d;
          const shine = (Math.floor(u + v + t * 26 / N) % 26 + 26) % 26;
          if (shine < 3) return glassHi;
          if (inPoly(leaf, lx, ly)) return ((Math.floor(lx / 5) + Math.floor(ly / 5)) % 2) ? thruA : thruB;
          return glass;
        });
        for (const [u, v] of veins) S.line([-u * 0.12, side * 2 * c, Z + 2 * s + lift], [-u, side * v * c, Z + v * s + lift], border[2], 0.6);
      }
      S.dot(-10, side * 23 * c, Z + 23 * s + 0.4, white[2], 2, 1, 2);
    }
    // 体と触角
    S.chain([[10, 0, Z - 1], [1, 0, Z]], 1.4, 2.4, body, (x) => (Math.floor(x * 0.8) % 2 ? borderHi : body), 0.8);
    S.ell(-1, 0, Z + 0.4, 3.6, 2.8, 2.8, body);
    S.ell(-5.4, 0, Z + 1.4, 2.8, 2.8, 2.6, head);
    for (const side of [-1, 1]) {
      S.dot(-6, side * 2.6, Z + 2.4, eye[2], 2, 2, 3);
      S.line([-7, side, Z + 3], [-12, side * 4, Z + 9], ink[2], 2);
      S.line([-12, side * 4, Z + 9], [-16, side * 6, Z + 10], ink[2], 2);
      S.dot(-16, side * 6, Z + 10.6, ink[2], 2, 2, 3);
    }
    if (t % 12 < 5) S.spark(12, 18, t % 12 < 2 ? 1 : 2, white[2], blue[2]);
    if ((t + 6) % 12 < 5) S.spark(68, 22, 2, white[2], blue[2]);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 24) + 24) % 24);
    return canvas;
  };
})();
return glasswing_butterfly_iso;
}
]);
