window.pixelBatch("4151-iso",[
function(){
const indian_sari_iso = (() => {
  // サリー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 32, OY = 65, K = 0.875;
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

  const MG = ramp("#c4208a"), MGd = ramp("#93146a"), GD = ramp("#ffc436", 0.5), PU = ramp("#7340b8");
  const SK = ramp("#eeab7e", 0.45), HR = ramp("#33203a", 0.5), DK = flat("#2a1420"), RED = flat("#d02432");

  function build(t, ph) {
    const yaw = Rax(0, 0, 1, -0.45), w = Math.sin(ph);
    S.xf(yaw);
    // 後ろへなびく垂れ布
    const A = [], B = [];
    for (let i = 0; i <= 5; i++) {
      const s = i / 5, wave = Math.sin(ph - i * 1.2) * 2.6 * s;
      A.push([7 + 17 * s, -4 - 5 * s + wave, 43 - 14 * s + wave]);
      B.push([6 + 13 * s, -4 - 5 * s + wave, 31 - 19 * s + wave * 0.6]);
    }
    S.ribbon(A, B, 1.4, i => (i % 2 ? MGd : MG));
    for (let i = 0; i < 5; i++) {
      S.line3(A[i], A[i + 1], GD[3], true);
      S.line3(B[i], B[i + 1], GD[2]);
    }
    S.line3(A[5], B[5], GD[3], true);
    // 巻きスカート
    S.cyl(0, 0, 0, 29, 15.5, 7.2, MG, (x, y, z) => {
      if (z < 3.6) return GD;
      if (z < 5) return MGd;
      const a = Math.atan2(y, x);
      if (z > 6.5 && z < 9 && Math.cos(a * 14) > 0.72) return GD;
      return Math.sin(a * 13) > 0.45 ? MGd : MG;
    });
    S.cyl(0, 0, 28.5, 32, 6.6, 6.4, SK);
    // 上衣と肩から斜めに掛けた布
    S.ell(0, 0, 37.5, 8.6, 6.8, 7.6, PU, (x, y, z) => {
      const v = z - 37.5 - x * 0.85;
      if (Math.abs(v) < 3.6) return MG;
      if (Math.abs(v) < 5) return GD;
      return PU;
    });
    S.chain([[8, 0, 41], [11.5, 3, 33], [5, 8.5, 31]], 2.3, 1.8, SK);
    S.chain([[-8, 0, 41], [-12, 1, 32], [-10.5, 4.5, 24]], 2.3, 1.8, SK);
    S.ell(7, 7.2, 31.4, 2.1, 2.1, 1.6, GD);
    S.ell(-10.8, 3.8, 26.4, 2.3, 2.3, 1.3, GD);
    S.cyl(0, 0, 43, 46, 2.6, 2.6, SK);
    // 頭
    S.ell(0, 0, 51.5, 7.8, 7.8, 8, SK);
    S.ell(0, -1.2, 52.4, 8.8, 8.8, 8.6, HR, (x, y, z) => (y > 2.2 && z < 56.4 - Math.abs(x) * 0.15 ? null : HR));
    S.ell(-1, -8.5, 55.5, 4.8, 4.6, 4.6, HR);
    S.ell(-1, -8.5, 55.5, 5.1, 5, 1.4, GD);
    const blink = t === 30 || t === 31;
    for (const s of [-1, 1]) {
      S.ell(s * 3.2, 7.2, 51.6, 1.1, 1, blink ? 0.4 : 1.6, DK);
      S.ell(s * 7.9, 1, 48.2, 1.1, 1.1, 2, GD);
    }
    S.ell(0, 7.4, 55.2, 0.9, 0.9, 0.9, RED);
    S.ell(0, 7, 47.6, 1.7, 0.9, 0.8, RED);
    // 金の飾りが順に光る
    const gl = [[24, -9, 29], [9, 12, 3], [19, -9, 12], [-10, 11, 3], [2, 7, 40], [13, 7, 3]];
    const k = (t / 8) | 0;
    if (t % 8 < 5) S.spark(gl[k], t % 8 === 2 ? 3 : 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return indian_sari_iso;
},
function(){
const tailcoat_iso = (() => {
  // 燕尾服　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 59, K = 1;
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

  const BK = ramp("#343050", 0.6), SAT = ramp("#57527a", 0.55), WH = ramp("#e8ecf8", 0.45), WHd = ramp("#c2c9e0", 0.45);
  const RD = ramp("#d02432"), GR = ramp("#35994a"), GD = ramp("#ffc436");

  function build(t, ph) {
    S.xf(Rax(0, 0, 1, -0.3));
    // 長い尾
    for (const s of [-1, 1]) {
      const A = [], B = [];
      for (let i = 0; i <= 3; i++) {
        const k = i / 3, o = Math.sin(ph - (s < 0 ? 0 : 1) - i * 0.5) * 3.4 * k;
        A.push([s * (0.5 + 9 * k * k) + o, -3 - 2 * k + o * 0.6, 22 - 34 * k]);
        B.push([s * (12.5 - 0.5 * k) + o, -3 - 2 * k + o * 0.6, 22 - 31 * k]);
      }
      S.ribbon(A, B, 2.2, s < 0 ? BK : SAT);
    }
    // 胴：正面に白シャツと襟
    S.fpr(-6, 6, [[-8, 47], [8, 47], [15.5, 42], [11, 19], [-11, 19], [-15.5, 42]], BK, (x, y, z, nx, ny) => {
      if (ny < 0.9) return BK;
      const v = (z - 24) * 0.36, ax = Math.abs(x);
      if (z > 24 && ax < v) return ax > v - 1.3 ? WHd : WH;
      if (z > 23 && ax < v + 3.6) return z > 39 && z < 40.6 ? BK : SAT;
      return BK;
    });
    S.cyl(0, 0, 46, 49.5, 4.4, 3.8, WH);
    // 袖と袖口
    for (const s of [-1, 1]) {
      const sw = Math.sin(ph - (s < 0 ? 0 : 1)) * 0.8;
      S.chain([[s * 13, 0, 42], [s * 18.5, 0.5, 32], [s * 18 + sw, 2.5, 22]], 4.2, 3.4, BK);
      S.cyl(s * 18 + sw, 2.6, 18, 21.5, 3.2, 3.4, WH);
    }
    // 蝶結び
    S.fpr(5.5, 8, [[-7, 47.5], [-7, 41], [-0.5, 44.2]], WH);
    S.fpr(5.5, 8, [[7, 47.5], [7, 41], [0.5, 44.2]], WHd);
    S.box(0, 7.2, 44.2, 1.6, 1.4, 1.8, WH);
    for (const s of [-1, 1]) {
      const ink = hex("#4a4668");
      S.line3([s * 7.4, 8.4, 47.8], [s * 1.4, 8.4, 45.4], ink, true);
      S.line3([s * 7.4, 8.4, 40.6], [s * 1.4, 8.4, 43], ink, true);
      S.line3([s * 7.4, 8.4, 47.8], [s * 7.4, 8.4, 40.6], ink, true);
      S.line3([s * 1.8, 8.8, 46], [s * 1.8, 8.8, 42.4], ink, true);
    }
    // 胸の赤い花
    S.ell(-8.6, 6.6, 34.6, 2.6, 1, 1.5, GR);
    for (let k = 0; k < 5; k++) S.ell(-8 + Math.cos(k * 1.257 + 1.57) * 2.2, 7, 37.6 + Math.sin(k * 1.257 + 1.57) * 2.2, 2, 1.6, 2, RD);
    S.ell(-8, 8.2, 37.6, 1.2, 1.2, 1.2, flat("#6e0f1e"));
    // ボタン
    const bt = [[-4.6, 6.6, 27], [4.6, 6.6, 27], [-4.6, 6.6, 21.5], [4.6, 6.6, 21.5]];
    for (const b of bt) S.ell(b[0], b[1], b[2], 1.6, 1.3, 1.6, GD);
    const k = (t / 12) | 0;
    if (t % 12 < 6) S.spark([bt[k][0], 8, bt[k][2] + 0.6], t % 12 === 2 || t % 12 === 3 ? 3 : 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tailcoat_iso;
},
function(){
const jinbei_wear_iso = (() => {
  // 甚平　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 60, K = 0.864;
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

  const NV = ramp("#2b3e78"), NVd = ramp("#1d2a56"), WH = ramp("#eef2ff", 0.4), WHd = ramp("#aab8e0", 0.4);

  function kasuri(x, y, z) { // 白いかすりの十字模様
    const row = Math.floor((z + 60) / 6.5), u = ((x + y * 0.9 + 66 + (row % 2) * 3.5) % 7) - 3.5, v = ((z + 60) % 6.5) - 3.25;
    return (Math.abs(u) < 0.6 && Math.abs(v) < 1.9) || (Math.abs(v) < 0.6 && Math.abs(u) < 1.9);
  }
  function build(t, ph) {
    const sw = Math.sin(ph) * 2.4, sw2 = Math.sin(ph - 1.2) * 2.4;
    const cloth = base => (x, y, z) => (kasuri(x, y, z) ? WHd : base);
    S.xf(Rax(0, 0, 1, -0.3));
    // 下衣
    for (const s of [-1, 1]) {
      S.fpr(-4.6, 4.2, [[s * 0.8, 20], [s * 11.5, 20], [s * 13.5 + sw2 * 0.5, 1], [s * 2.4 + sw2 * 0.5, 1]], NVd, (x, y, z) => (z < 3 ? NV : kasuri(x, y, z) ? WHd : NVd));
    }
    // 上衣：衿を重ねる
    S.fpr(-5.4, 5.4, [[-10, 46], [10, 46], [13 + sw * 0.4, 17], [-13 + sw * 0.4, 17]], NV, (x, y, z, nx, ny) => {
      if (ny > 0.9) {
        const inner = (z - 30) * 0.42;
        if (z > 30 && Math.abs(x - 0.5) < inner) return NVd;
        if (Math.abs(x - 0.5 + inner) < 2.2 && z > 17) return WH;
        if (z > 30 && Math.abs(x - 0.5 - inner) < 2.2) return WHd;
        if (z <= 30 && z > 17 && Math.abs(x + 0.5) < 1.1) return WHd;
      }
      if (z < 19) return NVd;
      return kasuri(x, y, z) ? WH : NV;
    });
    // 半袖
    S.fpr(-4, 4, [[-8, 46], [-22 - sw * 0.3, 39 + sw], [-20 - sw * 0.6, 28 + sw], [-9, 31]], NV, cloth(NV));
    S.fpr(-4, 4, [[8, 46], [22 + sw2 * 0.3, 39 - sw2], [20 + sw2 * 0.6, 28 - sw2], [9, 31]], NV, cloth(NV));
    S.line3([-20 - sw * 0.6, 4.2, 29 + sw], [-10, 4.2, 32], WHd[3]);
    S.line3([20 + sw2 * 0.6, 4.2, 29 - sw2], [10, 4.2, 32], WHd[3]);
    // 脇の結び紐
    const kx = 5.5, ky = 6.4, kz = 28;
    S.ell(kx - 2.8, ky, kz + 0.6, 2.8, 1.2, 1.8, WH);
    S.ell(kx + 2.8, ky, kz + 0.6, 2.8, 1.2, 1.8, WH);
    S.chain([[kx, ky, kz], [kx - 2 + sw * 0.7, ky + 1, kz - 11]], 1.1, 1, WH);
    S.chain([[kx, ky, kz], [kx + 3 + sw2 * 0.7, ky + 1, kz - 10]], 1.1, 1, WHd);
    S.ell(kx, ky + 0.6, kz, 1.8, 1.4, 1.8, WH);
    // 風
    const wind = [hex("#5fb4e0"), hex("#b4e8ff")];
    for (const [o0, x0, z0] of [[0, -30, 14], [24, 17, 48]]) {
      const o = (t + o0) % 24;
      if (o < 17) for (let i = 0; i < 9; i++) {
        const q = S.proj([x0 + o * 0.5, -x0 * 0.1, z0 + Math.sin(i * 0.8) * 1.2]);
        S.dot(q[0] + i, q[1], wind[i < 4 ? 0 : 1]);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jinbei_wear_iso;
},
function(){
const cats_cradle_iso = (() => {
  // あやとり　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.756;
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

  const SK = ramp("#f4b48a", 0.45), SKd = ramp("#e29c74", 0.45), BL = ramp("#3567c4"), GR = ramp("#35994a"), YARN = ramp("#e8242e", 0.45);

  function build(t, ph) {
    const a = [[[18, 16], [50, 16]], [[18, 46], [50, 46]], [[18, 16], [34, 34], [50, 46]], [[50, 16], [34, 34], [18, 46]], [[18, 26], [34, 16], [50, 26]], [[18, 36], [34, 46], [50, 36]]];
    const b = [[[18, 16], [50, 36]], [[18, 46], [50, 26]], [[18, 26], [34, 12], [50, 46]], [[50, 16], [34, 50], [18, 36]], [[18, 46], [34, 12], [50, 46]], [[18, 16], [34, 50], [50, 16]]];
    const ease = v => v * v * (3 - 2 * v);
    const m = t < 18 ? 0 : t < 24 ? ease((t - 17) / 7) : t < 42 ? 1 : 1 - ease((t - 41) / 7);
    const wig = m > 0 && m < 1 ? Math.sin(t * 2.1) * 1.4 : 0;
    const three = s => (s.length === 3 ? s : [s[0], [(s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2], s[1]]);
    for (const s of [-1, 1]) {
      // 腕と袖
      S.chain([[s * 34, 0, -8], [s * 29, 0, 8]], 5.6, 5, s < 0 ? SK : SKd);
      S.cyl(s * 34, 0, -12, -3, 7.4, 7, s < 0 ? BL : GR);
      // てのひら・指・親指
      S.ell(s * 27, 0, 16, 4.6, 11.5, 10, s < 0 ? SK : SKd);
      [-9, -3, 3, 9].forEach((y, i) => {
        const d = i % 2 ? wig : -wig;
        S.chain([[s * 27, y * 1.05, 21], [s * 25, y * 1.08, 28], [s * 21, y * 1.1, 31 + d]], 2.7, 2.3, s < 0 ? SK : SKd);
      });
      S.chain([[s * 26, 10, 12], [s * 23, 15, 17], [s * 19, 15.5, 23]], 3, 2.3, s < 0 ? SK : SKd);
    }
    // 赤い毛糸
    a.forEach((s0, i) => {
      const s = three(s0), e = three(b[i]);
      const pts = s.map((q, j) => {
        const u = q[0] + (e[j][0] - q[0]) * m, v = q[1] + (e[j][1] - q[1]) * m;
        return [(u - 34) * 1.3, (v - 31) * 0.78, j === 1 ? 31 + (i % 2 ? 4 : -2) : 33];
      });
      S.chain(pts, 0.85, 0.85, YARN, null, 0.75);
    });
    for (const s of [-1, 1]) for (const y of [-10, -3.3, 3.3, 10]) S.ell(s * 20.8, y, 33, 1.8, 1.8, 1.3, YARN);
    if (t >= 23 && t < 29) S.spark([0, -6, 46], t < 26 ? 3 : 2);
    if (t >= 47 || t < 5) S.spark([0, 8, 46], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return cats_cradle_iso;
},
function(){
const stilts_takeuma_iso = (() => {
  // 竹馬　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 73, K = 0.897;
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

  const BM = ramp("#8cc232"), BMh = ramp("#c4e45a"), BMd = ramp("#4f7c1e"), RD = ramp("#d8303a"), RP = ramp("#e8d4a0", 0.45);

  function build(t, ph) {
    [[-10, 10, 1], [10, -10, -1]].forEach(([x, y, s]) => {
      const u = Math.max(0, Math.sin(ph) * s), lift = u * 7;
      S.xf(Rax(1, -1, 0, u * 0.09 * s), [x, y, 0], [0, 0, lift]);
      const node = (lx, ly, lz) => {
        const k = (lz + 4) % 15;
        return k < 2 ? BMh : k < 3.4 ? BMd : BM;
      };
      S.cyl(x, y, 0, 60, 3.3, 3.3, BM, node);
      S.cyl(x, y, 60, 61.4, 3.5, 3.5, BMh, (lx, ly) => (Math.hypot(lx - x, ly - y) < 1.8 ? BMd : BMh));
      // 赤い足場と支え、縄
      S.spr(x - 2.4, x + 2.4, [[y + 2, 9], [y + 2, 17], [y + 11, 17]], RD);
      S.box(x, y + 7.5, 19.4, 3.8, 6.6, 2.4, RD);
      for (const z of [10, 15, 23]) S.cyl(x, y, z, z + 2, 3.8, 3.8, RP);
      S.xf();
      // 着地の砂ぼこり
      const k = (t + (s > 0 ? 24 : 0)) % 48;
      if (k < 10) for (const d of [-1, 1]) {
        const q = S.proj([x, y, 1]);
        S.puff(q[0] + d * (6 + k), q[1] - (k >> 1), k < 5 ? 2 : 1, hex("#f0dcb4"), hex("#a88a64"));
      }
    });
    if (t % 24 > 6 && t % 24 < 12) S.spark(t < 24 ? [10, -10, 52] : [-10, 10, 52], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stilts_takeuma_iso;
},
function(){
const ohajiki_marbles_iso = (() => {
  // おはじき　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 49, OY = 43, K = 0.693;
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

  const GD = ramp("#ffc436"), GR = ramp("#35b04a"), BL = ramp("#3c86e0"), RD = ramp("#e0303c"), WH = ramp("#ffffff", 0.3);
  const SK = ramp("#f0ac80", 0.45), NAIL = ramp("#ffd6cc", 0.4), SLV = ramp("#7340b8");

  function disc(x, y, base, s0, s1, turn) {
    S.ell(x, y, 3.6, 10.4, 10.4, 4, base, (lx, ly, lz, nx, ny, nz) => {
      const u = lx - x, v = ly - y;
      if (Math.hypot(u + 2.5, v - 4.5) < 1.7) return WH;
      if (nz > 0.4 && Math.hypot(u, v) < 7.6) {
        const k = v + u * 0.3 + Math.sin(u * 0.55 + turn) * 2.6;
        if (Math.abs(k) < 1.3) return s0;
        if (Math.abs(k - 3.8) < 0.8) return s1;
      }
      return base;
    });
  }
  function build(t, ph) {
    const ease = v => v * v * (3 - 2 * v);
    let slide = 0, push = 0;
    if (t >= 10 && t < 19) slide = Math.pow((t - 9) / 10, 0.7);
    else if (t >= 19 && t < 32) slide = 1;
    else if (t >= 32) slide = 1 - ease((t - 31) / 17);
    if (t >= 19 && t < 27) push = 1 - Math.pow(1 - (t - 18) / 9, 2);
    else if (t >= 27 && t < 32) push = 1;
    else if (t >= 32) push = 1 - ease((t - 31) / 17);
    disc(-21, -17, GD, RD, WH, 1);
    disc(21, 12, GR, WH, GD, 2.5);
    disc(2, -12 - push * 8, BL, GD, WH, 0.4);
    disc(2, 18 - slide * 9, RD, WH, GD, 3.6 + slide * 6);
    // 弾く指
    const pull = t < 7 ? t / 7 : t < 10 ? 1 : t < 12 ? -1 : t < 18 ? -(1 - (t - 12) / 6) : 0;
    const fx = 2, fy = 30 + pull * 3.6;
    // 手首・てのひら・伸ばした人差し指・親指・曲げた指
    S.chain([[-9, 47, 20], [-8, 45, 19]], 4.6, 4.6, SLV);
    S.chain([[-7, 43, 18], [-3, 40, 16]], 4.2, 5, SK);
    S.chain([[-1, 39, 16], [1.5, fy + 3, 13], [fx, fy, 5]], 2.7, 2.3, SK);
    S.chain([[-5, 39, 12], [-6, 33, 9], [-2, fy + 1, 4]], 2.6, 2.2, SK);
    S.chain([[1, 42, 15], [6, 39, 13], [7, 36, 8]], 2.5, 2.1, SK);
    S.chain([[-1, 44, 13], [4, 43, 11], [6, 41, 6]], 2.4, 2, SK);
    S.ell(fx + 0.8, fy - 0.4, 6.8, 1.6, 1.6, 1.1, NAIL);
    if (t >= 19 && t < 25) {
      const r = t - 18;
      S.spark([2, -1, 9], r < 3 ? 4 : 2);
      for (const d of [[1, 0.2], [-1, -0.2], [0.8, -0.8], [-0.8, 0.8]]) for (let k = 0; k < 2; k++) {
        S.dot3([2 + d[0] * (9 + r + k), -1 + d[1] * (9 + r + k), 8], GD[2]);
      }
    }
    if (t >= 10 && t < 17) for (let k = 0; k < 6; k++) S.dot3([-3, 22 - (t - 10) * 1.6 + k * 1.6, 7], hex("#9fb0d8"));
    if (t % 24 < 4) S.spark(t < 24 ? [-24, -14, 8] : [18, 15, 8], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ohajiki_marbles_iso;
},
function(){
const electric_coffee_mill_iso = (() => {
  // 電動コーヒーミル　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 64, K = 0.787;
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

  const BK = ramp("#3e3a56", 0.55), MT = ramp("#9aa3bc"), GL = ramp("#b4dcec", 0.3), WD = ramp("#8a4a24"), WDd = ramp("#643218"), GRD = ramp("#9a5a2c");

  function build(t, ph) {
    const run = t < 40, k = run ? t / 40 : 1 - (t - 40) / 8;
    const jx = run && t % 4 < 2 ? 0.7 : 0;
    const edge = hex("#e8faff"), edge2 = hex("#7fb4cc");
    S.xf(null, null, [jx, 0, 0]);
    S.box(0, 1, 2, 13.5, 13, 2, BK);
    S.box(0, -8, 13, 12.5, 4, 9.5, BK);
    // 透明な粉受け
    S.inside(true); S.cyl(0, 3, 4, 19, 8, 8.6, GL); S.inside(false);
    const h = 2 + k * 9;
    S.cyl(0, 3, 4, 4 + h * 0.6, 7.6, 7.6, GRD);
    S.ell(0, 3, 4 + h * 0.6, 7.2, 7.2, h * 0.45, GRD, (x, y, z) => (((x * 3 + y * 5 + z * 7) | 0) % 5 === 0 ? WD : GRD));
    if (run) for (let z = 22; z > 4 + h; z--) {
      const q = (z + t * 2) % 4;
      if (q < 3) { S.dot3([((z + t) % 3) - 1, 3, z], WD[3]); S.dot3([1 - ((z + t) % 2), 4, z], WD[2]); }
    }
    for (const [x, y] of [[-6, 9], [6.2, -2.6]]) S.line3([x, y, 4], [x * 1.05, y * 1.05, 19], edge);
    for (let i = 0; i < 24; i++) {
      const a = i * TAU / 24;
      S.line3([Math.cos(a) * 8.6, 3 + Math.sin(a) * 8.6, 19], [Math.cos(a + TAU / 24) * 8.6, 3 + Math.sin(a + TAU / 24) * 8.6, 19], edge2);
    }
    // モーター部
    S.box(0, 0, 30, 12.5, 12, 8, BK, (x, y, z, nx, ny) => (z > 35.6 ? MT : z > 34.4 ? BK : BK));
    S.box(-2, 12.2, 31, 7, 0.8, 2.4, MT);
    S.fpr(12, 14, ngon(8, 29, 3.6, 12), MT);
    S.line3([8, 14.2, 29], [9.8, 14.2, 31], BK[0], true);
    S.ell(-6, 13.2, 31, 1.2, 0.8, 1.2, flat(run ? "#6cff8a" : "#1f6a3a"));
    S.box(0, 0, 39.2, 10.5, 10, 1.2, MT);
    // 透明な豆ホッパー
    S.inside(true); S.frus(0, 0, 40.4, 58, 7.6, 7.2, 11.4, 10.8, GL); S.inside(false);
    const top = 41 + (1 - k) * 8 + 4;
    let i = 0;
    for (let z = 42.4; z < top; z += 3) for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++, i++) {
      const hw = 5 + (z - 42) * 0.16, hop = run && z + 3 >= top ? Math.sin(i * 2.3 + t * 1.3) * 1.2 : 0;
      const x = a * hw + Math.sin(i * 7) * 1.2, y = b * hw * 0.95 + Math.cos(i * 5) * 1.2;
      S.ell(x, y, z + hop, i % 2 ? 3 : 2.4, i % 2 ? 2.4 : 3, 2, i % 3 ? WD : WDd);
    }
    for (const [sx, sy] of [[-1, 1], [1, -1], [1, 1]]) S.line3([sx * 7.6, sy * 7.2, 40.4], [sx * 11.4, sy * 10.8, 58], edge, true);
    S.line3([-7, 8, 43], [-9.4, 10.2, 54], edge, true);
    S.box(0, 0, 59.6, 12.4, 11.8, 1.6, BK);
    S.cyl(0, 0, 61, 64, 4.6, 4, BK);
    S.xf();
    if (run && t % 4 < 2) for (const s of [-1, 1]) {
      const q = S.proj([s * 13, -s * 12, 30]);
      for (let n = 0; n < 4; n++) { S.dot(q[0] + s * (3 + n), q[1] - n * 0.6, MT[2]); S.dot(q[0] + s * (3 + n), q[1] + 6, MT[2]); }
    }
    if (t % 24 < 5) S.spark([-10, 12.6, 36], 2, MT[3]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return electric_coffee_mill_iso;
},
function(){
const handy_fan_iso = (() => {
  // ハンディ扇風機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 53, OY = 68, K = 0.946;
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

  const PK = ramp("#d98296"), PKl = ramp("#f2a9b6"), CY = ramp("#a6d6e8", 0.45), DKB = ramp("#4a5478", 0.5);

  function build(t, ph) {
    const cz = 43;
    S.cyl(0, 0, 0, 3.4, 8.4, 7.4, PK);
    S.cyl(0, 0, 3, 23, 4.8, 3.8, PK);
    S.ell(0, 4.2, 14, 1.8, 1.2, 3.4, PKl);
    S.cyl(0, 0, 22, 27, 3.4, 3.4, ramp("#b75a74"));
    // 丸い枠と奥の格子
    S.fpr(-4, -2.4, ngon(0, cz, 17, 24), DKB, (x, y, z) => (Math.hypot(x, z - cz) % 5 < 1.1 ? PK : DKB));
    // 三枚羽
    const ang = t * TAU / 16;
    for (let b = 0; b < 3; b++) {
      const a = ang + b * TAU / 3;
      const P = (r, d) => [r * Math.cos(a + d), cz + r * Math.sin(a + d)];
      S.fpr(-0.8, 0.6, [[0, cz], P(12, -0.32), P(14.5, 0.1), P(13, 0.55), P(8, 0.75)], CY);
      S.line3([Math.cos(a - 0.6) * 12, -1.6, cz + Math.sin(a - 0.6) * 12], [Math.cos(a - 1) * 12, -1.6, cz + Math.sin(a - 1) * 12], hex("#9cc4e8"));
    }
    const rim = [];
    for (let i = 0; i <= 36; i++) rim.push([18 * Math.cos(i * TAU / 36), 0, cz + 18 * Math.sin(i * TAU / 36)]);
    S.chain(rim, 2.4, 2.4, PK, null, 1.2);
    for (let k = 0; k < 6; k++) {
      const a = k * TAU / 6 + 0.25;
      S.line3([Math.cos(a) * 5, 3.4, cz + Math.sin(a) * 5], [Math.cos(a) * 17, 2.6, cz + Math.sin(a) * 17], PKl[3]);
    }
    S.ell(0, 3, cz, 5.2, 3, 5.2, PKl);
    S.ell(-1.4, 5.8, cz + 1.6, 1.4, 1, 1.4, flat("#ffffff"));
    // 前へ流れる風
    [[-11, 8, 0], [10, 6, 7], [-3, -11, 3], [13, -6, 11], [2, 14, 13]].forEach(([x, z, o]) => {
      const u = (t + o) % 16, y = 8 + u * 1.5;
      let prev = null;
      for (let k = 0; k <= 8; k++) {
        const p = [x, y + k, cz + z + Math.sin((k + u) * 0.7)];
        if (prev) {
          S.line3(prev, p, hex(k > 5 ? "#d9f6ff" : "#5fb8ec"), true);
          S.line3([prev[0], prev[1], prev[2] - 1.1], [p[0], p[1], p[2] - 1.1], hex("#3b87bc"), true);
        }
        prev = p;
      }
    });
    if (t % 16 < 5) S.spark([-14, 3, cz + 14], 2, hex("#ffd6dc"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return handy_fan_iso;
},
function(){
const rice_polisher_iso = (() => {
  // 家庭用精米機　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 64, K = 0.805;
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

  const WH = ramp("#dde3f2", 0.45), WHl = ramp("#f4f6fd", 0.4), MT = ramp("#8a93ac"), GL = ramp("#b4dcec", 0.3);
  const RB = ramp("#dcac54"), RBd = ramp("#a87430"), RW = ramp("#fbf6e8", 0.35), PANEL = ramp("#263a54", 0.4);

  function build(t, ph) {
    const run = t < 40, k = run ? t / 40 : 1 - (t - 40) / 8;
    S.box(0, 0, 1.6, 14.5, 12.5, 1.6, MT);
    S.box(0, -5, 12, 14, 7, 9, WH);
    for (const s of [-1, 1]) S.box(s * 12.6, 6, 12, 1.4, 5, 9, WH);
    // 引き出し：白米がたまる
    S.box(0, 11, 4.4, 11, 9, 1.2, MT);
    S.box(-10.2, 12, 7.6, 0.9, 8, 3.6, WH);
    S.ell(0, 11.5, 5, 9, 7, 2 + k * 7, RW, (x, y, z) => (((x * 3 + y * 5 + z * 4 + 90) | 0) % 6 === 0 ? WH : RW));
    S.box(10.2, 12, 7.6, 0.9, 8, 3.6, WH);
    S.box(0, 20.2, 8, 11.2, 1.2, 4.4, WHl);
    S.box(0, 21.8, 9.4, 4.4, 0.8, 1.2, MT);
    if (run) for (let z = 20; z > 6 + k * 7; z--) if ((z + t * 2) % 3 < 2) {
      S.dot3([((z + t) % 2) * 1.2, 9, z], hex("#ffffff"));
      S.dot3([1.6, 10, z + 1], hex("#c8b890"));
    }
    // 上の胴体と操作面
    S.box(0, 0, 31, 14.4, 12, 10, WH);
    S.box(-2.5, 12.2, 31.5, 8.6, 0.7, 4.8, PANEL);
    for (let i = 0; i < 4; i++) S.box(-7.6 + i * 3.4, 13, 31.5, 1.1, 0.5, 1.1, flat(run && ((t >> 2) % 5) > i ? "#7cf0ff" : "#4a6a88"));
    const lit = run && t % 8 < 6;
    S.ell(10, 12.6, 31.5, 2.4, 1.4, 2.4, ramp(lit ? "#4ce878" : "#35804a", 0.45));
    if (lit) for (const d of [[-4, -1], [-3, -3], [0, -4], [3, -3], [4, -1]]) {
      const q = S.proj([10, 14, 31.5]);
      S.dot(q[0] + d[0], q[1] + d[1], hex("#6cff8a"));
    }
    S.box(0, 0, 41.6, 12, 10, 0.8, MT);
    // 透明な投入口と玄米
    S.inside(true); S.frus(0, 0, 42.4, 56, 9, 8, 12.6, 11, GL); S.inside(false);
    const lv = 3 + (1 - k) * 8;
    const grain = (x, y, z) => {
      const row = ((z + 90 + (run ? t >> 2 : 0)) / 1.8) | 0;
      return ((x + y + 90 + row * 1.7) | 0) % 4 === 0 ? RBd : RB;
    };
    S.frus(0, 0, 42.4, 42.4 + lv, 8.6, 7.6, 8.6 + lv * 0.22, 7.6 + lv * 0.2, RB, grain);
    S.ell(0, 0, 42.4 + lv, 8, 7, 2, RB, grain);
    const edge = hex("#e8faff");
    for (const [sx, sy] of [[-1, 1], [1, -1], [1, 1]]) S.line3([sx * 9, sy * 8, 42.4], [sx * 12.6, sy * 11, 56], edge, true);
    S.line3([-8.4, 9, 45], [-10.6, 10.4, 53], edge, true);
    S.box(0, 0, 57.4, 13.6, 12, 1.4, WHl);
    S.box(0, 0, 60, 6, 5, 1.4, MT);
    if (t % 24 < 5) S.spark([-12, 12.4, 39], 2, hex("#a5d2ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rice_polisher_iso;
},
function(){
const yuzu_tea_iso = (() => {
  // ゆず茶　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 34, OY = 52, K = 0.959;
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

  const GL = ramp("#b4dcec", 0.3), GLl = ramp("#e4f6fc", 0.3), TEA = ramp("#f4ac18", 0.45), TEAl = ramp("#ffca36", 0.4);
  const PEEL = ramp("#ffe83a", 0.4), WD = ramp("#cf8644"), WDd = ramp("#a25a2a"), HONEY = ramp("#ffc436", 0.4);

  function build(t, ph) {
    // 取っ手
    const hd = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 10, r = 16 + Math.cos(a) * 9;
      hd.push([r * 0.707, -r * 0.707, 17 + Math.sin(a) * 9]);
    }
    S.chain(hd, 2.1, 2.1, GL);
    // ガラス杯と中の茶
    S.cyl(0, 0, 0, 4, 15, 17, GL);
    S.cyl(0, 0, 4, 22, 17, 17, TEA, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return TEAl;
      const a = Math.atan2(y, x);
      if (a > 1.75 && a < 1.92 && z > 7) return GLl;
      for (let i = 0; i < 4; i++) {
        const pa = 0.15 + i * 0.42 + Math.sin(ph + i * 2) * 0.1, pz = 9 + (i % 2) * 6 + Math.sin(ph + i) * 1.6;
        if (Math.abs((a - pa) * 17) < 3.2 && Math.abs(z - pz - (a - pa) * 9) < 1.4) return PEEL;
      }
      return TEA;
    });
    S.inside(true); S.cyl(0, 0, 22, 31, 17, 17.4, GL); S.inside(false);
    const rim = [];
    for (let i = 0; i <= 48; i++) rim.push([17.4 * Math.cos(i * TAU / 48), 17.4 * Math.sin(i * TAU / 48), 31]);
    S.chain(rim, 0.95, 0.95, GLl, null, 0.9);
    S.line3([-3, 17.3, 7], [-3, 17.6, 28], WHITE, true);
    // 表面で舞う柚子の皮
    for (let i = 0; i < 5; i++) {
      const a = ph + i * TAU / 5, r = i % 2 ? 6.5 : 11, d = a * 2 + i;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      S.chain([[x - Math.cos(d) * 3, y - Math.sin(d) * 3, 22.5], [x, y, 23.4], [x + Math.cos(d + 0.9) * 3, y + Math.sin(d + 0.9) * 3, 22.5]], 1.25, 1.25, PEEL);
    }
    // 木の小匙
    S.chain([[25, -1, 2], [17, 25, 2]], 1.7, 1.5, WD);
    S.ell(13, 29, 2.6, 5.4, 6.4, 2.4, WD, (x, y, z, nx, ny, nz) => (nz > 0.6 && Math.hypot(x - 13, y - 29) < 3.6 ? WDd : WD));
    S.ell(13, 29, 4.2, 2.8, 3, 1.6, HONEY);
    // 湯気
    for (let k = 0; k < 3; k++) {
      const rise = ((t + k * 16) % 48) / 48;
      const n = Math.round(9 * Math.sin(rise * Math.PI)) + 1;
      const q = S.proj([(k - 1) * 7, -(k - 1) * 7, 34 + rise * 10]);
      for (let j = 0; j < n; j++) {
        const x = q[0] + Math.round(Math.sin(j * 0.75 - ph * 3 + k * 2) * 1.8), y = q[1] - j;
        S.dot(x, y, WHITE); S.dot(x + 1, y, hex("#c3cce6")); S.dot(x + 2, y, hex("#8f9cc2")); S.dot(x - 1, y, hex("#8f9cc2"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return yuzu_tea_iso;
}
]);
