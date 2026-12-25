window.pixelBatch("4171-iso",[
function(){
const bobsleigh_iso = (() => {
  // ボブスレー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 45, OY = 49, K = 0.569;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function ngon(u, v, r, n) { // 正多角形の頂点
    return Array.from({ length: n || 16 }, (_, i) => [u + r * Math.cos(i * TAU / (n || 16)), v + r * Math.sin(i * TAU / (n || 16))]);
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.265, LY = 0.53, LZ = 0.805;
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, curClip = null, curIn = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.clip = curClip; o.inner = curIn; o.id = prims.length + 1;
    if (curM) o.bc = world(o.c[0], o.c[1], o.c[2]); else o.bc = o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
    const out = [], n = pts.length;
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0] / n; my += p[1] / n; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      let a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (a * mx + b * my > d) { a = -a; b = -b; d = -d; }
      out.push(ax === 2 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) { // ax の軸方向に押し出した多角柱
    const caps = [[0, 0, 0, hi], [0, 0, 0, -lo]];
    caps[0][ax] = 1; caps[1][ax] = -1;
    const full = [];
    for (const p of pts) for (const v of [lo, hi]) full.push(ax === 2 ? [p[0], p[1], v] : ax === 1 ? [p[0], v, p[1]] : [v, p[0], p[1]]);
    const [c, r] = bounds(full);
    add(0, { pl: polyPlanes(pts, ax).concat(caps).flat(), c, r, mat, pat });
  }
  const S = {
    // 位置合わせ：回転Mをpivotまわりにかけ、moveだけ平行移動する
    xf(M, pivot, move) {
      if (!M && !move) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = m;
      curT = [0, 1, 2].map(i => p[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]) + v[i]);
    },
    clip(planes) { curClip = planes ? planes.flat() : null; }, // a*x+b*y+c*z<=d の側だけ残す
    inside(on) { curIn = !!on; }, // 内側の奥の壁を描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, kx = (bx - ax) / h, ky = (by - ay) / h, lx = Math.hypot(1, kx), ly = Math.hypot(1, ky);
      const pl = [1 / lx, 0, -kx / lx, (cx + ax - kx * z0) / lx, -1 / lx, 0, -kx / lx, (-cx + ax - kx * z0) / lx,
        0, 1 / ly, -ky / ly, (cy + ay - ky * z0) / ly, 0, -1 / ly, -ky / ly, (-cy + ay - ky * z0) / ly, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    plate(pts, th, mat, pat) { // 空間に浮かぶ薄い凸の板
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      let nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const d = nx * a[0] + ny * a[1] + nz * a[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, th / 2 - d];
      let mx = 0, my = 0, mz = 0;
      for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; mz += p[2] / pts.length; }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2];
        let sx = ey * nz - ez * ny, sy = ez * nx - ex * nz, sz = ex * ny - ey * nx;
        const sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) continue;
        sx /= sl; sy /= sl; sz /= sl;
        let e = sx * p[0] + sy * p[1] + sz * p[2];
        if (sx * mx + sy * my + sz * mz > e) { sx = -sx; sy = -sy; sz = -sz; e = -e; }
        pl.push(sx, sy, sz, e + 0.15);
      }
      const [cc, r] = bounds(pts);
      add(0, { pl, c: cc, r: r + th, mat, pat });
    },
    ribbon(A, B, th, mat, pat) { // 2本の点列の間に張る布・帯
      for (let i = 0; i + 1 < A.length; i++) {
        const m = typeof mat === "function" ? mat(i) : mat;
        S.plate([A[i], B[i], B[i + 1]], th, m, pat);
        S.plate([A[i], B[i + 1], A[i + 1]], th, m, pat);
      }
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・棒・脚）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, r0 * 0.6), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j) : mat, pat);
      }
    },
    proj(p) { // 部品の座標から画面上の位置と奥行きを求める
      const w = world(p[0], p[1], p[2]);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    dot(x, y, c, d) { overs.push([Math.round(x), Math.round(y), c, d === undefined ? 1e9 : d]); },
    dot3(p, c) { const q = S.proj(p); S.dot(q[0], q[1], c, q[2] + 1); }, // 手前の立体には隠れる点
    line3(a, b, c, front) { // 立体の表面に引く1pxの線（front=trueで常に手前）
      const p = S.proj(a), q = S.proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dot(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, c, front ? 1e9 : p[2] + (q[2] - p[2]) * i / n + 1);
    },
    spark(p, r, c) { // 十字のきらめき
      const q = S.proj(p);
      S.dot(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c || hex("#ffc436") : hex("#fff6bc");
        S.dot(q[0] - k, q[1], v); S.dot(q[0] + k, q[1], v); S.dot(q[0], q[1] - k, v); S.dot(q[0], q[1] + k, v);
      }
    },
    puff(x, y, r, fill, edge, depth) { // 湯気や砂ぼこりの玉（画面座標）
      const cx = Math.round(x), cy = Math.round(y);
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) S.dot(cx + i, cy + j, fill, depth);
        else if (d <= r + 1.1) S.dot(cx + i, cy + j, edge, depth);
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
    let lo = -1e9, hi = 1e9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // a=奥の面の法線 b=手前の面の法線
    let cutLo = false;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = P[i]; by = P[i + 1]; bz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; ax = P[i]; ay = P[i + 1]; az = P[i + 2]; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz, na = -1, nb = 1;
      if (za > zb) { const w = za; za = zb; zb = w; na = 1; nb = -1; }
      lo = sa > za ? sa : za; hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      for (let side = 0; side < 2; side++) {
        const s = side ? hi : lo;
        let nx = 0, ny = 0, nz = side ? nb : na;
        if (side ? sb < zb : sa > za) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          nx = x / l; ny = y / l; nz = -kk * r / l;
        }
        if (side) { bx = nx; by = ny; bz = nz; } else { ax = nx; ay = ny; az = nz; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      ax = (x + lo * ex) / rx; ay = (y + lo * ey) / ry; az = (z + lo * ez) / rz;
      bx = (x + hi * ex) / rx; by = (y + hi * ey) / ry; bz = (z + hi * ez) / rz;
      let l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
    }
    const Q = p.clip;
    if (Q) {
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = Q[i] / l; by = Q[i + 1] / l; bz = Q[i + 2] / l; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; cutLo = true; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (p.inner) {
      if (cutLo) return false;
      hs = lo; hnx = ax; hny = ay; hnz = az;
    } else { hs = hi; hnx = bx; hny = by; hnz = bz; }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; overs = []; curM = null; curT = null; curClip = null; curIn = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M, flip = p.inner ? -1 : 1;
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          let nx = hnx * flip, ny = hny * flip, nz = hnz * flip;
          if (M) {
            const a = nx, b = ny, c = nz;
            nx = M[0] * a + M[1] * b + M[2] * c; ny = M[3] * a + M[4] * b + M[5] * c; nz = M[6] * a + M[7] * b + M[8] * c;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 8;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of overs) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const RD = ramp("#d8242e", 0.55), RDd = ramp("#a3162a"), WH = ramp("#eef2fa", 0.45), MT = ramp("#bcc4d6", 0.55);
  const GD = ramp("#ffc436"), NV = ramp("#2b3e78"), BL = ramp("#3567c4"), BK = ramp("#3b354c");

  function build(t, ph) {
    const roll = Math.sin(ph) * 0.14, bob = t % 6 < 3 ? 0 : 0.8;
    // 氷の筋
    const ice = [hex("#e8fbff"), hex("#7cc8ee"), hex("#aee2f6")];
    for (let i = 0; i < 8; i++) {
      const x = 34 - ((t * 2 + i * 11) % 48) * 1.5, y = (i % 2 ? 1 : -1) * (13 + (i % 4) * 3);
      S.line3([x, y, 0], [x - 11, y, 0], ice[i % 3]);
      S.line3([x - 1, y, 0], [x - 8, y, 0], ice[(i + 1) % 3]);
    }
    S.xf(Rax(1, 0, 0, roll), [0, 0, 3], [0, 0, bob]);
    // 銀の刃と支え
    for (const y of [-9, 9]) {
      S.chain([[-27, y, 1.8], [24, y, 1.8], [30, y, 4], [32, y, 9]], 1.4, 1.2, MT);
      for (const x of [-19, 15]) S.box(x, y * 0.85, 5, 1.6, 1.4, 3.2, BK);
    }
    // 車体
    const paint = (x, y, z, nx, ny) => {
      if (Math.abs(ny) > 0.6 && Math.abs(z - 12.4 - x * 0.04) < 1.3) return WH;
      if (Math.hypot(x - 7, z - 16) < 3.2 && ny > 0.6) return GD;
      return z < 9.4 ? RDd : RD;
    };
    S.fpr(-8.6, 8.6, [[-30, 7], [-30, 18], [-24, 20], [10, 19], [20, 15], [20, 7]], RD, paint);
    S.ell(19, 0, 12, 16, 8.4, 6.4, RD, (x, y, z, nx, ny) => (x < 19 ? null : Math.abs(y) < 1.6 && z > 13 ? WH : paint(x, y, z, nx, ny)));
    S.box(-9, 0, 19.6, 15, 6, 0.8, BK);
    // 乗り手二人
    for (const [x, helm, suit, visor, lean] of [[-19.5, WH, BL, NV, 0], [-1, GD, WH, BK, 1]]) {
      const n = Math.sin(ph * 2 + lean) * 0.6;
      S.ell(x - 1, 0, 23, 6.4, 7.4, 6, suit);
      S.ell(x + n, 0, 31, 7.4, 7.2, 7, helm, (lx, ly, lz) => {
        if (lx - x - n > 2.6 && lz < 33.4 && lz > 28.4) return lx - x - n > 4 && lz > 31.6 && ly > 0 ? WH : visor;
        if (Math.abs(ly) < 1.3 && lz > 35) return RD;
        return helm;
      });
    }
    S.xf();
    // 雪しぶき
    for (let i = 0; i < 16; i++) {
      const s = ((t * 2 + i * 7) % 24) / 24;
      const q = S.proj([-31 - s * 15, (i % 2 ? 1 : -1) * (8 + (i % 3) * 2 + s * 4), 1 + Math.sin(s * Math.PI * 0.85) * (5 + (i % 5) * 2)]);
      S.puff(q[0], q[1], s < 0.4 ? 1 : 0, hex("#ffffff"), hex("#7cb4dc"), q[2]);
    }
    for (let i = 0; i < 3; i++) {
      const x = 32 - ((t * 4 + i * 17) % 48);
      S.line3([x, -16 - i * 3, 28 + i * 5], [x - 10, -16 - i * 3, 28 + i * 5], ice[2]);
    }
    if (t % 16 < 5) S.spark([29, 9, 3], 2, hex("#a5d2ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bobsleigh_iso;
},
function(){
const ski_goggles_iso = (() => {
  // スキーゴーグル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 59, K = 0.749;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function ngon(u, v, r, n) { // 正多角形の頂点
    return Array.from({ length: n || 16 }, (_, i) => [u + r * Math.cos(i * TAU / (n || 16)), v + r * Math.sin(i * TAU / (n || 16))]);
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.265, LY = 0.53, LZ = 0.805;
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, curClip = null, curIn = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.clip = curClip; o.inner = curIn; o.id = prims.length + 1;
    if (curM) o.bc = world(o.c[0], o.c[1], o.c[2]); else o.bc = o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
    const out = [], n = pts.length;
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0] / n; my += p[1] / n; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      let a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (a * mx + b * my > d) { a = -a; b = -b; d = -d; }
      out.push(ax === 2 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) { // ax の軸方向に押し出した多角柱
    const caps = [[0, 0, 0, hi], [0, 0, 0, -lo]];
    caps[0][ax] = 1; caps[1][ax] = -1;
    const full = [];
    for (const p of pts) for (const v of [lo, hi]) full.push(ax === 2 ? [p[0], p[1], v] : ax === 1 ? [p[0], v, p[1]] : [v, p[0], p[1]]);
    const [c, r] = bounds(full);
    add(0, { pl: polyPlanes(pts, ax).concat(caps).flat(), c, r, mat, pat });
  }
  const S = {
    // 位置合わせ：回転Mをpivotまわりにかけ、moveだけ平行移動する
    xf(M, pivot, move) {
      if (!M && !move) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = m;
      curT = [0, 1, 2].map(i => p[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]) + v[i]);
    },
    clip(planes) { curClip = planes ? planes.flat() : null; }, // a*x+b*y+c*z<=d の側だけ残す
    inside(on) { curIn = !!on; }, // 内側の奥の壁を描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, kx = (bx - ax) / h, ky = (by - ay) / h, lx = Math.hypot(1, kx), ly = Math.hypot(1, ky);
      const pl = [1 / lx, 0, -kx / lx, (cx + ax - kx * z0) / lx, -1 / lx, 0, -kx / lx, (-cx + ax - kx * z0) / lx,
        0, 1 / ly, -ky / ly, (cy + ay - ky * z0) / ly, 0, -1 / ly, -ky / ly, (-cy + ay - ky * z0) / ly, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    plate(pts, th, mat, pat) { // 空間に浮かぶ薄い凸の板
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      let nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const d = nx * a[0] + ny * a[1] + nz * a[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, th / 2 - d];
      let mx = 0, my = 0, mz = 0;
      for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; mz += p[2] / pts.length; }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2];
        let sx = ey * nz - ez * ny, sy = ez * nx - ex * nz, sz = ex * ny - ey * nx;
        const sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) continue;
        sx /= sl; sy /= sl; sz /= sl;
        let e = sx * p[0] + sy * p[1] + sz * p[2];
        if (sx * mx + sy * my + sz * mz > e) { sx = -sx; sy = -sy; sz = -sz; e = -e; }
        pl.push(sx, sy, sz, e + 0.15);
      }
      const [cc, r] = bounds(pts);
      add(0, { pl, c: cc, r: r + th, mat, pat });
    },
    ribbon(A, B, th, mat, pat) { // 2本の点列の間に張る布・帯
      for (let i = 0; i + 1 < A.length; i++) {
        const m = typeof mat === "function" ? mat(i) : mat;
        S.plate([A[i], B[i], B[i + 1]], th, m, pat);
        S.plate([A[i], B[i + 1], A[i + 1]], th, m, pat);
      }
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・棒・脚）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, r0 * 0.6), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j) : mat, pat);
      }
    },
    proj(p) { // 部品の座標から画面上の位置と奥行きを求める
      const w = world(p[0], p[1], p[2]);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    dot(x, y, c, d) { overs.push([Math.round(x), Math.round(y), c, d === undefined ? 1e9 : d]); },
    dot3(p, c) { const q = S.proj(p); S.dot(q[0], q[1], c, q[2] + 1); }, // 手前の立体には隠れる点
    line3(a, b, c, front) { // 立体の表面に引く1pxの線（front=trueで常に手前）
      const p = S.proj(a), q = S.proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dot(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, c, front ? 1e9 : p[2] + (q[2] - p[2]) * i / n + 1);
    },
    spark(p, r, c) { // 十字のきらめき
      const q = S.proj(p);
      S.dot(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c || hex("#ffc436") : hex("#fff6bc");
        S.dot(q[0] - k, q[1], v); S.dot(q[0] + k, q[1], v); S.dot(q[0], q[1] - k, v); S.dot(q[0], q[1] + k, v);
      }
    },
    puff(x, y, r, fill, edge, depth) { // 湯気や砂ぼこりの玉（画面座標）
      const cx = Math.round(x), cy = Math.round(y);
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) S.dot(cx + i, cy + j, fill, depth);
        else if (d <= r + 1.1) S.dot(cx + i, cy + j, edge, depth);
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
    let lo = -1e9, hi = 1e9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // a=奥の面の法線 b=手前の面の法線
    let cutLo = false;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = P[i]; by = P[i + 1]; bz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; ax = P[i]; ay = P[i + 1]; az = P[i + 2]; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz, na = -1, nb = 1;
      if (za > zb) { const w = za; za = zb; zb = w; na = 1; nb = -1; }
      lo = sa > za ? sa : za; hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      for (let side = 0; side < 2; side++) {
        const s = side ? hi : lo;
        let nx = 0, ny = 0, nz = side ? nb : na;
        if (side ? sb < zb : sa > za) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          nx = x / l; ny = y / l; nz = -kk * r / l;
        }
        if (side) { bx = nx; by = ny; bz = nz; } else { ax = nx; ay = ny; az = nz; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      ax = (x + lo * ex) / rx; ay = (y + lo * ey) / ry; az = (z + lo * ez) / rz;
      bx = (x + hi * ex) / rx; by = (y + hi * ey) / ry; bz = (z + hi * ez) / rz;
      let l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
    }
    const Q = p.clip;
    if (Q) {
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = Q[i] / l; by = Q[i + 1] / l; bz = Q[i + 2] / l; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; cutLo = true; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (p.inner) {
      if (cutLo) return false;
      hs = lo; hnx = ax; hny = ay; hnz = az;
    } else { hs = hi; hnx = bx; hny = by; hnz = bz; }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; overs = []; curM = null; curT = null; curClip = null; curIn = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M, flip = p.inner ? -1 : 1;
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          let nx = hnx * flip, ny = hny * flip, nz = hnz * flip;
          if (M) {
            const a = nx, b = ny, c = nz;
            nx = M[0] * a + M[1] * b + M[2] * c; ny = M[3] * a + M[4] * b + M[5] * c; nz = M[6] * a + M[7] * b + M[8] * c;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 8;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of overs) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const WH = ramp("#eef2fa", 0.45), FOAM = ramp("#4a4468", 0.55), NV = ramp("#2b3e78"), RD = ramp("#d02432");
  const BOW = ["#7a2ad0", "#3858e4", "#16a8e8", "#20d0a0", "#8ce040", "#ffe040", "#ff9428", "#f4486c"].map(c => ramp(c, 0.4));
  const SNOW = ramp("#ffffff", 0.25), ICE = ramp("#d4ecff", 0.3), SH = ramp("#8fb4ec", 0.35);

  const curve = x => 9 - (x / 27) * (x / 27) * 13;
  const topZ = x => 37 - Math.pow(Math.abs(x) / 27, 4) * 6;
  const botZ = x => 10 + Math.pow(Math.abs(x) / 27, 4) * 6 + 9 * Math.max(0, 1 - Math.abs(x) / 11);

  function build(t, ph) {
    const fl = Math.sin(ph) * 1.8, shift = (t % 48) - 24;
    S.xf(Rax(0, 0, 1, -0.3), [0, 0, 0], [0, 0, fl]);
    // 幅広ベルト
    const stripe = (x, y, z) => { const k = z - 24; return Math.abs(k) < 1.6 ? WH : Math.abs(k) < 3.6 ? RD : NV; };
    for (const s of [-1, 1]) {
      const pts = [[s * 26.5, -4], [s * 28, -14], [s * 19, -23], [0, -27]];
      S.ribbon(pts.map(p => [p[0], p[1], 30]), pts.map(p => [p[0], p[1], 18]), 2.2, NV, stripe);
      S.box(s * 27.6, -2, 24, 2.2, 3, 7, WH);
    }
    // 白い太枠と虹色レンズ
    const xs = [];
    for (let i = 0; i <= 8; i++) xs.push(-27 + i * 6.75);
    S.ribbon(xs.map(x => [x, curve(x) - 3.2, topZ(x) - 1]), xs.map(x => [x, curve(x) - 3.2, botZ(x) + 1]), 1.4, FOAM);
    S.ribbon(xs.map(x => [x, curve(x), topZ(x)]), xs.map(x => [x, curve(x), botZ(x)]), 4, WH);
    const lx = xs.map(x => x * 0.84);
    S.ribbon(lx.map(x => [x, curve(x) + 2.4, topZ(x) - 3.8]), lx.map(x => [x, curve(x) + 2.4, botZ(x) + 3.8]), 1.6, BOW[3], (x, y, z) => {
      const u = ((x - shift * 0.45 + 96) % 24) - 12, ridge = 27 - Math.abs(u) * 0.75;
      if (z < ridge && z > ridge - 7) return z > ridge - 2.6 ? SNOW : u < 0 ? ICE : SH;
      const g = x + z * 0.8 - shift * 2 - 20;
      if ((g > 0 && g < 3.6) || (g > 5.4 && g < 7)) return SNOW;
      return BOW[Math.max(0, Math.min(7, Math.floor((34 - z + x * 0.2) / 2.9)))];
    });
    S.line3([-19, curve(-19) + 3.8, 27], [-12, curve(-12) + 3.8, 31], WHITE, true);
    S.line3([-18, curve(-18) + 3.8, 24], [-16, curve(-16) + 3.8, 25], WHITE, true);
    for (const x of [-7, 0, 7]) S.box(x, curve(x) + 2.2, topZ(x) - 1.2, 2, 0.6, 0.7, FOAM);
    S.xf();
    // 雪片
    const c = hex("#5aa8e0"), d = hex("#aee2f6");
    for (let i = 0; i < 9; i++) {
      const q = S.proj([0, 0, 25]);
      const x = q[0] - 33 + ((i * 29) % 67) + Math.sin(ph * 2 + i) * 2, y = q[1] - 30 + ((t * (i % 2 ? 2 : 1) * 1.25 + i * 17 * 1.25) % 60);
      S.dot(x, y, WHITE); S.dot(x - 1, y, c); S.dot(x + 1, y, c); S.dot(x, y - 1, c); S.dot(x, y + 1, c);
      if (i % 3 === 0) { S.dot(x - 1, y - 1, d); S.dot(x + 1, y + 1, d); S.dot(x + 1, y - 1, d); S.dot(x - 1, y + 1, d); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ski_goggles_iso;
},
function(){
const boxing_ring_iso = (() => {
  // ボクシングリング　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 56, K = 0.574;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function ngon(u, v, r, n) { // 正多角形の頂点
    return Array.from({ length: n || 16 }, (_, i) => [u + r * Math.cos(i * TAU / (n || 16)), v + r * Math.sin(i * TAU / (n || 16))]);
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.265, LY = 0.53, LZ = 0.805;
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, curClip = null, curIn = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.clip = curClip; o.inner = curIn; o.id = prims.length + 1;
    if (curM) o.bc = world(o.c[0], o.c[1], o.c[2]); else o.bc = o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
    const out = [], n = pts.length;
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0] / n; my += p[1] / n; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      let a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (a * mx + b * my > d) { a = -a; b = -b; d = -d; }
      out.push(ax === 2 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) { // ax の軸方向に押し出した多角柱
    const caps = [[0, 0, 0, hi], [0, 0, 0, -lo]];
    caps[0][ax] = 1; caps[1][ax] = -1;
    const full = [];
    for (const p of pts) for (const v of [lo, hi]) full.push(ax === 2 ? [p[0], p[1], v] : ax === 1 ? [p[0], v, p[1]] : [v, p[0], p[1]]);
    const [c, r] = bounds(full);
    add(0, { pl: polyPlanes(pts, ax).concat(caps).flat(), c, r, mat, pat });
  }
  const S = {
    // 位置合わせ：回転Mをpivotまわりにかけ、moveだけ平行移動する
    xf(M, pivot, move) {
      if (!M && !move) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = m;
      curT = [0, 1, 2].map(i => p[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]) + v[i]);
    },
    clip(planes) { curClip = planes ? planes.flat() : null; }, // a*x+b*y+c*z<=d の側だけ残す
    inside(on) { curIn = !!on; }, // 内側の奥の壁を描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, kx = (bx - ax) / h, ky = (by - ay) / h, lx = Math.hypot(1, kx), ly = Math.hypot(1, ky);
      const pl = [1 / lx, 0, -kx / lx, (cx + ax - kx * z0) / lx, -1 / lx, 0, -kx / lx, (-cx + ax - kx * z0) / lx,
        0, 1 / ly, -ky / ly, (cy + ay - ky * z0) / ly, 0, -1 / ly, -ky / ly, (-cy + ay - ky * z0) / ly, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    plate(pts, th, mat, pat) { // 空間に浮かぶ薄い凸の板
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      let nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const d = nx * a[0] + ny * a[1] + nz * a[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, th / 2 - d];
      let mx = 0, my = 0, mz = 0;
      for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; mz += p[2] / pts.length; }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2];
        let sx = ey * nz - ez * ny, sy = ez * nx - ex * nz, sz = ex * ny - ey * nx;
        const sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) continue;
        sx /= sl; sy /= sl; sz /= sl;
        let e = sx * p[0] + sy * p[1] + sz * p[2];
        if (sx * mx + sy * my + sz * mz > e) { sx = -sx; sy = -sy; sz = -sz; e = -e; }
        pl.push(sx, sy, sz, e + 0.15);
      }
      const [cc, r] = bounds(pts);
      add(0, { pl, c: cc, r: r + th, mat, pat });
    },
    ribbon(A, B, th, mat, pat) { // 2本の点列の間に張る布・帯
      for (let i = 0; i + 1 < A.length; i++) {
        const m = typeof mat === "function" ? mat(i) : mat;
        S.plate([A[i], B[i], B[i + 1]], th, m, pat);
        S.plate([A[i], B[i + 1], A[i + 1]], th, m, pat);
      }
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・棒・脚）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, r0 * 0.6), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j) : mat, pat);
      }
    },
    proj(p) { // 部品の座標から画面上の位置と奥行きを求める
      const w = world(p[0], p[1], p[2]);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    dot(x, y, c, d) { overs.push([Math.round(x), Math.round(y), c, d === undefined ? 1e9 : d]); },
    dot3(p, c) { const q = S.proj(p); S.dot(q[0], q[1], c, q[2] + 1); }, // 手前の立体には隠れる点
    line3(a, b, c, front) { // 立体の表面に引く1pxの線（front=trueで常に手前）
      const p = S.proj(a), q = S.proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dot(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, c, front ? 1e9 : p[2] + (q[2] - p[2]) * i / n + 1);
    },
    spark(p, r, c) { // 十字のきらめき
      const q = S.proj(p);
      S.dot(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c || hex("#ffc436") : hex("#fff6bc");
        S.dot(q[0] - k, q[1], v); S.dot(q[0] + k, q[1], v); S.dot(q[0], q[1] - k, v); S.dot(q[0], q[1] + k, v);
      }
    },
    puff(x, y, r, fill, edge, depth) { // 湯気や砂ぼこりの玉（画面座標）
      const cx = Math.round(x), cy = Math.round(y);
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) S.dot(cx + i, cy + j, fill, depth);
        else if (d <= r + 1.1) S.dot(cx + i, cy + j, edge, depth);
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
    let lo = -1e9, hi = 1e9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // a=奥の面の法線 b=手前の面の法線
    let cutLo = false;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = P[i]; by = P[i + 1]; bz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; ax = P[i]; ay = P[i + 1]; az = P[i + 2]; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz, na = -1, nb = 1;
      if (za > zb) { const w = za; za = zb; zb = w; na = 1; nb = -1; }
      lo = sa > za ? sa : za; hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      for (let side = 0; side < 2; side++) {
        const s = side ? hi : lo;
        let nx = 0, ny = 0, nz = side ? nb : na;
        if (side ? sb < zb : sa > za) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          nx = x / l; ny = y / l; nz = -kk * r / l;
        }
        if (side) { bx = nx; by = ny; bz = nz; } else { ax = nx; ay = ny; az = nz; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      ax = (x + lo * ex) / rx; ay = (y + lo * ey) / ry; az = (z + lo * ez) / rz;
      bx = (x + hi * ex) / rx; by = (y + hi * ey) / ry; bz = (z + hi * ez) / rz;
      let l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
    }
    const Q = p.clip;
    if (Q) {
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = Q[i] / l; by = Q[i + 1] / l; bz = Q[i + 2] / l; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; cutLo = true; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (p.inner) {
      if (cutLo) return false;
      hs = lo; hnx = ax; hny = ay; hnz = az;
    } else { hs = hi; hnx = bx; hny = by; hnz = bz; }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; overs = []; curM = null; curT = null; curClip = null; curIn = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M, flip = p.inner ? -1 : 1;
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          let nx = hnx * flip, ny = hny * flip, nz = hnz * flip;
          if (M) {
            const a = nx, b = ny, c = nz;
            nx = M[0] * a + M[1] * b + M[2] * c; ny = M[3] * a + M[4] * b + M[5] * c; nz = M[6] * a + M[7] * b + M[8] * c;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 8;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of overs) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BL = ramp("#2b56b0", 0.55), CV = ramp("#4a8ae0", 0.45), CVl = ramp("#78b0f4", 0.4), WH = ramp("#eef2fa", 0.45);
  const RD = ramp("#d8303a"), BLp = ramp("#3567c4"), MT = ramp("#8a93ac"), GD = ramp("#ffc436"), GDd = ramp("#cf8d1e"), ROPE_B = ramp("#5ac0ff", 0.45);

  function build(t, ph) {
    const flex = Math.sin(ph * 4) * (t < 24 ? 3.4 * (1 - t / 24) : 0);
    // 台
    S.box(0, 0, 6, 30, 30, 6, BL, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) {
        if (Math.abs(x) > 27 || Math.abs(y) > 27) return WH;
        const r = Math.hypot(x, y);
        if (r < 4) return WH;
        return r < 11 ? CVl : r < 13 ? WH : CV;
      }
      if (z > 9.6) return WH;
      const u = Math.abs(nx) > 0.5 ? y : x;
      return z > 3 && z < 7.6 && ((u + 90) % 12) < 6 ? RD : BL;
    });
    const post = (x, y, c) => {
      S.cyl(x, y, 12, 34, 1.8, 1.8, MT);
      S.cyl(x, y, 16, 30, 3.2, 3.2, c);
      S.ell(x, y, 35, 2.6, 2.6, 2.2, GD);
    };
    const rope = (a, b, ox, oy) => {
      [[20, RD], [24.5, WH], [29, ROPE_B]].forEach(([z, c]) => {
        const mid = [(a[0] + b[0]) / 2 + ox * flex, (a[1] + b[1]) / 2 + oy * flex, z - 0.8];
        S.chain([[a[0], a[1], z], mid, [b[0], b[1], z]], 0.85, 0.85, c, null, 0.8);
      });
    };
    const P = 26;
    post(-P, -P, WH); post(P, -P, BLp); post(-P, P, RD); post(P, P, WH);
    rope([-P, -P], [P, -P], 0, -1);
    rope([-P, -P], [-P, P], -1, 0);
    rope([P, -P], [P, P], 1, 0);
    rope([-P, P], [P, P], 0, 1);
    // ゴング
    const ring = t < 20, jig = ring && t % 4 < 2 ? 0.8 : 0;
    S.chain([[-P, -P, 34], [-P, -P, 58], [-P + 6, -P + 6, 58]], 1.1, 1.1, MT);
    const gx = -P + 6 + jig, gy = -P + 6 - jig;
    S.xf(Rax(0, 0, 1, -Math.PI / 4), [gx, gy, 47]);
    S.chain([[gx, gy, 58], [gx, gy, 52]], 0.7, 0.7, MT);
    S.fpr(gy - 1.6, gy + 1.6, ngon(gx, 46, 7.4, 20), GD, (x, y, z, nx, ny) => {
      if (ny < 0.9) return GDd;
      const r = Math.hypot(x - gx, z - 46);
      return r < 2.2 ? GD : r < 4.2 ? GDd : GD;
    });
    S.ell(gx - 0.6, gy + 1.8, 46.6, 1.6, 1, 1.6, ramp("#fff0a0", 0.3));
    S.xf();
    if (ring) {
      const q = S.proj([gx, gy, 46]), r = 9 + (t % 6);
      for (let a = -0.7; a < 0.7; a += 0.11) {
        S.dot(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, GD[2]);
        S.dot(q[0] - Math.cos(a) * r, q[1] + Math.sin(a) * r, GD[2]);
      }
      if (t % 8 < 5) S.spark([gx - 4, gy, 50], 3);
    }
    if (t >= 28 && t < 34) S.spark([-P, P, 36], 2);
    if (t >= 36 && t < 42) S.spark([P, -P, 37], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return boxing_ring_iso;
},
function(){
const shot_put_ball_iso = (() => {
  // 砲丸　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 52, K = 0.7;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function ngon(u, v, r, n) { // 正多角形の頂点
    return Array.from({ length: n || 16 }, (_, i) => [u + r * Math.cos(i * TAU / (n || 16)), v + r * Math.sin(i * TAU / (n || 16))]);
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.265, LY = 0.53, LZ = 0.805;
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, curClip = null, curIn = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.clip = curClip; o.inner = curIn; o.id = prims.length + 1;
    if (curM) o.bc = world(o.c[0], o.c[1], o.c[2]); else o.bc = o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
    const out = [], n = pts.length;
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0] / n; my += p[1] / n; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      let a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (a * mx + b * my > d) { a = -a; b = -b; d = -d; }
      out.push(ax === 2 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) { // ax の軸方向に押し出した多角柱
    const caps = [[0, 0, 0, hi], [0, 0, 0, -lo]];
    caps[0][ax] = 1; caps[1][ax] = -1;
    const full = [];
    for (const p of pts) for (const v of [lo, hi]) full.push(ax === 2 ? [p[0], p[1], v] : ax === 1 ? [p[0], v, p[1]] : [v, p[0], p[1]]);
    const [c, r] = bounds(full);
    add(0, { pl: polyPlanes(pts, ax).concat(caps).flat(), c, r, mat, pat });
  }
  const S = {
    // 位置合わせ：回転Mをpivotまわりにかけ、moveだけ平行移動する
    xf(M, pivot, move) {
      if (!M && !move) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = m;
      curT = [0, 1, 2].map(i => p[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]) + v[i]);
    },
    clip(planes) { curClip = planes ? planes.flat() : null; }, // a*x+b*y+c*z<=d の側だけ残す
    inside(on) { curIn = !!on; }, // 内側の奥の壁を描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, kx = (bx - ax) / h, ky = (by - ay) / h, lx = Math.hypot(1, kx), ly = Math.hypot(1, ky);
      const pl = [1 / lx, 0, -kx / lx, (cx + ax - kx * z0) / lx, -1 / lx, 0, -kx / lx, (-cx + ax - kx * z0) / lx,
        0, 1 / ly, -ky / ly, (cy + ay - ky * z0) / ly, 0, -1 / ly, -ky / ly, (-cy + ay - ky * z0) / ly, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    plate(pts, th, mat, pat) { // 空間に浮かぶ薄い凸の板
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      let nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const d = nx * a[0] + ny * a[1] + nz * a[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, th / 2 - d];
      let mx = 0, my = 0, mz = 0;
      for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; mz += p[2] / pts.length; }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2];
        let sx = ey * nz - ez * ny, sy = ez * nx - ex * nz, sz = ex * ny - ey * nx;
        const sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) continue;
        sx /= sl; sy /= sl; sz /= sl;
        let e = sx * p[0] + sy * p[1] + sz * p[2];
        if (sx * mx + sy * my + sz * mz > e) { sx = -sx; sy = -sy; sz = -sz; e = -e; }
        pl.push(sx, sy, sz, e + 0.15);
      }
      const [cc, r] = bounds(pts);
      add(0, { pl, c: cc, r: r + th, mat, pat });
    },
    ribbon(A, B, th, mat, pat) { // 2本の点列の間に張る布・帯
      for (let i = 0; i + 1 < A.length; i++) {
        const m = typeof mat === "function" ? mat(i) : mat;
        S.plate([A[i], B[i], B[i + 1]], th, m, pat);
        S.plate([A[i], B[i + 1], A[i + 1]], th, m, pat);
      }
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・棒・脚）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, r0 * 0.6), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j) : mat, pat);
      }
    },
    proj(p) { // 部品の座標から画面上の位置と奥行きを求める
      const w = world(p[0], p[1], p[2]);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    dot(x, y, c, d) { overs.push([Math.round(x), Math.round(y), c, d === undefined ? 1e9 : d]); },
    dot3(p, c) { const q = S.proj(p); S.dot(q[0], q[1], c, q[2] + 1); }, // 手前の立体には隠れる点
    line3(a, b, c, front) { // 立体の表面に引く1pxの線（front=trueで常に手前）
      const p = S.proj(a), q = S.proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dot(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, c, front ? 1e9 : p[2] + (q[2] - p[2]) * i / n + 1);
    },
    spark(p, r, c) { // 十字のきらめき
      const q = S.proj(p);
      S.dot(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c || hex("#ffc436") : hex("#fff6bc");
        S.dot(q[0] - k, q[1], v); S.dot(q[0] + k, q[1], v); S.dot(q[0], q[1] - k, v); S.dot(q[0], q[1] + k, v);
      }
    },
    puff(x, y, r, fill, edge, depth) { // 湯気や砂ぼこりの玉（画面座標）
      const cx = Math.round(x), cy = Math.round(y);
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) S.dot(cx + i, cy + j, fill, depth);
        else if (d <= r + 1.1) S.dot(cx + i, cy + j, edge, depth);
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
    let lo = -1e9, hi = 1e9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // a=奥の面の法線 b=手前の面の法線
    let cutLo = false;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = P[i]; by = P[i + 1]; bz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; ax = P[i]; ay = P[i + 1]; az = P[i + 2]; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz, na = -1, nb = 1;
      if (za > zb) { const w = za; za = zb; zb = w; na = 1; nb = -1; }
      lo = sa > za ? sa : za; hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      for (let side = 0; side < 2; side++) {
        const s = side ? hi : lo;
        let nx = 0, ny = 0, nz = side ? nb : na;
        if (side ? sb < zb : sa > za) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          nx = x / l; ny = y / l; nz = -kk * r / l;
        }
        if (side) { bx = nx; by = ny; bz = nz; } else { ax = nx; ay = ny; az = nz; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      ax = (x + lo * ex) / rx; ay = (y + lo * ey) / ry; az = (z + lo * ez) / rz;
      bx = (x + hi * ex) / rx; by = (y + hi * ey) / ry; bz = (z + hi * ez) / rz;
      let l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
    }
    const Q = p.clip;
    if (Q) {
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = Q[i] / l; by = Q[i + 1] / l; bz = Q[i + 2] / l; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; cutLo = true; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (p.inner) {
      if (cutLo) return false;
      hs = lo; hnx = ax; hny = ay; hnz = az;
    } else { hs = hi; hnx = bx; hny = by; hnz = bz; }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; overs = []; curM = null; curT = null; curClip = null; curIn = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M, flip = p.inner ? -1 : 1;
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          let nx = hnx * flip, ny = hny * flip, nz = hnz * flip;
          if (M) {
            const a = nx, b = ny, c = nz;
            nx = M[0] * a + M[1] * b + M[2] * c; ny = M[3] * a + M[4] * b + M[5] * c; nz = M[6] * a + M[7] * b + M[8] * c;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 8;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of overs) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const SD = ["#96582a", "#bc7a3c", "#da9c58", "#f2c484"].map(c => ramp(c, 0.45)), DENT = ramp("#7a4620", 0.4);
  const WH = ramp("#e8ecf6", 0.45), IR = ramp("#545c78", 0.7), IRl = ramp("#8890ac", 0.55), IRh = ramp("#d4daea", 0.3), IRd = ramp("#3a4058", 0.6);

  function build(t, ph) {
    let h = 0, sq = 0;
    if (t >= 14 && t < 26) h = 16 * Math.sin((t - 14) / 12 * Math.PI / 2);
    else if (t >= 26 && t < 30) h = 16;
    else if (t >= 30 && t < 36) h = 16 * (1 - Math.pow((t - 29) / 7, 2));
    if (t >= 36 && t < 40) sq = [3, 2, 1.2, 0.4][t - 36];
    // 投てき円の土
    const dr = 18 - h * 0.4;
    S.cyl(0, 0, 0, 4, 34, 33, SD[1], (x, y, z, nx, ny, nz) => {
      const r = Math.hypot(x, y);
      if (nz < 0.9) return SD[0];
      if (r > 28.5) return WH;
      if (Math.hypot(x - 1, y - 1) < dr) return Math.hypot(x, y) < dr - 4 && h < 1 ? DENT : SD[0];
      const n = (((x + 40) | 0) * 7 + ((y + 40) | 0) * 13) % 17;
      return n === 0 ? SD[3] : n === 5 ? SD[0] : y > 8 ? SD[2] : SD[1];
    });
    // 鉄の砲丸
    const rz = 17 - sq, rx = 17 + sq * 0.7, cz = 4 + rz - 1 + h;
    const sweep = -22 + ((t * 2) % 48) * 0.95;
    S.ell(0, 0, cz, rx, rx, rz, IR, (x, y, z, nx, ny, nz) => {
      const lit = -0.2 * nx + 0.52 * ny + 0.83 * nz;
      if (lit > 0.975) return IRh;
      const d = (x - y) * 0.7 + (z - cz) * 0.5 - sweep;
      if (d > 0 && d < 3 && nx + ny + nz > 0.7) return IRl;
      if (((((x + 40) * 1.3) | 0) * 11 + (((z + 40) * 1.1) | 0) * 7 + (y | 0) * 3) % 29 === 0) return IRd;
      return IR;
    });
    // 砂しぶき
    if (t >= 36) {
      const k = (t - 36) / 12;
      for (let i = 0; i < 20; i++) {
        const a = i * TAU / 20 + 0.1, r = 18 + (i % 5) * 1.2 + k * (8 + (i % 4) * 3);
        const q = S.proj([Math.cos(a) * r, Math.sin(a) * r, 4 + Math.sin(k * Math.PI) * (5 + (i % 6) * 2.4)]);
        if (Math.cos(a) + Math.sin(a) < -0.9 && k < 0.3) continue;
        if (i % 3 === 0 && k < 0.75) S.puff(q[0], q[1], 1, SD[3][2], SD[0][1]);
        else { S.dot(q[0], q[1], SD[1][2]); S.dot(q[0] + 1, q[1], SD[2][3]); S.dot(q[0], q[1] + 1, SD[0][1]); }
      }
    }
    if (t % 24 > 3 && t % 24 < 10) S.spark([-7, 8, cz + 11], t % 24 > 5 && t % 24 < 8 ? 4 : 2, hex("#d4daea"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return shot_put_ball_iso;
},
function(){
const karakuri_clock_tower_iso = (() => {
  // からくり時計　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 65, K = 0.787;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄りに振る
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.28), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const hex = h => pack(rgb(h));
  const OUT = hex("#251728"), WHITE = hex("#ffffff");

  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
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
  function ngon(u, v, r, n) { // 正多角形の頂点
    return Array.from({ length: n || 16 }, (_, i) => [u + r * Math.cos(i * TAU / (n || 16)), v + r * Math.sin(i * TAU / (n || 16))]);
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.265, LY = 0.53, LZ = 0.805;
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.12 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], overs = [], curM = null, curT = null, curClip = null, curIn = false;
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.clip = curClip; o.inner = curIn; o.id = prims.length + 1;
    if (curM) o.bc = world(o.c[0], o.c[1], o.c[2]); else o.bc = o.c;
    prims.push(o);
  }
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る（回り順はどちらでもよい）
    const out = [], n = pts.length;
    let mx = 0, my = 0;
    for (const p of pts) { mx += p[0] / n; my += p[1] / n; }
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey);
      if (l < 1e-6) continue;
      let a = ey / l, b = -ex / l, d = a * p[0] + b * p[1];
      if (a * mx + b * my > d) { a = -a; b = -b; d = -d; }
      out.push(ax === 2 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(ax, lo, hi, pts, mat, pat) { // ax の軸方向に押し出した多角柱
    const caps = [[0, 0, 0, hi], [0, 0, 0, -lo]];
    caps[0][ax] = 1; caps[1][ax] = -1;
    const full = [];
    for (const p of pts) for (const v of [lo, hi]) full.push(ax === 2 ? [p[0], p[1], v] : ax === 1 ? [p[0], v, p[1]] : [v, p[0], p[1]]);
    const [c, r] = bounds(full);
    add(0, { pl: polyPlanes(pts, ax).concat(caps).flat(), c, r, mat, pat });
  }
  const S = {
    // 位置合わせ：回転Mをpivotまわりにかけ、moveだけ平行移動する
    xf(M, pivot, move) {
      if (!M && !move) { curM = null; curT = null; return; }
      const m = M || [1, 0, 0, 0, 1, 0, 0, 0, 1], p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = m;
      curT = [0, 1, 2].map(i => p[i] - (m[i * 3] * p[0] + m[i * 3 + 1] * p[1] + m[i * 3 + 2] * p[2]) + v[i]);
    },
    clip(planes) { curClip = planes ? planes.flat() : null; }, // a*x+b*y+c*z<=d の側だけ残す
    inside(on) { curIn = !!on; }, // 内側の奥の壁を描く
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    frus(cx, cy, z0, z1, ax, ay, bx, by, mat, pat) { // 角すい台（下の半幅ax,ay 上の半幅bx,by）
      const h = z1 - z0, kx = (bx - ax) / h, ky = (by - ay) / h, lx = Math.hypot(1, kx), ly = Math.hypot(1, ky);
      const pl = [1 / lx, 0, -kx / lx, (cx + ax - kx * z0) / lx, -1 / lx, 0, -kx / lx, (-cx + ax - kx * z0) / lx,
        0, 1 / ly, -ky / ly, (cy + ay - ky * z0) / ly, 0, -1 / ly, -ky / ly, (-cy + ay - ky * z0) / ly, 0, 0, 1, z1, 0, 0, -1, -z0];
      add(0, { pl, c: [cx, cy, (z0 + z1) / 2], r: Math.hypot(Math.max(ax, bx), Math.max(ay, by), h / 2), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { prism(2, z0, z1, pts, mat, pat); }, // pts は xy
    fpr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は xz
    spr(x0, x1, pts, mat, pat) { prism(0, x0, x1, pts, mat, pat); }, // pts は yz
    plate(pts, th, mat, pat) { // 空間に浮かぶ薄い凸の板
      const [a, b, c] = pts;
      let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]);
      let ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      let nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      const l = Math.hypot(nx, ny, nz);
      if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const d = nx * a[0] + ny * a[1] + nz * a[2];
      const pl = [nx, ny, nz, d + th / 2, -nx, -ny, -nz, th / 2 - d];
      let mx = 0, my = 0, mz = 0;
      for (const p of pts) { mx += p[0] / pts.length; my += p[1] / pts.length; mz += p[2] / pts.length; }
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length];
        const ex = q[0] - p[0], ey = q[1] - p[1], ez = q[2] - p[2];
        let sx = ey * nz - ez * ny, sy = ez * nx - ex * nz, sz = ex * ny - ey * nx;
        const sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) continue;
        sx /= sl; sy /= sl; sz /= sl;
        let e = sx * p[0] + sy * p[1] + sz * p[2];
        if (sx * mx + sy * my + sz * mz > e) { sx = -sx; sy = -sy; sz = -sz; e = -e; }
        pl.push(sx, sy, sz, e + 0.15);
      }
      const [cc, r] = bounds(pts);
      add(0, { pl, c: cc, r: r + th, mat, pat });
    },
    ribbon(A, B, th, mat, pat) { // 2本の点列の間に張る布・帯
      for (let i = 0; i + 1 < A.length; i++) {
        const m = typeof mat === "function" ? mat(i) : mat;
        S.plate([A[i], B[i], B[i + 1]], th, m, pat);
        S.plate([A[i], B[i + 1], A[i + 1]], th, m, pat);
      }
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・棒・脚）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.7, r0 * 0.6), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat === "function" ? mat(j) : mat, pat);
      }
    },
    proj(p) { // 部品の座標から画面上の位置と奥行きを求める
      const w = world(p[0], p[1], p[2]);
      return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
    },
    dot(x, y, c, d) { overs.push([Math.round(x), Math.round(y), c, d === undefined ? 1e9 : d]); },
    dot3(p, c) { const q = S.proj(p); S.dot(q[0], q[1], c, q[2] + 1); }, // 手前の立体には隠れる点
    line3(a, b, c, front) { // 立体の表面に引く1pxの線（front=trueで常に手前）
      const p = S.proj(a), q = S.proj(b), n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      for (let i = 0; i <= n; i++) S.dot(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, c, front ? 1e9 : p[2] + (q[2] - p[2]) * i / n + 1);
    },
    spark(p, r, c) { // 十字のきらめき
      const q = S.proj(p);
      S.dot(q[0], q[1], WHITE);
      for (let k = 1; k <= r; k++) {
        const v = k === r ? c || hex("#ffc436") : hex("#fff6bc");
        S.dot(q[0] - k, q[1], v); S.dot(q[0] + k, q[1], v); S.dot(q[0], q[1] - k, v); S.dot(q[0], q[1] + k, v);
      }
    },
    puff(x, y, r, fill, edge, depth) { // 湯気や砂ぼこりの玉（画面座標）
      const cx = Math.round(x), cy = Math.round(y);
      for (let j = -r - 1; j <= r + 1; j++) for (let i = -r - 1; i <= r + 1; i++) {
        const d = Math.hypot(i, j);
        if (d <= r + 0.2) S.dot(cx + i, cy + j, fill, depth);
        else if (d <= r + 1.1) S.dot(cx + i, cy + j, edge, depth);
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
    let lo = -1e9, hi = 1e9, ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0; // a=奥の面の法線 b=手前の面の法線
    let cutLo = false;
    if (p.k === 0) {
      const P = p.pl;
      for (let i = 0; i < P.length; i += 4) {
        const den = P[i] * dx + P[i + 1] * dy + P[i + 2] * dz, num = P[i + 3] - (P[i] * ox + P[i + 1] * oy + P[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = P[i]; by = P[i + 1]; bz = P[i + 2]; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; ax = P[i]; ay = P[i + 1]; az = P[i + 2]; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, C = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * C;
      if (D < 0 || A < 1e-9) return false;
      const sq = Math.sqrt(D), sa = (-B - sq) / A, sb = (-B + sq) / A;
      let za = (q[2] - oz) / dz, zb = (q[3] - oz) / dz, na = -1, nb = 1;
      if (za > zb) { const w = za; za = zb; zb = w; na = 1; nb = -1; }
      lo = sa > za ? sa : za; hi = sb < zb ? sb : zb;
      if (hi < lo) return false;
      for (let side = 0; side < 2; side++) {
        const s = side ? hi : lo;
        let nx = 0, ny = 0, nz = side ? nb : na;
        if (side ? sb < zb : sa > za) {
          const x = ux + s * dx, y = uy + s * dy, r = q[4] + kk * (oz + s * dz - q[2]), l = Math.hypot(x, y, kk * r) || 1;
          nx = x / l; ny = y / l; nz = -kk * r / l;
        }
        if (side) { bx = nx; by = ny; bz = nz; } else { ax = nx; ay = ny; az = nz; }
      }
    } else {
      const c = p.c, e = p.e, rx = e[0], ry = e[1], rz = e[2];
      const x = (ox - c[0]) / rx, y = (oy - c[1]) / ry, z = (oz - c[2]) / rz, ex = dx / rx, ey = dy / ry, ez = dz / rz;
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, C = x * x + y * y + z * z - 1, D = B * B - A * C;
      if (D < 0) return false;
      const sq = Math.sqrt(D);
      lo = (-B - sq) / A; hi = (-B + sq) / A;
      ax = (x + lo * ex) / rx; ay = (y + lo * ey) / ry; az = (z + lo * ez) / rz;
      bx = (x + hi * ex) / rx; by = (y + hi * ey) / ry; bz = (z + hi * ez) / rz;
      let l = Math.hypot(ax, ay, az) || 1; ax /= l; ay /= l; az /= l;
      l = Math.hypot(bx, by, bz) || 1; bx /= l; by /= l; bz /= l;
    }
    const Q = p.clip;
    if (Q) {
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        const l = Math.hypot(Q[i], Q[i + 1], Q[i + 2]);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bx = Q[i] / l; by = Q[i + 1] / l; bz = Q[i + 2] / l; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) { lo = v; cutLo = true; } }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
    }
    if (p.inner) {
      if (cutLo) return false;
      hs = lo; hnx = ax; hny = ay; hnz = az;
    } else { hs = hi; hnx = bx; hny = by; hnz = bz; }
    hlx = ox + hs * dx; hly = oy + hs * dy; hlz = oz + hs * dz;
    return true;
  }

  function render(t) {
    prims = []; overs = []; curM = null; curT = null; curClip = null; curIn = false;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const bx = OX + K * (p.bc[0] - p.bc[1]), by = OY + K * ((p.bc[0] + p.bc[1]) * 0.5 - p.bc[2]);
      const rx = K * p.r * 1.4143 + 1, ry = K * p.r * 1.2248 + 1;
      const xa = Math.max(1, Math.floor(bx - rx)), xb = Math.min(size - 2, Math.ceil(bx + rx));
      const ya = Math.max(1, Math.floor(by - ry)), yb = Math.min(size - 2, Math.ceil(by + ry));
      const M = p.M, flip = p.inner ? -1 : 1;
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
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          let nx = hnx * flip, ny = hny * flip, nz = hnz * flip;
          if (M) {
            const a = nx, b = ny, c = nz;
            nx = M[0] * a + M[1] * b + M[2] * c; ny = M[3] * a + M[4] * b + M[5] * c; nz = M[6] * a + M[7] * b + M[8] * c;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade(nx * LX + ny * LY + nz * LZ)];
          lin[i] = r[0];
        }
      }
    }
    // 立体どうしの境目（奥側の縁）に濃い線を入れる
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) { px[i] = 0; continue; }
        const d = dep[i] + 8;
        px[i] = ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) ? lin[i] : col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        if ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) px[i] = OUT;
      }
    }
    for (const q of overs) {
      if (q[0] < 1 || q[1] < 1 || q[0] >= size - 1 || q[1] >= size - 1) continue;
      const i = q[1] * size + q[0];
      if (q[3] >= dep[i]) px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const BR = ramp("#b45434", 0.55), BRl = ramp("#d4724a", 0.45), BRd = ramp("#8a3a24", 0.55), MT = ramp("#8a93ac"), GD = ramp("#ffc436"), GDd = ramp("#cf8d1e");
  const RF = ramp("#3567c4", 0.55), RFd = ramp("#23408c"), WD = ramp("#a25a2a"), WDd = ramp("#713a1e"), FACE = ramp("#f4f6fd", 0.3), IN = flat("#3a1e40");
  const RFl = flat("#4a7cd0"), RFld = flat("#2c4e9c");
  const SK = ramp("#ffd0a4", 0.4), RD = ramp("#e0303c"), BL = ramp("#3c86e0"), GR = ramp("#35b04a"), EYE = hex("#251728");

  function build(t, ph) {
    let open = 0;
    if (t >= 6 && t < 12) open = (t - 5) / 6;
    else if (t >= 12 && t < 40) open = 1;
    else if (t >= 40 && t < 46) open = 1 - (t - 39) / 7;
    const brick = (x, y, z, nx, ny) => {
      const row = Math.floor(z / 4), u = Math.abs(nx) > Math.abs(ny) ? y : x;
      return z % 4 < 0.9 || (u + 80 + (row % 2) * 4) % 8 < 0.9 ? BRd : BR;
    };
    // 柱と土台
    S.box(0, 0, 2, 12, 12, 2, MT);
    S.cyl(0, 0, 4, 18, 8, 7, BR, (x, y, z) => (z % 4 < 0.9 || (Math.atan2(y, x) * 8 + 80 + (Math.floor(z / 4) % 2) * 4) % 8 < 0.9 ? BRd : BRl));
    S.box(0, 0, 19, 19, 14, 1.4, GD);
    // 時計台の胴（扉の奥は暗い）
    S.box(0, -1, 36, 18, 11, 16, BR, (x, y, z, nx, ny) => (ny > 0.9 && Math.abs(x) < 15 && z > 21 && z < 34 ? IN : brick(x, y, z, nx, ny)));
    // 張り出す舞台
    S.box(0, 12, 20.6, 16.5, 4.4, 1.2, GD);
    // 人形の楽隊
    if (open > 0) {
      const y = 7 + open * 6.4;
      [[-9, RD, 0], [0, BL, 1], [9, GR, 2]].forEach(([x, c, i]) => {
        const turn = Math.sin(ph * 4 + i * 2) * 0.9, hop = Math.sin(ph * 6 + i * 2) > 0 ? 0.8 : 0;
        S.cyl(x, y, 21.8, 28 + hop, 3.6, 1.8, c);
        S.ell(x, y, 30.4 + hop, 3, 3, 3, SK);
        S.cyl(x, y, 32.6 + hop, 34.6 + hop, 3.2, 2.2, c);
        S.ell(x, y, 35.2 + hop, 1.1, 1.1, 1.1, GD);
        for (const e of [-0.45, 0.45]) S.dot3([x + Math.sin(turn + e) * 3.2, y + Math.cos(turn + e) * 3.2, 30.6 + hop], EYE);
        if (i === 0) S.ell(x + turn * 2, y + 3.6, 25 + hop, 2.4, 1.2, 2.4, GD);
        else if (i === 1) { S.chain([[x - 3, y + 3, 24], [x + 3 + turn, y + 4.4, 27]], 0.8, 0.8, GD); S.ell(x + 3.6 + turn, y + 4.6, 27.4, 1.6, 1.6, 1.6, GDd); }
        else { S.cyl(x, y + 3.6, 22.6, 26, 2.6, 2.6, RD); S.cyl(x, y + 3.6, 26, 26.6, 2.6, 2.6, FACE); S.chain([[x + turn * 3.4, y + 3.4, 29], [x + turn, y + 4, 27]], 0.5, 0.5, WD); }
      });
    }
    // 左右に開く扉
    const w = 7.5 - open * 5.6;
    for (const s of [-1, 1]) {
      const cx = s * (15 - w);
      S.box(cx, 10.4, 27.5, w, 0.8, 6.5, s < 0 ? WD : WDd, (x, y, z, nx, ny) => (ny > 0.9 && w > 3.4 && Math.abs(x - cx) < w - 1.8 && Math.abs(Math.abs(z - 27.5) - 2.8) < 2 ? WDd : null));
      if (w > 2.5) S.ell(cx - s * (w - 1.3), 11.6, 27.5, 0.9, 0.7, 0.9, GD);
    }
    S.box(0, 11, 34.8, 16.5, 1.4, 1, GD);
    // 文字盤
    S.fpr(9, 11.4, ngon(0, 44, 8.4, 24), GD);
    S.fpr(11.4, 12, ngon(0, 44, 6.6, 24), FACE);
    for (let k = 0; k < 12; k++) S.dot3([Math.sin(k * TAU / 12) * 5.4, 12.2, 44 + Math.cos(k * TAU / 12) * 5.4], k % 3 ? MT[2] : EYE);
    S.line3([0, 12.4, 44], [Math.sin(ph) * 5.2, 12.4, 44 + Math.cos(ph) * 5.2], EYE);
    S.line3([0, 12.4, 44], [3.2, 12.4, 46], RD[2]);
    S.ell(0, 12.4, 44, 0.9, 0.6, 0.9, GDd);
    // 三角屋根
    S.box(0, -1, 52.8, 20.5, 14, 1.2, GD);
    S.frus(0, -1, 54, 70, 20, 13.6, 0.6, 0.6, RF, (x, y, z, nx, ny) => {
      const u = Math.abs(nx) > Math.abs(ny) ? y : x;
      const seam = (z - 54) % 3.6 < 0.9 || (u + 80 + (Math.floor((z - 54) / 3.6) % 2) * 2.5) % 5 < 0.8;
      if (ny > 0.5) return seam ? RFld : RFl;
      return seam ? RFd : RF;
    });
    S.ell(0, -1, 71.4, 2.4, 2.4, 2.4, GD);
    // 左右の鐘
    for (const s of [-1, 1]) {
      const x = s * 24.5, y = s < 0 ? 4 : 2, a = Math.sin(ph * 6 + (s > 0 ? Math.PI : 0)) * 0.42 * open;
      S.chain([[s * 17, y, 46], [x, y, 46]], 1, 1, BR.map(() => MT[0]));
      S.xf(Rax(0, 1, 0, a), [x, y, 46]);
      S.chain([[x, y, 46], [x, y, 43]], 0.8, 0.8, MT);
      S.cyl(x, y, 36, 42, 4.4, 2.8, GD);
      S.ell(x, y, 42, 2.8, 2.8, 2, GD);
      S.cyl(x, y, 34.8, 36.4, 5.4, 5.4, GDd);
      S.ell(x, y, 34, 1.5, 1.5, 1.5, GDd);
      S.xf();
      if (open === 1 && t % 8 < 4) {
        const q = S.proj([x, y, 36]);
        S.dot(q[0] + s * 6, q[1] - 2, GD[2]); S.dot(q[0] + s * 7, q[1] - 3, GD[2]); S.dot(q[0] + s * 6, q[1] + 3, GD[2]); S.dot(q[0] + s * 7, q[1] + 4, GD[2]);
      }
    }
    // 音符
    if (open === 1) for (let i = 0; i < 2; i++) {
      const k = ((t * 2 + i * 24) % 48) / 48;
      const q = S.proj(i ? [22, -6, 6 + k * 16] : [-10, 24, 6 + k * 16]);
      const x = q[0] + Math.round(Math.sin(k * 6) * 2), y = q[1], c = hex(i ? "#7340b8" : "#d0506c");
      S.dot(x, y, c); S.dot(x + 1, y, c); S.dot(x, y + 1, c); S.dot(x + 1, y + 1, c);
      for (let n = 1; n < 5; n++) S.dot(x + 2, y + 1 - n, c);
      S.dot(x + 3, y - 3, c);
    }
    if (t < 6) S.spark([-4, 13, 48], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return karakuri_clock_tower_iso;
},
function(){
const revolving_door_iso = (() => {
  // 回転ドア　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  // 画面上の点・線・小さな絵柄と、立体の点が画面のどこに写るかを求める補助
  const C = h => pack(rgb(h));
  const TAU = Math.PI * 2;
  const scr = (x, y, z) => [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z))];
  S.dot = (x, y, c) => S.spark(Math.round(x), Math.round(y), 0, c);
  S.line = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  };
  S.icon = (x, y, rows, c, o) => {
    const each = fn => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") fn(Math.round(x) + i, Math.round(y) + j); });
    each((a, b) => { S.dot(a - 1, b, o || OUT); S.dot(a + 1, b, o || OUT); S.dot(a, b - 1, o || OUT); S.dot(a, b + 1, o || OUT); });
    each((a, b) => S.dot(a, b, c));
  };

const OX = 40, OY = 57;

const gold = ramp("#f4b62c", 0.55), goldHi = ramp("#ffe27a", 0.4), goldDk = ramp("#b9781c", 0.55);
const stone = ramp("#a9a4bc", 0.55), mat = ramp("#a83a4c", 0.5);
const glass = flat("#7cc4e4"), glassHi = flat("#d6f6ff"), shine = flat("#ffffff"), glassDk = flat("#4f88b4");

K = 0.94;
function build(t, S) {
  S.cyl(0, 0, -4, 0, 22, 22, stone);
  S.cyl(0, 0, 0, 1, 18, 18, mat, (x, y) => (Math.hypot(x, y) > 15.5 ? gold : mat));
  // 奥の透明な円筒：支柱と反射の筋
  for (const deg of [150, 195, 240, 285, 330]) {
    const a = deg * Math.PI / 180;
    S.cyl(Math.cos(a) * 19, Math.sin(a) * 19, 0, 32, 1.1, 1.1, goldDk);
  }
  for (const deg of [172, 178, 262]) {
    const a = deg * Math.PI / 180;
    S.cyl(Math.cos(a) * 19, Math.sin(a) * 19, 7, 26, 0.8, 0.8, deg === 178 ? glassHi : glass);
  }
  const rot = t / N * Math.PI;
  for (let i = 0; i < 4; i++) {
    S.xf(Rz(rot + i * Math.PI / 2 + 0.25));
    S.box(9, 0, 16.5, 8.5, 0.8, 14.5, gold, (x, y, z) => {
      if (z > 28.8 || z < 4.2 || x > 15.6 || x < 2) return gold;
      if (x > 11.5 && x < 13.6 && z > 12 && z < 21) return goldHi;
      const s = (x + z + 48 - t) % 16;
      return s < 1.6 ? shine : s < 4 ? glassHi : z < 12 ? glassDk : glass;
    });
  }
  S.xf(null);
  S.cyl(0, 0, 0, 34, 1.8, 1.8, gold);
  for (const deg of [-12, 102]) {
    const a = deg * Math.PI / 180;
    S.cyl(Math.cos(a) * 20, Math.sin(a) * 20, 0, 33, 1.5, 1.5, gold);
  }
  // 金の丸い天蓋
  S.cyl(0, 0, 32, 37, 21, 21, gold, (x, y, z, nx, ny, nz) => {
    if (nz > 0.5) return goldDk;
    if (z > 35.6 || z < 33.2) return goldHi;
    const i = Math.floor((Math.atan2(y, x) + Math.PI) * 7);
    return z > 33.6 && z < 35 && i % 3 === 0 ? ((i + Math.floor(t / 4)) % 2 ? shine : goldHi) : gold;
  });
  S.ell(0, 0, 37, 17, 17, 9, gold, (x, y, z) => {
    if (z < 37) return goldDk;
    const a = Math.atan2(y, x);
    return Math.abs(((a * 4 / Math.PI + 16) % 1) - 0.5) < 0.07 ? goldDk : gold;
  });
  S.ell(0, 0, 47.5, 3, 3, 3, goldHi);
  const u = (t % 24) / 24;
  const p = S.proj(21 * Math.cos(1.9 - u * 2), 21 * Math.sin(1.9 - u * 2), 35);
  S.spark(p[0], p[1], t % 24 < 8 ? 2 : 1, WHITE, C("#fff6c8"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return revolving_door_iso;
},
function(){
const playground_spring_rider_iso = (() => {
  // スプリング遊具　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  // 画面上の点・線・小さな絵柄と、立体の点が画面のどこに写るかを求める補助
  const C = h => pack(rgb(h));
  const TAU = Math.PI * 2;
  const scr = (x, y, z) => [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z))];
  S.dot = (x, y, c) => S.spark(Math.round(x), Math.round(y), 0, c);
  S.line = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  };
  S.icon = (x, y, rows, c, o) => {
    const each = fn => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") fn(Math.round(x) + i, Math.round(y) + j); });
    each((a, b) => { S.dot(a - 1, b, o || OUT); S.dot(a + 1, b, o || OUT); S.dot(a, b - 1, o || OUT); S.dot(a, b + 1, o || OUT); });
    each((a, b) => S.dot(a, b, c));
  };

const OX = 39, OY = 58;

const yel = ramp("#ffc62e", 0.55), orange = ramp("#e8861e", 0.55), snout = ramp("#ffdf9a", 0.45);
const red = ramp("#e0363c", 0.55), silver = ramp("#ccd3ea", 0.6), steel = ramp("#8a90ae", 0.55);
const blue = ramp("#2f6fd0", 0.5), ground = ramp("#8a86a4", 0.5), dark = flat("#251728"), white = flat("#ffffff"), pink = flat("#ff7a5a");

K = 0.86;
function build(t, S) {
  const ph = t / N * TAU;
  const a = 0.17 * Math.sin(ph * 2), hop = 1.4 * Math.sin(ph * 4);
  S.cyl(0, 0, -3, 0, 15, 14, ground);
  S.cyl(0, 0, 0, 2, 10, 10, steel);
  // 太い銀のばね（上ほど大きくしなる）
  const top = 20 + hop, bend = Math.sin(a) * 12;
  const coil = [];
  for (let i = 0; i <= 90; i++) {
    const u = i / 90, g = u * TAU * 3.5;
    coil.push([Math.cos(g) * 7.5 + bend * u * u, Math.sin(g) * 7.5, 3 + (top - 3) * u]);
  }
  S.chain(coil, 2, 2, silver, null, 1.5);
  S.cyl(bend, 0, top, top + 3, 8, 8, steel);
  // 動物形の座席（前後に揺れる）
  S.xf(Ry(a), [0, 0, top], [bend, 0, hop]);
  const z = 30;
  S.ell(-2, 0, z, 16, 9, 8.5, yel);
  S.chain([[9, 0, z + 2], [12, 0, z + 11]], 6.5, 5.5, yel);
  S.ell(13, 0, z + 14, 9, 7.5, 8, yel, (x, y, zz) => (Math.hypot(x - 14, zz - z - 12) < 2.2 && y > 4 ? pink : yel));
  S.ell(20.5, 0, z + 11.5, 5, 5, 4, snout);
  for (const s of [-1, 1]) {
    S.ell(9, s * 4.5, z + 22, 2.6, 2.2, 4.5, orange);
    S.ell(18.5, s * 5.2, z + 16.5, 2, 1.6, 2.4, dark);
  }
  S.ell(19, 6.6, z + 17.6, 0.9, 0.9, 0.9, white);
  S.ell(24.8, 1.8, z + 12.5, 1.2, 1.2, 1.2, dark);
  for (let k = 0; k < 4; k++) S.ell(6 - k * 1.2, 0, z + 20 - k * 4, 3.2, 3, 3.2, orange);
  S.chain([[-16, 0, z + 1], [-20, 0, z + 6], [-19, 0, z + 11]], 3.2, 1.8, orange);
  // 赤い鞍・握り棒・足掛け
  S.ell(-4, 0, z + 6.5, 8.5, 7, 3.4, red);
  S.chain([[6, -10, z + 9], [6, 10, z + 9]], 1.3, 1.3, silver);
  S.ell(6, -10.5, z + 9, 2.4, 2.4, 2.4, red);
  S.ell(6, 10.5, z + 9, 2.4, 2.4, 2.4, red);
  S.chain([[2, -12, z - 6], [2, 12, z - 6]], 1.4, 1.4, silver);
  S.ell(2, 12.5, z - 6, 2.2, 2.2, 2.2, blue);
  S.ell(2, -12.5, z - 6, 2.2, 2.2, 2.2, blue);
  S.xf(null);
  if (Math.abs(a) > 0.12) {
    const s = a > 0 ? -1 : 1;
    for (let k = 0; k < 3; k++) S.line(39 + s * 28, 30 + k * 6 + s * 4, 39 + s * 33, 28 + k * 6 + s * 4, C("#8fa4d8"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return playground_spring_rider_iso;
},
function(){
const daruma_tumbler_iso = (() => {
  // 起き上がりこぼし　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 78, N = 48;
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
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  // 画面上の点・線・小さな絵柄と、立体の点が画面のどこに写るかを求める補助
  const C = h => pack(rgb(h));
  const TAU = Math.PI * 2;
  const scr = (x, y, z) => [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z))];
  S.dot = (x, y, c) => S.spark(Math.round(x), Math.round(y), 0, c);
  S.line = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  };
  S.icon = (x, y, rows, c, o) => {
    const each = fn => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") fn(Math.round(x) + i, Math.round(y) + j); });
    each((a, b) => { S.dot(a - 1, b, o || OUT); S.dot(a + 1, b, o || OUT); S.dot(a, b - 1, o || OUT); S.dot(a, b + 1, o || OUT); });
    each((a, b) => S.dot(a, b, c));
  };

const OX = 37, OY = 56;

const red = ramp("#dc2c38", 0.55), white = ramp("#f8ece6", 0.45), goldR = ramp("#ffd23c", 0.45), skin = ramp("#ffe8d4", 0.3);
const ink = flat("#251728"), cheek = flat("#ff8f86"), lip = flat("#a81830"), rim = flat("#e8a825"), shine = flat("#ffc0b0");
const floor = ramp("#8a86a4", 0.45);
const PHI = 64 * Math.PI / 180, FX = Math.cos(PHI), FY = Math.sin(PHI);

K = 0.93;
function build(t, S) {
  const a = t < 10 ? 0.62 * Math.sin(t / 10 * Math.PI / 2) : 0.62 * Math.exp(-(t - 10) / 15) * Math.cos((t - 10) * 0.33) * Math.min(1, (47 - t) / 6);
  S.cyl(0, 0, -3, -1.5, 14, 14, floor);
  const roll = a * 8;
  S.xf(Rax(1, 1, 0, a), [0, 0, 14], [roll * 0.7, -roll * 0.7, 0]);
  const uv = (x, y, z, cz) => [x * FY - y * FX, z - cz, x * FX + y * FY];
  // 丸い底：赤・金の帯・白
  S.ell(0, 0, 14, 17, 17, 15.5, red, (x, y, z) => {
    const [u, v, w] = uv(x, y, z, 13);
    if (w > 0) {
      const d = Math.hypot(u, v * 1.05);
      if (d < 2.4) return red;
      if (d < 4.4) return goldR;
      if (d < 6.4) return red;
      if (d < 7.6) return goldR;
    }
    if (z > 18) return red;
    if (z > 15.5) return goldR;
    return white;
  });
  S.ell(0, 0, 31, 13, 13, 12, red, (x, y, z) => {
    const [u, v, w] = uv(x, y, z, 31);
    if (w > 0) {
      const d = (u / 10) ** 2 + ((v + 0.5) / 8.4) ** 2;
      if (d < 1) {
        const au = Math.abs(u);
        // にっこり閉じた目・まゆ・ほっぺ・口
        if (Math.abs(v - (1.6 - (au - 4.4) * (au - 4.4) * 0.34)) < 0.75 && au > 2 && au < 7) return ink;
        if (Math.abs(v - (5 - (au - 4.6) * (au - 4.6) * 0.16)) < 0.65 && au > 1.8 && au < 7.6) return ink;
        if (((au - 6.4) / 2.1) ** 2 + ((v + 2) / 1.6) ** 2 < 1) return cheek;
        if (Math.abs(v - (-4.6 + u * u * 0.14)) < 0.85 && au < 3.8) return lip;
        return skin;
      }
      if (d < 1.3) return rim;
    }
    if (Math.hypot(u + 6, v - 7) < 2.2 && w > 0) return shine;
    return red;
  });
  S.xf(null);
  if (t >= 7 && t < 17) {
    S.line(68, 24, 72, 29, C("#8fa4d8"));
    S.line(65, 18, 67, 20, C("#8fa4d8"));
  }
  if (t > 36 || t < 3) S.spark(64, 18, t % 4 < 2 ? 2 : 3, C("#ffd84a"), C("#e8a825"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return daruma_tumbler_iso;
},
function(){
const pikopiko_hammer_iso = (() => {
  // ピコピコハンマー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  // 画面上の点・線・小さな絵柄と、立体の点が画面のどこに写るかを求める補助
  const C = h => pack(rgb(h));
  const TAU = Math.PI * 2;
  const scr = (x, y, z) => [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z))];
  S.dot = (x, y, c) => S.spark(Math.round(x), Math.round(y), 0, c);
  S.line = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  };
  S.icon = (x, y, rows, c, o) => {
    const each = fn => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") fn(Math.round(x) + i, Math.round(y) + j); });
    each((a, b) => { S.dot(a - 1, b, o || OUT); S.dot(a + 1, b, o || OUT); S.dot(a, b - 1, o || OUT); S.dot(a, b + 1, o || OUT); });
    each((a, b) => S.dot(a, b, c));
  };

const OX = 40, OY = 56;

const red = ramp("#ee3c40", 0.55), redDk = ramp("#a81830", 0.5), redHi = ramp("#ff6a58", 0.5);
const yel = ramp("#ffc41e", 0.55), yelDk = ramp("#d8900c", 0.5);

K = 0.92;
function build(t, S) {
  const ease = x => x * x * (3 - 2 * x);
  let s = 0;
  if (t >= 16 && t < 23) s = ((t - 16) / 7) ** 2;
  else if (t >= 23 && t < 32) s = 1;
  else if (t >= 32 && t < 44) s = 1 - ease((t - 32) / 12);
  const a = -0.12 - s * 0.98 + (t < 16 ? 0.14 * Math.sin(t / 16 * Math.PI) : 0);
  const sq = t >= 23 && t < 32 ? Math.max(0, 1 - (t - 23) / 7) : 0;
  const bx = 12, bz = 4;
  S.xf(Ry(a), [bx, 0, bz]);
  S.cyl(bx, 0, bz, bz + 28, 3.2, 3.2, yel, (x, y, z) => (z < bz + 14 && Math.floor(z) % 4 === 0 ? yelDk : yel));
  S.ell(bx, 0, bz, 4.6, 4.6, 2.6, yelDk);
  const hz = bz + 32, f = 1 - sq * 0.3, r = 1 + sq * 0.18;
  for (let k = -4; k <= 4; k++) {
    const big = (k + 4) % 2 === 0;
    S.ell(bx + k * 2.5 * f, 0, hz, 1.9 * f, (big ? 9.6 : 7.4) * r, (big ? 9.6 : 7.4) * r, big ? red : redDk);
  }
  for (const sg of [-1, 1]) {
    S.ell(bx + sg * 12.5 * f, 0, hz, 3.6, 10.6 * r, 10.6 * r, redHi, (x, y, z) => (Math.hypot(y, z - hz) < 4 ? red : redHi));
  }
  S.ell(bx, 0, hz, 3.6, 10.2 * r, 10.2 * r, yel);
  S.xf(null);
  if (t >= 23 && t < 34) {
    const k = t - 23;
    const star = ["...#...", "..###..", "#######", ".#####.", "..###..", ".##.##.", "##...##"];
    const y = C("#ffe24a"), o = C("#b4641e");
    S.icon(7 - Math.min(3, k * 0.4), 34 - Math.min(8, k), star, y, o);
    S.icon(31 + Math.min(4, k * 0.5), 68, ["..#..", ".###.", "#####", ".###.", ".#.#."], y, o);
    S.icon(5, 55 - Math.floor(k * 0.4), ["..#..", "..#..", "#####", "..#..", "..#.."], y, o);
    const b = C("#4a78d8");
    for (const q of [[13, 45, 8, 42], [9, 66, 5, 69], [27, 41, 26, 36], [34, 45, 37, 41]]) { S.line(q[0], q[1], q[2], q[3], b); }
  } else if (t >= 18 && t < 23) {
    for (let k = 0; k < 3; k++) S.line(44 + k * 6, 10 + k * 5, 52 + k * 5, 15 + k * 6, C("#8fa4d8"));
  }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pikopiko_hammer_iso;
},
function(){
const pin_art_toy_iso = (() => {
  // ピンアート盤　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48;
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
    const b = rgb(h), d = dk || 0.58;
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  function dseg(x, y, ax, ay, bx, by) { // 点と線分の距離（模様の線を描くのに使う）
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let k = ((x - ax) * dx + (y - ay) * dy) / l2; k = k < 0 ? 0 : k > 1 ? 1 : k;
    return Math.hypot(ax + k * dx - x, ay + k * dy - y);
  }
  const OUT = pack([37, 23, 40]), WHITE = pack([255, 255, 255]);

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
  const YAW = Rz(-Math.PI / 4); // 部品の「正面」を画面手前（右下方向）へ向ける

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], sparks = [], curM = null, curT = null, tNow = 0, K = 1; // K=画面への拡大率
  function bounds(pts) {
    let a = 1e9, b = 1e9, c = 1e9, d = -1e9, e = -1e9, f = -1e9;
    for (const p of pts) {
      if (p[0] < a) a = p[0]; if (p[0] > d) d = p[0];
      if (p[1] < b) b = p[1]; if (p[1] > e) e = p[1];
      if (p[2] < c) c = p[2]; if (p[2] > f) f = p[2];
    }
    const cc = [(a + d) / 2, (b + e) / 2, (c + f) / 2];
    return [cc, Math.hypot(d - a, e - b, f - c) / 2];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    if (curM) {
      const c = o.c, m = curM, t = curT;
      o.bc = [m[0] * c[0] + m[1] * c[1] + m[2] * c[2] + t[0], m[3] * c[0] + m[4] * c[1] + m[5] * c[2] + t[1], m[6] * c[0] + m[7] * c[1] + m[8] * c[2] + t[2]];
    } else o.bc = o.c;
    prims.push(o);
  }
  function polyPlanes(pts, ax) { // 凸多角形(反時計回り)を2軸平面に取り、平面の法線を作る
    const out = [], n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i], q = pts[(i + 1) % n];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : [a, 0, b, d]);
    }
    return out;
  }
  const S = {
    // 位置合わせ：world = M * local + t（pivotを中心に回すときは pivot と平行移動 T を渡す）
    xf(M, pivot, T, rest) { // rest：回す前の置き方（YAWなど）。pivotはその置き方での部品座標
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0], R = rest || [1, 0, 0, 0, 1, 0, 0, 0, 1];
      curM = M;
      curT = [R[0] * p[0] + R[1] * p[1] + R[2] * p[2] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], R[3] * p[0] + R[4] * p[1] + R[5] * p[2] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], R[6] * p[0] + R[7] * p[1] + R[8] * p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    pl(planes, pts, mat, pat) { // 凸多面体（面の集合）
      const [c, r] = bounds(pts);
      add(0, { pl: planes.flat(), c, r, mat, pat });
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, -(cx - hx), 0, 1, 0, cy + hy, 0, -1, 0, -(cy - hy), 0, 0, 1, cz + hz, 0, 0, -1, -(cz - hz)];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 真上に伸びる多角柱（pts は xy の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]);
      const [c, r] = bounds(pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    fpr(y0, y1, pts, mat, pat) { // 奥行き方向(y)に伸びる板（pts は xz の凸多角形・反時計回り）
      const pl = polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]);
      const [c, r] = bounds(pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])));
      add(0, { pl: pl.flat(), c, r, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { // 楕円体（球）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    spark(x, y, r, c1, c2) { sparks.push([x, y, r, c1 || WHITE, c2 || c1 || WHITE]); },
    proj(x, y, z) { // 部品の座標から画面上の位置を求める（きらめきの位置合わせ用）
      let X = x, Y = y, Z = z;
      if (curM) { const m = curM, t = curT; X = m[0] * x + m[1] * y + m[2] * z + t[0]; Y = m[3] * x + m[4] * y + m[5] * z + t[1]; Z = m[6] * x + m[7] * y + m[8] * z + t[2]; }
      return [Math.round(OX + K * (X - Y)), Math.round(OY + K * ((X + Y) * 0.5 - Z))];
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（縄・ひも・しっぽ用）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, Array.isArray(mat[0]) ? mat[j % mat.length] : mat, pat);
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
    prims = []; sparks = []; curM = null; curT = null; tNow = t;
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
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i];
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d + 7) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d + 7) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d + 7) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d + 7)) {
          px[i] = lin[i];
        } else px[i] = col[i];
      }
    }
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) continue;
        px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
      }
    }
    for (const q of sparks) {
      const r = q[2];
      for (let k = -r; k <= r; k++) {
        for (const [x, y] of [[q[0] + k, q[1]], [q[0], q[1] + k]]) {
          if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = Math.abs(k) === r && r > 1 ? q[4] : q[3];
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }


  // 画面上の点・線・小さな絵柄と、立体の点が画面のどこに写るかを求める補助
  const C = h => pack(rgb(h));
  const TAU = Math.PI * 2;
  const scr = (x, y, z) => [Math.floor(OX + K * (x - y)), Math.floor(OY + K * ((x + y) * 0.5 - z))];
  S.dot = (x, y, c) => S.spark(Math.round(x), Math.round(y), 0, c);
  S.line = (x0, y0, x1, y1, c) => {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) S.dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  };
  S.icon = (x, y, rows, c, o) => {
    const each = fn => rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === "#") fn(Math.round(x) + i, Math.round(y) + j); });
    each((a, b) => { S.dot(a - 1, b, o || OUT); S.dot(a + 1, b, o || OUT); S.dot(a, b - 1, o || OUT); S.dot(a, b + 1, o || OUT); });
    each((a, b) => S.dot(a, b, c));
  };

