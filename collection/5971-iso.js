window.pixelBatch("5971-iso",[
function(){
const crab_pot_iso = (() => {
  // 沈めて捕るカニかご　12fps・24コマ（アイソメトリック立体）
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

  const N = 24, OX = 39, OY = 57, EDGE = 4;
  const bed = ramp("#1d2a5c", 0.4), iron = ramp("#8487a4"), ironHi = ramp("#d4d9e6"), netC = flat("#c9a98f"), netBack = flat("#77789a");
  const red = ramp("#d02432"), redHi = ramp("#ec4a3c"), legC = ramp("#a3162a"), white = flat("#ffffff"), ink = flat("#251728"), pink = flat("#f57aa0");
  const floatR = ramp("#d02432"), floatW = ramp("#eefaff", 0.35), rope = ramp("#eab676"), mouthC = ramp("#ecd2b8", 0.45), dark = flat("#1a0f1c"), bub = flat("#bdeeff"), bubD = flat("#3d7fd6");

  function build(t, S) {
    const ph = t * TAU / N, sway = Math.sin(ph);
    const R0 = 22, R1 = 18, Z0 = 3, Z1 = 30, M = 10;
    const P = (r, a, z) => [Math.cos(a) * r, Math.sin(a) * r, z];
    S.cyl(0, 0, 0, 2, R0 + 0.5, R0 + 0.5, bed);
    // 鉄の丸枠
    const low = [], high = [];
    for (let k = 0; k <= 28; k++) low.push(P(R0, k * TAU / 28, Z0));
    S.chain(low, 1.5, 1.5, iron, (x, y) => (x < y - 6 ? ironHi : iron), 1.2);
    // 上の枠は中のカニが見えるよう細めにする
    for (let k = 0; k <= 36; k++) high.push(P(R1, k * TAU / 36, Z1));
    for (let k = 0; k < 36; k++) { S.line(high[k], high[k + 1], ironHi[2], 0.5); S.line([high[k][0], high[k][1], Z1 - 1], [high[k + 1][0], high[k + 1][1], Z1 - 1], iron[1], 0.4); }
    // 網と支柱
    for (let k = 0; k < M; k++) {
      const a = k * TAU / M + 0.11, front = Math.cos(a) + Math.sin(a) > -0.1;
      const c = front ? netC[2] : netBack[2];
      S.line(P(R0, a, Z0), P(R1, a + TAU / M * 2, Z1), c, 0.4);
      if (!front) S.line(P(R0, a, Z0), P(R1, a - TAU / M * 2, Z1), c, 0.4);
    }
    for (const a of [-0.6, 2.2, 4]) S.chain([P(R0, a, Z0), P(R1, a, Z1)], 1.2, 1.2, iron, null, 1);
    // カニ（大きめに描くため座標と太さをまとめて拡大）
    const bob = ((t >> 2) & 1) ? 0.8 : 0, cz = 9 + bob, G = 1.14;
    const Q = (x, y, z) => [2 + x * G, 2 + y * G, cz + (z - cz) * G];
    const ball = (x, y, z, rx, ry, rz, m, pat) => { const p = Q(x, y, z); S.ell(p[0], p[1], p[2], rx * G, ry * G, rz * G, m, pat); };
    const limb = (a, b, r0, r1, m) => S.chain([Q(a[0], a[1], a[2]), Q(b[0], b[1], b[2])], r0 * G, r1 * G, m, null, 0.9);
    const spot = (x, y, z, c, w, h) => { const p = Q(x, y, z); S.dot(p[0], p[1], p[2], c, w, h, 4); };
    for (const d of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const s = ((t >> 1) + k) & 1;
        const knee = [d * (12 + k * 0.5), -k * 3, cz + 1 - k * 0.3 + s];
        limb([d * 7, -k * 2, cz - 1], knee, 1.3, 1.1, legC);
        limb(knee, [d * (16 + k * 0.5), -k * 3.4 + 2, 5 + s], 1.1, 0.8, legC);
      }
      const snip = Math.abs(Math.sin(ph * 2 + (d > 0 ? 1.4 : 0)));
      const h = [d * 11, 5, cz + 6 + Math.sin(ph + d) * 1.6];
      limb([d * 7, 3, cz], h, 2.2, 2, red);
      ball(h[0], h[1], h[2] + 1.6, 3.2, 3.2, 3, redHi);
      for (const o of [-1, 1]) limb([h[0] + o * 1.4, h[1], h[2] + 3], [h[0] + o * (1.6 + snip * 2.6), h[1], h[2] + 8], 1.5, 0.6, o * d > 0 ? redHi : red);
    }
    ball(0, 0, cz, 9, 7.6, 5.2, red, (x, y, z) => (z > cz + 4 && x + y < 8 ? redHi : red));
    for (const x of [-3, 3]) {
      limb([x, 4.4, cz + 3], [x, 6, cz + 5.6], 0.9, 0.9, red);
      ball(x, 6.2, cz + 6.6, 2, 2, 2, floatW);
      spot(x, 8, cz + 7, ink[2], 2, 2);
      spot(x * 2, 7.6, cz + 1, pink[2], 2, 1);
    }
    S.line(Q(-1.8, 7.8, cz - 1), Q(0, 7.8, cz - 1.8), ink[2], 4); S.line(Q(0, 7.8, cz - 1.8), Q(1.8, 7.8, cz - 1), ink[2], 4);
    // 漏斗形の入口（左手前）
    const E = (r, a, y) => [-8 + Math.cos(a) * r, y - 2.6, 12 + Math.sin(a) * r];
    const mouth = [];
    for (let k = 0; k <= 16; k++) mouth.push(E(7, k * TAU / 16, 20.4));
    S.chain(mouth, 1.2, 1.2, mouthC, null, 1);
    const inner = [];
    for (let k = 0; k <= 12; k++) inner.push(E(3.4, k * TAU / 12, 14));
    S.chain(inner, 0.9, 0.9, rope, null, 1);
    for (let k = 0; k < 6; k++) S.line(E(7, k * TAU / 6, 20.4), E(3.4, k * TAU / 6 + 0.3, 14), mouthC[1], 1);
    // 綱と浮き玉
    const f = [9 + sway * 2.4, -9 - sway * 2.4, 40 + Math.sin(ph * 2)];
    S.chain([[-R1 * 0.7, -R1 * 0.7, Z1], [-6 + sway * 2, -6 - sway * 2, 37], [1 + sway * 2, -7 - sway * 2, 41], f], 0.9, 0.9, rope, (x, y, z) => (Math.floor(x + z) % 3 === 0 ? mouthC : rope), 0.8);
    S.ell(f[0], f[1], f[2], 6, 6, 5.8, floatR, (x, y, z) => (z < f[2] ? floatW : floatR));
    S.cyl(f[0], f[1], f[2] + 5, f[2] + 8, 1.2, 1.2, iron);
    S.dot(f[0] - 2.6, f[1] + 2.6, f[2] + 3, white[2], 2, 2, 5);
    // 丸い泡（画面上に直接描く）
    function bubblePx(x, y, r, edgeC, fillC) {
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= (r + 1.35) * (r + 1.35)) S.px(x + i, y + j, d > (r + 0.3) * (r + 0.3) ? edgeC : fillC);
      }
      S.px(x - Math.ceil(r / 2), y - Math.ceil(r / 2), white[2]);
    }
    // 泡
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const x = 10 + k * 4 + Math.round(Math.sin(u * 7) * 1.5), y = Math.round(32 - u * 22), r = k === 2 ? 2 : 1;
      bubblePx(x, y, r, bubD[2], bub[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 24) + 24) % 24);
    return canvas;
  };
})();
return crab_pot_iso;
},
function(){
const timing_ring_iso = (() => {
  // 縮む輪のタイミング合わせ　12fps・36コマ（アイソメトリック立体）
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

  const N = 36, OX = 40, OY = 45, EDGE = 4;
  const plate = ramp("#4a4a68", 0.5), rim = ramp("#77789a"), mark = ramp("#d4d9e6"), markHit = ramp("#ffcb3d");
  const btn = ramp("#3d7fd6"), btnHi = ramp("#6fbdf0"), gold = ramp("#cf8d1e"), goldHi = ramp("#ffcb3d");
  const ringC = ramp("#f57aa0"), ringHit = ramp("#fff09a", 0.3), white = flat("#ffffff"), pale = flat("#fff09a"), yellow = flat("#ffcb3d"), edge = flat("#8a5412"), pink = flat("#f57aa0");

  function build(t, S) {
    const hit = t >= 22, h = t - 22, glow = hit && h < 8;
    // 土台の円盤
    S.cyl(0, 0, -3, 1, 19.6, 19.6, plate, (x, y, z) => (z > 0.8 && Math.hypot(x, y) > 18 ? rim : plate));
    // 目標の輪
    for (let k = 0; k < 16; k++) {
      const a = (k + t / 9 * 1.0) * TAU / 16 * 1;
      S.chain([[Math.cos(a) * 15.4, Math.sin(a) * 15.4, 1.6], [Math.cos(a + 0.2) * 15.4, Math.sin(a + 0.2) * 15.4, 1.6]], 1.1, 1.1, glow ? markHit : mark);
    }
    // 中央の丸ボタン
    const press = hit && h < 3 ? 2.4 : 0, top = 9 - press;
    S.cyl(0, 0, 1, 3.4, 12.4, 12, rim);
    S.cyl(0, 0, 3.4, top, 10.8, 10.2, glow ? gold : btn);
    S.ell(0, 0, top, 10.2, 10.2, 2.4, glow ? goldHi : btn);
    // 星（画面の縦横に合わせて天面に寝かせる）
    const star = [];
    for (let k = 0; k < 10; k++) {
      const a = -Math.PI * 0.75 + k * Math.PI / 5, r = k % 2 ? 3.4 : 8.2;
      star.push([Math.cos(a) * r, Math.sin(a) * r, top + 2.6]);
    }
    S.poly(star, white, () => (glow ? [pale[0], pale[0], pale[0], pale[0], pale[0]] : white), 2);
    S.dot(-7, 3, top + 2, white[2], 3, 1, 3);
    // 縮んでくる輪
    if (t <= 23) {
      const u = Math.min(1, t / 22), r = 22.4 - 7 * u, z = 5 + (1 - u) * 6;
      const ring = [];
      for (let k = 0; k <= 36; k++) ring.push([Math.cos(k * TAU / 36) * r, Math.sin(k * TAU / 36) * r, z]);
      S.chain(ring, 1.5, 1.5, t >= 22 ? ringHit : ringC, null, 1.2);
      if (r < 21) for (let k = 0; k < 4; k++) {
        const a = k * Math.PI / 2;
        S.line([Math.cos(a) * (r + 4), Math.sin(a) * (r + 4), z], [Math.cos(a) * (r + 7), Math.sin(a) * (r + 7), z], pink[2], 2);
      }
    }
    if (hit) {
      // 金の閃光
      if (h < 7) {
        for (let k = 0; k < 12; k++) {
          const a = k * Math.PI / 6 + 0.13, c = Math.cos(a), s = Math.sin(a);
          const r0 = Math.min(21.6, 16 + h * 1.3), r1 = Math.min(22.8, r0 + (k % 2 ? 4 : 8) - h * 0.5);
          S.chain([[c * r0, s * r0, 6], [c * r1, s * r1, 6 + h * 0.5]], 1.6, 0.6, k % 2 ? goldHi : ringHit, null, 0.8);
        }
      }
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2 + h * 0.04;
        const r = 12 + Math.min(14, h * 2.2);
        const x = Math.round(40 + Math.cos(a) * r * 1.08), y = Math.round(36 + Math.sin(a) * r * 0.85);
        const sz = h < 8 ? 4 : Math.max(1, 4 - Math.floor((h - 8) * 0.5));
        for (let j = -sz; j <= sz; j++) {
          const w = Math.max(0, Math.round((sz - Math.abs(j)) * 0.55));
          S.px(x + j - 1, y - w - 1, edge[2], 3, w * 2 + 3); S.px(x - w - 1, y + j - 1, edge[2], w * 2 + 3, 3);
        }
        for (let j = -sz; j <= sz; j++) {
          const w = Math.max(0, Math.round((sz - Math.abs(j)) * 0.55));
          S.px(x + j, y - w, yellow[2], 1, w * 2 + 1); S.px(x - w, y + j, j < 0 ? pale[2] : yellow[2], w * 2 + 1, 1);
        }
        S.px(x, y, white[2]);
      }
    } else if (t % 8 < 4) {
      S.spark(14, 22, 1, white[2], pale[2]); S.spark(66, 66, 1, white[2], pale[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 36) + 36) % 36);
    return canvas;
  };
})();
return timing_ring_iso;
},
function(){
const manriki_chain_iso = (() => {
  // 両端に分銅の万力鎖　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 61, EDGE = 3;
  const link = ramp("#a9adc4", 0.6), linkDk = ramp("#77789a", 0.6), iron = ramp("#77789a", 0.62), gold = ramp("#cf8d1e"), gem = ramp("#d02432");
  const white = flat("#ffffff"), yellow = flat("#ffcb3d"), orange = flat("#cf8d1e"), trail = flat("#a9adc4"), blue = flat("#6fbdf0");

  function key(list, t) {
    for (let i = 1; i < list.length; i++) {
      if (t <= list[i][0]) {
        const a = list[i - 1], b = list[i];
        return a[1] + (b[1] - a[1]) * ease((t - a[0]) / (b[0] - a[0]));
      }
    }
    return list[list.length - 1][1];
  }
  function build(t, S) {
    const L = key([[0, 0.34], [8, 0.52], [16, 0.12], [24, 0.28], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.34]], t);
    const R = key([[0, 0.2], [8, 0.12], [16, 0.34], [24, 0.52], [32, 0.42], [38, 0.04], [42, 0.2], [48, 0.2]], t);
    const TOP = 42, LEN = 25, AX = 6.5;
    function chain(pts) {
      let tot = 0;
      for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]);
      const n = Math.max(2, Math.round(tot / 4));
      for (let k = 0; k <= n; k++) {
        let d = tot * k / n, i = 1;
        while (i < pts.length - 1 && d > Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2])) { d -= Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); i++; }
        const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1;
        const ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l, x = a[0] + ux * d, z = a[2] + uz * d;
        if (k % 2 === 0) {
          for (const o of [-1.3, 0, 1.3]) S.ell(x + ux * o, 0, z + uz * o, 2.1, 2.1, 2.1, link);
          S.dot(x, 2.4, z, iron[0], 1, 2, 1);
        } else {
          for (const o of [-1.8, 0, 1.8]) S.ell(x + ux * o, 0, z + uz * o, 1.2, 1.2, 1.2, linkDk);
        }
      }
    }
    const hang = (sg, a) => [sg * (AX + Math.sin(a) * LEN), 0, TOP - Math.cos(a) * LEN];
    const l = hang(-1, L), r = hang(1, R);
    chain([[-AX, 0, TOP], [-3, 0, TOP + 7], [3, 0, TOP + 7], [AX, 0, TOP]]);
    chain([[-AX, 0, TOP], l]);
    chain([[AX, 0, TOP], r]);
    for (const x of [-AX, AX]) { S.ell(x, 0, TOP, 3.2, 3.2, 3.2, link); S.ell(x, 2.6, TOP + 0.4, 1.2, 1.2, 1.2, linkDk); }
    // 六角の分銅
    function weight(p, sg, a) {
      const hex = k => { const q = []; for (let i = 0; i < 6; i++) { const b = i * Math.PI / 3 + Math.PI / 12; q.push([Math.cos(b) * k, Math.sin(b) * k]); } return q; };
      S.xf(Ry(-sg * a), [0, 0, 0], p);
      S.ell(0, 0, -1, 2.6, 2.6, 2.2, link);
      S.vpr(-4.6, -2, hex(4.4), iron);
      S.vpr(-8.4, -4.6, hex(6.2), iron);
      S.vpr(-12, -8.4, hex(6.6), gold, (x, y, z) => (Math.abs(z + 10.2) < 0.7 && Math.floor(x * 0.8 + y) % 3 === 0 ? yellow : gold));
      S.vpr(-15.4, -12, hex(6.2), iron);
      S.vpr(-17.4, -15.4, hex(4.4), iron);
      S.ell(1.6, 6, -10.2, 1.8, 1.4, 1.8, gem);
      S.dot(-3, 5.6, -5.6, white[2], 1, 3, 3);
      S.xf(null);
    }
    weight(l, -1, L);
    weight(r, 1, R);
    if (t >= 37 && t < 45) {
      const u = t - 37, c = S.at(0, 0, 10);
      S.spark(c[0], c[1], u < 3 ? (u === 0 ? 3 : 4) : 2, white[2], yellow[2]);
      for (const [dx, dy] of [[-1, -1.4], [1, -1.4], [-0.5, 1.7], [0.6, 1.7], [0, -2]]) {
        S.px(c[0] + dx * (4 + u * 1.6), c[1] + dy * (4 + u * 1.6), orange[2], 2, 1);
        S.px(c[0] + dx * (3 + u * 1.6), c[1] + dy * (3 + u * 1.6), yellow[2]);
      }
    }
    // 振れの軌跡
    for (const [a0, sg, t0, t1] of [[L, -1, 2, 14], [R, 1, 18, 28]]) {
      if (t >= t0 && t < t1) {
        const dir = t < (t0 + t1) / 2 ? 1 : -1;
        for (let k = 2; k < 8; k++) {
          const a = Math.min(0.55, a0 - dir * k * 0.05 - dir * 0.1);
          S.dot(sg * (AX + Math.sin(a) * (LEN + 11)), 0, TOP - Math.cos(a) * (LEN + 11), trail[2], 1, 1, -20);
        }
      }
    }
    if ((t + 10) % 24 < 6) { const p = S.at(0, 0, TOP + 9); S.spark(p[0], p[1] - 1, 2, white[2], blue[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return manriki_chain_iso;
},
function(){
const shaving_brush_iso = (() => {
  // 泡立つひげ剃りブラシ　12fps・24コマ（アイソメトリック立体）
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

  const N = 24, OX = 40, OY = 62, EDGE = 4;
  const china = ramp("#fff0de", 0.42), chinaD = ramp("#ecd2b8", 0.45), inside = ramp("#c9a98f", 0.42), stripe = ramp("#3d7fd6"), stripeB = ramp("#2b4d9c");
  const foam = ramp("#eefaff", 0.3), bristle = ramp("#eab676", 0.45), bristleD = ramp("#a05a2c"), tipC = ramp("#fff0de", 0.4);
  const gold = ramp("#ffcb3d"), goldD = ramp("#cf8d1e"), red = ramp("#d02432"), white = flat("#ffffff"), shine = flat("#ff8a6a"), bub = flat("#bdeeff"), bubD = flat("#3d7fd6");

  function build(t, S) {
    const ph = t * TAU / N, sx = Math.cos(ph), sy = Math.sin(ph);
    const grow = 1 + 0.12 * Math.sin(ph - 1);
    // 陶器の泡鉢
    S.cyl(0, 0, 0, 2.6, 13, 13, chinaD);
    S.cyl(0, 0, 2.6, 14, 14, 21, china, (x, y, z) => (z > 8 && z < 10.4 ? (Math.floor(Math.atan2(y, x) * 6 + 40) % 2 ? stripe : stripeB) : china));
    S.cyl(0, 0, 14, 15.8, 22, 22, china, (x, y, z) => (z > 15.6 && Math.hypot(x, y) < 19.6 ? inside : china));
    // 奥から手前の泡
    const puff = (x, y, z, r) => S.ell(x, y, z, r, r, r * 0.85, foam);
    for (const [x, y, r] of [[-11, -4, 6], [-3, -12, 6.4], [8, -10, 6], [-7, 6, 5.6], [2, -3, 8]]) puff(x, y, 17.4 + (grow - 1) * 8, r * grow);
    const front = [[-13, 8, 5], [-4, 14, 5.4], [6, 13, 6], [13, 6, 5.4], [14, -4, 5], [3, 6, 6]];
    front.forEach(([x, y, r], i) => {
      const w = Math.sin(ph * 2 + i * 1.7);
      puff(x * grow, y * grow, 16.6 + w * 0.8 + (grow - 1) * 6, r * grow);
    });
    for (const [x, y, z] of [[10, 11, 21], [-6, 14, 20], [16, 3, 20], [-2, 2, 24]]) { S.dot(x, y, z, bub[2], 2, 2, 4); S.dot(x, y, z + 0.4, white[2], 1, 1, 5); }
    // くるくる回るブラシ
    S.xf(mul(Ry(sx * 0.18), Rx(-sy * 0.18)), [0, 0, 36], [sx * 3.6, sy * 3.6, 0]);
    S.cyl(0, 0, 18, 24, 7.6, 9.4, tipC, (x, y, z) => (Math.floor(Math.atan2(y, x) * 5 + 40) % 3 === 0 ? bristle : tipC));
    S.cyl(0, 0, 24, 31, 9.4, 5.4, bristle, (x, y, z) => { const k = Math.floor(Math.atan2(y, x) * 5 + 40) % 3; return k === 0 ? bristleD : k === 1 ? bristle : tipC; });
    S.cyl(0, 0, 30.6, 36, 6.2, 6.2, gold, (x, y, z) => (z > 34.6 || z < 32 ? goldD : gold));
    S.cyl(0, 0, 36, 39, 5.6, 3.8, red);
    S.cyl(0, 0, 39, 45, 3.8, 5.4, red);
    S.ell(0, 0, 46.4, 6.6, 6.6, 6, red);
    S.dot(-2.4, 3.4, 49.6, shine[2], 2, 3, 6); S.dot(-2.4, 3.4, 50, white[2], 1, 1, 7);
    S.xf(null);
    // ブラシの根元を包む泡
    for (const [x, y, r] of [[7, 3, 3.8], [1, 8, 4.2], [-7, 4, 3.6]]) puff(x + sx * 3, y + sy * 3, 19.4, r);
    // 丸い泡（画面上に直接描く）
    function bubblePx(x, y, r, edgeC, fillC) {
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = i * i + j * j;
        if (d <= (r + 1.35) * (r + 1.35)) S.px(x + i, y + j, d > (r + 0.3) * (r + 0.3) ? edgeC : fillC);
      }
      S.px(x - Math.ceil(r / 2), y - Math.ceil(r / 2), white[2]);
    }
    // 舞う泡
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 6) % 24) / 24;
      const x = Math.round(k % 2 ? 58 + u * 9 + k : 22 - u * 9 - k), y = Math.round(34 - u * 24 + k * 2), r = 1 + (k % 2);
      bubblePx(x, y, r, bubD[2], bub[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 24) + 24) % 24);
    return canvas;
  };
})();
return shaving_brush_iso;
},
function(){
const stink_cloud_iso = (() => {
  // もわもわ悪臭の雲　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 55, EDGE = 3;
  const gas = ramp("#aebf2c", 0.45), gasHi = ramp("#e2ec62", 0.4), gasDk = ramp("#6f7a1c", 0.45), pit = flat("#6f7a1c"), pale = flat("#e2ec62");
  const ink = flat("#251728"), cheek = flat("#4aab45"), waveA = flat("#aebf2c"), waveB = flat("#4aab45"), waveO = flat("#3c4410");
  const fly = ramp("#4a4a68", 0.55), wing = ramp("#d4d9e6", 0.3), red = flat("#d02432"), white = flat("#ffffff"), trail = flat("#4a4a68");

  function build(t, S) {
    const ph = t * TAU / N;
    // ふくらむ煙のかたまり
    const puff = (x, y, z, r, k, m) => {
      const s = 1 + 0.09 * Math.sin(ph * 2 + k), o = Math.sin(ph + k);
      S.ell(x + o * 0.8, y - o * 0.8, z + Math.cos(ph * 2 + k) * 0.8, r * s, r * s, r * s, m);
    };
    puff(-13, 3, 9, 8.4, 0, gasDk);
    puff(3, -13, 9, 8.4, 2, gasDk);
    puff(-9, -8, 17, 9.4, 1, gas);
    puff(0, 0, 14, 13.4, 4, gas);
    puff(-10, 9, 8, 7.6, 5, gas);
    puff(10, -9, 9, 8, 1.5, gas);
    puff(11, 4, 8, 8, 3, gas);
    puff(2, 12, 7, 7.4, 3.5, gas);
    puff(12, 13, 4, 4.6, 0.5, gasDk);
    puff(-2, -2, 26, 8.4, 3, gasHi);
    puff(6, -5, 22, 7, 2.4, gasHi);
    // 表面のくぼみ
    for (const [x, y, z] of [[-6, -2, 33], [8, -8, 27], [15, 8, 10], [-9, 15, 9]]) { S.dot(x, y, z, pit[2], 2, 2, 5); S.dot(x - 0.6, y, z + 1, pale[2], 1, 1, 6); }
    // 渋い顔
    const sq = t % 24 < 12 ? 0 : 1;
    const c = S.at(10, 10, 17), K = ink[2];
    for (const d of [-1, 1]) {
      const x = c[0] + d * 7;
      for (let i = 0; i <= 3; i++) { S.px(x - d * 2 + d * i, c[1] - 3 + sq + Math.round(i * (3 - sq) / 3), K, 2, 1); S.px(x - d * 2 + d * i, c[1] + 3 - sq - Math.round(i * (3 - sq) / 3), K, 2, 1); }
      S.px(c[0] + d * 10 - 1, c[1] + 4, cheek[2], 3, 2);
    }
    for (let i = -5; i <= 5; i++) S.px(c[0] + i, c[1] + 8 + [0, 1, 1, 0, -1, -1][((i + 5) % 6)], K, 1, 2);
    // 立ちのぼる波線
    [[21, 0, 8], [39, 2.1, 3], [57, 4.2, 9]].forEach(([x0, off, top], i) => {
      for (let y = top; y <= top + 14; y++) {
        if ((y + Math.floor(t * 22 / N)) % 11 < 2) continue;
        const x = x0 + Math.round(Math.sin(y * 0.55 + ph * 3 + off) * 2.6);
        S.px(x - 1, y, waveO[2]); S.px(x, y, i === 1 ? waveA[2] : waveB[2]); S.px(x + 1, y, waveO[2]);
      }
    });
    // 虫：周回してふらりと落ちる
    const orbit = a => [Math.cos(a) * 19, Math.sin(a) * 19, 27 + Math.sin(a * 2) * 2];
    function bug(p, dead) {
      const [x, y, z] = p, up = t & 1;
      for (const d of [-1, 1]) S.ell(x + d * 2, y - d * 2, z + (dead ? -1.4 : up ? 2.6 : 0.8), 2.2, 2.2, 1.2, wing);
      S.ell(x, y, z, 2.6, 2.6, 2.4, fly);
      const q = S.at(x, y, z);
      if (dead) { for (const [i, j] of [[-1, -1], [1, 1], [1, -1], [-1, 1], [0, 0]]) S.px(q[0] + i, q[1] + j, white[2]); }
      else { S.px(q[0] - 1, q[1] + 1, red[2]); S.px(q[0] + 1, q[1] + 1, red[2]); }
    }
    const a0 = 2.6;
    if (t < 30) {
      const a = a0 + t / 30 * TAU * 1.05;
      for (let k = 2; k < 8; k += 2) { const q = orbit(a - k * 0.11); S.dot(q[0], q[1], q[2], trail[2], 1, 1, 0); }
      bug(orbit(a), false);
    } else if (t < 42) {
      const u = (t - 30) / 12, p = orbit(a0 + TAU * 1.05);
      bug([p[0] + Math.sin(u * 10) * 2, p[1] - Math.sin(u * 10) * 2, p[2] - u * u * 25], u > 0.25);
    } else {
      const u = (t - 42) / 6, p = orbit(a0);
      bug([p[0], p[1], p[2] - (1 - u) * 8], false);
    }
    const b = ph * 2 + 1.2;
    S.ell(Math.cos(b) * 16, Math.sin(b) * 16, 35 + Math.sin(b * 2), 1.7, 1.7, 1.6, fly);
    S.ell(Math.cos(b) * 16, Math.sin(b) * 16, 37 + (t & 1), 1.6, 1.6, 0.9, wing);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return stink_cloud_iso;
},
function(){
const rainbow_eucalyptus_iso = (() => {
  // 虹色の樹皮のユーカリ　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 64, K = 0.745;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const stripes = ["#329a48", "#5cd0bc", "#f0862a", "#3b7ad6", "#8860bc", "#ec3d3c", "#b4ea6c"].map(c => ramp(c, 0.5));
  const leaf = ramp("#329a48"), leafHi = ramp("#6cc450"), leafDk = ramp("#1f6b3c");
  const peel = ramp("#ffd84a", 0.4), inner = ramp("#ffb24a", 0.45), bark = ramp("#a86a36"), red = ramp("#ec3d3c");
  const soil = ramp("#7a4224");

  function build(t, ph) {
    const sway = Math.sin(ph);
    const trunk = (lx, ly, lz) => {
      const a = Math.atan2(ly, lx) + Math.sin(lz * 0.16) * 0.16;
      if (lx > 3 && ly > 0 && Math.abs(Math.atan2(ly, lx) - 0.5 - (lz - 22) * 0.012) < 0.34 && lz > 14 && lz < 34)
        return lz > 31 || Math.atan2(ly, lx) - 0.5 - (lz - 22) * 0.012 > 0.2 ? inner : peel;
      const k = ((Math.floor(a * 3.3) % 7) + 7) % 7;
      return stripes[k];
    };
    cyl(0, 0, 0, 3, 17, 16, soil, (lx, ly, lz, nx, ny, nz) => nz > 0.5 && (Math.floor(lx * 3 + ly * 5) & 7) === 0 ? leaf : soil);
    for (const [x, y] of [[13, 3], [3, 13], [-11, 5], [6, -12]]) rod([x * 0.35, y * 0.35, 9], [x, y, 2.5], 4, 1.6, stripes[(x + 20) % 7]);
    cyl(0, 0, 2, 12, 11, 8.6, stripes[0], trunk);
    cyl(0, 0, 12, 44, 8.6, 7.4, stripes[0], trunk);
    rod([-2, 4, 38], [-12, 14, 50], 4, 2.4, stripes[1]);
    rod([3, -3, 38], [13, -12, 51], 4, 2.4, stripes[2]);
    rod([0, 0, 42], [-3, -3, 54], 4.4, 2.6, stripes[3]);
    // めくれかけた樹皮
    chain([[7.5, 5, 33], [11, 7.5, 30], [12.5, 9, 25], [12 + sway, 9 + sway, 21]], 2.2, 1, bark);
    const leaves = [[-13, 15, 52, 10], [14, -13, 53, 10], [-9, -9, 58, 11], [5, 6, 58, 10], [-2, -1, 64, 9], [8, -4, 56, 8], [-8, 6, 58, 8]];
    leaves.forEach(([x, y, z, r], n) => {
      const s = (n % 2 ? sway : -sway) * 0.9;
      ell(x + s, y - s, z, r, r, r * 0.64, leaf, (lx, ly, lz) => {
        const h = Math.sin(lx * 1.3 + n) + Math.sin(ly * 1.7) + Math.sin(lz * 2.1);
        return h > 1.35 ? leafHi : h < -1.35 ? leafDk : leaf;
      });
    });
    // ひらりと落ちる樹皮
    for (const [off, mat, base] of [[0, peel, [13, 6]], [24, red, [2, 15]]]) {
      const u = ((t + off) % 48) / 48;
      const x = base[0] + u * 5 + Math.sin(ph * 2) * 2, y = base[1] + u * 3, z = 30 - u * 26;
      xf(Rax(1, 1, 0.3, Math.sin(ph * 2 + off) * 0.9), [x, y, z]);
      box(x - 1.3, y - 1.3, z - 3.4, x + 0.6, y + 1.3, z + 3.4, mat);
      xf();
    }
    if (t % 24 < 8) spark(P(9, 8, 22), 2, ink("#fff3a0"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return rainbow_eucalyptus_iso;
},
function(){
const rhodochrosite_iso = (() => {
  // 縞の菱マンガン鉱　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 48, OY = 63, K = 0.835;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const band = ["#ffc2d4", "#f48aac", "#d85484", "#fff6dc", "#f48aac", "#ffc2d4", "#9c2e5c", "#d85484", "#ffffff", "#f48aac"].map(c => flat(c));
  const lit = [flat("#fff6dc"), flat("#ffc2d4"), flat("#f48aac"), flat("#ffffff"), flat("#ffc2d4"), flat("#fff6dc"), flat("#d85484"), flat("#f48aac"), flat("#ffffff"), flat("#ffc2d4")];
  const crust = ramp("#9c2e5c"), edge = ramp("#d85484"), base = ramp("#5e6480");

  function build(t, ph) {
    const sweep = -46 + t * 2.0;
    const face = (lx, ly, lz, nx) => {
      if (nx < 0.5) return Math.sin(ly * 0.9) + Math.sin(lz * 1.3 + lx) > 0.9 ? edge : crust;
      const dy = ly, dz = lz - 30, a = Math.atan2(dz, dy), d = Math.hypot(dy, dz * 1.04);
      const R = 27 + 1.5 * Math.sin(3 * a + 1) + 1.0 * Math.sin(5 * a);
      if (d > R - 2.4) return crust;
      if (d > R - 4) return edge;
      const wy = ly - 4, wz = lz - 27, wa = Math.atan2(wz, wy);
      const w = Math.hypot(wy, wz) + 1.8 * Math.sin(wa * 6 + 0.6) + 0.9 * Math.sin(wa * 11);
      const k = Math.floor(w * 0.45) % band.length;
      return Math.abs(-ly + (lz - 30) * 0.7 - sweep) < 3.5 ? lit[k] : band[k];
    };
    box(-13, -18, 0, 9, 18, 3.5, base);
    const pts = [];
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * TAU, r = 27 + 1.5 * Math.sin(3 * a + 1) + 1.0 * Math.sin(5 * a);
      pts.push([Math.cos(a) * r, 30 + Math.max(-26, Math.sin(a) * r)]);
    }
    xf(Ry(-0.34), [0, 0, 4]);
    prism(pts, -6, 6, 0, crust, face);
    const spots = [[-15, 45], [12, 40], [8, 16], [-10, 20]];
    spots.forEach(([y, z], i) => {
      const k = (t + i * 12) % 48;
      if (k < 10) spark(P(7, y, z), k < 3 || k > 7 ? 1 : 3, ink("#ffc2d4"));
    });
    line(P(6.5, 17, 43), P(6.5, 9, 50), WHITE);
    xf();
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return rhodochrosite_iso;
},
function(){
const broadcast_van_iso = (() => {
  // 放送の中継車　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 39, OY = 63, K = 0.667;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#e8eef8", 0.5), blue = ramp("#3b7ad6"), glass = ramp("#2b4a9c"), glassHi = ramp("#b4e2ff", 0.4);
  const metal = ramp("#8c94ac"), dark = ramp("#3a3a52"), tire = ramp("#3c2c44", 0.4), red = ramp("#ec3d3c"), yellow = ramp("#ffd84a", 0.35), green = ramp("#6cc450"), off = ramp("#5e6480");
  const lamps = [ramp("#ff7a64", 0.3), ramp("#ffd84a", 0.3), ramp("#b4ea6c", 0.3)];

  function build(t, ph) {
    const rise = 4 + 4 * Math.sin(ph);
    const stripe = z => z >= 15 && z < 19 ? blue : null;
    const side = (lx, ly, lz, nx, ny, nz) => {
      if (ny > 0.5) {
        if (lx > -22 && lx < -8 && lz > 20 && lz < 29) return lx > -21 && lx < -9 && lz > 21 && lz < 28 ? (((lx + 22) % 4) < 2 && lz > 23 && lz < 27 ? glass : metal) : dark;
        for (let i = 0; i < 3; i++) if (lx >= -5 + i * 5 && lx < -2 + i * 5 && lz >= 23 && lz < 27) return Math.floor(t / 4) % 3 === i ? lamps[i] : off;
        if (lx > 9 && lx < 10.2) return metal;
      }
      if (nx < -0.5 && lz < 16 && Math.abs(ly) > 6 && lz > 12) return red;
      return stripe(lz) || body;
    };
    box(-26, -11, 8, 12, 11, 33, body, side);
    // 運転席
    const cab = (lx, ly, lz, nx, ny, nz) => {
      if (nx > 0.4 && nz > 0.25) return Math.abs(ly) > 8.6 ? body : (ly + lz * 1.3) % 14 < 2.5 ? glassHi : glass;
      if (ny > 0.5 && lz > 20 && lz < 28 && lx < 24.5 - (lz - 20) * 0.75 && lx > 14) return (lx - lz) % 9 < 1.6 ? glassHi : glass;
      if (nx > 0.6 && lz < 16 && Math.abs(ly) > 5.5 && lz > 11) return yellow;
      if (nx > 0.6 && lz < 15 && lz > 10) return dark;
      return stripe(lz) || body;
    };
    prism([[12, 8], [29, 8], [29, 19], [21, 30], [12, 30]], -11, 11, 1, body, cab);
    box(-27, -11.6, 6, 30, 11.6, 10, metal);
    for (const x of [-17, 20]) {
      const spoke = (lx, ly, lz, nx, ny, nz) => {
        if (nz < 0.5 && nz > -0.5) return tire;
        const d = Math.hypot(lx, ly);
        if (d > 4) return tire;
        if (d < 1.4) return dark;
        return Math.abs(Math.sin((Math.atan2(ly, lx) + ph * 4) * 2)) < 0.4 ? dark : metal;
      };
      rod([x, 7, 8], [x, 13.4, 8], 7.4, 7.4, tire, spoke);
      rod([x, -13.4, 8], [x, -7, 8], 7.4, 7.4, tire);
    }
    // 伸びる支柱と回る皿
    const top = 40 + rise;
    box(-15, -4, 33, -7, 4, 36, metal);
    cyl(-11, 0, 36, top, 1.8, 1.8, metal);
    const yaw = 0.75 + ph * 2;
    xf(mul(Rz(yaw), Ry(-0.5)), [-11, 0, top + 3]);
    ell(-11, 0, top + 3, 3, 10, 8, metal, (lx, ly, lz, nx) => nx > 0 ? (Math.hypot(ly, lz - top - 3) < 6 ? metal : body) : off);
    rod([-9, 0, top + 3], [-2.5, 0, top + 3], 0.8, 0.8, dark);
    ball(-2, 0, top + 3, 1.7, red);
    xf();
    // 電波の輪
    const c = P(-11, 0, top + 4);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24), r = 11 + u * 0.5;
      for (let a = -1.05; a <= 0.15; a += 0.07) dot([c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r], ink(u < 12 ? "#3b7ad6" : "#67b0f2"));
    }
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return broadcast_van_iso;
},
function(){
const geothermal_plant_iso = (() => {
  // 地熱の蒸気発電所　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 41, OY = 53, K = 0.634;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const soil = ramp("#7a4224"), grass = ramp("#6cc450"), hill = ramp("#1f6b3c"), hill2 = ramp("#329a48"), snow = ramp("#b4ea6c", 0.4);
  const tower = ramp("#bcc4d6", 0.55), red = ramp("#ec3d3c"), hole = flat("#3a3a52"), steam = ramp("#ffffff", 0.26), wall = ramp("#f2dcaa"), roof = ramp("#d02432");
  const pipe = ramp("#bcc4d6", 0.62), band = ramp("#5e6480"), dark = ramp("#3a3a52"), win = flat("#ffd84a"), win2 = flat("#f0862a"), bulb = flat("#ffd84a"), bulbOff = flat("#b87a18");

  function build(t, ph) {
    box(-28, -26, 0, 26, 26, 4, soil, (lx, ly, lz, nx, ny, nz) => nz > 0.5 ? (((Math.floor(lx / 4) * 3 + Math.floor(ly / 4) * 5) % 7 + 7) % 7 === 0 ? hill2 : grass) : lz > 3 ? grass : soil);
    cyl(-17, -15, 4, 34, 13, 0.5, hill, (lx, ly, lz) => lz > 27 ? snow : hill);
    cyl(-21, 6, 4, 25, 11, 0.5, hill2, (lx, ly, lz) => lz > 20 ? snow : hill2);
    // 冷却塔
    const shell = (lx, ly, lz, nx, ny, nz) => nz > 0.9 ? hole : lz > 17 && lz < 21 ? red : tower;
    cyl(3, -11, 4, 22, 12, 7.6, tower, shell);
    cyl(3, -11, 22, 34, 7.6, 9.4, tower, shell);
    for (let k = 0; k < 4; k++) {
      const u = ((t + k * 12) % 48) / 48;
      const r = 4 + Math.sin(u * Math.PI) * 4.6 - (u > 0.8 ? (u - 0.8) * 14 : 0);
      ball(3 - u * 10 + Math.sin(u * 7 + k) * 1.6, -11 + u * 9, 37 + u * 20, r, steam);
      ball(1 - u * 10, -8 + u * 9, 35 + u * 20, r * 0.66, steam);
    }
    // 建屋
    box(-8, 5, 4, 7, 20, 15, wall, (lx, ly, lz, nx, ny) => {
      const u = nx > 0.5 ? ly - 5 : lx + 8;
      if (lz > 7 && lz < 12 && ((u > 2.5 && u < 6.5) || (u > 9 && u < 13))) return ((t % 24 < 12) === (u < 8)) ? win : win2;
      return wall;
    });
    prism([[-10, 15], [9, 15], [-0.5, 23]], 4, 21.4, 1, roof);
    // 太い銀の配管
    const run = [[[5, -2, 9], [15, -2, 9]], [[15, -2, 9], [15, 17, 9]], [[15, 17, 9], [-2, 23, 9]]];
    for (const [a, b] of run) { rod(a, b, 2.8, 2.8, pipe); ball(b[0], b[1], b[2], 3.2, pipe); }
    rod([22, -20, 9], [22, 24, 9], 3, 3, pipe);
    for (const y of [-14, -2, 10, 20]) { rod([22, y, 9], [22, y + 2, 9], 3.9, 3.9, band); box(21, y, 4, 23, y + 2, 7, dark); }
    rod([15, -2, 9], [22, -2, 9], 2.4, 2.4, pipe);
    // 湯の流れのきらめき
    for (let y = -18 + (t % 12); y < 22; y += 12) spark(P(23.5, y, 11.6), 1, ink("#e8eef8"));
    // 送電の灯
    rod([17, -21, 4], [17, -21, 33], 1.3, 0.8, dark);
    rod([13, -21, 4], [17, -21, 24], 0.8, 0.8, band);
    rod([17, -17, 4], [17, -21, 24], 0.8, 0.8, band);
    rod([17, -25, 29], [17, -17, 29], 0.8, 0.8, dark);
    const on = t % 16 < 9;
    ball(17, -21, 35, 2.8, on ? bulb : bulbOff);
    if (on) spark(P(17, -21, 35), 3, ink("#ffd84a"));
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return geothermal_plant_iso;
},
function(){
const banknote_counter_iso = (() => {
  // 紙幣を数える機械　12fps・48コマ（アイソメ立体）
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.815;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点の向きで上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size, TAU = Math.PI * 2;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const DARK = [36, 20, 52], LIGHT = [255, 246, 218];
  // 基準色から5段階（暗→明）の色を作る
  function ramp(h, d) {
    const b = rgb(h), k = d || 0.56;
    return [mix(b, DARK, k), mix(b, DARK, k * 0.52), mix(b, DARK, k * 0.12), mix(b, LIGHT, 0.2), mix(b, LIGHT, 0.58)].map(pack);
  }
  function ink(h) { return pack(rgb(h)); }
  function flat(h) { const c = ink(h); return [c, c, c, c, c]; }
  const OUT = ink("#251728"), WHITE = ink("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rax(x, y, z, a) {
    const l = Math.hypot(x, y, z); x /= l; y /= l; z /= l;
    const c = Math.cos(a), s = Math.sin(a), k = 1 - c;
    return [c + x * x * k, x * y * k - z * s, x * z * k + y * s,
      y * x * k + z * s, c + y * y * k, y * z * k - x * s,
      z * x * k - y * s, z * y * k + x * s, c + z * z * k];
  }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function app(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }

  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], over = [], under = [], curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const p = app(curM, [x, y, z]);
    return [p[0] + curT[0], p[1] + curT[1], p[2] + curT[2]];
  }
  function add(o, M, t) {
    if (curM) {
      if (M) { const a = app(curM, t); t = [a[0] + curT[0], a[1] + curT[1], a[2] + curT[2]]; M = mul(curM, M); }
      else { M = curM; t = curT; }
    }
    o.M = M; o.t = t; o.id = prims.length + 1;
    // 角や軸の端を画面に写して、調べる範囲を決める
    let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
    for (const q of o.v) {
      const a = M ? app(M, q) : q;
      const x = a[0] + (M ? t[0] : 0), y = a[1] + (M ? t[1] : 0), z = a[2] + (M ? t[2] : 0);
      const u = OX + K * (x - y), w = OY + K * ((x + y) * 0.5 - z);
      xa = Math.min(xa, u); xb = Math.max(xb, u); ya = Math.min(ya, w); yb = Math.max(yb, w);
    }
    const m = K * (o.m || 0);
    o.bb = [Math.max(2, Math.floor(xa - m * 1.415 - 1)), Math.min(size - 3, Math.ceil(xb + m * 1.415 + 1)), Math.max(2, Math.floor(ya - m * 1.226 - 1)), Math.min(size - 3, Math.ceil(yb + m * 1.226 + 1))];
    prims.push(o);
  }
  function prism(pts, lo, hi, axis, mat, pat) { // 凸多角形を軸方向に伸ばした立体。axis 0:x 1:y 2:z
    const u = axis === 0 ? 1 : 0, v = axis === 2 ? 1 : 2;
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const sign = area > 0 ? 1 : -1, pl = [];
    const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    mn[axis] = lo; mx[axis] = hi;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey), a = sign * ey / l, b = -sign * ex / l;
      const n = [0, 0, 0]; n[u] = a; n[v] = b;
      pl.push(n[0], n[1], n[2], a * p[0] + b * p[1]);
      mn[u] = Math.min(mn[u], p[0]); mx[u] = Math.max(mx[u], p[0]); mn[v] = Math.min(mn[v], p[1]); mx[v] = Math.max(mx[v], p[1]);
    }
    const n = [0, 0, 0]; n[axis] = 1;
    pl.push(n[0], n[1], n[2], hi, -n[0], -n[1], -n[2], -lo);
    const v3 = [];
    for (const q of pts) for (const h of [lo, hi]) { const a = [0, 0, 0]; a[axis] = h; a[u] = q[0]; a[v] = q[1]; v3.push(a); }
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function box(x0, y0, z0, x1, y1, z1, mat, pat) {
    const pl = [1, 0, 0, x1, -1, 0, 0, -x0, 0, 1, 0, y1, 0, -1, 0, -y0, 0, 0, 1, z1, 0, 0, -1, -z0];
    const v3 = [];
    for (const x of [x0, x1]) for (const y of [y0, y1]) for (const z of [z0, z1]) v3.push([x, y, z]);
    add({ k: 0, pl, v: v3, mat, pat }, null, null);
  }
  function cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 縦の円柱・円すい台
    add({ k: 1, v: [[cx, cy, z0], [cx, cy, z1]], m: Math.max(r0, r1), q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], mat, pat }, null, null);
  }
  function rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ向きの円柱・円すい台（部品座標の z が軸方向）
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const w = [d[0] / L, d[1] / L, d[2] / L], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
    const ul = Math.hypot(u[0], u[1], u[2]); u = [u[0] / ul, u[1] / ul, u[2] / ul];
    const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
    add({ k: 1, v: [[0, 0, 0], [0, 0, L]], m: Math.max(r0, r1), q: [0, 0, 0, L, r0, (r1 - r0) / L], mat, pat },
      [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]], a);
  }
  function ell(x, y, z, rx, ry, rz, mat, pat) {
    add({ k: 2, c: [x, y, z], v: [[x, y, z]], m: Math.max(rx, ry, rz), e: [rx, ry, rz], mat, pat }, null, null);
  }
  function ball(x, y, z, r, mat, pat) { ell(x, y, z, r, r, r, mat, pat); }
  function chain(pts, r0, r1, mat, pat) { // 点列に沿って丸い管を作る
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      const a = r0 + (r1 - r0) * i / n, b = r0 + (r1 - r0) * (i + 1) / n;
      rod(pts[i], pts[i + 1], a, b, mat, pat);
      ball(pts[i + 1][0], pts[i + 1][1], pts[i + 1][2], b, mat, pat);
    }
    ball(pts[0][0], pts[0][1], pts[0][2], r0, mat, pat);
  }
  // 部品をまとめて回す。pivot を中心に M で回してから move だけ動かす
  function xf(M, pivot, move) {
    if (!M) { curM = null; curT = null; return; }
    const p = pivot || [0, 0, 0], m = move || [0, 0, 0], a = app(M, p);
    curM = M; curT = [p[0] - a[0] + m[0], p[1] - a[1] + m[1], p[2] - a[2] + m[2]];
  }

  // 画面上に重ねて描く線・点（位置は立体の座標で指定する）
  function P(x, y, z) { const w = world(x, y, z); return [OX + K * (w[0] - w[1]), OY + K * ((w[0] + w[1]) * 0.5 - w[2])]; }
  function dot(p, c, dx, dy) { over.push([Math.round(p[0]) + (dx || 0), Math.round(p[1]) + (dy || 0), c]); }
  function line(a, b, c, list) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
    for (let i = 0; i <= n; i++) (list || over).push([Math.round(a[0] + (b[0] - a[0]) * i / n), Math.round(a[1] + (b[1] - a[1]) * i / n), c]);
  }
  function path(pts, c) { for (let i = 0; i < pts.length - 1; i++) line(P(...pts[i]), P(...pts[i + 1]), c); }
  function spark(p, r, c) {
    const x = Math.round(p[0]), y = Math.round(p[1]);
    for (let k = -r; k <= r; k++) {
      const q = Math.abs(k) === r && r > 1 ? (c || WHITE) : WHITE;
      over.push([x + k, y, q], [x, y + k, q]);
    }
  }
  function disc(p, rx, ry, c) { // 立体の後ろに敷く楕円（透明な物の地色など）
    for (let y = Math.ceil(p[1] - ry); y <= p[1] + ry; y++) {
      const v = (y - p[1]) / ry, s = rx * Math.sqrt(Math.max(0, 1 - v * v));
      for (let x = Math.ceil(p[0] - s); x <= p[0] + s; x++) under.push([x, y, c]);
    }
  }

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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      if (Math.abs(dz) < 1e-6) dz = 1e-6;
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz;
      if (za > zb) { const w = za; za = zb; zb = w; }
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

  function render(t) {
    prims = []; over = []; under = []; curM = null; curT = null;
    build(t, t / N * TAU);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const [xa, xb, ya, yb] = p.bb, M = p.M;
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
    // 手前の部品の縁に濃い線を入れ、外周は1ドットの輪郭で囲む
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (x < 1 || y < 1 || x > size - 2 || y > size - 2) { px[i] = 0; continue; }
        if (col[i]) {
          const d = dep[i] + 9;
          px[i] = (col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d) ? lin[i] : col[i];
        } else {
          px[i] = col[i - 1] || col[i + 1] || col[i - size] || col[i + size] ? OUT : 0;
        }
      }
    }
    for (const q of under) if (q[0] > 1 && q[1] > 1 && q[0] < size - 2 && q[1] < size - 2) { const i = q[1] * size + q[0]; if (!col[i]) px[i] = q[2]; }
    for (const q of over) if (q[0] > 0 && q[1] > 0 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    ctx.putImageData(img, 0, 0);
  }

  const body = ramp("#bcc4d6", 0.55), trim = ramp("#8c94ac"), dark = ramp("#3a3a52"), slot = flat("#251728"), bill = ramp("#6cc450", 0.45), bill2 = ramp("#b4ea6c", 0.45), ink2 = ramp("#1f6b3c"),
    screen = ramp("#1f9490"), bar = flat("#b4ea6c"), on = flat("#b4ea6c"), off = flat("#1f6b3c"), red = ramp("#ec3d3c");

  function money(z) {
    return (lx, ly, lz, nx, ny, nz) => {
      if (nz > 0.5) {
        const d = Math.hypot(lx - z, ly);
        if (d < 3.4) return ink2;
        if (Math.abs(ly) > 10.5 || Math.abs(lx - z) > 6) return bill;
        return bill2;
      }
      return bill;
    };
  }
  function build(t, ph) {
    const cyc = t % 24;
    box(-19, -19, 0, -14, -13, 3, dark); box(11, -19, 0, 16, -13, 3, dark); box(11, 13, 0, 16, 19, 3, dark);
    box(-20, -20, 3, 10, 20, 28, body, (lx, ly, lz, nx, ny, nz) => {
      if (nx > 0.5) {
        if (Math.abs(ly) < 15 && lz > 6 && lz < 18) return lz > 16.4 || ly < -13.6 ? slot : dark;
        if (lz > 25) return trim;
      }
      if (ny > 0.5 && lz > 8 && lz < 18 && lx > -15 && lx < 3 && (lz % 3) < 1.2) return trim;
      if (nz > 0.5 && lx > -2 && lx < 7 && Math.abs(ly) < 15) return slot;
      return body;
    });
    // 斜めの受け口と札束
    xf(Ry(0.42), [-6, 0, 28]);
    box(-18, -17, 28, -2, -14.5, 36, trim); box(-18, 14.5, 28, -2, 17, 36, trim);
    box(-19, -17, 28, -16.5, 17, 38, trim);
    const remain = 9 - Math.floor(cyc / 4);
    for (let k = 0; k < remain; k++) box(-16 + k * 0.5, -13.5, 29 + k * 1.9, -1 + k * 0.5, 13.5, 30.5 + k * 1.9, k % 2 ? bill : bill2, money(-8.5 + k * 0.5));
    xf();
    // ぱらぱら送られる紙幣
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 2) % 6) / 6;
      xf(Ry(0.2 + u * 1.1), [4 + u * 7, 0, 31 - u * 11]);
      box(-2 + u * 7, -12.5, 30.4 - u * 11, 10 + u * 7, 12.5, 31.6 - u * 11, bill2, money(4 + u * 7));
      xf();
    }
    // 下の受け皿と積み上がる札
    box(9, -15, 3, 27, 15, 6, trim);
    box(25.5, -15, 6, 27, 15, 9, trim);
    const n = 2 + Math.floor(cyc / 3);
    for (let k = 0; k < n; k++) box(11, -12.5, 6 + k * 1.25, 25, 12.5, 7.1 + k * 1.25, k % 2 ? bill : bill2, money(18));
    // 表示部と灯
    box(-19, 4, 28, -8, 20, 29, dark);
    box(-2, 9, 28, 9, 19, 35, dark, (lx, ly, lz, nx) => {
      if (nx > 0.5 && lz > 29 && lz < 34.2) {
        const i = Math.floor((18 - ly) / 3), h = (Math.floor(t / 3) + i) % 4 + 1;
        return ((18 - ly) % 3) < 2 && lz - 29 < h * 1.3 ? bar : screen;
      }
      return dark;
    });
    const lamp = t % 12 < 8;
    ball(5, -13, 29.5, 3, lamp ? on : off);
    if (lamp) spark(P(5, -13, 32), 2, ink("#b4ea6c"));
    box(10, 14, 21, 11.5, 18, 24.5, red);
  }

  // 一度描いたコマは覚えておいて使い回す
  const cache = [];
  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    if (cache[f]) { px.set(cache[f]); ctx.putImageData(img, 0, 0); }
    else { render(f); cache[f] = px.slice(); }
    return canvas;
  };
})();
return banknote_counter_iso;
}
]);
