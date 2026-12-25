window.pixelBatch("4591-iso",[
function(){
const puppy_ears_iso = (() => {
  // しょんぼり垂れ犬耳　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.83; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const fur = R(["#6a3418", "#8c4a22", "#b06a30", "#cc8a44", "#e4ac64"]);
  const dark = R(["#4a2410", "#6a3418", "#8c4a22", "#b06a30", "#cc8a44"]);
  const inner = R(["#c87868", "#d88878", "#e89c88", "#f8bca8", "#ffd4c4"]);
  const band = R(["#a82c50", "#c83c60", "#e86a80", "#ff9cac", "#ffc8d0"]);
  // 弓形の面を少し手前へ向けて、垂れ耳の形が分かる角度にする
  const TURN = Rz(-0.42);
  const mul = (A, B) => [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const r = i / 3 | 0, c = i % 3; return A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; });
  const place = (M, pv) => {
    const w = [TURN[0] * pv[0] + TURN[1] * pv[1], TURN[3] * pv[0] + TURN[4] * pv[1], pv[2]];
    S.xf(M, pv, [w[0] - pv[0], w[1] - pv[1], 0]);
  };
  function build(t, p) {
    // しゅん(0) → ぴょこん(1) → 戻る
    let u;
    if (t < 16) u = 0.12 - 0.12 * Math.sin(t / 16 * Math.PI);
    else if (t < 22) u = 0.12 + (t - 16) / 6 * 1.03;
    else if (t < 32) u = 1 + 0.15 * Math.cos((t - 22) * 1.3) * (1 - (t - 22) / 10);
    else u = 1 - (t - 32) / 16 * 0.88;
    const rise = u * 3 - (t < 16 ? -1 : 0);
    // カチューシャ（奥行きのある弓形）
    place(TURN, [0, 0, 0]);
    for (let a = 0; a <= 44; a++) {
      const an = a * Math.PI / 44;
      S.ell(Math.cos(an) * 12, 0, 26 + Math.sin(an) * 22, 2.4, 3, 2.4, band);
    }
    for (let a = 8; a <= 36; a += 2) { const an = a * Math.PI / 44; S.dot(Math.cos(an) * 13, 3, 27 + Math.sin(an) * 23, C("#ffc8d0"), 3); }
    for (const s of [-1, 1]) {
      const px = s * 9, pz = 36 + rise;
      place(mul(TURN, Ry(-s * (0.02 + u * 0.26))), [px, 0, pz]);
      const drop = (1 - u) * 3;
      // 先が丸く垂れる薄い葉形の耳
      const shape = [[-4, 2], [0, 6], [6, 6], [11, 0], [13, -14], [13, -29], [9, -37], [4, -36], [1, -25]];
      S.ypr(-1, 3, shape.map(q => [px + s * q[0], pz + q[1] - (q[1] < -10 ? drop * (-q[1] - 10) / 26 : 0)]), fur, (x, y, z, nx, ny) => {
        const ex = s * (x - px), ez = z - pz;
        if (ny < 0.5) return dark;
        const d = Math.hypot((ex - 5 - (-ez) * 0.08) / 3.8, (ez + 19 + drop * 0.6) / 13);
        if (d < 1) return inner;
        if (ex > 10.4 || ez < -32 - drop || (ez > -4 && ez < -2 && ex < 8)) return dark;
        return Math.floor(ex * 0.9 - ez * 0.45 + 90) % 6 === 0 ? dark : fur;
      });
      S.ell(px + s * 3, 1, pz, 6.5, 3.8, 5.5, fur);
      // 付け根のリボン
      S.ell(px - s * 2.5, 1.5, pz + 0.5, 2.8, 3.8, 3, band);
      S.xf(null);
    }
    // 気持ちのマーク
    if (t >= 20 && t < 32) {
      const k = Math.floor((t - 20) / 3);
      const q = S.proj(0, 0, 25);
      S.spark(q[0] - 3, q[1] - k, 2, C("#ffb020"), C("#fff4a0"));
      S.spark(q[0] + 4, q[1] + 5 - k, 1, C("#ffb020"), C("#fff4a0"));
      for (let j = 0; j < 4; j++) { S.fx(q[0], q[1] - 10 - k + j, C("#ff7030")); S.fx(q[0] - 6 + j / 2, q[1] - 9 - k + j, C("#ff7030")); S.fx(q[0] + 6 - j / 2, q[1] - 9 - k + j, C("#ff7030")); }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return puppy_ears_iso;
},
function(){
const hedge_maze_iso = (() => {
  // 生け垣の巨大迷路　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 39, K = 0.612; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const soil = R(["#6c4c28", "#8c6a38", "#a87c48", "#d0ac70", "#e8cc8c"]);
  const hedge = R(["#1c4830", "#2c6c38", "#3c8c40", "#5cb048", "#8cd058"]);
  const pole = R(["#a8a4b0", "#c8c4d0", "#f4f0e8", "#ffffff"]);
  const gold = R(["#a87010", "#c88c20", "#ffcc30", "#fff4a0"]);
  const MAP = [
    "#############",
    "#.....#.....#",
    "#.###.#.###.#",
    "#.#.......#.#",
    "#.#.##.##.#.#",
    "#...#...#...#",
    "###.#...#.###",
    "#...#...#...#",
    "#.#.#####.#.#",
    "#.#.......#.#",
    "#.####.####.#",
    "#...........#",
    "######.######"
  ];
  const wallAt = (i, j) => j >= 0 && j < 13 && i >= 0 && i < 13 && MAP[j][i] === "#";
  const CW = 4, at0 = i => (i - 6) * CW;
  // 入口から中央までの道順
  const route = (() => {
    const start = [6, 12], goal = [6, 6], prev = {}, q = [start];
    prev[start] = null;
    while (q.length) {
      const c = q.shift();
      for (const d of [[0, -1], [-1, 0], [1, 0], [0, 1]]) {
        const n = [c[0] + d[0], c[1] + d[1]];
        if (n[0] < 0 || n[0] > 12 || n[1] < 0 || n[1] > 12 || wallAt(n[0], n[1]) || n in prev) continue;
        prev[n] = c; q.push(n);
      }
    }
    const out = [];
    for (let c = goal; c; c = prev[c]) out.unshift([at0(c[0]), at0(c[1])]);
    return out;
  })();
  const along = s => {
    const i = Math.max(0, Math.min(route.length - 2, Math.floor(s))), f = Math.min(1, s - i);
    return [route[i][0] + (route[i + 1][0] - route[i][0]) * f, route[i][1] + (route[i + 1][1] - route[i][1]) * f];
  };
  function build(t, p) {
    S.box(-28, 28, -28, 28, -6, 0, soil, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return (((Math.floor(x) * 29 + Math.floor(y) * 17) % 23) + 23) % 23 === 0 ? F("#f8e4ac") : F("#e8cc8c");
      return z > -2 ? R(["#1c4830", "#2c6c38", "#46984a", "#5cb048", "#8cd058"]) : soil;
    });
    // 生け垣（横に連なるマスはまとめる）
    const leaves = (x, y, z, nx, ny, nz) => {
      const v = (((Math.floor(x) * 3 + Math.floor(y) * 5 + Math.floor(z) * 7) % 11) + 11) % 11;
      if (nz > 0.5) return v === 0 ? F("#5cb048") : v === 1 ? F("#b8ee74") : F("#88d058");
      return v === 0 ? F("#1c4830") : v === 1 ? F("#5cb048") : hedge;
    };
    for (let j = 0; j < 13; j++) {
      for (let i = 0; i < 13; i++) {
        if (!wallAt(i, j)) continue;
        let e = i;
        while (wallAt(e + 1, j)) e++;
        S.box(at0(i) - 2, at0(e) + 2, at0(j) - 1.6, at0(j) + 1.6, 0, 4, hedge, leaves);
        i = e;
      }
    }
    for (let i = 0; i < 13; i++) for (let j = 0; j < 12; j++) {
      if (wallAt(i, j) && wallAt(i, j + 1)) S.box(at0(i) - 1.6, at0(i) + 1.6, at0(j), at0(j + 1), 0, 4, hedge, leaves);
    }
    // 道を進む光の点
    const s = Math.min(1, t / 40) * (route.length - 1);
    for (let k = 14; k >= 1; k--) {
      const b = s - k * 0.3;
      if (b < 0) continue;
      const c = along(b);
      S.dot(c[0], c[1], 4.5, C(k > 7 ? "#ff9c30" : "#ffd838"), 60, 2, 1);
    }
    // 中央の旗
    S.cyl(0, 0, 0, 24, 0.9, 0.9, pole);
    for (let i = 0; i < 12; i++) {
      const w = Math.sin(p * 3 - i * 0.6);
      const o = w * i / 8;
      S.box(i + 0.5, i + 1.7, -1 + o * 0.6, 0.6 + o * 0.6, 15 + i * 0.35 + o, 23 - i * 0.2 + o, R(w > 0 ? ["#a82030", "#d42c38", "#ff6450", "#ff8c70"] : ["#8c1828", "#b82030", "#d42c38", "#e84848"]));
    }
    S.ball(0, 0, 25.5, 2.2, gold);
    const c = along(s);
    const q = S.proj(c[0], c[1], 5);
    for (const [dx, dy] of [[-1, 0], [0, -1], [1, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 1]]) S.fx(q[0] + dx, q[1] + dy, C("#d87810"));
    for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) S.fx(q[0] + dx, q[1] + dy, C("#ffffff"));
    if (t >= 40) S.spark(q[0], q[1], 2 + (t % 4 < 2 ? 3 : 1), C("#ffe040"), WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hedge_maze_iso;
},
function(){
const pressure_washer_iso = (() => {
  // 高圧洗浄機　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 53, K = 0.804; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const yel = R(["#a86408", "#dc9410", "#ffc41c", "#ffe050", "#fff6a8"]);
  const dark = R(["#17121f", "#2a2234", "#3c3a50", "#56546e", "#8886a8"]);
  const rim = R(["#6c748c", "#8c94ac", "#d8dee8", "#f4f6fc", "#ffffff"]);
  const red = R(["#8c1c28", "#b02830", "#d8343c", "#ff7a68", "#ffa898"]);
  const tile = R(["#8894ac", "#a0acc4", "#b8c4d8", "#e4ecf4", "#ffffff"]);
  function build(t, p) {
    const jit = t % 4 < 2 ? 0 : 1;
    // 床タイル（手前側は汚れ、奥はぴかぴか）
    S.box(-4, 27, -15, 17, -4, 0, tile, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return tile;
      if (Math.floor(x + 20) % 8 === 0 || Math.floor(y + 24) % 8 === 0) return F("#8894ac");
      if (y > 6) {
        for (const d of [[2, 11, 4], [10, 13, 3], [17, 9, 3.5], [22, 14, 3], [7, 8, 2]]) if (Math.hypot(x - d[0], y - d[1]) < d[2] + Math.sin(x * 2 + y) * 0.6) return F("#8a6a48");
      }
      return (Math.floor(x - y + 60) % 17 === 0 && y < 4) ? F("#ffffff") : F("#d8e4f0");
    });
    // 奥の持ち手と車輪
    for (const y of [-9, 3]) S.chain([[-21, y, 24], [-23, y, 38 + jit]], 1.5, 1.5, dark, null, 1);
    S.chain([[-23, -9, 38 + jit], [-23, 3, 38 + jit]], 2, 2, dark, null, 1);
    for (const y of [-10.5, 4.5]) S.ypr(y - 2, y + 2, circle(-18, 6, 6, 14), dark, (x, yy, z, nx, ny) => (Math.abs(ny) > 0.5 && Math.hypot(x + 18, z - 6) < 2.8 ? rim : dark));
    // 本体
    S.box(-22, -10, -8, 2, 3, 22 + jit, yel, (x, y, z, nx, ny, nz) => {
      if (ny > 0.5 && x > -20 && x < -12 && z > 7 && z < 19) {
        if (z > 15.5 && x < -17) return F(t % 12 < 6 ? "#70f088" : "#2c9c50");
        return F(Math.floor(z) % 3 === 0 ? "#1c1a2c" : "#3c3a50");
      }
      if (z < 6) return dark;
      return yel;
    });
    S.xpr(-22, -10, [[-8, 22 + jit], [2, 22 + jit], [0, 27 + jit], [-6, 27 + jit]], yel);
    S.cyl(-16, -3, 27 + jit, 30 + jit, 3.6, 3, red);
    // ホース
    const gz = 24 + jit;
    S.chain([[-10, -3, 9], [-3, -6, 2], [2, -4, 5], [0, -2, 17], [3, -1, gz + 2]], 1.6, 1.6, dark, null, 1);
    // 噴射銃
    S.chain([[5, 0, gz + 2], [3, 0, gz - 6]], 2.6, 2.2, dark, null, 1);
    S.chain([[8, 0, gz + 1], [7, 0, gz - 3]], 0.9, 0.9, red, null, 0.7);
    S.chain([[2, -1, gz + 3], [10, 0, gz + 3]], 2.8, 2.8, yel, null, 1);
    S.chain([[10, 0, gz + 3], [17, 0, gz - 1]], 1.4, 1.4, rim, null, 0.8);
    S.ball(17.5, 0, gz - 1.5, 2.6, dark);
    // 扇の水流
    const n = [19, 0, gz - 3];
    for (let i = 0; i < 9; i++) {
      const end = [20 + i * 0.2, -11 + i * 2.9, 0.5];
      const len = 24;
      for (let k = 1; k <= len; k++) {
        const u = k / len;
        const q = ((k - t * 2 + i * 5) % 12 + 12) % 12;
        if (q < 7) S.dot(n[0] + (end[0] - n[0]) * u, n[1] + (end[1] - n[1]) * u, n[2] + (end[2] - n[2]) * u, C(q < 2 ? "#ffffff" : i % 2 ? "#8cd4fa" : "#48a8ec"), 3);
      }
    }
    // 着水のしぶき
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 5) % 12) / 12;
      const q = S.proj(21 + (i % 2 ? 1 : -1) * k * 5, -11 + i * 2.2, Math.sin(k * Math.PI) * (4 + i % 4));
      S.fx(q[0], q[1], C("#dff4ff")); S.fx(q[0] + 1, q[1], C("#68c0f4"));
      if (i % 3 === 0) S.fx(q[0], q[1] - 1, WHITE);
    }
    if (t % 24 < 10) { const q = S.proj(12, -11, 4); S.spark(q[0], q[1], t % 24 < 5 ? 3 : 2, C("#ffe860"), WHITE); }
    if ((t + 12) % 24 < 10) { const q = S.proj(24, -13, 9); S.spark(q[0], q[1], 2, C("#ffe860"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pressure_washer_iso;
},
function(){
const mix_juice_iso = (() => {
  // 喫茶店のミックスジュース　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 60, K = 0.93; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const wood = R(["#6a3418", "#8a4a28", "#c87c40", "#eaa862", "#f8c888"]);
  const glass = R(["#6c98b0", "#8cb8cc", "#c4e4f0", "#eefaff", "#ffffff"]);
  const juice = R(["#c87820", "#e89430", "#f8ac38", "#fcbc48", "#ffd264"]);
  const foam = R(["#d8ac60", "#f0cc80", "#ffe6b0", "#fff4d8", "#ffffff"]);
  const straw = R(["#b8b4c8", "#d4d0e0", "#f4f2f8", "#ffffff"]);
  const red = R(["#a82030", "#c83040", "#e8404c", "#ff7078"]);
  const banana = R(["#d8a830", "#e8c048", "#f4d060", "#fff0a0", "#fffad0"]);
  function build(t, p) {
    const sw = Math.sin(p) * 2;
    // コースター
    S.cyl(0, 0, 0, 3, 19, 19, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return wood;
      const r = Math.hypot(x, y);
      return r > 16 ? F("#c87c40") : (Math.floor(x + 30) % 4 === 0 ? F("#d89050") : F("#eaa862"));
    });
    // 脚と底
    S.cyl(0, 0, 3, 5, 11, 10, glass);
    S.cyl(0, 0, 5, 13, 3, 3, glass);
    // グラス（中の果汁が透ける）
    const body = (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x);
      if (a > 1.55 && a < 1.85 && z > 17 && z < 30) return F("#ffffff");
      if (z > 32.5 + Math.sin(a * 3 + p * 2) * 0.8) return F("#e4f6fc");
      if (z < 15) return F("#f0a838");
      return ((Math.floor(a * 14) * 3 + Math.floor(z) * 7) % 23 === 0) ? F("#ffe08a") : juice;
    };
    S.cyl(0, 0, 13, 20, 5, 15, juice, body);
    S.cyl(0, 0, 20, 35, 15, 17, juice, body);
    // 泡
    S.cyl(0, 0, 35, 36.5, 16.2, 16.2, foam);
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9, r = 3.6 + Math.max(0, Math.sin(p * 2 + i * 1.7)) * 1.2;
      S.ball(Math.cos(a) * 10.5, Math.sin(a) * 10.5, 36, r, foam);
    }
    S.ell(0, 0, 36, 10, 10, 4.5, foam);
    // 曲がるストロー
    const bend = [-1 + sw * 0.3, -6 - sw * 0.3, 52], tip = [8 + sw, -13 - sw, 54];
    S.chain([[1, -3, 34], bend], 1.6, 1.6, straw, (x, y, z) => (Math.floor(z / 3) % 2 ? red : straw), 0.8);
    S.chain([bend, tip], 1.6, 1.6, straw, x => (Math.floor(x / 3) % 2 ? red : straw), 0.8);
    // 膨らんではじける泡
    for (const b of [[4, 3, 0], [-5, 4, 16], [3, -4, 32]]) {
      const k = (t + b[2]) % 24;
      const r = 1.2 + k / 9;
      if (k < 19) S.ball(b[0], b[1], 40 + k / 5, r, foam);
      else { const q = S.proj(b[0], b[1], 45); S.spark(q[0], q[1], 2, WHITE, C("#ffe6b0")); }
    }
    // 果物（オレンジの輪切りとバナナ）
    S.ypr(5, 8, circle(-15, 37, 8.5, 18), R(["#c86810", "#e07810", "#f08a18", "#ffa828"]), (x, y, z, nx, ny) => {
      const dx = x + 15, dz = z - 37, d = Math.hypot(dx, dz) / 8.5;
      if (ny < 0.5 || d > 0.82) return R(["#c86810", "#e07810", "#f08a18", "#ffa828"]);
      if (d > 0.66 || d < 0.16) return F("#fff0c8");
      const a = Math.atan2(dz, dx);
      return F(Math.abs(((a * 4 / Math.PI) % 1 + 1) % 1 - 0.5) > 0.4 ? "#fff0c8" : d < 0.4 ? "#ffb428" : "#ffc848");
    });
    S.ypr(8, 11, circle(14, 37, 5.5, 14), banana, (x, y, z, nx, ny) => (ny > 0.5 && Math.hypot(x - 14, z - 37) < 2.4 && (Math.floor(x + z) % 3 === 0) ? F("#a87820") : banana));
    // 水滴
    const d = t % 24;
    S.dot(-8, 13, 30 - d / 2.5, WHITE, 6, 1, 2);
    S.dot(9, 12, 32 - ((t + 12) % 24) / 2.5, C("#c4ecff"), 6, 1, 2);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mix_juice_iso;
},
function(){
const balloon_arch_iso = (() => {
  // バルーンアーチ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 57, K = 0.771; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const sets = [
    R(["#a83868", "#c8487c", "#f078a0", "#ffa8c4", "#ffd4e4"]),
    R(["#1c7090", "#2c90b0", "#4cbcd8", "#8ce0f0", "#d0f8fc"]),
    R(["#905c10", "#b87c18", "#e8ac28", "#ffd458", "#fff2a8"])
  ];
  const stand = R(["#7c7094", "#a89cbc", "#d0c8dc", "#f4f0f8", "#ffffff"]);
  const floorC = R(["#8c84a8", "#a8a0c0", "#c8c0dc", "#e4def0", "#f4f0fc"]);
  function build(t, p) {
    const balloon = (x, y, z, r, c) => {
      S.ell(x, y, z, r, r, r * 1.08, sets[c]);
      const q = S.proj(x - r * 0.1, y + r * 0.5, z + r * 0.6);
      S.fx(q[0], q[1], WHITE);
      if (r > 4) { S.fx(q[0] + 1, q[1], WHITE); S.fx(q[0], q[1] + 1, WHITE); }
    };
    // ステージと土台
    S.box(-29, 29, -9, 11, -3, 0, floorC);
    for (const x of [-22, 22]) {
      S.cyl(x, 0, 0, 5, 7, 6, stand);
      S.cyl(x, 0, 5, 7, 7, 7, sets[2]);
    }
    // 弓形の風船
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI - i * Math.PI / 14;
      const out = i % 2 ? 2 : -1;
      const x = Math.cos(a) * (22 + out), z = 27 + Math.sin(a) * (24 + out);
      const o = Math.sin(p * 2 + i * 0.9);
      balloon(x, i % 2 ? -2 : 2, (i === 0 || i === 14 ? 24 : z) + o, 6, i % 3);
    }
    // 脚の風船
    [[-22, 1, 13, 1, 1], [22, 1, 13, 0, 4], [-20, 2, 21, 2, 2], [20, 2, 21, 1, 3]].forEach(b => balloon(b[0], b[1], b[2] + Math.sin(p * 2 + b[4]), 5, b[3]));
    // 小さな風船
    [[-18, 7, 35, 2, 0], [18, 7, 35, 0, 2], [-9, 7, 48, 0, 4], [8, 7, 49, 1, 5], [-24, 7, 27, 0, 1], [24, 7, 27, 2, 3]].forEach(b => balloon(b[0], b[1], b[2] + Math.sin(p * 2 + b[4] * 1.3), 3, b[3]));
    // 紙吹雪
    for (let i = 0; i < 22; i++) {
      const y = 8 + ((i * 29) % 56 + Math.floor(t * 56 / N)) % 56;
      const x = 10 + (i * 37) % 60 + Math.round(Math.sin(p * 2 + i) * 2);
      const c = C(["#ff5c94", "#30b8dc", "#ffbc20", "#a878f0"][i % 4]);
      const flip = (Math.floor(t / 4) + i) % 3;
      S.fx(x, y, c);
      if (flip === 0) S.fx(x + 1, y, c); else if (flip === 1) S.fx(x, y + 1, c); else S.fx(x + 1, y + 1, c);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return balloon_arch_iso;
},
function(){
const luge_sled_iso = (() => {
  // リュージュ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 39, OY = 48, K = 0.741; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const ice = R(["#5484c0", "#80b4e4", "#b0d8f4", "#d0ecfc", "#ffffff"]);
  const steel = R(["#6a7090", "#98a0b8", "#c4ccdc", "#e8ecf8", "#ffffff"]);
  const red = R(["#8c1c30", "#b01c30", "#d8343c", "#ee4444", "#ff8c74"]);
  const suit = R(["#1c3480", "#2450ac", "#3068d8", "#4c84e8", "#80b0ff"]);
  const white = R(["#a8a4b8", "#c8c4d4", "#f4f0f8", "#ffffff"]);
  const helm = R(["#8c1c30", "#c82c38", "#f04c44", "#ff8c6c", "#ffc4a8"]);
  const skin = R(["#b87c54", "#e8aa7c", "#f8c89c"]);
  function build(t, p) {
    const lean = Math.sin(p) * 0.13;
    const bob = t % 6 < 3 ? 0 : 0.8;
    const flow = t * 4;
    const streak = (x, y, z, nx, ny, nz) => {
      const s = ((Math.floor(x - flow + y * 2) % 16) + 16) % 16;
      if (nz > 0.5) return s < 5 && Math.floor(y + 20) % 4 === 0 ? F("#ffffff") : F("#c4e4fa");
      return s < 3 && Math.floor(z) % 2 === 0 ? F("#d0ecfc") : ice;
    };
    // 氷の溝（奥は高い壁、手前は低い縁）
    S.box(-30, 30, -13, 13, -4, 2, ice, streak);
    S.xpr(-30, 30, [[-17, -4], [-11, -4], [-11, 3], [-13, 11], [-17, 13]], ice, streak);
    S.xpr(-30, 30, [[11, -4], [15, -4], [15, 5], [13, 6], [11, 3]], ice, streak);
    // そりと選手（左右に傾く）
    S.xf(Rx(lean), [0, 0, 2], [0, 0, bob]);
    for (const y of [-5, 5]) {
      S.chain([[14, y, 3.5], [-18, y, 3.5], [-23, y, 7]], 1.2, 1.2, steel, null, 0.9);
      for (const x of [-12, 9]) S.box(x - 1.5, x + 1.5, y - 1, y + 1, 4, 7, F("#6a7090"));
    }
    S.box(-16, 16, -6, 6, 7, 10, red, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.abs(y) > 4.4 ? F("#ff8c74") : red));
    // 脚（足先が進行方向）
    for (const y of [-3, 3]) {
      S.chain([[0, y, 13], [-13, y, 13.5], [-21, y, 13]], 3.6, 2.7, suit, null, 1.3);
      S.ell(-24, y, 14, 3, 2.6, 4, white, (x, yy, z) => (z < 13 ? red : white));
    }
    // 胴と腕
    S.chain([[0, 0, 14], [13, 0, 17]], 5.2, 5.8, suit, (x, y, z, nx, ny) => (ny > 0.5 && Math.abs(z - 14 - x * 0.23) < 0.9 ? F("#ffd838") : suit), 1.2);
    for (const y of [-6.5, 6.5]) {
      S.chain([[12, y * 0.85, 18], [8, y, 13], [2, y, 11.5]], 2.6, 2, y > 0 ? suit : R(["#142864", "#1c3480", "#2450ac", "#3068d8"]), null, 1);
      S.ball(0.5, y, 11.5, 2.2, red);
    }
    // 頭とヘルメット
    S.ball(19, 0, 22, 4, skin);
    S.ball(20, 0, 24, 8, helm, (x, y, z) => {
      if (x < 17 && z < 24.5) return x < 14.5 && z > 19 ? (Math.abs(z - 22 - (y - 2) * 0.3) < 0.8 ? F("#a8ecff") : F("#203c6c")) : null;
      if (z < 19.5) return null;
      if (Math.abs(y) < 1.2 && z > 26) return F("#ffffff");
      if (Math.abs(Math.abs(y) - 2.4) < 1 && z > 26) return F("#ffd838");
      return helm;
    });
    S.xf(null);
    // 氷片と速度線
    for (let i = 0; i < 12; i++) {
      const k = ((t + i * 2) % 12) / 12;
      const q = S.proj(12 + k * 17, (i % 2 ? 8 : -8) + (i % 3), 3 + Math.sin(k * 2.6) * (3 + (i % 5) * 2));
      S.fx(q[0], q[1], WHITE);
      if (i % 2) { S.fx(q[0] + 1, q[1], C("#90ccf4")); S.fx(q[0], q[1] - 1, C("#90ccf4")); }
    }
    [[-4, 14, 0], [6, -10, 5], [16, -8, 9], [22, 6, 3], [-14, -10, 7]].forEach(l => {
      const o = (t * 2 + l[2] * 2) % 12;
      for (let k = 0; k < 8; k++) {
        const q = S.proj(l[0] + o + k, l[1], 30 + (l[2] % 4) * 2);
        S.fx(q[0], q[1], C(k < 3 ? "#68b0ec" : "#a8d4f4"));
      }
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return luge_sled_iso;
},
function(){
const ittan_momen_iso = (() => {
  // 一反木綿　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 35, OY = 63, K = 1.047; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const cloth = R(["#b0a4be", "#d4cbd6", "#f2eee6", "#fffdf6", "#ffffff"]);
  const shadeC = R(["#9c90ac", "#b0a4be", "#d4cbd6", "#e4ded8", "#f2eee6"]);
  const hand = R(["#b0a4be", "#d4cbd6", "#f2eee6", "#ffffff"]);
  function build(t, p) {
    const mz = x => 24 + Math.sin(x * 0.17 - p * 2) * (1.5 + Math.max(0, x + 16) * 0.14);
    const my = x => Math.cos(x * 0.13 - p * 2) * (0.5 + Math.max(0, x + 16) * 0.08);
    const half = x => (x < -14 ? 12 * Math.sqrt(Math.max(0.12, 1 - ((-14 - x) / 11) ** 2)) : 12 - (x + 14) * 0.17);
    const hb = Math.sin(p * 2) * 2;
    // 布の本体（波打つ帯）
    for (let x = -24; x <= 24; x += 1.5) {
      const z = mz(x), y = my(x), h = half(x), s = Math.cos(x * 0.17 - p * 2);
      S.box(x - 0.9, x + 0.9, y - 2, y + 2, z - h, z + h, cloth, (lx, ly, lz, nx, ny, nz) => {
        if (nz > 0.5) return F("#ffffff");
        const v = (lz - z) / h;
        if (v < -0.62) return F(s > -0.35 ? "#d4cbd6" : "#b0a4be");
        if (v > 0.76) return F("#ffffff");
        return F(x < -6 ? "#fffdf6" : s > 0.45 ? "#ffffff" : s > -0.35 ? "#f2eee6" : "#d4cbd6");
      });
    }
    // 尾の丸まり
    const tz = mz(24), ty = my(24), spin = Math.sin(p * 2) * 0.5;
    for (let k = 0; k <= 30; k++) {
      const u = k / 30, a = -Math.PI / 2 + u * (Math.PI * 1.55 + spin), r = 7.5 - u * 4.4;
      S.ell(24 + Math.cos(a) * r, ty, tz + 4 + Math.sin(a) * r, 3.2 - u * 1.4, 2.4, 3.2 - u * 1.4, u > 0.35 && u < 0.7 ? shadeC : cloth);
    }
    // 目と口
    const front = (x, dz) => [x, my(x) + 2.2, mz(x) + dz];
    const blink = t > 30 && t < 34;
    for (const x of [-19, -9]) {
      const q = S.proj(...front(x, 3));
      const put = (dx, dy, c) => S.fx(q[0] + dx, q[1] + dy, C(c));
      if (blink) for (let i = -2; i <= 2; i++) put(i, 0, "#251728");
      else {
        for (let dy = -3; dy <= 3; dy++) for (let dx = -2; dx <= 2; dx++) if (!(Math.abs(dx) === 2 && Math.abs(dy) > 1)) put(dx, dy, "#251728");
        put(-1, -2, "#ffffff"); put(0, -2, "#ffffff"); put(-1, -1, "#ffffff"); put(1, 2, "#ff9c50");
      }
      S.dot(x + (x < -14 ? -2 : 2), my(x) + 2.2, mz(x) - 4, C("#f8a8a8"), 5, 3, 2);
    }
    const m = S.proj(...front(-14, -3));
    for (const [dx, dy] of [[-2, -1], [-1, 0], [0, 0], [1, 0], [2, -1]]) S.fx(m[0] + dx, m[1] + dy, C("#8c3448"));
    // 小さな手
    S.chain([[-5, my(-5) - 2, mz(-5) + 9], [0, my(-5) - 5, mz(-5) + 17 + hb]], 2.6, 1.9, hand, null, 1);
    S.ball(1, my(-5) - 5, mz(-5) + 18 + hb, 3, hand);
    S.chain([[-2, my(-2) + 2, mz(-2) - 5], [4, my(-2) + 9, mz(-2) - 13 - hb]], 2.8, 2, hand, null, 1);
    S.ball(5, my(-2) + 10, mz(-2) - 14 - hb, 3.4, hand);
    // 風
    [[14, 12, 0], [42, 9, 11], [8, 58, 19], [34, 66, 5]].forEach(w => {
      const o = (t + w[2]) % 24;
      if (o > 18) return;
      for (let k = 0; k < 7; k++) S.fx(w[0] + o + k, w[1] + Math.round(Math.sin((k + o) * 0.6)), C(k < 3 ? "#8ccce8" : "#b8e4f8"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ittan_momen_iso;
},
function(){
const sombrero_iso = (() => {
  // ソンブレロ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 48, K = 0.818; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const straw = R(["#96601c", "#bc842c", "#dcac48", "#f0cc6c", "#fce898"]);
  const under = R(["#7a4a14", "#96601c", "#bc842c", "#dcac48", "#f0cc6c"]);
  const red = R(["#8c1c30", "#b02830", "#d8343c", "#ff7a68", "#ffa898"]);
  const green = R(["#14643c", "#1c8048", "#2ca054", "#50c068", "#70dc80"]);
  const gold = F("#ffd838");
  function build(t, p) {
    const step = TAU / 8;
    const spin = t / N * step * 2;
    const bob = Math.sin(p * 2);
    const Z = 10 + bob;
    const wrap = v => ((v % 1) + 1) % 1;
    // つば
    S.cyl(0, 0, Z - 3, Z, 22, 26, under);
    S.cyl(0, 0, Z, Z + 1, 26, 26, straw, (x, y) => {
      const d = Math.hypot(x, y) / 26, a = Math.atan2(y, x);
      if (d > 0.74) {
        const u = wrap((a - spin) / step * 2);
        const zig = 0.84 + (Math.abs(u - 0.5) - 0.25) * 0.24;
        if (Math.abs(d - zig) < 0.05) return red;
        if (Math.abs(d - zig + 0.09) < 0.035) return green;
        return straw;
      }
      if (d > 0.68) return under;
      return Math.floor(d * 24) % 3 === 0 ? under : straw;
    });
    // 反り返ったふち
    for (let i = 0; i < 64; i++) {
      const a = i * TAU / 64;
      S.ball(Math.cos(a) * 25.5, Math.sin(a) * 25.5, Z + 2, 2.3, straw);
    }
    // 山と刺繍の帯
    S.cyl(0, 0, Z + 1, Z + 22, 12, 7.5, straw, (x, y, z, nx, ny, nz) => {
      const a = Math.atan2(y, x), h = z - Z;
      if (h < 9) {
        if (h > 7.6 || h < 2.4) return gold;
        const u = wrap((a - spin) / step);
        const zz = 3 + Math.abs(u - 0.5) * 6;
        return Math.abs(h - zz - 0.6) < 1.1 ? red : green;
      }
      return Math.floor(h) % 3 === 0 ? under : straw;
    });
    S.ell(0, 0, Z + 22, 7.5, 7.5, 5.5, straw, (x, y, z) => (Math.floor(z - Z) % 3 === 0 ? under : straw));
    // 房飾り
    for (let i = 0; i < 8; i++) {
      const a = i * step + spin;
      const x = Math.cos(a) * 27, y = Math.sin(a) * 27;
      const sw = Math.sin(p * 4 + i * 1.5) * 1.6;
      const c = Math.floor(i) % 2 ? red : green;
      const e = [x + Math.cos(a + 1.57) * sw, y + Math.sin(a + 1.57) * sw, Z - 4];
      S.line([x, y, Z + 1], e, C("#8a5a20"), 3);
      S.ball(e[0], e[1], e[2], 2.4, c);
      S.line([e[0], e[1], e[2] - 2], [e[0] - 1, e[1] + 1, e[2] - 6], c[2], 3);
      S.line([e[0], e[1], e[2] - 2], [e[0] + 1, e[1] - 1, e[2] - 5], c[3], 3);
    }
    if (t % 24 < 8) { const q = S.proj(-3, 6, Z + 23); S.spark(q[0], q[1], t % 24 < 4 ? 2 : 1, C("#fff6b0"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return sombrero_iso;
},
function(){
const warthog_iso = (() => {
  // イボイノシシ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 64, K = 0.972; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const skin = R(["#4c3c40", "#6e5a58", "#8c7670", "#a89088", "#c4aca0"]);
  const far = R(["#33262c", "#4c3c40", "#5a484c", "#6e5a58", "#8c7670"]);
  const snout = R(["#8c5c64", "#b07c7c", "#d09c94", "#ecc0b0", "#fcd8cc"]);
  const hair = R(["#140c12", "#1c1218", "#33222c", "#43303a", "#543c44"]);
  const ivory = R(["#c8b490", "#e0d0ac", "#f4ead0", "#fff8e4", "#ffffff"]);
  const hoof = R(["#140c14", "#2a1c28", "#3c2c38", "#564450"]);
  const dust = R(["#a88c68", "#c8a878", "#e0c8a0", "#f0dcb4"]);
  function build(t, p) {
    const bob = Math.abs(Math.sin(p * 4)) * 1.6 - 0.6;
    const sw = Math.sin(p * 4);
    const Z = 19 + bob;
    const leg = (x, y, ph, mat) => {
      const s = Math.sin(p * 4 + ph), lift = Math.max(0, Math.cos(p * 4 + ph)) * 4;
      const foot = [x, y + s * 4, 2.5 + lift];
      S.chain([[x, y, Z - 4], foot], 3.6, 2.3, mat, null, 1.2);
      S.box(foot[0] - 2.4, foot[0] + 2.4, foot[1] - 2.2, foot[1] + 3, foot[2] - 2.5, foot[2], hoof);
    };
    // 脚
    leg(-5.5, -11, 0, far);
    leg(-5.5, 6, Math.PI, far);
    leg(6, -11, Math.PI, skin);
    leg(6, 6, 0, skin);
    // 胴
    S.ell(0, -4, Z, 9, 15, 9.5, skin, (x, y, z) => ((((Math.floor(x * 0.8) * 7 + Math.floor(y * 0.8) * 5 + Math.floor(z * 0.8) * 3) % 13) + 13) % 13 === 0 ? far : skin));
    // 尻尾（ぴんと立てる）
    const tx = sw * 1.5;
    S.chain([[0, -17, Z + 3], [0, -21, Z + 8], [tx, -21, Z + 20]], 1.5, 1.2, far, null, 0.8);
    S.ell(tx, -21, Z + 23, 2.6, 2.6, 4.2, hair);
    // たてがみ
    for (let i = 0; i < 12; i++) {
      const y = 9 - i * 1.9, z = Z + (i < 4 ? 14 - i * 1.4 : 9 - (i - 4) * 0.35);
      const o = Math.sin(p * 4 - i * 0.6) * 1.1;
      S.chain([[0, y, z - 3], [0, y - 2 + o, z + 4 - i * 0.15]], 2, 0.6, i % 2 ? hair : far, null, 0.8);
    }
    // 頭と長い顔
    const hz = Z + 3;
    S.ell(0, 10, hz, 9.5, 8, 10, skin);
    S.chain([[0, 13, hz - 1], [0, 18, hz - 7]], 7, 5.2, skin, null, 1.2);
    S.ell(0, 20, hz - 9, 6, 4.4, 5, snout);
    for (const s of [-1, 1]) {
      S.dot(s * 2.2, 24.5, hz - 8, C("#3c2030"), 4, 2, 3);
      // 牙
      S.chain([[s * 4.5, 18, hz - 10], [s * 9, 20, hz - 10], [s * 11.5, 20, hz - 6], [s * 10.5, 19, hz - 1]], 2.1, 0.7, ivory, null, 0.8);
      // 顔のこぶ
      S.ball(s * 8, 14, hz - 3, 2.7, R(["#6e5a58", "#8c7670", "#a89088", "#c4aca0", "#d8c4b4"]));
      // 耳
      S.chain([[s * 6.5, 7, hz + 7], [s * 10.5, 6, hz + 14 + (s > 0 ? sw : 0)]], 2.8, 0.8, s > 0 ? skin : far, null, 0.8);
    }
    S.line([7.6, 7.5, hz + 9], [9.8, 7, hz + 12], C("#d09c94"), 4);
    // 目
    for (const s of [-1, 1]) {
      const e = [s * 6.3, 16.6, hz + 2.5];
      S.dot(e[0], e[1], e[2], C("#1c1018"), 6, 2, 3);
      S.dot(e[0], e[1], e[2], WHITE, 6.5);
      S.line([s * 4, 17.4, hz + 6.4], [s * 8.4, 15, hz + 5], C("#33222c"), 5);
    }
    // 土ぼこり
    for (let i = 0; i < 3; i++) {
      const k = ((t + i * 4) % 12) / 12;
      S.ball(-6 + i * 5, -16 - k * 10, 1.5 + k * 3, k < 0.6 ? 2 : 1.2, dust);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return warthog_iso;
},
function(){
const kushikatsu_iso = (() => {
  // 串カツの盛り合わせ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 44, OY = 53, K = 0.865; // K=画面への拡大率
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const px = new Uint32Array(img.data.buffer);
  const len = size * size;
  const col = new Uint32Array(len), lin = new Uint32Array(len);
  const dep = new Float32Array(len), oid = new Int16Array(len), nol = new Uint8Array(len);
  const TAU = Math.PI * 2;

  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
  function pack(c) { return (0xff000000 | (Math.round(c[2]) << 16) | (Math.round(c[1]) << 8) | Math.round(c[0])) >>> 0; }
  function mix(a, b, k) { return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]; }
  const C = h => pack(rgb(h));
  // 色の階段（暗→明の5段階）
  const R = list => { const o = list.map(C); while (o.length < 5) o.push(o[o.length - 1]); return o; };
  function ramp(h, dk) {
    const b = rgb(h), d = dk || 0.5, DARK = [36, 20, 52], LIGHT = [255, 246, 218];
    return [mix(b, DARK, d), mix(b, DARK, d * 0.5), b, mix(b, LIGHT, 0.3), mix(b, LIGHT, 0.62)].map(pack);
  }
  const F = h => R([h]);
  const OUT = C("#251728"), WHITE = C("#ffffff");

  function Rx(a) { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, -s, 0, s, c]; }
  function Ry(a) { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 1, 0, -s, 0, c]; }
  function Rz(a) { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, s, c, 0, 0, 0, 1]; }

  // 光は左上手前から。上面＝明、左面＝中、右面＝暗
  const LX = -0.25, LY = 0.5, LZ = 0.8, LL = Math.hypot(LX, LY, LZ);
  function shade(l) { return l > 0.9 ? 4 : l > 0.58 ? 3 : l > 0.1 ? 2 : l > -0.45 ? 1 : 0; }

  let prims = [], marks = [], tops = [], curM = null, curT = null, soft = 0;
  function world(x, y, z) {
    const m = curM, t = curT;
    return m ? [m[0] * x + m[1] * y + m[2] * z + t[0], m[3] * x + m[4] * y + m[5] * z + t[1], m[6] * x + m[7] * y + m[8] * z + t[2]] : [x, y, z];
  }
  function add(k, o) {
    o.k = k; o.M = curM; o.t = curT; o.no = soft; o.id = prims.length + 1;
    o.bc = world(o.c[0], o.c[1], o.c[2]);
    prims.push(o);
  }
  function prism(ax, a0, a1, pts, mat, pat) { // ax: 0=上下 1=奥行き(y) 2=横(x) に伸びる凸多角柱
    const u = ax === 2 ? 1 : 0, v = ax === 0 ? 1 : 2, w = ax === 0 ? 2 : ax === 1 ? 1 : 0;
    const pl = [];
    let area = 0;
    for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; area += p[0] * q[1] - q[0] * p[1]; }
    const dir = area > 0 ? 1 : -1;
    let lo0 = 1e9, lo1 = 1e9, hi0 = -1e9, hi1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const ex = q[0] - p[0], ey = q[1] - p[1], l = Math.hypot(ex, ey) || 1;
      const a = dir * ey / l, b = -dir * ex / l, n = [0, 0, 0, a * p[0] + b * p[1]];
      n[u] = a; n[v] = b; pl.push(n[0], n[1], n[2], n[3]);
      lo0 = Math.min(lo0, p[0]); hi0 = Math.max(hi0, p[0]); lo1 = Math.min(lo1, p[1]); hi1 = Math.max(hi1, p[1]);
    }
    const top = [0, 0, 0, a1], bot = [0, 0, 0, -a0];
    top[w] = 1; bot[w] = -1;
    pl.push(...top, ...bot);
    const c = [0, 0, 0];
    c[u] = (lo0 + hi0) / 2; c[v] = (lo1 + hi1) / 2; c[w] = (a0 + a1) / 2;
    add(0, { pl, c, r: Math.hypot(hi0 - lo0, hi1 - lo1, a1 - a0) / 2, mat, pat });
  }
  const S = {
    xf(M, pivot, move) { // pivotを中心に回して move だけずらす
      if (!M) { curM = null; curT = null; return; }
      const p = pivot || [0, 0, 0], v = move || [0, 0, 0];
      curM = M;
      curT = [p[0] + v[0] - (M[0] * p[0] + M[1] * p[1] + M[2] * p[2]), p[1] + v[1] - (M[3] * p[0] + M[4] * p[1] + M[5] * p[2]), p[2] + v[2] - (M[6] * p[0] + M[7] * p[1] + M[8] * p[2])];
    },
    soft(v) { soft = v ? 1 : 0; }, // 外周の線を付けない部品（湯気・水など）
    box(x0, x1, y0, y1, z0, z1, mat, pat) { prism(0, z0, z1, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], mat, pat); },
    vpr(z0, z1, pts, mat, pat) { prism(0, z0, z1, pts, mat, pat); },
    ypr(y0, y1, pts, mat, pat) { prism(1, y0, y1, pts, mat, pat); }, // pts は [x,z]
    xpr(x0, x1, pts, mat, pat) { prism(2, x0, x1, pts, mat, pat); }, // pts は [y,z]
    cyl(cx, cy, z0, z1, r0, r1, mat, pat) {
      add(1, { c: [cx, cy, (z0 + z1) / 2], q: [cx, cy, z0, z1, r0, (r1 - r0) / (z1 - z0)], r: Math.hypot(Math.max(r0, r1), (z1 - z0) / 2), mat, pat });
    },
    ell(cx, cy, cz, rx, ry, rz, mat, pat) { add(2, { c: [cx, cy, cz], e: [rx, ry, rz], r: Math.max(rx, ry, rz), mat, pat }); },
    ball(x, y, z, r, mat, pat) { S.ell(x, y, z, r, r, r, mat, pat); },
    chain(pts, r0, r1, mat, pat, step) { // 点列に沿って球を並べる（ひも・脚・串など）
      const seg = [];
      let tot = 0;
      for (let i = 0; i < pts.length - 1; i++) { const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1], pts[i + 1][2] - pts[i][2]); seg.push(l); tot += l; }
      const n = Math.max(1, Math.round(tot / (step || Math.max(0.8, Math.min(r0, r1) * 0.8))));
      for (let j = 0; j <= n; j++) {
        let d = tot * j / n, i = 0;
        while (i < seg.length - 1 && d > seg[i]) { d -= seg[i]; i++; }
        const k = seg[i] ? Math.min(1, d / seg[i]) : 0, a = pts[i], b = pts[i + 1] || a, r = r0 + (r1 - r0) * j / n;
        S.ell(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, r, r, r, mat, pat);
      }
    },
    proj(x, y, z) { const w = world(x, y, z); return [Math.floor(OX + K * (w[0] - w[1])), Math.floor(OY + K * ((w[0] + w[1]) * 0.5 - w[2]))]; },
    dot(x, y, z, c, bias, w, h) { // 立体上の点（手前の物には隠れる）
      const wp = world(x, y, z), q = S.proj(x, y, z);
      for (let j = 0; j < (h || 1); j++) for (let i = 0; i < (w || 1); i++) marks.push([q[0] + i, q[1] + j, wp[0] + wp[1] + wp[2] + (bias === undefined ? 2 : bias), c, soft]);
    },
    line(a, b, c, bias) {
      const p = S.proj(a[0], a[1], a[2]), q = S.proj(b[0], b[1], b[2]);
      const n = Math.max(1, Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1]));
      const wa = world(a[0], a[1], a[2]), wb = world(b[0], b[1], b[2]);
      const da = wa[0] + wa[1] + wa[2], db = wb[0] + wb[1] + wb[2], e = bias === undefined ? 2 : bias;
      for (let k = 0; k <= n; k++) marks.push([Math.round(p[0] + (q[0] - p[0]) * k / n), Math.round(p[1] + (q[1] - p[1]) * k / n), da + (db - da) * k / n + e, c, soft]);
    },
    fx(x, y, c) { tops.push([Math.round(x), Math.round(y), c]); }, // 画面座標の光やしぶき
    spark(x, y, r, c, c2) {
      for (let k = 1; k <= r; k++) { S.fx(x - k, y, c); S.fx(x + k, y, c); S.fx(x, y - k, c); S.fx(x, y + k, c); }
      S.fx(x, y, c2 || c);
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
      const A = dx * dx + dy * dy - kk * kk * dz * dz, B = ux * dx + uy * dy - kk * dz * w0, c = ux * ux + uy * uy - w0 * w0;
      const D = B * B - A * c;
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
      const A = ex * ex + ey * ey + ez * ez, B = x * ex + y * ey + z * ez, D = B * B - A * (x * x + y * y + z * z - 1);
      if (D < 0) return false;
      s = (-B + Math.sqrt(D)) / A;
      const nx = (x + s * ex) / rx, ny = (y + s * ey) / ry, nz = (z + s * ez) / rz, l = Math.hypot(nx, ny, nz) || 1;
      hnx = nx / l; hny = ny / l; hnz = nz / l;
    }
    hs = s; hlx = ox + s * dx; hly = oy + s * dy; hlz = oz + s * dz;
    return true;
  }

  function render(t) {
    prims = []; marks = []; tops = []; curM = null; curT = null; soft = 0;
    build(t, t * TAU / N);
    col.fill(0); dep.fill(-1e9); oid.fill(0); nol.fill(0);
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
          dep[i] = dv; oid[i] = p.id; nol[i] = p.no;
          col[i] = r[shade((nx * LX + ny * LY + nz * LZ) / LL)];
          lin[i] = r[0];
        }
      }
    }
    for (const m of marks) {
      const x = m[0], y = m[1];
      if (x < 1 || y < 1 || x > size - 2 || y > size - 2) continue;
      const i = y * size + x;
      if (col[i] && dep[i] > m[2]) continue;
      col[i] = m[3]; lin[i] = m[3]; dep[i] = m[2]; oid[i] = 0; nol[i] = m[4];
    }
    // 立体どうしの境目には濃い線、外周には輪郭線
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const i = y * size + x;
        if (col[i]) {
          const d = dep[i] + 7;
          const edge = oid[i] && !nol[i] && ((x > 0 && col[i - 1] && oid[i - 1] !== oid[i] && !nol[i - 1] && dep[i - 1] > d) ||
            (x < size - 1 && col[i + 1] && oid[i + 1] !== oid[i] && !nol[i + 1] && dep[i + 1] > d) ||
            (y > 0 && col[i - size] && oid[i - size] !== oid[i] && !nol[i - size] && dep[i - size] > d) ||
            (y < size - 1 && col[i + size] && oid[i + size] !== oid[i] && !nol[i + size] && dep[i + size] > d));
          px[i] = edge ? lin[i] : col[i];
        } else {
          px[i] = ((x > 0 && col[i - 1] && !nol[i - 1]) || (x < size - 1 && col[i + 1] && !nol[i + 1]) ||
            (y > 0 && col[i - size] && !nol[i - size]) || (y < size - 1 && col[i + size] && !nol[i + size])) ? OUT : 0;
        }
      }
    }
    for (const q of tops) {
      if (q[0] >= 1 && q[1] >= 1 && q[0] < size - 1 && q[1] < size - 1) px[q[1] * size + q[0]] = q[2];
    }
    ctx.putImageData(img, 0, 0);
  }

  const circle = (cx, cy, r, n) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i * TAU / n) * r, cy + Math.sin(i * TAU / n) * r]);

  const batter = R(["#8a4410", "#b86a14", "#dc9420", "#f4bc38", "#ffe070"]);
  const wood = R(["#a88450", "#c8a870", "#ecd098", "#fff0c4"]);
  const metal = R(["#6a7494", "#8892b0", "#a4aec8", "#d0d8e8", "#f4f8ff"]);
  const pot = R(["#3c1c18", "#5c2c20", "#8a442c", "#b86840", "#e09868"]);
  const sauce = R(["#1c0c0c", "#3c1408", "#5c200c", "#8a3418", "#b85830"]);
  const label = R(["#b8a888", "#d8c8a8", "#f4e8d0", "#fff8e8"]);
  function build(t, p) {
    const crumbs = (x, y, z) => {
      const v = (((Math.floor(x * 1.1) * 7 + Math.floor(y * 1.1) * 5 + Math.floor(z * 1.4) * 3) % 11) + 11) % 11;
      return v === 0 ? F("#fff2a8") : v === 1 ? F("#b86a14") : v === 2 ? F("#ffd050") : batter;
    };
    const katsu = (a, b, r) => {
      for (let i = 0; i <= 5; i++) {
        const u = i / 5, rr = r + (i % 2) * 0.7;
        S.ball(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, rr, batter, crumbs);
      }
    };
    // 銀の角皿
    S.box(-27, 8, -15, 19, 0, 2, metal, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return metal;
      if (x < -25 || x > 6 || y < -13 || y > 17) return F("#d0d8e8");
      const s = ((Math.floor(x + y) - t * 2) % 48 + 48) % 48;
      return s < 4 ? F("#f4f8ff") : F("#a4aec8");
    });
    // 皿の串（斜めに並ぶ）
    for (const x of [-20, -11, -2]) {
      S.chain([[x, 18, 5], [x, -13, 5]], 0.9, 0.9, wood, null, 0.7);
      katsu([x, 8, 6], [x, -9, 6], 3.7);
    }
    // ソース壺
    const cx = 17, cy = -2;
    S.cyl(cx, cy, 0, 5, 8, 10.5, pot);
    S.cyl(cx, cy, 5, 14, 10.5, 9, pot, (x, y, z) => (x + y - cx - cy > 7 && z > 6 && z < 12.5 && Math.abs(x - cx - y + cy) < 7 ? (z > 8 && z < 10.6 && Math.abs(x - cx - y + cy) < 4 ? F("#c8343c") : label) : pot));
    S.cyl(cx, cy, 14, 16, 10, 10, pot, (x, y, z, nx, ny, nz) => (nz > 0.5 && Math.hypot(x - cx, y - cy) < 7.8 ? sauce : pot));
    // 浸して持ち上げる串
    const lift = (0.5 - 0.5 * Math.cos(p)) * 14;
    const base = 13 + lift;
    for (let i = 0; i <= 5; i++) {
      const u = i / 5;
      const z = base + u * 13;
      if (z < 16.5) continue;
      S.ball(cx, cy, z, 4 + (i % 2) * 0.6, batter, (x, y, zz) => (zz < base + 7 + Math.sin(x * 1.3 + y) * 1.5 ? sauce : crumbs(x, y, zz)));
    }
    S.chain([[cx, cy, base + 13], [cx + 1, cy - 1, base + 23]], 0.9, 0.9, wood, null, 0.7);
    // 滴るソース
    if (lift > 5) {
      const d = (t % 8) / 8;
      const z = base - 2 - d * d * (base - 18);
      S.ball(cx, cy, z, 1.2, sauce);
    } else {
      const k = t % 6;
      S.dot(cx - 7 - k / 2, cy + 3, 18 + k / 2, C("#8a3418"), 4, 2, 1);
      S.dot(cx + 5, cy - 7 - k / 2, 18 + k / 2, C("#8a3418"), 4, 2, 1);
    }
    // 揚げたての照り
    if (t % 24 < 8) { const q = S.proj(-20, 4, 11); S.spark(q[0], q[1], t % 24 < 4 ? 2 : 1, C("#fff6b0"), WHITE); }
    if ((t + 12) % 24 < 8) { const q = S.proj(-2, -3, 11); S.spark(q[0], q[1], 1, C("#fff6b0"), WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kushikatsu_iso;
}
]);
