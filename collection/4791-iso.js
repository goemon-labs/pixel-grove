window.pixelBatch("4791-iso",[
function(){
const butterfly_wings_back_iso = (() => {
  // 背中の蝶の羽　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 48, OY = 59, K = 0.745;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const blue = ["#3a30a8", "#4c50d8", "#6c7cf4", "#9cb0ff"].map(h => ramp(h, 0.4)), vio = ["#6c2cac", "#9444d0", "#b870ec", "#dcaaff"].map(h => ramp(h, 0.4));
  const edge = ramp("#241a3c", 0.4), white = flat("#ffffff");
  const flesh = ramp("#f0b28c", 0.4), dress = ramp("#f27898"), trim = ramp("#fff0c0", 0.3), hair = ramp("#985028"), shoe = ramp("#8c3c24");

  function inside(x, z, p) {
    let sign = 0;
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const c = (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]);
      if (c !== 0) { if (sign && (c > 0) !== (sign > 0)) return false; sign = c; }
    }
    return true;
  }
  // 翅の形（x=胴からの距離, z=高さ）
  const upper = [[0, 33], [8, 48], [17, 57], [27, 58], [29, 49], [26, 37], [18, 29], [2, 26]];
  const lower = [[0, 27], [14, 28], [22, 22], [20, 12], [13, 4], [7, 7], [1, 18]];
  const inU = upper.map(p => [3 + (p[0] - 3) * 0.8, 37 + (p[1] - 37) * 0.78]);
  const inL = lower.map(p => [4 + (p[0] - 4) * 0.74, 20 + (p[1] - 20) * 0.72]);
  const spots = [[26, 55, 1.8], [27, 49, 1.5], [25, 43, 1.5], [22, 37, 1.3], [21, 56, 1.2], [19.5, 20, 1.4], [17.5, 13, 1.5], [12.5, 8, 1.2]];

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const flap = 0.08 + 0.62 * (1 - Math.cos(ph * 2)) / 2;
    for (const s of [-1, 1]) {
      // 背中の付け根を軸に開閉（閉じると後ろ側へ寄る）
      S.xf(Rz(s * flap), [0, 3.4, 0]);
      const paint = (shape, core, ramps, ref, span) => (x, y, z) => {
        const u = Math.abs(x);
        for (const d of spots) if (Math.hypot(u - d[0], z - d[1]) < d[2]) return white;
        if (!inside(u, z, core)) return edge;
        for (const v of [[22, 53], [24, 42], [17, 33], [13, 51], [15, 10], [18, 24]]) {
          const vz = v[1] > 28 ? 33 : 25, k = ((u - 2) * (v[0] - 2) + (z - vz) * (v[1] - vz)) / ((v[0] - 2) * (v[0] - 2) + (v[1] - vz) * (v[1] - vz));
          if (k > 0 && k < 1 && (v[1] > 28) === (shape === upper) && Math.hypot(u - 2 - (v[0] - 2) * k, z - vz - (v[1] - vz) * k) < 0.55) return edge;
        }
        return ramps[Math.max(0, Math.min(3, 3 - Math.floor(Math.hypot(u - ref[0], z - ref[1]) / span)))];
      };
      S.fpr(3, 4.6, upper.map(p => [s * p[0], p[1]]), edge, paint(upper, inU, blue, [2, 32], 7.4));
      S.fpr(3, 4.6, lower.map(p => [s * p[0], p[1]]), edge, paint(lower, inL, vio, [3, 24], 5.4));
    }
    S.xf(null);
    // 背中を向けた人物（翅の奥側から生え、後ろ姿が手前に見える）
    const body = 6.4;
    for (const s of [-1, 1]) {
      S.cyl(s * 3.2, body, 2, 14, 1.8, 2.2, flesh);
      S.ell(s * 3.2, body - 1, 2, 2.6, 3.4, 2, shoe);
    }
    S.cyl(0, body, 12, 33, 8.6, 3.8, dress, (x, y, z) => (z < 14 || (z > 21.5 && z < 23) ? trim : dress));
    for (const s of [-1, 1]) S.chain([[s * 4, body, 31], [s * 7.6, body + 1, 24], [s * 9, body + 1, 18]], 1.8, 1.5, flesh, null, 1);
    S.group(() => {
      S.ell(0, body, 41, 7.6, 7.4, 7.6, hair, (x, y, z) => (Math.abs(x) < 0.6 && z > 41 ? edge : hair));
      S.ell(0, body + 2.4, 36, 5.8, 4.4, 4.6, hair);
    });
    // 鱗粉
    for (let i = 0; i < 10; i++) {
      const u = ((t + i * 19) % 48) / 48, s = i % 2 ? 1 : -1;
      const x = s * (9 + (i * 7) % 18) + Math.sin(u * 9 + i) * 2, z = 36 - u * 34 - (i % 4) * 2, y = 6 + (i % 3) * 3;
      if (z < 0) continue;
      S.pt(x, y, z, hx(i % 3 ? "#8ca4f4" : "#d090ff"), true);
      if ((t + i) % 6 < 3) { S.pt(x, y, z, hx("#7c8cf4"), true, 1, 0); S.pt(x, y, z, hx("#ffffff"), true, 0, -1); }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return butterfly_wings_back_iso;
},
function(){
const zipline_ride_iso = (() => {
  // ジップライン滑走　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.663;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const wood = ramp("#985c30"), cap = ramp("#d83844"), rope = hx("#8c6c44"), ropeL = hx("#e8d8b0"), flag = ramp("#ffc828", 0.45);
  const grass = ramp("#48943c"), dirt = ramp("#a8743c"), flesh = ramp("#f0b28c", 0.4), shirt = ramp("#e8881c"), pants = ramp("#2c4890"), shoe = ramp("#d83844");
  const helmet = ramp("#2c9c5c"), hair = ramp("#8a4c28"), grip = ramp("#d83844"), metal = ramp("#98a4cc", 0.55), eye = flat("#251728");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const g = t < 36 ? Math.pow(t / 36, 1.6) : 1 - ease(36, 47, t);
    const fast = t > 10 && t < 36;
    const zr = x => 46 - (x + 28) * 20 / 56;
    // 地面
    S.vpr(-4, 0, [[34, -5], [34, 5], [28, 10], [-28, 10], [-34, 5], [-34, -5], [-28, -10], [28, -10]], dirt,
      (x, y, z, a, b, c) => (c > 0.9 || z > -1.2 ? grass : dirt));
    // 支柱
    for (const [x, h] of [[-28, 50], [28, 30]]) {
      S.box(x, -5, h / 2, 2.2, 2.2, h / 2, wood, (lx, ly, lz) => (Math.floor(lz) % 9 === 0 ? ramp("#6e4022") : wood));
      S.box(x, -5, h + 1.2, 3, 3, 1.6, cap);
      S.beam([x, -5, h - 4], [x, 2, h - 4], 1.4, wood);
      S.beam([x, -5, h * 0.55], [x + (x < 0 ? 9 : -9), -5, 0], 1.1, wood);
    }
    const wave = Math.sin(ph * 4) * 1.6;
    S.tri([-28, -5, 59], [-28, -5, 53], [-17, -5 + wave, 56], 1, flag);
    S.beam([-28, -5, 50], [-28, -5, 59], 0.7, wood);
    // 綱
    S.line([-28, 1, zr(-28)], [28, 1, zr(28)], ropeL, true);
    S.line([-28, 1, zr(-28) - 1.2], [28, 1, zr(28) - 1.2], rope, true);
    // 滑車と乗り手
    const x = -16 + g * 30, z = zr(x);
    const sw = fast ? 3.4 : Math.sin(ph * 4);
    const bx = x - sw, bz = z - 20;
    S.beam([x, 1, z - 2], [bx, 1, bz - 4], 0.6, metal);
    S.cyl(bx, 1, bz - 6, bz - 4, 7, 7, wood);
    for (const s of [-1, 1]) {
      S.chain([[bx + 1, 1 + s * 3, bz - 2], [bx + 9, 1 + s * 3.6, bz - 3]], 2.4, 2.2, pants, null, 1.2);
      S.chain([[bx + 9, 1 + s * 3.6, bz - 3], [bx + 12 - sw, 1 + s * 3.6, bz - 10]], 2.2, 1.8, pants, null, 1.2);
      S.ell(bx + 13.4 - sw, 1 + s * 3.6, bz - 11, 3, 2, 1.8, shoe);
    }
    S.cyl(bx - 0.5, 1, bz - 4, bz + 8, 4.6, 3.6, shirt);
    const hz = bz + 14;
    S.ell(bx, 1, hz, 6.4, 6.4, 6, flesh);
    for (const s of [-1, 1]) {
      S.ell(bx + 5.8, 1 + s * 2.4, hz + 0.4, 1, 1, 1.4, eye);
      S.pt(bx + 7, 1 + s * 2.4, hz + 1.2, hx("#ffffff"), true);
    }
    S.line([bx + 6.4, 0, hz - 2.8], [bx + 6.4, 2, hz - 2.8], hx("#a8303c"), true);
    S.ell(bx - 0.6, 1, hz + 2.8, 7, 7, 5, helmet, null, hz + 2.8);
    S.cyl(bx - 0.6, 1, hz + 2, hz + 3.4, 7.4, 7.4, helmet);
    if (fast) S.tri([bx - 5, 1, hz + 1], [bx - 13, -1, hz + 2 + Math.sin(ph * 8)], [bx - 6, 1, hz - 4], 2, hair);
    // 手と握り、滑車
    S.chain([[bx - 1, 5.4, bz + 6], [x + 2, 4, z - 9]], 1.7, 1.5, flesh, null, 1);
    S.chain([[bx - 1, -3.4, bz + 6], [x + 2, -1, z - 9]], 1.7, 1.5, flesh, null, 1);
    S.box(x + 1.4, 1.4, z - 8, 1.6, 3.4, 2.2, grip);
    S.beam([x, 1, z - 2], [x + 1.4, 1.4, z - 7], 0.8, metal);
    S.xf(Rx(Math.PI / 2), [x, 1, z]);
    S.cyl(x, 1, z - 1.8, z + 1.8, 3.8, 3.8, metal, (lx, ly, lz, a, b, c) => (Math.abs(c) > 0.9 && Math.hypot(lx - x, ly - 1) < 1.3 ? ramp("#181c34") : metal));
    S.xf(null);
    // 風の線
    if (fast) {
      for (let i = 0; i < 5; i++) {
        const u = (t * 3 + i * 7) % 14;
        const sx = x - 9 - u, sz = bz + 16 - i * 6;
        for (let k = 0; k < 7; k++) {
          const px0 = sx - k;
          if (px0 > -25) S.pt(px0, 7, sz + k * 0.36, hx(k < 3 ? "#7ca4e0" : "#aac8f0"), true);
        }
      }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return zipline_ride_iso;
},
function(){
const towel_warmer_iso = (() => {
  // タオルウォーマー　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 52, OY = 63, K = 0.708;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const white = ramp("#dae0ee", 0.45), inner = ramp("#8c6c84", 0.45), foot = ramp("#474e70"), panel = ramp("#1c3c48", 0.3), rail = ramp("#c0c8dc"), handle = ramp("#606a94");
  const pink = ramp("#ec84a0", 0.4), blue = ramp("#60a8dc", 0.4), cream = ramp("#f4d494", 0.4), glass = ramp("#b8e4f8", 0.3), shine = ramp("#ffffff", 0.2);

  function towel(S, x, z, mat) {
    S.xf(Rx(Math.PI / 2), [x, -1, z]);
    // 端の渦巻きが手前(+y)を向く
    S.cyl(x, -1, z - 10, z + 9, 5.8, 5.8, mat, (lx, ly, lz, a, b, c) => {
      if (Math.abs(c) < 0.9) return lz - z > 5 && lz - z < 7 ? white : mat;
      const u = lx - x, v = ly + 1, r = Math.hypot(u, v), q = Math.atan2(v, u);
      return ((r - q * 0.4 + 10) % 2.4) < 0.85 && r > 0.8 ? ramp("#8c4c74") : mat;
    });
    S.xf(null);
  }
  function build(t, S) {
    const open = ease(6, 18, t) - ease(34, 46, t);
    // 本体（手前を開けた箱）
    S.box(0, -12, 30, 16, 2, 25, inner, (x, y, z, a, b, c) => (b > 0.9 ? inner : white));
    S.box(-14.5, 0, 30, 1.6, 13, 25, white);
    S.box(14.5, 0, 30, 1.6, 13, 25, white);
    S.box(0, 0, 6, 16, 13, 2, white);
    S.box(0, 0, 57, 16, 13, 4, white, (x, y, z, a, b, c) => {
      if (b > 0.9 && x > -12 && x < 0 && Math.abs(z - 57) < 2.4) return (Math.abs(z - 57) < 0.7 && Math.floor((x + 12) / 2) % 2 === 0) ? flat("#60f0b0") : panel;
      return white;
    });
    S.ell(9, 13.2, 57, 2, 1.4, 2, flat(t % 24 < 12 ? "#ff8c28" : "#c85a14"));
    S.ell(3.6, 13.2, 57, 1.6, 1.2, 1.6, foot);
    for (const x of [-12, 12]) for (const y of [-10, 9]) S.cyl(x, y, 0, 4, 2.4, 2.4, foot);
    S.box(0, -1, 30, 13, 10.5, 0.8, rail);
    towel(S, -6.4, 14.4, pink); towel(S, 6.4, 14.4, blue); towel(S, 0, 24, cream);
    towel(S, -6.4, 37.2, cream); towel(S, 6.4, 37.2, pink); towel(S, 0, 46.8, blue);
    // 左開きのガラス扉
    S.xf(Rz(open * 1.75), [-15, 13.6, 0]);
    const y = 13.6, z0 = 8, z1 = 53;
    for (const [cx, cz, a, c] of [[0, z0 + 1, 15, 1.2], [0, z1 - 1, 15, 1.2], [-13.8, 30.5, 1.2, 22.5], [13.8, 30.5, 1.2, 22.5]]) S.box(cx, y, cz, a, 0.9, c, white);
    S.box(0, y - 0.4, 30.5, 14, 0.4, 21.5, glass, (lx, ly, lz) => {
      const d = lx * 0.9 + lz - 36;
      return (d > -4 && d < -2) || (d > 1 && d < 2) ? shine : null;
    });
    S.box(10.5, y + 1.6, 30.5, 1.1, 1.1, 8, handle);
    S.xf(null);
    // あふれる湯気
    if (open > 0.3) {
      for (let i = 0; i < 6; i++) {
        const u = ((t * 2 + i * 8) % 48) / 48;
        const x = -10 + i * 4 + Math.sin(u * 6 + i) * 3, z = 36 + u * 30, yy = 13 + u * 6;
        const r = (1 + Math.sin(u * Math.PI) * 2.8) * open;
        for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
          const d = Math.hypot(dx, dy);
          if (d <= r) S.pt(x, yy, z, hx(d > r - 1.2 ? (dx + dy > 0 ? "#a8b4d8" : "#e4eaf8") : "#ffffff"), false, dx, dy);
        }
      }
    } else {
      for (const [x, off] of [[-7, 4], [6, 16]]) {
        const u = ((t + off) % 24) / 24;
        for (let j = 0; j < 5; j++) {
          const q = x + Math.sin(u * 6.283 + j * 0.9) * 2;
          S.pt(q, 0, 62 + u * 9 + j * 1.2, hx("#ffffff")); S.pt(q, 0, 62 + u * 9 + j * 1.2, hx("#b4bfdc"), false, 1, 0);
        }
      }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return towel_warmer_iso;
},
function(){
const mead_horn_iso = (() => {
  // 角杯のはちみつ酒　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 61, K = 0.918;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const horn = ramp("#a86c30", 0.55), hornL = ramp("#d09c54"), silver = ramp("#a4acc8", 0.55), gem = flat("#30c8e0"), mead = ramp("#e8980c", 0.45), meadL = ramp("#ffc420", 0.4), foam = ramp("#fff0c4", 0.3);

  function build(t, S) {
    const ph = t * Math.PI / 24;
    // 台座
    for (const [x, y] of [[-6, 10], [-6, -10], [13, 9], [13, -9]]) {
      S.beam([x, y, 1], [x < 0 ? 2 : 6, 0, 12], 1.4, silver);
      S.ell(x, y, 1, 2.8, 2.8, 2, silver);
    }
    S.ell(4, 0, 12, 4.4, 4.4, 3, silver);
    // 曲がった角（杯の口が上）
    const P = [[-13, 0, 33], [-12, 0, 7], [8, -2, 4], [26, -4, 22]];
    const bez = k => {
      const u = 1 - k;
      return [0, 1, 2].map(i => u * u * u * P[0][i] + 3 * u * u * k * P[1][i] + 3 * u * k * k * P[2][i] + k * k * k * P[3][i]);
    };
    const rad = k => 12.5 * Math.pow(1 - k, 1.05) + 1.3;
    S.group(() => {
      for (let i = 0; i <= 34; i++) {
        const k = i / 34, p = bez(k), r = rad(k);
        const band = (k > 0.2 && k < 0.3) || (k > 0.55 && k < 0.63);
        const mat = band ? silver : (i === 13 || i === 15 || i === 25 ? hornL : horn);
        S.ell(p[0], p[1], p[2], r, r, r, mat, null, -1e9, 33);
      }
    });
    for (const k of [0.25, 0.59]) { const p = bez(k), r = rad(k) * 0.72; S.ell(p[0] + r * 0.4, p[1] + r, p[2] + r * 0.5, 1.6, 1.6, 1.6, gem); }
    const e = bez(1);
    S.ell(e[0] + 0.5, e[1], e[2] + 0.5, 2.8, 2.8, 2.8, silver);
    // 銀の縁と酒
    S.cyl(-13, 0, 29.5, 34, 13.4, 14.4, silver, (x, y, z, a, b, c) => {
      const r = Math.hypot(x + 13, y);
      if (c > 0.9) return r > 11.8 ? silver : mead;
      return Math.floor(Math.atan2(y, x + 13) * 5 + 20) % 3 === 0 && Math.abs(z - 31.6) < 1 ? flat("#58608c") : silver;
    });
    // 泡
    [[-19, -4, 4.4], [-13, -7, 4.8], [-7, -4, 4.2], [-13, 0, 6], [-19, 4, 4], [-8, 4, 4.2], [-13, 7, 4.4]].forEach((b, i) => {
      const s = Math.sin(ph * 3 + i * 2) * 0.7;
      S.ell(b[0], b[1], 34.4 + s, b[2] + s * 0.3, b[2] + s * 0.3, b[2] * 0.85, foam, null, 33);
    });
    // あふれる泡
    const u = t % 48;
    const l = 3 + ease(0, 30, u) * 13 - ease(40, 47, u) * 13;
    S.chain([[-10, 11, 34.5], [-9, 14.4, 33]], 3, 2.6, foam, null, 1);
    S.chain([[-9, 14.6, 33], [-8.6, 14.8, 33 - l]], 2.4, 1.7, foam, null, 1);
    S.ell(-8.6, 14.8, 32 - l, 2.5, 2.5, 3, foam);
    // 蜜の滴
    const d = (t + 20) % 24;
    const z = 27 - d * d * 0.045;
    S.ell(0.5, 4, z, 2, 2, 2.6, meadL);
    S.pt(0.5, 4, z + 3.6, mead[2], true); S.pt(1.5, 6, z + 0.6, hx("#ffffff"), true);
    [[-27, -4, 42], [2, -12, 40], [24, -8, 38]].forEach((p, i) => {
      const s = (t + i * 8) % 24;
      if (s < 10) S.spark(p[0], p[1], p[2], s < 3 || s > 6 ? 1 : 2, hx("#ffcc30"));
    });
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return mead_horn_iso;
},
function(){
const paper_cutting_red_iso = (() => {
  // 赤い切り紙細工　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 62, K = 0.798;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const red = ramp("#c81a2c", 0.5), redL = ramp("#e83438", 0.45), redD = ramp("#9c1024"), stand = ramp("#3a2a30"), standL = ramp("#8a5a30");
  const g0 = flat("#ffedc0"), g1 = flat("#ffe08a"), g2 = flat("#fffbd0"), g3 = flat("#ffffff");

  // 透かし模様：trueなら紙
  function fish(u, v) {
    const bend = v - u * u * 0.012;
    if ((u * u) / 56 + (bend * bend) / 18 <= 1) {
      if (Math.hypot(u - 4, bend + 0.5) < 1.3) return false;
      return !(Math.abs(u - 1 + bend * bend * 0.12) < 0.6 && Math.abs(bend) < 3);
    }
    if (u < -5 && u > -12.5 && Math.abs(bend) < (-u - 5) * 0.75 + 0.6) return !(u < -9.5 && Math.abs(bend) < (-u - 9.5) * 0.9);
    return u > -3 && u < 2 && Math.abs(bend) > 3.6 && Math.abs(bend) < 6.2 - (u + 3) * 0.5;
  }
  function flower(u, v, size0) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    const e = size0 * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.5));
    if (r > e || (r > 1.6 && r < 2.8)) return false;
    return !(r > 3.6 && r < e - 1.4 && Math.abs(Math.sin(a * 2.5)) < 0.24);
  }
  function isPaper(u, v) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    if (r > 23) {
      const k = ((a / 6.2832 * 16 + 0.5) % 1 + 1) % 1;
      return Math.hypot((k - 0.5) * r * 0.39, r - 25.8) >= 1.6;
    }
    if (fish(u - 2, -v - 16) || fish(-u - 2, v - 16)) return true;
    if (flower(u - 17, v, 6.5) || flower(u + 17, v, 6.5) || flower(u, v, 7.6)) return true;
    let paper = false;
    for (let i = 0; i < 4; i++) {
      const q = i * Math.PI / 2 + Math.PI / 4;
      const lu = u * Math.cos(q) + v * Math.sin(q), lv = -u * Math.sin(q) + v * Math.cos(q);
      if (Math.abs(lv) < 0.8 && lu > 7 && lu < 24) paper = true;
      if ((lu - 18) * (lu - 18) + lv * lv < 6) paper = lu < 17 || Math.abs(lv) > 0.6;
    }
    return paper;
  }
  function build(t, S) {
    const ph = t * Math.PI / 24;
    const open = 0.93 + 0.07 * Math.sin(ph);
    const rot = Math.sin(ph) * 0.07;
    const C = Math.cos(rot), Sn = Math.sin(rot);
    const beam = ((t * 2) % 96) - 20;
    // 台
    S.box(0, 0, 3, 19, 8, 3, stand, (x, y, z, a, b, c) => (c > 0.9 && Math.abs(y) < 2 ? standL : stand));
    for (const x of [-14, 14]) S.box(x, 0, 8, 2.2, 3.4, 3, standL);
    // 立てた円い切り紙（局所座標 lx=右, ly=下）
    const cz = 36;
    S.xf(mul(Rz(Math.sin(ph) * 0.12), Rx(-Math.PI / 2)), [0, 0, cz]);
    S.cyl(0, 0, cz - 1.5, cz + 1.5, 29.6 * open, 29.6 * open, redD, (x, y, z, a, b, c) => {
      const dx = x / open, dy = y / open;
      const u = dx * C + dy * Sn, v = -dx * Sn + dy * C;
      const r = Math.hypot(u, v), q = Math.atan2(v, u);
      if (r > 27.4 + 2.2 * Math.abs(Math.cos(q * 8))) return null;
      if (c < 0.9) return redD;
      const glow = Math.abs(x + y * 0.5 + 18 - beam);
      if (isPaper(u, v)) return glow < 3 ? redL : red;
      return glow < 4 ? g3 : glow < 9 ? g2 : r < 14 ? g1 : g0;
    });
    S.xf(null);
    const s = t % 24;
    if (s < 10) S.spark(22, 4, 62, s < 3 || s > 6 ? 1 : 2, hx("#ffcc30"));
    else if (s > 12 && s < 22) S.spark(-22, 6, 14, s < 15 || s > 18 ? 1 : 2, hx("#ffcc30"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return paper_cutting_red_iso;
},
function(){
const petanque_balls_iso = (() => {
  // ペタンク　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 45, OY = 42, K = 0.667;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const sand = ramp("#dab066", 0.45), sandD = ramp("#c4964e", 0.45), edge = ramp("#a87a3c"), steel = ramp("#a4aec8", 0.65), groove = ramp("#66708e", 0.55);
  const jack = ramp("#ffc820", 0.45), shadow = ramp("#a87a3c", 0.3), white = hx("#ffffff");

  function build(t, S) {
    // 転がる球：0-18で寄り、当たって、後半ゆっくり戻る
    const go = t < 18 ? 1 - Math.pow(1 - t / 18, 1.8) : t < 30 ? 1 : 1 - ease(30, 47, t);
    const push = ease(18, 24, t) - ease(32, 46, t);
    S.cyl(0, 0, -5, 0, 30, 29, edge, (x, y, z, a, b, c) => {
      if (c < 0.9) return edge;
      const h = ((Math.floor(x) * 37 + Math.floor(y) * 91) % 23 + 23) % 23;
      return h === 0 ? ramp("#fbe4ac", 0.3) : h < 3 ? sandD : sand;
    });
    function ball(x, y, r, spin) {
      S.ell(x + 1.5, y - 1.5, 0, r * 0.95, r * 0.95, 0.5, shadow);
      S.ell(x, y, r, r, r, r, steel, (lx, ly, lz) => {
        const u = lx - x, w = lz - r;
        const k = u * Math.cos(spin) + w * Math.sin(spin);
        return Math.abs(Math.abs(k) - r * 0.3) < 0.55 ? groove : steel;
      });
      S.pt(x - r * 0.15, y + r * 0.5, r + r * 0.82, white, true);
      S.pt(x - r * 0.15, y + r * 0.5, r + r * 0.82, white, true, 1, 0);
      S.pt(x - r * 0.15, y + r * 0.5, r + r * 0.82, white, true, 0, 1);
    }
    ball(-11, -18, 7.5, -0.5);
    ball(6 + push * 7, -7 - push * 3, 8.5, 0.7 + push * 1.4);
    S.ell(15, 9, 4.4, 4.6, 4.6, 4.6, jack);
    const mx = -15 + go * 13, my = 23 - go * 12;
    ball(mx, my, 9, go * 6);
    if (t > 2 && t < 16) {
      for (let i = 0; i < 4; i++) {
        const x = mx - 9 - i * 3 - (t % 3), y = my + 8 + i * 2 - (i % 2) * 4;
        S.pt(x, y, 1, hx("#fbe4ac"), true); S.pt(x, y, 1, hx("#a87a3c"), true, 0, 1); S.pt(x, y, 1, hx("#fbe4ac"), true, 1, 0);
      }
    }
    if (t >= 18 && t < 25) {
      const k = t - 18, x = 6, y = 4;
      S.spark(x, y, 16, k < 3 ? 3 : 2, hx("#ffd020"));
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        S.pt(x, y, 16, white, false, dx * (3 + k), dy * (3 + k));
        S.pt(x, y, 16, hx("#e8841c"), false, dx * (4 + k), dy * (4 + k));
      }
    }
    if (t % 24 >= 8 && t % 24 < 14) S.spark(-11, -16, 15, 2, hx("#d8ecff"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return petanque_balls_iso;
},
function(){
const kodama_iso = (() => {
  // こだまの木霊　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 42, OY = 58, K = 0.81;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const spirit = ramp("#cff0da", 0.4), limb = ramp("#a8dcc4", 0.4), bark = ramp("#825430"), moss = ramp("#58a844"), mossL = ramp("#94d058", 0.45), eye = flat("#1c3c40");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const shake = t >= 30 && t < 40 ? (t % 2 ? 0.1 : -0.1) : 0;
    const tilt = 0.38 * Math.sin(ph) + shake;
    // 苔の枝（画面の左右に渡る）
    S.group(() => {
      S.chain([[-27, 6, 2], [-12, 2, 7], [6, -1, 8], [27, -5, 11]], 5.4, 3.6, bark, (x, y, z) => (z > 11.4 || Math.floor((x * 0.7 + z) % 9 + 9) % 9 === 0 ? (z > 11.4 ? moss : ramp("#5c3a22")) : bark), 1.5);
    });
    S.chain([[12, -2, 7], [20, 9, 2], [23, 15, 2]], 2.4, 1.4, bark, null, 1);
    S.chain([[-20, 4, 6], [-23, -3, 16]], 2, 1.2, bark, null, 1);
    for (const [x, y, z, r] of [[-15, 3, 10, 5], [-8, -1, 12, 3.4], [13, -1, 13, 5.4], [20, -5, 13, 3.6], [-24, 6, 6, 3.2], [2, -5, 12, 4]]) {
      S.ell(x, y, z, r, r * 0.9, r * 0.55, moss);
      S.ell(x - 1, y + 1, z + r * 0.4, r * 0.5, r * 0.5, r * 0.3, mossL);
    }
    S.ell(-23.4, -3, 18, 4, 2.6, 2, mossL); S.ell(28, -5, 14, 3.6, 2.4, 2, mossL);
    // 体（枝に腰かけ、足をぶらぶら）
    S.cyl(0, 0, 13, 27, 6.6, 3.8, spirit);
    for (const s of [-1, 1]) S.chain([[s * 4, 1, 24], [s * 8, 3, 19], [s * 9, 5, 14]], 2.2, 1.8, limb, null, 1);
    const kick = Math.sin(ph * 2) * 2.4;
    for (const s of [-1, 1]) S.chain([[s * 3, 2, 14], [s * 3.6, 8, 13], [s * 4, 10 + s * kick, 4]], 2.5, 2, spirit, null, 1);
    // 頭をくるりと傾ける
    S.xf(mul(Rz(-0.1), Ry(tilt)), [0, 0, 27]);
    S.ell(0, 0, 40, 14.5, 12, 13, spirit, (x, y, z, a, b, c, sx, sy) => (z < 34 && (sx + sy) % 2 ? limb : spirit));
    S.ell(-5.4, 11, 40, 2.6, 2, 3.6, eye);
    S.ell(5, 11.2, 38.6, 2.2, 1.8, 3, eye);
    S.pt(-6, 13.2, 41.8, hx("#c8fff0"), true); S.pt(4.4, 13.2, 40, hx("#c8fff0"), true);
    S.ell(0, 11.2, 33, 1.8, 1.6, shake ? 2.2 : 1.4, eye);
    // 頭の若葉
    S.beam([1, 0, 52], [2.4, 0, 57], 0.6, moss);
    S.ell(5.4, 0, 57.6, 3.8, 2.4, 1.6, mossL);
    S.xf(null);
    // こぼれる光の粒
    for (let i = 0; i < 9; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const s = i % 2 ? 1 : -1;
      const x = s * (17 + (i % 3) * 3) + Math.sin(i * 2.3 + u * 5) * 3, y = 4 - s * 3, z = 52 - (i % 4) * 3 - u * 36;
      S.pt(x, y, z, hx("#e8c830"));
      if (u < 0.75 && (t + i) % 8 < 5) {
        S.pt(x, y, z, hx("#fff6a0"));
        for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) S.pt(x, y, z, hx("#8cd870"), false, dx, dy);
      }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return kodama_iso;
},
function(){
const kebaya_iso = (() => {
  // ケバヤ衣装　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 43, OY = 65, K = 0.907;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const pink = ramp("#f8b4c4", 0.45), lace = ramp("#fff0f2", 0.35), inner = ramp("#d44878"), flesh = ramp("#f0b890"), wood = ramp("#b8844c");
  const batik = ramp("#80451c", 0.45), batikD = ramp("#3c1c10", 0.3), batikL = ramp("#e8c078", 0.4), cream = ramp("#f8e4b0", 0.3), gold = ramp("#e8ac20", 0.4), bloom = hx("#d8487c"), green = hx("#5ca878");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const sway = Math.sin(ph * 2) * 1.8;
    // 台座
    S.cyl(0, 0, 0, 2.4, 13, 12, wood);
    // 腰巻き（蝋染め）
    S.group(() => {
      for (let i = 0; i < 8; i++) {
        const z0 = 3 + i * 3.4, z1 = z0 + 3.4, k = 1 - i / 8;
        const off = sway * k * k;
        S.cyl(off, -off * 0.5, z0, z1, 11.6 + Math.sin(k * 2.6) * 1.2 - k, 11.6 + Math.sin((k - 0.125) * 2.6) * 1.2 - (k - 0.125), batik, (x, y, z) => {
          const q = Math.atan2(y + off * 0.5, x - off) * 12.5, w = z - 3;
          if (w < 3.6) return w < 1.2 ? batikD : w < 2.6 ? (Math.floor(q / 2 + 40) % 2 ? batikL : batikD) : cream;
          if (Math.abs(q - 15.4) < 0.7) return batikD;
          const d = (((q + w) % 9) + 9) % 9, e = (((q - w) % 9) + 9) % 9;
          if (d < 1.2 || e < 1.2) return batikL;
          if (Math.abs(d - 5) < 1.2 && Math.abs(e - 5) < 1.2) return cream;
          return batik;
        });
      }
    });
    // 上衣（裾が揺れる）
    S.group(() => {
      for (let i = 0; i <= 14; i++) {
        const k = i / 14, z = 27 + k * 24;
        const rx = k < 0.45 ? 14.4 - k * 11 : 9.45 + (k - 0.45) * 7;
        const off = sway * 0.5 * (1 - k);
        S.cyl(off, 0, z, z + 1.8, rx, rx, pink, (x, y, zz) => {
          const q = Math.atan2(y, x - off), dq = q - 1.15;
          if (zz > 36 && Math.abs(dq) < (zz - 36) * 0.042) return zz < 46 ? inner : flesh;
          if (zz > 36 && Math.abs(dq) < (zz - 36) * 0.042 + 0.15) return lace;
          if (zz < 29) return Math.floor(q * 9 + 40) % 2 ? lace : pink;
          if (zz < 36 && Math.abs(dq) < 0.07) return inner;
          return pink;
        });
      }
    });
    // 肩と首元の掛け具
    S.ell(0, 0, 51.6, 12.4, 10, 3.4, pink);
    S.cyl(0, 0, 53, 59, 3.4, 2.8, wood);
    S.ell(0, 0, 60, 4, 4, 2.4, wood);
    // 袖
    for (const s of [-1, 1]) {
      const end = [s * 20 + sway * 0.6, 3, 30];
      S.group(() => {
        S.chain([[s * 10, 0, 51], [s * 16, 0, 42], end], 4.6, 3.2, pink, null, 1.2);
      });
      S.ell(end[0], end[1], end[2] - 1.4, 3.6, 3.6, 1.2, lace);
    }
    // ブローチ
    for (const z of [35, 30.4]) {
      const r = 14.4 - (z - 27) / 24 * 11 + 0.3;
      S.ell(sway * 0.3 + Math.cos(1.15) * r, Math.sin(1.15) * r, z, 1.9, 1.9, 1.9, gold);
    }
    // 花の刺繍
    const flowers = [[0.35, 33], [0.55, 44], [1.95, 33], [1.7, 45], [2.5, 39], [-0.1, 40], [1.62, 29.5], [0.62, 29.5]];
    flowers.forEach(([q, z], i) => {
      const k = (z - 27) / 24, rx = (k < 0.45 ? 14.4 - k * 11 : 9.45 + (k - 0.45) * 7) + 0.4;
      const x = Math.cos(q) * rx + sway * 0.5 * (1 - k), y = Math.sin(q) * rx;
      const lit = Math.floor((t + i * 7) / 4) % 6 === 0;
      const c = lit ? hx("#ffffff") : bloom;
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) S.pt(x, y, z, c, true, dx, dy);
      S.pt(x, y, z, hx("#ffc830"), true);
      S.pt(x, y, z, green, true, 2, 2); S.pt(x, y, z, green, true, 1, 2);
      if (lit) for (const d of [-2, 2]) { S.pt(x, y, z, hx("#ffd860"), false, d, 0); S.pt(x, y, z, hx("#ffd860"), false, 0, d); }
    });
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return kebaya_iso;
},
function(){
const archerfish_iso = (() => {
  // テッポウウオ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 55, K = 0.731;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const silver = ramp("#bcc8dc", 0.55), belly = ramp("#e8eef8", 0.35), band = ramp("#2c3454", 0.4), fin = ramp("#e8c030", 0.45), finD = ramp("#5c6c90");
  const leaf = ramp("#348a40"), vein = hx("#9cd468"), bark = ramp("#825430"), bug = ramp("#c8202c"), bugD = ramp("#2c2438", 0.3), eyeY = ramp("#ffd838", 0.4), eye = flat("#141828");
  const water = ramp("#489ed8", 0.45), deep = ramp("#3278b8"), floor = ramp("#8a7a68"), foam = hx("#e8faff"), drop = hx("#63c0ee"), shot = ramp("#a8ecff", 0.4);

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const hit = 18, bob = Math.sin(ph * 2) * 1.2, wag = Math.sin(ph * 4) * 2;
    // 水の断面（奥の2面と底）
    const wall = (x, y, z) => {
      if (z > 20.6) return ramp("#a8e4f8", 0.3);
      return z > 14 ? water : deep;
    };
    S.box(-23, 0, 11, 1, 20, 11, water, wall);
    S.box(0, -20, 11, 23, 1, 11, water, wall);
    S.box(0, 0, -2, 23, 20, 2, floor);
    for (const [x, y, h, q] of [[-17, 13, 17, 0], [-19, -12, 21, 2], [15, -15, 12, 4]]) {
      for (let k = 0; k < h; k += 1.5) S.ell(x + Math.sin(k * 0.3 - ph * 2 + q) * 1.6, y, k, 1.1, 1.1, 1.4, leaf);
    }
    // 水面の縁
    for (let k = -22; k <= 22; k += 0.6) {
      const z = 22 + Math.sin(k * 0.42 + ph * 3);
      S.pt(-22, Math.max(-19, Math.min(19, k)), z, foam, true);
      S.pt(k, -19, z, foam, true);
    }
    // 魚：口を斜め上へ
    const c = [-4, 2, 11 + bob];
    const M = mul(Rz(-0.12), Ry(-0.62));
    S.xf(M, c);
    const X = v => c[0] + v, Z = v => c[2] + v;
    S.fpr(c[1] - 0.8, c[1] + 0.8, [[X(-11), Z(2)], [X(-19), Z(8 - wag)], [X(-17), Z(0)], [X(-19), Z(-7 - wag)], [X(-11), Z(-2)]], fin);
    S.fpr(c[1] - 0.7, c[1] + 0.7, [[X(-10), Z(6)], [X(-6), Z(14)], [X(4), Z(7)]], finD);
    S.fpr(c[1] - 0.7, c[1] + 0.7, [[X(-9), Z(-6)], [X(-7), Z(-12)], [X(0), Z(-7)]], fin);
    S.group(() => {
      const pat = (x, y, z) => {
        const u = x - c[0], v = z - c[2];
        for (const b of [-8, -2, 4]) if (Math.abs(u - b - v * 0.1) < 1.6 && v > -2.5) return band;
        return v < -3 ? belly : silver;
      };
      S.ell(c[0] - 1, c[1], c[2], 14, 5.6, 8.8, silver, pat);
      S.ell(c[0] + 7, c[1], c[2] + 0.4, 9.5, 4.6, 6, silver, pat);
      S.ell(c[0] - 10, c[1], c[2], 7, 3, 4, silver, pat);
    });
    S.ell(X(8), c[1] + 4.6, Z(2.4), 3.2, 1.6, 3.2, eyeY);
    S.ell(X(8.8), c[1] + 5.8, Z(2.8), 1.6, 1, 1.7, eye);
    S.pt(X(8.6), c[1] + 7, Z(4), hx("#ffffff"), true);
    S.line([X(10), c[1] + 4.2, Z(-1.6)], [X(16), c[1] + 1.4, Z(0.4)], hx("#2c3454"), true);
    S.line([X(3), c[1] + 6, Z(5)], [X(2), c[1] + 6.4, Z(0)], hx("#5c6c90"), true);
    S.tri([X(0), c[1] + 6, Z(-1)], [X(-7), c[1] + 9, Z(-4 + wag * 0.5)], [X(-1), c[1] + 6, Z(-6)], 1.2, fin);
    const local = [c[0] + 16.4, c[1], c[2] + 0.4];
    S.xf(null);
    const d0 = [local[0] - c[0], local[1] - c[1], local[2] - c[2]];
    const tip = [0, 1, 2].map(i => c[i] + M[i * 3] * d0[0] + M[i * 3 + 1] * d0[1] + M[i * 3 + 2] * d0[2]);
    // 枝と葉
    const target = [18, -2, 46];
    S.chain([[-2, -20, 52], [8, -13, 51], [15, -8, 47]], 2.2, 1.6, bark, null, 1);
    S.tri([11, -9, 49], [1, -4, 45], [9, 6, 46], 1.8, leaf); S.tri([11, -9, 49], [9, 6, 46], [16, -1, 49], 1.8, leaf);
    S.tri([15, -8, 45], [13, 0, 40], [23, 7, 38], 1.8, leaf); S.tri([15, -8, 45], [23, 7, 38], [27, -3, 42], 1.8, leaf);
    S.line([15, -8, 46.4], [22, 4, 40], vein, true); S.line([11, -9, 50.4], [8, 3, 47.6], vein, true);
    // 虫：撃たれて落ち、また戻る
    let p = [target[0], target[1], target[2] + 1.6];
    if (t >= hit && t < 34) {
      const k = t - hit;
      p = [18 + k * 0.4, -2 + k * 0.5, 47.6 - k * k * 0.16 + Math.min(k, 3)];
    } else if (t >= 34) {
      const k = ease(34, 47, t);
      p = [24 - k * 6, 6 - k * 8, 26.6 + k * 21];
    }
    if (p[2] > 23) {
      S.ell(p[0], p[1], p[2], 4.4, 3.8, 3.6, bug);
      S.ell(p[0] - 3.8, p[1], p[2] + 0.4, 2.4, 2.4, 2.4, bugD);
      S.line([p[0] - 2, p[1], p[2] + 3], [p[0] + 3, p[1], p[2] + 2.6], hx("#2c2438"), true);
      if (t >= 34) { S.pt(p[0], p[1], p[2] + 4 + (t % 2), hx("#8c9cbc")); S.pt(p[0], p[1], p[2] + 5 + (t % 2), hx("#8c9cbc"), false, 1, 0); }
    } else {
      for (const [dx, dz] of [[-4, 1], [-2, 4], [0, 5], [2, 4], [4, 1]]) { S.pt(p[0] + dx, p[1], 23 + dz, foam); S.pt(p[0] + dx, p[1], 22 + dz, drop); }
    }
    // 水の弾
    if (t >= 11 && t <= hit + 1) {
      const u = Math.min(1, (t - 11) / (hit - 11));
      for (let k = 0; k < 5; k++) {
        const v = u - k * 0.13;
        if (v < 0) continue;
        const q = [0, 1, 2].map(i => tip[i] + (target[i] - tip[i]) * v);
        q[2] += Math.sin(v * Math.PI) * 3;
        const r = 2.6 - k * 0.35;
        S.ell(q[0], q[1], q[2], r, r, r, shot);
      }
    }
    if (t >= hit && t < hit + 5) S.spark(target[0], target[1] + 3, target[2], t < hit + 2 ? 4 : 2, hx("#8fd8ff"));
    // 泡
    for (let i = 0; i < 3; i++) {
      const u = (t + i * 16) % 48;
      const x = 14 + Math.sin(u * 0.3) * 1.5, y = -6 + i * 8, z = 2 + u * 0.46;
      S.pt(x, y, z, hx("#d8f6ff"), true); if (i) S.pt(x, y, z, hx("#a8e4f8"), true, 1, 0);
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return archerfish_iso;
},
function(){
const douhua_iso = (() => {
  // 豆花のデザート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 62, K = 0.81;
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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
  function hx(h) { return pack(rgb(h)); }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk === undefined ? 0.52 : dk;
    return [mix(b, [36, 20, 52], d), mix(b, [36, 20, 52], d * 0.5), b, mix(b, [255, 246, 218], 0.3), mix(b, [255, 246, 218], 0.6)].map(pack);
  }
  function flat(h) { const c = hx(h); return [c, c, c, c, c]; }
  function ease(a, b, v) { const u = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a); return u * u * (3 - 2 * u); }
  const OUT = hx("#251728"), WHITE = hx("#ffffff");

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
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], post = [], curM = null, curT = null, gid = 0;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const m = curM, t = curT;
    return [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = gid || prims.length + 1;
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    const pad = o.pad || 0;
    for (const q of o.pts || [o.c]) {
      const w = world(q[0], q[1], q[2]), x = OX + K * (w[0] - w[1]), y = OY + K * ((w[0] + w[1]) * 0.5 - w[2]);
      if (x < a) a = x; if (x > c) c = x; if (y < b) b = y; if (y > d) d = y;
    }
    const ex = K * (o.pts ? pad * 1.4143 : o.r * 1.4143) + 1, ey = K * (o.pts ? pad * 1.2248 : o.r * 1.2248) + 1;
    o.bb = [Math.max(1, Math.floor(a - ex)), Math.min(size - 2, Math.ceil(c + ex)), Math.max(1, Math.floor(b - ey)), Math.min(size - 2, Math.ceil(d + ey))];
    prims.push(o);
  }
  function bounds(pts) {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const p of pts) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; }
    return [[(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2], Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2];
  }
  function polyPlanes(pts, ax) { // 凸多角形を2軸平面に取り、側面の法線を作る
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const v = area < 0 ? pts.slice().reverse() : pts, out = [];
    for (let i = 0; i < v.length; i++) {
      const p = v[i], q = v[(i + 1) % v.length];
      let ex = q[0] - p[0], ey = q[1] - p[1];
      const l = Math.hypot(ex, ey); if (l < 1e-6) continue; ex /= l; ey /= l;
      const a = ey, b = -ex, d = a * p[0] + b * p[1];
      out.push(ax === 0 ? [a, b, 0, d] : ax === 1 ? [a, 0, b, d] : [0, a, b, d]);
    }
    return out;
  }
  function prism(pl, pts, mat, pat) {
    const b = bounds(pts);
    add(0, { pl: pl.flat(), c: b[0], r: b[1], pts, mat, pat });
  }
  const S = {
    // world = M * (local - pivot) + pivot + T
    group(fn) { const prev = gid; gid = prev || prims.length + 1; fn(); gid = prev; }, // 同じ部品として扱う（中に境目の線を入れない）
    tri(a, b, c, th, mat, pat) { // 厚みのある三角板
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return; n = [n[0] / l, n[1] / l, n[2] / l];
      const d = n[0] * a[0] + n[1] * a[1] + n[2] * a[2];
      const pl = [n[0], n[1], n[2], d + th / 2, -n[0], -n[1], -n[2], -d + th / 2];
      const p = [a, b, c];
      for (let i = 0; i < 3; i++) {
        const q = p[i], r = p[(i + 1) % 3], o = p[(i + 2) % 3];
        const ex = r[0] - q[0], ey = r[1] - q[1], ez = r[2] - q[2];
        let m = [ey * n[2] - ez * n[1], ez * n[0] - ex * n[2], ex * n[1] - ey * n[0]];
        const k = Math.hypot(m[0], m[1], m[2]) || 1; m = [m[0] / k, m[1] / k, m[2] / k];
        if (m[0] * (o[0] - q[0]) + m[1] * (o[1] - q[1]) + m[2] * (o[2] - q[2]) > 0) m = [-m[0], -m[1], -m[2]];
        pl.push(m[0], m[1], m[2], m[0] * q[0] + m[1] * q[1] + m[2] * q[2] + 0.05);
      }
      // 見る側を向いた面の法線で陰影をつける
      const w = curM ? [curM[0] * n[0] + curM[1] * n[1] + curM[2] * n[2], curM[3] * n[0] + curM[4] * n[1] + curM[5] * n[2], curM[6] * n[0] + curM[7] * n[1] + curM[8] * n[2]] : n;
      const nrm = w[0] + w[1] + w[2] < 0 ? [-n[0], -n[1], -n[2]] : n;
      const bb = bounds([a, b, c]);
      add(0, { pl, c: bb[0], r: bb[1] + th, pts: p, pad: th, mat, pat, nrm });
    },
    sheet(fn, nu, nv, th, mat, pat) { // fn(u,v)（0〜1）で表す曲面
      S.group(() => {
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) {
          const a = fn(i / nu, j / nv), b = fn((i + 1) / nu, j / nv), c = fn((i + 1) / nu, (j + 1) / nv), d = fn(i / nu, (j + 1) / nv);
          S.tri(a, b, c, th, mat, pat); S.tri(a, c, d, th, mat, pat);
        }
      });
    },
    xf(M, pivot, T) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = T || [0, 0, 0];
      curM = M;
      curT = [p[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]) + v[0], p[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]) + v[1], p[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2]) + v[2]];
    },
    box(cx, cy, cz, a, b, c, mat, pat) {
      const pl = [1, 0, 0, cx + a, -1, 0, 0, -(cx - a), 0, 1, 0, cy + b, 0, -1, 0, -(cy - b), 0, 0, 1, cz + c, 0, 0, -1, -(cz - c)];
      const pts = [];
      for (let i = 0; i < 8; i++) pts.push([cx + (i & 1 ? a : -a), cy + (i & 2 ? b : -b), cz + (i & 4 ? c : -c)]);
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(a, b, c), pts, mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { // 上へ伸びる多角柱（ptsはxy）
      prism(polyPlanes(pts, 0).concat([[0, 0, 1, z1], [0, 0, -1, -z0]]), pts.map(p => [p[0], p[1], z0]).concat(pts.map(p => [p[0], p[1], z1])), mat, pat);
    },
    fpr(y0, y1, pts, mat, pat) { // yへ伸びる板（ptsはxz）
      prism(polyPlanes(pts, 1).concat([[0, 1, 0, y1], [0, -1, 0, -y0]]), pts.map(p => [p[0], y0, p[1]]).concat(pts.map(p => [p[0], y1, p[1]])), mat, pat);
    },
    spr(x0, x1, pts, mat, pat) { // xへ伸びる板（ptsはyz）
      prism(polyPlanes(pts, 2).concat([[1, 0, 0, x1], [-1, 0, 0, -x0]]), pts.map(p => [x0, p[0], p[1]]).concat(pts.map(p => [x1, p[0], p[1]])), mat, pat);
    },
    beam(a, b, r, mat, pat) { // 2点を結ぶ角棒
      let ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const L = Math.hypot(ux, uy, uz); if (L < 1e-6) return; ux /= L; uy /= L; uz /= L;
      let vx = -uy, vy = ux, vz = 0, l = Math.hypot(vx, vy);
      if (l < 1e-6) { vx = 1; vy = 0; l = 1; }
      vx /= l; vy /= l;
      const wx = uy * vz - uz * vy, wy = uz * vx - ux * vz, wz = ux * vy - uy * vx;
      const pl = [];
      for (const n of [[ux, uy, uz, b], [-ux, -uy, -uz, a], [vx, vy, vz, a, r], [-vx, -vy, -vz, a, r], [wx, wy, wz, a, r], [-wx, -wy, -wz, a, r]]) {
        pl.push(n[0], n[1], n[2], n[0] * n[3][0] + n[1] * n[3][1] + n[2] * n[3][2] + (n[4] || 0));
      }
      add(0, { pl, c: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], r: L / 2 + r * 1.5, pts: [a, b], pad: r * 1.5, mat, pat });
    },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat, zmin, zmax) { // 楕円体（zmin/zmaxで切ると椀やドーム）
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat, z0: zmin === undefined ? -1e9 : zmin, z1: zmax === undefined ? 1e9 : zmax });
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.8, r0 * 0.8), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    // 以下は立体ではない1px単位の描き込み。test=trueなら手前の立体に隠れる
    pt(x, y, z, c, test, dx, dy) {
      const w = world(x, y, z);
      post.push([Math.round(OX + K * (w[0] - w[1])) + (dx || 0), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])) + (dy || 0), c, test ? w[0] + w[1] + w[2] + 1.5 : 1e9]);
    },
    line(a, b, c, test) {
      const n = Math.ceil(Math.max(Math.abs((b[0] - a[0]) - (b[1] - a[1])), Math.abs((b[0] - a[0] + b[1] - a[1]) * 0.5 - (b[2] - a[2]))) * K) || 1;
      for (let i = 0; i <= n; i++) S.pt(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n, c, test);
    },
    spark(x, y, z, r, c) { // 十字のきらめき
      for (let k = -r; k <= r; k++) {
        const q = k === 0 ? WHITE : c;
        S.pt(x, y, z, q, false, k, 0); if (k) S.pt(x, y, z, q, false, 0, k);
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
      if (D < 0 || Math.abs(A) < 1e-9) return false;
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
      const sq = Math.sqrt(D);
      s = (-B + sq) / A;
      const hz = oz + s * dz;
      if (hz < p.z0) return false;
      if (hz > p.z1) {
        s = (p.z1 - oz) / dz;
        if (s < (-B - sq) / A) return false;
        hnx = 0; hny = 0; hnz = 1;
      } else {
        const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
        hnx = nx / l; hny = ny / l; hnz = nz / l;
      }
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; post = []; curM = null; curT = null;
    build(t, S);
    col.fill(0); dep.fill(-1e9); oid.fill(0);
    for (const p of prims) {
      const xa = p.bb[0], xb = p.bb[1], ya = p.bb[2], yb = p.bb[3];
      const M = p.M;
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const sx = (x + 0.5 - OX) / K, sy = (y + 0.5 - OY) / K;
          const X0 = sy + sx * 0.5, Y0 = sy - sx * 0.5;
          if (!hit(p, X0, Y0)) continue;
          const i = y * size + x, dv = X0 + Y0 + 3 * hs;
          if (dv <= dep[i]) continue;
          if (p.nrm) { hnx = p.nrm[0]; hny = p.nrm[1]; hnz = p.nrm[2]; }
          let nx = hnx, ny = hny, nz = hnz;
          if (M) { nx = M[0] * hnx + M[1] * hny + M[2] * hnz; ny = M[3] * hnx + M[4] * hny + M[5] * hnz; nz = M[6] * hnx + M[7] * hny + M[8] * hnz; }
          let r = p.mat;
          if (p.pat) {
            r = p.pat(hlx, hly, hlz, hnx, hny, hnz, x, y);
            if (!r) continue;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    // 手前の立体の縁に濃い線を入れる
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x;
        if (!col[i]) continue;
        const d = dep[i] + 6;
        if ((col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > d) || (col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
            (col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > d) || (col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > d)) {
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
    for (const q of post) {
      const x = q[0], y = q[1];
      if (x < 1 || y < 1 || x >= size - 1 || y >= size - 1) continue;
      const i = y * size + x;
      if (q[3] < 1e8 && dep[i] > q[3]) continue;
      px[i] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const bowl = ramp("#5c8cc0", 0.5), rim = ramp("#e4ecfc", 0.35), bowlD = ramp("#40689c"), deco = ramp("#eef6ff", 0.3), tofu = ramp("#f6eeda", 0.35);
  const amber = ramp("#e08818", 0.5), bean = ramp("#8c2838", 0.45), nut = ramp("#eab868", 0.45), mint = ramp("#48a048");

  function build(t, S) {
    const amp = Math.exp(-(t % 24) / 11);
    const wob = Math.sin((t % 24) * Math.PI / 3) * amp;
    // 高台と碗
    S.cyl(0, 0, -1, 4, 13, 13, bowlD);
    S.ell(0, 0, 22, 29, 29, 20, bowl, (x, y, z, a, b, c) => {
      const r = Math.hypot(x, y);
      if (c > 0.99 && z > 21.9) return r > 25.6 ? rim : r > 23.6 ? bowlD : ramp("#d8c8a8", 0.35);
      if (z > 19.4) return rim;
      const q = Math.atan2(y, x) * 26 / 8.6, k = q - Math.floor(q);
      const du = (k - 0.5) * 8.6, dv = z - 13;
      if (Math.abs(du) + Math.abs(dv) < 3.6 && !(Math.abs(du) + Math.abs(dv) < 1.2)) return deco;
      return Math.abs(z - 18) < 0.7 ? bowlD : bowl;
    }, 3, 22);
    // ぷるんと揺れる豆花
    const h = 17 + wob * 4, w = 21 - wob * 2.2, lean = wob * 3;
    const lx = lean * 0.7, ly = -lean * 0.7;
    const M = [1, 0, lx / h, 0, 1, ly / h, 0, 0, 1];
    const syrupAt = (x, y, z) => {
      const q = Math.atan2(y, x), k = (z - 22) / h;
      return k > 0.62 + 0.16 * Math.sin(q * 5) + 0.12 * Math.sin(q * 3 + 1.4);
    };
    const top = 22 + h;
    S.ell(lx * 0.3, ly * 0.3, 22, w, w, h * 0.55, tofu, null, 22);
    S.ell(lx * 0.6, ly * 0.6, 22, w - 1, w - 1, h, tofu, (x, y, z) => (syrupAt(x - lx * 0.6, y - ly * 0.6, z) ? amber : tofu), 22);
    // 小豆・落花生・薄荷
    for (const [x, y, d] of [[-9, -1, 1.5], [-5, -6, 0.6], [-10, 6, 3], [-3, 3, 0.2], [-6, 9, 2.4]]) {
      S.ell(x + lx, y + ly, top - d, 3, 2.7, 2.3, bean);
      S.pt(x + lx - 1, y + ly + 0.6, top - d + 2, hx("#f0a0a0"), true);
    }
    for (const [x, y, d] of [[7, -5, 1.2], [9, 4, 2.6], [3, 7, 1.4]]) {
      S.ell(x + lx, y + ly, top - d, 3.4, 2.6, 2.3, nut);
      S.line([x + lx - 1.6, y + ly + 0.4, top - d + 2.4], [x + lx + 1.6, y + ly + 0.4, top - d + 2.4], hx("#c89040"), true);
    }
    S.ell(lx + 0.6, ly - 1, top + 1.2, 3.6, 2, 1.4, mint);
    S.ell(lx - 0.8, ly + 1.4, top + 1, 2, 3.4, 1.4, mint);
    S.pt(-3, 16, 33, hx("#ffe080"), true); S.pt(-3, 16, 33, hx("#ffe080"), true, 1, 0);
    if (t % 24 < 9) S.spark(-6 + lx, 16 + ly, 34, t % 24 < 3 ? 1 : 2, hx("#ffe48a"));
    // 湯気
    for (const [x, y, off] of [[-14, -12, 3], [12, -16, 15]]) {
      const u = ((t + off) % 24) / 24;
      const z = 36 + u * 15, n = u < 0.7 ? 6 : 3;
      for (let j = 0; j < n; j++) {
        const s = Math.sin(u * 6.283 + off + j * 0.8) * 2;
        S.pt(x + s, y - s, z + j * 1.2, hx("#ffffff")); S.pt(x + s, y - s, z + j * 1.2, hx("#b4bfdc"), false, 1, 0);
      }
    }
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return douhua_iso;
}
]);