const OX = 40, OY = 46;

const frame = ramp("#8fd0e8", 0.5), frameHi = ramp("#d8f4ff", 0.35), frameDk = ramp("#4f93bd", 0.55);
const board = ramp("#3a3d5c", 0.45), pinMid = ramp("#8a92bc", 0.5), pinLo = ramp("#5f6590", 0.55), corner = ramp("#c2cae4", 0.5);
const tipHi = flat("#ffffff"), tipMid = flat("#7a80a8"), tipLo = flat("#565c84");
const hand = [
  "..............",
  "......##......",
  "...##.##.##...",
  "...##.##.##...",
  "...##.##.##.##",
  "...##.##.##.##",
  "...##.##.##.##",
  "...###########",
  "##.###########",
  "###.##########",
  ".#############",
  "..###########.",
  "....########..",
  "....########.."
];

K = 0.86;
function build(t, S) {
  const ph = t / N * TAU;
  const amp = 0.62 + 0.38 * Math.cos(ph);
  const H = 20;
  // 脚と盤
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    S.box(sx * 17.5, sy * 17.5, -7, 2.5, 2.5, 5, frameDk);
  }
  S.box(0, 0, 0, 19, 19, 2, frame, (x, y, z, nx, ny, nz) => (nz > 0.5 ? board : frame));
  for (const s of [-1, 1]) {
    S.box(0, s * 19, 2.5, 20, 1.2, 2, frame, (x, y, z, nx, ny, nz) => (nz > 0.5 ? frameHi : frame));
    S.box(s * 19, 0, 2.5, 1.2, 20, 2, frame, (x, y, z, nx, ny, nz) => (nz > 0.5 ? frameHi : frame));
  }
  for (let j = 0; j < 14; j++) {
    for (let i = 0; i < 14; i++) {
      const x = -16.2 + i * 2.5, y = -16.2 + j * 2.5;
      const on = hand[j][i] === "#" && amp > 0.3 - 0.01 * j;
      const rip = 0.5 + 0.5 * Math.sin(Math.hypot(x, y) * 0.34 - ph * 3);
      const h = on ? 3.5 + amp * 6 + rip * 0.6 : 0.6 + rip * 1.2;
      const r = on ? pinMid : pinLo, tip = on ? tipHi : rip > 0.7 ? tipMid : tipLo;
      S.cyl(x, y, 2, 2 + h, 1.15, 1.15, r, (a, b, c, nx, ny, nz) => (nz > 0.5 ? tip : r));
    }
  }
  // 透明な枠の四隅の柱と上の縁
  for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1]]) S.cyl(sx * 19, sy * 19, 3, H, 1.3, 1.3, corner);
  const gl = C("#8fd0e8"), hi = C("#eafcff");
  const A = S.proj(-19, -19, H), B = S.proj(19, -19, H), D = S.proj(-19, 19, H);
  S.line(A[0], A[1], B[0], B[1], gl);
  S.line(A[0], A[1], D[0], D[1], gl);
  for (const q of [A, B, D]) S.spark(q[0], q[1], 1, hi, C("#4f93bd"));
  const u = (t % 24) / 24;
  const p = S.proj(19.5, 14 - u * 28, 3);
  S.spark(p[0], p[1], t % 24 < 12 ? 2 : 1, WHITE, C("#d8f4ff"));
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pin_art_toy_iso;
}
]);
