window.pixelBatch("4581-iso",[
function(){
const hammered_dulcimer_iso = (() => {
  // ハンマーダルシマー　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 55, K = 0.865; // K=画面への拡大率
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

  const wood = R(["#4a2016", "#7a3a1e", "#a85a28", "#cd7e38", "#eaa656"]);
  const dark = R(["#2c100c", "#4a2016", "#5c2a18", "#7a3a1e", "#8c4822"]);
  const head = R(["#7a1f30", "#b9303c", "#d8443c", "#e65a52", "#ff9a80"]);
  const stick = R(["#a8742c", "#c89248", "#e9b469", "#ffe0a0", "#fff0cc"]);
  const felt = R(["#c8a878", "#e8d0a0", "#fff0cc", "#fff8e4", "#ffffff"]);
  function build(t, p) {
    const half = y => 16 + (y + 15) / 30 * 10; // 奥が短く手前が長い台形
    const top = [[-16, -15], [16, -15], [26, 15], [-26, 15]];
    for (const q of [[-23, 12], [23, 12], [13, -12], [-13, -12]]) S.box(q[0] - 2, q[0] + 2, q[1] - 2, q[1] + 2, 0, 4, dark);
    S.vpr(3, 9, top, dark);
    S.vpr(9, 12, top, wood, (x, y, z, nx, ny, nz) => {
      if (nz < 0.5) return y > 14 && z > 10.5 ? F("#ffd08a") : wood;
      if (Math.abs(x) > half(y) - 2 || Math.abs(y) > 13.4) return F("#eaa656");
      for (const h of [-10, 10]) {
        const d = Math.hypot(x - h, y + 1);
        if (d < 3) return F("#3a1810");
        if (d < 4.6) return F("#f4c878");
      }
      return F(Math.sin(y * 1.2 + Math.sin(x * 0.16) * 2.2) > 0.75 ? "#eaa656" : "#cd7e38");
    });
    // 弦とピン
    for (let i = 0; i < 6; i++) {
      const y = -10.5 + i * 4.4, w = half(y) - 3;
      S.line([-w, y, 13], [w, y, 13], C(i % 2 ? "#e8e4f4" : "#ffe39a"), 1.5);
      S.dot(-w - 1, y, 13, C("#cfd4e6"), 2);
      S.dot(w + 1, y, 13, C("#cfd4e6"), 2);
      const gx = -w + ((t * 2 + i * 11) % N) * (2 * w - 2) / N;
      S.dot(gx, y, 13.3, WHITE, 2.5, 2, 1);
    }
    // 駒
    for (const bx of [-3.5, 5]) for (let i = 0; i < 6; i++) {
      const y = -10.5 + i * 4.4;
      S.box(bx - 1, bx + 1, y - 1, y + 1, 12, 14.5, dark);
      S.dot(bx, y, 15, C("#f8f0e0"), 3);
    }
    // 撥
    for (const [s, phase] of [[-1, 0], [1, Math.PI]]) {
      const lift = (0.5 - 0.5 * Math.cos(p * 4 + phase)) * 9;
      const hit = [s * 7, 1, 15 + lift], end = [s * 20, -14, 29 + lift * 0.4];
      S.chain([end, hit], 1.2, 1.1, stick, null, 0.9);
      S.ball(end[0], end[1], end[2], 3, head);
      S.chain([hit, [hit[0] - s * 4, hit[1] + 1, hit[2] - 1]], 1.6, 1.3, felt);
      if (lift < 1.4) {
        const q = S.proj(hit[0] - s * 4, hit[1] + 1, 14);
        S.spark(q[0], q[1], 2, C("#fff3a0"), WHITE);
        S.fx(q[0] - s * 4, q[1] - 2, C("#fff3a0"));
        S.fx(q[0] + s * 3, q[1] - 3, C("#fff3a0"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return hammered_dulcimer_iso;
},
function(){
const toy_train_track_iso = (() => {
  // ぐるぐるレール汽車　12fps・60コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 60, OX = 40, OY = 48, K = 0.857; // K=画面への拡大率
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

  const rail = R(["#6a3c18", "#8a5024", "#a86a30", "#d49a50", "#e8b468"]);
  const grass = R(["#2f5c30", "#3f7a38", "#56993f", "#74b84a", "#97d25c"]);
  const leaf = R(["#1c5030", "#2f7a3a", "#3f8c3c", "#5cae48", "#8cd05c"]);
  const floor = R(["#8c6a48", "#b08c60", "#d0ac78", "#e8cc98", "#f8e4b4"]);
  const arch = R(["#8c3820", "#a84428", "#d46434", "#f08a48", "#ffa860"]);
  const dark = R(["#1c1830", "#2c2640", "#3c3450", "#564c70", "#6a6284"]);
  const red = R(["#6c1424", "#8c1c30", "#c4262f", "#ee4438", "#ff8a6a"]);
  const blue = R(["#1c4880", "#2f6fc0", "#3c84d4", "#4c9ae4", "#8accff"]);
  const green = R(["#1c5838", "#2f8a50", "#3ca05c", "#48b466", "#8ce090"]);
  const gold = R(["#a87018", "#d89820", "#ffcf3d", "#ffe070", "#fff4a0"]);
  const cream = R(["#a89878", "#c8b898", "#f4e4c0", "#fff4d8", "#ffffff"]);
  function build(t, p) {
    const Rr = 21;
    const front = Math.PI / 4;
    const lift = a => { const d = Math.cos(a - front); return d > 0.7 ? Math.sin((d - 0.7) / 0.3 * Math.PI / 2) * 6 : 0; };
    const pos = a => [Math.cos(a) * Rr, Math.sin(a) * Rr, lift(a)];
    S.box(-27, 27, -27, 27, -4, 0, floor, (x, y, z, nx, ny, nz) => {
      if (Math.hypot(x, y) > 28.5) return null;
      if (nz > 0.5) {
        const q = pos(Math.atan2(y, x));
        const r = Math.hypot(x, y);
        if (q[2] > 1 && Math.abs(r - Rr) < 6) return F((Math.floor(x - y) % 7 === 0) ? "#a8e0ff" : "#4aa0d8");
        return r < 14 ? grass : floor;
      }
      return floor;
    });
    // レールと橋
    for (let i = 0; i < 80; i++) {
      const a = i * TAU / 80, q = pos(a), h = q[2];
      const tie = i % 4 === 0;
      S.cyl(q[0], q[1], h, h + 2, 3.3, 3.3, tie ? rail : floor, (x, y, z, nx, ny, nz) => {
        if (nz < 0.5) return rail;
        const d = Math.abs(Math.hypot(x, y) - Rr);
        return d > 1.4 && d < 2.6 ? rail : tie ? F("#c8884a") : F("#e8b468");
      });
      if (h > 1.5 && i % 4 === 2) S.cyl(q[0], q[1], 0, h, 2.2, 2.2, arch);
    }
    // 木
    for (const [x, y, s] of [[-5, -3, 0.85], [4, -5, 0.6], [-1, 6, 0.65]]) {
      S.cyl(x, y, 0, 3, 1.3, 1.3, rail);
      S.cyl(x, y, 3, 3 + 7 * s, 5 * s, 1.5 * s, leaf);
      S.cyl(x, y, 3 + 5 * s, 3 + 12 * s, 3.5 * s, 0.3, leaf);
    }
    // 車両
    const cars = [0, 1, 2].map(i => ({ i, a: p - i * 0.62 }));
    for (const c of cars) {
      const q = pos(c.a), h = q[2] + 2;
      const yaw = c.a + Math.PI / 2;
      S.xf(Rz(yaw), [0, 0, 0], [q[0], q[1], h]);
      for (const wx of [-3.6, 3.6]) for (const wy of [-4, 4]) {
        S.ball(wx, wy, 1.9, 2.1, dark);
        S.dot(wx, wy + (wy > 0 ? 1.8 : -1.8), 1.6 + ((t % 4) < 2 ? 0 : 0.6), C("#ffd24a"), 1);
      }
      if (c.i === 0) {
        S.box(-6.6, 6.6, -3.84, 3.84, 2.4, 4.8, dark);
        S.box(-6.6, 0, -4.2, 4.2, 4.8, 13.2, red, (x, y, z) => (z > 8 && z < 11.5 && ((x > -5 && x < -2) || (x < -6 && Math.abs(y) < 2.4)) ? F("#aee4ff") : red));
        S.box(-7.8, 1.2, -5.04, 5.04, 13.2, 15.6, gold);
        S.xpr(0, 7.2, circle(0, 7.2, 3.6, 10), red);
        S.ball(7.2, 0, 7.2, 1.8, gold);
        S.cyl(4.2, 0, 9.6, 14.4, 1.7, 1.7, dark);
        S.cyl(4.2, 0, 14.4, 16.2, 2.8, 2.8, dark);
      } else {
        const body = c.i === 1 ? blue : green;
        S.box(-6, 6, -4.2, 4.2, 2.4, 10.8, body, (x, y, z) => (z > 5.4 && z < 9 && (Math.abs(y) > 3.6 ? Math.abs(Math.abs(x) - 2.9) < 1.6 : Math.abs(y) < 1.9) ? F("#fff2a8") : body));
        S.box(-6.96, 6.96, -5.04, 5.04, 10.8, 12.6, cream);
        S.box(-4.8, 4.8, -3.12, 3.12, 12.6, 13.8, body);
      }
      S.xf(null);
    }
    // 煙
    const a = p, q = pos(a), yaw = a + Math.PI / 2;
    const chim = [q[0] + Math.cos(yaw) * 4.2, q[1] + Math.sin(yaw) * 4.2];
    S.soft(true);
    for (let k = 0; k < 3; k++) {
      const u = ((t + k * 5) % 15) / 15;
      S.ball(chim[0] - Math.cos(yaw) * u * 7, chim[1] - Math.sin(yaw) * u * 7, q[2] + 21 + u * 6, 1.2 + u * 1.4, R(["#c8c4dc", "#dcd8ec", "#f0eef8", "#ffffff"]));
    }
    S.soft(false);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return toy_train_track_iso;
},
function(){
const monster_truck_iso = (() => {
  // モンスタートラック　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 58, K = 0.892; // K=画面への拡大率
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

  const tire = R(["#17121f", "#2a2234", "#3e3650", "#4a4262", "#5a5270"]);
  const rim = R(["#5a607a", "#7a809a", "#aab0c4", "#d8dcea", "#ffffff"]);
  const body = R(["#6a1024", "#8a1830", "#d62c34", "#f2503a", "#ff7a5c"]);
  const steel = R(["#4a4c64", "#6a6c84", "#9aa0b4", "#c8ccda", "#eef0f8"]);
  const gold = F("#ffd23a");
  const dust = R(["#a07a58", "#c8a47c", "#e8d0a8", "#fff0d4"]);
  function build(t, p) {
    let h = 0, sq = 0;
    if (t < 24) h = Math.sin(t / 24 * Math.PI) * 10;
    else if (t < 30) sq = [2, 3, 2, 1, 0, -1][t - 24];
    else sq = t % 4 < 2 ? 0 : 0.8;
    h = Math.round(h);
    const by = h - sq, wy = h - (h > 2 ? 2 : 0);
    const spin = t * Math.PI / 6;
    // 路面の影と轍
    S.soft(true);
    S.vpr(-1, 0, [[-20, -14], [20, -14], [22, 0], [20, 14], [-20, 14], [-22, 0]], F("#8c88a4"), (x, y, z) => (Math.floor(x + 40 + (h > 0 ? 0 : t)) % 6 < 2 && Math.abs(Math.abs(y) - 10) < 3 ? F("#6a6684") : F("#a8a4bc")));
    S.soft(false);
    // タイヤ（左右4本）
    for (const wxp of [-12, 12]) for (const wyp of [-10, 10]) {
      const z = 10 + wy;
      S.ypr(wyp - 3.5, wyp + 3.5, circle(wxp, z, 8.6, 16), tire, (x, y, zz, nx, ny) => {
        if (Math.abs(ny) < 0.5) return Math.floor((Math.atan2(zz - z, x - wxp) - spin) / TAU * 20 + 40) % 2 ? tire : F("#5a5270");
        const dx = x - wxp, dz = zz - z, r = Math.hypot(dx, dz);
        if (r < 1.7) return F("#d62c34");
        if (r < 5.2) return Math.floor((Math.atan2(dz, dx) - spin) / TAU * 10 + 40) % 2 || r < 3 ? rim : F("#3c3450");
        return tire;
      });
      for (let k = 0; k < 10; k++) {
        const a = spin + k * TAU / 10;
        S.ell(wxp + Math.cos(a) * 9, wyp, z + Math.sin(a) * 9, 1.7, 3.6, 1.7, tire);
      }
    }
    // サスペンション
    S.box(-12, 12, -2, 2, 9 + wy, 11 + wy, steel);
    for (const x of [-12, 12]) {
      S.box(x - 1, x + 1, -7, 7, 9 + wy, 11 + wy, steel);
      for (const s of [-4, 4]) S.chain([[x, s, 10 + wy], [x * 0.5, s, 20 + by]], 1.2, 1.2, gold);
    }
    // 車体
    const flame = (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return body;
      const zz = z - by, u = x + 17;
      if (ny > 0.5) {
        const tongue = 26 - u * 0.12 + Math.sin(u * 0.75) * 2.4;
        if (u < 28 && zz < tongue - u * 0.05) return zz < tongue - 3 - u * 0.1 ? F("#ffd63a") : F("#ff8a20");
      }
      if (nx > 0.5) {
        if (zz > 23 && zz < 26 && Math.abs(y) > 3.5) return F("#ffd63a");
        if (zz < 24 && Math.abs(y) < 4) return F("#3c3450");
      }
      return zz < 21 ? R(["#4a0c1c", "#6a1024", "#8a1830", "#a82034"]) : body;
    };
    S.box(-17, 18, -8, 8, 19 + by, 28 + by, body, flame);
    S.xpr(-9, 6, [[-7, 28 + by], [7, 28 + by], [6, 36 + by], [-6, 36 + by]], body, (x, y, z, nx, ny, nz) => {
      const zz = z - by;
      if (nz < 0.5 && zz > 29.5 && zz < 34.5) {
        if (ny > 0.5 && x > -7 && x < 4 && Math.abs(x + 1.5) > 0.8) return F((Math.floor(x - z) % 7 === 0) ? "#e8fbff" : "#7ac8f0");
        if (nx > 0.5 && Math.abs(y) < 5) return F((Math.floor(y + z) % 7 === 0) ? "#c8ecff" : "#4a98d0");
      }
      return body;
    });
    S.box(-4, 3, -5, 5, 36 + by, 37.5 + by, tire);
    for (let k = 0; k < 3; k++) S.box(-2, 1, -5 + k * 4, -2.5 + k * 4, 37.5 + by, 39.5 + by, F((t + k * 4) % 12 < 6 ? "#fff6a0" : "#ffb020"));
    S.cyl(-12, -5, 28 + by, 36 + by, 1.6, 1.6, steel);
    S.cyl(-12, -5, 36 + by, 38 + by, 2.4, 2.4, rim);
    // 土煙
    if (t >= 24 && t < 36) {
      const u = (t - 24) / 12;
      for (const [x, y, s] of [[-20, 8, 5], [20, -8, 5], [-4, 18, 4], [18, 14, 4.5]]) {
        const r = s * (1 - u * 0.6);
        S.ball(x * (1 + u * 0.15), y * (1 + u * 0.15), 3 + u * 4, r, dust);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return monster_truck_iso;
},
function(){
const dagashiya_iso = (() => {
  // 駄菓子屋　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 43, OY = 55, K = 0.93; // K=画面への拡大率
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

  const wall = R(["#5a3028", "#7a4428", "#a8683a", "#c8884a", "#e8b468"]);
  const counter = R(["#6a3c1c", "#8a5428", "#b87a40", "#e8b468", "#f8d088"]);
  const tile = R(["#323a58", "#3e486a", "#5c6890", "#8490b4", "#a8b4d4"]);
  const stone = R(["#5c5866", "#706a78", "#8a8490", "#c4bec8", "#e0dce4"]);
  const lid = R(["#8c1c28", "#a82830", "#d8343c", "#ff7a68"]);
  const glass = R(["#8cb4cc", "#a8d0e4", "#cdeaf6", "#eefaff", "#ffffff"]);
  const sweets = ["#ff6a70", "#ffd44a", "#62c8f0", "#8ae070", "#ff9ad0", "#ffa040"];
  function build(t, p) {
    S.box(-18, 18, -13, 15, -3, 0, stone);
    S.box(-16, 16, -12, 4, 0, 27, wall, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return wall;
      if (ny > 0.5) {
        if (Math.abs(x) > 14 || z > 24) return wall;
        if (Math.abs(z - 9) < 0.8 || Math.abs(z - 15) < 0.8) return F("#b87a40");
        const i = Math.floor((x + 14) / 3);
        if (z > 9 && z < 13.5 && ((Math.floor(x + 14)) % 3) < 2) return F(sweets[(i * 5 + 1) % 6]);
        return F("#4a2420");
      }
      return (Math.floor(y + 20) % 5 === 0) ? F("#5a3028") : wall;
    });
    // 菓子台と瓶
    S.box(-15, 15, 4, 12, 0, 7, counter, (x, y, z, nx, ny, nz) => (nz < 0.5 && Math.floor(x + 20) % 7 === 0 ? F("#8a5428") : counter));
    [-10, 0, 10].forEach((x, n) => {
      S.cyl(x, 8, 7, 14, 4.4, 4.4, glass, (lx, ly, z, nx, ny, nz) => {
        if (nz > 0.5) return glass;
        const i = Math.floor((lx - x + 8) / 2.2), j = Math.floor(z / 2.2);
        if (z < 12 && (i + j) % 2 === 0) return F(sweets[(i + j * 2 + n * 2) % 6]);
        return lx - x < -2.2 && ly > 8 ? F("#ffffff") : glass;
      });
      S.cyl(x, 8, 14, 16, 3.2, 3.2, lid);
    });
    // のれん
    for (let i = 0; i < 4; i++) {
      for (let k = 0; k < 3; k++) {
        const o = Math.sin(p * 2 - i * 1.1 - k * 0.6) * k * 0.7;
        const x = -13 + i * 7;
        S.box(x + o, x + o + 6, 4.3, 5.3, 20 - (k + 1) * 2.4, 20 - k * 2.4 + 0.3, F(k === 2 ? "#2a3470" : "#3c4a94"), (lx, ly, z) => (k === 1 && Math.abs(lx - x - o - 3) < 1.5 ? F("#f4f0e8") : F(k === 2 ? "#2a3470" : "#3c4a94")));
      }
    }
    // 日除け
    S.xpr(-17, 17, [[4, 23], [12, 19.5], [12, 21.5], [4, 25.5]], wall, x => {
      const s = Math.floor((x + 17) / 4.3) % 3;
      return F(["#e8443c", "#fff0d8", "#48a860"][s]);
    });
    for (let i = 0; i < 8; i++) {
      const s = i % 3;
      S.ell(-14.8 + i * 4.3, 12, 19.3, 2.2, 0.8, 2, F(["#a82830", "#d8c4b0", "#2c7448"][s]));
    }
    // 瓦屋根
    S.xpr(-18, 18, [[-15, 27], [8, 27], [8, 28], [-4, 38], [-15, 29]], tile, (x, y, z, nx, ny, nz) => {
      if (nx > 0.6) return z < 34 && z > 28.5 && Math.abs(y + 4) < 7 ? wall : tile;
      const u = Math.floor(x + 30) % 5;
      if (Math.floor(z + 0.3) % 4 === 0) return F("#323a58");
      return F(u === 0 ? "#3e486a" : u < 3 ? "#8490b4" : "#5c6890");
    });
    S.box(-18.5, 18.5, -5, -3, 37, 40, tile);
    for (const x of [-18, 18]) S.box(x - 1.5, x + 1.5, -6, -2, 37, 41.5, tile);
    // 吊り風船
    const sw = Math.sin(p) * 1.5;
    S.line([-17, 8, 23], [-18 + sw, 13, 17], C("#f4f0e8"), 3);
    S.ell(-18 + sw, 13, 14, 3.6, 3.6, 4.2, R(["#a82850", "#c83c60", "#e04870", "#ff7a98", "#ffc0d0"]));
    S.line([-17, 8, 23], [-16 + sw, 17, 10], C("#f4f0e8"), 3);
    S.ell(-16 + sw, 17, 7, 3.6, 3.6, 4.2, R(["#1c6a9c", "#2480b8", "#2c98d0", "#5cc4f0", "#c0ecff"]));
    // 風車
    S.cyl(16, 13, 0, 15, 0.9, 0.9, counter);
    const c = S.proj(16, 14.5, 17);
    const cols = ["#ff5a60", "#ffd44a", "#48b4e8", "#70d060"];
    for (let k = 0; k < 4; k++) {
      const a = p * 2 + k * Math.PI / 2;
      for (let r = 1; r <= 6; r++) for (let w = 0; w <= (6 - r) * 0.14 + 0.45; w += 0.14) {
        const x = c[0] + Math.round(Math.cos(a + w) * r), y = c[1] + Math.round(Math.sin(a + w) * r);
        S.fx(x, y, C(cols[k]));
      }
    }
    S.fx(c[0], c[1], WHITE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dagashiya_iso;
},
function(){
const halo_sundog_iso = (() => {
  // 幻日と光の輪　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 42, OY = 60, K = 0.841; // K=画面への拡大率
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

  const rimC = R(["#4c80b8", "#5c94cc", "#6fa8e0", "#a8d6f4", "#d8f0ff"]);
  const snow = R(["#8ca8cc", "#b0c8e4", "#d4e8f8", "#eef8ff", "#ffffff"]);
  const ice = R(["#4c78a8", "#6c9cc8", "#94c0e4", "#bce0f4", "#e4f6ff"]);
  const sun = R(["#f0a028", "#ffc83c", "#ffe668", "#fff6b0", "#ffffff"]);
  const dog = R(["#f08838", "#ffbc48", "#ffd860", "#ffea80", "#ffffff"]);
  function build(t, p) {
    const pulse = 0.5 + 0.5 * Math.sin(p * 2);
    const Z = 33, Y = 0;
    // 氷の台座
    S.box(-20, 20, -10, 10, -2, 5, ice, (x, y, z, nx, ny, nz) => (nz > 0.5 ? snow : z > 3 ? snow : (Math.floor(x - y + z * 2 + 60) % 9 === 0 ? F("#e4f6ff") : ice)));
    // 立体の空（厚みのある円盤）
    S.ypr(Y - 7, Y, circle(0, Z, 25, 24), rimC, (x, y, z, nx, ny) => {
      if (ny < 0.5) return rimC;
      const dz = z - Z, r = Math.hypot(x, dz);
      const d = r - 15, w = pulse * 0.6;
      if (d > -0.4 - w && d < 5 + w) return F(d < 0.8 ? "#f0707a" : d < 1.8 ? "#ffab58" : d < 2.8 ? "#ffe766" : d < 3.7 ? "#8ee8a0" : d < 4.6 ? "#62b8f4" : "#a898ec");
      if (Math.abs(dz) < 0.7 && Math.abs(x) > 4) return F((Math.floor(x + 40 + t / 3) % 4) ? "#e8f6ff" : "#ffffff");
      const v = -dz + ((Math.floor(x) + Math.floor(z)) % 2 ? 1.2 : -1.2);
      return F(v < -13 ? "#6fa8e0" : v < -5 ? "#8ac0ec" : v < 6 ? "#a8d6f4" : v < 15 ? "#c8e8fa" : "#e8f4fa");
    });
    // 光の筋と太陽
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4 + p / 8;
      const ln = (k % 2 ? 10 : 12) + pulse * 2;
      S.line([Math.cos(a) * 5, 1, Z + Math.sin(a) * 5], [Math.cos(a) * ln, 1, Z + Math.sin(a) * ln], C("#fff6bc"), 1);
    }
    S.ball(0, 2, Z, 6.4 + pulse, sun);
    // 偽の太陽
    for (const s of [-1, 1]) {
      const q = 0.5 + 0.5 * Math.sin(p * 2 + s * 1.3);
      S.line([s * 18, 1, Z], [s * (24 + q * 2), 1, Z], WHITE, 1);
      S.ball(s * 18, 2, Z, 3.6 + q * 0.8, dog);
      const c = S.proj(s * 18, 6, Z);
      S.spark(c[0], c[1], q > 0.6 ? 5 : 3, C("#fffbe0"), WHITE);
    }
    // 氷の結晶の柱
    for (const [x, y, h, r] of [[-15, 5, 8, 2.6], [-11, 7, 5, 2], [15, 4, 7, 2.4], [11, 7, 4, 1.8]]) {
      S.cyl(x, y, 5, 5 + h, r, r * 0.8, ice);
      S.cyl(x, y, 5 + h, 5 + h + 3, r * 0.8, 0.2, snow);
    }
    // 氷の粒
    [[20, 24], [56, 12], [58, 38], [14, 38], [24, 60], [50, 56], [34, 8], [12, 50], [64, 24], [40, 20], [28, 44], [46, 44]].forEach((c, i) => {
      const k = (t + i * 7) % 24;
      if (k < 10) S.spark(c[0], c[1], k < 3 || k > 6 ? 1 : 2, WHITE, WHITE);
      else S.fx(c[0], c[1], C("#dff2ff"));
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return halo_sundog_iso;
},
function(){
const dugong_iso = (() => {
  // ジュゴン　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 33, OY = 51, K = 0.796; // K=画面への拡大率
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

  const skin = R(["#5c6078", "#7b8098", "#9ca2b6", "#bcc2d2", "#d8dce8"]);
  const belly = R(["#8c8498", "#b4aab8", "#d8ccd4", "#e8e0e8", "#f4f0f4"]);
  const lip = R(["#7b8098", "#9ca2b6", "#bcc2d2", "#dcdde8", "#f0eef4"]);
  const sand = R(["#8c6c40", "#a8804c", "#c8a464", "#e8cc88", "#fae4aa"]);
  const weed = [R(["#1c5830", "#2f8a4c", "#46a850", "#6cc85c", "#94dc68"]), R(["#14482c", "#1c6c3c", "#2f8a4c", "#46a850", "#6cc85c"])];
  function build(t, p) {
    const bob = Math.sin(p);
    const tail = Math.sin(p) * 4;
    const chew = Math.floor(t / 4) % 2;
    const Z = 18 + bob;
    const hide = (x, y, z) => (z < Z - 5.5 && y > -8 ? belly : skin);
    // 海底の砂
    S.cyl(6, 17, -3, 0, 13, 11.5, sand);
    // 尾とひれ（三日月形の尾は横向き）
    S.chain([[0, -10, Z], [0, -19, Z + tail * 0.4], [0, -25, Z + tail * 0.8]], 8, 3.2, skin, null, 1.6);
    const tz = Z + tail;
    for (const s of [-1, 1]) {
      S.vpr(tz - 1.5, tz + 1.5, [[0, -23], [s * 8, -28], [s * 15, -36], [s * 6, -33], [0, -28]], skin);
      S.line([s * 4, -27, tz + 1.8], [s * 12, -33, tz + 1.8], C("#d8dce8"), 1);
    }
    // 体と頭
    S.ell(0, -2, Z, 11.5, 15, 11, skin, hide);
    S.ell(0, 9, Z + 0.5, 10, 10, 10, skin, hide);
    S.ell(0, 17, Z - 5, 8.4, 6.5, 6.5, lip);
    for (const [x, z] of [[-4, -4], [-2, -6], [2, -6], [4, -4]]) S.dot(x, 22.6, Z + z, C("#70748c"), 4);
    S.dot(-2.5, 23, Z - 2.5, C("#3c3c58"), 5, 2, 1);
    S.dot(2.5, 23, Z - 2.5, C("#3c3c58"), 5, 2, 1);
    S.ell(0, 20.5, Z - 10.5, 3.6, 2.5, 1.6 + chew * 0.7, F("#6a3450"));
    // 目とほっぺ
    const blink = t > 40 && t < 44;
    for (const e of [[9, 12, Z + 3], [3, 18.2, Z + 3]]) {
      if (blink) S.dot(e[0], e[1], e[2], C("#1c1428"), 5, 3, 1);
      else { S.dot(e[0], e[1], e[2] + 1, C("#1c1428"), 5, 2, 3); S.dot(e[0], e[1], e[2] + 1, WHITE, 5.5); }
    }
    S.dot(8.5, 14, Z - 1, C("#f0a0a8"), 5, 3, 2);
    // 前ひれ
    const fl = Math.sin(p * 2) * 2;
    for (const s of [-1, 1]) S.chain([[s * 9, 4, Z - 5], [s * 13, 7 + fl, Z - 11], [s * 14, 10 + fl, Z - 13]], 3.2, 2.2, s < 0 ? skin : R(["#4c5068", "#6a6e88", "#7b8098", "#9ca2b6", "#bcc2d2"]), null, 1.2);
    // くわえた海草
    S.chain([[0, 22, Z - 10], [4 + chew, 24, Z - 14]], 1.1, 0.8, weed[0]);
    S.chain([[-1, 22, Z - 10], [-5 - chew, 24, Z - 13]], 1.1, 0.7, weed[1]);
    // 海草
    [[13, 16, 14, 0], [8, 24, 9, 1.4], [15, 22, 11, 2.6], [-3, 25, 7, 3.9], [2, 27, 9, 5]].forEach((g, i) => {
      const pts = [];
      for (let k = 0; k <= 4; k++) {
        const u = k / 4, o = Math.sin(p * 2 + g[3] - u * 3) * u * 2.4;
        pts.push([g[0] + o, g[1] - o, g[2] * u]);
      }
      S.chain(pts, 1.6, 1, weed[i % 2], null, 1);
    });
    // 泡
    S.soft(true);
    [[14, 34, 0], [22, 28, 17], [52, 26, 31], [66, 50, 9], [54, 66, 25]].forEach((b, i) => {
      const k = (t + b[2]) % N;
      const y = b[1] - Math.floor(k * 14 / N), x = b[0] + Math.round(Math.sin(k * Math.PI * 4 / N));
      if (y < 3) return;
      const r = i % 2 ? 1 : 2;
      for (let a = 0; a < 8; a++) S.fx(x + Math.round(Math.cos(a * Math.PI / 4) * r), y + Math.round(Math.sin(a * Math.PI / 4) * r), C(a > 3 && a < 7 ? "#e8fbff" : "#6cc0ec"));
    });
    S.soft(false);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return dugong_iso;
},
function(){
const mango_sticky_rice_iso = (() => {
  // マンゴーともち米の甘味　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 37, OY = 54, K = 0.829; // K=画面への拡大率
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

  const plate = R(["#2c5488", "#3a6ca8", "#4f8cc8", "#74b0e0", "#a8d4f0"]);
  const white = R(["#b8c4dc", "#d0d8ec", "#e4e8f4", "#f8f8fc", "#ffffff"]);
  const leaf = R(["#1c5c30", "#2c7a3c", "#46984a", "#62b44c", "#8cd058"]);
  const rice = R(["#b8b4c4", "#dcd8e0", "#f4f0ee", "#fcfaf8", "#ffffff"]);
  const sauce = R(["#d8b878", "#ecd49c", "#fff0c8", "#fff7dc", "#ffffff"]);
  const mango = R(["#d87a10", "#f4a018", "#ffc42c", "#ffe05c", "#fff6a8"]);
  const jug = R(["#8c94b0", "#b4bcd4", "#e4e8f4", "#f4f6fc", "#ffffff"]);
  function build(t, p) {
    // 皿
    S.cyl(0, 0, 0, 3, 23, 26, plate);
    S.cyl(0, 0, 3, 4, 26, 26, plate, (x, y) => {
      const r = Math.hypot(x, y);
      return r > 23.5 ? plate : r > 21 ? F("#b8c4dc") : white;
    });
    // バナナの葉
    S.vpr(4, 5, [[-20, 3], [-6, -12], [8, -2], [12, 14], [-4, 20]], leaf, (x, y) => (Math.floor(x * 1.3 - y * 0.4 + 40) % 6 === 0 ? F("#2c7a3c") : leaf));
    // もち米
    const grain = (x, y, z) => {
      const v = ((Math.floor(x * 0.9) * 7 + Math.floor(y * 0.9) * 13 + Math.floor(z) * 5) % 9 + 9) % 9;
      return v === 0 ? F("#c8c2d0") : v === 1 ? F("#ffffff") : rice;
    };
    S.ell(8, -7, 5, 12, 12, 10, rice, grain);
    // かかったソース
    const flow = (t % 24) / 24;
    S.ell(8, -7, 13.8, 6.5, 6.5, 2.8, sauce);
    S.chain([[10, -3, 15], [12, 0, 13], [14, 2, 9 - flow * 3]], 2.2, 1.4, sauce, null, 0.9);
    S.chain([[4, -5, 15], [2, -1, 12], [1, 2, 9 - Math.sin(p) * 2]], 2, 1.3, sauce, null, 0.9);
    S.chain([[13, -8, 14.5], [18, -9, 10], [19, -9, 7]], 1.7, 1, sauce, null, 0.9);
    [[7, -9, 17], [11, -6, 16.5], [5, -5, 16], [9, -4, 16]].forEach(c => S.dot(c[0], c[1], c[2], C("#8a5a20"), 4));
    // マンゴーの切り身（扇に並べる）
    for (let i = 0; i < 4; i++) {
      const x = -13 + i * 6.2, y = 8 + i * 0.8;
      S.xf(Ry(0.5), [x, y, 7]);
      S.ell(x, y, 8, 2.9, 10, 5.4, mango);
      S.xf(null);
      S.line([x + 1, y - 5, 13], [x + 2, y + 5, 12.5], C("#fff6a8"), 4);
    }
    // 葉
    const sw = Math.sin(p) * 1.5;
    S.line([16, -12, 6], [18 + sw, -14 - sw, 19], C("#2c7a3c"), 1);
    S.ell(16 + sw, -12 - sw, 20, 5, 4, 1.6, leaf);
    S.ell(21 + sw, -16 - sw, 18, 3.5, 3.5, 1.4, leaf);
    S.line([13 + sw, -12 - sw, 22], [19 + sw, -13 - sw, 22], C("#c8f0a0"), 2);
    // ソース注ぎ
    S.xf(Ry(0.55 + Math.sin(p) * 0.06), [-6, -10, 33]);
    S.cyl(-6, -10, 28, 38, 4.5, 6.5, jug, (x, y, z) => (z > 31 && z < 33.5 ? plate : jug));
    S.cyl(-6, -10, 38, 39, 5.4, 5.4, sauce);
    S.chain([[-12, -10, 36], [-15, -10, 33], [-11, -10, 30]], 1.1, 1.1, jug, null, 0.8);
    S.ball(0, -10, 37.5, 1.8, jug);
    S.xf(null);
    // 注がれる筋
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      pts.push([1 + u * 6 + Math.sin(u * 6 - p * 2) * 0.5, -10 + u * 3, 33 - u * u * 17]);
    }
    S.chain(pts, 1.1, 1.3, sauce, null, 0.8);
    const k = (t * 2) % 8;
    S.dot(1.5 + k * 0.7, -9 + k * 0.3, 32 - k * k * 0.25, WHITE, 4);
    if (t % 24 < 6) { const q = S.proj(-9, 10, 16); S.spark(q[0], q[1], 2, C("#fffbd0"), WHITE); }
    if (t % 12 < 6) { const q = S.proj(12, -2, 18); S.fx(q[0], q[1], WHITE); }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mango_sticky_rice_iso;
},
function(){
const rakugo_teller_iso = (() => {
  // 落語家　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 40, OY = 53, K = 0.909; // K=画面への拡大率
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

  const red = R(["#7a1c38", "#a82c44", "#b83446", "#d04a58", "#ff8a84"]);
  const kimono = R(["#141a40", "#1c2450", "#2c3a74", "#40529a", "#5c72c0"]);
  const skin = R(["#c8845c", "#e8aa7c", "#f8c89c", "#ffd8b0", "#ffe8cc"]);
  const hair = R(["#1c1428", "#241a30", "#3c3048", "#524464", "#6a5c78"]);
  const white = R(["#a8a4b8", "#c8c4d4", "#eeeaf0", "#f8f6fc", "#ffffff"]);
  const gold = R(["#a87820", "#c89a3c", "#e8b848", "#ffd24a", "#fff0a0"]);
  const fan = R(["#8a5a2c", "#b88c48", "#e8c47c", "#fff0c4"]);
  function build(t, p) {
    const c = t % 24;
    const up = c < 8 ? c / 8 : c < 18 ? 1 : (24 - c) / 6;
    const slurp = c >= 8 && c < 18;
    const lean = up * 1.5;
    // 座布団
    S.box(-18, 18, -16, 17, 0, 6, red, (x, y, z, nx, ny, nz) => {
      if (nz > 0.5) return Math.abs(x) > 16.4 || y > 15.4 || y < -14.4 ? F("#ff8a84") : F("#d04a58");
      return z < 2 ? F("#7a1c38") : red;
    });
    for (const [x, y] of [[-18, 17], [18, 17], [18, -16]]) { S.ball(x, y, 3, 2.3, gold); S.line([x, y, 3], [x, y + 1, -1], C("#e8a82c"), 4); }
    // 正座の脚
    S.ell(0, 5, 9, 15, 11, 5.5, kimono, (x, y, z) => (Math.abs(x) < 0.7 && y > 6 ? F("#141a40") : kimono));
    // 胴
    S.cyl(0, -1, 9, 26, 10.5, 7.5, kimono, (x, y, z, nx, ny) => {
      if (z < 13.5) return z > 12.5 ? F("#ffdc7a") : gold;
      if (y > -1) {
        const v = (z - 17) * 0.45;
        if (z > 17 && Math.abs(x) < v) return Math.abs(x) < v - 1.6 && z > 21 ? skin : F("#f4f0e8");
        if (z > 16 && Math.abs(Math.abs(x) - v) < 1) return F("#141a40");
      }
      return kimono;
    });
    // 頭
    const hz = 34.5, hy = lean;
    // 顔は少し手前向きに
    const fc = Math.cos(0.42), fs = Math.sin(0.42);
    S.ell(0, hy, hz, 10, 9.6, 9.8, skin);
    for (const s of [-1, 1]) S.ell(s * 9.6 * fc - 0.5 * fs, hy - s * 9.6 * fs - 0.5 * fc, hz - 1.5, 2, 2, 2.6, skin);
    S.ell(0, hy - 0.8, hz + 1.2, 10.6, 10.3, 9.8, hair, (x, y, z) => {
      const front = x * fs + (y - hy) * fc, lat = x * fc - (y - hy) * fs;
      if (z < hz + 4.6 && front > 3 && Math.abs(lat) < 8.5) return null;
      if (z < hz - 2 && front > -3) return null;
      return hair;
    });
    // 顔
    const face = (x, z, col, w, h) => {
      const d = 1 - (x / 10) * (x / 10) - ((z - hz) / 9.8) * ((z - hz) / 9.8);
      const v = 9.6 * Math.sqrt(Math.max(0, d));
      S.dot(x * fc + v * fs, hy + v * fc - x * fs, z, C(col), 5, w, h);
    };
    for (const s of [-1, 1]) {
      const ex = s * 3.6;
      face(ex + 0.6, hz + 2.8, "#3c2430", 3, 1);
      if (slurp) face(ex + 0.6, hz - 0.2, "#1c1428", 3, 1);
      else { face(ex, hz + 0.6, "#1c1428", 2, 3); face(ex, hz + 0.6, "#ffffff", 1, 1); }
      face(s * 5.8, hz - 2.8, "#f49088", 2, 2);
    }
    face(0, hz - 1.6, "#c8845c", 1, 1);
    if (slurp) { face(0.4, hz - 4, "#7a2030", 2, 3); face(0.4, hz - 5, "#f07080", 2, 1); }
    else face(1, hz - 4.4, "#7a2030", 4, 1);
    // 手ぬぐい（器）を持つ手
    S.chain([[8, -1, 23], [13, 4, 17]], 3.8, 3.6, kimono, null, 1.2);
    S.chain([[13, 4, 17], [8, 11, 17]], 3.6, 2.8, kimono, null, 1.2);
    S.ball(6.5, 13, 17, 2.4, skin);
    S.box(1, 10, 11, 16, 17.5, 21.5, white, (x, y, z) => (z > 18.6 && z < 20 ? F("#4f8cc8") : white));
    // 扇子を持つ手
    const hand = [-8 + up * 2, 11 + up * 1, 17 + up * 5];
    S.chain([[-8, -1, 23], [-13, 5, 18]], 3.8, 3.4, kimono, null, 1.2);
    S.chain([[-13, 5, 18], hand], 3.4, 2.8, kimono, null, 1.2);
    S.ball(hand[0], hand[1] + 0.5, hand[2], 2.4, skin);
    const tip = [3 - up * 2, 13 - up * 1.5, 21 + up * 7];
    S.chain([hand, tip], 1.1, 0.9, fan, null, 0.7);
    // すする麺と湯気
    if (slurp) {
      const o = (c % 4 < 2) ? 0 : 1;
      for (let k = 0; k < 6; k++) S.dot(tip[0] + Math.sin((k + c) * 1.4) * 0.8, tip[1], tip[2] - k, C("#f8e0a0"), 4);
      const q = S.proj(0, 0, hz);
      for (let k = 0; k < 4; k++) { S.fx(q[0] + 15 + k, q[1] - 6 - k + o, C("#ffb84a")); S.fx(q[0] + 16 + k, q[1] + o, C("#ffb84a")); S.fx(q[0] + 15 + k, q[1] + 5 + k / 2 - o, C("#ffb84a")); }
    } else {
      for (let k = 0; k < 3; k++) {
        const u = (t + k * 8) % 24;
        const q = S.proj(3 + k * 3, 14, 23 + u / 2);
        S.fx(q[0] + Math.round(Math.sin(u / 3)), q[1], C("#b8c4e8"));
        S.fx(q[0] + Math.round(Math.sin((u + 2) / 3)), q[1] - 1, C("#b8c4e8"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return rakugo_teller_iso;
},
function(){
const daphnia_iso = (() => {
  // ミジンコ　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 51, OY = 69, K = 1.029; // K=画面への拡大率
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

  const gl = R(["#5aa8c0", "#84ccd8", "#aee6e8", "#d4f6f2", "#f4ffff"]);
  const edge = R(["#2c6c8c", "#3c8ca8", "#5aa8c0", "#84ccd8", "#aee6e8"]);
  const gut = R(["#1c4c34", "#2c6c48", "#4c9a48", "#64b450", "#c8ec70"]);
  const egg = R(["#a87820", "#d8a040", "#f8cc60", "#fff0a0"]);
  const heart = R(["#a82c48", "#d04458", "#f0606c", "#ffc0c4"]);
  const eye = R(["#100c1c", "#1c1430", "#2c2448", "#3c3460", "#645c90"]);
  function build(t, p) {
    // 24コマごとの跳ねる泳ぎ
    const c = t % 24;
    const hop = c < 6 ? c : 6 - (c - 6) / 3;
    const beat = c < 6 ? c / 6 : 1 - (c - 6) / 18;
    const Z = 24 + hop;
    const antenna = (s, ang, mat) => {
      const o = [s * 7, 8, Z + 8];
      const at = (b, a, l) => [b[0] + s * l * 0.55, b[1] + Math.cos(a) * l * 0.8, b[2] + Math.sin(a) * l];
      const e = at(o, ang, 11);
      S.chain([o, e], 2.4, 1.7, mat, null, 1);
      for (const d of [-0.6, 0.05, 0.65]) {
        const tip = at(e, ang + d, 10);
        S.chain([e, tip], 1.1, 0.6, mat, null, 0.7);
        const mid = [(e[0] + tip[0]) / 2, (e[1] + tip[1]) / 2, (e[2] + tip[2]) / 2];
        S.line(mid, at(mid, ang + d + 0.9, 4.5), C("#3c8ca8"), 1);
      }
    };
    antenna(-1, 1.9 - beat * 1.8, edge);
    // 尾の棘
    S.chain([[0, -9, Z - 9], [0, -16, Z - 16], [0, -21, Z - 19]], 2.2, 0.6, edge, null, 0.8);
    // 体（透ける殻：内臓を模様として描く）
    const pts = [[9, 7], [4, 11], [-2, 9], [-6, 3], [-7, -4], [-4, -9], [0, -9]];
    const dist = (y, z) => {
      let m = 99, at = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const ax = pts[i][0], ay = pts[i][1], dx = pts[i + 1][0] - ax, dy = pts[i + 1][1] - ay;
        let k = ((y - ax) * dx + (z - ay) * dy) / (dx * dx + dy * dy); k = k < 0 ? 0 : k > 1 ? 1 : k;
        const d = Math.hypot(ax + k * dx - y, ay + k * dy - z);
        if (d < m) { m = d; at = i + k; }
      }
      return [m, at];
    };
    S.ell(0, 0, Z, 8.5, 14, 16.5, gl, (x, y, z) => {
      const dz = z - Z;
      const g = dist(y, dz);
      if (g[0] < 1.4) return ((g[1] - t / 8) % 1 + 1) % 1 < 0.25 ? F("#c8ec70") : gut;
      if (g[0] < 2.6) return F("#2c6c48");
      const hb = t % 6 < 3 ? 3.2 : 2.4;
      if (Math.hypot(y - 0.5, dz - 10) < hb) return heart;
      for (const e of [[2, -1], [-1, -4], [3, -5.5]]) if (Math.hypot(y - e[0], dz - e[1]) < 2.4) return egg;
      const rim = (y / 14) * (y / 14) + (dz / 16.5) * (dz / 16.5);
      if (rim > 0.72 && x > 0 && y < 4) return edge;
      return (Math.floor(y * 1.5) + Math.floor(dz * 1.5)) % 7 === 0 && y < 0 ? F("#84ccd8") : gl;
    });
    // 頭と口先
    S.ell(0, 11, Z + 6, 7.5, 8, 8, gl);
    S.chain([[0, 16, Z + 1], [0, 20, Z - 4], [0, 19, Z - 9]], 2.6, 0.8, gl, null, 0.8);
    // 一つ目
    S.ball(4, 16.5, Z + 7.5, 4.6, eye);
    S.dot(5, 21, Z + 10, WHITE, 6, 2, 2);
    S.dot(8, 20, Z + 5.5, C("#b8b0e8"), 6);
    // 脚
    for (let i = 0; i < 4; i++) {
      const o = Math.sin(p * 6 + i * 1.3) * 2;
      S.line([5, 8 - i * 3.4, Z - 8 - i], [7, 12 - i * 3.4 + o, Z - 17 - i * 0.5], C("#3c8ca8"), 3);
    }
    antenna(1, 1.3 - beat * 1.5, gl);
    // 水の粒
    S.soft(true);
    [[10, 56], [62, 16], [13, 14], [66, 44], [30, 70]].forEach((b, i) => {
      const y = Math.round(b[1] - ((t + i * 11) % 24) / 4);
      S.fx(b[0], y, C("#8cd0f0")); S.fx(b[0] + 1, y, C("#d8f4ff")); S.fx(b[0], y + 1, C("#8cd0f0")); S.fx(b[0] + 1, y + 1, C("#8cd0f0"));
    });
    if (c > 1 && c < 8) for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) S.fx(34 + k * 7, 66 - k + j, C("#a8e0f4"));
    S.soft(false);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return daphnia_iso;
},
function(){
const height_meter_iso = (() => {
  // 身長計　12fps・48コマ（2:1アイソメトリック立体）
  // 画面の1点ごとに視線(1,1,1)を飛ばし、立体との交点で上面・左面・右面の明暗を決める。
  const size = 80, N = 48, OX = 41, OY = 61, K = 0.804; // K=画面への拡大率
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

  const white = R(["#8c94ac", "#b4bcd0", "#e8e8f0", "#f4f4fa", "#ffffff"]);
  const post = R(["#b89440", "#e8c468", "#f4dc90", "#fff0b8", "#fff8e0"]);
  const blue = R(["#1c5080", "#2c78a8", "#48a8d8", "#68c0e4", "#8cd4f4"]);
  const red = R(["#7a1c2c", "#a82838", "#e8484c", "#ff8a70", "#ffc4a8"]);
  const steel = R(["#6c748c", "#8c94ac", "#b4bcd0", "#d8dee8", "#ffffff"]);
  const pad = R(["#1c6c68", "#2c8c84", "#62c4b4", "#62c4b4", "#8ce0d0"]);
  function build(t, p) {
    const top = 46, low = 29;
    let z;
    if (t < 6) z = top;
    else if (t < 20) { const u = (t - 6) / 14; z = top - (top - low) * u * u; }
    else if (t < 24) z = low + [2, 1, 0, 0][t - 20];
    else if (t < 32) z = low;
    else { const u = (t - 32) / 16; z = low + (top - low) * (0.5 - 0.5 * Math.cos(u * Math.PI)); }
    // 台と足形マット
    S.box(-12, 12, -15, 18, 0, 5, white, (x, y, zz, nx, ny, nz) => (nz > 0.5 ? white : zz < 2 ? steel : white));
    S.box(-9, 9, -6, 15, 5, 6, pad, (x, y) => {
      for (const s of [-4, 4]) {
        if (Math.hypot(x - s, (y - 4) * 0.55) < 2.6) return F("#2c8c84");
        if (Math.hypot(x - s, y - 10) < 1.5) return F("#2c8c84");
      }
      return pad;
    });
    // 支柱と目盛り
    S.box(-4, 4, -14, -8, 5, 54, post, (x, y, zz, nx, ny, nz) => {
      if (nz > 0.5) return post;
      const k = Math.floor(zz) % 9;
      if (ny > 0.5) {
        if (Math.floor(zz) % 3 === 0 && x < (k === 0 ? 2 : -0.5)) return F("#3c3450");
        if (k < 2 && x > 1.5) return F("#d84048");
      }
      return post;
    });
    S.box(-5, 5, -15, -7, 54, 58, blue);
    S.box(-6, 6, -16, -6, 5, 10, blue);
    // 頭当て板と読み取り部
    S.box(-6, 6, -15, -6, z - 2, z + 8, steel, (x, y, zz, nx, ny, nz) => {
      if (ny > 0.5 && Math.abs(x) < 4.4 && zz > z + 1 && zz < z + 6.5) return Math.abs(zz - z - 4.6) < 0.7 || (Math.abs(zz - z - 2.8) < 0.7 && x < 1) ? F("#8ce8a0") : F("#2c3450");
      return steel;
    });
    S.ball(6.5, -10, z + 3, 2, red);
    S.box(-3, 3, -6, 5, z, z + 2, steel);
    S.box(-8, 8, 3, 15, z - 2, z + 2, red);
    // こつん
    if (t >= 20 && t < 28) {
      const r = (t - 20) >> 1;
      for (const q of [[-11 - r, 14], [-2, 19 + r], [11 + r, 6]]) {
        const s = S.proj(q[0], q[1], low - 3);
        S.spark(s[0], s[1] + r, t < 24 ? 2 : 1, C("#ffc828"), C("#fff4a0"));
      }
    }
    if (t >= 6 && t < 20) {
      for (const q of [[-8, 9], [0, 12], [8, 7]]) {
        const s = S.proj(q[0], q[1], z + 4);
        for (let k = 0; k < 4; k++) S.fx(s[0], s[1] - 3 - k, C("#9cc8f0"));
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return height_meter_iso;
}
]);
