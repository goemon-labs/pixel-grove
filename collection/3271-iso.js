window.pixelBatch("3271-iso",[
function(){
const pharaoh_iso = (() => {
  // 古代のファラオ　12fps・48コマ（アイソメトリック立体）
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
  const bronze = ramp("#d99a5a", 0.5), bronzeF = ramp("#f0b87e", 0.3), goldR = ramp("#f4c43a", 0.5), blueN = ramp("#2a62d0", 0.5), kilt = ramp("#fdfbf4", 0.4), kiltS = ramp("#e6dcc8", 0.4);
  const redJ = flat("#e23a3a"), gem = flat("#3ad0e0"), kohl = flat("#1e1624");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const shine = (t * 2) % 48;
    const blink = t === 30 || t === 31;
    S.xf(Rz(Math.PI / 4), [0, 0, 0], [0, 0, 0]);
    const sandal = (lx, ly, lz) => goldR;
    legIK(1, [0.6, 0, 2.2], bronze, goldR, { sx: 3.8 });
    legIK(-1, [0.6, 0, 2.2], bronze, goldR, { sx: 3.8 });
    S.cyl(0, 0, 7, 20.4, 7.2, 5.6, kilt, (lx, ly, lz) => (Math.floor((Math.atan2(ly, lx) + 7) * 5) % 2 ? kilt : kiltS));
    S.cyl(0, 0, 18.4, 20.8, 6.2, 6.2, goldR);
    torso(bronze, bronze, { z: 0, neck: bronze });
    // 黄金の胸飾り
    const colr = (lx, ly, lz, nx) => {
      const d = Math.hypot(lx * 0.8, ly * 0.62) ;
      return d > 6.2 ? goldR : d > 5.1 ? blueN : d > 4.2 ? goldR : goldR;
    };
    S.ell(0.6, 0, 33.8, 5.6, 8.6, 3, goldR, (lx, ly, lz, nx) => {
      const d = Math.hypot(lx * 0.75, ly * 0.62);
      return lz > 33.6 ? (d > 5.3 ? goldR : bronze) : (d > 5.6 ? goldR : d > 4.6 ? blueN : d > 3.8 ? goldR : bronze);
    });
    const hx = 0.9, hz = 44.5;
    head(hx, hz, { skin: bronze, skinF: bronzeF, blink });
    for (const sg of [-1, 1]) S.ell(hx + 7.1, sg * 4.9, hz + 0.9, 0.8, 1.6, 0.5, kohl);
    // ネメス（青と金の縞頭巾）
    const stripe = (lx, ly, lz) => (Math.floor(lz * 0.55 + 20) % 2 ? goldR : blueN);
    S.ell(hx - 1, 0, hz + 1.6, 8.6, 8.4, 8.2, blueN, (lx, ly, lz, nx) => (nx > 0.4 && lz < hz + 4.6 && Math.abs(ly) < 5 ? null : stripe(lx, ly, lz)));
    S.ell(hx - 7, 0, hz - 3.6, 3.4, 7.2, 10, blueN, stripe);
    for (const sg of [-1, 1]) S.box(hx + 1.2, sg * 8.2, 36, 2.8, 2.2, 7.8, blueN, (lx, ly, lz) => (Math.floor(lz * 0.55 + 20) % 2 ? goldR : blueN));
    S.ell(hx + 7.6, 0, hz + 5.4, 1.5, 1.3, 1.9, goldR);
    S.ell(hx + 8.8, 0, hz + 5.4, 0.7, 0.8, 1, shine < 10 ? flat("#ffffff") : redJ);
    S.ell(hx + 4.4, 0, hz - 7.6, 1.8, 1.9, 3.2, blueN, stripe);
    // 胸の前で交差させた王笏（クルックとフレイル）
    const g = Math.sin(ph) * 0.3;
    S.chain([[7.4, -6.2, 35.5], [7.6, 6.4, 22.5]], 1.1, 1.1, goldR, null, 0.8);
    S.chain([[7.8, 6.2, 35.5], [8.0, -6.4, 22.5]], 1.1, 1.1, goldR, null, 0.8);
    S.chain([[7.6, 6.2, 35.5], [7.6, 7.8, 38 + g], [7.6, 9.4, 36.4]], 1.1, 0.9, goldR, null, 0.8);
    S.chain([[7.8, -6.2, 35.5], [7.8, -7.6, 37.6], [7.8, -7.8, 40 + g]], 1.0, 1.4, blueN, null, 0.8);
    armIK(1, [7.2, -3.6, 28.8], bronze, bronze, { hint: [-0.3, 1, -0.5], hand: bronze });
    armIK(-1, [7.2, 3.6, 29.6], bronze, bronze, { hint: [-0.3, -1, -0.5], hand: bronze });
    S.xf(null);
    if (shine < 9) { const q = S.proj(hx + 3.4, 0.8, hz + 9.4 + 0.4); S.spark(q[0], q[1], shine < 4 ? 2 : 1, WHITE, pack([255, 240, 160])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pharaoh_iso;
},
function(){
const plaguedoctor_iso = (() => {
  // くちばし仮面の医師　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 67;
  K = 1;
  const coat = cl("#2c2a38", 0.45), coatHi = cl("#3c384a", 0.45), beak = ramp("#f0e8d6", 0.5), brass = ramp("#e0b04a", 0.5), amber = flat("#ffb53a"), amberHi = flat("#ffe9a0"), glove = cl("#1e1c26", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const tapAmt = Math.max(0, Math.sin(ph * 3));
    const lift = 3.4 * tapAmt;
    const sw = Math.sin(ph * 3 - 0.8);
    S.cyl(0, 0, 1.8, 30.4, 9.8 + 0.5 * sw, 5.2, coat, (lx, ly, lz) => (Math.abs(ly) < 0.7 && lx > 0 ? coatHi : coat));
    S.cyl(0, 0, 1.6, 3.2, 10 + 0.5 * sw, 9.8 + 0.5 * sw, coatHi);
    for (const sg of [-1, 1]) S.ell(5.5, sg * 2.8, 1.5, 3.6, 2.3, 1.5, glove);
    S.ell(0, 0, 31.8, 4.8, 7.6, 4, coat);
    S.ell(0.3, 0, 36, 4.8, 5.2, 2.8, coatHi);
    // 帽子・仮面
    const hx = 0.9, hz = 44.5;
    S.ell(hx, 0, hz, 7.9, 7.6, 8, coat);
    S.ell(hx - 0.5, 0, hz + 5.2, 11.4, 12.6, 1.3, coat);
    S.cyl(hx - 0.5, 0, hz + 5.6, hz + 10.6, 7.6, 6.2, coat, (lx, ly, lz) => (lz < hz + 7.6 ? coatHi : coat));
    S.ell(hx + 1.4, 0, hz - 0.6, 7.8, 7.4, 6.4, beak, (lx, ly, lz, nx) => (nx > 0.1 || lz < hz + 1 ? beak : null));
    S.chain([[hx + 6.4, 0, hz - 0.4], [hx + 12, 0, hz - 3.4], [hx + 17.6, 0, hz - 7.4]], 3.9, 0.9, beak, null, 0.8);
    for (const sg of [-1, 1]) {
      S.ell(hx + 6.6, sg * 3.6, hz + 1.4, 2.2, 2.7, 2.7, brass);
      S.ell(hx + 7.9, sg * 3.6, hz + 1.4, 0.8, 2, 2, amber);
      S.ell(hx + 8.5, sg * 3.1, hz + 2.2, 0.4, 0.6, 0.6, amberHi);
    }
    // 真鍮の杖：先端で床をコツンと突く
    const gx = 7.8, gy = 7.8, top = 33 + lift;
    S.chain([[gx, gy, lift], [gx, gy, top]], 0.9, 0.9, brass, null, 0.8);
    S.ell(gx, gy, top + 1, 1.7, 1.7, 1.7, brass);
    armIK(1, [gx - 0.4, gy - 0.6, 24.5 + lift], coat, coat, { hint: [-0.4, 1, -0.5], hand: glove });
    arm(-1, 0.1, 0.12, 0.4, coat, coat, { hand: glove });
    if (tapAmt < 0.03 && t % 16 < 4) { const q = S.proj(gx + 1.5, gy + 1.5, 0.6); S.spark(q[0], q[1], 1, WHITE, pack([230, 220, 190])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return plaguedoctor_iso;
},
function(){
const gondolier_iso = (() => {
  // 運河のゴンドラ漕ぎ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 66;
  K = 0.9;
  const red = cl("#e0383c", 0.5), wht = ramp("#f8f8fc", 0.45), navy = cl("#2a3a6a", 0.5), shoeB = cl("#2a2430", 0.4), hairB = ramp("#4a3226", 0.5);
  const straw = ramp("#ecc870", 0.5), ribbon = ramp("#e0383c", 0.5), woodM = cl("#b8804c", 0.5), woodL = ramp("#dca872", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const row = Math.sin(ph);
    const blink = t === 42 || t === 43;
    leg(1, 0.05, 0.1, navy, shoeB);
    leg(-1, -0.05, 0.05, navy, shoeB);
    const stripe = (lx, ly, lz) => (Math.floor(lz / 2.8 + 20) % 2 ? red : wht);
    torso(red, navy, { pat: stripe });
    S.ell(0, 0, 18.8, 5.0, 5.8, 3.8, navy);
    const hx = 0.9 + 0.5 * row, hz = 44.5;
    head(hx, hz, { blink });
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.1, hairB);
    // 麦わら帽子と赤いリボン
    S.ell(hx - 0.8, 0, hz + 5.6, 8.6, 11.6, 1, straw);
    S.cyl(hx - 0.8, 0, hz + 5.8, hz + 10.6, 7.2, 6.2, straw, (lx, ly, lz) => (lz < hz + 7.9 ? ribbon : straw));
    S.chain([[hx - 7.4, -1, hz + 7], [hx - 11 - 1.4 * row, -2, hz + 4], [hx - 12 - 2.2 * row, -2.6, hz - 0.6]], 1, 0.9, ribbon, null, 0.8);
    // 長い櫂を斜めに構え、大きく前後に漕ぐ
    const top = [-3.5, 5.6, 42], bot = [12 + 6 * row, 5.6, 3.4];
    const pt = f => [top[0] + (bot[0] - top[0]) * f, top[1], top[2] + (bot[2] - top[2]) * f];
    S.chain([top, bot], 1.2, 1.4, woodM, null, 0.9);
    S.chain([pt(0.8), bot], 1.8, 2.6, woodL, null, 0.8);
    S.ell(top[0], top[1], top[2] + 0.6, 1.8, 1.8, 1.8, woodM);
    const h1 = pt(0.14), h2 = pt(0.38);
    armIK(1, [h2[0], h2[1] + 0.4, h2[2]], red, wht, { hint: [-0.3, 1, -0.5], hand: SKIN });
    armIK(-1, [h1[0], h1[1] - 0.2, h1[2]], red, wht, { hint: [-0.3, -1, -0.5], hand: SKIN });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gondolier_iso;
},
function(){
const towncrier_iso = (() => {
  // 街角のふれ役　12fps・48コマ（アイソメトリック立体）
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
  const coatR = cl("#c8323a", 0.5), trim = ramp("#f0c850", 0.5), hatK = cl("#2a2630", 0.45), wigW = ramp("#f4f4fa", 0.45), shoeB = cl("#2a2224", 0.4), brass = ramp("#e8b83a", 0.5), brassHi = ramp("#fff0a0", 0.4), paper = ramp("#f6ecd0", 0.45), inkL = cl("#8a6a4a", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const env = Math.max(0, Math.sin(ph * 2));
    const swing = 0.62 * env * Math.sin(t * Math.PI / 2);
    const blink = t === 16 || t === 17;
    S.cyl(0, 0, 2.4, 30, 8.8, 5.3, coatR, (lx, ly, lz) => (Math.abs(ly) < 0.8 && lx > 0 ? trim : coatR));
    S.cyl(0, 0, 2.2, 3.6, 9, 8.9, trim);
    for (const sg of [-1, 1]) S.ell(5.2, sg * 2.8, 1.5, 3.6, 2.3, 1.5, shoeB);
    S.ell(0, 0, 31.6, 4.8, 7.6, 4, coatR);
    S.ell(0, 0, 33.4, 4.6, 7.4, 2.4, coatR, (lx, ly, lz) => (lz > 33.6 ? trim : coatR));
    S.ell(0.4, 0, 36, 2.6, 2.6, 2.6, SKIN);
    const hx = 0.9, hz = 44.5;
    head(hx, hz, { blink, mw: 1.8, mh: 0.9 });
    // 白いかつらと黒い三角帽
    S.ell(hx - 2, 0, hz + 0.6, 8.3, 8.1, 7.7, wigW);
    for (const sg of [-1, 1]) for (const dz of [-1, -4.5]) S.ell(hx - 1.4, sg * 7.4, hz + dz, 3, 2.6, 2.6, wigW);
    S.ell(hx - 1.2, 0, hz + 5.2, 8.4, 11.6, 1.3, hatK, (lx, ly, lz) => (Math.hypot(lx - hx + 1.2, ly) > 9.6 ? trim : hatK));
    S.cyl(hx - 0.8, 0, hz + 5.8, hz + 10.2, 7.6, 7.2, hatK);
    S.ell(hx + 6.4, 0, hz + 6.6, 3.6, 4.2, 3.2, hatK);
    S.ell(hx - 1, 0, hz + 10.4, 7.2, 7.2, 1.4, hatK);
    // 右手の真鍮の手鐘（二度、大きく振り鳴らす）
    const bw = [6.4 + 3.2 * Math.sin(swing * 2.4), 11.6, 40 + 3.4 * Math.sin(swing * 1.8)];
    armIK(1, [bw[0] - 0.6, bw[1] - 0.8, bw[2] - 1], coatR, trim, { hint: [-0.3, 1, -0.2], hand: SKIN });
    const bz = bw[2] - 6.6;
    S.cyl(bw[0] + 1.6 * Math.sin(swing * 2), bw[1], bz, bw[2] + 1, 4.4, 1.6, brass, (lx, ly, lz) => (lz < bz + 1.6 ? brassHi : brass));
    S.ell(bw[0] + 1.6 * Math.sin(swing * 2), bw[1], bz - 0.2, 1, 1, 1, brassHi);
    if (env > 0.55 && t % 4 === 1) { const q = S.proj(bw[0] + 4, bw[1], bz + 3); S.spark(q[0], q[1], 2, WHITE, pack([255, 240, 120])); }
    // 左手に開いた巻物
    const sc = [8.4, -5.4, 26.2 + 0.4 * Math.sin(ph * 2)];
    armIK(-1, [sc[0] - 1, sc[1] + 0.2, sc[2] - 1.2], coatR, trim, { hint: [-0.3, -1, -0.4], hand: SKIN });
    S.box(sc[0], sc[1], sc[2] + 2, 0.8, 3.6, 4.8, paper);
    S.cyl(sc[0], sc[1] + 3.6, sc[2] - 3, sc[2] + 6.8, 1.2, 1.2, paper);
    S.cyl(sc[0], sc[1] - 3.6, sc[2] - 3, sc[2] + 6.8, 1.2, 1.2, paper);
    for (let k = 0; k < 4; k++) S.box(sc[0] + 0.8, sc[1], sc[2] + 5.2 - k * 2.2, 0.3, 2.4, 0.4, inkL);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return towncrier_iso;
},
function(){
const spartan_iso = (() => {
  // スパルタの重装歩兵　12fps・48コマ（アイソメトリック立体）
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
  const TAN = ramp("#dc9a66", 0.5), TANF = ramp("#f0b88a", 0.3), bronze = ramp("#d49a3a", 0.5), bronzeHi = ramp("#f6d27a", 0.4), crest = ramp("#c4262e", 0.5), cape = cl("#b81e2c", 0.5);
  const skirtR = cl("#a82430", 0.5), shoeB = cl("#6a4226", 0.4), wood = cl("#6a4a2e", 0.5), steel = ramp("#dfe4f2", 0.5), hairB = ramp("#3a2a28", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const br = Math.sin(ph);
    const cs = Math.sin(ph * 2);
    const blink = t === 6 || t === 7;
    const legP = (lx, ly, lz) => (lz < 8 ? bronze : TAN);
    legIK(1, [3, 0, 2.2], TAN, shoeB, { x: 1, z: -1, hint: [1, 0, 0.1], pat2: legP });
    legIK(-1, [-1.6, 0, 2.2], TAN, shoeB, { x: 1, z: -1, hint: [1, 0, 0.1], pat2: legP });
    // 深紅のマント
    S.ell(-4.4 - 0.9 * cs, 0, 24, 2.8, 9.4, 15, cape);
    S.cyl(0, 0, 13.4, 20, 7.4, 5.8, skirtR, (lx, ly, lz) => (Math.floor(Math.atan2(ly, lx) * 4 + 20) % 2 ? skirtR : cape));
    S.ell(0, 0, 18.8, 5.0, 5.8, 3.8, TAN);
    torso(TAN, TAN, { z: 0.4 * br, neck: TAN });
    S.cyl(0, 0, 18.2, 20.6, 6.1, 6.1, bronze);
    const hx = 1.1, hz = 44.5 + 0.4 * br;
    head(hx, hz, { skin: TAN, skinF: TANF, blink });
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.3, hairB);
    // コリント式の兜と赤い縦飾り
    S.ell(hx - 0.8, 0, hz + 1, 8.6, 8.3, 8.4, bronze, (lx, ly, lz, nx) => (nx > 0.3 && lz < hz + 3.6 && lz > hz - 6.4 && Math.abs(ly) < 6.4 ? null : bronze));
    S.ell(hx + 8, 0, hz - 1.6, 1.1, 1.3, 3.6, bronzeHi);
    S.ell(hx - 1, 0, hz + 10, 6.8, 1.6, 3.6 + 0.3 * cs, crest);
    S.ell(hx - 1, 0, hz + 12.4, 5.2, 1.5, 2.2 + 0.3 * cs, crest);
    S.ell(hx - 6.6 - 0.6 * cs, 0, hz + 7, 2, 1.4, 4.4, crest);
    // 大きな青銅の円盾（斜め手前）
    const sc = [4.4, 12.4, 25 + 0.4 * br];
    armIK(1, [sc[0] - 1.2, sc[1] - 2.2, sc[2] - 0.4], TAN, TAN, { hint: [-0.3, 1, -0.5], hand: TAN });
    S.xf(Rz(0.7), [sc[0], sc[1], sc[2]], [0, 0, 0]);
    S.ell(sc[0], sc[1], sc[2], 1.9, 9.2, 9.2, bronze, (lx, ly, lz) => {
      const d = Math.hypot(ly - sc[1], lz - sc[2]);
      return d < 2.6 ? bronzeHi : d > 7.8 ? bronzeHi : d > 5.6 && d < 6.6 ? cape : d > 3.6 && d < 4.4 ? bronzeHi : bronze;
    });
    S.xf(null);
    // 長槍（奥の手）
    const hxw = 8.6, hyw = -7.4;
    armIK(-1, [hxw, hyw, 27 + 0.5 * br], TAN, TAN, { hint: [-0.4, -1, -0.4], hand: TAN });
    const sx = 1.8 * Math.sin(ph);
    S.chain([[hxw, hyw, 0.6], [hxw + sx, hyw, 56]], 1.2, 1.1, wood, null, 0.9);
    S.chain([[hxw + sx, hyw, 55.5], [hxw + sx * 1.04, hyw, 61.8]], 2, 0.4, steel, null, 0.8);
    S.ell(hxw, hyw, 0.9, 1.7, 1.7, 1, bronze);
    if (t % 16 === 8) { const q = S.proj(hxw + sx, hyw, 60); S.spark(q[0], q[1] + 1, 1, WHITE, pack([220, 235, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return spartan_iso;
},
function(){
const desertnomad_iso = (() => {
  // 砂漠の遊牧民　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const CR = mat("#e6e0d0"), IN = mat("#2a4690"), IN2 = mat("#476cc0"), TN = mat("#a38559"), BR = mat("#6e3f1c"), LB = mat("#b87a3c"), ST = mat("#c9c1b0");
  const tsk = mat("#c98160");
  function scene(t) {
    const T = t / N * TAU, br = sin(T);
    const bl = (t >= 40 && t < 43) ? 1 : 0;
    // flowing robe skirt
    const fl = sin(T * 2) * 0.9;
    Fr(0 + fl * 0.3, 0, 11, 9.2, 6.4, 10, 1.05, CR);
    Fr(-1 - fl * 0.6, 0, 3.5, 9.8 + fl * 0.4, 9, 2.6, 1.05, ST);
    // hem cloth fluttering backward
    for (let k = 0; k < 3; k++) {
      const p = T * 2 - k * 0.8;
      E(-7 - k * 3.2, 1.5 * sin(p), 10 - k * 1.8 + 0.8 * cos(p), 3.4, 4.2, 5.2 - k * 0.8, CR);
    }
    const h = person({ cl: IN, sl: CR, ps: CR, bt: BR, sk: tsk, bob: 0.5 * br, blink: bl,
      hL: [1.5, 8.6, 15 + 0.4 * br], hR: [2.5, -7.6, 17] , noLegs: false });
    // sash and tan belt
    Fr(0, 0, 17.6, 6.6, 6.4, 1.3, 1.2, TN);
    E(2.5, -7.8, 17.4, 2, 2, 2, tsk);
    // scimitar on left hip
    Cp(2, 7.6, 18.5, -6.5, 8.6, 6, 1.5, BR);
    Cp(2, 7.6, 18.5, 3.2, 7.4, 21, 1.1, TN);
    E(-6.7, 8.7, 5.5, 1.5, 1.5, 1.5, LB);
    // leather water skin on right hip
    E(-1.2, -9.4, 12, 3.6, 3.2, 4.8, LB);
    E(1.4, -9.4, 16.8, 1.3, 1.3, 1.1, BR);
    // face veil
    E(h[0] + 4.2, h[1], h[2] - 3.8, 5.2, 7.4, 3.9, IN);
    // turban
    const band = (x, y, z) => (z > h[2] + 5.6 && z < h[2] + 7.2) ? IN2 : null;
    E(h[0] - 0.8, h[1], h[2] + 3.6, 9.3, 9.3, 6.4, CR, null, band);
    E(h[0] + 0.5, h[1], h[2] + 8.8, 5.2, 5.2, 2.6, CR);
    // turban end cloth streaming back
    let px = h[0] - 7.6, py = h[1] - 4, pz = h[2] + 3;
    for (let k = 0; k < 4; k++) {
      const p = T - k * 0.9;
      const nx = px - 3.2, ny = -4 + 2.4 * sin(p) * (k * 0.5 + 0.5) , nz = pz - 0.4 - 1.0 * k * 0.3 + 1.2 * cos(p);
      Cp(px, py, pz, nx, ny, nz, 2.1 - k * 0.2, k % 2 ? IN2 : IN);
      px = nx; py = ny; pz = nz;
    }
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return desertnomad_iso;
},
function(){
const nobleman_iso = (() => {
  // 中世の貴族紳士　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const RD = mat("#b3223a"), RD2 = mat("#7a1626"), GD = mat("#f0b429"), SV = mat("#a9b4cb"), BK = mat("#251728"), FW = mat("#fffdf6");
  function scene(t) {
    const T = t / N * TAU, br = sin(T);
    const bl = (t >= 30 && t < 33) ? 1 : 0;
    const lift = 0.8 * br;
    // long coat
    Fr(0, 0, 12.5, 8.6, 6, 7.5, 1.08, RD);
    Fr(0, 0, 5.2, 9, 8.6, 0.9, 1.08, GD);
    const h = person({ cl: RD, sl: RD, ps: BK, bt: BK, bob: 0.4 * br, blink: bl,
      hL: [8, 7.2, 24 + lift], hR: [1.2, -8.2, 15] });
    // gold belt buckle + ruffled collar
    Fr(0, 0, 17.8, 6.2, 6.1, 1, 1.15, GD);
    E(0, 0, 29.4, 6.4, 7.4, 2.2, FW);
    E(3.2, 0, 27.2, 4, 5, 2, FW);
    // silver cane held aloft
    Cp(6.5, 7.2, 12, 10.5, 7.2, 35 + lift, 0.9, SV);
    E(10.7, 7.2, 36.5 + lift, 2, 2, 2, GD);
    // velvet hat with feather
    E(h[0] - 0.6, h[1], h[2] + 5.4, 8.8, 8.6, 5.6, RD);
    Fr(h[0] + 0.4, h[1], h[2] + 3.2, 10.8, 10.4, 0.9, 1, RD2);
    Fr(h[0] - 0.6, h[1], h[2] + 4.3, 8.9, 8.9, 0.7, 1, GD);
    tail(h[0] - 3, h[1] - 6, h[2] + 7, 3, -1.4, -0.6, 2, 1.4, T * 2, 0.8, 1.6, 0.9, FW);
    // gold hair
    E(h[0] - 4.8, h[1], h[2] - 1, 4.4, 8.2, 5.2, mat("#6e3f1c"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return nobleman_iso;
},
function(){
const noblelady_iso = (() => {
  // 中世の貴婦人　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const BL = mat("#7fb2f0"), BL2 = mat("#5a9cf0"), LC = mat("#f7f3e8"), HR = mat("#ffd95a"), GD = mat("#f0b429");
  function scene(t) {
    SCL = 1.12; CY = 64;
    const T = t / N * TAU, br = sin(T);
    const bl = (t >= 6 && t < 9) ? 1 : 0;
    const sw = sin(T);
    // big flared dress
    Fr(0, 0, 9.5, 15.5 + 0.5 * sw, 5.6, 9.8, 1, BL);
    Fr(0, 0, 0.8, 16.2 + 0.5 * sw, 16, 0.8, 1, LC);
    Fr(0, 0, 8, 14, 9, 0.6, 1, LC);
    // sway of petticoat flounce
    E(-9 - sw, sw, 5, 5, 6.5, 4.5, BL2);
    const fan = sin(T * 2) * 0.35;
    const h = person({ noLegs: true, cl: BL2, sl: LC, ps: BL, bt: BL, bob: 0.4 * br, blink: bl,
      hL: [7.5, 5.6, 30], hR: [3.2, -7.6, 16] });
    // bodice ribbon
    Fr(0, 0, 17.8, 5.8, 5.7, 1, 1.15, GD);
    // paper fan at the mouth
    E(8.6, 4.4, 33.5, 0.8, 3.8, 3.8, LC, [fan, 0, 0]);
    E(9.1, 4.4, 33.5, 0.5, 2.4, 2.4, mat("#ffa6c6"), [fan, 0, 0]);
    // golden hair: crown, back mass and curls
    E(h[0] - 1.2, h[1], h[2] + 2.2, 9, 9, 7, HR);
    E(h[0] + 3.2, h[1] + 0.5, h[2] + 6.6, 5.4, 7.8, 2.6, HR);
    E(h[0] - 5.5, h[1], h[2] - 5, 5.4, 8.2, 9, HR);
    for (let k = 0; k < 3; k++) {
      const s = 1.2 * sin(T - k * 0.8);
      E(h[0] - 3 - s, h[1] + 8.8, h[2] - 3 - k * 3.6, 2.6, 2.6, 2.6, HR);
      E(h[0] - 3 + s, h[1] - 8.8, h[2] - 3 - k * 3.6, 2.6, 2.6, 2.6, HR);
    }
    E(h[0] - 2, h[1] + 7.5, h[2] + 7.8, 1.8, 1.8, 1.4, mat("#ee6fa0"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return noblelady_iso;
},
function(){
const chimneysweep_iso = (() => {
  // 煙突掃除の少年　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const BK = mat("#34303f"), BK2 = mat("#1d1a26"), RD = mat("#de3a45"), BR = mat("#55506a"), BS = mat("#6e3f1c");
  function scene(t) {
    SCL = 1.14; CY = 67;
    const T = t / N * TAU, bounce = Math.abs(sin(T * 2));
    const bl = (t >= 20 && t < 23) ? 1 : 0;
    const bz = 1.1 * bounce, ph = sin(T * 2);
    const h = person({ cl: BK, sl: BK, ps: BK2, bt: BK2, bob: bz, blink: bl,
      hL: [6.5, 7.6, 25 + bz], hR: [0.5, -8.2, 16 + bz] });
    // brush on shoulder
    const sw = 1.2 * ph;
    Cp(5, 7.6, 22 + bz, -8, -1, 40 + sw, 1.2, mat("#a38559"));
    Cp(-8, -1, 40 + sw, -11, -2, 43 + sw, 1.2, mat("#a38559"));
    E(-12.6, -3, 46 + sw, 4.2, 4.2, 4.2, BK2);
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU;
      Cp(-12.6, -3, 46 + sw, -12.6 + cos(a) * 6, -3 + sin(a) * 6, 46 + sw + sin(a * 2) * 2, 0.8, BK);
    }
    // red neck scarf and tail
    Fr(0.6, 0, 29.4 + bz, 5, 4.6, 1.2, 1.5, RD);
    tail(-3, 0, 28 + bz, 3, -2.2, 0, -1.4, 1.6, T * 2, 0.9, 1.8, 1.1, RD);
    // flat cap
    E(h[0] - 0.5, h[1], h[2] + 5.6, 9.3, 9.2, 4.2, BK2);
    E(h[0] + 3.6, h[1], h[2] + 7.4, 6, 6.2, 3.2, BK);
    Fr(h[0] + 8.6, h[1], h[2] + 4.6, 3.6, 3.6, 0.6, 1.5, BK2);
    // soot speck rising
    const u = (t % 24) / 24;
    spk(-13 - 2 * u, -3, 53 + 6 * u, 0xff3b3030 >>> 0);
    spk(-13 - 2 * u, -3 + 1, 53 + 6 * u, 0xff3b3030 >>> 0);
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return chimneysweep_iso;
},
function(){
const lamplighter_iso = (() => {
  // 街灯の点灯夫　12fps・48コマ
  const S = 80, NN = S * S;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const data = new Uint32Array(img.data.buffer);
  const zb = new Float32Array(NN), cb = new Uint32Array(NN), db = new Uint32Array(NN), ib = new Int16Array(NN);
  const OUT = 0xff24141c;
  // 2:1 isometric camera (yaw 45, pitch 30). x = forward(right-down), y = left, z = up
  const RX = 0.70711, RY = -0.70711;
  const VX = 0.61237, VY = 0.61237, VZ = 0.5;
  const UX = -0.35355, UY = -0.35355, UZ = 0.86603;
  const LX = 0.102, LY = 0.530, LZ = 0.841;
  let SCL = 1.28, CX = 40, CY = 70;
  const prims = [], sparks = [];

  function pack(r, g, b) { return (0xff000000 | (Math.round(b) << 16) | (Math.round(g) << 8) | Math.round(r)) >>> 0; }
  function mix(a, b, k) { return a + (b - a) * k; }
  const matCache = {};
  function mat(hex) {
    if (matCache[hex]) return matCache[hex];
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const c = (f, sh, sk, wh) => pack(
      Math.min(255, mix(r * f, sh[0], sk) * (1 - wh) + 255 * wh),
      Math.min(255, mix(g * f, sh[1], sk) * (1 - wh) + 246 * wh),
      Math.min(255, mix(b * f, sh[2], sk) * (1 - wh) + 224 * wh));
    const dk = [28, 22, 58];
    return matCache[hex] = [c(0.55, dk, 0.22, 0), c(0.78, dk, 0.06, 0), c(1, dk, 0, 0), c(1.1, dk, 0, 0.3)];
  }
  function flat(hex) {
    const n = parseInt(hex.slice(1), 16), v = pack((n >> 16) & 255, (n >> 8) & 255, n & 255);
    return [v, v, v, v];
  }
  function rot(ax, ay, az) {
    const a = Math.cos(ax), b = Math.sin(ax), c = Math.cos(ay), d = Math.sin(ay), e = Math.cos(az), f = Math.sin(az);
    return [e * c, e * d * b - f * a, e * d * a + f * b, f * c, f * d * b + e * a, f * d * a - e * b, -d, c * b, c * a];
  }
  const ID = [1, 0, 0, 0, 1, 0, 0, 0, 1];
  const YC = Math.cos(0.4), YS = Math.sin(0.4);
  function add(t, x, y, z, m, sx, sy, sz, p0, p1, p2, mt, pat) {
    const q = [YC * m[0] - YS * m[3], YC * m[1] - YS * m[4], YC * m[2] - YS * m[5], YS * m[0] + YC * m[3], YS * m[1] + YC * m[4], YS * m[2] + YC * m[5], m[6], m[7], m[8]];
    prims.push({ t, x: YC * x - YS * y, y: YS * x + YC * y, z, m: q, sx, sy, sz, p0, p1, p2, mt, pat, id: prims.length + 1 });
  }
  function E(x, y, z, rx, ry, rz, mt, r, pat) { add(0, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, rx, ry, rz, 0, 0, 0, mt, pat); }
  function Bx(x, y, z, hx, hy, hz, mt, r, pat) { add(1, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, hx, hy, hz, 0, 0, 0, mt, pat); }
  function Cp(x0, y0, z0, x1, y1, z1, r, mt, pat) {
    let ax = x1 - x0, ay = y1 - y0, az = z1 - z0;
    const L = Math.hypot(ax, ay, az) || 1;
    ax /= L; ay /= L; az /= L;
    let hx = 0, hy = 0, hz = 1;
    if (Math.abs(az) > 0.95) { hx = 1; hz = 0; }
    let ux = hy * az - hz * ay, uy = hz * ax - hx * az, uz = hx * ay - hy * ax;
    const ul = Math.hypot(ux, uy, uz); ux /= ul; uy /= ul; uz /= ul;
    const vx = ay * uz - az * uy, vy = az * ux - ax * uz, vz = ax * uy - ay * ux;
    add(2, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, [ux, vx, ax, uy, vy, ay, uz, vz, az], 1, 1, 1, L / 2, r, 0, mt, pat);
  }
  // frustum along local z: r0 bottom radius, r1 top radius, h half height, ky y/x ratio
  function Fr(x, y, z, r0, r1, h, ky, mt, r, pat) {
    add(3, x, y, z, r ? rot(r[0], r[1], r[2]) : ID, 1, ky, 1, r0, r1, h, mt, pat);
  }
  function spk(x, y, z, c) {
    const xx = YC * x - YS * y; y = YS * x + YC * y; x = xx;
    sparks.push([Math.round(CX + SCL * (x * RX + y * RY)), Math.round(CY - SCL * (x * UX + y * UY + z * UZ)), c]);
  }

  let HW = 0, HX = 0, HY = 0, HZ = 0;
  function hit(p, ox, oy, oz, dx, dy, dz) {
    const t = p.t;
    if (t === 0) {
      const a = dx * dx + dy * dy + dz * dz, b = ox * dx + oy * dy + oz * dz, c = ox * ox + oy * oy + oz * oz - 1;
      const D = b * b - a * c;
      if (D <= 0) return false;
      HW = (-b + Math.sqrt(D)) / a; HX = ox + HW * dx; HY = oy + HW * dy; HZ = oz + HW * dz;
      return true;
    }
    if (t === 1) {
      let lo = -1e9, hi = 1e9, ax = 0, sg = 1;
      if (Math.abs(dx) < 1e-9) { if (Math.abs(ox) > 1) return false; } else {
        let a = (-1 - ox) / dx, b = (1 - ox) / dx; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 0; sg = dx > 0 ? 1 : -1; }
      }
      if (Math.abs(dy) < 1e-9) { if (Math.abs(oy) > 1) return false; } else {
        let a = (-1 - oy) / dy, b = (1 - oy) / dy; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 1; sg = dy > 0 ? 1 : -1; }
      }
      if (Math.abs(dz) < 1e-9) { if (Math.abs(oz) > 1) return false; } else {
        let a = (-1 - oz) / dz, b = (1 - oz) / dz; if (a > b) { const q = a; a = b; b = q; }
        if (a > lo) lo = a; if (b < hi) { hi = b; ax = 2; sg = dz > 0 ? 1 : -1; }
      }
      if (lo > hi) return false;
      HW = hi; HX = ax === 0 ? sg : 0; HY = ax === 1 ? sg : 0; HZ = ax === 2 ? sg : 0;
      return true;
    }
    if (t === 2) {
      const hl = p.p0, r = p.p1;
      let best = -1e18, nx = 0, ny = 0, nz = 0;
      const A = dx * dx + dy * dy;
      if (A > 1e-9) {
        const b = ox * dx + oy * dy, c = ox * ox + oy * oy - r * r, D = b * b - A * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / A, z = oz + w * dz;
          if (z >= -hl && z <= hl) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = 0; }
        }
      }
      for (let k = 0; k < 2; k++) {
        const s = k ? -hl : hl, ez = oz - s;
        const a = A + dz * dz, b = ox * dx + oy * dy + ez * dz, c = ox * ox + oy * oy + ez * ez - r * r, D = b * b - a * c;
        if (D > 0) {
          const w = (-b + Math.sqrt(D)) / a, z = oz + w * dz;
          if ((k ? z <= -hl : z >= hl) && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = z - s; }
        }
      }
      if (best < -1e17) return false;
      HW = best; HX = nx; HY = ny; HZ = nz;
      return true;
    }
    // frustum
    const r0 = p.p0, r1 = p.p1, h = p.p2, rm = (r0 + r1) / 2, dr = (r1 - r0) / (2 * h);
    let best = -1e18, nx = 0, ny = 0, nz = 0;
    {
      const A = dx * dx + dy * dy - dr * dr * dz * dz, rr = rm + dr * oz;
      const B = ox * dx + oy * dy - dr * dz * rr, C = ox * ox + oy * oy - rr * rr;
      let w1 = 0, w2 = 0, n = 0;
      if (Math.abs(A) < 1e-9) { if (Math.abs(B) > 1e-9) { w1 = -C / (2 * B); n = 1; } } else {
        const D = B * B - A * C;
        if (D > 0) { const q = Math.sqrt(D); w1 = (-B + q) / A; w2 = (-B - q) / A; n = 2; }
      }
      for (let k = 0; k < n; k++) {
        const w = k ? w2 : w1, z = oz + w * dz, rz = rm + dr * z;
        if (z >= -h && z <= h && rz >= 0 && w > best) { best = w; nx = ox + w * dx; ny = oy + w * dy; nz = -dr * rz; }
      }
    }
    if (Math.abs(dz) > 1e-9) {
      for (let k = 0; k < 2; k++) {
        const zz = k ? -h : h, w = (zz - oz) / dz, x = ox + w * dx, y = oy + w * dy, rc = k ? r0 : r1;
        if (x * x + y * y <= rc * rc && w > best) { best = w; nx = 0; ny = 0; nz = k ? -1 : 1; }
      }
    }
    if (best < -1e17) return false;
    HW = best; HX = nx; HY = ny; HZ = nz;
    return true;
  }

  function render() {
    zb.fill(-1e9); cb.fill(0); db.fill(0); ib.fill(0);
    const inv = 1 / SCL;
    for (const p of prims) {
      const m = p.m, ex = p.sx, ey = p.sy, ez = p.sz;
      // local half extents of bounding box
      let hx, hy, hz;
      if (p.t === 2) { hx = hy = p.p1; hz = p.p0 + p.p1; }
      else if (p.t === 3) { hx = Math.max(p.p0, p.p1); hy = hx * ey; hz = p.p2; }
      else { hx = ex; hy = ey; hz = ez; }
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      for (let k = 0; k < 8; k++) {
        const a = k & 1 ? hx : -hx, b = k & 2 ? hy : -hy, c = k & 4 ? hz : -hz;
        const wx = m[0] * a + m[1] * b + m[2] * c, wy = m[3] * a + m[4] * b + m[5] * c, wz = m[6] * a + m[7] * b + m[8] * c;
        const sx = CX + SCL * ((p.x + wx) * RX + (p.y + wy) * RY), sy = CY - SCL * ((p.x + wx) * UX + (p.y + wy) * UY + (p.z + wz) * UZ);
        if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy;
      }
      x0 = Math.max(0, Math.floor(x0) - 1); x1 = Math.min(S - 1, Math.ceil(x1) + 1);
      y0 = Math.max(0, Math.floor(y0) - 1); y1 = Math.min(S - 1, Math.ceil(y1) + 1);
      // local-space ray setup (scaled space)
      const tx = (a, b, c) => [(m[0] * a + m[3] * b + m[6] * c) / ex, (m[1] * a + m[4] * b + m[7] * c) / ey, (m[2] * a + m[5] * b + m[8] * c) / ez];
      const l0 = tx(-p.x, -p.y, -p.z), lu = tx(RX, RY, 0), lv = tx(UX, UY, UZ), ld = tx(VX, VY, VZ);
      const ramp = p.mt;
      for (let py = y0; py <= y1; py++) {
        const v = (CY - py - 0.5) * inv;
        for (let px = x0; px <= x1; px++) {
          const u = (px + 0.5 - CX) * inv;
          const ox = l0[0] + u * lu[0] + v * lv[0], oy = l0[1] + u * lu[1] + v * lv[1], oz = l0[2] + u * lu[2] + v * lv[2];
          if (!hit(p, ox, oy, oz, ld[0], ld[1], ld[2])) continue;
          const i = py * S + px;
          if (HW <= zb[i]) continue;
          // normal: scaled-space normal / scale -> world
          let nx = HX / ex, ny = HY / ey, nz = HZ / ez;
          const wx = m[0] * nx + m[1] * ny + m[2] * nz, wy = m[3] * nx + m[4] * ny + m[5] * nz, wz = m[6] * nx + m[7] * ny + m[8] * nz;
          const nl = (wx * LX + wy * LY + wz * LZ) / (Math.hypot(wx, wy, wz) || 1);
          const q = 0.28 + 0.72 * (nl > 0 ? nl : 0);
          let rp = ramp;
          if (p.pat) {
            const o2 = p.pat(u * RX + v * UX + HW * VX, u * RY + v * UY + HW * VY, v * UZ + HW * VZ);
            if (o2) rp = o2;
          }
          zb[i] = HW; cb[i] = rp[q < 0.34 ? 0 : q < 0.6 ? 1 : q < 0.9 ? 2 : 3]; db[i] = rp[0]; ib[i] = p.id;
        }
      }
    }
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (cb[i]) {
          let c = cb[i];
          const z = zb[i], id = ib[i];
          if ((x > 0 && cb[i - 1] && ib[i - 1] !== id && zb[i - 1] - z > 3.5) || (x < S - 1 && cb[i + 1] && ib[i + 1] !== id && zb[i + 1] - z > 3.5) ||
              (y > 0 && cb[i - S] && ib[i - S] !== id && zb[i - S] - z > 3.5) || (y < S - 1 && cb[i + S] && ib[i + S] !== id && zb[i + S] - z > 3.5)) c = db[i];
          data[i] = c;
        } else if ((x > 0 && cb[i - 1]) || (x < S - 1 && cb[i + 1]) || (y > 0 && cb[i - S]) || (y < S - 1 && cb[i + S])) data[i] = OUT;
        else data[i] = 0;
      }
    }
    for (const s of sparks) if (s[0] > 0 && s[0] < S - 1 && s[1] > 0 && s[1] < S - 1) data[s[1] * S + s[0]] = s[2];
    ctx.putImageData(img, 0, 0);
  }

  // humanoid rig (facing +x). returns head centre and joint info
  const SK = mat("#eba87e"), INK = flat("#251728");
  function person(o) {
    const drop = o.drop || 0, dz = (o.bob || 0) - drop, tw = o.tw || 1, hs = o.hs || 1, hipz = 13 - drop;
    const sk = o.sk || SK, cl = o.cl, sl = o.sl || cl, gl = o.gl || sk;
    const sx = o.sx || 0, sy = o.sy || 0; // upper body lean offset
    if (!o.noLegs) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1, st = k ? (o.stR || 0) : (o.stL || 0), lf = k ? (o.lfR || 0) : (o.lfL || 0);
        Cp(0.3, s * 3.4, hipz, 0.5 + st, s * 3.6, 3.2 + lf, 2.5, o.ps);
        E(2.2 + st, s * 3.6, 2.1 + lf, 4.6, 2.9, 2.3, o.bt);
      }
    }
    if (!o.noTorso) E(sx, sy, 21 + dz, 5.4 * tw, 6.6 * tw, 7.5, cl);
    const hL = o.hL || [0.6, 8.4, 14.5 + dz], hR = o.hR || [0.6, -8.4, 14.5 + dz];
    const shz = 26 + dz;
    if (!o.noArms) {
      Cp(sx, 6.6 * tw + sy, shz, hL[0], hL[1], hL[2], 2.2, sl);
      Cp(sx, -6.6 * tw + sy, shz, hR[0], hR[1], hR[2], 2.2, sl);
      E(hL[0], hL[1], hL[2], 2.4, 2.4, 2.4, gl);
      E(hR[0], hR[1], hR[2], 2.4, 2.4, 2.4, gl);
    }
    const hx = 0.8 + sx, hy = sy, hz = 36.8 + dz;
    E(hx, hy, hz, 8.2 * hs, 8 * hs, 7.8 * hs, sk);
    const bl = o.blink || 0;
    if (!o.noEyes) {
      for (let k = 0; k < 2; k++) {
        const s = k ? -1 : 1;
        E(hx + 7.7 * hs, hy + s * 3.4 * hs, hz + 0.6, 1.2, 1.2, bl ? 0.5 : 2, INK);
      }
    }
    if (!o.noEyes) E(hx + 8.3 * hs, hy, hz - 1.4, 1.4, 1.4, 1.4, sk);
    return [hx, hy, hz];
  }
  const sin = Math.sin, cos = Math.cos, TAU = Math.PI * 2;
  // wavy trailing strip (scarf / feather / tail)
  function tail(x, y, z, n, dx, dy, dz, amp, T, ph, r0, r1, m0, m1) {
    let px = x, py = y, pz = z;
    for (let k = 0; k < n; k++) {
      const p = T - k * ph, g = (k + 1) / n;
      const nx = px + dx, ny = py + dy + amp * g * sin(p), nz = pz + dz + amp * 0.6 * g * cos(p);
      Cp(px, py, pz, nx, ny, nz, r0 + (r1 - r0) * g, k % 2 ? (m1 || m0) : m0);
      px = nx; py = ny; pz = nz;
    }
  }
  // ring of small balls in a plane spanned by unit vectors u and v
  function ring(cx, cy, cz, u, v, r, n, ph, rad, mt) {
    for (let k = 0; k < n; k++) {
      const a = ph + k / n * TAU, c = cos(a) * r, s = sin(a) * r;
      E(cx + u[0] * c + v[0] * s, cy + u[1] * c + v[1] * s, cz + u[2] * c + v[2] * s, rad, rad, rad, mt);
    }
  }

  const N = 48;
  const CT = mat("#92582a"), CT2 = mat("#6e3f1c"), BK = mat("#251728"), RD = mat("#b3223a"), GD = mat("#f0b429"), PT = mat("#4a2a14");
  const FL = flat("#ee8a2a"), FL2 = flat("#ffd95a"), FL3 = flat("#fff1a0");
  function scene(t) {
    SCL = 1.2; CY = 68;
    const T = t / N * TAU, br = sin(T), bl = (t >= 33 && t < 36) ? 1 : 0;
    const lift = 1.2 * sin(T);
    Fr(0, 0, 12.2, 9, 6.3, 8.7, 1.08, CT);
    Fr(0, 0, 4, 9.3, 9, 0.8, 1.08, CT2);
    const h = person({ cl: CT, sl: CT, ps: PT, bt: BK, bob: 0.4 * br, blink: bl,
      hL: [4.5, 10, 19 + lift], hR: [1, -8.2, 15] });
    E(0.5, 0, 18.4, 6.1, 7.2, 0.9, CT2);
    Fr(0.6, 0, 27.2, 4.6, 5.4, 1.4, 1.5, RD);
    // brass lighting pole
    Cp(4.4, 10, 1, 5.4, 10, 52 + lift, 0.9, GD);
    Cp(5.4, 10, 52 + lift, 5.8, 10, 55 + lift, 0.7, GD);
    const f = sin(T * 3) * 0.6, f2 = cos(T * 2) * 0.5;
    E(6, 10, 58.4 + lift + f * 0.5, 2.3 + f2 * 0.3, 2.3 + f2 * 0.3, 3.3 + f, FL);
    E(6, 10, 58 + lift + f * 0.4, 1.3, 1.3, 2 + f * 0.6, FL2);
    spk(6, 10, 62.6 + lift + f + 1.5 * ((t % 12) / 12), 0xff2a8aee);
    // bowler hat
    E(h[0] - 0.5, h[1], h[2] + 5.6, 8.9, 8.8, 5.8, BK);
    Fr(h[0] + 0.3, h[1], h[2] + 3.4, 11, 10.6, 0.8, 1, BK);
    Fr(h[0] - 0.5, h[1], h[2] + 4.3, 9, 8.9, 0.9, 1, RD);
    E(h[0] - 4, h[1], h[2] - 1.6, 4.2, 7.6, 4.4, mat("#34303f"));
  }

  return function(frame = 0) {
    const t = ((frame % N) + N) % N;
    prims.length = 0; sparks.length = 0;
    scene(t);
    render();
    return canvas;
  };
})();
return lamplighter_iso;
}
]);
