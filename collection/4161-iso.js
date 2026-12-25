window.pixelBatch("4161-iso",[
function(){
const juice_box_iso = (() => {
  // 紙パックジュース　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 64, K = 0.933;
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

  const OR = ramp("#ff9428", 0.5), ORl = ramp("#ffc64a", 0.45), ORd = ramp("#e06812", 0.5), GR = ramp("#35994a");
  const WH = ramp("#eef2fa", 0.45), LEM = ramp("#ffe040", 0.4), LEMl = ramp("#fff6b0", 0.3);

  function build(t, ph) {
    const k = t % 24, sq = k < 12 ? Math.sin(k / 12 * Math.PI) : 0, d = sq * 3.2;
    const face = (lo) => (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return WH;
      if (z < 6) return GR;
      if (z < 7.5) return WH;
      if (ny > 0.8) {
        if (Math.hypot(x - 4, z - 14) < 6) {
          const a = Math.atan2(z - 14, x - 4), r = Math.hypot(x - 4, z - 14);
          if (r > 4.6) return LEM;
          return Math.abs(((a / TAU * 6 + 6) % 1) - 0.5) > 0.38 || r < 1 ? LEM : LEMl;
        }
        const r = Math.hypot(x + 2, z - 23);
        if (r < 8.4) return r > 7.2 ? ORd : Math.hypot(x + 4.5, z - 26) < 2.4 ? LEMl : ORl;
        if (Math.hypot((x - 6) / 4.2, (z - 31.5 - (x - 6) * 0.5) / 2) < 1) return GR;
        return OR;
      }
      return Math.abs(y) < 1 && z > 8 ? ORd : OR;
    };
    S.frus(0, 0, 0, 20, 12, 10, 12 - d, 10 - d * 0.6, OR, face());
    S.frus(0, 0, 20, 40, 12 - d, 10 - d * 0.6, 12, 10, OR, face());
    // 屋根型の折り返し
    S.spr(-12, 12, [[-10, 40], [10, 40], [0, 46]], WH, (x, y, z, nx) => (Math.abs(nx) > 0.9 ? ORl : WH));
    S.box(0, 0, 46, 12, 0.9, 1.6, WH);
    // 折れ曲がるストローと昇る液
    const u = (t % 24) / 24;
    const pts = [[-3, 3, 41], [-3, 3, 58], [9, -3, 62]];
    const at = s => (s < 17 ? [-3, 3, 41 + s] : [-3 + (s - 17) * 0.89, 3 - (s - 17) * 0.45, 58 + (s - 17) * 0.3]);
    S.chain(pts, 2.3, 2.3, WH, (x, y, z) => {
      const s = x > -2 ? 17 + (x + 3) / 0.89 : z - 41, q = u * 36 - s;
      return q > 0 && q < 8 ? ORd : WH;
    }, 1);
    S.ell(at(17)[0], at(17)[1], 56.5, 3, 3, 1.1, ramp("#bcc4d6"));
    S.ell(at(17)[0], at(17)[1], 59.4, 3, 3, 1.1, ramp("#bcc4d6"));
    if (sq > 0.3) {
      S.line3([-8 + d, 10.2 - d * 0.6, 26], [-6 + d, 10.2 - d * 0.6, 20], ORd[1], true);
      S.line3([-6 + d, 10.2 - d * 0.6, 20], [-8 + d, 10.2 - d * 0.6, 14], ORd[1], true);
    }
    if (sq > 0.7) for (const s of [-1, 1]) {
      const q = S.proj([s * 14, -s * 12, 20]);
      for (let i = 0; i < 4; i++) { S.dot(q[0] + s * (2 + i), q[1] - 3 - (i >> 1), ORd[1]); S.dot(q[0] + s * (2 + i), q[1] + 3 + (i >> 1), ORd[1]); }
    }
    if (k > 14 && k < 20) S.spark([-8, 10.5, 36], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return juice_box_iso;
},
function(){
const horchata_iso = (() => {
  // オルチャータ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 67, K = 0.864;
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

  const MK = ramp("#eeddbe", 0.35), MKl = ramp("#fbf1da", 0.3), GL = ramp("#b4dcec", 0.3), GLl = ramp("#e4f6fc", 0.3);
  const CN = ramp("#a25a2a"), CNd = ramp("#713a1e"), ICE = ramp("#e6f6fc", 0.25);

  function build(t, ph) {
    const rad = z => 12.4 + z * 0.075;
    // シナモン棒
    S.chain([[1, -3, 34], [12, -14, 66]], 2.7, 2.7, CN, (x, y, z) => (Math.abs(((x - y) * 0.7 + z * 0.3) % 5) < 0.9 ? CNd : CN));
    S.ell(12.3, -14.3, 67, 2.6, 2.6, 1.4, CNd);
    // グラスと中身
    S.cyl(0, 0, 0, 4, rad(0), rad(4), GL);
    S.cyl(0, 0, 4, 40, rad(4), rad(40), MK, (x, y, z, nx, ny, nz) => {
      if (nz > 0.9) return Math.hypot(x + 2, y - 3) < 8 && ((x * 7 + y * 13 + 200) | 0) % 5 < 2 ? CN : MKl;
      const a = Math.atan2(y, x);
      if (a > 1.78 && a < 1.96) return MKl;
      if (z < 5.5) return GL;
      return MK;
    });
    S.inside(true); S.cyl(0, 0, 40, 50, rad(40), rad(50), GL); S.inside(false);
    // 浮かぶ氷
    [[-6, 2, 0.5, 0], [4, 6, -0.4, 2.2], [5, -5, 0.2, 4]].forEach(([x, y, a, o]) => {
      const z = 40.5 + Math.sin(ph + o) * 1.5;
      S.xf(Rax(0.4, 0.3, 1, a + Math.sin(ph + o) * 0.16), [x, y, z]);
      S.box(x, y, z, 3.8, 3.8, 3.2, ICE);
      S.line3([x - 3.8, y + 3.8, z + 3.2], [x + 3.8, y + 3.8, z + 3.2], WHITE);
      S.xf();
    });
    const rim = [];
    for (let i = 0; i <= 48; i++) rim.push([rad(50) * Math.cos(i * TAU / 48), rad(50) * Math.sin(i * TAU / 48), 50]);
    S.chain(rim, 0.9, 0.9, GLl, null, 0.9);
    // 水滴
    for (const [a, o] of [[2.25, 0], [1.3, 17], [0.55, 33], [-0.15, 40]]) {
      const k = (t + o) % 48, z = 32 - (k < 20 ? 0 : (k - 20) * 1.1);
      if (z > 4) {
        const r = rad(z) + 0.6, q = S.proj([r * Math.cos(a), r * Math.sin(a), z]);
        S.dot(q[0], q[1], WHITE); S.dot(q[0], q[1] + 1, hex("#a6d6e8")); S.dot(q[0] - 1, q[1] + 1, hex("#a6d6e8"));
        S.dot(q[0], q[1] + 2, hex("#4a7aa0")); S.dot(q[0] - 1, q[1] + 2, hex("#74aac8"));
        if (k >= 24) { S.dot(q[0], q[1] - 2, WHITE); S.dot(q[0], q[1] - 4, hex("#d2f0f8")); }
      }
    }
    if (t % 24 < 5) S.spark([-11, 8, 46], 2, hex("#a5d2ff"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return horchata_iso;
},
function(){
const beer_flight_iso = (() => {
  // ビール飲み比べ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 54, K = 0.814;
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

  const WD = ramp("#cf8644"), WDd = ramp("#a25a2a"), GL = ramp("#c4e4f0", 0.3);
  const BEER = ["#ffc21e", "#dc7a12", "#9c3010", "#3a2024"].map(c => ramp(c, 0.5));
  const BEERl = ["#ffe264", "#f8a634", "#c85422", "#62403c"].map(c => ramp(c, 0.4));
  const CREAM = ramp("#fdf4da", 0.3), TAN = ramp("#e8ccA0", 0.35);

  function build(t, ph) {
    S.box(0, 0, 4, 32, 9.5, 2.6, WD, (x, y, z, nx, ny, nz) => (nz > 0.5 && ((x * 0.5 + y * 2.3 + 90) | 0) % 9 === 0 ? WDd : WD));
    for (const s of [-1, 1]) S.box(s * 25, 0, 0.8, 4, 8, 0.8, WDd);
    for (let i = 0; i < 4; i++) {
      const x = -22.5 + i * 15;
      const cyc = ((t - i * 6 + 48) % 24) / 24, fo = Math.sin(cyc * Math.PI);
      S.cyl(x, 0, 6.6, 8.4, 5, 5.2, GL);
      S.cyl(x, 0, 8.4, 30, 5.2, 6.6, BEER[i], (lx, ly) => {
        const a = Math.atan2(ly, lx - x);
        return a > 1.7 && a < 2.1 ? BEERl[i] : BEER[i];
      });
      const cream = i === 3 ? TAN : CREAM;
      S.cyl(x, 0, 30, 33, 6.7, 6.8, cream);
      S.ell(x - 2.4, 1.4, 33.4, 4, 4, 3 + fo * 1.2, cream);
      S.ell(x + 2.4, -1, 33.2 + fo, 4, 4, 3 + fo, cream);
      S.ell(x + 1, 2.4, 33.4 + fo * 1.8, 3.4, 3.4, 2.8 + fo * 1.6, cream);
      if (i % 2) S.ell(x + 3.4, 5.6, 28.6 - fo * 2, 1.2, 1.2, 2.4 + fo * 1.6, cream);
      for (let k = 0; k < 4; k++) {
        const s = ((t + k * 12 + i * 6) % 24) / 24, a = 0.45 + ((k * 3 + i) % 5) * 0.28, z = 10 + s * 18;
        const r = 5.2 + (z - 8.4) / 21.6 * 1.4 + 0.5;
        const p = [x + Math.cos(a) * r, Math.sin(a) * r, z];
        S.dot3(p, i === 3 ? hex("#c89060") : hex("#fff6bc"));
        if (k % 2 === 0) S.dot3([p[0], p[1], p[2] - 1.3], BEERl[i][3]);
      }
      if (cyc > 0.3 && cyc < 0.55) S.spark([x - 3, 2, 39 + fo * 2], 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return beer_flight_iso;
},
function(){
const kusudama_ball_iso = (() => {
  // くす玉　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 65, K = 0.805;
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

  const GD = ramp("#ffc436", 0.55), GDd = ramp("#cf8d1e"), RD = ramp("#d02432"), RDd = ramp("#a3162a");
  const WH = ramp("#eef2ff", 0.35), BL = ramp("#3567c4");

  function build(t, ph) {
    let open = 0;
    if (t >= 8 && t < 14) open = (t - 7) / 6;
    else if (t >= 14 && t < 38) open = 1;
    else if (t >= 38 && t < 46) open = 1 - (t - 37) / 9;
    const shake = t > 2 && t < 8 ? (t % 2 ? 0.8 : -0.8) : 0;
    const cz = 42, R = 16, nx = 0.928, ny = -0.371;
    // 吊りひも
    S.chain([[0, 0, cz + R], [0, 0, cz + R + 11]], 0.8, 0.8, GDd);
    S.cyl(0, 0, cz + R + 10, cz + R + 13, 4, 4, RD);
    // 垂れ幕と飾りひも
    if (open > 0) {
      const L = t < 38 ? Math.min(34, (t - 8) * 3.4) : 34 * open;
      const A = [], B = [];
      for (let i = 0; i <= 5; i++) {
        const k = i / 5, w = Math.sin(ph * 3 - i) * 1.2 * k;
        A.push([-nx * 5 - ny * w, -ny * 5 + nx * w, cz - L * k]);
        B.push([nx * 5 - ny * w, ny * 5 + nx * w, cz - L * k]);
      }
      S.ribbon(A, B, 1.2, WH, (x, y, z) => ((((cz - z + 4) % 10) < 4.6 && Math.abs(x * nx + y * ny) < 2.6) ? RD : WH));
      for (const [s, c] of [[-1, RD], [1, BL]]) {
        const pts = [];
        for (let k = 0; k <= 6; k++) {
          const off = s * (8 + k * 0.5) + Math.sin(k * 1.3 - ph * 4 + s) * 2;
          pts.push([nx * off, ny * off, cz - k * L / 7]);
        }
        S.chain(pts, 1.1, 1.1, c);
      }
    }
    // 二つに割れる金の玉
    for (const s of [-1, 1]) {
      const m = s * open * 8 + shake;
      S.xf(Rax(-ny, nx, 0, -s * open * 0.45), [0, 0, cz + R], [nx * m, ny * m, 0]);
      S.clip([[-s * nx, -s * ny, 0, 0]]);
      S.ell(0, 0, cz, R, R, R, GD, (x, y, z, hx, hy, hz) => {
        if (-s * (hx * nx + hy * ny) > 0.985 && Math.abs(x * nx + y * ny) < 0.1) {
          const r = Math.hypot(x, y, z - cz);
          return r > 13.6 ? GD : r > 8 ? RD : RDd;
        }
        if (Math.abs(x * nx + y * ny) < 1.4 || Math.abs(z - cz + 4) < 0.9) return GDd;
        return GD;
      });
      S.clip(null);
      if (open > 0) S.line3([0, 0, cz + R + 9], [s * nx * 3, s * ny * 3, cz + R - 0.5], GDd[2]);
      S.xf();
    }
    if (open === 0) {
      S.ell(shake + 9.4, 11.4, cz + 2.4, 4.8, 4.8, 4.8, RD);
      S.ell(shake + 12.4, 14.6, cz + 3.4, 2, 2, 2, WH);
      // 紅白の房
      const sw = Math.sin(ph * 2) * 2.2;
      S.chain([[shake, 0, cz - R], [shake + sw * 0.6, -sw * 0.6, 12]], 1.6, 1.6, j => ((j >> 2) % 2 ? RD : WH), null, 0.8);
      S.cyl(sw, -sw, 1, 12, 6.4, 2.4, RD, (x, y) => (((Math.atan2(y + sw, x - sw) * 3.8 + 40) | 0) % 2 ? RD : RDd));
      S.cyl(sw * 0.9, -sw * 0.9, 11, 14, 3, 3, GD);
    }
    // 紙吹雪
    if (t >= 9) {
      const cols = ["#ee4640", "#5a98ea", "#6cc655", "#ffc436", "#f2a9b6", "#9e68de"].map(hex);
      const age = t - 9;
      for (let i = 0; i < 34; i++) {
        const spread = (((i * 37) % 53) - 26) * Math.min(1, age / 10);
        const fwd = ((i * 23) % 17) - 6 + Math.sin(age * 0.5 + i) * 1.5;
        const z = cz - 6 + ((i * 17) % 13) + Math.sin(Math.min(1, age / 8) * Math.PI) * 9 - age * (0.8 + (i % 5) * 0.16);
        if (z < 1 || (t > 40 && i % 2)) continue;
        const q = S.proj([spread * nx + fwd * 0.6, spread * ny + fwd * 0.8, z]), c = cols[i % 6];
        S.dot(q[0], q[1], c); S.dot(q[0] + 1, q[1], c); S.dot(q[0], q[1] + ((i + t) % 2 ? 1 : -1), c);
      }
    }
    if (t >= 9 && t < 14) { S.spark([-20, 8, cz + 14], 3); S.spark([18, -10, cz + 14], 3); }
    if (t < 8 && t % 6 < 4) S.spark([-4, 12, cz + 11], 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kusudama_ball_iso;
},
function(){
const easter_eggs_iso = (() => {
  // イースターエッグ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 46, K = 0.795;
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

  const STRAW = ["#3a8a2a", "#68b834", "#a4dc48", "#e0f488"].map(c => ramp(c, 0.5)), SOIL = ramp("#2f7426");
  const BL = ramp("#3c86e0"), GR = ramp("#35b06a"), PK = ramp("#f27aa0"), WH = ramp("#f4f6fd", 0.35), GD = ramp("#ffc436");

  function straw(front) {
    for (let i = 0; i < 46; i++) {
      const a = i * 2.39996;
      const r = 20 + (i * 7) % 9;
      const x = Math.cos(a) * r, y = Math.sin(a) * r;
      if ((x + y > 6) !== front) continue;
      const d = a + 1.57 + (((i * 3) % 7) - 3) * 0.14, h = front ? 4 + (i % 4) * 1.6 : 5 + (i % 4) * 2;
      S.chain([[x - Math.cos(d) * 6, y - Math.sin(d) * 6, h - 2], [x, y, h + 1], [x + Math.cos(d) * 6, y + Math.sin(d) * 6, h - 1 + (i % 3)]], 1.15, 1.05, STRAW[i % 4]);
    }
  }
  function egg(x, y, r, base, kind, ang) {
    const z = r + 4;
    const pat = (lx, ly, lz) => {
      const u = Math.atan2(ly - y, lx - x) * r, v = lz - z;
      if (Math.hypot(lx - x + r * 0.05, ly - y - r * 0.62, (lz - z - r * 0.82) * 0.8) < r * 0.27) return WH;
      if (kind === 0) {
        const row = Math.floor((v + 40) / 6), a = ((u + 60 + (row % 2) * 3.4) % 6.8) - 3.4, b = ((v + 40) % 6) - 3;
        return a * a + b * b < 3 ? WH : base;
      }
      if (kind === 1) { const w = (v + 40) % 9; return w < 2.4 ? WH : w < 4.2 ? GD : base; }
      const zig = Math.abs(((u + 80) % 8) - 4) - 2, w = v - zig;
      return Math.abs(w) < 1.4 ? GD : Math.abs(w - 6) < 1 || Math.abs(w + 6) < 1 ? WH : base;
    };
    S.xf(Rax(1, -1, 0, ang), [x, y, 4]);
    S.clip([[0, 0, 1, z]]);
    S.ell(x, y, z, r, r, r, base, pat);
    S.clip([[0, 0, -1, -z]]);
    S.ell(x, y, z, r, r, r * 1.42, base, pat);
    S.clip(null);
    S.xf();
  }
  function build(t, ph) {
    const rock = o => { const k = (t - o + 48) % 48; return k < 16 ? Math.sin(k / 16 * TAU * 1.5) * 0.24 * (1 - k / 16) : 0; };
    S.ell(0, 0, 2.6, 28, 28, 3, SOIL);
    straw(false);
    egg(-14, 11, 9.6, BL, 0, rock(0));
    egg(11, -14, 9.6, GR, 2, rock(32));
    egg(4, 4, 11.2, PK, 1, rock(16));
    straw(true);
    for (const [p, o] of [[[-18, 15, 24], 0], [[0, 8, 36], 16], [[13, -10, 26], 32]]) {
      const k = (t - o + 48) % 48;
      if (k > 3 && k < 10) S.spark(p, k < 7 ? 3 : 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return easter_eggs_iso;
},
function(){
const lava_lamp_iso = (() => {
  // ラバランプ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 66, K = 0.897;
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

  const LQ = ramp("#6a2eb4", 0.5), LQd = ramp("#4e2090", 0.5), LQl = ramp("#a466e4", 0.4), MT = ramp("#9aa3bc", 0.6), MTl = ramp("#dfe4f2", 0.45);
  const WAX = ramp("#f8801e", 0.4), WAXl = ramp("#ffb040", 0.3), WAXd = ramp("#d4501a", 0.4), RIM = ramp("#c04c8c", 0.4);

  function build(t, ph) {
    const sheen = m => (x, y) => { const a = Math.atan2(y, x); return a > 1.75 && a < 2.05 ? MTl : m; };
    S.cyl(0, 0, 0, 9, 14.5, 8, MT, sheen(MT));
    S.cyl(0, 0, 9, 16, 8, 12, MT, sheen(MT));
    S.cyl(0, 0, 14.6, 16.4, 12.4, 12.4, MTl);
    const s1 = Math.sin(ph), s2 = Math.sin(ph + 2.3), s3 = Math.sin(ph + 4.4);
    const blobs = [[Math.sin(ph * 2) * 1.6, 33 + s1 * 13, 5.2 + Math.cos(ph) * 0.8, 1 + 0.45 * Math.abs(Math.cos(ph))],
      [-2.6 + s2 * 1.4, 33 + s2 * 11, 3.8, 1 + 0.3 * Math.abs(Math.cos(ph + 2.3))],
      [3 - s3 * 1.4, 32 + s3 * 13, 3.2, 1.1],
      [0, 17, 10, 0.5], [0, 53, 5, 0.45]];
    S.cyl(0, 0, 16, 53, 11.4, 6.2, LQ, (x, y, z) => {
      const u = (x - y) * 0.707, r = 11.4 - (z - 16) * 0.14;
      let v = 0, lx = 0, lz = 0;
      for (const b of blobs) {
        const dx = u - b[0], dz = (z - b[1]) / b[3];
        const w = b[2] * b[2] / (dx * dx + dz * dz + 0.5);
        v += w * w; lx += dx * w * w; lz += dz * w * w;
      }
      if (v > 0.9) {
        const sh = (lz * 0.6 - lx * 0.5) / v / 5;
        return sh > 0.45 ? WAXl : sh > -0.4 ? WAX : WAXd;
      }
      if (v > 0.62) return RIM;
      if (u < -r * 0.6 && u > -r * 0.78) return LQl;
      return z > 40 ? LQd : LQ;
    });
    S.cyl(0, 0, 53, 55, 7, 7, MTl);
    S.cyl(0, 0, 55, 64, 6.6, 3.4, MT, sheen(MT));
    if (t % 24 < 6) S.spark([0, 11, 7], 2, hex("#bcc4d6"));
    const q = S.proj([-12, 12, 26 + (t % 16)]);
    if (t % 16 < 9) { S.dot(q[0] - 3, q[1], WAXl[3]); S.dot(q[0] - 3, q[1] - 1, WAXl[2]); }
    const r = S.proj([12, -12, 24 + ((t + 8) % 16)]);
    if ((t + 8) % 16 < 9) { S.dot(r[0] + 3, r[1], LQl[3]); S.dot(r[0] + 3, r[1] - 1, LQl[2]); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lava_lamp_iso;
},
function(){
const haniwa_figure_iso = (() => {
  // 埴輪　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 64, K = 0.933;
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

  const CL = ramp("#c45c30", 0.55), CLl = ramp("#e8905a", 0.5), CLd = ramp("#9c4022", 0.55), HOLE = flat("#2a0e10");
  const CHEEK = ramp("#f47a60", 0.3), JD = ramp("#35b07a"), CY = ramp("#a6d6e8"), GD = ramp("#ffc436");

  function build(t, ph) {
    const sw = Math.cos(ph * 2), hop = 2 - Math.abs(Math.sin(ph * 2)) * 2;
    const yaw = Rax(0, 0, 1, -0.45);
    S.xf(yaw);
    S.cyl(0, 0, 0, 6, 16, 15, CLd);
    S.cyl(0, 0, 5.4, 7, 14, 14, CL);
    const M = mul(yaw, Rax(0, 1, 0, sw * 0.07));
    S.xf(M, [0, 0, 7], [0, 0, hop]);
    // 左右の腕が入れ替わって上下する
    for (const s of [-1, 1]) {
      const u = (s * sw + 1) / 2;
      S.chain([[s * 9, 0, 29], [s * 17.5, 1, 27 + u * 3], [s * (21 - u * 3), 2, 17 + u * 28]], 3.5, 3, CL);
      S.ell(s * (21 - u * 3), 2, 17 + u * 28, 3.8, 3.2, 4, CLl);
    }
    S.cyl(0, 0, 6, 34, 11.4, 9.6, CL, (x, y, z) => {
      if (z > 15 && z < 18.4) return Math.sin(Math.atan2(y, x) * 8) > 0 ? CLl : CLd;
      if (Math.abs(z - 14.4) < 0.6 || Math.abs(z - 19) < 0.6) return CLd;
      return CL;
    });
    for (let k = 0; k < 9; k++) {
      const a = k * Math.PI / 8 - 0.08;
      S.ell(Math.cos(a) * 10, Math.sin(a) * 10, 31.5 - Math.sin(a) * 3.4, 1.9, 1.9, 1.9, k % 2 ? CY : JD);
    }
    S.cyl(0, 0, 34, 50, 10.8, 9.6, CL);
    S.ell(0, 0, 50, 9.6, 9.6, 4.6, CL);
    S.cyl(0, 0, 49, 52, 11, 11, CLl, (x, y) => (Math.sin(Math.atan2(y, x) * 12) > 0.7 ? CLd : CLl));
    S.ell(0, 0, 55.5, 4.4, 4.4, 2.8, CLl);
    const blink = t === 22 || t === 23;
    for (const s of [-1, 1]) {
      S.ell(s * 4.4, 9.6, 44.5, 2.2, 1.4, blink ? 0.6 : 2.6, HOLE);
      S.ell(s * 7, 7.8, 40.4, 2, 1.6, 1.3, CHEEK);
      S.ell(s * 10.6, 0, 43, 2.4, 2.4, 3.4, CLl);
      S.ell(s * 12.4, 1, 43, 1, 1.2, 1.4, HOLE);
    }
    S.box(0, 10.4, 42, 1, 1, 2.4, CLl);
    S.ell(0, 9.9, 37.4, 2.6, 1.6, t % 24 < 12 ? 2.3 : 1.7, HOLE);
    S.xf();
    // 踊りの音符
    if (t % 12 < 8) {
      const q = S.proj(sw < 0 ? [-20, 10, 44 + (t % 12)] : [18, -12, 44 + (t % 12)]);
      for (const [dx, dy] of [[0, 0], [0, -1], [0, -2], [0, -3], [1, -3], [2, -2], [-1, 0], [-1, 1], [0, 1]]) S.dot(q[0] + dx, q[1] + dy, GD[2]);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return haniwa_figure_iso;
},
function(){
const chaise_longue_iso = (() => {
  // 寝椅子　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 59, K = 0.787;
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

  const VL = ramp("#1f7850", 0.55), VLh = ramp("#35a46e", 0.45), VLl = ramp("#62c084", 0.4), VLd = ramp("#135038", 0.5);
  const GD = ramp("#ffc436", 0.55), GDd = ramp("#cf8d1e"), PK = ramp("#e58c9c", 0.5);

  function build(t, ph) {
    const sheen = Math.sin(ph) * 24;
    const velvet = base => (x, y, z) => {
      const d = Math.abs(x - y * 0.6 - sheen + z * 0.3);
      return d < 2.6 ? VLl : d < 6 ? VLh : base;
    };
    // 金の猫脚
    for (const [x, y] of [[-25, -9], [25, -9], [-25, 9], [25, 9]]) {
      const s = x > 0 ? 1 : -1;
      S.chain([[x, y, 12], [x + s * 3.4, y + 1, 7.5], [x + s * 0.8, y, 3], [x + s * 3, y + 1, 1.8]], 2.8, 1.8, GD);
    }
    S.box(0, 0, 13, 28, 11.4, 2, GD, (x, y, z) => (z < 12.4 && ((x + 60) % 6) < 1.8 ? GDd : GD));
    S.box(0, 0, 19, 27.5, 11, 4, VL, velvet(VL));
    // 背もたれと巻いた頭
    S.fpr(-11, 8, [[-28, 22], [-16, 22], [-22, 39], [-31, 39]], VL, velvet(VLd));
    S.xf(Rax(1, 0, 0, -Math.PI / 2), [-27, 0, 39]);
    S.cyl(-27, 0, 39 - 11.5, 39 + 11.5, 7.2, 7.2, VL, (x, y, z, nx, ny, nz) => {
      if (Math.abs(nz) > 0.9) {
        const r = Math.hypot(x + 27, y);
        return r < 2.2 ? GD : r < 4.4 ? VLd : r < 5.6 ? GDd : VL;
      }
      return Math.abs(Math.atan2(y, x + 27) - 0.4 - Math.sin(ph) * 0.7) < 0.25 ? VLh : VL;
    });
    S.xf();
    // 丸い枕
    S.xf(Rax(1, 0, 0, -Math.PI / 2), [-14, 0, 28]);
    S.cyl(-14, 0, 19, 37, 5.2, 5.2, PK, (x, y, z) => (Math.abs(Math.abs(z - 28) - 5) < 1.3 ? GD : PK));
    S.xf();
    S.ell(-14, 9.6, 28, 2, 1, 2, GD);
    // 房飾り
    for (const [x, y, z, o] of [[-27, 12.6, 38, 1.5], [13, 12.4, 18, 0], [28.6, 8, 18, 3]]) {
      const sw = Math.sin(ph * 2 + o) * 2.4;
      S.chain([[x, y, z], [x + sw * 0.5, y + 0.4, z - 5]], 0.7, 0.7, GDd);
      S.ell(x + sw * 0.5, y + 0.4, z - 5.5, 2, 2, 2, GD);
      S.cyl(x + sw * 0.8, y + 0.6, z - 13, z - 6, 3.2, 1.4, GD, (lx, ly) => ((((lx - ly) * 0.9 + 90) | 0) % 2 ? GDd : GD));
    }
    for (let x = -20; x <= 20; x += 4) S.line3([x, 11.7, 11.2], [x + Math.sin(ph * 2 + x) * 0.9, 11.9, 8.4], GD[2]);
    if (t % 24 < 6) S.spark([t < 24 ? -18 : 20, 12, 14], t % 24 > 1 && t % 24 < 4 ? 3 : 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chaise_longue_iso;
},
function(){
const kitchen_wagon_iso = (() => {
  // キッチンワゴン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 39, OY = 62, K = 0.778;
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

  const WH = ramp("#e4e9f6", 0.45), MT = ramp("#8a93ac"), BK = ramp("#3b354c"), GR = ramp("#35994a"), GRl = ramp("#6cc655");
  const RD = ramp("#d02432"), OR = ramp("#ef7a22"), GD = ramp("#ffc436"), BL = ramp("#3567c4"), PK = ramp("#f2a9b6", 0.45), WD = ramp("#a25a2a");

  function build(t, ph) {
    const mv = Math.sin(ph) * 3, spin = mv * 0.55;
    S.xf(null, null, [mv, 0, 0]);
    for (const x of [-17, 17]) for (const y of [-9.5, 9.5]) S.cyl(x, y, 7, 46, 1.5, 1.5, WH);
    // 取っ手
    for (const y of [-8, 8]) S.chain([[18, y, 41], [24, y, 46]], 1.3, 1.3, MT);
    S.chain([[24, -8, 46], [24, 8, 46]], 1.8, 1.8, BK);
    for (const z of [11, 27, 43]) {
      S.box(0, 0, z, 19, 11, 1.2, WH);
      S.line3([-19, 11.2, z + 1], [19, 11.2, z + 1], WHITE, true);
    }
    // 上段：瓶と果物
    S.cyl(-12, -1, 44.2, 56, 4, 4, GR, (x, y, z) => (z > 47 && z < 52 ? (z > 48.4 && z < 50.6 && x > -12.5 && x < -9.5 ? RD : WH) : GR));
    S.cyl(-12, -1, 56, 61, 1.8, 1.6, GR);
    S.cyl(-12, -1, 61, 63, 2.2, 2.2, GD);
    S.cyl(-1, -3, 44.2, 54, 4.4, 4.4, OR, (x, y, z) => (z > 47 && z < 51 ? GD : OR));
    S.cyl(-1, -3, 54, 56.6, 4.7, 4.7, RD);
    S.ell(8, 1, 48.6, 4.8, 4.8, 4.6, RD);
    S.chain([[8, 1, 53], [9, 0, 55.6]], 0.7, 0.7, WD);
    S.ell(10.6, 0, 54.6, 2.2, 1.4, 1, GRl);
    S.ell(13.5, -5, 47.2, 3.8, 3.4, 3.2, GD);
    // 中段
    S.ell(-11, 3, 31.6, 4.8, 3.4, 3.4, GD);
    S.ell(-6, -4, 32.4, 4.2, 4.2, 4.2, OR);
    S.ell(-14, -4, 30.8, 3, 3, 2.6, GRl);
    S.cyl(3, 0, 28.2, 37, 3, 3, BL);
    S.cyl(3, 0, 37, 39, 1.6, 1.6, WH);
    S.cyl(12, 2, 28.2, 34.6, 4.2, 4.2, PK);
    S.cyl(12, 2, 34.6, 36.4, 4.8, 4.8, WD);
    // 下段：鍋とたたんだ布
    S.box(-9, 1, 14.4, 7, 6, 2.2, WH, (x, y, z) => (Math.abs(z - 14.4) < 0.7 ? BL : WH));
    S.cyl(8, 0, 12.2, 18, 6.4, 6.8, MT);
    S.cyl(8, 0, 18, 19.6, 7.2, 6, WH);
    S.ell(8, 0, 20.4, 1.8, 1.8, 1.2, BK);
    // 掛けた布巾
    const fl = Math.sin(ph * 2) * 1.3;
    const check = (x, y, z) => ((((x + 60) / 3) | 0) % 2 ? RD : WH);
    S.box(8.5, 7.8, 44.8, 6.5, 3.6, 0.7, RD, check);
    S.plate([[2, 11.8, 45], [15, 11.8, 45], [15, 12.4 + fl, 32], [2, 12.4 - fl, 31]], 1, RD, check);
    // 車輪
    for (const x of [-15, 15]) for (const y of [-9.5, 10]) {
      S.box(x, y, 8.6, 1.6, 1.4, 2, MT);
      S.fpr(y - 1.4, y + 1.4, ngon(x, 4.6, 4.8, 16), BK, (lx, ly, lz, nx, ny) => (ny > 0.9 && Math.hypot(lx - x, lz - 4.6) < 3.1 ? MT : BK));
      for (let k = 0; k < 2; k++) {
        const a = spin + k * Math.PI / 2, c = Math.cos(a) * 3, s = Math.sin(a) * 3;
        S.line3([x - c, y + 1.7, 4.6 - s], [x + c, y + 1.7, 4.6 + s], WH[3]);
      }
    }
    S.xf();
    if (Math.abs(Math.cos(ph)) > 0.75) {
      const s = Math.cos(ph) > 0 ? -1 : 1;
      const q = S.proj([s * 22 + mv, 4, 8]);
      for (let k = 0; k < 4; k++) { S.dot(q[0] + s * (2 + k), q[1] + s * (k >> 1), MT[2]); S.dot(q[0] + s * (2 + k), q[1] - 5 + s * (k >> 1), MT[2]); }
    }
    if (t % 24 < 5) S.spark([mv - 14, 4, 57], 2, hex("#baee8a"));
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kitchen_wagon_iso;
},
function(){
const hanging_egg_chair_iso = (() => {
  // 吊り下げ卵チェア　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35, OY = 68, K = 0.833;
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

  const RT = ramp("#bc7632", 0.55), RTl = ramp("#e8b060", 0.45), RTd = ramp("#8a4c22", 0.55), IN = ramp("#6c3a1c", 0.5), INd = ramp("#47240f", 0.5);
  const WH = ramp("#eef0f8", 0.4), CY = ramp("#6cc4c4", 0.45), BK = ramp("#3b354c", 0.6), MT = ramp("#8a93ac");

  function build(t, ph) {
    const sw = Math.sin(ph) * 0.17;
    // 曲がった支柱と台
    S.cyl(8, -14, 0, 2.6, 15, 14, BK);
    S.chain([[12, -20, 2], [15, -25, 24], [14, -23, 50], [9, -15, 65], [4, -6, 71], [0, 0, 69]], 2.1, 1.8, BK);
    S.xf(Rax(1, 0, 0, sw), [0, 0, 68]);
    S.chain([[0, 0, 68], [0, 0, 53]], 0.9, 0.9, MT, null, 1.8);
    const cz = 32, dx = 0.47, dy = 0.875, dz = 0.1;
    const front = (x, y, z, r, rz) => (x * dx + y * dy) / r + (z - cz) / rz * dz;
    const weave = (x, y, z) => {
      const u = (Math.atan2(y, x) * 17 + 80) , a = (u + z * 0.9) % 6, b = (u - z * 0.9 + 200) % 6;
      return a < 1.5 ? RTl : b < 1.5 ? RTd : RT;
    };
    S.ell(0, 0, cz, 18, 18, 21.5, RT, (x, y, z) => {
      const f = front(x, y, z, 18, 21.5);
      if (f > 0.56) return null;
      return f > 0.42 ? RTl : weave(x, y, z);
    });
    S.inside(true);
    S.ell(0, 0, cz, 17, 17, 20.5, IN, (x, y, z) => {
      const u = Math.atan2(y, x) * 17 + 80;
      return (u + z * 0.9) % 6 < 1.4 || (u - z * 0.9 + 200) % 6 < 1.4 ? INd : IN;
    });
    S.inside(false);
    // 白いクッションと枕
    S.ell(-2.8, -5.8, 31, 8.6, 6.6, 10, WH);
    S.ell(1, 2, 18, 11, 11, 4.8, WH);
    S.ell(-3.6, 3.6, 27, 5.6, 4.4, 5.6, CY);
    S.ell(-2.2, 8, 27.6, 1.2, 1, 1.2, WH);
    S.xf();
    if (t % 24 < 6) S.spark(t < 24 ? [-18, 10, 52] : [18, -10, 50], 2);
    if (Math.abs(Math.cos(ph)) > 0.8) {
      const s = Math.cos(ph) > 0 ? 1 : -1;
      const q = S.proj([-20, 6, 26 - Math.sin(ph) * 3]);
      for (let k = 0; k < 4; k++) { S.dot(q[0] - k * s, q[1] + (k >> 1), MT[2]); S.dot(q[0] - k * s, q[1] + 7 + (k >> 1), MT[2]); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hanging_egg_chair_iso;
}
]);
