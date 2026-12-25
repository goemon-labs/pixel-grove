window.pixelBatch("4411-iso",[
function(){
const binturong_iso = (() => {
  // ビントロング　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 52;
  const fur = C("#4a3f5c", 0.55), furL = C("#756a86", 0.5), furD = C("#342b44", 0.5), face = C("#a6acbe", 0.45), bark = C("#83461f"), barkL = C("#ad6a2e"), leaf = C("#3a9a3c"), leafL = C("#6cc444"), nose = C("#e8708a"), mouth = F("#6e0f1e"), tongue = F("#ff8fae");

  function build(t, p, S) {
    const yawn = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 30 ? 1 : t < 38 ? (38 - t) / 8 : 0;
    const curl = Math.sin(p);
    const hair = m => (x, y, z) => (((Math.round(x * 0.9 - z * 0.5) * 5 + Math.round(y * 0.9 + z * 0.7) * 3) % 11 + 11) % 11 === 0 ? furL : null || m);
    K = 0.85;
    S.face(1);
    // 枝と葉
    S.chain([[-23, 0, 5], [-6, 0, 7], [10, 0, 6], [24, 0, 8]], 4.6, 3.8, bark, (x, y, z) => ((Math.round(x + z * 2) % 7 + 7) % 7 === 0 ? barkL : null || bark), 1.8);
    S.chain([[18, 0, 6], [21, 7, 4]], 2.2, 1.4, bark);
    S.ell(22, 10, 4, 3.6, 2.8, 1.2, leafL); S.ell(-22, 5, 7, 3.4, 2.8, 1.2, leaf); S.ell(25, -2, 11, 3, 2.6, 1.2, leaf);
    // 尾（巻き直す）
    const tl = [[-13, 0, 22], [-23, 5, 19], [-26, 9, 7], [-21 + curl * 2, 13, -3], [-12 + curl * 3, 14, -4 + curl], [-10 + curl * 2, 13, 3 + curl * 2]];
    S.chain(tl.slice(0, 3), 5.6, 4.4, furD, hair(furD), 2);
    S.chain(tl.slice(2), 4.4, 2.8, fur, hair(fur), 1.6);
    // 胴と脚
    S.ell(-4, 0, 20, 14, 11, 11, fur, hair(fur));
    for (let k = 0; k < 16; k++) {
      const a = k * 2.4, b = (k % 5) * 0.26 + 0.15;
      S.ball(-4 + Math.cos(a) * 13 * Math.cos(b), Math.sin(a) * 10 * Math.cos(b), 20 + 10.5 * Math.sin(b), 1.8, fur);
    }
    for (const [x, y] of [[-12, 7], [7, 7], [8, -6], [-11, -6]]) {
      S.chain([[x, y, 17], [x + 1, y + 0.5, 11]], 4.2, 3.4, furD);
      S.ell(x + 2.4, y + 0.6, 10.6, 3.6, 3.2, 2.2, furD);
      S.pt(x + 5.6, y + 1.6, 10, "#a6acbe"); S.pt(x + 5.6, y + 0, 10, "#a6acbe");
    }
    // 頭
    const hz = 29 + yawn * 1.5, hx = 12;
    for (const s of [-1, 1]) {
      S.cyl(hx - 2, s * 7.5, hz + 5, hz + 12, 3.6, 0.6, furD);
      S.ball(hx + 0.6, s * 7.4, hz + 7.4, 1.3, face);
      S.ln([hx - 2, s * 7.5, hz + 11], [hx - 3, s * 10, hz + 16], "#251728");
      S.ln([hx - 2, s * 7.5, hz + 11], [hx - 1, s * 7.5, hz + 16], "#251728");
    }
    const headC = C("#62557a", 0.55);
    S.ell(hx, 0, hz, 9.6, 10.4, 9, headC, hair(headC));
    S.ell(hx + 6.6, 0, hz - 3, 5.4, 6.2, 4.4, face);
    S.ball(hx + 11.8, 0, hz - 1.6, 1.8, nose);
    if (yawn > 0) {
      const o = yawn * 4.6;
      S.ell(hx + 9.4, 0, hz - 5.6 - o * 0.4, 3.6, 3.8 + yawn, 1 + o * 0.75, mouth);
      S.ell(hx + 10.8, 0, hz - 6.6 - o * 0.8, 2.6, 2.6, 0.8 + yawn, tongue);
      S.ell(hx + 7, 0, hz - 8 - o, 4.4, 4.4, 1.8, face);
      if (yawn > 0.6) { S.pt(hx + 12.4, 2.4, hz - 4, "#ffffff", 4); S.pt(hx + 12.4, -2.4, hz - 4, "#ffffff", 4); }
    }
    const shut = yawn > 0 || t % 48 === 44;
    for (const [ex, ey] of [[8.4, 5.4], [9.4, -3.4]]) {
      S.ball(hx + ex - 0.8, ey, hz + 2.4, 3, face);
      if (shut) S.eye(hx + ex + 1.4, ey + 0.4, hz + 2.4, true);
      else { S.eye(hx + ex + 1.4, ey + 0.4, hz + 2.6); S.pt(hx + ex + 1.4, ey + 0.4, hz + 2.6, "#f2b632", 3.7, 1, 1); S.pt(hx + ex + 1.4, ey + 0.4, hz + 2.6, "#f2b632", 3.7, 0, 2); S.pt(hx + ex + 1.4, ey + 0.4, hz + 2.6, "#f2b632", 3.7, 1, 2); }
    }
    for (const s of [-1, 1]) {
      S.ln([hx + 9.5, s * 4, hz - 3], [hx + 9, s * 15, hz - 1], "#f6f7fb", 4);
      S.ln([hx + 9.5, s * 4, hz - 5], [hx + 8, s * 14, hz - 6], "#d4d9e4", 4);
    }
    if (yawn >= 1) { const q = S.proj(hx + 9, 8, hz + 4); S.dot(q[0] + 2, q[1], "#62bdea"); S.dot(q[0] + 2, q[1] + 1, "#3488cc"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return binturong_iso;
},
function(){
const aardwolf_iso = (() => {
  // アードウルフ　12fps・48コマ（アイソメトリック立体）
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
  const coat = C("#d2944a"), coatL = C("#ebb566"), stripe = C("#4a2a30", 0.45), dark = C("#3b3248"), mane = C("#ad6a2e"), ear = C("#e8708a"), tongue = C("#ff8fae"), stone = C("#a6acbe");

  function build(t, p, S) {
    const lick = t < 12 ? 0 : t < 18 ? (t - 12) / 6 : t < 38 ? 1 : t < 44 ? (44 - t) / 6 : 0;
    const tg = lick === 1 ? Math.abs(Math.sin((t - 18) * Math.PI / 5)) : 0;
    const perk = t % 24 < 3 ? 1.6 : 0;
    S.face(1);
    const bands = (x, y, z) => (((x + z * 0.25 + 40) % 6.5) < 2 && z > 13 ? stripe : null || coat);
    // 脚
    for (const [x, y] of [[-11, -5], [7, -5], [-10, 6], [9, 6]]) {
      S.chain([[x, y, 18], [x + 1, y, 10], [x, y, 2.6]], 3.2, 2, coat, (lx, ly, lz) => (lz < 4.5 ? dark : ((lz + 40) % 5) < 1.6 ? stripe : null || coat), 1.4);
      S.ell(x + 1.6, y, 1.8, 3.4, 2.6, 1.8, dark);
    }
    // 胴
    S.ell(-2, 0, 19, 13, 8, 8, coat, bands);
    S.ell(6, 0, 20, 8, 7.6, 8.6, coat, bands);
    S.ell(-9, 0, 18, 7.4, 7.4, 7.4, coat, bands);
    // たてがみ
    for (let k = 0; k < 10; k++) {
      const x = -13 + k * 2.6, h = 6 + (k % 2) * 2.4 + Math.sin(p * 2 + k) * 0.8;
      const z0 = 25 + (k > 6 ? 1 : 0);
      S.cyl(x, 0, z0 - 2, z0 + h, 2.4, 0.3, k % 3 === 1 ? dark : mane);
    }
    // 尾
    const sw = Math.sin(p * 2) * 2;
    S.chain([[-13, 0, 21], [-21, 0, 21], [-24, sw, 14]], 3.4, 4.8, coat, bands, 1.8);
    S.chain([[-24, sw, 14], [-24.5, sw * 1.4, 6]], 4.8, 2.6, dark);
    // 首と頭（舐めるとき下がる）
    const hx = 17 - lick, hz = 32 - lick * 17, hy = 1;
    S.chain([[8, 0, 21], [12, 0.5, 26 - lick * 9], [hx - 1, hy, hz - 1]], 6.2, 4.8, coat, bands, 1.8);
    for (const s of [-1, 1]) {
      const ex = hx - 2, ey = hy + s * 5;
      S.cyl(ex, ey, hz + 4, hz + 15 + perk, 3.4, 0.4, coat, (x, y) => ((x - ex) > 0.6 && Math.abs(y - ey) < 1.7 ? ear : null || coat));
    }
    S.ell(hx, hy, hz, 7.4, 7, 6.6, coat);
    S.chain([[hx + 4, hy, hz - 1.6], [hx + 11, hy, hz - 3.6]], 3.8, 2.4, dark);
    S.ball(hx + 13, hy, hz - 3.2, 1.6, F("#251728"));
    S.eye(hx + 5.6, hy + 5, hz + 1.4, t % 48 > 44);
    S.eye(hx + 7.4, hy - 2.6, hz + 1.8, t % 48 > 44);
    // 長い舌
    if (lick > 0.5) {
      const l = 2 + tg * 4;
      S.chain([[hx + 11, hy, hz - 5.6], [hx + 12.5, hy, hz - 6 - l], [hx + 14.5 + tg * 2, hy, Math.max(1.4, hz - 6.4 - l)]], 1.7, 1.5, tongue);
    }
    S.face(0);
    for (const [a, b, r] of [[-27, 12, 2.4], [-18, 18, 1.8], [22, 14, 2.6]]) { const [x, y] = G(a, b); S.ell(x, y, 0.8, r, r, r * 0.6, stone); }
    if (lick === 1 && tg < 0.4) { S.dot(12, 62, "#dcb481"); S.dot(22, 66, "#b98a5e"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return aardwolf_iso;
},
function(){
const douc_langur_iso = (() => {
  // アカアシドゥクラングール　12fps・48コマ（アイソメトリック立体）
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

  const OX = 39, OY = 56;
  const gray = C("#9096aa", 0.5), white = C("#eef0f8", 0.36), red = C("#bc3a28"), black = C("#3b3248"), orange = C("#f2a24a", 0.45), cream = C("#ffe8cc", 0.36), bark = C("#83461f"), barkL = C("#ad6a2e"), leaf = C("#3a9a3c"), leafL = C("#6cc444"), muzzle = C("#fbe9c4", 0.4);

  function build(t, p, S) {
    const chew = t % 8 < 4 ? 0 : 1, bob = t % 16 < 8 ? 0 : 1, sway = Math.sin(p) * 4;
    S.face(1);
    // 枝
    S.chain([[1, -24, 7], [2, -6, 8], [0, 10, 7], [1, 24, 9]], 4.2, 3.6, bark, (x, y, z) => ((Math.round(y + z * 2) % 8 + 8) % 8 === 0 ? barkL : null || bark), 1.8);
    S.ell(3, 26, 11, 3, 3.4, 1.4, leafL);
    // 長い白い尾
    S.chain([[-7, 2, 15], [-15, 7, 13], [-12, 11 + sway, 4], [-6, 13 + sway, 0]], 2.6, 2.2, white, null, 1.3);
    // 胴
    S.ell(-3, 0, 23, 9.6, 10.4, 13, gray, (x, y, z) => ((Math.round(x + z) * 5 + Math.round(y) * 3 + 90) % 13 === 0 ? C("#a6acbe", 0.5) : x > 2.4 && z < 27 ? white : null || gray));
    // 脚（膝を立てて座る）
    for (const s of [-1, 1]) {
      S.chain([[-4, s * 7, 16], [8, s * 10, 23], [9, s * 8, 14]], 4.6, 3, red, null, 1.5);
      S.ell(11, s * 8, 12.4, 4, 2.8, 2, black);
    }
    // 奥の腕
    S.chain([[-2, -9, 31], [4, -10, 23], [9, -4, 25]], 3.4, 2.4, white, null, 1.4);
    // 頭
    const hz = 41 - bob, hx = 0;
    for (const s of [-1, 1]) S.ball(hx - 1, s * 11.4, hz + 2, 3, cream);
    S.ell(hx, 0, hz, 10, 11, 10, gray, (x, y, z) => (z > hz + 5.6 ? black : x > 3.6 && z < hz + 5.6 ? orange : null || gray));
    // 白いひげ
    for (let k = 0; k < 9; k++) {
      const a = -1.5 + k * 0.375;
      const y = Math.sin(a) * 10.5, x = hx + Math.cos(a) * 6.5, z = hz - 5.6 - Math.cos(a) * 1.6 + (k % 2) * 1.2;
      S.ball(x, y, z, 3, white);
      S.cyl(x + 0.6, y * 1.15, z - 5.4 + (k % 2) * 1.4, z - 1, 0.3, 2.2, white);
    }
    S.ell(hx + 8.6, 0, hz - 3 + 0, 3.2, 5, 3.4, muzzle);
    for (const [ex, ey] of [[9.4, 4.8], [10, -3.2]]) {
      S.ball(hx + ex - 1.2, ey, hz + 1.6, 2.2, cream);
      S.eye(hx + ex + 1, ey + 0.2, hz + 1.8, t % 48 > 43, "#8a3410");
      S.ln([hx + ex + 0.6, ey - 2, hz + 5.6], [hx + ex + 0.6, ey + 2, hz + 5.2], "#8a3410", 4);
    }
    S.pt(hx + 12, 1.4, hz - 2, "#8a3410", 4); S.pt(hx + 12, -1.4, hz - 2, "#8a3410", 4);
    S.ln([hx + 11.6, -2.4, hz - 4.4], [hx + 11.6, 2.4, hz - 4.4], "#70281f", 4);
    if (chew) S.ln([hx + 11.6, -1.6, hz - 5.4], [hx + 11.6, 1.6, hz - 5.4], "#6e0f1e", 4);
    // 葉と手
    S.chain([[-1, 9, 31], [7, 12, 23], [13, 5, 27 + chew]], 3.4, 2.4, white, null, 1.4);
    const lz = 27 + chew;
    S.fpr(-0.8, 0.8, [[11, lz], [15, lz - 4], [20, lz - 3], [23, lz + 2], [18, lz + 5], [13, lz + 3]], leafL);
    S.ln([12, 1.2, lz], [22, 1.2, lz + 1], "#174a33", 4);
    S.ball(13.6, 3.6, lz - 1, 2.6, black);
    S.ball(12, -3, lz - 2, 2.4, black);
    if (chew) { const q = S.proj(14, 3, hz - 6); S.dot(q[0] - 3, q[1], "#b4e668"); S.dot(q[0] + 4, q[1] + t % 8, "#6cc444"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return douc_langur_iso;
},
function(){
const golden_pheasant_iso = (() => {
  // キンケイ　12fps・48コマ（アイソメトリック立体）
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
  const red = C("#d03d24"), redD = C("#a3162a"), gold = C("#ffd95a", 0.46), goldD = C("#f2b632"), orange = C("#ff9c32"), black = C("#2a2233"), green = C("#23703a"), blue = C("#33447f"), blueL = C("#4d63a6"), brown = C("#b98a5e"), brownD = C("#5c2e20"), leg = C("#dcb481");

  function build(t, p, S) {
    const fan = Math.max(0, Math.sin(p));
    const turn = Math.sin(p * 2) * 2;
    const nod = t % 24 < 6 ? 1 : 0;
    const wave = Math.sin(p * 2) * 1.8;
    S.face(1);
    // 長い斑の尾
    const spot = m => (x, y, z) => ((Math.round(x * 0.9 + z) * 5 + Math.round(y * 1.3 - z * 0.6) * 3 + 200) % 9 < 2 ? brownD : null || m);
    S.chain([[-8, 0, 21], [-20, 0, 23], [-29, 0, 17 + wave], [-37, 0, 7 + wave * 1.6]], 4.6, 1.2, brown, spot(brown), 1.3);
    S.chain([[-9, 3, 18], [-19, 5, 14], [-27, 6, 6 + wave]], 2.8, 1, redD, null, 1.2);
    S.chain([[-9, -3, 23], [-20, -5, 28 - wave], [-30, -6, 22 - wave]], 2.4, 1, goldD, spot(goldD), 1.2);
    // 脚
    for (const y of [-4, 4]) {
      S.chain([[1, y, 12], [2, y, 2]], 1.3, 1.2, leg);
      S.chain([[2, y, 1.2], [8, y, 1]], 1.1, 0.9, leg);
      S.chain([[2, y, 1.2], [-2, y, 1]], 1, 0.9, leg);
    }
    // 胴（赤い腹）
    S.ell(0, 0, 18, 13, 9, 9, red, (x, y, z) => (z > 21.6 && x < 2 ? green : null || red));
    S.ell(-7, 0, 22, 8, 7.4, 5.4, gold);
    // 翼
    for (const s of [-1, 1]) {
      S.ell(-4, s * 8.6, 19, 9.5, 2.6, 6, blue, (x, y, z) => (z < 16 ? brown : ((Math.round(x - z * 1.4) % 5) + 5) % 5 === 0 ? blueL : null || blue));
      S.chain([[-8, s * 9.4, 17], [-17, s * 8, 17]], 2.2, 0.8, brownD);
    }
    // 頭の位置
    const hx = 13 + turn * 0.6, hy = turn, hz = 35 - nod;
    S.chain([[7, 0, 22], [hx - 2, hy, hz - 4]], 6, 4, red);
    // 縞の襟飾り（扇のように広がる）
    const w = fan * 4;
    S.ell(hx - 5, hy, hz - 5.5, 3.6, 7.4 + w, 9 + w * 0.6, orange, (x, y, z) => {
      const d = Math.hypot(y - hy, z - hz - 1.5);
      return (Math.floor(d / 2.3) & 1) && d > 5 ? black : null || orange;
    });
    // 頭
    S.ball(hx, hy, hz, 6.2, gold);
    S.ell(hx + 2.4, hy, hz - 2.2, 4.4, 4.8, 3.4, C("#ffcfa2", 0.4));
    // 金の冠羽
    S.chain([[hx + 3, hy, hz + 5], [hx - 3, hy, hz + 8.4], [hx - 10, hy, hz + 6], [hx - 15, hy, hz + wave]], 3.2, 1, gold, null, 1.1);
    S.chain([[hx + 1, hy + 3, hz + 4], [hx - 6, hy + 5, hz + 3], [hx - 11, hy + 6, hz - 3 + wave]], 2, 0.8, goldD, null, 1);
    S.chain([[hx + 5.4, hy, hz - 0.6], [hx + 8.6, hy, hz - 1.4], [hx + 10.4, hy, hz - 3]], 2, 0.6, C("#f2b632"));
    S.ln([hx + 6, hy + 2, hz - 1.4], [hx + 9.6, hy + 1, hz - 2], "#5c2e20", 4);
    for (const [ex, ey] of [[3.8, 4.8], [5.8, -2.2]]) {
      S.ball(hx + ex - 0.6, hy + ey, hz + 1, 1.8, F("#fff29c"));
      if (t % 48 > 44) S.eye(hx + ex + 1, hy + ey, hz + 1, true);
      else { S.pt(hx + ex + 1, hy + ey, hz + 1, "#251728", 3.5); S.pt(hx + ex + 1, hy + ey, hz + 1, "#251728", 3.5, 0, 1); S.pt(hx + ex + 1, hy + ey, hz + 1, "#251728", 3.5, -1, 0); S.pt(hx + ex + 1, hy + ey, hz + 1, "#ffffff", 3.6, -1, -1); }
    }
    if (t % 24 >= 12 && t % 24 < 18) { const q = S.proj(hx - 8, hy, hz + 12); S.spark(q[0], q[1], 2); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return golden_pheasant_iso;
},
function(){
const fairy_pitta_iso = (() => {
  // ヤイロチョウ　12fps・48コマ（アイソメトリック立体）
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
  const cream = C("#ebb566", 0.45), green = C("#2f8a4a"), greenL = C("#6cc444"), aqua = C("#62bdea"), blue = C("#3488cc"), navy = C("#1c2f6b"), red = C("#d03d24"), crown = C("#8a3410"), black = C("#2a2233"), white = C("#f6f7fb", 0.34), pink = C("#e8708a"), grass = C("#3a9a3c"), grassL = C("#6cc444"), stone = C("#a6acbe");

  function build(t, p, S) {
    const u = t % 24;
    const jump = u < 12 ? Math.sin(u / 12 * Math.PI) : 0;
    const h = jump * 8;
    const sq = u === 12 || u === 13 || u === 23 ? 1.4 : 0;
    K = 0.87;
    const flick = t % 12 < 6 ? Math.sin((t % 6) / 6 * Math.PI) * 5 : 0;
    // 草と小石
    for (const [a, b] of [[-28, 3], [25, -4], [3, 19]]) {
      const [x, y] = G(a, b);
      for (const [dx, hh] of [[-3, 5], [0, 8], [3, 6]]) { const [ex, ey] = G(dx, 0); S.cyl(x + ex, y + ey, 0, hh, 1.6, 0.2, dx ? grass : grassL); }
    }
    { const [x, y] = G(-16, 14); S.ell(x, y, 0.8, 2.4, 2.4, 1.4, stone); const [a, b] = G(20, 12); S.ell(a, b, 0.8, 2, 2, 1.2, stone); }
    S.face(1);
    const z = 22 + h - sq;
    // 脚
    for (const y of [-5, 5]) {
      const fz = 1.2 + h + (jump > 0.3 ? 2 : 0);
      S.chain([[1, y, z - 8], [3, y, fz]], 1.3, 1.2, pink);
      S.chain([[3, y, fz], [9, y, fz - 0.3]], 1.1, 0.8, pink);
      S.chain([[3, y, fz], [-1, y, fz - 0.3]], 1, 0.8, pink);
    }
    // 尾
    S.chain([[-12, 0, z], [-19, 0, z + 3 + flick], [-23, 0, z + 5 + flick * 1.5]], 4.4, 2.8, navy, (x, y, zz) => (x < -20 ? black : x < -17 ? aqua : null || green), 1.4);
    // 体
    S.ell(-1, 0, z, 15, 12.6, 13 - sq, cream, (x, y, zz) => {
      const dz = zz - z;
      if (x < 4 && dz > 3 + (x + 1) * 0.25) return green;
      if (dz < -6 && x < 6) return red;
      return cream;
    });
    // 翼
    const w = jump > 0.2 ? jump * 5 : 0;
    for (const s of [-1, 1]) {
      const y0 = s * 12.6;
      S.ell(-5, y0 + s * w * 0.3, z - 0.6 + w * 0.6, 10.4, 2.4, 6, green, (x, y, zz) => {
        const dz = zz - (z - 0.6 + w * 0.6);
        return x < -9 && dz < 2 ? navy : dz < 1.2 && x > -10 ? (x < -5 && dz < -2 ? white : aqua) : null || green;
      });
      S.chain([[-10, y0, z - 2 + w], [-19, y0 * 0.7, z - 1 + w * 1.6]], 2.4, 0.8, blue);
    }
    // 頭
    const hx = 10, hz = z + 10;
    S.ball(hx, 0, hz, 9.6, cream, (x, y, zz) => {
      const dz = zz - hz, ay = Math.abs(y);
      if (dz > 4.6) return ay < 1.8 ? black : crown;
      if (dz > 2.8) return cream;
      if (dz > -2.4) return black;
      return white;
    });
    S.chain([[hx + 8, 0, hz - 1], [hx + 12, 0, hz - 2.4], [hx + 15, 0, hz - 3]], 2.6, 0.7, C("#5c2e20"), null, 0.8);
    for (const [ex, ey] of [[6.6, 7], [9.4, -2.8]]) {
      if (u > 20) { S.ln([hx + ex, ey - 1.6, hz], [hx + ex, ey + 1.6, hz], "#f6f7fb", 4); continue; }
      for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, -1], [1, -1]]) S.pt(hx + ex, ey, hz + 0.4, "#0e0a14", 4, i, j);
      for (const [i, j] of [[0, -2], [1, -2], [-1, -1], [-1, 0], [2, -1], [2, 0], [0, 2], [1, 2]]) S.pt(hx + ex, ey, hz + 0.4, "#f6f7fb", 4, i, j);
      S.pt(hx + ex, ey, hz + 0.4, "#ffffff", 4.1, 0, -1); S.pt(hx + ex, ey, hz + 0.4, "#62bdea", 4.1, 1, 1);
    }
    if (u >= 12 && u < 17) { const d = u - 11; S.dot(25 - d, 69 - d / 2, "#a6acbe"); S.dot(55 + d, 69 - d / 2, "#a6acbe"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return fairy_pitta_iso;
},
function(){
const king_cobra_hood_iso = (() => {
  // キングコブラ　12fps・48コマ（アイソメトリック立体）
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
  const skin = C("#c8881e"), skinD = C("#8a5a14"), skinL = C("#f2b632"), belly = C("#fbe9c4", 0.4), bellyD = C("#dcb481"), mark = C("#4a2a1a"), tongueC = "#d03d24";

  function build(t, p, S) {
    const sway = Math.sin(p) * 4, hz = 49 + Math.cos(p * 2);
    const flick = t % 12 < 6 ? [2, 4, 6, 6, 4, 2][t % 6] : 0;
    K = 0.83;
    S.face(1);
    const scales = (x, y, z) => {
      const a = Math.atan2(y, x), k = Math.round(a * 9 + z * 0.3);
      return (k % 4 + 4) % 4 === 0 ? skinD : null || skin;
    };
    function ring(z, r, th, a0) {
      const pts = [];
      for (let k = 0; k <= 24; k++) { const a = a0 + k / 24 * TAU; pts.push([Math.cos(a) * r, Math.sin(a) * r, z]); }
      S.chain(pts, th, th, skin, scales, 2.7);
    }
    // 尾の先ととぐろ
    S.chain([[-4, 18, 4], [8, 24, 3], [19, 20, 2], [24, 12, 1.6]], 3.6, 1, skin, scales, 1.6);
    ring(4.6, 17, 4.6, 0);
    ring(12, 12, 4.4, 1);
    // 持ち上げた胴
    const neck = [[-6, -4, 12], [0, -2, 18], [0, sway * -0.5, 26], [0, sway * 0.4, 34], [0, sway, hz - 6]];
    S.chain(neck, 6, 5, skin, (x, y, z) => (x > 1.4 && z > 17 ? (((z + 40) % 3.4) < 1 ? bellyD : belly) : null || scales(x, y, z)), 2.2);
    // 頭巾（少し手前へ向ける）
    const hy = sway;
    S.rot(Rz(0.5), [0, hy, 0]);
    S.ell(-1.5, hy, hz - 10, 3.8, 16, 15, skin, (x, y, z) => {
      const dy = y - hy, dz = z - (hz - 10);
      for (const s of [-1, 1]) {
        const d = Math.hypot((dy - s * 9.6) / 2.6, (dz - 2.4) / 3.6);
        if (d < 0.55) return belly;
        if (d < 1) return mark;
      }
      if (Math.abs(dy) < 7.4 - Math.max(0, dz - 2) * 0.4) return ((dz + 40) % 3.4) < 1 ? bellyD : belly;
      return ((Math.round(Math.abs(dy) - dz * 0.8) % 5) + 5) % 5 === 0 ? skinD : skin;
    });
    // 頭
    S.ell(2.4, hy, hz + 3, 7.6, 7.6, 6.2, skin, (x, y, z) => (z < hz + 1 ? belly : null || skin));
    S.ell(7.6, hy, hz + 2, 4.4, 5, 3.8, skinL, (x, y, z) => (z < hz + 1 ? belly : null || skinL));
    S.ln([-3, hy - 2.4, hz + 9.4], [2, hy, hz + 9.4], "#4a2a1a", 4); S.ln([-3, hy + 2.4, hz + 9.4], [2, hy, hz + 9.4], "#4a2a1a", 4);
    for (const [ex, ey] of [[6.8, 5.4], [9.6, -2]]) {
      S.ball(ex - 0.4, hy + ey, hz + 5, 2.2, F("#fff29c"));
      for (let j = -1; j <= 1; j++) S.pt(ex + 1.8, hy + ey, hz + 5, "#251728", 3.5, 0, j);
      S.pt(ex + 1.8, hy + ey, hz + 5, "#ffffff", 3.6, -1, -1);
      S.ln([ex + 0.6, hy + ey - 3, hz + 8.4], [ex + 0.6, hy + ey + 2.6, hz + 7], "#4a2a1a", 4);
    }
    S.pt(12, hy + 1.6, hz + 3.4, "#4a2a1a", 4); S.pt(12, hy - 1.6, hz + 3.4, "#4a2a1a", 4);
    S.ln([11.6, hy - 3.4, hz + 0.6], [11.6, hy + 3.4, hz + 0.6], "#70281f", 4);
    if (flick) {
      const a = [12, hy, hz], b = [13 + flick, hy, hz - flick * 0.6];
      S.ln(a, b, tongueC, 5);
      S.ln(b, [b[0] + 2.6, hy + 2.6, b[2] - 2], tongueC, 5);
      S.ln(b, [b[0] + 2.6, hy - 2.6, b[2] - 2], tongueC, 5);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return king_cobra_hood_iso;
},
function(){
const sea_hare_iso = (() => {
  // アメフラシ　12fps・48コマ（アイソメトリック立体）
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
  const body = C("#8f4c64"), bodyD = C("#6a344e"), bodyL = C("#b47080"), spot = C("#ffccd4", 0.45), pebble = C("#a6acbe"), pebble2 = C("#74788f"), weed = C("#3a9a3c"), weedL = C("#6cc444");

  function build(t, p, S) {
    const stretch = Math.sin(p * 2) * 2;
    const bump = x => Math.sin(p * 2 + x * 0.22) * 2;
    const slide = Math.floor(t / 2) % 24;
    K = 0.8;
    S.face(1);
    // 海底の小石と海藻
    for (let k = 0; k < 4; k++) {
      const x = 26 - (k * 13 + slide * 2.17) % 52;
      S.ell(x, 17 - (k % 2) * 4, 1, 3 - (k % 2), 3, 2, k % 2 ? pebble : pebble2);
    }
    const w = Math.sin(p) * 2;
    S.face(0);
    const [wx, wy] = G(27, -10), [ux, uy] = G(33, -4);
    S.chain([[wx, wy, 0], [wx - 1, wy + 1, 10], [wx + w * 0.6, wy - w * 0.6, 19], [wx - 1, wy + 1, 29]], 2.4, 1.2, weed, null, 1.2);
    S.chain([[ux, uy, 0], [ux + w * 0.4, uy - w * 0.4, 14]], 1.8, 1, weedL);
    S.face(1);
    // 足の縁
    for (let x = -20; x <= 16; x += 4) S.ell(x + stretch * x / 40, 0, 3 + bump(x * 2) * 0.35, 5, 13 - Math.abs(x + 2) * 0.2, 3, bodyL);
    // 体
    const marks = m => (x, y, z) => {
      const k = (Math.round(x / 2.4) * 7 + Math.round(y / 2.4) * 5 + Math.round(z / 2.4) * 3 + 300) % 17;
      return k === 0 ? spot : k === 5 ? bodyD : null || m;
    };
    for (const [x, rx, ry, rz] of [[-17, 8, 7, 7], [-9, 11, 11, 11], [1, 11, 12, 12], [9, 9, 10, 10]]) {
      S.ell(x + stretch * x / 30, 0, rz + 2 + bump(x) * 0.8, rx, ry, rz, body, marks(body));
    }
    // 背のひらひら膜（左右2枚）
    for (const s of [-1, 1]) {
      const top = x => 24.5 + bump(x) * 0.6 + Math.sin(p * 2 + x * 0.62 + s) * 3 + 4.5 - Math.abs(x + 6) * 0.3;
      for (let x = -17; x < 6; x += 2) {
        const y = s * (7.4 + Math.sin(p * 2 + x * 0.5) * 1.4);
        S.fpr(y - 1, y + 1, [[x, 13], [x + 2.2, 13], [x + 2.2, top(x + 2.2)], [x, top(x)]], bodyL,
          (lx, ly, lz) => (lz > top(lx) - 1.6 ? spot : null || bodyL));
      }
    }
    // 頭と角
    const h = bump(20), hx = 17 + stretch;
    S.ell(hx, 0, 11 + h * 0.4, 9, 8.4, 8.6, body, marks(body));
    S.ell(hx + 6, 0, 6 + h * 0.3, 5, 6.4, 3.4, bodyL);
    for (const s of [-1, 1]) {
      S.chain([[hx - 1, s * 4.4, 17], [hx, s * 6.4, 24], [hx + 2 + h, s * 7.4, 30 - h * 0.4]], 2.8, 1.8, body, (x, y, z) => (z > 26 ? bodyL : null || body), 1.1);
      S.chain([[hx + 8, s * 4, 7], [hx + 13, s * 8, 5 + h * 0.3]], 2.2, 1.4, bodyL);
    }
    const shut = t % 48 > 44;
    S.ball(hx + 6.4, 5.6, 13.4 + h * 0.4, 2.4, spot); S.eye(hx + 8.6, 5.8, 13.6 + h * 0.4, shut);
    S.ball(hx + 8, -2.6, 13.4 + h * 0.4, 2.2, spot); S.eye(hx + 10.2, -2.4, 13.6 + h * 0.4, shut);
    S.ln([hx + 10.6, 0, 7.6 + h * 0.3], [hx + 10.6, 3, 8.4 + h * 0.3], "#45203c", 4);
    // 泡
    for (const [a, b, o] of [[46, 14, 0], [66, 24, 12]]) {
      const y = b - ((t + o) % 24) / 3;
      S.dot(a, y - 1, "#3488cc"); S.dot(a - 1, y, "#62bdea"); S.dot(a + 1, y, "#3488cc"); S.dot(a, y + 1, "#3488cc");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_hare_iso;
},
function(){
const sea_squirt_iso = (() => {
  // ホヤ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 55;
  const rock = C("#74788f"), rockL = C("#a6acbe"), moss = C("#3a9a3c"), body = C("#e0522c"), bodyL = C("#ff7a3c"), bodyD = C("#bc3a28"), lip = C("#ffc265", 0.45), hole = F("#6e0f1e");

  function build(t, p, S) {
    const open = (Math.sin(p * 2) + 1) / 2, open2 = (Math.sin(p * 2 + 2) + 1) / 2;
    const br = Math.sin(p * 2) * 0.7;
    // 岩
    S.vpr(0, 5, [[-21, -10], [-9, -20], [13, -18], [21, -4], [17, 16], [2, 22], [-17, 14]], rock,
      (x, y, z, nz) => ((Math.round(x * 0.6) * 5 + Math.round(y * 0.6) * 7 + Math.round(z) + 200) % 9 === 0 ? rockL : null || rock));
    S.ell(14, 11, 5, 4, 3.4, 1.4, moss); S.ell(-15, 9, 5, 3.4, 4, 1.4, moss); S.ell(16, -9, 5, 3, 3, 1.2, moss);
    // 水管
    const tips = [];
    function siphon(x0, y0, z0, x1, y1, z1, o) {
      S.chain([[x0, y0, z0], [x1, y1, z1]], 6.8, 4.6, body, null, 1.2);
      S.cyl(x1, y1, z1, z1 + 4, 4.4 + o, 5 + o * 1.6, lip);
      S.ell(x1, y1, z1 + 4.2, 2.4 + o * 2.4, 2.4 + o * 2.4, 0.9, hole);
      tips.push([x1, y1, z1 + 5]);
    }
    const a = G(-6, -2), a2 = G(-12, -2), b = G(7, 0), b2 = G(14, 1);
    siphon(a[0], a[1], 25, a2[0], a2[1], 37, open);
    siphon(b[0], b[1], 25, b2[0], b2[1], 32, open2);
    // 本体と突起
    S.ell(0, 0, 19, 14 + br, 14 + br, 15, body);
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let k = 0; k < 34; k++) {
      const v = -0.5 + (k + 0.5) / 34 * 1.36, r = Math.sqrt(1 - v * v), an = k * golden;
      const x = Math.cos(an) * r * (14 + br), y = Math.sin(an) * r * (14 + br), z = 19 + v * 15;
      S.ball(x, y, z, 3 + (k % 3) * 0.45, k % 4 === 0 ? bodyD : k % 3 === 0 ? bodyL : body);
      S.pt(x * 1.2 - 0.6, y * 1.2 + 0.4, z + 1.6 + v * 2, "#ffc265", 2);
    }
    // 泡
    [[0, 0], [0, 12], [1, 6], [1, 18]].forEach(([i, off]) => {
      const u = (t + off) % 24, q = S.proj(tips[i][0], tips[i][1], tips[i][2]);
      const x = q[0] + Math.sin(u * 0.5) * 2 + (i ? u * 0.3 : -u * 0.3), y = q[1] - 2 - u * 0.3;
      const r = u < 6 ? 1 : 2;
      for (let k = 0; k < 8; k++) S.dot(x + Math.cos(k * TAU / 8) * r, y + Math.sin(k * TAU / 8) * r, k > 3 && k < 7 ? "#62bdea" : "#3488cc");
      if (r > 1) S.dot(x - 1, y - 1, "#ffffff");
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sea_squirt_iso;
},
function(){
const tiger_beetle_iso = (() => {
  // ハンミョウ　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 47;
  const green = C("#1f9a62"), greenL = C("#6cc444"), blue = C("#3488cc"), red = C("#d03d24"), gold = C("#f2b632"), white = C("#f6f7fb", 0.34), legC = C("#33447f"), legN = C("#4d63a6"), jaw = C("#ffe8cc", 0.4), eyeC = C("#544a64", 0.55), stone = C("#a6acbe");

  function build(t, p, S) {
    // 左下へ走る → 止まって振り返る → 右下へ走る → 振り返る
    const half = t % 24, second = t >= 24;
    const moving = half < 10, run = moving ? half / 10 : 1;
    const look = half >= 13 && half < 22;
    const off = -2 + run * 3;
    const bob = moving ? half % 2 : 0;
    for (const [a, b, r] of [[-27, 11, 2.6], [4, 21, 2], [28, 9, 2.4]]) { const [x, y] = G(a, b); S.ell(x, y, 0.8, r, r, r * 0.6, stone); }
    S.face(second ? 0 : 1);
    const X = x => x + off;
    K = 0.79;
    const gait = i => (moving ? ((half + i * 2) % 4 < 2 ? 3 : -3) : 0);
    // 細い脚
    let n = 0;
    for (const s of [-1, 1]) {
      for (const [rx, kx, ky, kz, fx, fy] of [[7, 15, 13, 18, 18, 17], [2, 1, 16, 17, 0, 21], [-3, -13, 14, 18, -17, 18]]) {
        const g = gait(n++);
        const hip = [X(rx), s * 6, 12 + bob], knee = [X(kx + g * 0.6), s * ky, kz + bob], foot = [X(fx + g), s * fy, 1.4];
        S.chain([hip, knee], 1.7, 1.2, legC, null, 0.9);
        S.chain([knee, foot], 1.2, 0.9, legN, null, 0.9);
        S.chain([foot, [foot[0] + 3, foot[1] + s, 1]], 0.9, 0.8, legC, null, 0.8);
      }
    }
    // 翅
    const z = 15 + bob;
    S.ell(X(-10), 0, z, 14, 10, 8, green, (x, y, zz) => {
      const lx = x - X(-10), ay = Math.abs(y);
      if (ay < 0.8 && zz > z) return legC;
      for (const [sx, sy] of [[5, 6], [-2, 4.4], [-8, 5]]) if (Math.hypot(lx - sx, ay - sy) < 2) return white;
      if (ay > 7.2) return blue;
      if (Math.abs(lx + 1 - ay * 0.4) < 2.6) return red;
      return lx > 8 ? gold : null || green;
    });
    // 胸
    S.ell(X(6), 0, z, 6, 7, 6, red, (x, y, zz) => (zz > z + 3.4 ? gold : null || red));
    // 頭
    const hx = X(15), hz = z + 2;
    S.ell(hx, 0, hz, 7, 7.6, 6.4, green, (x, y, zz) => (zz > hz + 3.6 ? greenL : null || green));
    // 触角
    const w = moving ? Math.sin(half * 2) * 2.4 : 0;
    for (const s of [-1, 1]) {
      const b = [hx + 1, s * 3, hz + 5];
      const m = look ? [hx - 4, s * 10, hz + 18] : [hx + 7, s * 9, hz + 14 + w * s];
      const e = look ? [hx - 10, s * 13, hz + 16] : [hx + 14, s * 12, hz + 13 + w * s];
      S.ln(b, m, "#251728", 4); S.ln(m, e, "#544a64", 4);
    }
    // 大顎
    const snap = !moving && half % 4 < 2 ? 1.6 : 0;
    for (const s of [-1, 1]) {
      S.chain([[hx + 5, s * 3.6, hz - 3], [hx + 11, s * (6 + snap), hz - 4], [hx + 14, s * (1.4 + snap), hz - 4.6]], 2.1, 0.8, jaw, null, 0.8);
    }
    // 複眼（振り返るときは正面を向いて大きく）
    for (const s of [-1, 1]) {
      const ex = hx + (look ? 4.4 : 2), ey = s * (look ? 7 : 6);
      S.ball(ex, ey, hz + 2.6, look ? 4.4 : 3.8, eyeC);
      S.pt(ex + 2.4, ey + 1, hz + 5.4, "#ffffff", 3.5); S.pt(ex + 2.4, ey + 1, hz + 5.4, "#ffffff", 3.5, 1, 0); S.pt(ex + 2.4, ey + 1, hz + 5.4, "#62bdea", 3.5, 0, 1);
    }
    // 金属光沢
    const q = S.proj(X(-14), 3, z + 8);
    S.dot(q[0], q[1], "#ffffff"); S.dot(q[0] - 1, q[1], "#b4e668"); S.dot(q[0] + 1, q[1] - 1, "#eb6eff");
    if (t % 12 < 6) { const g = S.proj(X(-4), 5, z + 7); S.spark(g[0], g[1], 1, "#eb6eff"); }
    if (moving && half > 2) for (const y of [-6, 2, 9]) for (let i = 0; i < 4; i++) { const d = S.proj(X(-22 - i), y, 12); S.dot(d[0], d[1], i < 2 ? "#a6acbe" : "#74788f"); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tiger_beetle_iso;
},
function(){
const allosaurus_iso = (() => {
  // アロサウルス　12fps・48コマ（アイソメトリック立体）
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

  const OX = 40, OY = 56;
  const hide = C("#a8432c"), hideD = C("#70281f"), hideL = C("#bc5436"), belly = C("#dcb481", 0.45), bellyD = C("#b98a5e"), claw = C("#fbe9c4", 0.4), mouth = F("#6e0f1e"), tongue = C("#e8708a");

  function build(t, p, S) {
    const roar = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 36 ? 1 : t < 44 ? (44 - t) / 8 : 0;
    const shake = roar === 1 ? t % 2 : 0;
    const breathe = Math.sin(p * 2);
    const tail = Math.sin(p) * 2 + roar * 4;
    K = 0.9;
    S.face(1);
    const skin = (x, y, z) => ((Math.round(x * 0.7 + Math.abs(y) * 0.3) % 5 + 5) % 5 === 0 && z > 27 ? hideD : null || hide);
    // 尾
    S.chain([[-9, 0, 25], [-19, 0, 24], [-28, -2, 22 + tail], [-36, -3, 27 + tail * 1.6]], 7.4, 1.2, hide, skin, 1.5);
    // 脚
    function leg(y, x0, m) {
      S.ell(x0 - 4, y, 21, 7, 4.6, 8.4, m);
      S.chain([[x0 - 2, y, 18], [x0 + 3, y, 12], [x0 - 4, y, 7], [x0 - 2, y, 2.6]], 4.2, 2.4, m, null, 1.4);
      S.ell(x0 + 1.6, y, 2, 5, 3.4, 2, m);
      for (const d of [-2.4, 0, 2.4]) S.chain([[x0 + 5, y + d, 1.6], [x0 + 8.4, y + d * 1.3, 1]], 1.2, 0.6, claw, null, 0.8);
    }
    leg(-6.5, 8, hideD);
    // 胴
    S.ell(-5, 0, 25, 11, 8.4, 9, hide, skin);
    S.ell(4, 0, 27, 10, 8 + breathe * 0.3, 9 + breathe * 0.4, hide, (x, y, z) => (z < 23 ? belly : null || skin(x, y, z)));
    S.chain([[-6, 0, 19.4], [4, 0, 20.4], [11, 0, 24]], 4.6, 4, belly, (x, y, z) => ((Math.round(x) % 4 + 4) % 4 === 0 ? bellyD : null || belly), 1.6);
    leg(7.5, 1, hide);
    // 首
    const hx = 16 + roar, hz = 41 + roar * 2 + shake;
    S.chain([[8, 0, 29], [13, 0, 33], [hx - 1, 0, hz - 2]], 7, 5.4, hide, (x, y, z) => (x > 13 && z < hz - 3 ? belly : null || skin(x, y, z)), 1.5);
    // 小さな腕
    const a = roar * 3;
    for (const s of [-1, 1]) {
      S.chain([[10, s * 7.6, 25], [14, s * 9, 19 + a], [18, s * 8, 21 + a]], 2.6, 1.6, s < 0 ? hideD : hide, null, 1);
      for (const d of [-1.4, 1.4]) S.chain([[18, s * 8 + d, 21 + a], [21, s * 8 + d * 1.6, 18.6 + a]], 0.9, 0.6, claw, null, 0.7);
    }
    // 下あご
    const j = roar * 8;
    if (roar > 0) {
      S.ell(hx + 4, 0, hz - 3 - j * 0.45, 5.6, 4.6, 1.2 + j * 0.45, mouth);
    }
    S.chain([[hx + 1, 0, hz - 3 - j * 0.3], [hx + 7, 0, hz - 5 - j * 0.8], [hx + 12, 0, hz - 5 - j]], 3.8, 2.2, hideL, (x, y, z) => (z < hz - 6 - j * 0.8 ? belly : null || hideL), 1);
    if (roar > 0.5) S.chain([[hx + 4, 0, hz - 4 - j * 0.45], [hx + 11, 0, hz - 3.4 - j * 0.8]], 1.6, 1.2, tongue);
    // 頭
    S.ell(hx + 1, 0, hz + 1, 7, 6.4, 6, hide);
    S.chain([[hx + 4, 0, hz + 1], [hx + 14, 0, hz - 0.6]], 5, 3.8, hide, (x, y, z) => (z > hz + 3.6 ? hideL : null || hide), 1);
    for (const s of [-1, 1]) {
      S.cyl(hx + 3, s * 4, hz + 4.6, hz + 10.6, 2.4, 0.3, hideD);
      S.cyl(hx - 3, s * 3.4, hz + 4, hz + 8, 2, 0.3, hideD);
    }
    for (let k = 0; k < 4; k++) {
      const x = hx + 6 + k * 2.6;
      for (const [dx, dy] of [[0, 0], [0, 1]]) S.pt(x, 4.6 - k * 0.3, hz - 3, "#ffffff", 5, dx, dy);
      if (roar > 0) { S.pt(x, 4.2 - k * 0.3, hz - 3.4 - j * (0.55 + k * 0.1), "#ffffff", 5); S.pt(x, 4.2 - k * 0.3, hz - 3.4 - j * (0.55 + k * 0.1), "#ffffff", 5, 0, -1); }
    }
    S.ln([hx + 6, 5.4, hz - 2], [hx + 14, 3.8, hz - 2.6], "#4a1a18", 4);
    for (const [ex, ey] of [[5, 6], [7.4, -3.6]]) {
      S.ball(hx + ex - 0.4, ey, hz + 3.4, 2.2, F("#ffd95a"));
      for (let k = -1; k <= 1; k++) S.pt(hx + ex + 1.6, ey, hz + 3.4, "#251728", 3.5, 0, k);
      S.pt(hx + ex + 1.6, ey, hz + 3.4, "#ffffff", 3.6, -1, -1);
      S.ln([hx + ex - 2, ey, hz + 7 - roar], [hx + ex + 3, ey, hz + 6 - roar * 2], "#4a1a18", 4);
    }
    S.pt(hx + 16, 2.4, hz + 2, "#4a1a18", 4); S.pt(hx + 14.6, 3.4, hz + 2, "#4a1a18", 4);
    // 咆哮
    if (roar === 1) {
      const d = t % 4, o = S.proj(hx + 14, 0, hz - 6);
      for (const [dx, dy] of [[-1, 0], [-0.8, 0.8], [-0.2, 1]]) for (let k = 0; k < 3; k++) S.dot(o[0] + dx * (4 + d + k), o[1] + dy * (4 + d + k), k ? "#74788f" : "#a6acbe");
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return allosaurus_iso;
}
]);
