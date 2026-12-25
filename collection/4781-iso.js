window.pixelBatch("4781-iso",[
function(){
const bodhran_iso = (() => {
  // バウロン　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 36, OY = 36, K = 0.944;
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

  const wood = ramp("#985426"), rim = ramp("#dd9a52"), skin = ramp("#ecd6ac", 0.35), knot = ramp("#3f9a52"), knotD = ramp("#14432e", 0.2);
  const stick = ramp("#d08a42"), head = ramp("#a05a28"), flesh = ramp("#f4b894", 0.4), cuff = ramp("#3f9a52"), stud = flat("#fff0a8");

  function build(t, S) {
    const s = Math.sin(t * Math.PI / 4);
    // 胴の軸を右手前に向け、少し上へあおる
    const M = mul(Rz(0.12), Ry(1.28));
    S.xf(M, [0, 0, 0], [0, 0, 0]);
    S.cyl(0, 0, -6, 6, 23, 23, wood, (x, y, z, a, b, c) => {
      if (c > 0.9) {
        const r = Math.hypot(x, y), q = Math.atan2(y, x);
        if (r > 21.2) return rim;
        if (r > 18.6) return Math.floor((q + 3.15) * 16 / 6.283 * 2) % 4 === 0 && Math.abs(r - 19.9) < 0.9 ? stud : rim;
        const w1 = 11.5 + 2.8 * Math.sin(q * 4), w2 = 11.5 - 2.8 * Math.sin(q * 4);
        const first = Math.cos(q * 4) > 0 ? Math.abs(r - w1) : Math.abs(r - w2);
        const second = Math.cos(q * 4) > 0 ? Math.abs(r - w2) : Math.abs(r - w1);
        if (first < 1.3) return knot;
        if (first < 2.1) return knotD;
        if (second < 1.2) return knot;
        if (r < 1.7) return ramp("#f4c23c");
        if (r < Math.abs(Math.cos(q * 2)) * 5.6) return knot;
        return skin;
      }
      if (z > 3.6 || z < -3.6) return rim;
      return wood;
    });
    S.xf(null);
    // 両端の撥：手を中心に素早く往復
    const hand = [13, 3, -2];
    const ang = s * 0.55 + 0.1;
    const dir = [0, Math.sin(ang), Math.cos(ang)];
    const at = k => [hand[0] + 0.5, hand[1] + dir[1] * k, hand[2] + dir[2] * k];
    S.beam(at(-15), at(15), 1.3, stick);
    for (const k of [-16, 16]) { const p = at(k); S.ell(p[0], p[1], p[2], 3.4, 3.4, 3.4, head); }
    S.ell(hand[0] + 1.5, hand[1], hand[2], 4.4, 4.4, 3.8, flesh);
    S.chain([[hand[0] + 3, hand[1] + 2, hand[2] - 1], [hand[0] + 8, hand[1] + 11, hand[2] - 7]], 3.2, 3.6, flesh, null, 1.5);
    S.chain([[hand[0] + 8, hand[1] + 11, hand[2] - 7], [hand[0] + 10, hand[1] + 15, hand[2] - 10]], 4.2, 4.6, cuff, null, 1.5);
    if (Math.abs(s) > 0.8) {
      const c = hx("#e2702f"), q = s > 0 ? 1 : -1;
      for (let k = 0; k < 3; k++) {
        S.pt(14, q * (19 + k * 1.2), 14 + k * 1.6, c); S.pt(14, q * (23 + k), 6 + k * 0.6, c);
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
return bodhran_iso;
},
function(){
const wooden_snake_toy_iso = (() => {
  // くねくね木製ヘビ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35, OY = 47, K = 0.708;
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

  const green = ramp("#2f9444"), yellow = ramp("#eeb824"), cloth = ramp("#b0463a"), flesh = ramp("#f4b894", 0.4);
  const cuff = ramp("#2b579c"), white = flat("#ffffff"), eye = flat("#251728"), tongue = ramp("#e8384c");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const pt = i => {
      const amp = 2.5 + i * 1.25;
      return [-25 + i * 5.7, Math.sin(i * 0.85 - ph * 2) * amp * (i > 6 ? 0.8 : 1), 14];
    };
    // 布の芯と木の節
    for (let i = 0; i < 8; i++) S.beam(pt(i), pt(i + 1), 1.3, cloth);
    for (let i = 0; i < 8; i++) {
      const p = pt(i + 0.15), q = pt(i + 0.85);
      const yaw = Math.atan2(q[1] - p[1], q[0] - p[0]);
      const r = 3.6 + Math.min(i, 5) * 0.52, c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, 14];
      const mat = i % 2 ? yellow : green;
      S.xf(mul(Rz(yaw), Ry(Math.PI / 2)), c, [0, 0, 0]);
      S.cyl(c[0], c[1], c[2] - 2.4, c[2] + 2.4, r, r, mat, (x, y, z, a, b, d) => (d > 0.9 && Math.hypot(x - c[0], y - c[1]) < r - 1.6 ? (i % 2 ? green : yellow) : mat));
      S.xf(null);
    }
    // 頭
    const h = pt(8.4), hxw = h[0] + 2, hy = h[1], hz = 15.5;
    const flick = t % 16;
    if (flick < 9) {
      const l = flick < 2 || flick > 6 ? 3 : 6;
      S.beam([hxw + 7, hy, hz - 2], [hxw + 7 + l, hy, hz - 3], 0.8, tongue);
      if (l > 4) {
        S.beam([hxw + 7 + l, hy, hz - 3], [hxw + 10 + l, hy + 2.4, hz - 3], 0.7, tongue);
        S.beam([hxw + 7 + l, hy, hz - 3], [hxw + 10 + l, hy - 2.4, hz - 3], 0.7, tongue);
      }
    }
    S.ell(hxw, hy, hz, 9, 7.2, 6.2, green, (x, y, z) => (z < hz - 2.4 ? yellow : green));
    for (const s of [-1, 1]) {
      S.ell(hxw + 2, hy + s * 4.2, hz + 4.6, 3, 2.8, 3, white);
      S.ell(hxw + 3.4, hy + s * 4.8, hz + 5, 1.9, 1.7, 2.1, eye);
      S.pt(hxw + 3, hy + s * 4.6, hz + 7, hx("#ffffff"), true, 0, 0);
    }
    // 尾をつまむ手
    const ty = pt(0)[1];
    S.beam(pt(0), [-28, ty, 14], 1.6, green);
    S.ell(-29, ty, 12, 4.2, 4.6, 4.4, flesh);
    S.chain([[-29, ty, 16], [-24.5, ty, 16.4]], 2, 1.7, flesh, null, 1);
    S.chain([[-29, ty + 3, 10], [-25, ty + 2.6, 10]], 1.9, 1.6, flesh, null, 1);
    S.cyl(-30, ty, -4, 10, 4, 3.6, flesh);
    S.cyl(-30, ty, -10, -3, 5.4, 5.2, cuff, (x, y, z) => (z > -5 ? ramp("#80b0e8") : cuff));
    if (t % 24 < 8) S.spark(22, -12, 26, 2, hx("#ffe36a"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return wooden_snake_toy_iso;
},
function(){
const flying_boat_iso = (() => {
  // 大型飛行艇　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 54, K = 0.861;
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

  const silver = ramp("#b8c4dc", 0.55), keel = ramp("#4c5a8a"), red = ramp("#c4303c"), glass = ramp("#3a78b8", 0.4), dark = ramp("#3a4060");
  const water = ramp("#2f8fd0"), foam = ramp("#d8f4ff", 0.3), port = ramp("#2a4a78"), blade = ramp("#8c96b4"), nose = ramp("#ffd23c");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const lift = (1 - Math.cos(ph)) / 2;
    const z = 9 + lift * 13, pitch = Math.sin(ph) * 0.1;
    // 水面
    S.vpr(-4, 0, [[28, -9], [28, 9], [18, 18], [-22, 18], [-30, 9], [-30, -9], [-22, -18], [18, -18]], water, (x, y, zz, a, b, c) => {
      if (c < 0.9) return ramp("#1f66a8");
      const w = Math.sin(x * 0.45 + ph * 4) * 2 + y;
      return (((w % 9) + 9) % 9) < 1.3 ? foam : water;
    });
    S.xf(Ry(-pitch), [0, 0, z]);
    // 胴体（船底形）
    S.group(() => {
      const paint = (x, y, zz) => (zz < z - 3.4 ? keel : zz < z - 2.2 ? red : silver);
      S.ell(2, 0, z, 20, 7, 7, silver, paint);
      S.vpr(z - 7.5, z - 3, [[-14, -3.5], [8, -5.5], [24, 0], [8, 5.5], [-14, 3.5]], keel);
      for (let i = 0; i <= 8; i++) {
        const k = i / 8;
        S.ell(-13 - k * 12, 0, z + k * 3.6, 6.5 - k * 4.4, 5 - k * 3.6, 5 - k * 3.2, silver);
      }
    });
    for (let x = -10; x <= 8; x += 4.5) S.box(x, 6.4, z + 1.2, 1.2, 1, 1.2, port);
    S.ell(15, 0, z + 3.4, 6.5, 5, 4.2, glass);
    // 尾翼
    S.fpr(-0.8, 0.8, [[-20, z + 2], [-27, z + 15], [-23, z + 15], [-14, z + 4]], silver, (x, y, zz) => (zz > z + 10 ? red : silver));
    S.vpr(z + 3, z + 4.4, [[-22, -10], [-17, -10], [-15, 0], [-17, 10], [-22, 10], [-23, 0]], silver, (x, y) => (Math.abs(y) > 7.5 ? red : silver));
    // 支柱と高翼
    for (const s of [-1, 1]) {
      S.beam([0, s * 3, z + 5], [0, s * 5, z + 12], 0.8, dark);
      S.beam([0, s * 7, z + 1], [0, s * 16, z + 12], 0.6, dark);
    }
    S.vpr(z + 11.5, z + 13.5, [[-4, -31], [3, -31], [7, -6], [7, 6], [3, 31], [-4, 31], [-6, 0]], silver, (x, y, zz, a, b, c) => (Math.abs(y) > 26.5 ? red : c > 0.9 && x > 3 ? ramp("#8c9cbc") : silver));
    for (const s of [-1, 1]) {
      // 翼端の浮舟
      S.beam([0, s * 24, z + 12], [0, s * 24, z + 4], 0.6, dark);
      S.ell(0, s * 24, z + 2.6, 4.5, 2, 2.2, silver);
    }
    // 四発の回転羽根
    [-20, -10, 10, 20].forEach((y, i) => {
      S.chain([[1, y, z + 13], [8, y, z + 13]], 2.4, 2.4, dark, null, 1);
      S.ell(10, y, z + 13, 1.3, 1.3, 1.3, nose);
      for (let b = 0; b < 3; b++) {
        const q = b * 2.094 + t * 0.75 + i;
        S.line([9.4, y, z + 13], [9.4, y + Math.cos(q) * 4.6, z + 13 + Math.sin(q) * 4.6], hx("#4c5678"), true);
      }
    });
    S.xf(null);
    // しぶき
    if (lift < 0.55) {
      const n = Math.round((0.55 - lift) * 40);
      for (let i = 0; i < n; i++) {
        const u = ((t * 3 + i * 11) % 24) / 24, s = i % 2 ? 1 : -1;
        const x = 18 - u * 40, y = s * (6 + u * 9 + i % 3), zz = 1 + Math.sin(u * Math.PI) * (4 + i % 6);
        S.pt(x, y, zz, hx("#ffffff"), true); S.pt(x, y, zz - 1, hx("#63c0ee"), true); S.pt(x, y, zz, hx("#a8e0ff"), true, 1, 0);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        const u = (t + i * 4) % 12;
        S.pt(-10 + i * 4, (i % 2 ? 4 : -4), z - 8 - u * 0.7, hx("#8fd8ff"), true);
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
return flying_boat_iso;
},
function(){
const covered_arcade_iso = (() => {
  // 商店街のアーケード　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 48, K = 0.68;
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

  const road = ramp("#a8a8c0"), line = ramp("#76768f"), wallA = ramp("#ecc89c", 0.45), wallB = ramp("#d0aab0"), roofA = ramp("#8a5a50"), roofB = ramp("#5a6090");
  const red = ramp("#d83848"), green = ramp("#2f9a68"), cream = ramp("#fff4e2", 0.3), warm = flat("#ffd36a"), frame = ramp("#3b2a44"), iron = ramp("#8a98bc"), glass = ramp("#a8d4ee", 0.35);

  function build(t, S) {
    const ph = t * Math.PI / 24;
    S.box(0, 0, -2, 25, 23, 2, road, (x, y, z, a, b, c) => {
      if (c < 0.9) return line;
      return (((x + 100) % 7) < 0.8 || Math.abs(y) < 0.6 || (Math.abs(y) < 9 && ((y + 100) % 6) < 0.8 && Math.floor((x + 100) / 7) % 2)) ? line : road;
    });
    // 奥の通りの突き当たり
    S.box(-23, 0, 9, 2, 10, 9, ramp("#8e6470"), (x, y, z) => (Math.abs(y) < 7 && z < 12 ? (z > 5 && ((Math.floor(y) + 100) % 5) < 3 ? warm : frame) : ramp("#8e6470")));
    // 両脇の店
    for (const s of [-1, 1]) {
      const wall = s < 0 ? wallA : wallB, stripe = s < 0 ? red : green;
      S.box(0, s * 19, 10, 23, 4.5, 10, wall, (x, y, z, a, b, c) => {
        if (c > 0.9) return s < 0 ? roofA : roofB;
        const u = ((x + 23) % 15.4);
        if (z > 2 && z < 9 && u > 3 && u < 12) return u > 4 && u < 11 && z > 3 && z < 8 && Math.abs(u - 7.5) > 0.6 ? warm : frame;
        if (z > 14 && z < 18 && u > 4 && u < 11) return Math.abs(u - 7.5) > 0.6 ? flat("#ffe9a8") : frame;
        return wall;
      });
      S.box(0, s * 19, 21, 24, 5.5, 1, s < 0 ? roofA : roofB);
      // 日除け
      const inner = s * 14.5, outer = s * 9;
      S.sheet((u, v) => [-20 + 42 * u, inner + (outer - inner) * v, 13.5 - 3.5 * v], 14, 1, 1.4, stripe,
        (x) => (Math.floor((x + 100) / 3) % 2 ? cream : stripe));
    }
    // 半円の透明屋根
    const R = 19, arch = (x, q) => [x, -Math.cos(q) * R, 22 + Math.sin(q) * 13];
    S.sheet((u, v) => arch(-23 + 45 * u, v * Math.PI), 6, 8, 0.8, glass,
      (x, y, z, a, b, c, sx, sy) => (((sx + sy + 200) % 19) < 2 && (sy % 2) ? glass : null));
    for (const x of [-23, 0, 22]) {
      for (let i = 0; i < 10; i++) S.beam(arch(x, i / 10 * Math.PI), arch(x, (i + 1) / 10 * Math.PI), 0.75, iron);
    }
    for (const q of [0, 0.34, 0.66, 1]) S.beam(arch(-23, q * Math.PI), arch(22, q * Math.PI), 0.55, iron);
    // 吊り飾り
    const cols = [ramp("#e83c48"), ramp("#ffc028"), ramp("#30a8d8")];
    [[20, 1], [16, -9], [16, 10], [4, -3], [-10, 6]].forEach((p, i) => {
      const sw = Math.sin(ph * 2 + i * 1.3) * 2.4, top = 35 - Math.abs(p[1]) * 0.4;
      S.line([p[0], p[1], top], [p[0], p[1] + sw, 25], hx("#3d4a74"), true);
      S.ell(p[0], p[1] + sw, 22, 3.8, 3.8, 4.2, cols[i % 3]);
      S.line([p[0], p[1] + sw, 19], [p[0], p[1] + sw * 1.4, 16], cols[i % 3][3], true);
    });
    // 入口の輪を流れる灯り
    for (let k = 0; k <= 12; k++) {
      const p = arch(23.4, k / 12 * Math.PI), on = (((k - Math.floor(t / 3)) % 4) + 4) % 4 === 0;
      S.ell(p[0], p[1], p[2], 1.5, 1.5, 1.5, flat(on ? "#fff6a0" : "#c89040"));
      if (on) S.spark(p[0] + 1, p[1], p[2] + 1, 1, hx("#ffd23c"));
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
return covered_arcade_iso;
},
function(){
const gardenia_iso = (() => {
  // クチナシの花　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 38, OY = 56, K = 0.932;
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

  const leaf = ramp("#1f6436"), vein = ramp("#7cc466"), petal = ramp("#e6ebe4", 0.3), inner = ramp("#fffde8", 0.3), edge = ramp("#8c98b4", 0.3), petal2 = ramp("#cdd8d8", 0.3);
  const fruit = ramp("#f08418"), rib = ramp("#cc5c10"), stem = ramp("#216638");

  function blade(S, base, ang, len, w, z0, z1, droop) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    const at = (u, v) => {
      const k = (v - 0.5) * 2 * w * Math.pow(Math.sin(Math.PI * Math.min(0.96, 0.08 + u * 0.92)), 0.8);
      return [base[0] + dx * len * u - dy * k, base[1] + dy * len * u + dx * k, z0 + (z1 - z0) * u + Math.sin(u * Math.PI) * droop + Math.abs(v - 0.5) * 3];
    };
    S.sheet(at, 6, 2, 1.2, leaf);
    for (let i = 1; i < 18; i++) {
      const p = at(i / 20, 0.5); S.pt(p[0], p[1], p[2] + 1.2, vein[2], true);
      if (i % 5 === 2) for (const q of [at(i / 20 + 0.1, 0.22), at(i / 20 + 0.1, 0.78)]) S.line([p[0], p[1], p[2] + 1.2], [q[0], q[1], q[2] + 1], vein[1], true);
    }
  }
  function whorl(S, c, n, len, wid, off, rise, mat) {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + off;
      // ねじれて渦を巻く花びら
      const at = (u, v) => {
        const q = a + u * 0.75;
        const w = (v - 0.5) * 2 * wid * Math.sin(Math.PI * (0.12 + u * 0.8));
        return [c[0] + Math.cos(q) * len * u - Math.sin(q) * w, c[1] + Math.sin(q) * len * u + Math.cos(q) * w,
          c[2] + rise * u * u + (v - 0.5) * 3.4 * Math.sin(u * Math.PI)];
      };
      S.sheet(at, 4, 2, 1.6, i % 2 && mat === petal ? petal2 : mat);
      for (let k = 2; k <= 14; k++) { const p = at(k / 14, 0.04); S.pt(p[0], p[1], p[2] + 1.1, edge[1], true); }
    }
  }
  function build(t, S) {
    const ph = t * Math.PI / 24;
    const sw = Math.sin(ph) * 1.2;
    blade(S, [0, 0], 3.35, 28, 9, 4, 6, 5);
    blade(S, [0, 0], 1.65, 27, 9.5, 3, 3, 6);
    blade(S, [0, 0], 4.6, 26, 9, 4, 9, 4);
    blade(S, [0, 0], 0.55, 27, 8, 2, 1, 5);
    S.beam([0, 0, -2], [sw * 0.5, 0, 14], 1.6, stem);
    // 橙の実
    S.beam([2, -2, 6], [15, -11, 9], 1, stem);
    S.ell(16, -12, 9, 5, 5, 7, fruit, (x, y, z) => {
      const q = Math.atan2(y + 12, x - 16);
      return Math.abs(((q * 6 / 6.283 + 12) % 1) - 0.5) < 0.09 ? rib : fruit;
    });
    for (let k = 0; k < 5; k++) S.beam([16, -12, 15], [16 + Math.cos(k * 1.26) * 3.4, -12 + Math.sin(k * 1.26) * 3.4, 20], 0.7, stem);
    // 渦巻きの花
    const c = [sw, 0, 15];
    whorl(S, c, 6, 18, 5.2, 0.25, 4, petal);
    whorl(S, [c[0], c[1], 18], 5, 11.5, 3.8, 0.9, 8, petal);
    whorl(S, [c[0], c[1], 20], 3, 6, 2.4, 0.2, 7, inner);
    S.ell(c[0], c[1], 22, 2.8, 2.8, 2.8, inner, (x, y, z) => (Math.floor(Math.atan2(y, x - c[0]) * 2 + z) % 2 ? ramp("#e8dfa0", 0.3) : inner));
    // 香りの粒
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48, a = u * 9 + i;
      const x = c[0] + Math.cos(a) * (5 + u * 8), y = c[1] + Math.sin(a) * (5 + u * 8), z = 27 + u * 18;
      S.pt(x, y, z, hx("#ffd860"));
      if (u < 0.7) { S.pt(x, y, z, hx("#fff6c0"), false, 1, 0); S.pt(x, y, z, hx("#e8a830"), false, 0, 1); S.pt(x, y, z, hx("#ffd860"), false, 1, 1); }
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
return gardenia_iso;
},
function(){
const bilby_iso = (() => {
  // ミミナガバンディクート　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 41, OY = 56, K = 0.861;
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

  const fur = ramp("#7f8fac"), furD = ramp("#5c6a8c"), pale = ramp("#eeeae6", 0.38), pink = ramp("#e07c8c"), blk = ramp("#2a2838", 0.5);
  const sand = ramp("#c8924c", 0.45), sandL = ramp("#e4b66c"), eye = flat("#251728");

  function build(t, S) {
    const hop = t < 24 ? Math.abs(Math.sin(t * Math.PI / 12)) * 8 : 0;
    const dig = t >= 24 ? Math.floor(t / 3) % 2 : 0;
    const lean = t >= 24 ? ease(24, 28, t) * 3 - ease(44, 47, t) * 3 : 0;
    const z = hop;
    // 地面
    S.vpr(-3, 0, [[25, -8], [25, 9], [14, 18], [-16, 18], [-26, 8], [-26, -9], [-14, -17], [14, -17]], sand,
      (x, y, zz, a, b, c) => (c > 0.9 && Math.hypot(x, y * 1.3) < 19 ? sandL : sand));
    // 黒白の尾
    S.chain([[-12, 0, 10 + z], [-20, 0, 14 + z], [-23, 0, 21 + z]], 3.4, 2.6, blk, null, 1.6);
    S.chain([[-23, 0, 22 + z], [-22, 0, 28 + z], [-18, 0, 31 + z]], 2.8, 1.2, pale, null, 1.2);
    // 奥の脚
    S.chain([[7, -6, 9 + z], [11 + dig * 3, -6, 2 + z - dig]], 2.8, 2.2, furD, null, 1.4);
    S.ell(-6, -7, 7 + z, 6.5, 4, 7, furD);
    // 胴
    S.group(() => {
      const belly = (x, y, zz) => (zz < 7.5 + z && x > -8 ? pale : fur);
      S.ell(-4, 0, 12 + z, 12, 9, 10, fur, belly);
      S.ell(4, 0, 14 + z - lean * 0.5, 9, 7.5, 8.5, fur, belly);
    });
    // 後ろ脚
    S.ell(-5, 7.6, 8 + z, 7.4, 4.4, 7.6, fur);
    S.chain([[-6, 9.5, 3 + z], [4, 9.5, 1.6 + z]], 2.6, 2, pale, null, 1.4);
    // 手前の前脚
    S.chain([[7, 5.5, 11 + z - lean], [11 + dig * 4, 7, 2.4 + z - dig * 1.4]], 3, 2.4, fur, null, 1.4);
    S.ell(12.5 + dig * 4, 7.2, 2 + z - dig, 3, 2.4, 2, pale);
    // 頭と尖った鼻
    const hz = 24 + z - lean * 2, hxw = 11 + lean;
    S.group(() => {
      const face = (x, y, zz) => (zz < hz - 2.2 ? pale : fur);
      S.ell(hxw, 0, hz, 8, 7.6, 7.4, fur, face);
      for (let i = 0; i <= 6; i++) {
        const k = i / 6;
        S.ell(hxw + 4 + k * 10, 0, hz - 1 - k * 2.6, 5 - k * 3.6, 4.8 - k * 3.4, 4.4 - k * 3.1, fur, face);
      }
    });
    S.ell(hxw + 15, 0, hz - 3.6, 2.1, 2.1, 2, pink);
    // 長い耳
    const flop = hop > 5 ? -3 : 0;
    for (const s of [-1, 1]) {
      const base = [hxw - 2, s * 4.2, hz + 4], mid = [hxw - 4, s * 7.6, hz + 13], top = [hxw - 5 + flop + lean, s * 9, hz + 22 + flop * 0.4];
      S.group(() => {
        S.chain([base, mid], 2.6, 3.8, s < 0 ? furD : fur, (x, y, zz, a, b, c) => (a > 0.55 && s > 0 ? pink : fur), 1);
        S.chain([mid, top], 3.8, 1.2, s < 0 ? furD : fur, (x, y, zz, a, b, c) => (a > 0.55 && Math.abs(y - s * 8) < 2 ? pink : fur), 1);
      });
      // 目
      const blink = t % 24 === 11 || t % 24 === 12;
      if (blink) S.line([hxw + 5, s * 5.6, hz + 2], [hxw + 7, s * 4.8, hz + 2], hx("#251728"), true);
      else {
        S.ell(hxw + 5.6, s * 5.2, hz + 2, 2, 1.8, 2.3, eye);
        S.pt(hxw + 6.4, s * 6, hz + 3.6, hx("#ffffff"), true);
      }
    }
    // 掘った砂・着地の砂
    if (t >= 26 && t < 46) {
      for (let i = 0; i < 9; i++) {
        const u = ((t * 2 + i * 7) % 16) / 16;
        const x = 17 - u * 6 + (i % 3) * 3, y = 8 + u * (i % 2 ? 10 : -3), zz = 1 + Math.sin(u * Math.PI) * (5 + (i % 4) * 2);
        S.pt(x, y, zz, hx("#e4b66c"), true); S.pt(x, y, zz, hx("#a8743c"), true, 1, 0);
      }
    }
    if (t < 24 && hop < 3) {
      for (const [x, y] of [[-14, 12], [-18, 8], [-10, 15]]) { S.pt(x, y, 2, hx("#f6d49c"), true); S.pt(x, y, 3.4, hx("#a8743c"), true); }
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
return bilby_iso;
},
function(){
const hotteok_iso = (() => {
  // 黒蜜入りホットク　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 47, K = 0.723;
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

  const bread = ramp("#de8a24"), top = ramp("#f4b23c", 0.45), toast = ramp("#c8701c"), syrup = ramp("#52200c", 0.45), syrupL = ramp("#ae581a");
  const paper = ramp("#dfe3ee", 0.4), stripe = ramp("#e8784c"), nut = ramp("#f8d99a", 0.4), glint = flat("#ffc868");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const gap = Math.sin(ph * 2) * 0.6;
    const u = t % 48;
    const len = u < 30 ? u * 0.3 : (48 - u) * 0.5;
    // 敷き紙（奥は立ち上がる）
    S.sheet((a, b) => {
      const x = -23 + 46 * a, y = -23 + 46 * b;
      const lift = Math.pow(Math.max(0, -(x + y) / 46), 1.5) * 20;
      return [x, y, lift];
    }, 8, 8, 1.2, paper, (x, y) => (Math.abs(((x + y + 200) % 13) - 6) < 0.9 && x + y > 10 ? stripe : paper));
    // 丸い平焼きパン
    const inCrack = (x, y) => {
      const a = x + y * 0.15, w = 4.4 + gap + Math.sin(x * 0.7) * 1.4 - Math.abs(a) * 0.1;
      return Math.abs(y - x * 0.25 - Math.sin(x * 0.5) * 2.2) < w && Math.abs(x) < 14;
    };
    S.group(() => {
      S.ell(0, 0, 6, 19, 19, 6.5, bread, null, 0.5, 6.1);
      S.ell(0, 0, 6, 19, 19, 7, bread, (x, y, z, a, b, c) => {
        if (z < 6) return null;
        if (inCrack(x, y)) return Math.abs(y - x * 0.25 - Math.sin(x * 0.5) * 2.2) < 0.9 ? syrupL : syrup;
        for (const [px0, py0, r] of [[-11, -7, 4], [9, -11, 4.4], [8, 11, 3.6], [-8, 10, 3], [-1, -13, 2.4], [14, 1, 2.2]]) {
          if (Math.hypot(x - px0, y - py0) < r) return toast;
        }
        return Math.hypot(x, y) < 14 ? top : bread;
      });
    });
    // ナッツ
    for (const [x, y, r] of [[-8, -1, 2.4], [-2, 2.4, 2.8], [5, 0, 2.3], [1, -2.6, 1.8], [9, 3, 1.8], [-4, -3, 1.6]]) S.ell(x, y, 12.4, r * 1.15, r, r * 0.85, nut);
    // 端から垂れる蜜
    const edge = [13.4, 13.4];
    S.chain([[edge[0] - 6, edge[1] - 8, 12], [edge[0] - 1, edge[1] - 1, 9.6]], 1.8, 1.8, syrup, null, 1);
    S.chain([[edge[0], edge[1], 9.4], [edge[0] + 0.6, edge[1] + 0.6, 8 - len * 0.6]], 1.9, 1.4, syrup, null, 0.8);
    S.ell(edge[0] + 0.6, edge[1] + 0.6, 7.4 - len * 0.6, 2.4, 2.4, 2.8, syrup);
    S.pt(edge[0] + 2.4, edge[1] + 1, 8.4 - len * 0.6, glint[2], true);
    if (len > 5) S.ell(14.8, 14.8, 1, 3 + len * 0.2, 3 + len * 0.2, 1.2, syrup);
    // 手前で折り返した紙
    S.tri([23, -6, 0.6], [23, 23, 0.6], [25, 10, 9], 1.2, paper);
    S.tri([23, 23, 0.6], [-6, 23, 0.6], [10, 25, 9], 1.2, paper);
    // 湯気
    for (const [x, y, off] of [[-10, -6, 0], [1, -10, 9], [9, -4, 17]]) {
      const k = ((t + off) % 24) / 24;
      const zz = 17 + k * 16, n = k < 0.7 ? 6 : 3;
      for (let j = 0; j < n; j++) {
        const wob = Math.sin(k * 6.283 + off + j * 0.8) * 2;
        S.pt(x + wob, y - wob, zz - j * 1.2, hx("#ffffff")); S.pt(x + wob, y - wob, zz - j * 1.2, hx("#b4bfdc"), false, 1, 0);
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
return hotteok_iso;
},
function(){
const train_conductor_iso = (() => {
  // 列車の車掌　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 35, OY = 68, K = 1.03;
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

  const navy = ramp("#2c4284"), navyD = ramp("#1c2a5c"), gold = ramp("#e0a41c", 0.45), flesh = ramp("#ffd2aa", 0.35), hair = ramp("#5c2e1c");
  const glove = ramp("#e8ecf8", 0.4), shoe = ramp("#2c2636"), red = ramp("#c82c40"), white = ramp("#ffffff", 0.3), steel = ramp("#98a2c0"), card = ramp("#e8c880", 0.4);
  const eye = flat("#251728"), blush = flat("#ff9c8c"), visor = ramp("#181c34"), dial = flat("#fffdf0");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const up = ease(6, 14, t) - ease(34, 42, t);
    const bob = up > 0.9 ? 0 : Math.round((1 - Math.cos(ph * 4)) / 2);
    S.xf(Rz(0.42));
    // 靴と脚
    for (const s of [-1, 1]) {
      S.ell(2.4, s * 4.4, 1.8, 5.4, 3.4, 2.4, shoe);
      S.cyl(0, s * 4.2, 2, 13, 3.2, 3.4, navyD);
    }
    // 胴
    const torso = 13 + bob;
    S.cyl(0, 0, torso, torso + 15, 10, 7.6, navy, (x, y, z) => {
      const q = Math.atan2(y, x), h = z - torso;
      if (h < 1.6) return gold;
      if (x > 0 && Math.abs(q) < (h - 7) * 0.085) return Math.abs(q) < 0.1 ? red : white;
      if (Math.abs(Math.abs(q) - 0.34) < 0.1 && h < 9 && Math.floor(h) % 3 === 0) return gold;
      return navy;
    });
    S.ell(0, 0, torso + 15, 7.6, 7.6, 2.6, navy);
    // 頭
    const hz = torso + 24;
    S.ell(0, 0, hz, 10.5, 10.5, 9.8, flesh, (x, y, z) => {
      const q = Math.atan2(y, x);
      if (z > hz + 4.4 || (Math.abs(q) > 1.55 && z > hz - 4)) return hair;
      return flesh;
    });
    for (const s of [-1, 1]) {
      S.ell(0, s * 10.3, hz - 1, 2, 1.4, 2.4, flesh);
      const blink = t === 24 || t === 25;
      const ey = s * 4;
      if (blink) S.line([10, ey - 1.2, hz], [10, ey + 1.2, hz], eye[2], true);
      else {
        S.ell(9.6, ey, hz, 1.4, 1.5, 2.2, eye);
        S.pt(11.4, ey + 0.4, hz + 1.2, hx("#ffffff"), true);
      }
      S.ell(8.6, s * 6.6, hz - 3, 1.4, 1.8, 1, blush);
    }
    S.line([10.4, -1.6, hz - 4.6], [10.4, 1.6, hz - 4.6], hx("#a8424c"), true);
    // 帽子
    S.cyl(-0.6, 0, hz + 6.8, hz + 10, 10.4, 10.6, navy, (x, y, z) => (z < hz + 8.6 ? gold : navy));
    S.cyl(-1, 0, hz + 10, hz + 14, 11.2, 9, navy);
    S.vpr(hz + 6, hz + 7.2, [[7, -7], [11.6, -4.6], [12.8, 0], [11.6, 4.6], [7, 7]], visor);
    S.ell(9.8, 0, hz + 10, 1.6, 2.2, 2.2, gold);
    // 前側の腕：切符ばさみ
    const sh = torso + 13;
    S.chain([[0, 8, sh], [4, 12.5, sh - 6], [11, 12.5, sh - 8]], 3, 2.7, navy, null, 1.2);
    S.ell(13, 12.4, sh - 8, 3, 3, 2.8, glove);
    const snip = t % 12 < 4 ? 0 : 1.8;
    S.beam([14, 12, sh - 7], [21, 10, sh - 2.6 + snip], 1, steel);
    S.beam([14, 12, sh - 8.6], [21, 10, sh - 7.4 - snip], 1, steel);
    S.box(19.5, 10.4, sh - 4.8, 1.8, 2.6, 1.7, card);
    // 懐中時計
    const sw = Math.sin(ph * 3) * 1.8;
    S.line([9.6, -1, torso + 5], [11.4, 4 + sw, torso - 1], gold[3], true);
    S.spr(11, 12.6, [[2 + sw, -0.5 + torso - 2], [4.4 + sw, torso - 6.4], [7 + sw, torso - 4], [6.4 + sw, torso + 0.4]], gold);
    S.ell(12.8, 4.6 + sw, torso - 3.2, 0.8, 2.1, 2.1, dial);
    S.line([13.8, 4.6 + sw, torso - 3.2], [13.8, 4.6 + sw, torso - 1.8], eye[2], true);
    S.line([13.8, 4.6 + sw, torso - 3.2], [13.8, 5.8 + sw, torso - 3.6], eye[2], true);
    // 敬礼する腕
    const L = (a, b) => a + (b - a) * up;
    const elbow = [L(1, 4), L(-12, -17), L(sh - 6, sh + 4)];
    const hand = [L(3, 9.5), L(-13, -11), L(sh - 12, hz + 6)];
    S.chain([[0, -8, sh], elbow, hand], 3, 2.6, navy, null, 1.2);
    S.ell(hand[0], hand[1], hand[2], 2.8, 2.8, 2.6, glove);
    if (up > 0.5) S.chain([hand, [hand[0] + 1.6, hand[1] + 4.4, hand[2] + 2]], 1.8, 1.3, glove, null, 0.8);
    S.ell(hand[0], hand[1], hand[2] - 3, 2.9, 2.9, 1, gold);
    if (t >= 16 && t < 30) S.spark(2, -20, hz + 12, t % 6 < 3 ? 2 : 1, hx("#ffd23c"));
  }
  const cache = []; // 一度描いたコマは使い回す
  return function(frame = 0) {
    const t = ((Math.floor(frame) % N) + N) % N;
    if (cache[t]) { px.set(cache[t]); ctx.putImageData(img, 0, 0); }
    else { render(t); cache[t] = px.slice(); }
    return canvas;
  };
})();
return train_conductor_iso;
},
function(){
const euglena_iso = (() => {
  // ミドリムシ　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 28, OY = 52, K = 0.861;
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

  const body = ramp("#38b058", 0.55), stripe = ramp("#22854a", 0.5), chloro = ramp("#14603a", 0.4), nucleus = ramp("#90d4c4", 0.45), spot = ramp("#e0342c", 0.45), tail = ramp("#56b868");
  const bubble = hx("#8fd4f4"), bubbleD = hx("#3c90c8"), white = hx("#ffffff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const pulse = Math.sin(ph * 4);
    const a = 17 + pulse * 2.2, r = 9.4 - pulse * 1.2;
    const M = mul(Rz(-0.18), Ry(-0.3));
    const c = [0, 0, 18];
    S.xf(M, c);
    // 紡錘形の体
    S.group(() => {
      const pat = (x, y, z) => {
        const u = x - c[0], q = Math.atan2(y, z - c[2]);
        for (const [px0, pq, pr] of [[-11, 0.2, 2.8], [-7, 1.2, 2.6], [-3, -0.5, 2.4], [8, 1.1, 2.6], [6, -0.4, 2], [-14, 0.9, 2.2]]) {
          if (Math.hypot(u - px0 - Math.sin(ph * 2 + px0) * 0.8, (q - pq) * r) < pr) return chloro;
        }
        if (Math.hypot(u + 1, (q - 0.55) * r) < 4) return nucleus;
        if (Math.hypot(u - a * 0.6, (q - 0.55) * r) < 3.3) return spot;
        return (((u * 0.55 + q * 2.4) % 2.6) + 2.6) % 2.6 < 0.55 ? stripe : body;
      };
      const n = 18;
      for (let i = 0; i <= n; i++) {
        const u = -a + 2 * a * i / n, k = u / a;
        const w = r * Math.pow(Math.max(0, 1 - k * k), 0.62) * (1 + 0.12 * k) + 0.9;
        S.ell(c[0] + u, 0, c[2], Math.max(2.2, w * 0.62), w, w, body, pat);
      }
    });
    // 鞭毛
    let prev = [a + 1, 0, c[2]];
    for (let i = 1; i <= 18; i++) {
      const k = i / 18;
      const q = k * 8 - ph * 6, amp = 0.8 + k * 4.5;
      const p = [a + 1 + i * 1.45 - k * k * 4, Math.sin(q) * amp - k * 3, c[2] + Math.cos(q) * amp * 0.5 + k * 4];
      S.beam(prev, p, 0.7, tail);
      prev = p;
    }
    S.xf(null);
    // 泡
    for (const [x, y, d, big] of [[-18, 4, 0, 2], [14, -16, 20, 2], [16, 12, 33, 1], [-4, 18, 9, 1]]) {
      const u = (t + d) % 48;
      const z = -2 + u * 0.8, bx = x + Math.sin(u / 48 * 12.566) * 1.5;
      S.pt(bx, y, z, bubbleD, true, -big, 0); S.pt(bx, y, z, bubbleD, true, big, 0); S.pt(bx, y, z, bubble, true, 0, -big); S.pt(bx, y, z, bubbleD, true, 0, big);
      if (big > 1) {
        S.pt(bx, y, z, white, true, -1, -1); S.pt(bx, y, z, bubble, true, 1, 1); S.pt(bx, y, z, bubble, true, 1, -1); S.pt(bx, y, z, bubble, true, -1, 1);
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
return euglena_iso;
},
function(){
const slit_lamp_iso = (() => {
  // 細隙灯顕微鏡　12fps・48コマ（アイソメトリック立体）
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.849;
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

  const body = ramp("#d0d8e8", 0.5), base = ramp("#8890ac"), dark = ramp("#474e70", 0.55), teal = ramp("#1c8ca8"), lens = ramp("#3c9cd0", 0.45);
  const light = hx("#ffffff"), glow = hx("#bff4ff"), glow2 = hx("#63d4ff");

  function build(t, S) {
    const ph = t * Math.PI / 24;
    const sweep = Math.sin(ph * 2) * 4.5;
    // 台
    S.box(0, 0, 2, 23, 15, 2.4, base, (x, y, z, a, b, c) => (c > 0.9 && (Math.abs(x) > 21 || Math.abs(y) > 13) ? body : base));
    for (const x of [-19, 19]) for (const y of [-11, 11]) S.cyl(x, y, -2.4, 0, 2.4, 2.4, dark);
    // 顎台と額当て（左奥）
    for (const y of [-10, 10]) S.cyl(-18, y, 4, 41, 1.6, 1.6, body);
    S.beam([-18, -11, 41], [-18, 11, 41], 2, body);
    S.box(-16, 0, 39, 1.6, 6, 2.2, teal);
    S.cyl(-17, 0, 4, 17, 2.6, 2.6, body);
    S.box(-16, 0, 18.5, 4, 7, 1.6, body);
    S.ell(-15.5, 0, 21, 4.4, 6.4, 2.2, teal);
    // 光源の塔
    S.cyl(2, -7, 4, 14, 3.6, 3.4, body);
    S.box(2, -7, 24, 3.2, 3.6, 11, body, (x, y, z) => (Math.floor(z) % 4 === 0 && z > 29 ? base : body));
    S.cyl(2, -7, 35, 42, 4.6, 4.2, dark, (x, y, z) => (z > 37 && z < 38.4 ? base : dark));
    S.box(-1.8, -6, 26, 0.9, 2.4, 4.6, teal);
    S.box(-2.8, -6, 26, 0.5, 1.6, 3.8, flat("#ffffff"));
    // 双眼顕微鏡
    S.cyl(12, 3, 4, 20, 3.6, 3.2, body);
    S.box(10, 3, 25, 6.5, 8, 5, body, (x, y, z) => (Math.abs(z - 22) < 0.8 ? teal : body));
    for (const y of [-1, 7]) {
      S.beam([14, y, 27], [23, y, 34], 2.6, dark);
      S.beam([22.4, y, 33.6], [24.6, y, 35.2], 3.2, body);
      S.beam([4, y, 25], [-0.5, y, 25], 2.4, dark);
      S.ell(-0.8, y, 25, 1, 2, 2, lens);
    }
    S.ell(11, 11.4, 25, 3, 1.4, 3, dark);
    S.line([11, 13, 25], [11 + Math.cos(ph * 2) * 2.4, 13, 25 + Math.sin(ph * 2) * 2.4], hx("#e8ecff"), true);
    // 操作レバー
    S.cyl(12, -7, 4, 6, 3.4, 3.4, dark);
    const lx = 12 + sweep * 0.5;
    S.beam([12, -7, 5], [lx, -7 + sweep * 0.3, 13], 0.9, body);
    S.ell(lx, -7 + sweep * 0.3, 14, 2.6, 2.6, 2.6, dark);
    // 青白い縦の光
    const y = sweep;
    for (let z = 21; z <= 37; z += 0.8) {
      S.pt(-11.5, y, z, light); S.pt(-11.5, y, z, glow, false, 1, 0);
      if ((Math.floor(z) + t) % 2) { S.pt(-11.5, y, z, glow2, false, -1, 0); S.pt(-11.5, y, z, glow2, false, 2, 0); }
    }
    for (let k = 1; k < 9; k++) {
      const u = (k + (t % 3) / 3) / 9;
      S.pt(-3 + (-11.5 + 3) * u, -6 + (y + 6) * u, 26 + 2 * u, k % 2 ? glow2 : glow);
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
return slit_lamp_iso;
}
]);
