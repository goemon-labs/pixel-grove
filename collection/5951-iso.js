window.pixelBatch("5951-iso",[
function(){
const canal_city_iso = (() => {
  // 水の都の運河　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 55, EDGE = 6;
  const water = ramp("#3d7fd6", 0.5), waterHi = flat("#bdeeff"), waterMid = flat("#6fbdf0"), waterDk = flat("#2b4d9c");
  const quay = ramp("#d8b89c"), stone = ramp("#b4b9cf"), stoneDk = ramp("#8487a4"), trim = ramp("#fff0de");
  const roof = ramp("#d8303a"), roofDk = ramp("#a3162a"), glass = flat("#1d2a5c"), glint = flat("#6fbdf0"), sill = flat("#4a2418");
  const walls = [ramp("#cc8447"), ramp("#ffcb3d"), ramp("#43c2b0"), ramp("#f57aa0")];
  const hull = ramp("#4a4a68"), gold = ramp("#ffcb3d"), red = ramp("#d02432"), silver = ramp("#d4d9e6");
  // [y中心, 半幅, 高さ, 色]
  const houses = [[-11.8, 4, 17, 0], [-4.2, 3.8, 13, 1], [3.8, 4, 20, 2], [11.8, 4, 14, 3]];

  function build(t, S) {
    const ph = t * TAU / N;
    // 水面（屋並みの色が揺れて映る）
    S.box(0, 0, 2.5, 15.6, 15.6, 2.5, water, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return (Math.round(x + y) + Math.floor(z)) % 7 === 0 ? waterMid : water;
      const wob = Math.sin(x * 1.1 - ph * 2) * (0.6 + (x + 9) * 0.05);
      for (const h of houses) {
        if (Math.abs(y + wob - h[0]) < h[1] - 0.6 && x < -9 + h[2] * 0.62) {
          const c = walls[h[3]];
          return (Math.floor(x + t / 4) % 3 === 0) ? water : [c[0], c[0], c[1], c[1], c[2]];
        }
      }
      const r = Math.floor((x + 40 + Math.sin(y * 0.7 + ph) * 2) / 3) * 3;
      if ((Math.floor(y + r * 5 - t * 13 / N + 160) % 13) < 3 && Math.floor(x + 40) % 4 === 1) return waterHi;
      return water;
    });
    // 奥の岸
    S.box(-12.5, 0, 6, 3.5, 16, 1, quay);
    // 色壁の家
    for (const h of houses) {
      const [yc, hy, ht, ci] = h, wall = walls[ci], top = 7 + ht;
      S.box(-13.4, yc, 7 + ht / 2, 3.4, hy, ht / 2, wall, (x, y, z, nx, ny) => {
        if (z > top - 1.6) return trim;
        const u = nx > 0.5 ? y - yc : x + 13.4;
        const v = (top - 3 - z) % 7;
        if (v >= 0 && v < 4.6 && z > 9) {
          const k = nx > 0.5 ? Math.abs(Math.abs(u) - hy * 0.48) : Math.abs(u);
          if (k < 1.2) return v < 1.4 && u < 0 ? glint : glass;
          if (k < 2.1) return trim;
        } else if (v >= 4.6 && v < 5.8 && z > 9) return sill;
        return wall;
      });
      // 切妻屋根
      S.spr(-16.4, -9.2, [[yc - hy - 0.6, top], [yc + hy + 0.6, top], [yc, top + 5.5]], roof, (x, y, z) => ((Math.floor(z * 1.0) % 3 === 0) ? roofDk : roof));
      if (ci === 2 || ci === 0) S.box(-14, yc - 1.5, top + 5, 1.1, 1.1, 2.4, ramp("#eab676"));
    }
    // 石の小橋（x方向へ渡る太鼓橋）
    const topz = x => 13.6 - Math.pow((x - 2) / 11, 2) * 6.2;
    const botz = x => { const u = (x - 2) / 8; return Math.abs(u) < 1 ? 4 + 6.4 * Math.sqrt(1 - u * u) : 4; };
    for (let x = -9; x < 13; x += 2) {
      const a = x, b = x + 2;
      const paint = (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return (Math.floor(lx) % 3 === 0) ? stone : trim;
        if (lz > topz(lx) - 1.4) return trim;
        if (lz < botz(lx) + 1.8 && Math.abs(lx - 2) < 9) return (Math.floor((lx - lz) * 0.8) % 3 === 0) ? stoneDk : trim;
        const row = Math.floor(lz / 2.4);
        return (Math.floor(lz) % 3 === 0 || Math.floor(lx + (row & 1) * 2 + 40) % 5 === 0) ? stoneDk : stone;
      };
      S.fpr(-9, -2, [[a, botz(a)], [b, botz(b)], [b, topz(b)], [a, topz(a)]], stone, paint);
    }
    S.box(13.8, -5.5, 6, 1.8, 4.2, 1.6, stone);
    for (const y of [-8.7, -2.3]) {
      let prev = null;
      for (let x = -8; x <= 12; x += 4) {
        const z = topz(x);
        S.line([x, y, z], [x, y, z + 3], stoneDk[1]);
        if (prev) S.line(prev, [x, y, z + 3], stoneDk[2]);
        prev = [x, y, z + 3];
      }
    }
    // 細い舟：舳先が手前から奥へ横切る
    const by = 34 - t * 68 / N;
    const inside = (x, y) => Math.abs(y) < 15.8;
    const paintHull = (x, y, z, nx, ny, nz) => (!inside(x, y) ? null : nz > 0.5 ? sill : z > 8.1 ? gold : hull);
    S.vpr(4.6, 9, [[8, by - 11], [10.6, by - 4], [10.6, by + 7], [8, by + 12], [5.4, by + 7], [5.4, by - 4]], hull, paintHull);
    S.box(8, by + 2, 9.8, 1.9, 3.4, 1, red, (x, y) => (inside(x, y) ? red : null));
    if (Math.abs(by - 11.5) < 16.5) {
      S.chain([[8, by - 10, 8.5], [8, by - 11.8, 12], [8, by - 11.4, 16]], 1.2, 1, silver);
      for (let k = 0; k < 3; k++) S.box(8, by - 13, 12.6 + k * 1.6, 0.5, 1.4, 0.45, silver);
    }
    for (let k = 0; k < 4; k++) {
      const y = by + 13 + k * 3, x = 8 + (k % 2 ? 2.4 : -2.4) * (1 + k * 0.25);
      if (Math.abs(y) < 15) S.dot(x, y, 5.2, waterHi[2], 2, 1);
    }
    // 鳩
    for (let k = 0; k < 3; k++) {
      const x = Math.round(36 + ((t * 33 / N + k * 13) % 33));
      const y = Math.round(9 + k * 5 + 2 * Math.sin(ph * 2 + k * 2));
      const up = ((t >> 1) + k) & 1;
      const W = WHITE, G = hex("#a9adc4"), K = OUT;
      S.px(x - 2, y - 1, K, 7, 4); S.px(x - 1, y, W, 4, 2); S.px(x + 3, y, hex("#4a4a68")); S.px(x + 4, y, hex("#cf8d1e")); S.px(x - 2, y + 1, G);
      if (up) { S.px(x - 1, y - 3, K, 4, 2); S.px(x - 1, y - 3, G); S.px(x, y - 2, W, 2, 2); }
      else { S.px(x - 1, y + 2, K, 4, 3); S.px(x, y + 2, W, 2, 1); S.px(x - 1, y + 3, G, 2, 1); }
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return canal_city_iso;
},
function(){
const gravity_panel_iso = (() => {
  // 重力反転の床板　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 53, EDGE = 5;
  const body = ramp("#8a4cb8"), plate = ramp("#5e2f86"), rim = ramp("#b87ae0"), dark = ramp("#3a1d55", 0.3);
  const rock = ramp("#8d8fae", 0.6), bolt = ramp("#d4d9e6"), lampOn = flat("#bdeeff"), lampOff = flat("#2b4d9c");
  const arrowC = flat("#e6bcff"), arrowSh = flat("#b87ae0"), glowC = flat("#fff09a"), glowSh = flat("#ffcb3d");
  const lit = flat("#e6bcff"), litW = flat("#ffffff");

  function build(t, S) {
    const f = (t + 22) % 48, ph = f * TAU / N, run = (f % 24) / 24;
    const sweep = -40 + run * 80;
    const H = 17;
    S.box(0, 0, 2, H, H, 2, dark, (x, y, z, nx, ny, nz) => (nz > 0.5 ? plate : dark));
    S.box(0, 0, 6.5, H - 1, H - 1, 2.5, body, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        // 画面の横(a)・縦(b)に沿った座標で矢じりを描く
        const a = x - y, b = x + y, d = a * 0.55 + b * 0.35 - sweep * 0.7;
        const glint = d > -3 && d < 0;
        if (Math.max(Math.abs(x), Math.abs(y)) > H - 3.4) return glint ? litW : rim;
        const cell = Math.floor((a + 24) / 12), ac = (a + 24) - cell * 12 - 6;
        if (cell >= 0 && cell < 4) {
          const dir = cell % 2 ? -1 : 1, on = Math.floor(run * 4) === cell;
          const v = dir * b - Math.abs(ac) * 1.25;
          if (Math.abs(ac) < 5 && v > -6 && v < 8) {
            if (v > 3) return on ? glowC : arrowC;
            if (v < 0 && v > -3.2) return on ? glowSh : arrowSh;
          }
        }
        return glint ? rim : plate;
      }
      if (z > 7.6) return rim;
      const u = ny > 0.5 ? x : y;
      const k = Math.floor((u + 18) / 7.2), v = (u + 18) - k * 7.2;
      if (z > 4.6 && z < 7 && v > 1.6 && v < 5.8) return ((k + (f / 6 | 0)) % 2 === 0) ? lampOn : lampOff;
      return body;
    });
    for (const x of [-15, 15]) for (const y of [-15, 15]) S.ell(x, y, 9.2, 1.6, 1.6, 1, bolt);
    // 浮かぶ小石：天井へ吸い上がって落ちる
    const stones = [[-10, 6, 3.6, 22, 0], [-8, -6, 3, 26, 6], [1, 2, 4.8, 25, 2], [3, -10, 2.8, 25, 9], [11, -2, 3.6, 21, 4], [6, 11, 2.4, 14, 12]];
    for (const [x, y, r, rise, lag] of stones) {
      const u = ((f - lag + N) % N) / N;
      let h;
      if (u < 0.45) h = ease(u / 0.45);
      else if (u < 0.65) h = 1;
      else if (u < 0.85) { const v = (u - 0.65) / 0.2; h = 1 - v * v; }
      else h = Math.sin((u - 0.85) / 0.15 * Math.PI) * 0.12;
      const z = 9 + r * 0.8 + rise * h + (u >= 0.45 && u < 0.65 ? Math.sin(ph * 4 + x) : 0);
      const spin = (f >> 2) & 1;
      S.ell(x, y, z, r, r, r * 0.82, rock);
      S.ell(x + (spin ? r * 0.5 : -r * 0.1), y + (spin ? -r * 0.1 : r * 0.5), z + r * 0.3, r * 0.5, r * 0.5, r * 0.4, rock);
      if (u < 0.45 && h > 0.1) for (let k = 3; k < 9; k += 3) S.line([x, y, Math.max(9.5, z - r - k)], [x, y, Math.max(9.5, z - r - k - 1)], rim[k < 5 ? 2 : 3]);
      if (u > 0.65 && u < 0.85) { S.line([x, y, z + r + 2], [x, y, z + r + 4], lit[2]); S.line([x + 2, y - 1, z + r + 1], [x + 2, y - 1, z + r + 2], rim[2]); }
    }
    for (let k = 0; k < 7; k++) {
      const z = 10 + ((f * 36 / N + k * 11) % 36) * 0.9;
      const a = -24 + k * 8 + Math.sin(ph + k) * 2, b = (k % 2 ? 6 : -8);
      const p = [(b + a) / 2, (b - a) / 2];
      S.line([p[0], p[1], z], [p[0], p[1], z + 1], k % 2 ? rim[3] : body[2], -3);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return gravity_panel_iso;
},
function(){
const ice_swan_iso = (() => {
  // 氷彫刻の白鳥　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 41, OY = 60, EDGE = 4;
  const ice = ramp("#8fd4f6", 0.5), iceHi = ramp("#d6f5ff", 0.4), iceDk = ramp("#4f97e0", 0.5), base = ramp("#6fbdf0", 0.55);
  const feather = ramp("#bdeeff", 0.45), edge = ramp("#3d7fd6", 0.4), eyeC = flat("#1d2a5c"), beak = ramp("#3d7fd6"), white = flat("#ffffff");

  function build(t, S) {
    const sweep = -26 + t * 2.2;
    const shine = base_ => (x, y, z) => {
      const d = x * 0.35 - y * 0.35 + z - sweep;
      if ((d >= 0 && d < 4) || (d >= 7 && d < 8.5)) return base_ === iceDk ? ice : white;
      return base_;
    };
    // 台座の氷（面取り）
    const oct = [[-14, -9], [-9, -14], [9, -14], [14, -9], [14, 9], [9, 14], [-9, 14], [-14, 9]];
    S.vpr(0, 7, oct, base, (x, y, z, nx, ny, nz) => (nz > 0.5 ? iceHi : (Math.abs(x + y - z * 1.6 - 3) < 1 || Math.abs(x - y + z * 1.4 + 6) < 0.8) ? iceHi : base));
    // 翼（根元から後ろ上へ広がる二枚）
    for (const sg of [-1, 1]) {
      const P = (x, y, z) => sg > 0 ? [x, y, z] : [-x * 0.34, y * 1.05 - 1, z + (z - 18) * 0.16];
      const outline = [[4, 6, 18], [8.5, 7, 28], [13, 3, 35], [18, -6, 43], [16, -8, 38], [19, -12, 36], [15, -11, 32], [17, -15, 29], [13, -13, 26], [13, -16, 22], [8, -12, 20], [5, -8, 16]];
      S.poly(outline.map(p => P(p[0] - 1.3, p[1] - 0.3, p[2] - 0.6)), edge);
      S.poly(outline.map(p => P(p[0], p[1], p[2])), sg > 0 ? feather : ice, (x, y, z) => {
        const d = x * 0.35 - y * 0.35 + z - sweep;
        return (d >= 0 && d < 4) ? white : sg > 0 ? feather : ice;
      });
      for (const [x, y, z] of [[17, -7, 41], [17.5, -11.5, 35], [15.5, -13.5, 29], [12, -14.5, 23]]) {
        S.line(P(6, 0, 21), P(x, y + 1, z), iceDk[2], 2);
        S.line(P(6, 1, 22.5), P(x, y + 2, z + 1), white[2], 2);
      }
      S.line(P(4, 6, 18), P(8.5, 7, 28), white[2], 2); S.line(P(8.5, 7, 28), P(18, -6, 43), white[2], 2);
    }
    // 尾
    S.chain([[0, -10, 17], [0, -15, 21], [0, -18, 26]], 4.4, 1.4, ice, shine(ice));
    // 胴
    S.ell(0, 0, 14.5, 7.8, 12, 7.8, ice, shine(ice));
    S.ell(0, 5, 14, 6.4, 7, 6.2, iceHi, shine(iceHi));
    // 首（S字）と頭
    const neck = [[0, 9, 17], [0, 14.5, 22], [0, 14.5, 28], [0, 11, 32.5], [0, 8.5, 37], [0, 10.5, 41.5]];
    S.chain(neck, 3.9, 2.6, ice, shine(ice), 1.1);
    S.ell(0, 12.6, 42.4, 3.8, 4.8, 3.4, iceHi, shine(iceHi));
    S.chain([[0, 16, 41.6], [0, 19.5, 39.4], [0, 21, 37]], 2.1, 0.7, beak, null, 0.8);
    S.dot(3.2, 14, 43.4, eyeC[2], 2, 2, 4);
    S.dot(3.6, 13.6, 44, white[2], 1, 1, 6);
    // しずく：翼の先から台座へ
    const u = t % 24, tip = [19, -12, 36];
    const drop = S.at(tip[0], tip[1], tip[2]);
    const dx = drop[0], dy = drop[1];
    if (u < 8) { S.px(dx, dy + 1, ice[2], 2, 1 + (u >> 2)); S.px(dx, dy + 2 + (u >> 2), iceHi[3], 2, 1); }
    else if (u < 21) {
      const y = dy + 4 + Math.round((u - 8) * (u - 8) * 0.19);
      S.px(dx - 1, y - 1, OUT, 4, 5); S.px(dx, y - 2, OUT, 2, 1);
      S.px(dx, y - 1, iceDk[2]); S.px(dx, y, iceHi[4], 1, 1); S.px(dx + 1, y, ice[2]); S.px(dx, y + 1, ice[2], 2, 2);
    } else {
      const y = dy + 36;
      S.px(dx - 4, y, ice[2], 2, 1); S.px(dx + 4, y, ice[2], 2, 1); S.px(dx - 2, y - 2, iceHi[4]); S.px(dx + 3, y - 2, iceHi[4]); S.px(dx, y - 3, ice[3]);
    }
    const sp = (p, r) => { const q = S.at(p[0], p[1], p[2]); S.spark(q[0], q[1], r, white[2], iceDk[2]); };
    if (t % 16 < 6) sp([18, -6, 43], t % 16 < 3 ? 2 : 3);
    if ((t + 8) % 16 < 6) sp([-18, -6, 41], 2);
    if ((t + 4) % 24 < 8) sp([14, 9, 7], 2);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return ice_swan_iso;
},
function(){
const teponaztli_iso = (() => {
  // アステカの木鼓テポナストリ　12fps・24コマ（アイソメトリック立体）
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

  const N = 24, OX = 39, OY = 56, EDGE = 4;
  const wood = ramp("#a05a2c"), woodHi = ramp("#cc8447"), woodDk = ramp("#73381f"), carve = flat("#3a1c12"), end = ramp("#eab676");
  const red = ramp("#d02432"), gold = flat("#ffcb3d"), tongueC = ramp("#cc8447"), flash = flat("#fff09a");
  const rubber = ramp("#4a4a68", 0.6), stick = ramp("#eab676"), white = flat("#ffffff"), eye = flat("#251728"), teal = flat("#43c2b0");
  const face = ["111111111", "100000001", "101111101", "101000101", "101011101", "101010001", "111011111"];

  function build(t, S) {
    const hit = t % 12 < 3, left = (t / 12 | 0) === 0;
    // 支え台
    for (const x of [-12.5, 12.5]) {
      S.spr(x - 3.5, x + 3.5, [[-12, 0], [12, 0], [8, 9], [-8, 9]], woodDk, (lx, ly, lz) => (lz < 2 ? carve : (Math.floor(ly + lz) % 4 === 0) ? wood : woodDk));
    }
    // 丸太の胴
    const R = 10, zc = 16;
    const ring = [];
    for (let k = 0; k < 12; k++) { const a = (k + 0.5) * TAU / 12; ring.push([Math.cos(a) * R, zc + Math.sin(a) * R * 0.95]); }
    S.spr(-19, 19, ring, wood, (x, y, z, nx, ny, nz) => {
      if (nx > 0.5) { // 木口
        const d = Math.hypot(y, z - zc);
        return d > 8.4 ? woodDk : (Math.floor(d) % 3 === 0 ? woodHi : end);
      }
      if (z > zc + 7.6) { // 上面の切れ込み（舌が二枚）
        const inX = Math.abs(x) < 12, inY = Math.abs(y) < 4.6;
        if (inX && inY) {
          if (Math.abs(y) > 3.3 || Math.abs(x) < 1.2 || (Math.abs(y) < 0.7)) return carve;
          if (hit && (x < 0) === left) return flash;
          return tongueC;
        }
        return woodHi;
      }
      if (Math.abs(x) > 14) return Math.abs(x) > 17.6 || Math.abs(x) < 14.8 ? woodDk : (Math.floor(z + Math.abs(x)) % 5 === 0 ? gold : red);
      if (ny > 0.3) {
        const u = Math.floor(x + 12.5), v = Math.floor(zc + 5.5 - z);
        if (v >= 0 && v < 7 && u >= 0 && u < 25 && (u < 8 || u > 16)) {
          const m = u < 8 ? u : u - 16;
          return face[v][m] === "1" ? carve : woodHi;
        }
        if (Math.abs(z - (zc + 6.6)) < 0.7 || Math.abs(z - (zc - 3)) < 0.6) return carve;
      }
      return z < zc - 4 ? woodDk : wood;
    });
    // 正面の顔の彫刻
    S.ell(0, 9.2, 15, 5.4, 2.4, 4.8, tongueC);
    for (const x of [-2.2, 2.2]) { S.dot(x, 11.8, 17, eye[2], 2, 2, 3); S.dot(x - 0.4, 11.8, 17.4, white[2], 1, 1, 5); }
    S.line([-3, 11.6, 13], [3, 11.6, 13], carve[2], 4);
    for (const x of [-2, 0, 2]) S.dot(x, 11.6, 12.4, end[3], 1, 1, 6);
    S.dot(0, 10.6, 20.6, teal[2], 2, 2, 5);
    // ゴム巻きの撥が交互に打つ
    function mallet(side, phase) {
      const u = phase % 24;
      let lift;
      if (u < 3) lift = 0;
      else if (u < 14) lift = (u - 3) / 11;
      else if (u < 21) lift = 1;
      else lift = 1 - (u - 20) / 4;
      const tip = [side * (6.5 + lift * 1.5), -0.5, 29 + lift * 9];
      const hand = [side * (17 + lift), -7, 33 + lift * 6];
      S.chain([hand, tip], 1.3, 1.3, stick, null, 0.9);
      S.ell(tip[0], tip[1], tip[2], 3.6, 3.6, 3.4, rubber, (x, y, z) => (Math.abs((x - tip[0]) - (z - tip[2]) * 0.8) < 0.7 ? woodDk : rubber));
      if (u < 4) {
        const c = S.at(side * 6.5, 0, 27);
        S.spark(c[0] + side * 7, c[1] - u, u < 2 ? 2 : 1, white[2], gold[2]);
        for (let k = 0; k < 3; k++) { S.px(c[0] + side * (6 + u + k), c[1] - 5 - u - k, gold[2]); S.px(c[0] - side * (5 + u), c[1] - 4 - u - k * 2, gold[2]); }
      }
    }
    mallet(-1, t);
    mallet(1, t + 12);
    // 音符
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 12) % 24;
      if (u >= 18) continue;
      const p = S.at(k ? 3 : -3, -3, 27 + u * 0.55);
      const x = p[0] + Math.round(Math.sin(u * 0.5)), y = p[1], c = k ? teal[2] : red[3];
      S.px(x - 1, y - 1, OUT, 5, 4); S.px(x + 1, y - 6, OUT, 4, 6);
      S.px(x, y, c, 3, 2); S.px(x + 2, y - 5, c, 1, 5); S.px(x + 3, y - 4, c); S.px(x + 4, y - 3, c);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 24) + 24) % 24);
    return canvas;
  };
})();
return teponaztli_iso;
},
function(){
const pool_cleaner_robot_iso = (() => {
  // プール掃除ロボット　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 54, EDGE = 5;
  const tile = ramp("#6fbdf0", 0.45), grout = ramp("#3d7fd6", 0.4), tileHi = flat("#bdeeff");
  const shell = ramp("#3d7fd6"), skirt = ramp("#2b4d9c"), trim = ramp("#d4d9e6"), visor = ramp("#2a2c4a", 0.4), cyan = flat("#a2ecd8");
  const brushC = ramp("#ffcb3d"), bristle = ramp("#cf8d1e"), hub = ramp("#d4d9e6"), wheel = ramp("#4a4a68", 0.6);
  const leafA = ramp("#4aab45"), leafB = ramp("#a05a2c"), vein = flat("#cdf589"), bub = ramp("#bdeeff", 0.35), white = flat("#ffffff"), lampA = flat("#fff09a"), lampB = flat("#cf8d1e");

  function build(t, S) {
    const ph = t * TAU / N, scroll = t * 18 / N;
    // 水底のタイル
    S.box(0, 0, 1.8, 17, 17, 1.8, tile, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return grout;
      if ((Math.floor(y + scroll + 36) % 9 === 0) || Math.floor(x + 27) % 9 === 0) return grout;
      return (Math.sin(x * 0.45 + y * 0.3 + ph * 2) + Math.sin(y * 0.5 - ph * 2) > 1.55) ? tileHi : tile;
    });
    const bob = Math.sin(ph * 4) * 0.6;
    // 車輪
    for (const x of [-10.5, 10.5]) for (const y of [-7, 5]) {
      const a = -t * Math.PI / 6;
      S.spr(x - 2, x + 2, [[y - 4, 6], [y - 2.8, 3.8], [y + 2.8, 3.8], [y + 4, 6.6], [y + 2.8, 10], [y - 2.8, 10]], wheel, (lx, ly, lz, nx) =>
        (nx > 0.5 && Math.abs((ly - y) * Math.sin(a) - (lz - 7) * Math.cos(a)) < 0.7 ? trim : wheel));
    }
    // 本体
    S.vpr(5 + bob, 13 + bob, [[-9, -12], [9, -12], [11, -9], [11, 8], [8, 11], [-8, 11], [-11, 8], [-11, -9]], skirt, (x, y, z, nx, ny, nz) =>
      (z > 11.2 + bob ? trim : (ny > 0.7 && z < 9.6 + bob && Math.abs(x) < 7) ? wheel : skirt));
    S.ell(0, -1.5, 13 + bob, 10, 11.5, 9.5, shell, (x, y, z) => {
      if (z < 13 + bob) return null;
      if (x > 2 && x < 8 && y < -3 && z > 15 + bob && Math.floor((x - y) * 0.6) % 3 === 0) return skirt;
      return shell;
    });
    // 前面のまど（目）
    S.ell(0, 7.2, 16 + bob, 6.6, 3.8, 4.4, visor);
    const blink = t % 24 > 21;
    for (const x of [-2.8, 2.8]) {
      S.dot(x - 0.8, 11, 17.2 + bob - (blink ? 2 : 0), cyan[2], 2, blink ? 1 : 4, 4);
      if (!blink) S.dot(x - 0.8, 11, 17.2 + bob, white[2], 1, 1, 5);
    }
    S.dot(6, 2, 22 + bob, ((t >> 2) & 1 ? lampA : lampB)[2], 2, 2, 4);
    // 取っ手
    S.chain([[0, -9, 19 + bob], [0, -8, 27 + bob], [0, -2, 29 + bob], [0, 3, 26 + bob], [0, 3.5, 21 + bob]], 1.5, 1.5, trim, null, 1);
    // 回転ブラシ二本
    for (const x of [-9.5, 9.5]) {
      const spin = -t * Math.PI / 12 * (x < 0 ? -1 : 1);
      S.cyl(x, 12, 4, 7.4, 6, 6, brushC, (lx, ly, lz, nx, ny, nz) => {
        const a = Math.atan2(ly - 12, lx - x) + spin, k = ((a / (TAU / 8)) % 1 + 1) % 1;
        return k < 0.34 ? bristle : brushC;
      });
      for (let k = 0; k < 8; k++) {
        const a = k * TAU / 8 - spin;
        S.line([x + Math.cos(a) * 5, 12 + Math.sin(a) * 5, 5], [x + Math.cos(a) * 7.6, 12 + Math.sin(a) * 7.6, 4.4], brushC[3], 0);
      }
      S.cyl(x, 12, 7.4, 9.4, 2.3, 2, hub);
    }
    // 吸い込まれる落ち葉
    for (let k = 0; k < 2; k++) {
      const u = ((t + k * 24) % 48) / 48;
      if (u >= 0.9) continue;
      const v = u / 0.9;
      const x = (k ? 5 : -4) * (1 - v * v), y = 19 - v * 8, z = 4.6 + (u > 0.45 ? Math.sin((u - 0.45) * 2.4) * 3 : 0) + Math.abs(Math.sin(u * 20)) * 0.5;
      const s = u > 0.65 ? 0.65 : 1, a = 0.5 + (u > 0.45 ? u * 14 : 0) + k * 2;
      const c = Math.cos(a) * s, n = Math.sin(a) * s;
      S.poly([[x - 4.4 * c, y - 4.4 * n, z], [x - 2.6 * n, y + 2.6 * c, z + 0.4], [x + 4.4 * c, y + 4.4 * n, z], [x + 2.6 * n, y - 2.6 * c, z]], k ? leafB : leafA, null, 1);
      S.line([x - 3.5 * c, y - 3.5 * n, z], [x + 3.5 * c, y + 3.5 * n, z], k ? brushC[2] : vein[2], 3);
    }
    // 後ろから上がる泡の列
    for (let k = 0; k < 6; k++) {
      const u = ((t + k * 8) % 48) / 48;
      const x = 1 + Math.sin(u * 12 + k) * 2, y = -13 - u * 4, z = 13 + u * 27, r = 1.3 + u * 1.7;
      S.ell(x, y, z, r, r, r, bub);
      S.dot(x - 0.4, y + 0.6, z + r * 0.5, white[2], 1, 1, 6);
    }
    // 水のゆらめき
    for (const [sx, sy, k] of [[8, 16, 0], [17, 8, 2], [8, 34, 4]]) {
      const o = Math.round(Math.sin(ph * 2 + k) * 2);
      for (let i = 0; i < 6; i++) S.px(sx + i + o, sy + (i > 1 && i < 4 ? -1 : 0), i > 1 && i < 4 ? tileHi[2] : tile[2]);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return pool_cleaner_robot_iso;
},
function(){
const screentone_sheet_iso = (() => {
  // 網点のスクリーントーン　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 47, EDGE = 3;
  const sheet = ramp("#dfeaf6", 0.45), sheetB = ramp("#c4cfe0", 0.45), board = ramp("#77789a"), paper = ramp("#ecd2b8", 0.45);
  const dotC = flat("#4a4a68"), glare = flat("#ffffff"), blue = ramp("#bdeeff", 0.4), navy = flat("#1d2a5c"), cut = flat("#251728");
  const handle = ramp("#4a4a68", 0.5), grip = ramp("#2c2438", 0.3), cap = ramp("#d02432"), steel = ramp("#eefaff", 0.6), white = flat("#ffffff"), gold = flat("#ffcb3d");

  function tone(x, y, v) {
    const cx = ((x % 5) + 5) % 5, cy = ((y % 5) + 5) % 5;
    const s = v < 0.34 ? 2 : v < 0.67 ? 2.6 : 3.4;
    return cx < s && cy < s;
  }
  function build(t, S) {
    const ph = t * TAU / N;
    // 重ねた台紙（厚み）
    S.box(1, 1, 1.5, 16.8, 16.8, 1.5, board);
    S.box(0, 0, 4, 16.4, 16.4, 1, paper);
    // 透明な貼り紙（切り抜いた穴つき）
    const sweep = (t * 2.2) % 108 - 54;
    S.box(-0.4, -0.4, 6.5, 16, 16, 1.5, sheetB, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return Math.floor(z * 2) % 2 ? sheet : sheetB;
      const hole = x > -8 && x < 8 && y > -9 && y < 7;
      if (hole) return (x < -6.4 || y < -7.4) ? board : paper;
      if (x > -9.6 && x < 9.6 && y > -10.6 && y < 8.6 && (Math.floor(x + y + 60) % 4 < 2)) return cut;
      const d = x + y - sweep;
      if (tone(x + 40, y + 40, (x + y + 36) / 72 + 0.14 * Math.sin(ph + x * 0.1))) return dotC;
      return d > 0 && d < 5 ? glare : sheet;
    });
    // 持ち上げた切り抜き
    const lift = 10 + 5 * Math.sin(ph), tilt = 0.16 + 0.06 * Math.sin(ph);
    S.xf(mul(Ry(-tilt), Rx(0.1)), [0, -1, 8], [4, -4, lift - 1]);
    S.box(0, -1, 8, 8, 8, 0.9, blue, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return navy;
      if (x < -6.6 || y < -7.6) return white;
      if (x - y > 13) return white;
      const v = 0.5 + 0.45 * Math.sin((x + y) * 0.22 - ph * 2);
      return tone(x + 40 + (t >> 3), y + 40, v) ? navy : blue;
    });
    S.xf(null);
    // デザインナイフ
    const z = 11.8;
    S.xf(Rz(0), [0, 0, 0], [-2.5, -2.5, 0]);
    S.chain([[8, 17, z], [12, 14, z]], 1.6, 1.6, grip, null, 0.7);
    S.chain([[12, 14, z], [19, 7, z]], 2, 2, handle, (x, y) => (Math.floor(x - y) % 4 === 0 ? grip : handle), 0.7);
    S.chain([[19.4, 6.6, z], [21, 5, z]], 2.2, 1.8, cap, null, 0.7);
    S.line([9, 15.5, z + 1.8], [18, 6.8, z + 2.2], white[2], 3);
    S.poly([[9, 16, z], [8, 18.4, z], [-1, 20.5, 10.8], [5, 16, z]], steel, null, 2);
    S.line([8.5, 16, z + 0.3], [0, 20.3, 11.2], white[2], 3);
    S.xf(null);
    if (t % 24 < 6) { const p = S.at(-3.5, 17.5, 11); S.spark(p[0], p[1], t % 24 < 3 ? 2 : 3, white[2], gold[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return screentone_sheet_iso;
},
function(){
const baggage_carousel_iso = (() => {
  // 手荷物の回転受取台　12fps・96コマ（アイソメトリック立体）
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

  const N = 96, OX = 40, OY = 53, EDGE = 4;
  const side = ramp("#a9adc4"), foot = ramp("#77789a"), belt = ramp("#4a4a68", 0.5), slat = ramp("#2c2438", 0.3), rail = ramp("#d4d9e6");
  const house = ramp("#8487a4"), roofC = ramp("#d4d9e6"), sign = flat("#1d2a5c"), dotA = flat("#fff09a"), dotB = flat("#3d7fd6");
  const curtain = ramp("#4a4a68", 0.5), curtainB = ramp("#2c2438", 0.3), hole = flat("#1a0f1c"), strap = flat("#d4d9e6");
  const bags = [["#d02432", 9.5], ["#3d7fd6", 7.5], ["#ffcb3d", 9], ["#4aab45", 7], ["#8a4cb8", 8.5]].map(b => [ramp(b[0]), b[1], ramp(b[0], 0.56).slice().map((c, i, a) => a[Math.max(0, i - 2)])]);

  function oval(rx, ry) {
    const p = [];
    for (let k = 0; k < 16; k++) { const a = (k + 0.5) * TAU / 16; p.push([Math.cos(a) * rx, Math.sin(a) * ry]); }
    return p;
  }
  function build(t, S) {
    const th = -t * TAU / N, RX = 26, RY = 19;
    S.vpr(0, 2.5, oval(RX - 1, RY - 1), foot);
    S.vpr(2.5, 8, oval(RX, RY), side, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) {
        const r = Math.hypot(x / RX, y / RY);
        if (r > 0.91) return rail;
        const a = Math.atan2(y / RY, x / RX) - th * 1.2;
        const k = ((a / (TAU / 30)) % 1 + 1) % 1;
        return k < 0.2 ? slat : belt;
      }
      if (z > 6.8) return rail;
      return (Math.floor((Math.atan2(y, x) + 4) * 8) % 4 === 0) ? foot : side;
    });
    // 中央の島
    S.vpr(8, 10.5, oval(12.5, 8), side, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.hypot(x / 12.5, y / 8) > 0.75 ? rail : (Math.floor(x + 30) % 5 === 0 ? side : roofC)) : side));
    // 出口の小屋（手前側に垂れ幕）
    const near = [];
    const list = bags.map((b, k) => {
      const a = th + k * TAU / 5;
      return { b, a, x: Math.cos(a) * 19, y: Math.sin(a) * 13.6 };
    });
    for (const p of list) if (p.x < -10 && p.y > -2 && p.y < 11) near.push(p);
    S.box(-18.5, -3.5, 17, 9, 7, 9, house, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return roofC;
      if (ny > 0.5) {
        if (z > 21 || Math.abs(x + 18.5) > 7.2) return house;
        return hole;
      }
      if (z > 18 && z < 23 && y > -8.5 && y < 1.5) {
        const k = Math.floor(y + 9);
        return (k % 3 === 0 && z > 19.6 && z < 21.4) ? (((t >> 2) + k / 3) % 4 === 0 ? dotA : dotB) : sign;
      }
      return house;
    });
    S.box(-18.5, -3.5, 26.6, 9.6, 7.6, 0.8, roofC);
    for (let k = 0; k < 6; k++) {
      const x = -24.6 + k * 2.45;
      const pushed = near.some(p => Math.abs(p.x - x) < 5);
      const sw = Math.sin(th * 8 + k) * 0.4 + (pushed ? 2.6 : 0);
      S.poly([[x, 3.7, 21.5], [x + 2.35, 3.7, 21.5], [x + 2.35, 3.7 + sw, 9 + (pushed ? 1.6 : 0)], [x, 3.7 + sw, 9 + (pushed ? 1.6 : 0)]], k % 2 ? curtain : curtainB, null, 0.3);
    }
    S.box(-18.5, 3.8, 22, 7.6, 0.7, 1, curtainB);
    // 旅行鞄
    for (let k = 0; k < list.length; k++) {
      const p = list[k], [c, h, dk] = p.b;
      const head = Math.atan2(Math.cos(p.a) * 13.6, -Math.sin(p.a) * 19);
      S.xf(Rz(head), [0, 0, 0], [p.x, p.y, 8]);
      S.box(0, 0, h / 2, k % 2 ? 4.6 : 5.4, 2.8, h / 2, c, (x, y, z) => {
        if (Math.abs(Math.abs(x) - 2.4) < 0.8) return dk;
        if (k === 2 && Math.abs(x) < 1.6 && Math.abs(z - h / 2) < 1.8) return strap;
        return c;
      });
      S.line([-1.8, 0, h], [-1.8, 0, h + 2.2], strap[2]); S.line([1.8, 0, h], [1.8, 0, h + 2.2], strap[2]); S.line([-1.8, 0, h + 2.2], [1.8, 0, h + 2.2], strap[2]);
      S.xf(null);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 96) + 96) % 96);
    return canvas;
  };
})();
return baggage_carousel_iso;
},
function(){
const tarasque_iso = (() => {
  // 甲羅の怪竜タラスク　12fps・24コマ（アイソメトリック立体）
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

  const N = 24, OX = 40, OY = 57, EDGE = 4;
  const scale = ramp("#4aab45"), scaleDk = ramp("#2a7a3c"), seam = ramp("#17492f", 0.4), rim = ramp("#ecd2b8"), horn = ramp("#fff0de", 0.5);
  const skin = ramp("#2a7a3c"), far = ramp("#1f5c36"), claw = ramp("#fff0de"), mane = ramp("#a05a2c"), maneHi = ramp("#cc8447");
  const fur = ramp("#ffcb3d"), muzzle = ramp("#fff0de", 0.45), white = flat("#ffffff"), ink = flat("#251728"), red = flat("#a3162a"), nose = ramp("#73381f");
  const smoke = ramp("#d4d9e6", 0.45);

  function build(t, S) {
    const ph = t * TAU / N, bob = Math.sin(ph * 2) * 0.7;
    // 六本の脚
    const leg = (x, y, p, mat) => {
      const st = Math.sin(p) * 2.6, up = Math.max(0, Math.cos(p) * 3);
      S.chain([[x * 0.8, y, 13 + bob], [x, y + st, 3.4 + up]], 3.6, 2.9, mat);
      S.ell(x + (x > 0 ? 0.6 : -0.6), y + st + 1.2, 2.2 + up, 3.4, 4, 2.2, mat);
      for (let k = -1; k <= 1; k++) S.ell(x + k * 2 + (x > 0 ? 0.6 : -0.6), y + st + 5, 1.4 + up, 0.9, 1.1, 0.9, claw);
    };
    leg(-11, 6, ph + Math.PI, far); leg(-12, -4, ph + Math.PI / 3, far); leg(-11, -13, ph + Math.PI * 5 / 3, far);
    leg(12, 6, ph, skin); leg(13, -4, ph + Math.PI * 4 / 3, skin); leg(12, -13, ph + Math.PI * 2 / 3, skin);
    // 尾
    const tw = Math.sin(ph) * 3;
    S.chain([[0, -16, 13 + bob], [0, -22, 14], [tw, -23, 20 + tw * 0.4]], 4, 1.6, skin);
    S.cyl(tw, -23, 20.5 + tw * 0.4, 27 + tw * 0.4, 2.4, 0, horn);
    // 甲羅（腹の縁と亀甲模様）
    S.ell(0, -4, 12 + bob, 13.6, 16.2, 3.4, rim, (x, y, z) => (Math.floor(x * 0.7 + y * 0.7 + 40) % 5 === 0 ? horn : rim));
    S.ell(0, -4, 13.5 + bob, 13, 15.5, 13.5, scale, (x, y, z) => {
      if (z < 13.4 + bob) return null;
      const h = z - bob, row = Math.floor(h / 5.4), a = Math.atan2(y + 4, x) * 4.6 + (row & 1) * 0.5;
      const fa = ((a % 1) + 1) % 1, fh = h / 5.4 - row;
      if (fa < 0.13 || fh < 0.16) return seam;
      return (fa < 0.34 || fh > 0.82) ? scale : scaleDk;
    });
    // 棘
    for (const [x, y, z, h] of [[0, 3, 24, 9], [0, -5, 26, 10], [0, -13, 23, 9], [8, 0, 22, 7], [8, -9, 21, 7], [-8, 0, 22, 7], [-8, -9, 21, 7], [11.5, -4, 17, 5]]) {
      S.cyl(x, y, z + bob, z + h + bob, 2.8, 0, horn);
    }
    // 獅子のたてがみと顔
    const hb = Math.sin(ph * 2 + 1) * 0.8, hy = 13.5, hz = 19 + hb;
    for (let k = 0; k < 12; k++) {
      const a = k * TAU / 12 + 0.2;
      S.ell(Math.cos(a) * 8.6, hy - 1, hz + Math.sin(a) * 8.6, 3.8, 3, 3.8, k % 2 ? mane : maneHi);
    }
    S.ell(0, hy - 1, hz, 9.4, 4.6, 9.4, mane);
    for (const x of [-6.2, 6.2]) { S.ell(x, hy + 1, hz + 7.4, 2.8, 2, 2.8, fur); S.dot(x, hy + 3.4, hz + 7.4, red[2], 2, 2, 2); }
    S.ell(0, hy + 2, hz, 7.4, 5.4, 7.4, fur);
    S.ell(0, hy + 6.6, hz - 3, 4.8, 3.4, 3.4, muzzle);
    S.ell(0, hy + 9.8, hz - 1.6, 2, 1.2, 1.4, nose);
    for (const x of [-3.6, 3.6]) {
      S.ell(x, hy + 6.6, hz + 2, 2, 1.4, 2, white);
      S.dot(x - 0.2, hy + 8.4, hz + 2.6, ink[2], 2, 2, 4);
      S.dot(x - 0.4, hy + 8.4, hz + 3, white[2], 1, 1, 6);
      S.line([x * 0.3, hy + 8.6, hz + 3.8], [x * 1.7, hy + 6.4, hz + 6], ink[2], 4);
    }
    S.ell(0, hy + 7.4, hz - 6, 3.4, 2.6, 1.8, red);
    for (const x of [-2.2, 2.2]) S.dot(x, hy + 10, hz - 5, white[2], 1, 2, 4);
    // 鼻の煙
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 8) % 24) / 24;
      const r = 1.3 + u * 2.3;
      S.ell(1 - u * 4, hy + 11 + u * 2, hz - 1 + u * 24, r, r, r, smoke);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 24) + 24) % 24);
    return canvas;
  };
})();
return tarasque_iso;
},
function(){
const film_director_iso = (() => {
  // メガホンの映画監督　12fps・36コマ（アイソメトリック立体）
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

  const N = 36, OX = 45, OY = 61, EDGE = 4;
  const skin = ramp("#f5bd8e", 0.45), hair = ramp("#73381f"), coat = ramp("#4aab45"), pants = ramp("#4a4a68"), shoe = ramp("#73381f");
  const beret = ramp("#d02432"), scarf = ramp("#ffcb3d"), horn = ramp("#ec4a3c"), inner = ramp("#6e0f1e", 0.4), white = flat("#ffffff"), ink = flat("#251728");
  const board = ramp("#4a4a68", 0.5), stripeB = ramp("#2c2438", 0.3), gold = flat("#ffcb3d"), pink = flat("#f57aa0"), metal = ramp("#a9adc4");

  function build(t, S) {
    const ph = t * TAU / N, f = t % 36;
    const shout = f < 20;
    const lean = shout ? Math.min(1, f / 4) * 3 : Math.max(0, 1 - (f - 20) / 4) * 3;
    // 脚
    for (const [x, y] of [[-4.5, -2], [4.5, 1]]) {
      S.chain([[x, -1, 16], [x, y, 4]], 3.4, 3, pants);
      S.ell(x, y + 2, 2.4, 3.4, 5, 2.4, shoe);
    }
    // 胴
    const by = lean * 0.6;
    S.chain([[0, by * 0.3, 17], [0, by, 25 - lean * 0.4]], 7.6, 6.6, coat);
    S.cyl(0, by * 0.3, 14, 16.4, 7.4, 7.4, shoe, (x, y) => (Math.abs(x - 1) < 1.6 && y > 4 ? scarf : shoe));
    for (const z of [19, 22]) S.dot(1, by + 7.6, z, gold[2]);
    // 頭
    const hy = 1 + lean * 1.5, hz = 36 - lean * 0.8;
    S.ell(0, hy - 2.2, hz + 0.4, 10.2, 8.8, 9.6, hair, (x, y, z) => (y > hy + 1 && z < hz + 5 ? null : hair));
    S.ell(0, hy, hz, 9.2, 9, 9, skin, (x, y, z) => (z > hz + 5.6 || (y < hy - 1 && z > hz - 3) ? hair : skin));
    S.ell(9.2, hy - 1, hz - 1, 1.6, 2.4, 2.8, skin);
    for (const x of [-3, 3.6]) {
      S.dot(x, hy + 9, hz + 1.6, ink[2], 2, shout ? 3 : 2, 4);
      S.dot(x, hy + 9, hz + 1.8, white[2], 1, 1, 5);
      S.line([x - 1.4, hy + 8.6, hz + (x < 0 ? 4.6 : 3.6)], [x + 1.8, hy + 8.6, hz + (x < 0 ? 3.6 : 4.6)], hair[0], 4);
    }
    S.dot(6.4, hy + 6.6, hz - 2.4, pink[2], 2, 1, 4);
    // ベレー帽
    S.ell(0.6, hy - 2, hz + 8.6, 11.4, 11.4, 4, beret);
    S.chain([[1, hy - 2, hz + 12], [2, hy - 2.4, hz + 15]], 1.3, 1, beret);
    // 首巻き
    S.cyl(0, by + 0.6, 26.4, 29.4, 6.6, 6, scarf);
    S.chain([[5, by + 3, 27], [9.5, by + 3, 24 + Math.sin(ph * 3)], [11, by + 3, 20 + Math.sin(ph * 3) * 1.5]], 2.4, 1.3, scarf);
    // メガホン
    const mz = hz - 4.4, my = hy + 9.5;
    S.xf(Rx(-Math.PI / 2), [0, 0, 0], [-1, my, mz]);
    S.cyl(0, 0, 0, 14, 1.8, 7.4, horn, (x, y, z, nx, ny, nz) => {
      if (z > 13.2) { const r = Math.hypot(x, y); return r > 5.8 ? white : r > 2 ? inner : ink; }
      return (z > 8 && z < 10.6) || z > 12.8 ? white : horn;
    });
    S.cyl(0, 0, -2, 0.4, 1.8, 1.8, metal);
    S.xf(null);
    // 腕と手
    S.chain([[-7.5, by + 1, 24], [-7, by + 9, 22], [-2.5, my + 2, mz - 4]], 2.6, 2.2, coat);
    S.ell(-2, my + 3, mz - 3.6, 2.6, 2.6, 2.6, skin);
    if (shout && f % 6 < 4) {
      const d = f % 6 < 2 ? 0 : 1.5;
      for (const [a, c] of [[[-8, 8], [-11 - d, 12 + d]], [[7, 6], [10 + d, 9 + d]], [[0, 10], [0, 14 + d]]]) S.line([a[0], my + 15, mz + a[1]], [c[0], my + 16, mz + c[1]], gold[2], 4);
    }
    // 拍子板
    const tt = f;
    const open = tt < 16 ? 0 : tt < 24 ? (tt - 16) / 8 : tt < 30 ? 1 : tt < 33 ? 1 - (tt - 29) / 3 : 0;
    const bx = 12, cy = 6;
    S.box(bx + 7, cy, 6.5, 7, 1.6, 5.5, board, (x, y, z, nx, ny) => {
      if (ny > 0.5) {
        if (Math.abs(z - 8.5) < 0.5 || Math.abs(z - 4.5) < 0.5 || (Math.abs(x - bx - 6) < 0.6 && z < 8.5)) return metal;
      }
      return board;
    });
    const stripes = (x, y, z) => (((Math.floor((x - z) / 2.6) % 2) + 2) % 2 ? white : stripeB);
    S.box(bx + 7, cy, 13.4, 7, 1.6, 1.3, stripeB, stripes);
    S.xf(Ry(-open * 0.6), [bx, cy, 15], [0, 0, 0]);
    S.box(bx + 7, cy, 16.2, 7, 1.6, 1.3, stripeB, stripes);
    S.xf(null);
    S.ell(bx, cy + 1.4, 15, 1.4, 1.4, 1.4, metal);
    S.ell(bx + 10, cy + 2.4, 3.6, 2.6, 2.2, 2.6, skin);
    S.chain([[6.5, by + 1, 24], [12, 6, 16], [bx + 10, cy + 2, 5]], 2.6, 2, coat);
    if (tt >= 33 || tt < 2) { const p = S.at(bx + 14, cy, 15); S.spark(p[0], p[1], 3, white[2], gold[2]); S.px(p[0] + 2, p[1] - 5, gold[2]); S.px(p[0] + 5, p[1] - 3, gold[2]); }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 36) + 36) % 36);
    return canvas;
  };
})();
return film_director_iso;
},
function(){
const side_eye_iso = (() => {
  // じとっと横目　12fps・48コマ（アイソメトリック立体）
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

  const N = 48, OX = 40, OY = 56, EDGE = 4;
  const skin = ramp("#f5bd8e", 0.45), lidC = ramp("#d99066", 0.45), sclera = ramp("#eefaff", 0.28), lash = ramp("#2c1c30", 0.3), brow = ramp("#73381f");
  const irisR = flat("#1d2a5c"), iris = flat("#3d7fd6"), irisHi = flat("#6fbdf0"), pupil = flat("#251728"), white = flat("#ffffff"), shadow = flat("#f0d6d0");
  const bar = [ramp("#3a1d55", 0.3), ramp("#5e2f86"), ramp("#8a4cb8")];

  function build(t, S) {
    const f = t;
    let k;
    if (f < 8) k = -1;
    else if (f < 24) k = -1 + 2 * ease((f - 8) / 16);
    else if (f < 36) k = 1;
    else k = 1 - 2 * ease((f - 36) / 12);
    const blink = f >= 29 && f < 32;
    // 下りる縦線の影（後ろ側）
    const lens = [11, 15, 9, 17, 12, 16, 10];
    lens.forEach((len, i) => {
      const x = -21 + i * 7;
      const u = ((f + i * 5) % 24) / 24;
      const h = Math.max(3, len * Math.min(1, u * 1.8));
      const top = 34 - Math.max(0, u - 0.7) * 16;
      S.box(x, -9, top - h / 2, 1.3, 1.3, h / 2, bar[0], (lx, ly, lz) => (lz > top - h * 0.45 ? bar[0] : lz > top - h * 0.75 ? bar[1] : bar[2]));
    });
    // 二つの大きな目
    const R = 11.5;
    const lidH = blink ? -8 : 2.6;
    const lift = (x, y, z, cx, cz) => z - cz - 0.42 * (y + (x - cx) * 0.5);
    for (const cx of [-13, 13]) {
      const cz = 11;
      // まぶたの周りの肌
      S.ell(cx, -3.4, cz - 0.4, 13, 7, 12.6, skin);
      let gx = 0.42 + k * 0.62, gy = 1, gz = 0.12;
      const gl = Math.hypot(gx, gy, gz); gx /= gl; gy /= gl; gz /= gl;
      S.ell(cx, 0, cz, R, R, R, sclera, (x, y, z) => {
        const vx = (x - cx) / R, vy = y / R, vz = (z - cz) / R;
        const d = vx * gx + vy * gy + vz * gz;
        if (d > 0.975) return pupil;
        if (d > 0.92) return vz < -0.2 ? irisHi : iris;
        if (d > 0.88) return irisR;
        return lift(x, y, z, cx, cz) > lidH - 1.6 ? shadow : sclera;
      });
      if (!blink) {
        const hx = cx + (gx - 0.16) * R, hy = gy * R + 0.6, hz = cz + (gz + 0.16) * R;
        S.dot(hx, hy, hz, white[2], 2, 2, 5);
      }
      // 半分閉じたまぶた
      S.ell(cx, 0, cz, R + 0.9, R + 0.9, R + 0.9, skin, (x, y, z) => {
        const d = lift(x, y, z, cx, cz) - lidH;
        if (d < 0) return null;
        if (d < 1.8) return lash;
        return d < 3 ? lidC : skin;
      });
      const sg = cx < 0 ? -1 : 1;
      // まつ毛
      for (let j = 0; j < 3; j++) {
        const a = sg < 0 ? Math.PI * (0.83 + j * 0.05) : Math.PI * (0.17 - j * 0.05) * 1;
        const px_ = cx + Math.cos(a) * (R + 1), py_ = Math.sin(a) * (R + 1);
        const p = [px_, py_, cz + lidH + 0.42 * (py_ + (px_ - cx) * 0.5) - j * 0.3];
        S.line(p, [p[0] + sg * 2.6, p[1] + 0.6, p[2] + 1 - j * 1.6], lash[1], 3);
      }
      // 眉
      S.chain([[cx - 9, 3, cz + 14.5 - sg * 1.2], [cx, 4.6, cz + 16], [cx + 9, 3, cz + 14.5 + sg * 1.2]], 1.6, 1.6, brow);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % 48) + 48) % 48);
    return canvas;
  };
})();
return side_eye_iso;
}
]);
