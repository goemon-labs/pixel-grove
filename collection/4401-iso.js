window.pixelBatch("4401-iso",[
function(){
const sarauduon_crispy_iso = (() => {
  // 皿うどん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49;
  const plate = C("#d4d9e4", 0.4), white = C("#f6f7fb", 0.34), rimBlue = C("#3488cc"), noodle = C("#f2b632"), noodleB = C("#ffd95a"), noodleD = C("#c8881e");
  const an = C("#d6a15a", 0.45), anHi = C("#f0c47a", 0.4), leaf = C("#6cc444"), stem = C("#e8f2b4", 0.4), carrot = C("#f0702a"), shrimp = C("#ff7a62"), shrimpW = C("#ffe0cc", 0.35), mush = C("#8f4c40");

  function build(t, p, S) {
    S.cyl(0, 0, 0, 3, 20, 25, plate);
    S.cyl(0, 0, 3, 4, 25, 25, white, (x, y) => { const d = Math.hypot(x, y); return d > 22 && d < 23.4 ? rimBlue : d < 20 ? plate : null || white; });
    S.ell(0, 0, 4, 19, 19, 7, noodle, (x, y, z) => ((Math.round(x * 1.3 + y * 0.4) + Math.round(y - z)) % 5 === 0 ? noodleD : noodle));
    for (let k = 0; k < 28; k++) {
      const a = k * 2.4, r = 8 + (k % 7) * 1.9, x = Math.cos(a) * r, y = Math.sin(a) * r, z = 6 + (21 - r) * 0.28;
      const dx = Math.cos(a + 1.7 + (k % 3)) * 4.5, dy = Math.sin(a + 1.7 + (k % 3)) * 4.5;
      S.chain([[x - dx, y - dy, z - 1], [x, y, z + 1.5 + (k % 2)], [x + dx, y + dy, z - 1]], 0.9, 0.9, k % 3 ? noodleB : noodle, null, 1.9);
    }
    // とろみあん
    const d1 = Math.sin(p), d2 = Math.sin(p + 2.2);
    S.ell(-1, -1, 10, 12.5, 12.5, 4.6, an);
    S.ell(7, -2, 9, 6, 5, 3.6, an); S.ell(-3, 8, 9, 5, 6, 3.6, an);
    S.chain([[10, -3, 10], [15, -3, 7.5], [16 + d1, -3, 6]], 2.2, 1.6, an);
    S.chain([[-4, 11, 10], [-4, 15, 7.5], [-4, 16.5 + d2, 6]], 2.2, 1.6, an);
    S.chain([[5, 8, 10], [9, 12, 8], [10 - d1, 13 - d1, 6]], 2, 1.4, an);
    // 白菜
    S.vpr(13, 15, [[-12, -2], [-7, -8], [-3, -5], [-6, 1]], leaf); S.vpr(14, 16, [[-9, -3], [-6, -6], [-4, -5], [-7, -1]], stem);
    S.vpr(12, 14, [[1, -12], [8, -10], [6, -5], [1, -6]], leaf); S.vpr(13, 15, [[3, -10], [6, -9], [5, -7]], stem);
    S.vpr(12, 14, [[3, 6], [10, 4], [11, 9], [5, 11]], stem);
    // 人参・きくらげ
    for (const [x, y, z] of [[-3, -10, 14], [10, 1, 13], [-8, 7, 13]]) S.vpr(z - 1, z + 1.6, [[x - 3, y], [x, y - 2.4], [x + 3, y], [x, y + 2.4]], carrot);
    S.ell(-8, 1, 13.5, 3, 2.6, 2, mush); S.ell(8, 8, 11.5, 2.6, 3, 1.8, mush);
    // 海老
    for (const [cx, cy, a0] of [[-1, 2, 0.2], [5, -6, 3.0]]) {
      const pts = [];
      for (let k = 0; k <= 8; k++) { const a = a0 + k * 0.52; pts.push([cx + Math.cos(a) * 4.6, cy + Math.sin(a) * 4.6, 15.5]); }
      S.chain(pts, 2.8, 1.3, [shrimp, shrimp, shrimp, shrimpW], null, 1.1);
      const e = pts[8];
      S.vpr(14.5, 16, [[e[0] - 1, e[1] - 1], [e[0] + 3.5, e[1] - 2.5], [e[0] + 2, e[1] + 1], [e[0] + 3, e[1] + 4]], C("#d03d24"));
    }
    const g = [[-4, -4, 16], [8, -3, 14], [4, 9, 13], [-10, 3, 15], [1, -10, 15], [1, 2, 19]][Math.floor(t / 8) % 6];
    const q = S.proj(g[0], g[1], g[2]);
    S.spark(q[0], q[1], t % 8 < 4 ? 2 : 1);
    for (const [x, y, z] of [[-5, 1, 14.6], [4, -1, 14.6], [-2, 9, 12.5]]) { S.pt(x, y, z, "#ffffff"); S.pt(x + 1, y, z, "#ffffff"); }
    S.steam(26, 30, t, 0, 12); S.steam(41, 24, t, 8, 10); S.steam(55, 31, t, 16, 12);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sarauduon_crispy_iso;
},
function(){
const taimeshi_pot_iso = (() => {
  // 鯛めし　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 63;
  const clay = C("#83461f"), clayD = C("#5c2e20"), clayL = C("#ad6a2e"), rice = C("#f6f0e0", 0.34), riceD = C("#fbe9c4", 0.34);
  const red = C("#ec4a3c"), redD = C("#d03d24"), pink = C("#ffccd4", 0.4), char = C("#8a3410"), green = C("#3a9a3c"), greenL = C("#6cc444"), wht = F("#ffffff");

  function build(t, p, S) {
    const lift = Math.round(2.4 * Math.sin(p * 2));
    // 持ち上がる蓋（奥）
    const [lx, ly] = G(-3, -14), lz = 27 + lift;
    S.cyl(lx, ly, lz, lz + 3, 14.5, 14, clay);
    S.cyl(lx, ly, lz + 3, lz + 8, 13, 6, clayD, (x, y, z) => (z > lz + 4.4 && z < lz + 5.4 ? clayL : clayD));
    S.cyl(lx, ly, lz + 8, lz + 11, 4, 5, clayL);
    // 土鍋と持ち手
    S.ell(-13.5, 13.5, 11, 4.5, 4.5, 2.6, clayD); S.ell(13.5, -13.5, 11, 4.5, 4.5, 2.6, clayD);
    S.cyl(0, 0, 0, 4, 14, 19, clayD);
    S.cyl(0, 0, 4, 13, 19, 20.5, clay, (x, y, z) => (z > 7 && z < 8.4 ? clayL : z > 9 && z < 12 && Math.round((Math.atan2(y, x) * 20)) % 5 === 0 ? clayD : clay));
    S.cyl(0, 0, 13, 15, 21, 21, clayL, (x, y) => (Math.hypot(x, y) < 18 ? rice : clayL));
    S.ell(0, 0, 14.5, 17, 17, 3.2, rice, (x, y) => ((Math.round(x) * 7 + Math.round(y) * 3 + 70) % 11 === 0 ? riceD : rice));
    // 鯛（画面の横向き）
    const along = a => G(a, 2);
    const body = [];
    for (let a = -13; a <= 10; a += 1.5) body.push(a);
    for (const a of body) {
      const u = (a + 3) / 14, r = 6.4 * Math.sqrt(Math.max(0.12, 1 - u * u * 0.95));
      const q = along(a);
      S.ell(q[0], q[1], 19.5, r * 0.75, r * 0.75, r * 0.85, red, (x, y, z) => (z < 17.4 ? pink : (a === 0 || a === -0.5 || a === 4) && z > 21 ? char : null || red));
    }
    const tail = along(12);
    for (const [da, dz] of [[1, 0], [3, 2], [5, 4], [5, -2], [3, 0], [3, -1]]) { const q = along(12 + da); S.ell(q[0], q[1], 20 + dz, 1.8, 1.8, 2, redD); }
    S.ell(tail[0], tail[1], 20, 2.6, 2.6, 2.6, redD);
    for (let a = -7; a <= 6; a += 2.6) { const q = along(a); S.ell(q[0], q[1], 25 - Math.abs(a) * 0.15, 1.3, 1.3, 2.4, redD); }
    const h = along(-9), e = S.proj(h[0] + 3.4, h[1] + 3.4, 21.5);
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) S.dot(e[0] + i, e[1] + j, i && j ? "#ff9cae" : "#ffffff");
    S.dot(e[0], e[1], "#251728"); S.dot(e[0] - 1, e[1], "#251728");
    const m = S.proj(h[0] + 1, h[1] + 3.5, 18);
    S.dot(m[0] - 4, m[1], "#6e0f1e"); S.dot(m[0] - 3, m[1], "#6e0f1e"); S.dot(m[0] - 2, m[1] + 1, "#6e0f1e");
    // 三つ葉
    for (const [a, b] of [[-11, 10], [9, 9]]) {
      const [x, y] = G(a, b);
      S.ell(x - 2, y, 18.4, 2.6, 2.2, 0.9, green); S.ell(x + 2, y - 1, 18.6, 2.2, 2.6, 0.9, greenL); S.ell(x, y + 2, 18.4, 2.4, 2.4, 0.9, greenL);
      S.pt(x, y, 20, "#174a33");
    }
    S.steam(10, 50, t, 0, 16); S.steam(69, 48, t, 12, 16); S.steam(58, 35, t, 6, 12); S.steam(68, 34, t, 18, 12);
    if (t % 12 < 6) S.spark(43, 40, 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return taimeshi_pot_iso;
},
function(){
const chinsuko_iso = (() => {
  // ちんすこう　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 45;
  const navy = C("#2c3a70"), navyL = C("#4d63a6"), dough = C("#ebb566"), crust = C("#d99a44"), pale = C("#f7d595", 0.45);

  function build(t, p, S) {
    S.vpr(0, 2, [[-17.5, -16.5], [17.5, -16.5], [17.5, 17.5], [-17.5, 17.5]], navy, (x, y, z, nz) => {
      if (nz < 0.5) return navy;
      const e = Math.max(Math.abs(x) - 0, Math.abs(y - 0.5));
      if (e > 13.5 && e < 14.8) return navyL;
      return ((Math.floor(x / 6) + Math.floor(y / 6)) & 1) && Math.abs((x % 6 + 6) % 6 - 3) < 0.9 && Math.abs((y % 6 + 6) % 6 - 3) < 0.9 ? navyL : navy;
    });
    // 波形の縁を持つ細長い菓子（中心・長さ方向の角度・高さ）
    function cookie(cx, cy, a, z, len) {
      const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux, n = Math.max(2, Math.round(len / 5.2));
      const at = (u, v) => [cx + ux * u + vx * v, cy + uy * u + vy * v];
      for (let k = 0; k <= n; k++) {
        const u = -len / 2 + len * k / n;
        for (const s of [-1, 1]) { const q = at(u, s * 3.6); S.cyl(q[0], q[1], z, z + 4.2, 1.9, 1.8, crust, (x, y, zz, nz) => (nz > 0.6 ? dough : crust)); }
      }
      const h = len / 2;
      S.vpr(z, z + 5, [at(-h, -3.4), at(h, -3.4), at(h, 3.4), at(-h, 3.4)], dough, (x, y, zz, nz) => (nz > 0.5 ? pale : crust));
      for (let k = 0; k < n; k++) { const q = at(-h + len * (k + 0.5) / n, 0); S.pt(q[0], q[1], z + 5.4, "#b9772c"); S.pt(q[0], q[1], z + 5.4, "#b9772c", 2.5, 1, 0); }
    }
    cookie(-6, -8, 0.25, 2, 21);
    cookie(-9, 5, 1.75, 2, 20);
    cookie(-6, -3, 1.2, 7, 21);
    cookie(-4, -7, -0.2, 12, 20);
    // ぱきっと割れる一本（手前）
    const k = t < 16 ? 0 : t < 22 ? (t - 16) / 2 : t < 36 ? 3 : (48 - t) / 4;
    const s = k * 1.1, hop = Math.sin(Math.min(1, k / 3) * Math.PI) * 2;
    const [ax, ay] = G(3, 13), dx = 0.707, dy = -0.707;
    cookie(ax - dx * (5.6 + s), ay - dy * (5.6 + s), -0.78 - k * 0.07, 2 + hop, 8);
    cookie(ax + dx * (5.6 + s), ay + dy * (5.6 + s), -0.78 + k * 0.07, 2 + hop, 8);
    if (t >= 16 && t < 38) {
      const a = (t - 16) / 22, o = S.proj(ax, ay, 8);
      for (let i = 0; i < 18; i++) {
        const an = i * 2.4, r = 3 + a * (8 + i % 5 * 2.4);
        const x = o[0] + Math.cos(an) * r, y = o[1] + Math.sin(an) * r * 0.7 - a * 9 + a * a * 12;
        if (a < 0.75 || i % 2) { S.dot(x, y, i % 3 ? "#fbe9c4" : "#f7d595"); if (i % 4 === 0) S.dot(x + 1, y, "#c8881e"); }
      }
    }
    if (t >= 2 && t < 14) S.spark(26, 30, t < 8 ? 2 : 1);
    if (t >= 38) S.spark(57, 40, t < 43 ? 2 : 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return chinsuko_iso;
},
function(){
const karinto_iso = (() => {
  // かりんとう　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38, OY = 56;
  const wood = C("#bc5436", 0.56), woodD = C("#70281f"), woodL = C("#da7a4c"), woodIn = C("#4a1a18");
  const sugar = C("#5c2e20"), sugar2 = C("#70381f"), gloss = C("#ad6a2e");

  function build(t, p, S) {
    const hot = Math.floor(t / 4) % 12;
    function stick(a, b, lit) {
      const m = [(a[0] + b[0]) / 2 + 1, (a[1] + b[1]) / 2 - 1, (a[2] + b[2]) / 2 + 0.6];
      S.chain([a, m, b], 2.9, 2.7, lit ? gloss : sugar, null, 1.3);
      for (const [u, dz] of [[0.25, 0.7], [0.72, -0.3]]) S.ball(a[0] + (b[0] - a[0]) * u + 0.8, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u + dz, 3, lit ? gloss : sugar2);
      const c = lit ? "#ffcf8a" : "#da8a4c";
      S.ln([a[0] + (m[0] - a[0]) * 0.4, a[1] + (m[1] - a[1]) * 0.4, a[2] + 3.1], [m[0], m[1], m[2] + 3], c);
      if (lit) S.ln([m[0] + 1, m[1], m[2] + 3], [b[0], b[1], b[2] + 2.6], "#ffffff");
    }
    // 器
    S.cyl(0, 0, 0, 3, 13, 13, woodD);
    S.cyl(0, 0, 3, 14, 15, 21, wood, (x, y, z) => (z > 6.5 && z < 8 ? woodD : z > 11.5 && z < 12.5 ? woodL : wood));
    S.cyl(0, 0, 14, 16, 21.6, 21.6, woodL, (x, y, z, nz) => (nz > 0.5 && Math.hypot(x, y) < 19 ? woodIn : woodL));
    const list = [[-15, 4, 17, -2, -6, 18], [-9, -13, 18, 3, -7, 19], [4, -15, 17, 13, -5, 18], [-11, 9, 18, 0, 15, 17], [3, 11, 18, 14, 5, 17], [9, -6, 19, 11, 9, 19],
      [-12, -3, 22, -2, 8, 23], [-5, -10, 23, 8, -4, 23], [-2, 6, 24, 11, 0, 23], [-8, -2, 27, 4, -5, 28], [-1, -3, 27, 2, 9, 28], [-6, 3, 31, 5, -1, 32]];
    list.forEach((s, i) => stick([s[0], s[1], s[2]], [s[3], s[4], s[5]], (i * 5) % 12 === hot));
    // 転がる一本
    const q = (1 - Math.cos(p)) / 2, [cx, cy] = G(25 - q * 7, 12 + q * 2), a = 0.2 + q * 2.4;
    stick([cx - Math.cos(a) * 5.5, cy - Math.sin(a) * 5.5, 3], [cx + Math.cos(a) * 5.5, cy + Math.sin(a) * 5.5, 3], t % 24 < 6);
    const gl = [[-8, -2, 31], [4, -5, 32], [10, 8, 22], [-4, 6, 34]][Math.floor(t / 12)], g = S.proj(gl[0], gl[1], gl[2]);
    if (t % 12 < 8) S.spark(g[0], g[1], t % 12 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return karinto_iso;
},
function(){
const sweet_chestnut_kinton_iso = (() => {
  // 栗きんとん　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 50;
  const lacquer = C("#3b3248", 0.5), lacqL = C("#756a86"), gold = C("#f2b632"), kin = C("#ffd95a", 0.42), kinD = C("#f2b632", 0.45), nut = C("#8a4a24"), nutL = C("#ad6a2e"), nutBase = C("#dcb481", 0.45);

  function build(t, p, S) {
    S.cyl(0, 0, 0, 3, 22, 24.5, lacquer);
    S.cyl(0, 0, 3, 4, 24.5, 24.5, lacquer, (x, y) => { const d = Math.hypot(x, y); return d > 23 ? gold : d > 21 ? lacqL : lacquer; });
    function kinton(x, y, ph) {
      const u = (t + 48 - ph) % 48;
      const h = u < 10 ? Math.round(Math.sin(u / 10 * Math.PI) * 5) : 0;
      const sq = u === 10 || u === 11 ? 1 : 0;
      const z = 4 + h;
      const pleat = (lx, ly) => {
        const a = Math.atan2(ly - y, lx - x) + Math.hypot(lx - x, ly - y) * 0.09;
        return Math.abs(Math.sin(a * 4)) < 0.22 ? kinD : kin;
      };
      S.ell(x, y, z + 6 - sq, 9.6 + sq, 9.6 + sq, 6.8 - sq, kin, pleat);
      S.cyl(x, y, z + 9 - sq, z + 14 - sq, 6.5, 2.6, kin, pleat);
      S.cyl(x, y, z + 14 - sq, z + 17 - sq, 2.6, 0.5, kin, pleat);
      S.ball(x + 0.6, y - 0.6, z + 17 - sq, 1.3, kinD);
      S.pt(x + 4, y + 6, z + 9, "#fff29c"); S.pt(x + 4, y + 6, z + 9, "#fff29c", 2.5, -1, 1);
    }
    const a = G(-2, -10), b = G(-18, 5), c = G(4, 10);
    kinton(a[0], a[1], 0); kinton(b[0], b[1], 16); kinton(c[0], c[1], 32);
    // 生栗
    const [nx, ny] = G(21, 1);
    S.ell(nx, ny, 9.5, 6.2, 6.2, 5.8, nut, (x, y, z) => (z < 7.4 ? nutBase : null || nut));
    S.cyl(nx, ny, 13, 18, 3.6, 0.4, nutL);
    S.pt(nx + 2, ny + 4, 13, "#ffcfa2"); S.pt(nx + 2, ny + 4, 13, "#ffcfa2", 2.5, 1, -1);
    // 金粉
    [[13, 24], [56, 17], [46, 27], [9, 38], [68, 33], [24, 14]].forEach((s, i) => {
      const u = (t + i * 8) % 24;
      if (u < 8) S.spark(s[0], s[1], u < 3 || u > 5 ? 1 : 2);
      else if (u < 14) S.dot(s[0], s[1] + (u - 8), "#ffd95a");
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sweet_chestnut_kinton_iso;
},
function(){
const jalebi_sweet_iso = (() => {
  // ジャレビ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 48;
  const plate = C("#d4d9e4", 0.4), white = C("#f6f7fb", 0.34), syr = C("#e8781c"), fry = C("#ff9c32"), fryD = C("#f07014"), shine = C("#ffd95a", 0.4), pool = C("#bd5414");

  function build(t, p, S) {
    S.cyl(0, 0, 0, 3, 20, 25, plate);
    S.cyl(0, 0, 3, 4, 25, 25, white, (x, y) => { const d = Math.hypot(x, y); return d > 22 && d < 23.2 ? plate : white; });
    S.ell(2, 3, 4, 14, 15, 1, pool);
    function coil(cx, cy, z, r, turn, ph) {
      const pts = [];
      for (let k = 0; k <= 44; k++) {
        const u = k / 44, a = turn + u * TAU * 2.25, rr = 1.2 + u * (r - 1.2);
        pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, z + Math.sin(u * 9) * 0.4]);
      }
      S.chain(pts, 2.1, 2.3, fry, null, 1.1);
      // 渦を巡る艶
      const h = Math.floor(((t + ph) % 24) / 24 * 44);
      for (let k = 0; k < 7; k++) {
        const q = pts[Math.min(44, h + k)];
        S.ball(q[0], q[1], q[2] + 0.7, 1.8, shine);
      }
      for (let k = 6; k < 44; k += 7) { const q = pts[k]; S.pt(q[0], q[1], q[2] + 2.6, "#fff29c"); }
    }
    coil(-7, -9, 7, 11, 0.4, 0);
    coil(-7, 9, 8.5, 11, 2.6, 8);
    coil(8, -1, 11, 12, 4.4, 16);
    // 蜜の滴
    for (const [x, y, z, off] of [[19, 3, 9, 0], [-1, 20, 8, 12], [14, -10, 10, 6]]) {
      const u = (t + off) % 24, d = u < 14 ? u / 3.4 : 1;
      S.chain([[x, y, z], [x + 0.5, y + 0.5, z - d]], 1.2, u < 14 ? 1.6 : 1, syr, null, 0.8);
      if (u >= 14 && u < 22) {
        const k = u - 14, q = S.proj(x, y, z - 4);
        const yy = q[1] + k * k * 0.12;
        S.dot(q[0], yy, "#ffc265"); S.dot(q[0], yy + 1, "#ff9c32"); S.dot(q[0] - 1, yy + 1, "#e8781c"); S.dot(q[0] + 1, yy + 1, "#bd5414");
      }
    }
    if (t % 16 < 8) { const s = [[17, 24], [64, 30], [44, 20]][Math.floor(t / 16)]; S.spark(s[0], s[1], t % 16 < 4 ? 2 : 1); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return jalebi_sweet_iso;
},
function(){
const tres_tamales_iso = (() => {
  // タマル　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 46;
  const husk = C("#dcb481", 0.45), huskL = C("#fbe9c4", 0.4), huskD = C("#b98a5e"), leafG = C("#4f9a3c"), leafD = C("#23703a"), masa = C("#ffd95a", 0.45), masaD = C("#f2b632"), red = C("#d03d24"), green = C("#6cc444"), cord = C("#d03d24");

  function build(t, p, S) {
    const bob = Math.round(Math.sin(p));
    // 敷いた葉
    S.vpr(0, 1.6, [[-23, -8], [-10, -21], [12, -19], [23, -2], [17, 18], [-5, 22], [-20, 12]], leafG, (x, y, z, nz) => (nz > 0.5 && Math.abs(((x - y) % 7 + 7) % 7 - 3.5) < 0.6 ? leafD : leafG));
    // 結んだ一個（奥）
    const at = (a, b) => G(a, b);
    const ribs = (x, y, z) => ((Math.round((x + y) * 0.5 + z * 1.2) % 4 + 4) % 4 === 0 ? huskD : null || husk);
    for (let a = -13; a <= 13; a += 1.6) {
      const q = at(a - 2, -9), r = 7.4 - Math.pow(Math.abs(a) / 13, 4) * 2.6;
      S.ell(q[0], q[1], 9, r * 0.75, r * 0.75, r, husk, ribs);
    }
    for (const s of [-1, 1]) {
      const q0 = at(s * 14 - 2, -9), q1 = at(s * 17.5 - 2, -9), q2 = at(s * 21 - 2, -9);
      S.ell(q0[0], q0[1], 9, 2.6, 2.6, 3.2, huskD);
      S.ell(q1[0], q1[1], 10.5, 2.6, 2.6, 3, husk); S.ell(q1[0], q1[1], 7, 2.4, 2.4, 2.8, huskL);
      S.ell(q2[0], q2[1], 12.4, 1.9, 1.9, 2.4, huskL); S.ell(q2[0], q2[1], 5.6, 1.8, 1.8, 2, husk);
    }
    for (const a of [-7, 6]) {
      const q = at(a - 2, -9), ring = [];
      for (let k = 0; k <= 16; k++) { const th = k / 16 * TAU, r = 7.4; ring.push([q[0] + Math.cos(th) * r * 0.55, q[1] + Math.cos(th) * r * 0.55, 9 + Math.sin(th) * r]); }
      S.chain(ring, 0.8, 0.8, cord, null, 0.8);
      const e = S.proj(q[0], q[1], 17.6);
      for (const [dx, dy] of [[-1, -1], [-2, -2], [-3, -2], [1, -1], [2, -2], [3, -3], [0, 0], [0, -1]]) S.dot(e[0] + dx, e[1] + dy, "#a3162a");
    }
    // 開いた一個（手前）
    const [cx, cy] = at(4, 9);
    S.vpr(1.6, 4, [[cx - 14, cy - 1], [cx - 3, cy - 12], [cx + 12, cy - 8], [cx + 14, cy + 6], [cx + 2, cy + 13], [cx - 10, cy + 9]], husk,
      (x, y, z, nz) => (nz > 0.5 && Math.abs(((x + y * 0.4) % 4 + 4) % 4 - 2) < 0.5 ? huskD : null || huskL));
    for (let k = -8; k <= 8; k += 2) {
      const r = 6.4 - Math.pow(Math.abs(k) / 8, 3) * 2;
      S.ell(cx + k * 0.8, cy - k * 0.55, 6.5, r, r, r * 0.72, masa, (x, y, z) => ((Math.round(x * 3) + Math.round(y * 5) + 90) % 13 === 0 ? masaD : null || masa));
    }
    S.ell(cx + 1, cy - 0.5, 11, 6, 4, 2.2, red);
    S.ball(cx - 3, cy + 3, 11.4, 2.2, red); S.ball(cx + 6, cy - 3, 11.4, 2.2, red);
    S.box(cx - 2, cy - 1, 13, 1.4, 1.4, 1.1, green); S.box(cx + 3, cy, 12.8, 1.3, 1.3, 1.1, masaD);
    S.vpr(3, 7, [[cx - 14, cy + 1], [cx - 6, cy + 4], [cx - 2, cy + 13], [cx - 11, cy + 10]], husk, (x, y, z, nz) => (nz > 0.5 ? huskL : husk));
    S.pt(cx - 1, cy - 2, 13.6, "#ffffff"); S.pt(cx - 1, cy - 2, 13.6, "#ff9cae", 2.5, 1, bob);
    S.steam(29, 20, t, 0, 11); S.steam(45, 30, t, 8, 14); S.steam(54, 36, t, 16, 14);
    if (t % 24 < 8) { const q = S.proj(cx + 8, cy + 2, 10); S.spark(q[0], q[1], t % 24 < 4 ? 2 : 1); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tres_tamales_iso;
},
function(){
const khachapuri_boat_iso = (() => {
  // ハチャプリ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 49;
  const bread = C("#d99a44"), breadD = C("#ad6a2e"), breadL = C("#f2b632", 0.48), dough = C("#ebb566"), cheese = C("#fff29c", 0.34), cheeseD = C("#ffd95a", 0.4), yolk = C("#ff9c32"), butter = C("#fff29c", 0.4), herb = C("#3a9a3c");

  function build(t, p, S) {
    const jig = Math.sin(p * 4) * (t < 24 ? 1 : 0.4);
    // 舟形は画面の横方向に長い
    const at = (a, b) => G(a, b);
    const hw = a => 17 * Math.pow(Math.max(0, 1 - Math.pow(a / 31, 2)), 0.75);
    const hull = [], inner = [];
    for (let a = -27; a <= 27; a += 9) { const q = at(a, hw(a) * 0.82); hull.push(q); }
    for (let a = 27; a >= -27; a -= 9) { const q = at(a, -hw(a) * 0.82); hull.push(q); }
    for (let a = -23; a <= 23; a += 7.7) inner.push(at(a, hw(a) * 0.62));
    for (let a = 23; a >= -23; a -= 7.7) inner.push(at(a, -hw(a) * 0.62));
    S.vpr(0, 6, hull, breadD);
    S.vpr(6, 8, inner, cheese, (x, y) => ((Math.round(x * 0.7) * 5 + Math.round(y * 0.7) * 3 + 90) % 11 === 0 ? cheeseD : null || cheese));
    for (const s of [-1, 1]) {
      const rim = [];
      for (let a = -28; a <= 28; a += 4) { const q = at(a, s * hw(a) * 0.8); rim.push([q[0], q[1], 7.5 + Math.pow(Math.abs(a) / 28, 3) * 2]); }
      S.chain(rim, 4, 4, bread, (x, y, z) => (z > 9.6 && (Math.round((x - y) / 2) % 7 + 7) % 7 < 2 ? breadL : null || bread), 1.6);
    }
    for (const s of [-1, 1]) {
      const a = at(s * 27, 0), b = at(s * 32, 0);
      S.chain([[a[0], a[1], 9], [b[0], b[1], 12]], 4, 2.2, bread);
      S.ball(b[0], b[1], 12.5, 2.4, breadD);
    }
    // 泡
    for (const [a, b, off] of [[-17, 1, 0], [15, 2, 9], [-10, 6, 17], [10, -6, 5], [3, 8, 13]]) {
      const u = (t + off) % 24, q = at(a, b);
      if (u < 16) { const r = 1.4 + Math.floor(u / 6) * 0.7; S.ball(q[0], q[1], 8, r, cheeseD); S.pt(q[0], q[1], 8 + r, "#ffffff", 2.5, -1, 0); }
      else if (u < 19) { const s = S.proj(q[0], q[1], 9); S.dot(s[0] - 2, s[1], "#f2b632"); S.dot(s[0] + 2, s[1], "#f2b632"); S.dot(s[0], s[1] - 2, "#ffffff"); }
    }
    // 卵黄
    const e = at(-2, 0);
    S.ell(e[0], e[1], 8.4, 9.5, 9.5, 1.2, F("#ffffff"));
    S.ell(e[0], e[1], 10 - jig * 0.4, 6.6 + jig * 0.5, 6.6 + jig * 0.5, 4.8 - jig, yolk);
    const h = S.proj(e[0] - 1 + jig * 0.4, e[1] + 2, 14 - jig);
    S.dot(h[0] - 1, h[1], "#fff29c"); S.dot(h[0] - 2, h[1], "#ffffff"); S.dot(h[0] - 2, h[1] + 1, "#ffffff"); S.dot(h[0] - 1, h[1] - 1, "#ffffff");
    // バター
    const bt = at(11, 1), bz = Math.sin(p * 2) * 0.6;
    S.box(bt[0], bt[1], 11 + bz, 3.6, 3.6, 2.4, butter);
    for (const [a, b] of [[-14, -4], [-8, -7], [6, 7], [17, -3], [-20, 2], [0, -9]]) { const q = at(a, b); S.pt(q[0], q[1], 8.8, "#3a9a3c"); S.pt(q[0], q[1], 8.8, "#23703a", 2.5, 1, 0); }
    S.steam(23, 29, t, 0, 12); S.steam(40, 22, t, 9, 10); S.steam(57, 30, t, 17, 12);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return khachapuri_boat_iso;
},
function(){
const semla_bun_iso = (() => {
  // セムラ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 57;
  const bun = C("#d99a44"), bunD = C("#ad6a2e"), crumb = C("#fbe9c4", 0.36), nut = C("#b98a5e"), cream = C("#f6f7fb", 0.28), sugar = F("#ffffff");

  function build(t, p, S) {
    const lift = Math.round(2 * Math.sin(p)), wob = Math.sin(p * 2 + 1);
    S.cyl(0, 0, 0, 7, 16, 21, bun, (x, y, z) => (z < 2.6 ? bunD : null || bun));
    S.cyl(0, 0, 7, 11, 21, 19, bun, (x, y, z, nz) => (nz > 0.6 ? crumb : bun));
    S.ell(0, 0, 11, 17, 17, 2.6, nut, (x, y) => ((Math.round(x) * 7 + Math.round(y) * 5 + 90) % 9 === 0 ? crumb : null || nut));
    // クリーム（絞り）
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * TAU;
      S.ell(Math.cos(a) * 13 + wob * 0.5, Math.sin(a) * 13 - wob * 0.5, 15, 5, 5, 4.6, cream);
    }
    for (let k = 0; k < 6; k++) {
      const a = k / 6 * TAU + 0.3;
      S.ell(Math.cos(a) * 7 + wob * 0.7, Math.sin(a) * 7 - wob * 0.7, 19, 5.4, 5.4, 4.6, cream);
    }
    S.ell(wob, -wob, 22, 6, 6, 4, cream);
    // 浮いた蓋
    const z = 34 + lift, cx = -3, cy = -3;
    S.cyl(cx, cy, z, z + 2.4, 13, 15.5, crumb, (x, y, zz, nz) => (nz > 0.5 ? crumb : bunD));
    S.ell(cx, cy, z + 2.4, 15.5, 15.5, 7.6, bun, (x, y, zz) => {
      if (zz < z + 2.4) return null;
      const d = Math.hypot(x - cx + 1, y - cy + 1);
      return d < 6.5 || (d < 11 && (Math.round(x) * 11 + Math.round(y) * 7 + 200) % 5 === 0) ? cream : bun;
    });
    // 舞う粉糖
    for (let k = 0; k < 16; k++) {
      const u = ((t + k * 7) % 24) / 24;
      const x = 10 + (k * 17) % 60 + Math.sin(u * TAU + k) * 1.5, y = 19 + lift + u * 24;
      if (x < 19 || x > 61) { S.dot(x, y, k % 2 ? "#ffffff" : "#d4d9e4"); if (k % 4 === 0) S.dot(x + 1, y, "#a6acbe"); }
    }
    if (t % 24 < 8) S.spark(t < 24 ? 12 : 68, 38, t % 24 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return semla_bun_iso;
},
function(){
const halo_halo_iso = (() => {
  // ハロハロ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, TAU = Math.PI * 2;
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
  const memo = {}, pmemo = {};
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function C(h, dk) {
    const key = h + (dk || "");
    if (!memo[key]) {
      const b = rgb(h), d = dk || 0.54;
      memo[key] = [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.22), mix(b, LIGHT, 0.55)].map(pack);
    }
    return memo[key];
  }
  function P(h) { return pmemo[h] || (pmemo[h] = pack(rgb(h))); }
  function F(h) { const c = P(h); return [c, c, c, c, c]; }
  const OUT = P("#251728");

  const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1], SWAP = [0, 1, 0, 1, 0, 0, 0, 0, 1];
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function mul(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }
  function ap(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  // 地面の位置を「画面の横 a・奥行き b」で指定する
  function G(a, b) { return [b + a / 2, b - a / 2]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.62 ? 3 : l > 0.15 ? 2 : l > -0.45 ? 1 : 0; }

  let K = 1, prims = [], marks = [], posts = [], base = I3, curM = null, curT = null;
  function world(x, y, z) {
    if (!curM) return [x, y, z];
    const w = ap(curM, [x, y, z]);
    return [w[0] + curT[0], w[1] + curT[1], w[2] + curT[2]];
  }
  function screen(w) { return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(pts, lo, hi, ax) { // 凸多角形を押し出した立体（ax=0:上下方向 / ax=1:横方向）
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length];
      const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      const a = (q[1] - p[1]) / l, b = -(q[0] - p[0]) / l, d = a * p[0] + b * p[1];
      if (ax === 0) pl.push(a, b, 0, d); else pl.push(a, 0, b, d);
    }
    if (ax === 0) pl.push(0, 0, 1, hi, 0, 0, -1, -lo); else pl.push(0, 1, 0, hi, 0, -1, 0, -lo);
    const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
    const u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
    const c = ax === 0 ? [(u0 + u1) / 2, (v0 + v1) / 2, (lo + hi) / 2] : [(u0 + u1) / 2, (lo + hi) / 2, (v0 + v1) / 2];
    return { pl, c, r: Math.hypot(u1 - u0, v1 - v0, hi - lo) / 2 };
  }
  const S = {
    face(side) { base = side ? SWAP : I3; S.rot(); }, // face(1)：部品の+xを画面の左下へ向ける
    rot(M, pivot, T) {
      const m = M || I3, p = pivot || [0, 0, 0], v = T || [0, 0, 0], q = ap(m, p);
      curM = mul(base, m);
      curT = ap(base, [p[0] + v[0] - q[0], p[1] + v[1] - q[1], p[2] + v[2] - q[2]]);
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    vpr(z0, z1, pts, mat, pat) { const o = prism(pts, z0, z1, 0); o.mat = mat; o.pat = pat; add(0, o); },
    fpr(y0, y1, pts, mat, pat) { const o = prism(pts, y0, y1, 1); o.mat = mat; o.pat = pat; add(0, o); },
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台（下半径r0 上半径r1）
      const rm = Math.max(r0, r1);
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(rm, (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（首・尾・手足・麺）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const st = step || Math.max(0.9, Math.min(r0, r1) * 0.7), n = Math.max(1, Math.round(tot / st));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1], r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, typeof mat[0] === "number" ? mat : mat[j % mat.length], pat);
      }
    },
    ln(a, b, color, bias) { // 立体上の細い線（手前にある物には隠れる）
      const p = world(a[0], a[1], a[2]), q = world(b[0], b[1], b[2]), s = screen(p), e = screen(q);
      const n = Math.max(Math.abs(e[0] - s[0]), Math.abs(e[1] - s[1])) || 1, c = P(color);
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const d = p[0] + p[1] + p[2] + (q[0] + q[1] + q[2] - p[0] - p[1] - p[2]) * u;
        marks.push(Math.round(s[0] + (e[0] - s[0]) * u), Math.round(s[1] + (e[1] - s[1]) * u), d + (bias === undefined ? 2.5 : bias), c);
      }
    },
    pt(x, y, z, color, bias, dx, dy) { // 立体上の1点（目の光・粒など）
      const w = world(x, y, z), s = screen(w);
      marks.push(s[0] + (dx || 0), s[1] + (dy || 0), w[0] + w[1] + w[2] + (bias === undefined ? 2.5 : bias), P(color));
    },
    eye(x, y, z, shut, iris) { // 2×3の目（左上に光）
      if (shut) { for (let i = -1; i <= 1; i++) S.pt(x, y, z, "#251728", 3.5, i, 0); return; }
      for (let i = 0; i < 2; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, j === 1 && iris ? iris : "#251728", 3.5, i, j);
      S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
    },
    proj(x, y, z) { return screen(world(x, y, z)); },
    dot(x, y, color) { posts.push(Math.round(x), Math.round(y), P(color)); }, // 画面座標の粒
    spark(x, y, r, tip) {
      S.dot(x, y, "#ffffff");
      for (let k = 1; k <= r; k++) {
        const c = k === r && r > 1 ? tip || "#ffd95a" : "#ffffff";
        S.dot(x - k, y, c); S.dot(x + k, y, c); S.dot(x, y - k, c); S.dot(x, y + k, c);
      }
    },
    steam(x, y, t, off, rise) { // 画面座標から立ち昇る湯気
      const a = ((t + off) % 24) / 24, by = y - a * rise, n = a < 0.15 || a > 0.8 ? 4 : 7;
      for (let k = 0; k < n; k++) {
        const sx = x + Math.sin(k * 0.7 + a * TAU) * 1.4;
        S.dot(sx, by - k, k < 2 || k > n - 3 ? "#a6acbe" : "#d4d9e4");
        if (k > 1 && k < n - 2) S.dot(sx + 1, by - k, "#a6acbe");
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
      const Q = p.pl;
      for (let i = 0; i < Q.length; i += 4) {
        const den = Q[i] * dx + Q[i + 1] * dy + Q[i + 2] * dz, num = Q[i + 3] - (Q[i] * ox + Q[i + 1] * oy + Q[i + 2] * oz);
        if (den > 1e-9) { const v = num / den; if (v < hi) { hi = v; bi = i; } }
        else if (den < -1e-9) { const v = num / den; if (v > lo) lo = v; }
        else if (num < 0) return false;
        if (hi < lo) return false;
      }
      if (bi < 0) return false;
      s = hi; hnx = Q[bi]; hny = Q[bi + 1]; hnz = Q[bi + 2];
    } else if (p.k === 1) {
      const q = p.q, ux = ox - q[0], uy = oy - q[1], kk = q[5], w0 = q[4] + kk * (oz - q[2]);
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, D2 = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * D2;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D2 = x * x + y * y + z * z - 1, D = B * B - A * D2;
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; posts = []; S.face(0);
    build(t, t / N * TAU, S);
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
            r = p.pat(hlx, hly, hlz, nz);
            if (r === null) continue;
            if (!r) r = p.mat;
          }
          dep[i] = dv; oid[i] = p.id;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (let i = 0; i < marks.length; i += 4) {
      const x = marks[i], y = marks[i + 1], j = y * size + x;
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2 || (col[j] && marks[i + 2] < dep[j])) continue;
      col[j] = lin[j] = marks[i + 3]; dep[j] = marks[i + 2];
    }
    // 立体どうしの境目（手前の部品の縁）に濃い線を入れ、外周に輪郭を付ける
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x, l = x > 0, r = x < size - 1, u = y > 0, d = y < size - 1;
        if (col[i]) {
          const z = dep[i] + 8;
          px[i] = (l && col[i - 1] && oid[i - 1] !== oid[i] && dep[i - 1] > z) || (r && col[i + 1] && oid[i + 1] !== oid[i] && dep[i + 1] > z) ||
            (u && col[i - size] && oid[i - size] !== oid[i] && dep[i - size] > z) || (d && col[i + size] && oid[i + size] !== oid[i] && dep[i + size] > z) ? lin[i] : col[i];
        } else {
          px[i] = (l && col[i - 1]) || (r && col[i + 1]) || (u && col[i - size]) || (d && col[i + size]) ? OUT : 0;
        }
      }
    }
    for (let i = 0; i < posts.length; i += 3) {
      const x = posts[i], y = posts[i + 1];
      if (x >= 1 && y >= 1 && x < size - 1 && y < size - 1) px[y * size + x] = posts[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 65;
  const glass = C("#d4d9e4", 0.34), glassD = C("#a6acbe"), jelly = C("#3a9a3c"), ube = C("#8e44a8"), ubeL = C("#bb70cc"), ice = C("#f6f7fb", 0.3), iceD = C("#d4d9e4", 0.4), bean = C("#d03d24"), corn = C("#ffd95a"), pink = C("#ff8fae"), white = C("#ffe8cc", 0.35), flan = C("#f2b632"), metal = C("#a6acbe", 0.5);

  function build(t, p, S) {
    const melt = t % 48;
    // 脚
    S.cyl(0, 0, 0, 2, 11, 10, glassD);
    S.cyl(0, 0, 2, 9, 3, 3, glass);
    // 中身の層（下→上）
    const R = z => 9 + (z - 9) / 27 * 6;
    function layer(z0, z1, mat, pat) { S.cyl(0, 0, z0, z1, R(z0), R(z1), mat, pat); }
    function chunks(list, step, z0) {
      return (x, y, z) => {
        const a = Math.floor((Math.atan2(y, x) * 14 + Math.floor((z - z0) / step) * 1.5 + 60) / 3.4);
        return list[(a + Math.floor((z - z0) / step) + 30) % list.length];
      };
    }
    const shine = (mat, pat) => (x, y, z) => {
      const a = Math.atan2(y, x);
      if (a > 1.62 && a < 1.86) return F("#ffffff");
      if (a > -0.3 && a < -0.18) return glass;
      return pat ? pat(x, y, z) : mat;
    };
    layer(9, 11, glass);
    layer(11, 19, bean, shine(bean, chunks([bean, corn, jelly, bean, white], 3, 11)));
    layer(19, 24, jelly, shine(jelly, chunks([jelly, pink, corn, C("#6cc444")], 2.6, 19)));
    layer(24, 31, ice, shine(ice, (x, y, z) => ((Math.round(x) * 5 + Math.round(y) * 3 + Math.round(z) * 7 + 200) % 9 === 0 ? iceD : ice)));
    layer(31, 34, white, shine(white));
    S.cyl(0, 0, 34, 36, R(34) + 0.6, R(36) + 0.6, glass);
    // 氷の山と芋アイス
    S.ell(0, 0, 36, 13.5, 13.5, 4.5, ice);
    S.ball(-8, 5, 37, 3.6, ice); S.ball(7, -7, 37, 3.6, ice); S.ball(8, 6, 37, 3.4, iceD);
    S.ell(-1, -1, 43, 8.8, 8.8, 7.6, ube, (x, y, z) => ((Math.round(x * 1.4) * 7 + Math.round(y * 1.4) * 3 + Math.round(z) * 5 + 200) % 13 === 0 ? ubeL : null || ube));
    for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; S.ball(-1 + Math.cos(a) * 8, -1 + Math.sin(a) * 8, 39, 2.4, ube); }
    S.ell(8, 3, 40, 4.6, 4.6, 3.4, flan);
    // とろける滴
    const d = melt < 36 ? melt / 4 : 9;
    S.chain([[8, -3, 39], [R(36) * 0.93, -R(36) * 0.38, 37], [R(31) * 0.95 + 0.6, -R(31) * 0.4, 36 - d]], 1.7, 1.5, ube);
    S.chain([[-4, 9, 40], [-R(36) * 0.36, R(36) * 0.95, 37], [-R(31) * 0.38, R(31) * 0.95 + 0.6, 36 - d * 0.8]], 1.7, 1.5, ubeL);
    if (melt >= 36) { const q = S.proj(R(28) * 0.95, -R(28) * 0.4, 27 - (melt - 36) * 1.1); S.dot(q[0] + 1, q[1], "#bb70cc"); S.dot(q[0] + 1, q[1] + 1, "#8e44a8"); }
    // 匙
    const s0 = G(8, -6), s1 = G(19, -6);
    S.chain([[s0[0], s0[1], 40], [s1[0], s1[1], 48]], 1.5, 1.5, metal);
    S.ell(s1[0] + 0.5, s1[1] - 0.5, 50, 3, 3, 4, metal);
    S.pt(s1[0], s1[1] + 3, 51, "#ffffff");
    S.pt(-3, 4, 49, "#ffffff"); S.pt(-3, 4, 49, "#ffffff", 2.5, -1, 1);
    if (t % 24 < 8) S.spark(t < 24 ? 14 : 66, t < 24 ? 24 : 42, t % 24 < 4 ? 2 : 1, "#eb6eff");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return halo_halo_iso;
}
]);
