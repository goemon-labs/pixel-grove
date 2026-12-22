window.pixelBatch("3251-iso",[
function(){
const butler_iso = (() => {
  // 洋館の執事　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const black = cl("#34374f", 0.5), shirt = ramp("#f4f6ff", 0.45), hairS = ramp("#bcc3d6", 0.5);
  const glove = ramp("#ffffff", 0.4), shoeB = cl("#26222f", 0.4), tieR = ramp("#b01f36", 0.5);
  const silver = ramp("#d9dff0", 0.55), silverHi = ramp("#ffffff", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bow = (1 - Math.cos(ph)) / 2;
    const blink = t === 30 || t === 31;
    const sweep = -26 + 62 * ((t + 6) % N) / N;
    const hi = (a, b) => Math.abs(a * 0.8 + b * 0.6 - sweep) < 2.6;
    leg(1, 0, 0, black, shoeB);
    leg(-1, 0, 0, black, shoeB);
    S.ell(-4.6, 0, 17, 2.8, 5.6, 7, black);
    torso(black, black, { pat: (lx, ly, lz) => (lx > 3 && Math.abs(ly) < 2.7 && lz > 21 && lz < 36 ? shirt : black) });
    S.ell(4.6, 0, 35.4, 1.1, 3, 1.2, tieR);
    for (let k = 0; k < 3; k++) S.ell(4.6, 0, 31 - k * 3, 0.6, 0.6, 0.6, glove);
    const hx = 0.6 + 3.2 * bow, hz = 44.5 - 1.8 * bow;
    head(hx, hz, { blink });
    hair(hx, hz, hairS);
    // 後ろに回した腕
    arm(-1, -0.4, 0.1, -0.9, black, black, { hand: glove });
    // 銀トレイを捧げる腕
    const w = arm(1, 1.0 + 0.12 * bow, 0.12, 0.5, black, black, { hand: glove });
    const tx = w[0] + 2.4, ty = w[1], tz = w[2] + 1.8;
    S.cyl(tx, ty, tz, tz + 1.1, 8, 8.4, silver, (lx, ly, lz) => (hi(lx, ly) ? silverHi : silver));
    S.ell(tx, ty, tz + 1.1, 5.4, 5.4, 4.6, silver, (lx, ly, lz) => (hi(lx, lz * 2) ? silverHi : silver));
    S.ell(tx, ty, tz + 5.4, 1.1, 1.1, 1.1, silver);
    if (t > 8 && t < 22) { const q = S.proj(tx - 1, ty + 3.5, tz + 5.6); S.spark(q[0], q[1], t > 12 && t < 18 ? 2 : 1, pack([255, 255, 255]), pack([200, 220, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return butler_iso;
},
function(){
const housemaid_iso = (() => {
  // 洋館のメイド　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const dress = cl("#34303f", 0.5), white = ramp("#ffffff", 0.4), hairB = ramp("#9a6240", 0.5), shoeB = cl("#2a2230", 0.4);
  const pinkF = ramp("#ffb3cf", 0.45), wood = cl("#b88050", 0.5), ribbon = ramp("#d94a6e", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph * 2);
    const blink = t === 20 || t === 21;
    // スカート・エプロン・フリル
    S.cyl(0, 0, 1.5, 20.5, 8.6, 5.2, dress, (lx, ly, lz) => (lx > 0.5 && Math.abs(ly) < 1.8 + (20.5 - lz) * 0.17 ? white : dress));
    S.cyl(0, 0, 1.2, 2.8, 8.9, 8.7, white);
    for (const sg of [-1, 1]) S.ell(5.4, sg * 2.8, 1.5, 3.6, 2.3, 1.5, shoeB);
    S.ell(0, 0, 21, 5.4, 6.2, 2.6, dress);
    torso(dress, dress, { z: 0, pat: (lx, ly, lz) => (lx > 2.2 && Math.abs(ly) < 3.8 && lz > 24 ? white : dress) });
    S.ell(4.6, 0, 22.4, 1.2, 3.4, 1.2, ribbon);
    const hx = 0.6, hz = 44.5;
    S.ell(hx - 4.5, 0, hz - 3, 3.5, 6.6, 8.6, hairB);
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 7, 0, hz + 5, 3.3, 3.3, 3.3, hairB);
    // フリルのカチューシャ
    S.ell(hx - 0.4, 0, hz + 5.6, 6.4, 6.8, 1.5, white);
    S.ell(hx + 3.8, 0, hz + 7, 2.4, 5.6, 1.2, white);
    for (const sg of [-1, 1]) S.ell(hx + 1, sg * 7.4, hz + 4.8, 1.6, 1.4, 1.6, white);
    // 右腕（手前）は羽根はたきを持つ
    const w = armIK(1, [3.5 + 1.2 * sw, 13.5, 39], dress, SKIN, { hint: [0, 1, 0.1] });
    const tip = [w[0] + 1 + 5 * sw, w[1] + 1, w[2] + 9.2];
    lim([w[0], w[1], w[2] - 2.5], tip, 0.9, 0.9, wood, null, 0.8);
    S.ell(tip[0], tip[1], tip[2] + 1.5, 2.5, 2.5, 3.6, pinkF);
    for (const sg of [-1, 1]) S.ell(tip[0] - sg * 0.5 + 0.5, tip[1] + sg * 2.1, tip[2] + 0.4, 1.5, 1.5, 3, pinkF);
    S.ell(tip[0] + 2, tip[1], tip[2] + 0.4, 1.5, 1.8, 3, pinkF);
    // 左腕（奥）は体の前で軽く添える
    armIK(-1, [5.2, -4.4, 22.5], dress, SKIN, { hint: [-0.5, -1, -0.4] });
    if (Math.abs(sw) > 0.9) { const q = S.proj(tip[0], tip[1] + 2, tip[2] + 4.8); S.spark(q[0], q[1], 1, WHITE, pack([255, 200, 224])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return housemaid_iso;
},
function(){
const lifeguard_iso = (() => {
  // 海のライフセーバー　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const TAN = ramp("#e6a06c", 0.5), TANF = ramp("#f5be90", 0.3), redT = cl("#e23a3a", 0.5), yel = cl("#ffcf2e", 0.45);
  const blond = ramp("#ffd45e", 0.5), shoeR = cl("#e23a3a", 0.5), white = ramp("#ffffff", 0.4), whistle = flat("#ffe14a");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const gust = Math.sin(ph * 2), bob = 0.5 * Math.sin(ph * 2);
    const blink = t === 33 || t === 34;
    const shortPat = (lx, ly, lz) => (lz > 12.5 ? yel : TAN);
    leg(1, 0, 0, yel, shoeR, { pat: shortPat, shin: TAN, pat2: () => TAN });
    leg(-1, 0, 0, yel, shoeR, { pat: shortPat, shin: TAN, pat2: () => TAN });
    torso(redT, yel, { neck: TAN, z: bob });
    S.cyl(0, 0, 16, 20, 5.6, 5.6, yel);
    S.ell(4.7, 0, 30.5 + bob, 0.9, 1.4, 1.2, whistle);
    const hx = 0.8, hz = 44.5 + bob;
    head(hx, hz, { skin: TAN, skinF: TANF, blink, mw: 1.7 });
    hair(hx, hz, blond);
    S.ell(hx - 7.5 - 1.2 * gust, 0, hz + 1.5, 3.6, 5.6, 3.6, blond);
    S.ell(hx - 9.5 - 2 * gust, 0, hz - 0.5, 2.6, 3.4, 2.4, blond);
    // 救助浮き具（肩掛け）
    const ring = [];
    for (let a = 0; a <= 6.4; a += 0.5) ring.push([-1.5 + 6.8 * Math.cos(a), 9.1, 21.5 + 6.8 * Math.sin(a) + bob]);
    S.chain(ring, 1.9, 1.9, [redT, redT, white, white], null, 1.2);
    // 右腕：額に手をかざす
    armIK(1, [hx + 6.5, 4.2, hz + 6.2], TAN, TAN, { hint: [0.2, 1, 0.5], hand: TAN, z: bob });
    arm(-1, 0.15, 0.15, 0.25, TAN, TAN, { hand: TAN, z: bob });
    if (t === 4 || t === 28) { const q = S.proj(hx + 6, 3.5, hz + 8); S.spark(q[0], q[1], 1, WHITE, pack([255, 240, 160])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lifeguard_iso;
},
function(){
const parkranger_iso = (() => {
  // 森林保護官　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const khaki = cl("#c7b57a", 0.5), green = cl("#5f7a3c", 0.5), hatB = cl("#8a5c34", 0.5), band = cl("#4a2f1c", 0.4);
  const black = cl("#2f2f3a", 0.45), shoeB = cl("#4a3426", 0.4), lens = flat("#7ad0ff"), hairB = ramp("#6b4630", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const seg = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 30 ? 1 : t < 40 ? 1 - (t - 30) / 10 : 0;
    const u = seg * seg * (3 - 2 * seg);
    const blink = t === 4 || t === 5;
    leg(1, 0, 0, green, shoeB);
    leg(-1, 0, 0, green, shoeB);
    torso(khaki, green, {});
    S.cyl(0, 0, 17, 20.5, 5.8, 5.8, black);
    for (const sg of [-1, 1]) S.ell(4.2, sg * 5, 30, 1.1, 1.8, 1.8, green);
    const hx = 0.7 + 0.6 * u, hz = 44.5;
    head(hx, hz, { blink: blink && u < 0.2 });
    hair(hx, hz, hairB);
    // つば広帽子
    S.ell(hx - 1, 0, hz + 5, 9.6, 13, 1, hatB);
    S.cyl(hx - 0.5, 0, hz + 5.2, hz + 11, 7.9, 6.6, hatB, (lx, ly, lz) => (lz < hz + 7.6 ? band : hatB));
    // 双眼鏡：胸の前から目元へ
    const bx = 6.2 + (hx + 9.2 - 6.2) * u, bz = 28.5 + (hz + 0.8 - 28.5) * u;
    const strapT = [1.5, 0, 36];
    for (const sg of [-1, 1]) {
      S.chain([[bx - 2.5, sg * 2.1, bz], [bx + 3, sg * 2.1, bz]], 2.0, 2.4, black, null, 0.8);
      S.ell(bx + 3.6, sg * 2.1, bz, 0.7, 1.7, 1.7, lens);
      lim([2, sg * 4.8, 35], [bx - 2.5, sg * 2.4, bz + 1], 0.7, 0.7, black, null, 1);
    }
    S.ell(bx, 0, bz, 2.4, 1.2, 1.4, black);
    armIK(1, [bx - 0.5, 4.6, bz - 0.6], khaki, khaki, { hint: [-0.2, 1, -0.3], hand: SKIN });
    armIK(-1, [bx - 0.5, -4.6, bz - 0.6], khaki, khaki, { hint: [-0.2, -1, -0.3], hand: SKIN });
    if (u > 0.95 && t % 12 === 6) { const q = S.proj(bx + 5, 2.1, bz + 2); S.spark(q[0], q[1], 1, WHITE, pack([180, 230, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return parkranger_iso;
},
function(){
const zookeeper_iso = (() => {
  // 動物園の飼育員　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const beige = cl("#e8d6b0", 0.5), greenC = cl("#3f9a4a", 0.5), navy = cl("#2a3a6a", 0.5), bucketB = cl("#3f86e0", 0.5);
  const fishS = ramp("#c9d6e8", 0.5), fishO = ramp("#ff9a4a", 0.5), hairD = ramp("#3a2a30", 0.5), steel = ramp("#bfc6d6", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bounce = 2.4 * Math.max(0, Math.sin(ph * 2));
    const blink = t === 36 || t === 37;
    const bootP = (lx, ly, lz) => (lz < 7.6 ? navy : beige);
    leg(1, 0, 0, beige, navy, { pat: bootP, pat2: bootP, sx: 5 });
    leg(-1, 0, 0, beige, navy, { pat: bootP, pat2: bootP, sx: 5 });
    torso(beige, beige, {});
    S.cyl(0, 0, 17.4, 20, 5.7, 5.7, navy);
    const hx = 0.7, hz = 44.5;
    head(hx, hz, { blink });
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.2, hairD);
    // 緑のキャップ
    S.ell(hx - 1, 0, hz + 3.9, 8.6, 8.3, 6.6, greenC, (lx, ly, lz, nx) => (nx > 0.5 && lz < hz + 3 ? null : greenC));
    S.ell(hx + 6.2, 0, hz + 5.4, 3.8, 5.4, 0.9, greenC);
    // バケツを下げる右腕（手前）
    const cx = 4.5, cy = 10.2, top = 15.8 + bounce;
    S.cyl(cx, cy, top - 8.4, top, 3.8, 4.8, bucketB);
    S.cyl(cx, cy, top - 0.6, top + 0.5, 5, 5, steel);
    S.ell(cx, cy, top - 0.3, 3.9, 3.9, 0.8, flat("#1d2a4a"));
    // 魚の頭と尾がのぞく
    S.ell(cx + 1, cy - 1, top + 2.6, 1.7, 1.4, 3.4, fishS);
    S.ell(cx + 1, cy - 1, top + 5.4, 1.3, 1.1, 1, fishO);
    S.ell(cx - 1.6, cy + 1.3, top + 3.2, 0.8, 2, 2.6, fishO);
    S.ell(cx + 2.4, cy - 0.4, top + 2.2, 0.7, 0.6, 0.7, flat("#ffffff"));
    S.chain([[cx, cy - 4.2, top + 0.3], [cx, cy - 2, top + 4.2], [cx, cy + 2, top + 4.2], [cx, cy + 4.2, top + 0.3]], 0.7, 0.7, steel, null, 0.8);
    armIK(1, [cx, cy - 0.4, top + 4.3], beige, beige, { hint: [-0.3, 1, -0.4] });
    arm(-1, -0.15, 0.12, 0.2, beige, beige, {});
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return zookeeper_iso;
},
function(){
const watchmaker_iso = (() => {
  // 時計職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const brown = cl("#7a4e2c", 0.5), cream = cl("#efe3c8", 0.45), pants = cl("#4a3a34", 0.5), shoeB = cl("#2c2224", 0.4);
  const grayH = ramp("#d8d8e2", 0.5), brass = ramp("#e0b04a", 0.5), glass = flat("#9be8ff"), gold = flat("#ffe27a"), face = flat("#fff8e6"), steel = ramp("#c4cad8", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const jit = Math.sin(ph * 8) * 0.5, jit2 = Math.sin(ph * 6 + 1) * 0.5;
    const blink = t === 14 || t === 15;
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    torso(cream, pants, { pat: (lx, ly, lz) => (lx > 1.2 && Math.abs(ly) < 5.6 && lz < 34 ? brown : cream) });
    S.cyl(0, 0, 17, 20, 5.7, 5.7, pants);
    const hx = 1.2, hz = 44.5;
    S.ell(hx - 4.5, 0, hz - 1, 4, 7.6, 7, grayH);
    head(hx, hz, { blink });
    hair(hx, hz, grayH);
    // 白いひげ
    S.ell(hx + 5.6, 0, hz - 3.9, 2.2, 3.6, 1.2, grayH);
    S.ell(hx + 4.6, 0, hz - 6.8, 2.6, 3.8, 2, grayH);
    // 真鍮の拡大ルーペ（右目）
    const lc = [hx + 8.4, -3.1, hz + 0.8], ring = [];
    for (let a = 0; a <= 6.4; a += 0.6) ring.push([lc[0], lc[1] + 3.3 * Math.cos(a), lc[2] + 3.3 * Math.sin(a)]);
    S.ell(lc[0], lc[1], lc[2], 0.7, 3, 3, glass);
    S.chain(ring, 0.9, 0.9, brass, null, 1);
    // 懐中時計（手前の手）とピンセット（奥の手）
    const wp = [7.5, 3.4, 27.5];
    armIK(1, [wp[0] - 0.6, wp[1] + 1.2, wp[2] - 2.6], cream, cream, { hint: [-0.4, 1, -0.5] });
    S.ell(wp[0], wp[1], wp[2], 1.2, 3.3, 3.3, brass);
    S.ell(wp[0] + 0.9, wp[1], wp[2], 0.5, 2.5, 2.5, face);
    S.ell(wp[0] + 1.3, wp[1] + 0.6, wp[2] + 1, 0.3, 0.3, 1, flat("#3a2a30"));
    const tw = armIK(-1, [10.5 + jit, -2.2, 27.4 + jit2], cream, cream, { hint: [-0.3, -1, -0.5] });
    S.chain([[tw[0], tw[1], tw[2]], [tw[0] + 5.5, tw[1] + 0.35, tw[2] - 0.6]], 0.8, 0.5, steel, null, 0.8);
    S.chain([[tw[0], tw[1], tw[2] - 1], [tw[0] + 5.5, tw[1] - 0.35, tw[2] - 0.6]], 0.8, 0.5, steel, null, 0.8);
    if (t % 24 === 6) { const q = S.proj(wp[0] + 1.4, wp[1] - 1.5, wp[2] + 3.2); S.spark(q[0], q[1], 2, WHITE, pack([255, 226, 122])); }
    if (t % 24 === 7 || t % 24 === 5) { const q = S.proj(wp[0] + 1.4, wp[1] - 1.5, wp[2] + 3.2); S.spark(q[0], q[1], 1, WHITE, pack([255, 226, 122])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return watchmaker_iso;
},
function(){
const tailor_iso = (() => {
  // 洋服の仕立て屋　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const vest = cl("#5c4a9a", 0.5), shirt = ramp("#f6f4ff", 0.45), pants = cl("#3c3a56", 0.5), shoeB = cl("#3a2a28", 0.4);
  const tape = ramp("#ffd23a", 0.5), steel = ramp("#d2d8e6", 0.5), cush = ramp("#e23a4a", 0.5), hairB = ramp("#7a4a30", 0.5), redH = cl("#d9304a", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const op = 0.5 + 0.5 * Math.sin(ph * 3);
    const al = 0.12 + 0.4 * op;
    const blink = t === 26 || t === 27;
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    torso(vest, pants, { pat: (lx, ly, lz) => (lx > 1.5 && Math.abs(ly) < 2.4 && lz > 22 ? shirt : vest) });
    S.cyl(0, 0, 17, 20, 5.7, 5.7, pants);
    for (let k = 0; k < 3; k++) S.ell(4.8, 3.2, 31 - k * 3.4, 0.7, 0.7, 0.7, tape);
    const hx = 0.7, hz = 44.5;
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 5.5, 0, hz - 1, 3.4, 6.8, 7, hairB);
    // 首に掛けた黄色いメジャー
    const nr = [];
    for (let a = 0; a <= 6.4; a += 0.7) nr.push([0.4 + 4.3 * Math.cos(a), 4.7 * Math.sin(a), 34.8]);
    S.chain(nr, 1.2, 1.2, tape, null, 0.9);
    const sw1 = 0.9 * Math.sin(ph * 2), sw2 = 0.9 * Math.sin(ph * 2 + 1.2);
    S.chain([[4.2, 2.6, 34.5], [5.8 + sw1, 3.1, 28], [6 + sw1 * 1.4, 3.3, 21]], 1.1, 1, tape, null, 0.8);
    S.chain([[4.2, -2.6, 34.5], [5.6 + sw2, -3.1, 28], [5.8 + sw2 * 1.4, -3.4, 22]], 1.1, 1, tape, null, 0.8);
    // 裁ちばさみ（奥の手）
    const w = armIK(-1, [9.2, -2.4, 29], vest, shirt, { hint: [-0.3, -1, -0.5], sl: 0 });
    for (const sg of [-1, 1]) {
      S.chain([[w[0] + 0.5, w[1], w[2]], [w[0] + 8 * Math.cos(al), w[1] + sg * 8 * Math.sin(al), w[2] + 0.5]], 1.2, 0.6, steel, null, 0.8);
      S.ell(w[0] - 0.4, w[1] - sg * 1.3, w[2] - 1.2, 1.6, 1.6, 1.6, redH);
    }
    // 手首の針山（手前の手）
    const w2 = armIK(1, [6.5, 7.2, 24.5], vest, shirt, { hint: [-0.4, 1, -0.5] });
    S.ell(w2[0] + 0.4, w2[1] + 0.8, w2[2] + 2.4, 2.4, 2.4, 1.7, cush);
    S.ell(w2[0] + 0.4, w2[1] + 0.8, w2[2] + 4, 0.5, 0.5, 0.5, flat("#ffffff"));
    if (op > 0.85) { const q = S.proj(w[0] + 8, w[1], w[2]); S.spark(q[0], q[1], 1, WHITE, pack([210, 230, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tailor_iso;
},
function(){
const jeweler_iso = (() => {
  // 宝石職人　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const navy = cl("#2a3f82", 0.5), shirt = ramp("#e8ecf8", 0.45), pants = cl("#34385a", 0.5), shoeB = cl("#2a2230", 0.4), hairB = ramp("#5a3c2c", 0.5);
  const dish = ramp("#e04a5a", 0.5), gemL = ramp("#5ab8ff", 0.45), gemHot = flat("#c4ecff"), rim = ramp("#2a2a3a", 0.4), steel = ramp("#d2d8e6", 0.5), glass = flat("#bfeaff");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const pulse = 0.5 + 0.5 * Math.sin(ph * 2);
    const u = 0.5 - 0.5 * Math.cos(ph);
    const blink = t === 8 || t === 9;
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    torso(shirt, pants, { pat: (lx, ly, lz) => (lx > 0.6 && lz < 35 && lz > 14 ? navy : shirt) });
    const hx = 1, hz = 44.5;
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 5, 0, hz - 1, 3.6, 7, 7, hairB);
    // 丸眼鏡
    for (const sg of [-1, 1]) {
      const c = [hx + 8.1, sg * 3.1, hz + 0.8], r = [];
      for (let a = 0; a <= 6.4; a += 0.7) r.push([c[0], c[1] + 2.9 * Math.cos(a), c[2] + 2.7 * Math.sin(a)]);
      S.chain(r, 0.5, 0.5, rim, null, 0.7);
    }
    S.chain([[hx + 8.3, -0.2, hz + 1], [hx + 8.3, 0.2, hz + 1]], 0.7, 0.7, rim, null, 0.5);
    // 赤い小皿と青い宝石（手前の手）
    const dp = [8.6, 4.8, 24.5];
    armIK(1, [dp[0] - 2.4, dp[1] + 1, dp[2] - 1.6], navy, shirt, { hint: [-0.4, 1, -0.5] });
    S.cyl(dp[0], dp[1], dp[2] - 0.2, dp[2] + 1.6, 3.2, 4.5, dish);
    const gz = dp[2] + 4.3;
    const gp = (lx, ly, lz) => (lz > gz + 1.1 && lx + ly > dp[0] + dp[1] - 0.2 ? gemHot : gemL);
    S.cyl(dp[0], dp[1], gz, gz + 2.1, 2.6, 1.3, gemL, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? gemHot : gemL));
    S.cyl(dp[0], dp[1], gz - 2.2, gz, 0.4, 2.6, gemL);
    // ルーペ（奥の手）：宝石へ近づけてまた離す
    const lp = [11 - 1.2 * u + 0, -2 + 3.8 * u, 31.5 - 3.2 * u];
    const w = armIK(-1, [lp[0] - 3, lp[1] - 1.2, lp[2] - 3], navy, shirt, { hint: [-0.4, -1, -0.2] });
    lim(w, [lp[0], lp[1], lp[2] - 1.8], 0.8, 0.8, rim, null, 0.8);
    const lr = [];
    for (let a = 0; a <= 6.4; a += 0.7) lr.push([lp[0], lp[1] + 3 * Math.cos(a), lp[2] + 3 * Math.sin(a)]);
    S.chain(lr, 1, 1, steel, null, 0.9);
    S.ell(lp[0], lp[1], lp[2], 0.5, 2.6, 2.6, glass);
    if (pulse > 0.6) { const q = S.proj(dp[0] + 1, dp[1] - 1.4, gz + 1.5); S.spark(q[0], q[1], pulse > 0.9 ? 3 : 2, WHITE, pack([140, 220, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jeweler_iso;
},
function(){
const sculptor_iso = (() => {
  // 彫刻家　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const gray = cl("#8a8fa4", 0.5), dust = ramp("#f4f4fa", 0.4), pants = cl("#4a4660", 0.5), shoeB = cl("#3a2e2c", 0.4), hairB = ramp("#3a2a28", 0.5);
  const bandB = cl("#4a8ae0", 0.5), woodM = cl("#c08850", 0.5), steel = ramp("#cfd6e6", 0.5), cream = cl("#ece4d2", 0.45);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const up = Math.pow((1 + Math.cos(ph * 2)) / 2, 1.5);
    const blink = t === 18 || t === 19;
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    const dp = (lx, ly, lz) => ((Math.floor(lx * 1.7) * 7 + Math.floor(ly * 1.9) * 13 + Math.floor(lz * 1.6) * 5) % 11 === 0 ? dust : gray);
    torso(cream, pants, { pat: (lx, ly, lz) => (lx > 0.8 && lz < 35 && lz > 13 ? dp(lx, ly, lz) : cream) });
    const hx = 0.8, hz = 44.5;
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 5, 0, hz - 1, 3.6, 7, 7, hairB);
    // ねじり鉢巻き
    S.cyl(hx - 0.8, 0, hz + 3.2, hz + 5.6, 7.9, 7.7, bandB);
    S.ell(hx - 8, 6.4, hz + 4.4, 2.2, 2.2, 2.2, bandB);
    S.ell(hx - 9.4, 8.4, hz + 2.4, 1.6, 2.2, 3, bandB);
    // のみを支える奥の手
    const cx = 11.2, cy = -2.2;
    armIK(-1, [cx - 0.4, cy - 0.4, 21.6], cream, cream, { hint: [-0.4, -1, -0.4] });
    lim([cx, cy, 27.4], [cx + 2.2, cy, 17], 1.5, 0.7, steel, null, 0.8);
    S.ell(cx, cy, 27.8, 1.8, 1.8, 1, steel);
    // 木槌：二度、のみの頭を叩く
    const hc = [cx, cy + 0.2, 30.4 + 6.5 * up];
    S.box(hc[0], hc[1], hc[2], 2.4, 3.2, 2.2, woodM);
    const hw = armIK(1, [hc[0] - 5.5, hc[1] + 6.6, hc[2] - 1.5], cream, cream, { hint: [-0.4, 1, 0.3] });
    lim(hw, hc, 1.2, 1.2, woodM, null, 0.8);
    if (up < 0.1) {
      const q = S.proj(cx + 1, cy + 1, 28.4);
      S.spark(q[0] + 1, q[1] - 1, t % 2 ? 1 : 2, WHITE, pack([240, 240, 255]));
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sculptor_iso;
},
function(){
const geologist_iso = (() => {
  // 地質学者　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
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

  // ---- 人の骨組み（右向き：+xが前、+yが左、+zが上。足元が z=0）----
  const SKIN = ramp("#ffd6b8", 0.5), SKINF = ramp("#ffe9d6", 0.3);
  function cl(h, dk) { const b = rgb(h), d = dk || 0.5; return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.16), mix(b, LIGHT, 0.36)].map(pack); }
  const EW = flat("#ffffff"), ED = flat("#2b1c2c"), BLUSH = flat("#ff9f98"), MOUTHC = flat("#8a3444");
  function lim(a, b, r0, r1, mat, pat, step) { S.chain([a, b], r0, r1, mat, pat, step || 0.9); }
  function dirv(p, ab, s) { return [Math.sin(p) * Math.cos(ab), s * Math.sin(ab), -Math.cos(p) * Math.cos(ab)]; }
  function at(a, d, L) { return [a[0] + d[0] * L, a[1] + d[1] * L, a[2] + d[2] * L]; }
  function ik(a, T, L1, L2, hint) {
    let d = [T[0] - a[0], T[1] - a[1], T[2] - a[2]], D = Math.hypot(d[0], d[1], d[2]) || 0.01;
    const mx = L1 + L2 - 0.03;
    if (D > mx) { d = d.map(v => v * mx / D); D = mx; }
    const u = d.map(v => v / D);
    const aa = (L1 * L1 - L2 * L2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, L1 * L1 - aa * aa));
    const pd = hint[0] * u[0] + hint[1] * u[1] + hint[2] * u[2];
    let n = [hint[0] - pd * u[0], hint[1] - pd * u[1], hint[2] - pd * u[2]];
    const nl = Math.hypot(n[0], n[1], n[2]) || 1;
    n = n.map(v => v / nl);
    return [[a[0] + u[0] * aa + n[0] * h, a[1] + u[1] * aa + n[1] * h, a[2] + u[2] * aa + n[2] * h], [a[0] + d[0], a[1] + d[1], a[2] + d[2]]];
  }
  function drawArm(sh, e, w, sl, fo, o) {
    S.ell(sh[0], sh[1], sh[2], 3.1, 3.1, 3.1, sl, o.pat0);
    lim(sh, e, 2.6, 2.4, sl, o.pat1);
    lim(e, w, 2.4, 2.1, fo || sl, o.pat2);
    if (!o.nohand) S.ell(w[0], w[1], w[2], 2.3, 2.2, 2.3, o.hand || SKIN);
    return w;
  }
  // 腕：p=前後の振り（0で垂らす・正で前へ）、ab=横への開き、q=ひじの曲げ（前方へ）
  function arm(s, p, ab, q, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const e = at(sh, dirv(p, ab, s), o.L1 || 6.8);
    const w = at(e, dirv(p + q, o.ab2 === undefined ? ab : o.ab2, s), o.L2 || 6.4);
    return drawArm(sh, e, w, sl, fo, o);
  }
  // 手首の目標位置を指定する腕（ひじは自動）
  function armIK(s, T, sl, fo, o) {
    o = o || {};
    const sh = [o.x || 0, s * 6.2, (o.z || 0) + 32.5];
    const r = ik(sh, T, o.L1 || 6.8, o.L2 || 6.4, o.hint || [-0.3, s * 0.8, -0.7]);
    return drawArm(sh, r[0], r[1], sl, fo, o);
  }
  // 脚：a=ももの前後の振り、kb=ひざの曲げ
  function leg(s, a, kb, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const kn = [hp[0] + 8.4 * Math.sin(a), hp[1], hp[2] - 8.4 * Math.cos(a)];
    const b = a - kb;
    const an = [kn[0] + 7.8 * Math.sin(b), hp[1], kn[2] - 7.8 * Math.cos(b)];
    return drawLeg(hp, kn, an, pant, shoe, o);
  }
  function drawLeg(hp, kn, an, pant, shoe, o) {
    lim(hp, kn, 3.1, 2.8, pant, o.pat);
    lim(kn, an, 2.8, 2.4, o.shin || pant, o.pat2 || o.pat);
    if (!o.noshoe) S.ell(an[0] + 2.2, an[1], an[2] + 0.2, o.sx || 4.6, 2.7, 2.1, shoe);
    return an;
  }
  // 足首の目標位置を指定する脚（ひざは前へ曲がる）
  function legIK(s, T, pant, shoe, o) {
    o = o || {};
    const hp = [o.x || 0, s * 3.3, (o.z || 0) + 18.2];
    const r = ik(hp, T, 8.4, 7.8, o.hint || [1, 0, 0]);
    return drawLeg(hp, r[0], r[1], pant, shoe, o);
  }
  // Y軸まわりの回転（前かがみ）を点に当てた位置
  function ryp(a, piv, T, p) {
    const x = p[0] - piv[0], z = p[2] - piv[2], c = Math.cos(a), sn = Math.sin(a);
    return [piv[0] + c * x + sn * z + T[0], p[1] + T[1], piv[2] - sn * x + c * z + T[2]];
  }
  function torso(top, bottom, o) {
    o = o || {};
    const bx = o.x || 0, bz = o.z || 0;
    S.ell(bx, 0, 18.8 + bz, 5.0, 5.8, 3.8, bottom, o.patB);
    S.ell(bx, 0, 27 + bz, 4.9, 6.2, 8.4, top, o.pat);
    S.ell(bx, 0, 32.4 + bz, 4.5, 7.0, 3.4, top, o.pat);
    S.ell(bx + 0.4, 0, 36.2 + bz, 2.4, 2.4, 2.4, o.neck || SKIN);
  }
  // 頭：hx=前へのずれ、hz=高さ。顔は +x 側
  function head(hx, hz, o) {
    o = o || {};
    const sk = o.skin || SKIN, skf = o.skinF || SKINF;
    S.ell(hx, 0, hz, 7.8, 7.5, 7.9, sk, (lx, ly, lz, nx) => (nx > 0.42 ? skf : sk));
    if (!o.noeyes) {
      for (const sg of [-1, 1]) {
        if (o.blink) S.ell(hx + 7.0, sg * 3.1, hz + 0.4, 0.9, 1.7, 0.6, ED);
        else {
          S.ell(hx + 6.7, sg * 3.1, hz + 0.9, 1.4, 1.5, 2.3, EW);
          S.ell(hx + 7.5, sg * 3.1, hz + 0.5, 0.9, 1.1, 1.8, o.eye || ED);
        }
        S.ell(hx + 4.9, sg * 5.0, hz - 2, 0.8, 1.1, 0.7, BLUSH);
      }
      S.ell(hx + 7.2, 0, hz - 3.6, 0.6, o.mw || 1.3, o.mh || 0.5, o.mouth || MOUTHC);
    }
  }
  // 髪（ぼうし状）：hair は ramp
  function hair(hx, hz, hr, o) {
    o = o || {};
    S.ell(hx - 1.4, 0, hz + 1.4, 8.3, 8.0, 7.8, hr, o.pat);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hr, o.pat);
  }

  const OX = 40, OY = 68;
  K = 1;
  const khaki = cl("#c8b680", 0.5), vestG = cl("#7c8a4a", 0.5), pants = cl("#6a5a3c", 0.5), shoeB = cl("#4a3426", 0.4), hairB = ramp("#8a5a34", 0.5);
  const hatK = cl("#cdb878", 0.5), steel = ramp("#cfd6e6", 0.5), woodM = cl("#9a6a3c", 0.5), purple = ramp("#9a5ae8", 0.45), purpleHi = ramp("#d8b4ff", 0.35);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const blink = t === 40 || t === 41;
    const tilt = 0.28 * Math.sin(ph);
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    torso(vestG, pants, { pat: (lx, ly, lz) => (lx > 1 && Math.abs(ly) < 1.6 ? khaki : vestG) });
    S.cyl(0, 0, 17, 20, 5.7, 5.7, shoeB);
    const hx = 0.8, hz = 44.5;
    head(hx, hz, { blink });
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.2, hairB);
    // 探検帽
    S.ell(hx - 1, 0, hz + 4.6, 8.6, 8.3, 6.4, hatK, (lx, ly, lz, nx) => (nx > 0.5 && lz < hz + 3 ? null : hatK));
    S.ell(hx - 0.5, 0, hz + 3.7, 11.4, 12.2, 1.1, hatK);
    S.cyl(hx - 1, 0, hz + 6.4, hz + 7.4, 8.6, 8.4, vestG);
    // 水晶標本を光にかざす手前の腕
    const cb = [2.5 + 1.2 * Math.sin(ph), 14.2, 40.8 + 0.8 * Math.cos(ph)];
    armIK(1, [cb[0], cb[1] - 1.2, cb[2] - 2.6], vestG, khaki, { hint: [-0.4, 1, -0.5] });
    const ax = [Math.sin(tilt), 0, Math.cos(tilt)];
    const pts = [[0, 0, 4.2, 1.6], [-2.4, 1.2, 3.6, 1.3], [2.1, -1, 3.1, 1.2]];
    for (const p of pts) {
      const base = [cb[0] + p[0] * 0.9, cb[1] + p[1], cb[2] + 1];
      const tip = [base[0] + ax[0] * p[2] * 1.9, base[1], base[2] + ax[2] * p[2] * 1.9 + 1.5];
      S.chain([base, tip], p[3], 0.4, purple, (lx, ly, lz) => (lz > base[2] + p[2] * 1.2 || lx + ly > base[0] + base[1] + 1 ? purpleHi : purple), 0.7);
    }
    // 地質ハンマー（奥の腕）
    const w = arm(-1, 0.35, 0.18, 0.5, vestG, khaki, {});
    lim([w[0] + 0.5, w[1], w[2] - 3], [w[0] + 0.5, w[1], w[2] + 7], 1.1, 1.1, woodM, null, 0.8);
    S.box(w[0] + 1, w[1], w[2] + 8.2, 3.6, 1.6, 1.6, steel);
    S.ell(w[0] - 4, w[1], w[2] + 8.2, 2, 0.9, 0.9, steel);
    if (t % 16 === 3 || t % 16 === 4) { const q = S.proj(cb[0] + ax[0] * 6, cb[1], cb[2] + 7.8); S.spark(q[0], q[1], t % 16 === 3 ? 2 : 1, WHITE, pack([220, 190, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return geologist_iso;
}
]);
