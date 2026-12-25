window.pixelBatch("4421-iso",[
function(){
const ukai_fisher_iso = (() => {
  // 鵜匠　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 61;
  const robe = C("#3b3248"), robeL = C("#544a64"), straw = C("#d99a44"), strawD = C("#ad6a2e"), skin = C("#ffcfa2", 0.4), wood = C("#83461f"), iron = C("#74788f"), bird = C("#1c2f5c", 0.5), beak = C("#f2b632"), white = C("#f6f7fb", 0.3), sandal = C("#b98a5e"), sash = C("#4d63a6");

  function build(t, p, S) {
    const flame = Math.floor(t / 2) % 4;
    const nk = Math.sin(p * 2) * 4;
    const bob = t % 24 < 12 ? 0 : 1;
    const L = (a, b) => [b - a / 2, b + a / 2];
    K = 0.92;
    S.face(1);
    // かがり火
    const [fx, fy] = L(21, -5);
    for (const [dx, dy] of [[5, 0], [-4, 4], [-3, -5]]) S.chain([[fx, fy, 14], [fx + dx, fy + dy, 1]], 1.3, 1.1, wood);
    S.chain([[fx, fy, 2], [fx, fy, 28]], 1.6, 1.6, wood);
    S.cyl(fx, fy, 28, 36, 4.5, 7.5, iron, (x, y, z) => (z < 34.6 && Math.abs(Math.sin(Math.atan2(y - fy, x - fx) * 6)) < 0.45 ? F("#2a2233") : null || iron));
    const sw = [0, 2, -1.4, 1][flame], up = [0, 3, 1.4, 4][flame];
    S.ell(fx, fy, 38, 6, 6, 3.6, F("#e8781c"));
    S.cyl(fx, fy, 38, 46 + up, 5.4, 0.3, F("#f07014"));
    S.cyl(fx - 3 + sw * 0.4, fy - 1, 37, 45 - up * 0.6, 3, 0.2, F("#d03d24"));
    S.cyl(fx + 3, fy + 1 + sw * 0.4, 37, 47 - up * 0.4, 3, 0.2, F("#f07014"));
    S.cyl(fx + 2.6, fy + 2.6, 37.5, 43 + up * 0.6, 3.4, 0.3, F("#ffc265"));
    S.ell(fx + 3.4, fy + 3.4, 39, 2.4, 2.4, 2.8, F("#fff29c"));
    for (const [dx, o] of [[-4, 0], [4, 8], [0, 16]]) {
      const u = (t + o) % 24, q = S.proj(fx, fy, 46);
      if (u < 16) S.dot(q[0] + dx + Math.sin(u * 0.6) * 2, q[1] - u * 0.5, u < 8 ? "#ffd95a" : "#e8781c");
    }
    // 漁師
    const [mx, my] = L(1, -3);
    for (const s of [-1, 1]) {
      S.chain([[mx, my + s * 4.6, 15], [mx + 0.6, my + s * 5, 3]], 3.2, 2.4, robe);
      S.ell(mx + 3, my + s * 5, 1.6, 4.6, 2.8, 1.8, sandal);
    }
    S.cyl(mx, my, 17, 32 + bob, 8.6, 6.8, robe, (x, y, z) => (x > mx + 2 && Math.abs((y - my) - (z - 32) * 0.5) < 1.1 && z > 22 ? robeL : null || robe));
    S.cyl(mx, my, 18, 21, 9.2, 9, sash);
    // 腰みの
    const s0 = Math.sin(p * 2);
    S.cyl(mx, my, 6.5, 19, 12 + s0 * 0.4, 8.8, straw, (x, y, z) => {
      const k = Math.round((Math.atan2(y - my, x - mx) * 16) + s0 * (19 - z) * 0.12);
      if (z < 9.5 && (k & 1)) return null;
      return (k % 3 + 3) % 3 === 0 ? strawD : straw;
    });
    // 腕
    S.chain([[mx, my + 7.6, 29 + bob], [mx + 5, my + 10, 22], [mx + 11, my + 8, 24]], 3.6, 2.8, robe);
    S.ball(mx + 12, my + 8, 24.4, 2.8, skin);
    S.chain([[mx, my - 7.6, 29 + bob], [mx + 4, my - 10, 22], [mx + 10, my - 7, 24]], 3.6, 2.8, robe);
    S.ball(mx + 11, my - 7, 24.4, 2.8, skin);
    // 頭と頭巾
    const hz = 40 - bob;
    S.ball(mx + 1, my, hz, 9, skin);
    S.ell(mx - 0.6, my, hz + 2, 9.8, 10.2, 9, robe, (x, y, z) => (x > mx + 3.4 && z < hz + 4.6 ? null : z < hz + 6 && z > hz + 4.4 && x > mx ? sash : robe));
    S.chain([[mx - 7, my, hz + 7], [mx - 13, my, hz + 2], [mx - 14, my, hz - 7]], 4, 2.2, robeL);
    for (const [ex, ey] of [[8.4, 3.6], [8, -3.8]]) {
      S.eye(mx + 1 + ex, my + ey, hz + 0.4, t % 48 > 44);
      S.ln([mx + 1 + ex, my + ey - 1.6, hz + 3.2], [mx + 1 + ex, my + ey + 1.6, hz + 3], "#5c2e20", 4);
    }
    S.pt(mx + 9, my + 6, hz - 2.8, "#ff8fae", 4); S.pt(mx + 9, my - 6, hz - 2.8, "#ff8fae", 4);
    S.ln([mx + 10, my - 1.4, hz - 4], [mx + 10, my + 1.4, hz - 4], "#8f4c64", 4);
    // 鵜と手縄
    const [bx, by] = L(-18, 8);
    const nx = bx + 5, ny = by + nk;
    S.ell(bx - 2, by, 7, 8.6, 6, 6, bird);
    S.chain([[bx - 8, by, 8], [bx - 15, by - 2, 3]], 3, 1, bird);
    for (const s of [-1, 1]) S.chain([[bx - 1, by + s * 3, 2], [bx + 4, by + s * 3.4, 1]], 1.3, 1.2, beak);
    S.chain([[bx + 3, by, 9], [bx + 6, by + nk * 0.3, 14], [nx, ny, 18]], 2.8, 2.6, bird);
    S.ball(nx, ny, 19, 4, bird);
    S.ell(nx + 1.8, ny + nk * 0.12, 16.8, 2.8, 2.8, 2, white);
    S.chain([[nx + 3, ny + nk * 0.2, 18.6], [nx + 8, ny + nk * 0.7, 17], [nx + 9, ny + nk * 0.8, 15]], 1.6, 0.8, beak, null, 0.8);
    S.pt(nx + 2.4, ny + 3.2, 20.4, "#b4e668", 4); S.pt(nx + 2.4, ny + 3.2, 21.4, "#ffffff", 4);
    S.ln([mx + 12, my + 8, 23], [mx + 15, my + 14, 6], "#f7d595", 6);
    S.ln([mx + 12, my + 8, 23], [bx + 5, by + nk * 0.2, 12], "#f7d595", 6);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ukai_fisher_iso;
},
function(){
const gaucho_rider_iso = (() => {
  // 草原のガウチョ　12fps・48コマ（アイソメトリック立体）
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
  const jacket = C("#27559c"), jacketL = C("#3488cc"), shirt = C("#f6f7fb", 0.34), pants = C("#dcb481", 0.48), pantsD = C("#b98a5e"), boot = C("#70381f"), skin = C("#ffcfa2", 0.4), hair = C("#5c2e20"), belt = C("#83461f"), gold = C("#ffd95a", 0.45), red = C("#d03d24"), hat = C("#3b3248"), ball = C("#8a5a24"), grass = C("#3a9a3c"), grassL = C("#6cc444");

  function build(t, p, S) {
    const spin = p * 2;
    const bob = Math.round(Math.sin(spin) * 0.6);
    const sway = Math.sin(spin);
    K = 0.79;
    // 草
    for (const [a, b] of [[-23, 4], [24, 3], [-4, 12]]) {
      const [x, y] = G(a, b);
      for (const [dx, h] of [[-3, 6], [0, 9], [3, 5]]) { const [ex, ey] = G(dx, 0); S.cyl(x + ex, y + ey, 0, h, 1.6, 0.2, dx ? grass : grassL); }
    }
    S.face(1);
    // ブーツとボンバチャ
    for (const s of [-1, 1]) {
      S.chain([[0, s * 5.6, 9], [0.6, s * 6, 2.6]], 3.4, 3.2, boot);
      S.ell(3.4, s * 6, 2, 5, 3.2, 2.2, boot);
      S.ell(0, s * 5.4, 13, 5.4, 5.2, 6.4, pants, (x, y) => (Math.abs(y - s * 5.4) < 0.7 && x > 1 ? pantsD : null || pants));
    }
    // 上着と革帯
    S.cyl(0, 0, 17, 31 + bob, 8.6, 7.8, jacket, (x, y, z) => (x > 3 && Math.abs(y) < (z - 20) * 0.34 ? shirt : x > 3 && Math.abs(y) < (z - 20) * 0.34 + 1.2 ? jacketL : null || jacket));
    S.cyl(0, 0, 16, 21, 9.4, 9.4, belt, (x, y, z) => (z > 17.4 && z < 19.8 && (Math.round(Math.atan2(y, x) * 9) % 3 === 0) ? gold : null || belt));
    S.ell(9.4, 0, 18.6, 1.6, 3.2, 2.8, gold);
    // 左腕（腰）
    S.chain([[0, -8, 29 + bob], [2, -15, 23], [7, -8, 19]], 3.4, 2.6, jacket);
    S.ball(8, -7.4, 19, 2.8, skin);
    // 頭
    const hz = 41 + bob;
    S.ball(0, 0, hz, 9.6, skin, (x, y, z) => (x < 0 || (x < 3 && z > hz) ? hair : skin));
    for (const [ex, ey] of [[9, 4], [8.8, -3.8]]) {
      S.eye(ex + 0.4, ey, hz + 0.2, t % 48 > 44);
      S.ln([ex, ey - 1.8, hz + 3.6], [ex, ey + 1.8, hz + 3.6], "#5c2e20", 4);
    }
    S.chain([[8.4, -4.6, hz - 4.4], [10, -1.4, hz - 3], [10, 1.4, hz - 3], [8.4, 4.6, hz - 4.4]], 1.4, 1.4, hair, null, 0.9);
    // 赤い首巻き
    S.cyl(0, 0, 30 + bob, 34 + bob, 8.4, 6.4, red);
    S.chain([[7.6, 2, 31 + bob], [10, 3 + sway, 27 + bob], [10.4, 4 + sway * 1.6, 23 + bob]], 2.6, 1.2, red);
    // 平たい帽子
    S.cyl(-1.6, -1.6, hz + 7, hz + 9, 12.4, 12.4, hat);
    S.cyl(-1.6, -1.6, hz + 9, hz + 15.6, 7.8, 7, hat, (x, y, z) => (z < hz + 11.4 ? red : null || hat));
    // 右腕（振り上げ）と三つ玉
    const hx = 1 + Math.cos(spin) * 2, hy = 14 + Math.sin(spin) * 1.6, hh = 50 + bob;
    S.chain([[0, 8, 29 + bob], [2, 17, 35], [hx, hy, hh - 3]], 3.6, 2.6, jacket);
    S.ball(hx, hy, hh, 3.2, skin);
    for (let i = 0; i < 3; i++) {
      const a = spin + i * TAU / 3;
      const bx = Math.cos(a) * 19, by = Math.sin(a) * 19, bz = 57 + Math.sin(a * 2) * 0.6;
      const mid = [(hx + bx) / 2 + Math.sin(a) * 3, (hy + by) / 2 - Math.cos(a) * 3, (hh + bz) / 2 + 3];
      S.ln([hx, hy, hh + 2], mid, "#f7d595", 3); S.ln(mid, [bx, by, bz], "#f7d595", 3);
      S.ball(bx, by, bz, 3.6, ball);
      S.pt(bx + 2, by + 2, bz + 3, "#fbe9c4", 3);
      for (let k = 2; k < 6; k++) { const q = S.proj(Math.cos(a - k * 0.13) * 19, Math.sin(a - k * 0.13) * 19, bz); S.dot(q[0], q[1], k < 4 ? "#a6acbe" : "#74788f"); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return gaucho_rider_iso;
},
function(){
const ice_sculptor_iso = (() => {
  // 氷の彫刻家　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 60;
  const ice = C("#bfe6f8", 0.36), iceD = C("#7cc4e8", 0.45), iceL = C("#eafaff", 0.3), block = C("#8fd0ee", 0.45), coat = C("#c03040"), coatD = C("#8a2030"), fur = C("#fbe9c4", 0.34), skin = C("#ffcfa2", 0.4), pants = C("#2c3a70"), boot = C("#5c2e20"), glove = C("#83461f"), wood = C("#d99a44"), steel = C("#a6acbe", 0.5);

  function build(t, p, S) {
    const u = t % 12;
    const wind = u < 7 ? u / 7 : u < 9 ? 1 - (u - 6) / 2 : 0;
    const strike = u === 8 || u === 9;
    const bob = strike ? 1 : 0;
    const L = (a, b) => [b - a / 2, b + a / 2];
    K = 0.95;
    S.face(1);
    // 氷の台
    const [ix, iy] = L(-15, 3);
    S.box(ix, iy, 6, 9.5, 9.5, 6, block, (x, y, z, nz) => (nz > 0.5 ? (Math.max(Math.abs(x - ix), Math.abs(y - iy)) > 8 ? iceL : ice) : Math.abs((x - y - ix + iy) + (z - 6) * 1.4 - 3) < 1.1 ? iceL : null || block));
    // 白鳥の氷像
    S.ell(ix, iy, 18, 9, 7, 6.4, ice);
    S.chain([[ix - 7, iy, 19], [ix - 12, iy, 24]], 3.4, 1, iceD);
    for (const s of [-1, 1]) {
      S.ell(ix - 2, iy + s * 6.6, 21, 7.6, 2, 4.6, iceL, (x, y, z) => (((Math.round(x + z * 1.6) % 4) + 4) % 4 === 0 ? iceD : null || iceL));
      S.chain([[ix - 6, iy + s * 6.4, 23], [ix - 12, iy + s * 5, 30]], 2.4, 0.8, iceL);
    }
    S.chain([[ix + 6, iy, 20], [ix + 9, iy, 27], [ix + 4, iy, 32], [ix + 4, iy, 37], [ix + 7, iy, 39]], 3.4, 2.4, ice, null, 1.1);
    S.ball(ix + 7.6, iy, 39, 3.6, iceL);
    S.chain([[ix + 10, iy, 38.6], [ix + 15, iy, 36]], 1.8, 0.6, iceD, null, 0.8);
    S.pt(ix + 10, iy + 2.4, 40.4, "#27559c", 3.5); S.pt(ix + 8.6, iy + 3.2, 40.4, "#27559c", 3.5);
    // 彫刻家
    const [mx, my] = L(13, -3);
    for (const s of [-1, 1]) {
      S.chain([[mx, my + s * 4.4, 17], [mx + s, my + s * 5.4, 4]], 3.8, 3.2, pants);
      S.ell(mx + 2.6 + s, my + s * 5.4, 2.4, 5, 3.4, 2.6, boot);
    }
    // 奥の腕（木槌）
    const ax = mx + 8 - wind * 9, az = 27 + wind * 15, ay = my - 11;
    S.chain([[mx, my - 8, 31 + bob], [mx + 2 - wind * 5, my - 13, 24 + wind * 5], [ax, ay, az]], 3.8, 2.8, coatD);
    S.ball(ax, ay, az, 3.2, glove);
    S.chain([[ax, ay, az], [ax + 3 - wind * 2, ay + 1, az + 6]], 1.3, 1.3, wood);
    S.ell(ax + 4 - wind * 2.6, ay + 1.4, az + 8, 5, 3.2, 3, wood);
    // 防寒着
    S.cyl(mx, my, 14, 33 + bob, 11, 7.6, coat, (x, y, z) => (z < 17 ? fur : x > mx + 3 && Math.abs(y - my) < 0.8 ? fur : z > 21 && z < 22.6 ? coatD : null || coat));
    // 頭（毛皮つきフード）
    const hz = 42 - bob, hx = mx + 1;
    S.ell(hx - 2, my, hz + 0.6, 10.6, 11.2, 11, coat, (x, y, z) => (x > hx + 3.4 ? null : coat));
    for (let k = 0; k < 18; k++) {
      const a = k / 18 * TAU;
      S.ball(hx + 4.6, my + Math.cos(a) * 8.8, hz + Math.sin(a) * 8.8, 2.5, fur);
    }
    S.ball(hx + 0.6, my, hz, 8.2, skin);
    for (const [ex, ey] of [[8, 3.4], [8.2, -3.2]]) {
      S.eye(hx + ex + 1, my + ey, hz + 0.2, t % 48 > 44);
      S.ln([hx + ex + 0.6, my + ey - 1.6, hz + 3.2], [hx + ex + 0.6, my + ey + 1.6, hz + 3.6], "#5c2e20", 6);
    }
    S.pt(hx + 8.4, my + 5.6, hz - 2.6, "#ff8fae", 5); S.pt(hx + 8.4, my - 5, hz - 2.6, "#ff8fae", 5);
    S.ln([hx + 9, my - 1, hz - 3.6], [hx + 9, my + 1.4, hz - 3.6], "#8f4c64", 6);
    // 手前の腕とのみ
    const push = strike ? 2 : 0;
    const tip = [ix + 2, iy - 9, 25];
    const hand = [mx + 11 + push, my + 3 + push * 0.4, 25];
    S.chain([[mx, my + 8, 31 + bob], [mx + 2, my + 13, 22], hand], 3.8, 2.8, coat);
    S.ball(hand[0], hand[1], hand[2], 3.4, glove);
    S.chain([hand, [hand[0] + 7, hand[1] - 1, 25]], 1.4, 1, steel, null, 0.8);
    // 氷片
    const q = S.proj(hand[0] + 9, hand[1] - 1, 25);
    if (u >= 8) {
      const d = u - 7;
      for (const [vx, vy, c] of [[-1.5, -3, "#ffffff"], [0.5, -3.6, "#bfe6f8"], [2, -2, "#ffffff"], [-0.5, 2, "#bfe6f8"], [1.5, 1.6, "#62bdea"], [-2.6, -0.8, "#62bdea"]]) {
        const x = Math.round(q[0] + vx * d * 1.6), y = Math.round(q[1] + vy * d + d * d * 0.35);
        S.dot(x, y, c); S.dot(x + 1, y, c); S.dot(x, y + 1, "#62bdea"); S.dot(x + 1, y + 1, "#3488cc");
      }
      if (strike) S.spark(q[0], q[1], u === 8 ? 4 : 2, "#bfe6f8");
    }
    const s = [[13, 20], [9, 52], [34, 16], [71, 24]][Math.floor(t / 12)];
    if (u < 6) S.spark(s[0], s[1], u < 3 ? 2 : 1, "#62bdea");
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ice_sculptor_iso;
},
function(){
const astronomer_scholar_iso = (() => {
  // 天文学者　12fps・48コマ（アイソメトリック立体）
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
  const robe = C("#2c3a70"), robeD = C("#1c2450"), gold = C("#ffd95a", 0.45), skin = C("#ffcfa2", 0.4), beard = C("#eef0f8", 0.34), brass = C("#d99a44"), brassL = C("#ffd95a", 0.4), shoe = C("#70381f"), planet = C("#d6783a"), moon = C("#a6acbe", 0.45);

  function build(t, p, S) {
    const sway = Math.sin(p * 2) * 1.5;
    const bob = t % 24 < 12 ? 0 : 1;
    K = 0.86;
    S.face(1);
    // 軌道の点
    for (let k = 0; k < 40; k += 2) { const a = k / 40 * TAU; S.ln([Math.cos(a) * 20, Math.sin(a) * 20, 53], [Math.cos(a) * 20, Math.sin(a) * 20, 53], "#f2b632", 0); }
    // 靴と長衣
    for (const s of [-1, 1]) S.ell(7, s * 5, 2, 6, 3.4, 2.2, shoe);
    S.cyl(0, 0, 2.5, 31 + bob, 13, 6.8, robe, (x, y, z) => {
      if (z < 5) return gold;
      const a = Math.atan2(y, x + sway * (31 - z) / 40);
      if (Math.abs(a - 0.1) < 0.09) return gold;
      for (const [sa, sz] of [[0.6, 10], [-0.55, 16], [1.35, 20], [-0.3, 7], [1.9, 9], [0.5, 25], [-1.1, 9]]) {
        const dx = Math.abs(a - sa) * (13 - z * 0.2), dz = Math.abs(z - sz);
        if ((dx < 0.9 && dz < 2.6) || (dz < 0.9 && dx < 2.6)) return gold;
      }
      return robe;
    });
    S.cyl(0, 0, 18, 20.5, 9.8, 9.3, gold);
    // 頭
    const hz = 40 + bob;
    S.ball(0, 0, hz, 9.4, skin, (x, y, z) => (x < -1 || (x < 3 && z > hz + 2) ? beard : skin));
    // ひげ
    S.ell(7, 0, hz - 6.4, 4.6, 6.4, 4.4, beard);
    S.cyl(7.6, 0, hz - 15, hz - 7, 0.4, 4.4, beard);
    S.chain([[9, -4, hz - 3.6], [10.6, 0, hz - 2.6], [9, 4, hz - 3.6]], 1.6, 1.6, beard, null, 0.9);
    // 丸眼鏡
    for (const ey of [-4.2, 4.2]) {
      const c = S.proj(9.4, ey, hz + 0.8);
      for (const [i, j] of [[-1, -3], [0, -3], [1, -3], [-2, -2], [2, -2], [-3, -1], [3, -1], [-3, 0], [3, 0], [-3, 1], [3, 1], [-2, 2], [2, 2], [-1, 3], [0, 3], [1, 3]]) S.dot(c[0] + i, c[1] + j, "#c8881e");
      for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) S.dot(c[0] + i, c[1] + j, "#eafaff");
      for (let i = -1; i <= 1; i++) { S.dot(c[0] + i, c[1] - 2, "#eafaff"); S.dot(c[0] + i, c[1] + 2, "#bfe6f8"); }
      if (t % 48 > 44) { for (let i = -1; i <= 1; i++) S.dot(c[0] + i, c[1], "#251728"); }
      else { for (let j = -1; j <= 1; j++) { S.dot(c[0], c[1] + j, "#251728"); S.dot(c[0] - 1, c[1] + j, "#251728"); } S.dot(c[0] - 1, c[1] - 1, "#ffffff"); }
    }
    // 尖り帽子
    S.cyl(-1, 0, hz + 6, hz + 8.4, 13.4, 13.4, robeD);
    S.cyl(-1.4, 0, hz + 8.4, hz + 16, 8.6, 4.4, robe, (x, y, z) => (z < hz + 10.4 ? gold : null || robe));
    S.chain([[-1.4, 0, hz + 16], [-3, sway * 0.6, hz + 20], [-7, sway, hz + 22]], 4.2, 1, robe, null, 0.9);
    S.pt(4.4, 2.4, hz + 13, "#ffd95a", 4); S.pt(4.4, 2.4, hz + 13, "#ffd95a", 4, -1, 0); S.pt(4.4, 2.4, hz + 13, "#ffd95a", 4, 1, 0); S.pt(4.4, 2.4, hz + 13, "#ffd95a", 4, 0, -1); S.pt(4.4, 2.4, hz + 13, "#ffd95a", 4, 0, 1);
    // 真鍮の筒と手
    S.chain([[11, 8, hz - 3], [18, 9, hz]], 2.3, 2.5, brass, null, 0.8);
    S.chain([[18, 9, hz], [25, 10, hz + 3]], 3.2, 3.6, brass, (x) => (x > 23.6 ? brassL : null || brass), 0.8);
    S.ball(18, 9, hz, 3.3, brassL);
    S.ell(27, 10.3, hz + 3.8, 1.8, 2.6, 2.6, F("#62bdea"));
    S.chain([[0, 8, 29 + bob], [6, 14, 24], [15, 10, hz - 4]], 3.6, 2.8, robe);
    S.ball(16, 9.4, hz - 3, 3, skin);
    S.chain([[0, -8, 29 + bob], [6, -11, 25], [11, 2, hz - 8]], 3.6, 2.8, robe);
    S.ball(12, 4, hz - 8, 2.8, skin);
    // 巡る星と惑星
    ["planet", "star", "moon", "star"].forEach((type, i) => {
      const a = p + i * TAU / 4, x = Math.cos(a) * 20, y = Math.sin(a) * 20;
      if (type === "planet") {
        S.ball(x, y, 53, 4.4, planet, (lx, ly, lz) => (Math.abs(lz - 53) < 1 ? gold : null || planet));
        const q = S.proj(x, y, 53);
        for (const [dx, dy] of [[-7, 2], [-6, 2], [6, -2], [7, -2]]) S.dot(q[0] + dx, q[1] + dy, "#ffd95a");
      } else if (type === "moon") {
        S.ball(x, y, 53, 3.8, moon);
        S.pt(x + 2.2, y + 2.2, 54, "#74788f", 3); S.pt(x + 2.2, y + 2.2, 51.6, "#74788f", 3, 1, 0);
      } else {
        S.ball(x, y, 53, 2.4, gold);
        const q = S.proj(x, y, 53);
        for (let k = 2; k <= 4; k++) for (const [dx, dy] of [[-k, 0], [k, 0], [0, -k], [0, k]]) S.dot(q[0] + dx, q[1] + dy, k === 4 ? "#f2b632" : "#ffd95a");
        S.dot(q[0], q[1], "#ffffff");
      }
    });
    if (t % 16 < 8) S.spark(t % 48 < 16 ? 70 : t % 48 < 32 ? 9 : 66, t % 48 < 16 ? 36 : t % 48 < 32 ? 42 : 58, t % 16 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return astronomer_scholar_iso;
},
function(){
const tsuchinoko_iso = (() => {
  // ツチノコ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 53;
  const skin = C("#8a5a34"), skinD = C("#5c2e20"), skinL = C("#ad6a2e"), belly = C("#fbe9c4", 0.42), bellyD = C("#dcb481"), grass = C("#3a9a3c"), grassL = C("#6cc444"), stone = C("#a6acbe"), tongue = "#d03d24", cheek = "#ff8fae";

  function build(t, p, S) {
    const u = t % 24;
    const air = u >= 8 && u < 20 ? Math.sin((u - 8) / 12 * Math.PI) : 0;
    const h = air * 13;
    const sq = (u >= 5 && u < 8) || (u >= 20 && u < 22) ? 1.6 : 0;
    const wig = Math.sin(p * 4) * (air ? 1.4 : 3);
    const flick = u < 4 || (u >= 12 && u < 16);
    K = 0.88;
    // 草
    for (const [a, b] of [[-27, 6], [21, -9], [27, 9], [-2, 20]]) {
      const [x, y] = G(a, b);
      for (const [dx, hh] of [[-3, 5], [0, 8], [3, 6]]) { const [ex, ey] = G(dx, 0); S.cyl(x + ex, y + ey, 0, hh, 1.6, 0.2, dx ? grass : grassL); }
    }
    { const [x, y] = G(-17, 17); S.ell(x, y, 0.8, 2.4, 2.4, 1.4, stone); }
    S.face(1);
    const scale = (x, y, z) => {
      if (z < h + 7.6) return ((Math.round(x) % 4) + 4) % 4 === 0 ? bellyD : belly;
      for (const sx of [-12, -1, 9]) if (Math.hypot((x - sx) / 4.2, y / 7) < 1 && z > h + 17) return skinD;
      const a = Math.round((x + y * 0.3) / 2.6), b = Math.round((z - h + y * 0.4) / 2.6);
      return ((a + b * 2) % 5 + 5) % 5 === 0 ? skinD : skin;
    };
    // 短い尾
    S.chain([[-19, 0, 9 + h], [-25, wig * 0.6, 9 + h], [-28, wig * 1.4, 14 + h], [-31, wig * 2, 20 + h]], 4.4, 1, skin, scale, 1.2);
    // ふくれた胴
    for (const [x, y, rx, ry, rz] of [[-14, wig * 0.3, 9, 9, 8.6], [-5, wig * 0.7, 11, 12.6, 11.4], [4, wig * 0.2, 11, 12, 11], [11, -wig * 0.3, 8, 9.4, 9.4]]) {
      S.ell(x, y, h + rz - sq * 0.7 + 0.6, rx + sq * 0.4, ry + sq, rz - sq, skin, scale);
    }
    // 頭
    const hy = -wig * 0.5, hz = h + 17 - sq * 1.6 + air * 2;
    S.ell(17, hy, hz, 10, 10.6 + sq * 0.4, 8.6 - sq * 0.4, skin, (x, y, z) => (z < hz - 2.6 ? belly : Math.hypot((x - 14) / 5, (y - hy) / 4) < 1 && z > hz + 5 ? skinD : null || skin));
    for (const [ex, ey] of [[6.4, 7.4], [9, -3.6]]) {
      S.ball(17 + ex - 0.6, hy + ey, hz + 2.4, 3, skinL);
      const x = 17 + ex + 2, y = hy + ey, z = hz + 2.6;
      if (u >= 8 && u < 18) {
        for (const [i, j] of [[-2, 1], [-1, 0], [0, -1], [1, 0], [2, 1]]) S.pt(x, y, z, "#251728", 3.5, i, j);
      } else {
        for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) S.pt(x, y, z, "#251728", 3.5, i, j);
        S.pt(x, y, z, "#251728", 3.5, 0, 2); S.pt(x, y, z, "#251728", 3.5, 0, -2);
        S.pt(x, y, z, "#ffffff", 3.6, -1, -1); S.pt(x, y, z, "#ffffff", 3.6, 0, -1);
      }
      S.pt(17 + ex + 1, hy + ey + (ey > 0 ? 1.6 : -2.4), hz - 1.6, cheek, 4); S.pt(17 + ex + 1, hy + ey + (ey > 0 ? 1.6 : -2.4), hz - 1.6, cheek, 4, 1, 0);
    }
    S.pt(27.4, hy + 1.8, hz + 0.6, "#3a1c1a", 4); S.pt(27.4, hy - 1.8, hz + 0.6, "#3a1c1a", 4);
    S.ln([26.6, hy - 4.6, hz - 2], [27.4, hy, hz - 3.4], "#3a1c1a", 4); S.ln([27.4, hy, hz - 3.4], [26.6, hy + 4.6, hz - 2], "#3a1c1a", 4);
    if (flick) {
      const a = [27, hy, hz - 3.8], b = [31, hy, hz - 8.4];
      S.ln(a, b, tongue, 6); S.ln([a[0], a[1] + 1, a[2]], [b[0], b[1] + 1, b[2]], tongue, 6);
      S.ln(b, [34, hy + 3, hz - 10], tongue, 6); S.ln(b, [34, hy - 3, hz - 10], tongue, 6);
    }
    if (u >= 20 || u < 2) {
      const d = u >= 20 ? u - 20 : u + 4;
      for (const s of [-1, 1]) { const x = 40 + s * (25 + d), y = 62 - d / 2; S.dot(x, y, "#a6acbe"); S.dot(x + s, y, "#d4d9e4"); S.dot(x - s * 2, y + 2, "#a6acbe"); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tsuchinoko_iso;
},
function(){
const amabie_iso = (() => {
  // アマビエ　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 38.2, OY = 60, K = 0.9;
  const pink = ramp("#ec6e9c"), blue = ramp("#3a7bd5"), teal = ramp("#22b0a4"), tealHi = ramp("#5fe0c4"), tealDk = ramp("#137a7e");
  const skin = ramp("#f4e4c6", 0.4), beak = ramp("#e8a52a"), sea = ramp("#3a7bd5"), foam = ramp("#b8e6ff", 0.35);
  const ink = flat("#251728"), white = flat("#ffffff"), cheek = flat("#ff9dba"), gold = flat("#fff29a");

  function build(t, S) {
    const ph = t * TAU / N, glow = Math.sin(ph * 2);
    // 波の台
    S.cyl(0, 0, 0, 4, 22, 22, sea, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return z > 2.6 ? foam : sea;
      const r = Math.hypot(x, y);
      return Math.sin(r * 0.85 - ph * 2) > 0.7 ? foam : sea;
    });
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 + 0.2, h = 1.6 + 1.2 * Math.sin(ph * 2 + k * 2.1);
      S.ell(Math.cos(a) * 20, Math.sin(a) * 20, 3.5, 3.4, 3.4, h + 1, sea, (x, y, z) => (z > 4.2 ? foam : sea));
    }
    S.xf(Rz(-0.4));
    // 三つの尾びれ
    const tails = [[-15, 7], [0, 17], [15, 5]];
    tails.forEach(([tx, ty], k) => {
      const sw = Math.sin(ph + k * 2.1) * 2.5;
      const tip = [tx + sw, ty, 8 + Math.abs(sw) * 0.5];
      S.chain([[tx * 0.2, ty * 0.2, 11], [tx * 0.65, ty * 0.65, 6.5], tip], 4, 2.2, teal, null, 2);
      const d = Math.hypot(tx, ty) || 1, ux = tx / d, uy = ty / d;
      for (const s of [-1, 1]) {
        S.rod(tip, [tip[0] + ux * 4 - uy * s * 5, tip[1] + uy * 4 + ux * s * 5, tip[2] + 3], 2.4, 0.4, tealHi);
      }
    });
    // 後ろ髪（桃色と水色の長い房）
    const locks = [[-1, -9, 3], [-1, -10, -6], [1, 9, 3], [1, 10, -6], [-1, -4, -9], [1, 4, -9]];
    locks.forEach(([sg, x, y], k) => {
      const w = Math.sin(ph + k * 1.7) * 1.6;
      const m = sg < 0 ? pink : blue;
      S.chain([[x * 0.55, y * 0.4 - 1, 41], [x * 1.25, y, 29], [x * 1.3 + w, y + w * 0.5, 17], [x * 1.55 + w * 1.6, y + 2, 9]], 4.6, 1.8, m, null, 2.2);
    });
    // 鱗の胴体
    S.ell(0, 0, 18, 9.5, 8.5, 12, teal, (x, y, z) => {
      const row = Math.floor(z / 3), a = Math.atan2(y, x) * 9 + (row & 1) * 3;
      const lx = ((a % 6) + 6) % 6, lz = ((z % 3) + 3) % 3;
      if (lz < 0.9 && lx > 0.8 && lx < 5) return tealDk;
      if (glow > 0.3 && Math.abs(z - 18 - glow * 5) < 3.5) return tealHi;
      return teal;
    });
    // 頭と顔
    const blink = t >= 40 && t <= 42;
    S.ell(0, 1, 34, 10, 9.5, 9.5, skin);
    // 髪の頭頂（顔の部分は開ける）
    S.ell(0, 0, 35.5, 11.6, 11, 10.6, pink, (x, y, z) => {
      if (y > 2.5 && z < 40.5 + Math.abs(x) * -0.18 && Math.abs(x) < 9.2) return null;
      return x + Math.sin(z * 0.5) * 0.8 < 0 ? pink : blue;
    });
    for (const sx of [-4.2, 4.2]) {
      if (blink) S.wire([[sx - 2, 10.6, 35], [sx + 2, 10.6, 35]], ink, 4);
      else {
        S.ell(sx, 9.4, 35, 2.5, 1.6, 2.8, ink);
        S.dot([sx - 0.5, 11.2, 36], white, 4);
        S.dot([sx + 0.5, 11.2, 36], white, 4);
        S.dot([sx, 11.2, 34], blue, 4);
      }
      S.dot([sx * 1.55, 9, 31], cheek, 4); S.dot([sx * 1.55 + 1, 9, 31], cheek, 4);
    }
    S.rod([0, 8.6, 31.5], [0, 17, 28.5], 3.6, 0.6, beak);
    S.rod([0, 8.4, 29], [0, 13, 26.6], 2.4, 0.5, beak);
    S.xf(null);
    for (let k = 0; k < 4; k++) {
      const a = (t + k * 12) % 24;
      if (a < 10) S.spark([[-25, 6, 30], [20, -14, 34], [6, 22, 22], [-4, -20, 46]][k], a > 2 && a < 7 ? 2 : 1, k % 2 ? gold : tealHi);
    }
    if (glow > 0.4) S.spark([2, 10, 20], 1, tealHi);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return amabie_iso;
},
function(){
const raiju_beast_iso = (() => {
  // 雷獣　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 41.4, OY = 58.8, K = 0.9;
  const fur = ramp("#b8e6ff", 0.45), furHi = ramp("#eef2fa", 0.35), furDk = ramp("#62b4ee"), cloud = ramp("#584a72", 0.6), cloudHi = ramp("#7c6e98", 0.55);
  const claw = ramp("#ffd04a"), ink = flat("#251728"), bolt = flat("#fff29a"), boltDk = flat("#e8a52a"), eye = flat("#ffd04a"), white = flat("#ffffff"), red = flat("#a3162a");

  function build(t, S) {
    const ph = t * TAU / N, sn = Math.sin(ph * 2), bob = Math.sin(ph) * 1.4, flick = t % 8 < 4;
    // 黒雲
    const puffs = [[-13, -3, 3, 9], [-4, 7, 3, 9], [8, 6, 3, 9], [15, -4, 3, 8], [2, -7, 3, 10], [-13, 8, 2, 6], [18, 7, 2, 6], [2, 1, 2, 11]];
    puffs.forEach(([x, y, z, r], k) => {
      const d = Math.sin(ph + k) * 0.8;
      S.ell(x + d, y, z, r, r, r * 0.62, cloud, (lx, ly, lz) => (lz > z + r * 0.4 ? cloudHi : cloud));
    });
    const Z = 7 + bob;
    S.xf(Rz(0.55));
    // 二股の尾
    for (const s of [-1, 1]) {
      const w = sn * 2.4 * s;
      S.chain([[-10, s * 2, Z + 12], [-17, s * 5, Z + 16], [-19 + w, s * 8, Z + 22], [-15 + w * 1.4, s * 9, Z + 28]], 4.2, 0.8, fur,
        (x, y, z) => (z > Z + 23 ? furHi : fur), 1.7);
      S.rod([-18 + w, s * 8, Z + 22], [-23 + w, s * 9, Z + 27], 2.4, 0, furDk);
    }
    // 脚と爪
    for (const [x, y] of [[-8, -5], [7, -5], [-7, 6], [10, 6]]) {
      S.rod([x - 1, y * 0.8, Z + 11], [x + 2, y, Z + 1], 3.4, 2.4, y < 0 ? furDk : fur);
      S.ell(x + 3, y, Z + 0.6, 3.4, 2.8, 2, furHi);
      for (const o of [-1.6, 0.6]) S.rod([x + 5.4, y + o, Z + 0.8], [x + 8, y + o, Z - 1.2], 1, 0.2, claw);
    }
    // 胴体と逆立つ毛
    S.ell(0, 0, Z + 12, 12.5, 7.6, 7.4, fur, (x, y, z) => (z < Z + 9 ? furHi : fur));
    for (let k = 0; k < 5; k++) {
      const x = -9 + k * 4.6, h = 7 + ((k + Math.floor(t / 4)) % 2) * 2.4;
      S.rod([x - 2, -1.5, Z + 17], [x - 5.5, -2, Z + 16 + h], 2.8, 0, furDk);
      S.rod([x - 1, 3.5, Z + 16], [x - 4, 6, Z + 14 + h * 0.8], 2.2, 0, furHi);
    }
    // 頭
    const hz = Z + 21;
    for (const s of [-1, 1]) {
      S.rod([11, s * 5, hz + 4], [8, s * 9.5, hz + 14], 3.4, 0, fur);
      S.rod([12, s * 5.4, hz + 5], [10.2, s * 8.4, hz + 11], 1.6, 0, furDk);
      S.rod([11, s * 6, hz - 1], [8, s * 13.5, hz - 4], 3.4, 0, furHi);
    }
    S.ell(13, 0, hz, 8.4, 8.4, 7.6, fur);
    S.rod([12, 0, hz + 5], [7, 0, hz + 13], 2.6, 0, furHi);
    S.ell(19.5, 0, hz - 3, 4.4, 4.6, 3.2, furHi);
    S.ell(23.6, 0, hz - 1.6, 1.3, 1.8, 1.2, ink);
    S.wire([[22.6, -2.6, hz - 4.6], [24, 0, hz - 4], [22.6, 2.6, hz - 4.6]], red, 3);
    S.dot([23, 2, hz - 5.6], white, 3); S.dot([23, -2, hz - 5.6], white, 3);
    for (const s of [-1, 1]) {
      S.ell(19.8, s * 4.2, hz + 1.4, 2, 2.4, 2.4, claw, () => eye);
      S.wire([[21.9, s * 4.2, hz + 3], [21.9, s * 4.2, hz]], ink, 3);
      S.dot([21.6, s * 4.9, hz + 2.6], white, 4);
      S.wire([[20.6, s * 1.8, hz + 4], [19.4, s * 6.4, hz + 5.6]], cloud, 4);
    }
    // 体と雲を走る稲妻
    const zap = pts => { S.wire(pts, bolt, 6); S.wire(pts.map(p => [p[0], p[1], p[2] - 1]), boltDk, 5.5); };
    if (flick) {
      zap([[-9, 8, Z + 17], [-4, 8.6, Z + 11], [-1, 8.4, Z + 15], [5, 8, Z + 8]]);
      zap([[-18, 9, 9], [-11, 12, 4], [-9, 13, 8], [-3, 16, 3]]);
    } else {
      zap([[-3, 8.6, Z + 19], [3, 8.6, Z + 12], [5, 8, Z + 16], [10, 8, Z + 11]]);
      zap([[8, 15, 8], [13, 12, 3], [15, 11, 7], [21, 8, 2]]);
    }
    S.xf(null);
    const big = t % 12 < 6 ? 3 : 2;
    S.spark([-14 + sn * 3, 9, Z + 37], big, claw);
    S.spark([-15 - sn * 2, -10, Z + 34], 5 - big, claw);
    if (t % 16 < 5) S.wire([[-2, -10, Z + 38], [2, -10, Z + 33], [0, -10, Z + 32], [4, -10, Z + 27]], bolt, 30);
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return raiju_beast_iso;
},
function(){
const ouroboros_iso = (() => {
  // ウロボロス　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 40, OY = 40, K = 0.806;
  const green = ramp("#2f9a52"), greenHi = ramp("#62c45a"), greenDk = ramp("#1d6b46"), belly = ramp("#ffd04a", 0.45), fin = ramp("#e8a52a");
  const mouth = flat("#6e0f1e"), ink = flat("#251728"), red = flat("#ec3d3c"), white = flat("#ffffff"), gold = flat("#fff29a");

  function build(t, S) {
    const ph = t * TAU / N, a0 = ph, R = 22, gap = TAU - 0.5;
    // 輪は XZ 平面に立て、角度 a は頭の位置。回転すると全体が回る
    const P = (a, r, y) => [Math.cos(a) * r, y || 0, -Math.sin(a) * r];
    // 胴の輪（尾へ向かって細くなる）
    const steps = 54;
    for (let k = 0; k <= steps; k++) {
      const rel = gap * k / steps, a = a0 + rel;
      const w = rel > 3.8 ? 6 - (rel - 3.8) / (gap - 3.8) * 3.8 : 6;
      const c = P(a, R);
      const wave = Math.cos(rel * 2 - ph * 3) > 0.8;
      S.ell(c[0], c[1], c[2], w, w, w, green, (x, y, z) => {
        const rx = c[0] / R, rz = c[2] / R;
        const v = ((x - c[0]) * rx + (z - c[2]) * rz) / w;
        if (v < -0.45) return Math.floor(rel * 8) % 2 ? belly : fin;
        const sc = (((rel * 6.5 + (y > 2 ? 0.5 : 0)) % 1) + 1) % 1;
        if (sc < 0.24) return greenDk;
        return wave ? greenHi : green;
      });
    }
    // 金の背びれ
    for (let k = 0; k < 10; k++) {
      const rel = 0.7 + k * 0.48, a = a0 + rel;
      const w = rel > 3.8 ? 6 - (rel - 3.8) / (gap - 3.8) * 3.8 : 6;
      S.rod(P(a, R + w - 1.5), P(a + 0.12, R + w * 1.75), w * 0.45, 0, fin);
    }
    // 頭（尾をくわえる）
    const q = (u, v, y) => {
      const c = P(a0, R + v), tx = Math.sin(a0), tz = Math.cos(a0);
      return [c[0] + tx * u, y || 0, c[2] + tz * u];
    };
    // くわえた尾の先
    S.chain([P(a0 - 0.5, R), P(a0 - 0.24, R), P(a0, R)], 2.8, 1.4, greenHi, null, 1.6);
    for (const s of [-1, 1]) S.rod(q(-3, 5, s * 3), q(-13, 11, s * 6), 2.2, 0, fin);
    const h = q(-2, 1, 0);
    S.ell(h[0], h[1], h[2], 7.6, 7.6, 7.6, greenHi);
    S.chain([q(0, 3.5), q(5, 4), q(9, 4)], 4.6, 3, greenHi, null, 1.5);
    S.chain([q(-1, -3), q(4, -5), q(8, -5.6)], 3.2, 2, green, null, 1.4);
    S.wire([q(2, 0.4, 6), q(9, 0.4, 4)], mouth, 8);
    for (const [u, v] of [[9, 0.6], [6, 0], [8, -2.6], [5, -2.6]]) S.dot(q(u, v, 4), white, 9);
    const e = q(0, 4, 7);
    S.ell(e[0], e[1], e[2], 2.8, 1.8, 2.8, belly);
    S.stamp(q(0, 4, 8), ["rwr", "rkr", "rkr"], { r: red, k: ink, w: white }, 6);
    S.dot(q(9, 6, 3), ink, 8);
    for (let k = 0; k < 3; k++) {
      const s = (t + k * 16) % 48;
      if (s < 12) S.spark([[0, 0, 0], [-5, 0, -6], [6, 0, 4]][k], s > 3 && s < 9 ? 2 : 1, fin);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return ouroboros_iso;
},
function(){
const shoe_shaped_house_iso = (() => {
  // 長靴の家　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 44.2, OY = 64, K = 0.799;
  const leather = ramp("#955530"), leatherHi = ramp("#bd7a44"), leatherDk = ramp("#6e3a22"), sole = ramp("#4a2418", 0.4);
  const roof = ramp("#d02432"), roofDk = ramp("#a3162a"), wood = ramp("#e8a52a"), woodDk = ramp("#b8741a"), trim = ramp("#fbf0d8", 0.4);
  const brick = ramp("#a85a48"), smoke = ramp("#c6cee0", 0.3);

  function build(t, S) {
    const ph = t * TAU / N, sway = Math.sin(ph) * 2, lit = Math.sin(ph * 2) > -0.3;
    const pane = lit ? flat("#fff29a") : flat("#ffd04a"), paneDk = lit ? flat("#ffd04a") : flat("#e8a52a");
    const glass = (cx, cz, r) => (x, y, z, nx, ny, nz) => {
      const u = x - cx, w = z - cz, d = Math.hypot(u, w);
      if (d > r) return trim;
      if (Math.abs(u) < 0.6 || Math.abs(w) < 0.6) return leatherDk;
      return u + w < 0 ? paneDk : pane;
    };
    // 靴底（縫い目の帯つき）
    const welt = (x, y, z) => (z > 2.6 ? trim : sole);
    S.box(-8, 0, 1.8, 17, 10.4, 1.8, sole, welt);
    S.cyl(-25, 0, 0, 3.6, 10.4, 10.4, sole, welt);
    S.box(8, 0, 2.4, 7.6, 11, 2.4, sole);
    // 丸いつま先と甲
    const skin = (x, y, z) => (z < 6 ? leatherDk : leather);
    S.ell(-23, 0, 8, 12, 9.6, 9.6, leather, (x, y, z) => (z < 3.4 ? null : x < -27 && z > 9 ? leatherHi : Math.abs(x + 23) < 0.8 ? leatherDk : skin(x, y, z)));
    S.box(-13, 0, 8.5, 9, 9.2, 5, leather, skin);
    S.fpr(-8.6, 8.6, [[-21, 12], [-3, 12], [-3, 28]], leather);
    // 甲の編み上げ紐
    const slope = x => 12.6 + (x + 21) * 0.89;
    for (let x = -19; x <= -9; x += 5) {
      S.rod([x, -6, slope(x)], [x + 4, 6, slope(x + 4)], 0.9, 0.9, trim);
      S.rod([x + 4, -6, slope(x + 4)], [x, 6, slope(x)], 0.9, 0.9, trim);
      for (const y of [-6.4, 6.4]) S.ell(x, y, slope(x), 1.5, 1.5, 1.5, wood);
    }
    // 履き口まで伸びる胴
    S.vpr(3, 42, [[-5, -6], [-1, -10], [11, -10], [15, -6], [15, 6], [11, 10], [-1, 10], [-5, 6]], leather, (x, y, z) => (z < 7 || z > 38 ? leatherDk : leather));
    S.vpr(40, 43, [[-6, -7], [-2, -11], [12, -11], [16, -7], [16, 7], [12, 11], [-2, 11], [-6, 7]], leatherHi);
    // 赤い三角屋根
    const tile = (x, y, z) => {
      const row = Math.floor(z / 3.5), k = (((x + y + (row & 1) * 3) % 6) + 6) % 6;
      return ((z % 3.5) + 3.5) % 3.5 < 0.9 || k < 0.9 ? roofDk : roof;
    };
    S.fpr(-12, 12, [[-8, 43], [18, 43], [5, 57]], roof, (x, y, z, nx, ny, nz) => (ny > 0.9 ? (z < 45 || 1 - Math.abs(x - 5) / 13 - (z - 43) / 14 < 0.14 ? roofDk : trim) : tile(x, y, z)));
    S.fpr(11.9, 12.7, [[2, 45], [8, 45], [8, 50], [2, 50]], trim, glass(5, 47.5, 2.6));
    // 煙突
    S.box(13, -5, 52, 3, 3, 7, brick, (x, y, z) => (z % 3 < 0.8 ? leatherDk : brick));
    S.box(13, -5, 59.6, 4, 4, 1.2, smoke);
    // 窓と扉
    S.ell(8, 9.4, 30, 5.6, 1.4, 5.6, trim, glass(8, 30, 4.2));
    S.ell(-19, 9.2, 9, 4.2, 1.6, 4.2, trim, glass(-19, 9, 3));
    S.fpr(9.4, 10.6, [[3, 3], [13, 3], [13, 14], [11, 17], [8, 18], [5, 17], [3, 14]], wood,
      (x, y, z) => (x < 4.2 || x > 11.8 || z > 16 ? trim : Math.abs(x - 8) < 0.7 ? woodDk : wood));
    S.ell(10.6, 11, 9, 1.1, 0.8, 1.1, flat("#fff29a"));
    // ほどけて揺れる紐の先
    S.chain([[-4, 8, 27], [-4, 12, 30], [0, 11.5, 33], [-4, 8, 27]], 0.9, 0.9, trim, null, 1);
    S.chain([[-4, 9, 27], [-6, 12, 21], [-5 + sway, 13, 14]], 1, 1, trim, null, 1);
    S.chain([[-4, 9, 27], [-9, 12, 22], [-11 + sway, 13, 17]], 1, 1, trim, null, 1);
    // 煙
    for (let k = 0; k < 3; k++) {
      const s = ((t + k * 16) % 48) / 48;
      const r = 2 + s * 2;
      S.ell(13 - s * 9 + Math.sin(s * 6) * 1.6, -5, 63 + s * 5, r, r, r * 0.85, smoke);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return shoe_shaped_house_iso;
},
function(){
const open_air_music_shell_iso = (() => {
  // 野外音楽堂　12fps・48コマ（アイソメトリック立体）
  // 2:1アイソメ投影。画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  // X＝右手前、Y＝左手前、Z＝上。
  const size = 80, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const col = new Uint32Array(size * size), lin = new Uint32Array(size * size);
  const dep = new Float32Array(size * size), oid = new Int16Array(size * size);

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  // 基準色から5段階（暗→明）の色の階段を作る。影は紫寄り・光は暖色寄り
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.55, D = [36, 20, 52], L = [255, 246, 218];
    return [mix(b, D, d), mix(b, D, d * 0.5), b, mix(b, L, 0.26), mix(b, L, 0.58)].map(pack);
  }
  function flat(h) { const c = pack(rgb(h)); return [c, c, c, c, c]; }
  const OUT = pack([37, 23, 40]);

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }
  function mv(M, p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
  function mm(A, B) {
    const o = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) o.push(A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]);
    return o;
  }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], curM = null, curT = null;
  function world(p) {
    if (!curM) return p;
    const q = mv(curM, p);
    return [q[0] + curT[0], q[1] + curT[1], q[2] + curT[2]];
  }
  function screen(p) {
    const w = world(p);
    return [Math.round(OX + K * (w[0] - w[1])), Math.round(OY + K * ((w[0] + w[1]) * 0.5 - w[2])), w[0] + w[1] + w[2]];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.id = prims.length + 1; o.bc = world(o.c);
    prims.push(o);
  }
  function prism(pts, axis, a0, a1, mat, pat) { // 凸多角形を1軸方向に押し出す
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const list = area < 0 ? pts.slice().reverse() : pts;
    const I = axis === 0 ? 1 : 0, J = axis === 2 ? 1 : 2, pl = [];
    for (let i = 0; i < list.length; i++) {
      const p = list[i], q = list[(i + 1) % list.length], ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const n = [0, 0, 0, 0];
      n[I] = ey / l; n[J] = -ex / l; n[3] = n[I] * p[0] + n[J] * p[1];
      pl.push(...n);
    }
    const hi = [0, 0, 0, a1], lo = [0, 0, 0, -a0];
    hi[axis] = 1; lo[axis] = -1;
    pl.push(...hi, ...lo);
    const min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    for (const p of list) {
      for (const a of [a0, a1]) {
        const v = [0, 0, 0]; v[axis] = a; v[I] = p[0]; v[J] = p[1];
        for (let k = 0; k < 3; k++) { min[k] = Math.min(min[k], v[k]); max[k] = Math.max(max[k], v[k]); }
      }
    }
    add(0, { pl, c: [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2], r: Math.hypot(max[0] - min[0], max[1] - min[1], max[2] - min[2]) / 2, mat, pat });
  }

  const S = {
    // 以降の部品を pivot を中心に回し、move だけ平行移動する。引数なしで解除
    xf(M, pivot, move) {
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0], q = mv(M, p);
      curM = M; curT = [p[0] - q[0] + v[0], p[1] - q[1] + v[1], p[2] - q[2] + v[2]];
    },
    box(cx, cy, cz, hx, hy, hz, mat, pat) {
      const pl = [1, 0, 0, cx + hx, -1, 0, 0, hx - cx, 0, 1, 0, cy + hy, 0, -1, 0, hy - cy, 0, 0, 1, cz + hz, 0, 0, -1, hz - cz];
      add(0, { pl, c: [cx, cy, cz], r: Math.hypot(hx, hy, hz), mat, pat });
    },
    xpr(x0, x1, pts, mat, pat) { prism(pts, 0, x0, x1, mat, pat); }, // pts は yz
    fpr(y0, y1, pts, mat, pat) { prism(pts, 1, y0, y1, mat, pat); }, // pts は xz
    vpr(z0, z1, pts, mat, pat) { prism(pts, 2, z0, z1, mat, pat); }, // pts は xy
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) { // 円柱・円すい台
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) {
      add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat });
    },
    rod(a, b, r0, r1, mat, pat) { // 2点を結ぶ円柱・円すい
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len = Math.hypot(d[0], d[1], d[2]) || 1;
      const w = [d[0] / len, d[1] / len, d[2] / len], h = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      let u = [h[1] * w[2] - h[2] * w[1], h[2] * w[0] - h[0] * w[2], h[0] * w[1] - h[1] * w[0]];
      const l = Math.hypot(u[0], u[1], u[2]); u = [u[0] / l, u[1] / l, u[2] / l];
      const v = [w[1] * u[2] - w[2] * u[1], w[2] * u[0] - w[0] * u[2], w[0] * u[1] - w[1] * u[0]];
      const M = [u[0], v[0], w[0], u[1], v[1], w[1], u[2], v[2], w[2]];
      const oM = curM, oT = curT, t = world(a);
      curM = oM ? mm(oM, M) : M; curT = t;
      S.cyl(0, 0, 0, len, r0, r1, mat, pat);
      curM = oM; curT = oT;
    },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・尾・輪）
      const seg = []; let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, r0 * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    wire(pts, c, bias) { // 1ドット幅の線（手前の立体には隠れる）
      for (let i = 1; i < pts.length; i++) {
        const a = screen(pts[i - 1]), b = screen(pts[i]), n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let j = 0; j <= n; j++) {
          const k = j / n;
          marks.push([Math.round(a[0] + (b[0] - a[0]) * k), Math.round(a[1] + (b[1] - a[1]) * k), a[2] + (b[2] - a[2]) * k + (bias === undefined ? 1.5 : bias), c[2]]);
        }
      }
    },
    dot(p, c, bias) { const s = screen(p); marks.push([s[0], s[1], s[2] + (bias === undefined ? 1.5 : bias), c[2]]); },
    stamp(p, rows, pal, bias) { // 小さなドット絵を立体上の位置に置く
      const s = screen(p), h = rows.length, w = rows[0].length, d = s[2] + (bias === undefined ? 1.5 : bias);
      for (let j = 0; j < h; j++) {
        for (let i = 0; i < w; i++) {
          const ch = rows[j][i];
          if (ch !== ".") marks.push([s[0] - (w >> 1) + i, s[1] - (h >> 1) + j, d, pal[ch][2]]);
        }
      }
    },
    spark(p, r, c, bias) { // 十字のきらめき
      const s = screen(p), d = s[2] + (bias === undefined ? 60 : bias), W = pack([255, 255, 255]);
      for (let k = -r; k <= r; k++) {
        const v = Math.abs(k) === r && r > 0 ? c[2] : W;
        marks.push([s[0] + k, s[1], d, v]);
        if (k) marks.push([s[0], s[1] + k, d, v]);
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
      const sq = Math.sqrt(D);
      let sa = (-B - sq) / A, sb = (-B + sq) / A;
      if (sa > sb) { const w = sa; sa = sb; sb = w; }
      const flip = A < 0; // 視線が母線より寝ている円すいは、内側が2根の外側になる
      let za = -1e9, zb = 1e9;
      if (Math.abs(dz) > 1e-9) {
        za = (q[2] - oz) / dz; zb = (q[3] - oz) / dz;
        if (za > zb) { const w = za; za = zb; zb = w; }
      } else if (oz < q[2] || oz > q[3]) return false;
      let cap, side;
      if (flip) { cap = zb >= sb && zb >= za; side = sa; if (!cap && (sa < za || sa > zb)) return false; }
      else {
        const lo = sa > za ? sa : za;
        cap = sb >= zb; side = sb;
        if ((cap ? zb : sb) < lo) return false;
      }
      if (cap) { s = zb; hnx = 0; hny = 0; hnz = dz > 0 ? 1 : -1; }
      else {
        s = side;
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
    prims = []; marks = []; curM = null; curT = null;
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
    for (const q of marks) {
      if (q[0] < 1 || q[1] < 1 || q[0] > size - 2 || q[1] > size - 2) continue;
      const i = q[1] * size + q[0];
      if (q[2] < dep[i]) continue;
      dep[i] = q[2]; oid[i] = 0; col[i] = q[3]; lin[i] = q[3];
    }
    // 手前の部品の縁に濃い線を入れ、外周は暗色で縁取る
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (!col[i]) {
          px[i] = ((x > 0 && col[i - 1]) || (x < size - 1 && col[i + 1]) || (y > 0 && col[i - size]) || (y < size - 1 && col[i + size])) ? OUT : 0;
          continue;
        }
        const d = dep[i] + 8;
        const edge = oid[i] && ((oid[i - 1] !== oid[i] && dep[i - 1] > d) || (oid[i + 1] !== oid[i] && dep[i + 1] > d) ||
          (oid[i - size] !== oid[i] && dep[i - size] > d) || (oid[i + size] !== oid[i] && dep[i + size] > d));
        px[i] = edge ? lin[i] : col[i];
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  const OX = 36.9, OY = 55.8, K = 0.807;
  const shellA = ramp("#c6cee0", 0.45), shellB = ramp("#eef2fa", 0.45), shellC = ramp("#949db8"), inside = ramp("#553a94"), insideDk = ramp("#35205c");
  const wood = ramp("#bd7a44"), woodDk = ramp("#955530"), woodHi = ramp("#e0a868"), metal = ramp("#646c8c"), off = ramp("#646c8c");
  const hues = [ramp("#ec3d3c"), ramp("#ffd04a"), ramp("#62c45a"), ramp("#62b4ee"), ramp("#ff9dba")];
  const ink = flat("#251728"), white = flat("#ffffff");
  const noteCols = [flat("#ffd04a"), flat("#ec6e9c"), flat("#5fe0c4")];

  function build(t, S) {
    S.xf(Rz(-0.35));
    // 舞台（半円）
    const half = (r, y0) => {
      const pts = [];
      for (let k = 0; k <= 10; k++) { const a = Math.PI * k / 10; pts.push([Math.cos(a) * r, y0 + Math.sin(a) * r * 0.82]); }
      return pts;
    };
    S.vpr(0, 2.5, half(27, -5), woodDk);
    S.box(0, -13, 2, 27, 9, 2, woodDk);
    S.vpr(2.5, 7, half(24, -5), wood, (x, y, z, nx, ny, nz) => (nz > 0.5 ? (Math.floor((x + 40) / 5) % 2 ? wood : woodHi) : z > 5.6 ? woodHi : (Math.floor((x + 40) / 7) % 2 ? wood : woodDk)));
    // 段々の貝殻屋根（手前が大きく奥へ小さく）
    const arch = (y0, y1, r0, r1, mat) => {
      for (let k = 0; k < 8; k++) {
        const a = Math.PI * k / 8, b = Math.PI * (k + 1) / 8, m = (a + b) / 2;
        const P = (ang, r) => [Math.cos(ang) * r, 5 + Math.sin(ang) * r * 1.5];
        S.fpr(y0, y1, [P(a, r0), P(a, r1), P(m, r1 + 2), P(b, r1), P(b, r0)], k % 2 ? mat : shellA, (x, y, z, nx, ny) => (ny > 0.9 && Math.hypot(x, (z - 5) / 1.5) < r0 + 1.3 ? inside : k % 2 ? mat : shellA));
      }
    };
    S.fpr(-16, -15, [[-12, 5], [12, 5], [9, 18], [0, 24], [-9, 18]], inside, (x, y, z) => (Math.abs((Math.atan2(z - 5, x) * 6) % 1) < 0.25 ? insideDk : inside));
    arch(-15, -12, 11, 17, shellB);
    arch(-10, -7, 16, 22, shellC);
    arch(-4, -1, 21, 26, shellB);
    // 順に色づく照明
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.08 + k * 0.14), x = Math.cos(a) * 23, z = 5 + Math.sin(a) * 34.5;
      const on = (Math.floor(t / 4) + k) % 7, hue = hues[(k + Math.floor(t / 12)) % 5];
      S.ell(x, 0, z, 2.4, 2, 2.4, on < 4 ? hue : off);
      if (on === 0) S.spark([x, 2, z], 2, hue);
      else if (on < 4) S.dot([x - 0.5, 3, z + 1], white, 3);
    }
    // マイクと譜面台
    S.cyl(0, 5, 7, 8.6, 4.5, 4.5, metal);
    S.rod([0, 5, 8], [0, 5, 20], 1.1, 1.1, metal);
    S.ell(0, 5, 21.5, 3, 3, 3.4, shellA, (x, y, z) => ((Math.floor(z * 1.2) % 2) ? metal : shellA));
    S.rod([13, 4, 7], [13, 4, 14], 0.9, 0.9, metal);
    S.box(13, 4, 16, 4.5, 0.9, 3.2, woodHi, (x, y, z, nx, ny) => (ny > 0.9 && Math.abs(x - 13) < 3.5 && Math.floor(z) % 2 === 0 ? shellA : woodHi));
    // 舞い出る音符
    const single = ["..kk.", "..kck", "..k.k", "..k..", "kkk..", "cck..", "kk..."];
    const double = ["..kkkkk", "..kccck", "..k...k", "..k...k", "kkk.kkk", "cck.cck", "kk..kk."];
    for (let k = 0; k < 3; k++) {
      const s = ((t + k * 16) % 48) / 48;
      const base = [[-14, 12], [3, 16], [16, 10]][k];
      const x = base[0] + (k - 1) * s * 10 + Math.sin(s * 9 + k) * 2, z = 14 + s * 36;
      S.stamp([x, base[1], z], k === 1 ? double : single, { k: ink, c: noteCols[k] }, 40);
    }
  }

  return function(frame = 0) {
    render(((Math.floor(frame) % N) + N) % N);
    return canvas;
  };
})();
return open_air_music_shell_iso;
}
]);
