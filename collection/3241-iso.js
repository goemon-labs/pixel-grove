window.pixelBatch("3241-iso",[
function(){
const veterinarian_iso = (() => {
  // 動物病院の獣医　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const scrub = ramp("#3e88c8", 0.55), scrubD = ramp("#2a68a0", 0.55), shoe = ramp("#e6edf8", 0.45), hairM = ramp("#7e5232", 0.55), hairHi = ramp("#a0703e", 0.5);
const cat = ramp("#ffffff", 0.4), steth = ramp("#3a3a46", 0.5), silver = ramp("#dce4f2", 0.5), pinkE = flat("#ffb0b8"), catEye = flat("#2a1a26");

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.35 * Math.sin(ph * 2);
  legs(S, scrubD, shoe);
  torso(S, scrub, bob);
  // 聴診器
  for (const sd of [-1, 1]) S.chain([[0.8, sd * 4.2, 41 + bob], [4.4, sd * 3.8, 37.6 + bob], [5.6, sd * 1.8, 34.2 + bob], [5.8, 0, 31.6 + bob]], 0.8, 0.8, steth, undefined, 1);
  S.ell(6, 0, 30.8 + bob, 1.3, 1.9, 1.9, silver);
  // 胸に抱いた白猫
  const wag = Math.sin(ph * 2) * 3;
  S.ell(8.8, -0.6, 27.6, 4, 6.6, 3.8, cat);
  S.ell(9.4, 6.6, 30.4, 3.3, 3.2, 3.2, cat);
  for (const sg of [-1, 1]) {
    S.ell(9.8, 6.6 + sg * 2, 33.2, 0.9, 1.1, 1.5, cat);
    S.ell(12.4, 6.6 + sg * 1.3, 30.6, 0.5, 0.5, 0.6, catEye);
  }
  S.ell(12.6, 6.6, 29.6, 0.5, 0.6, 0.4, pinkE);
  S.chain([[8.8, -5.6, 28], [9.6, -8.4 - 0.4 * wag, 29.4], [9.2, -10 - wag * 1.1, 33.2]], 1.2, 0.9, cat, undefined, 1);
  S.ell(11.6, 2.4, 24.6, 1.4, 1.4, 1.8, cat);
  S.ell(11.6, -2.6, 24.6, 1.4, 1.4, 1.8, cat);
  // 腕：右腕は猫の下から支え、左腕は猫を撫でる
  const st = Math.sin(ph * 2);
  arm2(S, -1, [8.4, -3.4, 24.6], [-0.3, -1, -0.6], scrub);
  arm2(S, 1, [8.6 + 1.6 * st, 3.2 + 1.4 * st, 32.6], [-0.4, 1, -0.5], scrub);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return veterinarian_iso;
},
function(){
const hairstylist_iso = (() => {
  // 美容師　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const shirt = ramp("#f2f4fa", 0.45), apron = ramp("#2a2438", 0.5), pants = ramp("#403852", 0.5), shoe = ramp("#24242c", 0.5), hairM = ramp("#94602f", 0.55), hairHi = ramp("#c08848", 0.5);
const silver = ramp("#dfe6f4", 0.5), leather = ramp("#7a4a26", 0.5), comb = ramp("#d06a78", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.35 * Math.sin(ph * 2);
  legs(S, pants, shoe);
  torso(S, shirt, bob);
  // 黒いエプロンと腰の革ケース
  S.ell(3.4, 0, 28 + bob, 2.4, 6.4, 10.6, apron);
  S.ell(3.6, 0, 40.8 + bob, 1.6, 3.2, 1.8, apron);
  S.box(0.4, 7.7, 20.4, 1.7, 1.2, 3.4, leather);
  S.ell(1.8, 7.9, 24.2, 0.7, 0.5, 2.2, silver);
  // 右手のはさみ：二度チョキチョキ
  const c = p < 0.6 ? Math.max(0, Math.sin(p / 0.6 * Math.PI * 4)) : 0;
  const open = 0.06 + 0.34 * c;
  const H = [10.2, -5.2 + 0.4 * c, 35.2 + bob];
  arm2(S, -1, H, [-0.4, -1, -0.4], shirt);
  for (const sg of [-1, 1]) {
    const dir = [Math.cos(open), sg * Math.sin(open), 0.18];
    const E = [H[0] + dir[0] * 8.4, H[1] + dir[1] * 8.4, H[2] + dir[2] * 8.4];
    rod(S, H, E, 0.95, 0.35, silver);
    S.ell(H[0] - 1.2, H[1] - sg * 1.5, H[2] - 0.6, 1.3, 1.0, 1.4, silver);
  }
  // 左手のくし
  const L = [8.4, 7.2, 33.6 + bob];
  arm2(S, 1, L, [-0.4, 1, -0.5], shirt);
  S.box(10.2, 8.0, 34.4 + bob, 0.7, 4.6, 1.2, comb);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // おしゃれな毛先（後ろ髪が揺れる）
  S.ell(-6.4 + 0.5 * Math.sin(ph * 2), 0, 44.6 + bob, 3.4, 6.2, 5.6, hairM);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hairstylist_iso;
},
function(){
const flightattendant_iso = (() => {
  // 客室乗務員　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const navy = ramp("#2c4482", 0.6), navyD = ramp("#1c2e5a", 0.55), shoe = ramp("#1c1420", 0.5), hairM = ramp("#3e302a", 0.55), hairHi = ramp("#6a566e", 0.5);
const red = ramp("#c41c30", 0.55), glove = ramp("#ffffff", 0.4), stock = ramp("#f0c8a8", 0.5), gold = ramp("#f4d27a", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  // 脚（ストッキング）とヒール、スカート
  legs(S, stock, shoe);
  S.cyl(0, 0, 14.4, 26, 8.2, 5.7, navy);
  torso(S, navy, bob);
  S.ell(5.4, 0, 33 + bob, 0.6, 1.1, 4, glove); // シャツの胸元
  // 赤い首スカーフ
  S.ell(1, 0, 40.6 + bob, 4.6, 5.6, 1.7, red);
  S.ell(5.2, 0, 38.8 + bob, 1.6, 1.9, 2.2, red);
  // 案内の腕：胸から前へ優雅に差し出す
  const u = p < 0.7 ? Math.sin(p / 0.7 * Math.PI) : 0;
  const H = [6.5 + 8.6 * u, -6.2 - 4 * u, 33.4 + 2.6 * u + bob];
  arm2(S, -1, H, [-0.5, -1, -0.3], navy, { hand: glove });
  arm2(S, 1, [4.6, 7.4, 27.6], [-0.5, 1, -0.2], navy, { hand: glove });
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  S.ell(-8, 0, 52 + bob, 3.6, 3.6, 3.4, hairM); // まとめ髪のお団子
  // 丸い制帽
  S.cyl(-0.6, 0, 53.4 + bob, 58.2 + bob, 5.8, 5.4, navy, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? ramp("#4062a8", 0.55) : (lz < 55.4 + bob ? red : navy)));
  S.ell(5.2, 0, 53.8 + bob, 1.8, 3.8, 0.9, gold);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return flightattendant_iso;
},
function(){
const photographer_iso = (() => {
  // カメラマン　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const vest = ramp("#a8945c", 0.55), shirt = ramp("#3a3a46", 0.55), pants = ramp("#4a3820", 0.5), shoe = ramp("#26262e", 0.5), hairM = ramp("#4a3224", 0.55), hairHi = ramp("#6e4a34", 0.5);
const cap = ramp("#2e2e38", 0.55), cam = ramp("#3a3a46", 0.5), camHi = ramp("#6a6a7c", 0.5), lens = ramp("#1c1c24", 0.4), glass = ramp("#6a8ad0", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, pants, shoe);
  torso(S, shirt, bob);
  S.ell(3.4, 0, 31 + bob, 2.4, 6.6, 9.6, vest); // ポケットの多いベスト
  S.box(5.4, 3.6, 27.5 + bob, 0.9, 2.1, 1.7, vest);
  S.box(5.4, -3.6, 27.5 + bob, 0.9, 2.1, 1.7, vest);
  // 一眼レフを顔の前へ構える（シャッターの瞬間に押し込む）
  const sh = t >= 19 && t <= 23 ? 0.8 : 0;
  const cx = 10.6 - sh;
  S.box(cx, 0, 46.8 + bob, 2.8, 5.2, 3.2, cam, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? camHi : cam));
  S.box(cx + 0.4, 0, 51 + bob, 1.6, 2, 1, camHi);
  S.xf(Ry(Math.PI / 2), [cx + 2.8, 0, 46.8 + bob]);
  S.cyl(cx + 2.8, 0, 46.8 + bob, 52.4 + bob, 3.1, 2.9, lens);
  S.cyl(cx + 2.8, 0, 52.2 + bob, 53 + bob, 2.4, 2.4, glass);
  S.xf(null);
  arm2(S, -1, [cx - 0.5, -5.4, 45.6 + bob], [-0.4, -1, -0.5], shirt);
  arm2(S, 1, [cx - 0.5, 5.4, 45.6 + bob], [-0.4, 1, -0.5], shirt);
  head(S, { z: 47.5 + bob, blink: false, noeyes: true });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // 後ろ前にかぶった帽子
  S.ell(-0.4, 0, 52.4 + bob, 7.9, 7.7, 4.6, cap);
  S.ell(-7.6, 0, 52 + bob, 3.8, 5.2, 1.0, cap);
  // フラッシュのひらめき
  if (t >= 19 && t <= 22) { const q = S.proj(cx + 10, 0, 48 + bob); S.spark(q[0], q[1], t === 20 || t === 21 ? 3 : 2, WHITE, WHITE); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return photographer_iso;
},
function(){
const reporter_iso = (() => {
  // 現場レポーター　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const jacket = ramp("#e0c9a0", 0.55), pants = ramp("#1e3468", 0.55), shoe = ramp("#2a1c24", 0.5), hairM = ramp("#46303c", 0.55), hairHi = ramp("#684858", 0.5);
const blue = ramp("#4264b0", 0.5), blueHi = ramp("#8aa4e0", 0.5), dark = ramp("#2a2a34", 0.5), pad = ramp("#fff6d8", 0.45), shirt = ramp("#ffffff", 0.45);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, pants, shoe);
  torso(S, jacket, bob);
  S.ell(5.4, 0, 36.2 + bob, 0.8, 2.4, 4.6, shirt);
  // マイクを前へ差し出す
  const rec = 0.5 + 0.5 * Math.sin(ph * 2);
  const H = [11.2 + 1.2 * rec, -4.8, 38.6 + bob];
  arm2(S, -1, H, [-0.4, -1, -0.4], jacket);
  rod(S, [H[0], H[1], H[2] - 2.4], [H[0] + 0.6, H[1] + 1.2, H[2] + 5.6], 1.5, 1.3, dark);
  S.ell(H[0] + 0.8, H[1] + 1.4, H[2] + 7.4, 2.8, 2.8, 2.9, blue, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? blueHi : blue));
  // 左手のメモ帳
  arm2(S, 1, [7.8, 6.8, 31.4 + bob], [-0.4, 1, -0.5], jacket);
  S.box(9.3, 6.8, 33.4 + bob, 0.7, 3.6, 4.4, pad);
  head(S, { z: 47.5 + bob, blink: blinkOn(t), mouth: (t % 8 < 4) ? 1 : 0.2 });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // 揺れるポニーテール
  S.chain([[-6, 0, 50 + bob], [-9.4, 0.6 * Math.sin(ph * 2), 46 + bob], [-10.6, 3.6 * Math.sin(ph * 2 - 0.8), 40.4 + bob], [-9.4, 5.6 * Math.sin(ph * 2 - 1.6), 34.6 + bob]], 3.1, 1.6, hairM, undefined, 1.8);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return reporter_iso;
},
function(){
const architect_iso = (() => {
  // 建築家　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const shirt = ramp("#f2f4fa", 0.45), pants = ramp("#3c3c4a", 0.55), shoe = ramp("#241c18", 0.5), hairM = ramp("#3e302a", 0.55), hairHi = ramp("#684c40", 0.5);
const susp = ramp("#c41c30", 0.55), frameC = flat("#1c1824"), roll = ramp("#3e6ac8", 0.5), rollHi = ramp("#7ea4f0", 0.5), paper = ramp("#fffaf0", 0.45), ruler = ramp("#e8c860", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, pants, shoe);
  torso(S, shirt, bob);
  // 赤いサスペンダー
  for (const sd of [-1, 1]) {
    S.ell(5, sd * 2.8, 32 + bob, 0.8, 1.2, 9.4, susp);
    S.ell(4.4, sd * 3.2, 21.4 + bob, 1.2, 1.5, 1.2, susp);
  }
  // 脇に抱えた青い設計図面と定規
  S.xf(null);
  const a = [-3.4, 8.4, 25 + bob], b = [7.4, 6.6, 40 + bob];
  rod(S, a, b, 2.5, 2.5, roll, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? rollHi : roll));
  S.ell(b[0], b[1], b[2], 2.5, 2.5, 2.5, paper);
  S.ell(a[0], a[1], a[2], 2.5, 2.5, 2.5, paper);
  rod(S, [a[0] - 0.4, a[1] + 2.4, a[2] + 0.8], [b[0] - 0.2, b[1] + 2.4, b[2] - 0.6], 0.8, 0.8, ruler);
  // 左手で図面を軽くポンと叩く（二度）
  const tap = (p > 0.1 && p < 0.55) ? Math.max(0, Math.sin((p - 0.1) / 0.45 * Math.PI * 2)) : 0;
  arm2(S, 1, [6.6, 6.2 + 0.6, 41.6 + bob + 2.6 - 3.6 * tap], [-0.5, 1, 0.3], shirt);
  arm2(S, -1, [3.4, -8.6, 24.6], [-0.4, -1, -0.4], shirt);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // 黒縁眼鏡（レンズのふち）
  for (const sg of [-1, 1]) {
    for (let k = 0; k < 8; k++) {
      const a2 = k / 8 * Math.PI * 2;
      S.ell(7.0, sg * 2.9 + Math.cos(a2) * 2.2, 47.6 + bob + Math.sin(a2) * 2.1, 0.5, 0.55, 0.55, [frameC, frameC, frameC, frameC, frameC]);
    }
  }
  S.ell(7.1, 0, 47.9 + bob, 0.5, 0.9, 0.4, [frameC, frameC, frameC, frameC, frameC]);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return architect_iso;
},
function(){
const lawyer_iso = (() => {
  // 弁護士　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const suit = ramp("#2c4482", 0.6), suitD = ramp("#1c2e5a", 0.55), shoe = ramp("#241c18", 0.5), hairM = ramp("#3e302a", 0.55), hairHi = ramp("#684c40", 0.5);
const shirt = ramp("#ffffff", 0.45), tie = ramp("#c41c30", 0.55), gold = ramp("#f4d27a", 0.5), leather = ramp("#8a5a30", 0.5), leatherD = ramp("#4a2c14", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, suitD, shoe);
  torso(S, suit, bob);
  // シャツのえりとネクタイ
  S.ell(5.2, 0, 36.6 + bob, 0.9, 2.6, 4.4, shirt);
  S.ell(5.9, 0, 38.4 + bob, 1.0, 1.4, 1.3, tie);
  S.ell(6.0, 0, 34 + bob, 0.9, 1.3, 4.2, tie);
  S.ell(5.1, 4.2, 35 + bob, 0.7, 0.9, 0.9, gold); // 金バッジ
  // 左腕は体の横、右手に分厚い革の書類鞄
  const sw = 1.3 * Math.sin(ph * 2 - 0.5);
  const H = [1.6 + sw * 0.6, -9, 21.4];
  arm2(S, -1, H, [-0.4, -1, -0.3], suit);
  arm2(S, 1, [0.6, 9, 22], [-0.4, 1, -0.3], suit);
  const cz = 10.2;
  S.box(H[0], -9.6, cz, 6.8, 2.5, 5.6, leather, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? leather : leather));
  S.box(H[0], -9.6, cz + 5.3, 6.9, 2.6, 0.5, leatherD);
  S.box(H[0], -9.6, cz + 7, 2.2, 0.9, 1.0, leatherD);
  S.ell(H[0], -9.6, cz + 7.6, 0.7, 0.7, 0.7, gold);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return lawyer_iso;
},
function(){
const judge_iso = (() => {
  // 裁判官　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const robe = ramp("#2e2840", 0.6), robeD = ramp("#1c1828", 0.55), shoe = ramp("#14101c", 0.5), hairM = ramp("#e4e8f4", 0.45), hairHi = ramp("#ffffff", 0.4);
const collar = ramp("#ffffff", 0.45), wood = ramp("#92602c", 0.5), woodD = ramp("#4a2814", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  S.ell(1.5, 2.9, 1.6, 4.6, 2.8, 1.9, shoe);
  S.ell(1.5, -2.9, 1.6, 4.6, 2.8, 1.9, shoe);
  // ゆったりした黒い法服
  S.cyl(0, 0, 2, 41, 9.8, 5.6, robe, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? ramp("#4a4066", 0.55) : robe));
  S.ell(0, 0, 40 + bob, 5.8, 7.4, 3.4, robe);
  // 白い襟飾り
  for (const sd of [-1, 1]) S.ell(5.4, sd * 1.5, 37.4 + bob, 0.9, 1.5, 4.4, collar);
  S.ell(3.6, 0, 41 + bob, 2.6, 5.2, 1.0, collar);
  // 右手の木槌を軽く前へ振り下ろして止める
  const k = p < 0.12 ? p / 0.12 : p < 0.3 ? 1 : p < 0.5 ? 1 - (p - 0.3) / 0.2 * 0.0 : 1;
  const sw = p < 0.5 ? Math.sin(Math.min(1, p / 0.28) * Math.PI / 2) : Math.max(0, 1 - (p - 0.5) / 0.35);
  const ph1 = 0.35 + 1.05 * sw; // 柄の角度（真上=0）
  const H = [8.4, -8.2, 30 + bob];
  arm2(S, -1, H, [-0.5, -1, -0.2], robe, { r: 2.9, hand: SKIN });
  const tip = [H[0] + Math.sin(ph1) * 8.6, H[1] + 0.4, H[2] + Math.cos(ph1) * 8.6];
  rod(S, [H[0], H[1], H[2] - 1], tip, 0.9, 0.9, wood);
  const dx = Math.cos(ph1), dz = -Math.sin(ph1);
  rod(S, [tip[0] - 0.0, tip[1] - 3.6, tip[2]], [tip[0], tip[1] + 3.6, tip[2]], 2.0, 2.0, woodD);
  S.ell(tip[0], tip[1] - 3.6, tip[2], 2.2, 2.2, 2.2, wood);
  S.ell(tip[0], tip[1] + 3.6, tip[2], 2.2, 2.2, 2.2, wood);
  arm2(S, 1, [1, 9, 25], [-0.5, 1, -0.3], robe, { r: 2.9 });
  head(S, { z: 47.5 + bob, blink: blinkOn(t), mouth: 0 });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // 白髪のくるりとした側頭部
  for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) S.ell(0.6, sg * 7.8, 49.6 + bob - i * 2.6, 2.4, 1.9, 1.7, hairM);
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return judge_iso;
},
function(){
const dentist_iso = (() => {
  // 歯科医師　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const scrub = ramp("#4a9cc4", 0.55), scrubD = ramp("#2c7aa0", 0.55), shoe = ramp("#e6edf8", 0.45), hairM = ramp("#3a3444", 0.55), hairHi = ramp("#584e64", 0.5);
const band = ramp("#ffffff", 0.4), lampOff = ramp("#fff6c8", 0.5), lampOn = flat("#ffffe0"), silver = ramp("#dfe6f4", 0.5), mir = ramp("#bfe6ff", 0.5);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, scrubD, shoe);
  torso(S, scrub, bob);
  S.ell(5.2, 0, 36.8 + bob, 0.7, 2.2, 3.2, ramp("#2c7aa0", 0.5)); // Vネック
  // 右手の小さな歯科用ミラー（小さく傾けて戻る）
  const tl = p > 0.45 && p < 0.9 ? Math.sin((p - 0.45) / 0.45 * Math.PI) : 0;
  const H = [10, -5.4, 34.4 + bob];
  arm2(S, -1, H, [-0.4, -1, -0.4], scrub);
  const ang = 0.25 + 0.7 * tl;
  const tip = [H[0] + 8.4 * Math.cos(ang) * 0.9, H[1] - 0.6, H[2] + 8.4 * Math.sin(ang) * 0.5 + 1.6];
  rod(S, H, tip, 0.7, 0.55, silver);
  S.ell(tip[0], tip[1], tip[2], 2.3, 1.0, 2.3, mir);
  arm2(S, 1, [3.4, 9, 24.4], [-0.5, 1, -0.3], scrub);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
  // 白い額ライト
  S.ell(0.4, 0, 52.2 + bob, 7.6, 7.5, 1.1, band);
  const on = t % 24 < 14;
  S.ell(6.8, 0, 52.2 + bob, 1.7, 2.6, 2.1, on ? lampOn : lampOff);
  if (t % 24 >= 8 && t % 24 < 12) { const q = S.proj(9, 0, 52.4 + bob); S.spark(q[0] + 1, q[1], t % 24 === 9 || t % 24 === 10 ? 3 : 2, WHITE, pack([255, 250, 200])); }
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dentist_iso;
},
function(){
const sommelier_iso = (() => {
  // ソムリエ　12fps・48コマ（アイソメトリック立体）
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

// 2点を結ぶ丸棒
function rod(S, A, B, rA, rB, mat, pat) { // A（太さ rA）から B（太さ rB）へ伸びる丸棒
  const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], len = Math.hypot(dx, dy, dz);
  if (len < 0.01) return;
  const ax = dy, ay = -dx, sn = Math.hypot(ax, ay) / len, cs = -dz / len;
  const M = sn < 1e-6 ? (cs > 0 ? [1, 0, 0, 0, 1, 0, 0, 0, 1] : Rx(Math.PI)) : Rax(ax, ay, 0, Math.atan2(sn, cs));
  S.xf(M, A);
  S.cyl(A[0], A[1], A[2] - len, A[2], rB, rA, mat, pat);
  S.xf(null);
}

// 人物の共通部品。向きは +x（画面の右下）。足もとが z=0、頭の天辺が z=57 前後
const SKIN = ramp("#f7c9a2", 0.5), EYE = flat("#2a1a26"), EYEW = flat("#ffffff"), BLUSH = flat("#f4948f"), MOUTH = flat("#8a3a3a");
function arm2(S, sd, T, hint, mat, o) { // 肩から手首までを2関節で作る（手首位置 T を指定）
  o = o || {};
  const P = [0.2, sd * 7.3, 37.2], a = o.a || 8.4, b = o.b || 8.2, r = o.r || 2.3;
  let dx = T[0] - P[0], dy = T[1] - P[1], dz = T[2] - P[2], d = Math.hypot(dx, dy, dz);
  const dm = a + b - 0.05;
  if (d > dm) { const k = dm / d; T = [P[0] + dx * k, P[1] + dy * k, P[2] + dz * k]; dx *= k; dy *= k; dz *= k; d = dm; }
  const ux = dx / d, uy = dy / d, uz = dz / d;
  const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x));
  const hv = hint || [-0.5, sd, -0.5];
  const dp = hv[0] * ux + hv[1] * uy + hv[2] * uz;
  let px = hv[0] - dp * ux, py = hv[1] - dp * uy, pz = hv[2] - dp * uz;
  const pl = Math.hypot(px, py, pz) || 1; px /= pl; py /= pl; pz /= pl;
  const E = [P[0] + ux * x + px * h, P[1] + uy * x + py * h, P[2] + uz * x + pz * h];
  const m2 = o.mat2 || mat;
  rod(S, P, E, r, r * 0.92, mat);
  rod(S, E, T, r * 0.92, r * 0.8, m2);
  S.ell(P[0], P[1], P[2], r * 1.12, r * 1.12, r * 1.12, mat);
  S.ell(E[0], E[1], E[2], r * 0.95, r * 0.95, r * 0.95, mat);
  if (!o.nohand) S.ell(T[0], T[1], T[2], 2.1, 2.1, 2.1, o.hand || SKIN);
  return E;
}
function legs(S, pants, shoes, o) {
  o = o || {};
  const step = o.step || 0;
  for (const sd of [-1, 1]) {
    const y = sd * 2.9;
    rod(S, [0, y, 20.5], [0, y, 3.2], 2.7, 2.35, pants);
    S.ell(1.8, y, 1.7, 4.6, 2.8, 1.9, shoes, (lx, ly, lz, nx, ny, nz) => (nz > 0.6 ? shoes : shoes));
  }
  S.ell(0, 0, 21, 5.4, 6.4, 3.4, pants);
}
function torso(S, top, bob) {
  const b = bob || 0;
  S.ell(0, 0, 30.4 + b, 5.2, 7, 10.8, top);
  S.cyl(0.4, 0, 39.6 + b, 43, 2.2, 2.2, SKIN);
}
function head(S, o) { // o: z（頭の中心）, blink, mouth(0..1), hairBack, hairFront, hairMat
  const hz = o.z, hx = o.x || 0, hy = o.y || 0;
  S.ell(hx, hy, hz, 7.2, 7, 7.5, SKIN, (lx, ly, lz, nx, ny, nz) => SKIN);
  for (const sg of [-1, 1]) {
    S.ell(hx - 0.4, hy + sg * 6.9, hz - 0.4, 1.2, 1.1, 1.7, SKIN);
    if (!o.noeyes) {
      S.ell(hx + 6.5, hy + sg * 2.9, hz + 0.1, 1.05, 1.0, o.blink ? 0.3 : 1.5, EYE);
      if (!o.blink) S.ell(hx + 7.1, hy + sg * 2.5, hz + 0.9, 0.45, 0.45, 0.55, EYEW);
    }
    S.ell(hx + 5.9, hy + sg * 4.8, hz - 2.2, 0.8, 1.2, 0.8, BLUSH);
  }
  const m = o.mouth || 0;
  S.ell(hx + 6.9, hy, hz - 3.7, 0.5 + 0.4 * m, 1.3 + 0.5 * m, 0.4 + 1.0 * m, MOUTH);
}
function hair(S, o) { // 髪の基本形（後頭部〜前髪）
  const hz = o.z, m = o.mat, hi = o.hi || m;
  const pat = (lx, ly, lz, nx, ny, nz) => (nz > 0.55 ? hi : m);
  S.ell(-1.7, 0, hz + 0.8, 7.7, 7.6, 7.7, m, pat);
  S.ell(3.6, 0, hz + 5.6, 4.6, 7, 2.5, m, pat);
  for (const sg of [-1, 1]) S.ell(1.6, sg * 6, hz + 1.2, 4, 2.2, 5, m, pat);
}
function blinkOn(t) { return t === 21 || t === 22 || t === 40; }

const OX = 40, OY = 70;
K = 1;
const shirt = ramp("#f2f4fa", 0.45), vest = ramp("#2a2438", 0.5), pants = ramp("#1c1a24", 0.5), shoe = ramp("#14101c", 0.5), hairM = ramp("#463238", 0.55), hairHi = ramp("#886a70", 0.5);
const apron = ramp("#ffffff", 0.42), gold = ramp("#f4d27a", 0.5), wine = ramp("#8c1830", 0.5), wineHi = ramp("#d04058", 0.5), glass = ramp("#dceaf8", 0.45);

function build(t, S) {
  const p = t / N, ph = p * Math.PI * 2;
  const bob = 0.3 * Math.sin(ph * 2);
  legs(S, pants, shoe);
  torso(S, shirt, bob);
  S.ell(3.6, 0, 29.6 + bob, 2.3, 6.2, 9.4, vest); // 黒いベスト
  S.ell(3.8, 0, 38 + bob, 1.4, 2.3, 1.0, shirt);
  S.ell(5.7, 4.0, 33.8 + bob, 0.7, 0.9, 0.9, gold); // 金バッジ
  // 長い白いソムリエエプロン
  S.box(3.6, 0, 11.6, 1.1, 6.6, 9.8, apron, (lx, ly, lz, nx, ny, nz) => apron);
  S.box(3.6, 0, 20.8, 1.2, 6.8, 0.7, ramp("#d8dcec", 0.5));
  // 赤ワインのグラスを小さく回して香りを確認
  const sw = p > 0.2 && p < 0.8 ? Math.sin((p - 0.2) / 0.6 * Math.PI) : 0;
  const a = ph * 3;
  const gx = 11.4 + 1.6 * sw * Math.cos(a), gy = -5.8 + 1.6 * sw * Math.sin(a), gz = 33;
  const H = [gx - 0.6, gy - 0.4, gz - 4.4 + bob];
  arm2(S, -1, [gx - 0.6, gy, gz - 4 + bob], [-0.4, -1, -0.4], shirt);
  S.cyl(gx, gy, gz - 3.2 + bob, gz + 0.6 + bob, 0.45, 0.45, glass);
  S.cyl(gx, gy, gz - 3.6 + bob, gz - 3.1 + bob, 2.0, 2.0, glass);
  S.ell(gx, gy, gz + 3.4 + bob, 3.0, 3.0, 3.3, glass);
  S.ell(gx, gy, gz + 2.7 + bob, 2.6, 2.6, 2.2, wine, (lx, ly, lz, nx, ny, nz) => (nz > 0.5 ? wineHi : wine));
  arm2(S, 1, [-1.4, 9, 28], [-0.8, 1, -0.2], shirt);
  head(S, { z: 47.5 + bob, blink: blinkOn(t) });
  hair(S, { z: 47.5 + bob, mat: hairM, hi: hairHi });
}

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sommelier_iso;
}
]);
