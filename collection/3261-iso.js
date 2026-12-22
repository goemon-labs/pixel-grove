window.pixelBatch("3261-iso",[
function(){
const weathercaster_iso = (() => {
  // お天気キャスター　12fps・48コマ（アイソメトリック立体）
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
  const suit = cl("#4aa0e0", 0.5), shirt = ramp("#f4f8ff", 0.45), tieR = ramp("#e04a5a", 0.5), shoeB = cl("#2a2c44", 0.4), hairB = ramp("#5a3a28", 0.5);
  const redStick = cl("#e24a4a", 0.5), whiteStick = ramp("#f4f4fa", 0.4), cardW = flat("#fffdf4"), cardSh = flat("#d8d4c4"), sunC = flat("#ffcf2e"), sunHi = flat("#fff29a"), sunRay = flat("#ffae2e");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const tap = Math.max(0, Math.sin(ph * 2));
    const wob = Math.sin(ph * 2 + 0.6);
    const blink = t === 28 || t === 29;
    leg(1, 0, 0, suit, shoeB);
    leg(-1, 0, 0, suit, shoeB);
    torso(suit, suit, { pat: (lx, ly, lz) => (lx > 1.5 && Math.abs(ly) < 2 && lz > 24 ? shirt : suit) });
    S.ell(4.8, 0, 29.5, 0.9, 1.2, 4.2, tieR);
    S.ell(4.7, 0, 34.6, 1, 1.9, 1.2, tieR);
    const hx = 0.8, hz = 44.5;
    head(hx, hz, { blink, mw: 2.2, mh: 0.8 });
    hair(hx, hz, hairB);
    S.ell(hx - 5, 0, hz - 1, 3.6, 7, 7, hairB);
    // 指し棒（手前の手）：二度トントン
    const sy = 8.5;
    const w = armIK(1, [9, sy, 30.5 + 1.2 * tap], suit, shirt, { hint: [-0.3, 1, -0.5] });
    const tipz = w[2] + 3 - 6 * tap;
    S.chain([[w[0] - 3, w[1], w[2] - 1.2], [w[0] + 11, w[1] + 0.5, tipz]], 0.8, 0.8, whiteStick, null, 0.8);
    S.chain([[w[0] + 8.5, w[1] + 0.4, tipz + (w[2] - 1.2 - tipz) * 0.2 + 0.4], [w[0] + 11.4, w[1] + 0.5, tipz - 0.1]], 1, 1, redStick, null, 0.6);
    // 太陽マークの札（奥の手）
    const cx = 9, cy = -8.5, cz = 41 + 0.5 * wob;
    armIK(-1, [cx - 1, cy + 1, cz - 8], suit, shirt, { hint: [-0.3, -1, -0.4] });
    S.box(cx, cy, cz, 0.9, 5.2, 5.2, cardW);
    S.ell(cx + 0.9, cy, cz, 0.4, 2.6, 2.6, sunC);
    S.ell(cx + 1.2, cy, cz + 0.6, 0.3, 1.2, 1.2, sunHi);
    const rn = t % 8 < 4 ? 3.9 : 3.5;
    for (let a = 0; a < 6.28; a += 0.785) S.ell(cx + 1, cy + rn * Math.cos(a), cz + rn * Math.sin(a), 0.5, 0.6, 0.6, sunRay);
    lim([cx, cy, cz - 5], [cx, cy, cz - 9], 0.9, 0.9, whiteStick, null, 0.8);
    if (tap > 0.95) { const q = S.proj(w[0] + 11.4, w[1] + 0.5, tipz - 0.5); S.spark(q[0], q[1], 1, WHITE, pack([255, 160, 160])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return weathercaster_iso;
},
function(){
const referee_iso = (() => {
  // スポーツ審判員　12fps・48コマ（アイソメトリック立体）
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
  const blk = cl("#2a2830", 0.45), wht = ramp("#f6f6fa", 0.45), shoeB = cl("#1e1c24", 0.4), hairB = ramp("#2c2430", 0.5), yel = cl("#ffd52e", 0.45), steel = ramp("#d8dce8", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const seg = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 34 ? 1 : t < 44 ? 1 - (t - 34) / 10 : 0;
    const u = seg * seg * (3 - 2 * seg);
    const sw = Math.sin(ph * 2) * u;
    const blink = t === 3 || t === 4;
    leg(1, 0, 0, blk, shoeB);
    leg(-1, 0, 0, blk, shoeB);
    torso(blk, blk, { pat: (lx, ly, lz) => (lz > 21 && lz < 37 && Math.floor((ly + 20) / 2.3) % 2 ? wht : blk) });
    S.ell(0, 0, 33.4, 4.4, 7.2, 3.2, blk, (lx, ly, lz) => (Math.floor((ly + 20) / 2.3) % 2 ? wht : blk));
    for (const sg of [-1, 1]) S.ell(0.3, sg * 3, 35.2, 2.6, 1.6, 1.4, wht);
    const hx = 0.9, hz = 44.5;
    head(hx, hz, { blink, mw: 1.8, mh: 1.0 });
    hair(hx, hz, hairB);
    S.ell(hx - 5, 0, hz - 1, 3.6, 7, 7, hairB);
    // 銀のホイッスル（首から）
    S.ell(5.2 + 0.4 * sw, 1.2, 29.6, 1.5, 1.2, 1.2, steel);
    lim([2, 3, 36], [5.2, 1.2, 30.2], 0.5, 0.5, steel, null, 0.6);
    lim([2, -3, 36], [5.2, 1.2, 30.2], 0.5, 0.5, steel, null, 0.6);
    // 右腕：黄色いカードを高く突き上げる
    const w = armIK(1, [1 + 0.4 * sw, 8.2, 38 + 8.5 * u], blk, wht, { hint: [-0.3, 1, -0.2], pat2: (lx, ly, lz) => (Math.floor(lz / 2.2) % 2 ? wht : blk) });
    S.box(w[0] + 0.2, w[1], w[2] + 6.6, 0.8, 3.4, 4.6, yel);
    S.box(w[0] + 0.9, w[1], w[2] + 6.6, 0.3, 2.6, 3.8, flat("#ffe875"));
    // 左腕は腰に
    armIK(-1, [1.5, -9.8, 24], blk, wht, { hint: [-0.5, -1, 0] });
    if (u > 0.9 && t % 8 === 2) { const q = S.proj(w[0] + 1, w[1] + 2, w[2] + 9); S.spark(q[0], q[1], 1, WHITE, pack([255, 240, 150])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return referee_iso;
},
function(){
const figureskater_iso = (() => {
  // フィギュアスケーター　12fps・48コマ（アイソメトリック立体）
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
  const dressB = cl("#7ac8f4", 0.45), dressHi = ramp("#c4ecff", 0.4), skinT = SKIN, boot = ramp("#fafaff", 0.4), blade = ramp("#d8dee8", 0.5), hairB = ramp("#8a5a3c", 0.5), tights = cl("#f0b49c", 0.45);
  const ribbonP = ramp("#ff8ac0", 0.45), glint = flat("#ffffff");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const fl = Math.sin(ph);
    const blink = t === 22 || t === 23;
    // 支える脚（前へ滑る）と、後ろへ優雅に上げた脚
    const an = legIK(1, [2.4, 0, 2.2], tights, boot, { pat: (lx, ly, lz) => (lz < 9 ? boot : tights) });
    S.box(an[0] + 2.4, an[1], 0.6, 5.6, 0.45, 0.6, blade);
    const up = 17.5 + 1.6 * fl;
    const an2 = legIK(-1, [-13, -3.6, up], tights, boot, { hint: [0.2, 0, 1] });
    S.ell(an2[0] - 2.4, an2[1], an2[2] + 0.4, 4.4, 2.4, 1.7, boot);
    S.chain([[an2[0] - 3.5, an2[1], an2[2] - 0.5], [an2[0] - 8.5, an2[1], an2[2] + 0.1]], 0.5, 0.5, blade, null, 0.6);
    S.xf(Ry(0.2), [0, 0, 18.8], [0, 0, 0]);
    torso(dressB, dressB, { z: 0 });
    S.cyl(0, 0, 13.4, 20.5, 8.4, 5.6, dressB, (lx, ly, lz) => (lz < 15 ? dressHi : dressB));
    S.cyl(0, 0, 13.4, 14.6, 8.8, 8.8, dressHi);
    const hx = 1.8, hz = 44.5;
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 5, 0, hz - 1, 3.6, 7, 7, hairB);
    S.ell(hx - 7.6, 0, hz + 4.6, 3.1, 3.1, 3.1, hairB);
    S.ell(hx - 8.8, 2.6, hz + 6.2, 1.5, 1.8, 1.5, ribbonP);
    const a1 = 33 + 3 * fl, a2 = 35 - 3 * fl;
    armIK(1, [8 + 2 * fl, 12, a1], dressB, dressB, { hint: [0, 0.2, -1], hand: SKIN });
    armIK(-1, [-9, -10.5, a2], dressB, dressB, { hint: [0, -0.2, -1], hand: SKIN });
    S.xf(null);
    const sp = [[ -5, 9, 29], [ 7, -6, 22], [ 2, 8, 17]];
    sp.forEach((p, i) => { const q = S.proj(p[0], p[1], p[2]); if ((t + i * 5) % 16 < 4) S.spark(q[0], q[1], (t + i * 5) % 16 < 2 ? 2 : 1, WHITE, pack([190, 235, 255])); });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return figureskater_iso;
},
function(){
const skier_iso = (() => {
  // アルペンスキーヤー　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  K = 1;
  const red = cl("#e8343c", 0.5), pantsB = cl("#2a2e4a", 0.5), shoeK = cl("#2a2a34", 0.4), white = ramp("#f4f6ff", 0.45), goggle = flat("#3a8ae8"), goggleHi = flat("#9ad4ff"), poleC = ramp("#c4cad8", 0.5), glove = cl("#2a2a34", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const bnc = Math.sin(ph * 2);
    const D = 5 - 1.4 * bnc;
    const lean = 0.36;
    // スキー板
    for (const sg of [-1, 1]) {
      S.box(2, sg * 4, 0.9, 15, 1.4, 0.9, white);
      S.ell(17.4, sg * 4, 1.6, 3.4, 1.4, 1, white);
      S.box(1, sg * 4, 2.2, 3.4, 1.2, 0.5, shoeK);
    }
    const bootsT = (sg) => [0.4, sg * 4, 3.4];
    leg(1, 0, 0, pantsB, shoeK, { noshoe: true, z: 0 });
    // 曲げたひざで構える脚
    const an1 = legIK(1, bootsT(1), pantsB, shoeK, { x: 3, z: -D, hint: [1, 0, 0.1] });
    const an2 = legIK(-1, bootsT(-1), pantsB, shoeK, { x: 3, z: -D, hint: [1, 0, 0.1] });
    const piv = [0, 0, 18.8], T = [3, 0, -D];
    S.xf(Ry(lean), piv, T);
    torso(red, pantsB, {});
    S.ell(0.8, 0, 27, 4.9, 6.3, 8.2, red, (lx, ly, lz) => (lz > 27 && lz < 29.5 ? white : red));
    const hx = 1.5, hz = 44.5;
    head(hx, hz, { noeyes: true });
    // ヘルメットとゴーグル
    S.ell(hx - 0.8, 0, hz + 1.6, 8.3, 8.0, 7.8, red, (lx, ly, lz, nx) => (nx > 0.55 && lz < hz + 3.2 && lz > hz - 4 ? null : red));
    S.ell(hx - 0.6, 0, hz + 6.6, 3, 1.4, 1.8, white);
    S.ell(hx + 6.2, 0, hz + 0.4, 2, 7.2, 2.9, goggle, (lx, ly, lz, nx, ny, nz) => (nz > 0.3 ? goggleHi : goggle));
    S.ell(hx + 7.2, 0, hz - 3.4, 0.7, 1.4, 0.6, flat("#8a3444"));
    // 腕とストック
    const wL = arm(1, 0.95, 0.35, 0.5, red, red, { hand: glove });
    const wR = arm(-1, 0.95, 0.35, 0.5, red, red, { hand: glove });
    S.xf(null);
    for (const [w, sg] of [[wL, 1], [wR, -1]]) {
      const g = ryp(lean, piv, T, w);
      const tip = [g[0] - 9 + 0.9 * bnc, g[1] + sg * 3.4, 0.4];
      S.chain([[g[0] + 1.5, g[1], g[2] + 3.4], tip], 0.6, 0.6, poleC, null, 0.8);
      S.ell(tip[0], tip[1], tip[2] + 0.4, 1.8, 1.8, 0.6, poleC);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return skier_iso;
},
function(){
const acrobat_iso = (() => {
  // サーカス軽業師　12fps・48コマ（アイソメトリック立体）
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
  const purple = cl("#8a46d0", 0.5), star = flat("#ffd63a"), gold = cl("#f0b82a", 0.45), hairO = ramp("#f07a3a", 0.5), ribbonG = ramp("#ffd63a", 0.45), tights = cl("#8a46d0", 0.5), pink = ramp("#ff7aa8", 0.45);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const stretch = 0.5 - 0.5 * Math.cos(ph);
    const blink = t === 38 || t === 39;
    S.xf(Rz(Math.PI / 4), [0, 0, 0], [0, 0, 0]);
    const lift = 1.7 * stretch;
    const bootP = (lx, ly, lz) => (lz < 9.2 ? gold : tights);
    legIK(1, [0.6, 0, 2.2], tights, gold, { z: lift, pat: bootP, pat2: bootP });
    legIK(-1, [0.6, 0, 2.2], tights, gold, { z: lift, pat: bootP, pat2: bootP });
    const stars = (lx, ly, lz) => {
      if (lx < 0.8) return purple;
      for (const [a, b] of [[0, 30], [-3.4, 24.6], [3.4, 24.6], [0, 21.6]]) if (Math.hypot(ly - a, lz - lift - b) < 1.25) return star;
      return purple;
    };
    torso(purple, purple, { z: lift, pat: stars });
    const hx = 0.8, hz = 44.5 + lift;
    head(hx, hz, { blink });
    hair(hx, hz, hairO);
    S.ell(hx - 4.2, 0, hz - 2, 3.8, 6.8, 7.6, hairO);
    for (const sg of [-1, 1]) {
      S.ell(hx - 3.5, sg * 8.2, hz + 4.4, 3, 2.6, 3, hairO);
      S.ell(hx - 3.5, sg * 8.2, hz + 7.2, 1.2, 1.2, 1.2, pink);
    }
    // 大きく広げた腕と金色のリボン
    for (const sg of [-1, 1]) {
      const sw = Math.sin(ph * 2 + (sg > 0 ? 0 : 0.8));
      const w = armIK(sg, [0, sg * 17.6, 40 + 1.4 * stretch + 0.8 * sw], purple, SKIN, { z: lift, hint: [0, 0, -1] });
      S.chain([w, [w[0] - 1.4, w[1] + sg * 1.6, w[2] - 3.8 - 0.6 * sw], [w[0] - 2.2, w[1] + sg * 3.4, w[2] - 8.5 - 1.2 * sw]], 1.1, 0.8, ribbonG, null, 0.8);
    }
    S.xf(null);
    const sp = [[0, 30], [-3.4, 24.6], [3.4, 24.6]];
    sp.forEach((p, i) => { if ((t + i * 6) % 18 < 3) { const q = S.proj(0.7 - p[0] * 0.7, 0.7 + p[0] * 0.7, p[1] + lift + 0.4); S.spark(q[0] + 0, q[1], (t + i * 6) % 18 === 1 ? 2 : 1, WHITE, pack([255, 230, 120])); } });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return acrobat_iso;
},
function(){
const miner_iso = (() => {
  // 炭鉱の鉱夫　12fps・48コマ（アイソメトリック立体）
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
  const overall = cl("#2e4a9a", 0.5), shirtR = cl("#d9453a", 0.5), helmY = ramp("#ffd02e", 0.5), shoeB = cl("#3a2a28", 0.4), hairB = ramp("#4a3226", 0.5);
  const woodM = cl("#9a6a3c", 0.5), steel = ramp("#bfc6d8", 0.5), lampA = flat("#fffbd0"), lampB = flat("#ffe35a"), glove = cl("#a08060", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const pul = 0.5 + 0.5 * Math.sin(ph * 4);
    const sway = 1.1 * Math.sin(ph * 2);
    const blink = t === 12 || t === 13;
    leg(1, 0, 0, overall, shoeB);
    leg(-1, 0, 0, overall, shoeB);
    torso(shirtR, overall, { pat: (lx, ly, lz) => (lx > 0 && lz < 33.4 && lz > 15 ? overall : shirtR), patB: () => overall });
    S.ell(4.5, 0, 31.5, 1.6, 4.4, 1.2, overall);
    for (const sg of [-1, 1]) S.ell(4.3, sg * 3.8, 31, 1.1, 1.1, 1.1, flat("#ffd02e"));
    const hx = 0.8, hz = 44.5;
    head(hx, hz, { blink });
    S.ell(hx + 5.8, 4.4, hz - 3.2, 1.4, 2, 1.2, flat("#6a5a58"));
    S.ell(hx - 1.4, 0, hz + 0.5, 8.1, 7.8, 7.1, hairB);
    // ヘルメットとヘッドランプ
    S.ell(hx - 0.8, 0, hz + 3.6, 8.4, 8.1, 6.4, helmY, (lx, ly, lz, nx) => (nx > 0.5 && lz < hz + 3.4 ? null : helmY));
    S.ell(hx + 6.2, 0, hz + 4.6, 3.2, 6.6, 0.9, helmY);
    S.ell(hx - 0.8, 0, hz + 9.6, 1.4, 6.4, 1.3, helmY);
    S.ell(hx + 8, 0, hz + 5.6, 1.9, 2.8, 2.6, steel);
    S.ell(hx + 9.6, 0, hz + 5.6, 0.7, 2, 1.9, pul > 0.5 ? lampA : lampB);
    // つるはしを肩に担ぐ（手前の手が柄を握る）
    const hand = [6.6, 9.4, 27 + 0.6 * sway];
    armIK(1, hand, shirtR, shirtR, { hint: [-0.3, 1, -0.5], hand: glove });
    const sh = [3.5, 9.4, 26];
    const top = [-7 + sway, 8.6, 47], bot = [11.5, 10.2, 21.5];
    S.chain([bot, top], 1.5, 1.4, woodM, null, 0.9);
    const ax = [0.84, 0, 0.55], nn = [-0.55, 0, 0.84];
    const A = [top[0] + ax[0] * 8 + nn[0] * -2.4, top[1], top[2] + ax[2] * 8 + nn[2] * -2.4];
    const M = [top[0] + nn[0] * 0.8, top[1], top[2] + nn[2] * 0.8];
    const B = [top[0] - ax[0] * 8 + nn[0] * -2.4, top[1], top[2] - ax[2] * 8 + nn[2] * -2.4];
    S.chain([A, M, B], 0.5, 0.5, steel, null, 0.7);
    S.chain([M, [top[0] + 1, top[1], top[2] + 1]], 1.7, 1.7, steel, null, 0.8);
    S.chain([A, M], 0.5, 1.7, steel, null, 0.7);
    S.chain([M, B], 1.7, 0.5, steel, null, 0.7);
    arm(-1, 0.1, 0.12, 0.4, shirtR, shirtR, { hand: glove });
    { const q = S.proj(hx + 10.5, 0, hz + 5.6); S.spark(q[0], q[1], pul > 0.7 ? 3 : 2, lampA[2], lampB[2]); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return miner_iso;
},
function(){
const guitarist_iso = (() => {
  // ロックギタリスト　12fps・48コマ（アイソメトリック立体）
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
  const jacket = cl("#2c2a38", 0.45), tee = ramp("#f4f4fa", 0.45), jeans = cl("#3a4a7a", 0.5), shoeB = cl("#26222c", 0.4), hairK = cl("#2c2434", 0.5);
  const gRed = ramp("#e22a42", 0.5), gold = ramp("#e8c05a", 0.5), neckW = cl("#8a5a34", 0.5), steel = ramp("#d2d8e6", 0.5), blackG = cl("#2a2830", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const strum = Math.sin(ph * 6);
    const dip = 0.9 * Math.abs(Math.sin(ph * 3));
    const blink = t === 20 || t === 21;
    leg(1, 0.2, 0.35, jeans, shoeB, { z: -dip * 0.5, x: 0 });
    leg(-1, -0.15, 0.2, jeans, shoeB, { z: -dip * 0.5 });
    torso(jacket, jeans, { z: -dip, pat: (lx, ly, lz) => (lx > 2.4 && Math.abs(ly) < 1.8 && lz > 22 ? tee : jacket) });
    const hx = 1, hz = 44.5 - dip;
    head(hx, hz, { blink, mw: 2, mh: 1 });
    S.ell(hx - 1.4, 0, hz + 1.2, 8.2, 7.9, 7.7, hairK);
    S.ell(hx + 4.8, 0, hz + 6, 3.2, 6.6, 2.3, hairK);
    // 逆立った髪
    const spikes = [[-3, -4], [0, -5.5], [3, -4], [-4.5, 0], [-3, 4], [0, 5.5], [3, 4], [0, 0]];
    spikes.forEach((p, i) => {
      const bz = hz + 6.5, tl = 5 + (i % 3);
      S.chain([[hx + p[0] * 0.8, p[1], bz], [hx + p[0] * 1.6 - 0.5, p[1] * 1.45, bz + tl]], 2.6, 0.5, hairK, null, 0.8);
    });
    // 赤いエレキギター（体の前に斜め）
    const gb = [6.8, -2.6, 20.5 - dip];
    S.ell(gb[0], gb[1], gb[2], 2.6, 6.4, 6.2, gRed, (lx, ly, lz, nx) => (nx > 0.6 ? gRed : gRed));
    S.ell(gb[0] + 1.2, gb[1] + 3.8, gb[2] + 4.6, 2.2, 3.4, 3.2, gRed);
    S.ell(gb[0] + 2.2, gb[1], gb[2] - 0.5, 0.8, 1.6, 2.2, blackG);
    S.ell(gb[0] + 2.4, gb[1] + 2.8, gb[2] + 3.2, 0.7, 1.8, 0.7, blackG);
    const ne0 = [gb[0] + 0.5, gb[1] + 5.6, gb[2] + 5.8], ne1 = [gb[0] - 2.4, gb[1] + 17.5, gb[2] + 11.8];
    S.chain([ne0, ne1], 1.5, 1.5, neckW, null, 0.9);
    S.chain([ne1, [ne1[0] - 1, ne1[1] + 3.8, ne1[2] + 2.2]], 2.1, 2.1, blackG, null, 0.9);
    S.chain([[-0.5, -4, 34.5 - dip], [gb[0] - 1, gb[1] + 1, gb[2] + 5]], 0.8, 0.8, blackG, null, 0.9);
    // 左手はネックを握り、右手は弦をかき鳴らす
    armIK(1, [ne0[0] + (ne1[0] - ne0[0]) * 0.36, ne0[1] + (ne1[1] - ne0[1]) * 0.36 - 1, ne0[2] + (ne1[2] - ne0[2]) * 0.36 + 0.5], jacket, jacket, { hint: [-0.3, 1, -0.5], z: -dip, hand: SKIN });
    armIK(-1, [gb[0] + 2.6, gb[1] - 0.6, gb[2] + 0.5 + 3.4 * strum], jacket, jacket, { hint: [-0.4, -1, -0.5], z: -dip, hand: SKIN });
    if (strum > 0.9 || strum < -0.9) { const q = S.proj(gb[0] + 3.5, gb[1], gb[2] + 5); S.spark(q[0] + 1, q[1] - 1, 1, WHITE, pack([255, 214, 120])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return guitarist_iso;
},
function(){
const weddingbride_iso = (() => {
  // 純白の花嫁　12fps・48コマ（アイソメトリック立体）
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
  const gown = ramp("#fdfbff", 0.4), gownL = ramp("#e8e2ff", 0.4), veilC = ramp("#f0f2ff", 0.4), hairB = ramp("#8a5a3c", 0.5), shoeW = ramp("#ffffff", 0.4);
  const pinkR = ramp("#ff7aa8", 0.45), pinkL = ramp("#ffc0d8", 0.4), leaf = ramp("#58b868", 0.5), gold = flat("#ffd86a");

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const sw = Math.sin(ph * 2);
    const blink = t === 16 || t === 17;
    S.xf(Rz(Math.PI / 4), [0, 0, 0], [0, 0, 0]);
    // ふわりと広がるドレス
    S.cyl(0, 0, 0.8, 21, 11.6, 5.4, gown, (lx, ly, lz) => (Math.floor((Math.atan2(ly, lx) + 6.3) * 4.5) % 2 ? gownL : gown));
    S.cyl(0, 0, 0.8, 2.6, 11.9, 11.6, gownL);
    S.ell(0, 0, 21, 5.4, 6.2, 2.6, gown);
    torso(gown, gown, { z: 0 });
    S.ell(0, 0, 27.4, 4.9, 6.2, 8.4, gown);
    // ベール（背中へ長く、そよ風でなびく）
    S.ell(-6.6 - 0.8 * sw, 0, 40, 2.4, 8.8, 12, veilC);
    S.ell(-8.2 - 1.6 * sw, 0, 22, 2.2, 9, 15, veilC);
    const hx = 0.8, hz = 44.5;
    S.ell(hx - 3.5, 0, hz - 1, 4.6, 7.4, 8, hairB);
    head(hx, hz, { blink });
    hair(hx, hz, hairB);
    S.ell(hx - 0.6, 0, hz + 5.2, 7.2, 7.6, 3.2, veilC);
    S.ell(hx + 1.5, 0, hz + 8.6, 1.8, 1.8, 1.4, gold);
    // 胸元の桃色のブーケ
    const bz = 26 + 0.5 * Math.sin(ph);
    S.ell(7.4, 0, bz, 3.4, 4.4, 3.8, leaf);
    for (const p of [[0, 0, 2.2], [-2.2, 1.6, 1.4], [2.2, 1.6, 1.4], [-2.4, -1.4, -0.4], [2.4, -1.2, -0.4], [0, 2.4, -1], [0, 0, -1.2]]) {
      S.ell(8.5 + p[2] * 0.3, p[0], bz + p[1] + 1, 2.1, 2.1, 2.1, p[2] > 1.3 ? pinkL : pinkR);
    }
    armIK(1, [7.4, 5.2, bz - 1.2], gown, gown, { hint: [-0.3, 1, -0.5], hand: SKIN });
    armIK(-1, [7.4, -5.2, bz - 1.2], gown, gown, { hint: [-0.3, -1, -0.5], hand: SKIN });
    S.xf(null);
    if (t % 24 === 5) { const q = S.proj(hx - 0.8, hx * 0 + 0.8, hz + 10.4); S.spark(q[0], q[1], 1, WHITE, pack([255, 240, 160])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return weddingbride_iso;
},
function(){
const viking_iso = (() => {
  // 北欧のヴァイキング　12fps・48コマ（アイソメトリック立体）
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
  const tunic = cl("#4a5a8a", 0.5), fur = ramp("#7a5a42", 0.5), furHi = ramp("#b89a7a", 0.5), pants = cl("#5a4636", 0.5), shoeB = cl("#3a2a22", 0.4);
  const iron = ramp("#a6aec2", 0.5), horn = ramp("#f0e4c4", 0.45), beardR = ramp("#e0602a", 0.5), steel = ramp("#d6dcec", 0.5), woodM = cl("#9a6a3c", 0.5), rim = ramp("#bda24a", 0.5), blueS = cl("#3a5aa8", 0.5), redS = cl("#c23a34", 0.5), belt = cl("#3a2a22", 0.4);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const seg = t < 8 ? 0 : t < 18 ? (t - 8) / 10 : t < 32 ? 1 : t < 42 ? 1 - (t - 32) / 10 : 0;
    const u = seg * seg * (3 - 2 * seg);
    const br = 0.6 * Math.sin(ph) + 0.9 * u;
    const cs = Math.sin(ph * 2);
    const blink = t === 4 || t === 5;
    leg(1, 0, 0, pants, shoeB);
    leg(-1, 0, 0, pants, shoeB);
    torso(tunic, pants, { z: 0 });
    S.cyl(0, 0, 17.2, 20.2, 5.8, 5.8, belt);
    S.ell(5.2, 0, 18.6, 0.7, 1.4, 1.3, rim);
    // 毛皮マント
    S.ell(-4.6 - 0.6 * cs, 0, 28, 3.2, 8.4, 11.5, fur, (lx, ly, lz) => (Math.floor(lz * 1.4 + ly) % 3 === 0 ? furHi : fur));
    S.ell(0, 0, 34 + br * 0.3, 5.4, 8.6, 3, fur, (lx, ly, lz) => (Math.floor(lx * 1.6 + ly) % 3 === 0 ? furHi : fur));
    const hx = 0.9 + 0.5 * u, hz = 44.5 + br * 0.5;
    head(hx, hz, { blink });
    // 編んだ赤ひげ
    S.ell(hx + 3.4, 0, hz - 5.6, 5, 6.8, 4.6, beardR);
    S.ell(hx + 4.5, 0, hz - 3.4, 3.6, 5.4, 1.3, beardR);
    S.chain([[hx + 5, 0, hz - 8], [hx + 5.6, 0, hz - 13.5]], 2.1, 1.5, beardR, null, 0.9);
    S.ell(hx + 7.1, 0, hz - 3.6, 0.7, 1.3, 0.5, flat("#8a3444"));
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.3, beardR);
    // 二本角の鉄兜
    S.ell(hx - 0.8, 0, hz + 3.6, 8.5, 8.2, 6.6, iron, (lx, ly, lz, nx) => (nx > 0.5 && lz < hz + 3.6 ? null : iron));
    S.cyl(hx - 0.8, 0, hz + 3.2, hz + 4.8, 8.7, 8.5, rim);
    S.ell(hx + 7.2, 0, hz + 1.8, 0.9, 1, 4, iron);
    for (const sg of [-1, 1]) {
      S.chain([[hx - 0.8, sg * 7.6, hz + 5], [hx - 0.8, sg * 11.5, hz + 8], [hx - 0.4, sg * 12, hz + 11.6]], 2.2, 0.6, horn, null, 0.8);
    }
    // 丸盾（手前の腕）
    const sc = [2.5, 10.6, 24.5 + 0.4 * u];
    armIK(1, [sc[0] - 0.4, sc[1] - 1.2, sc[2] - 1], tunic, tunic, { hint: [-0.3, 1, -0.5] });
    S.ell(sc[0], sc[1] + 0.8, sc[2], 7.4, 1.7, 7.4, woodM, (lx, ly, lz) => {
      const d = Math.hypot(lx - sc[0], lz - sc[2]);
      return d < 2.4 ? rim : d > 6 ? rim : d > 3.4 && d < 4.6 ? (Math.floor((Math.atan2(lz - sc[2], lx - sc[0]) + 7) * 2.4) % 2 ? redS : blueS) : woodM;
    });
    // 手斧（奥の腕）を持ち上げる
    const aw = armIK(-1, [9.5, -6.4, 24 + 7 * u], tunic, tunic, { hint: [-0.4, -1, -0.4] });
    S.chain([[aw[0], aw[1], aw[2] - 3], [aw[0] + 0.5, aw[1], aw[2] + 10]], 1.1, 1, woodM, null, 0.8);
    S.box(aw[0] + 1.6, aw[1], aw[2] + 9.2, 2.6, 0.9, 3.4, steel, (lx, ly, lz, nx) => (nx > 0.5 ? steel : steel));
    S.box(aw[0] + 0.4, aw[1], aw[2] + 10.2, 1.3, 1.3, 1.3, iron);
    if (u > 0.9 && t % 8 === 4) { const q = S.proj(aw[0] + 4.5, aw[1], aw[2] + 11); S.spark(q[0], q[1], 1, WHITE, pack([220, 235, 255])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return viking_iso;
},
function(){
const gladiator_iso = (() => {
  // 闘技場の剣闘士　12fps・48コマ（アイソメトリック立体）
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
  const TAN = ramp("#dc9a66", 0.5), TANF = ramp("#f0b88a", 0.3), bronze = ramp("#d49a3a", 0.5), bronzeHi = ramp("#f4cf70", 0.4), crest = ramp("#d82e34", 0.5);
  const leather = cl("#8a5a34", 0.5), shoeB = cl("#6a4226", 0.4), steel = ramp("#dfe4f2", 0.5), cloth = cl("#c23a34", 0.5), hairB = ramp("#3a2a28", 0.5);

  function build(t, S) {
    const ph = t * Math.PI * 2 / N;
    const br = Math.sin(ph);
    const D = 2 + 0.4 * br;
    const blink = t === 10 || t === 11;
    const legP = (lx, ly, lz) => (lz < 8 ? leather : TAN);
    legIK(1, [3.4, 0, 2.2], TAN, shoeB, { x: 2, z: -D, hint: [1, 0, 0.1], pat: legP, pat2: legP });
    legIK(-1, [-2.4, 0, 2.2], TAN, shoeB, { x: 2, z: -D, hint: [1, 0, 0.1], pat: legP, pat2: legP });
    const piv = [0, 0, 18.8], T = [2, 0, -D];
    S.xf(Ry(0.06), piv, T);
    S.ell(0, 0, 18.8, 5.0, 5.8, 3.8, TAN);
    S.cyl(0, 0, 14.2, 20, 7.6, 5.8, leather, (lx, ly, lz) => (Math.floor(lz * 0.6 + Math.atan2(ly, lx) * 4) % 2 ? leather : cloth));
    S.cyl(0, 0, 18.2, 20.6, 6, 6, bronze);
    const chest = (lx, ly, lz, nx) => (lx > 1 && Math.abs(ly) < 4.8 && ((lz > 28 && Math.abs(ly) < 0.5) || (Math.abs(lz - 25.4) < 0.5) || (Math.abs(lz - 21.8) < 0.5 && Math.abs(ly) < 3.4)) ? TANF : TAN);
    S.ell(0, 0, 27 + 0.3 * br, 4.9, 6.2, 8.4, TAN, chest);
    S.ell(0, 0, 32.4 + 0.3 * br, 4.5, 7.0, 3.4, TAN);
    S.ell(0.4, 0, 36.2, 2.4, 2.4, 2.4, TAN);
    const hx = 1.4, hz = 44.5;
    head(hx, hz, { skin: TAN, skinF: TANF, blink });
    S.ell(hx - 1.4, 0, hz + 0.5, 8.2, 7.9, 7.3, hairB);
    // 青銅の兜と赤い鶏冠
    S.ell(hx - 0.8, 0, hz + 3.6, 8.4, 8.1, 6.2, bronze, (lx, ly, lz, nx) => (nx > 0.35 && lz < hz + 4.2 ? null : bronze));
        S.ell(hx - 1, 0, hz + 10.4, 6.2, 1.5, 3.2, crest);
    S.ell(hx - 6.4, 0, hz + 7.6, 2, 1.4, 4, crest);
    // 片肩の装甲
    S.ell(0, 7.4, 33.4, 4.7, 3.8, 3.2, bronze);
    S.ell(0, 8.2, 31.4, 3.9, 3.2, 2.8, bronzeHi);
    // 左の丸盾（斜め手前）
    const sc = [5.4, 12.6, 25 + 0.4 * br];
    armIK(1, [sc[0] - 1.4, sc[1] - 2.2, sc[2] - 0.6], TAN, TAN, { hint: [-0.3, 1, -0.5], hand: TAN });
    S.xf(Rz(0.7), [sc[0], sc[1], sc[2]], [0, 0, 0]);
    S.ell(sc[0], sc[1], sc[2], 1.8, 7.8, 7.8, bronze, (lx, ly, lz) => {
      const d = Math.hypot(ly - sc[1], lz - sc[2]);
      return d < 2.6 ? bronzeHi : d > 6.4 ? bronzeHi : d > 4 && d < 4.8 ? leather : bronze;
    });
    S.xf(null);
    S.xf(Ry(0.06), piv, T);
    // 右の短剣（奥の手）
    const sw = armIK(-1, [10.5, -6.2, 25 + 0.6 * br], TAN, TAN, { hint: [-0.4, -1, -0.4], hand: TAN });
    S.chain([[sw[0], sw[1], sw[2]], [sw[0] + 11.5, sw[1] - 0.5, sw[2] + 3.4]], 2.2, 0.7, steel, null, 0.8);
    S.ell(sw[0] + 1, sw[1], sw[2], 0.8, 2.6, 1, bronze);
    S.xf(null);
    if (t % 16 === 6) { const q = ryp(0.06, piv, T, [sw[0] + 10.5, sw[1] - 0.5, sw[2] + 3.4]); const pq = S.proj(q[0], q[1], q[2]); S.spark(pq[0], pq[1], 2, WHITE, pack([255, 250, 200])); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gladiator_iso;
}
]);
