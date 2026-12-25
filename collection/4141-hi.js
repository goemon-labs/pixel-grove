window.pixelBatch("4141-hi",[
function(){
const moxa_cupping_hi = (() => {
  // お灸　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = mat("8a5448 b9806a dea286 f8c8a4 ffe6cc fff6ea", "soft");
  const PAPER = mat("6a3c22 a8704a d8a878 f4d4a0 fff0d0", "grainV");
  const MOXA = mat("2a1c14 544030 7c6648 a89470 d4c49c f0e4c0", "fur", 0.14);
  const EMB = mat("5a0c10 a3162a ec3d3c ff9c32 ffe05a fffbe0", "stone", 0.14);
  const ASH = mat("3a1410 6e2418 a8442a e0742c ff9c32", "stone", 0.14);
  const RED = mat("4a0614 a3162a d02432 ff6a58", "cloth");
  const SW = hex("ffffff"), SG = hex("d3d9ec"), SD = hex("a3aac6"), GLOW = hex("ff9c32"), GLOW2 = hex("ffcb3d");
  const tableL = bake(() => {
    part(() => {
      ell(34, 54, 29, 9, SKIN, -0.1);
      box(5, 49.6, 58, 4.6, flat(SKIN, (lx) => 0.62 - (lx - 34) * 0.008));
    });
    part(() => disc(34, 49.4, 29, 8, (lx, ly, x, y) => {
      const r = Math.hypot((lx - 34) / 29, (ly - 49.4) / 8);
      return col(SKIN, 0.78 - (lx - 34) * 0.004 - (ly - 49) * 0.008 + (r > 0.92 ? 0.12 : 0) - (r > 0.84 && r <= 0.92 ? 0.06 : 0), x, y, lx, ly);
    }));
  });
  const moxa = (x, y) => bake(() => {
    part(() => { cyl(x - 6.2, y - 5, 13.4, 7, PAPER, 0.02); ell(x + 0.5, y + 1.7, 6.7, 2.7, PAPER, -0.06); });
    part(() => disc(x + 0.5, y - 5, 6.7, 2.5, flat(PAPER, (lx) => 0.86 - (lx - x) * 0.02)));
    box(x - 5.8, y - 1.4, 12.6, 1.5, flat(RED, (lx) => 0.62 - (lx - x) * 0.035));
    part(() => {
      poly([[x - 5, y - 5], [x - 3.2, y - 11], [x - 0.6, y - 16.6], [x + 0.8, y - 16.6], [x + 3.4, y - 11], [x + 5.2, y - 5], [x, y - 3.8]], (lx, ly, px2, py2) => {
        const u = (lx - x) / (1 + (ly - y + 17) * 0.34);
        return col(MOXA, lit(clamp(u, -1, 1), -0.2, Math.sqrt(1 - clamp(u * u, 0, 0.95))), px2, py2, lx, ly);
      });
    });
    for (let i = 0; i < 22; i++) {
      const t = hash(i, x | 0), px0 = x + (hash(x | 0, i) - 0.5) * (2 + t * 8), py0 = y - 15 + t * 10;
      line(px0, py0, px0 + (i % 2 ? 0.9 : -0.9), py0 + 0.5, 0.2, MOXA.r[i % 3 ? 17 : 5]);
    }
  });
  const M = [[34, 45, 1], [17, 53, 0], [51, 53, 2]].map(([x, y, k]) => [x, y, k, moxa(x, y)]);

  function scene(f, ph) {
    stamp(tableL, 0, 0);
    for (const [x, y, k, layer] of M) {
      stamp(layer, 0, 0);
      const glow = (Math.sin(ph * 3 + k * 2.1) + 1) / 2;
      part(() => {
        ell(x, y - 14.8, 2.9, 2.8, glow > 0.5 ? EMB : ASH, glow * 0.24 - 0.06);
      });
      for (let i = 0; i < 6; i++) {
        const a = hash(i, k) * TAU, r = hash(k, i) * 2.2;
        dot(x + Math.cos(a) * r, y - 14.8 + Math.sin(a) * r, (i + Math.floor(f / 3)) % 3 ? EMB.r[glow > 0.5 ? 18 : 9] : ASH.r[1]);
      }
      if (glow > 0.6) {
        dot(x - 4.2, y - 16, GLOW, 2);
        dot(x + 4, y - 16, GLOW, 2);
        dot(x, y - 19.4, GLOW2, 2);
      }
      const len = y - 22;
      for (let j = 0; j < len - 3; j += 0.42) {
        const yy = y - 19 - j;
        if (yy < 4) break;
        const sx = x + Math.sin(j * 0.33 - ph * 2 + k) * Math.min(3.5, j * 0.3);
        const q = j / len;
        if (q > 0.66 && ((j * 2.4 + f) % 3) < 1.1) continue;
        dot(sx - 0.45, yy, SD);
        dot(sx, yy, SW);
        if (q < 0.55) dot(sx + 0.45, yy, q < 0.3 ? SW : SG);
        if (q < 0.35) dot(sx + 0.85, yy, SD);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return moxa_cupping_hi;
},
function(){
const knee_brace_hi = (() => {
  // 膝サポーター　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const FAB = mat("0c0814 1c1628 2e2a3e 444060 68648c", "cloth", 0.07);
  const BLUE = mat("0c1438 1f2a63 2f52a8 3f86d8 6fbcf0 c2ecff", "cloth");
  const STRAP = mat("141022 282438 403c58 605c80 9c98c0", "cloth");
  const RIM = mat("121a44 2f52a8 3f86d8 6fbcf0 d8f4ff", "soft");
  const SKIN = mat("9a6458 b9806a dea286 f8c8a4 ffe6cc", "soft");
  const BUCKLE = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const ST = hex("a8a4c4"), STB = hex("c2ecff"), G1 = hex("3cb45a"), G2 = hex("8fdc6a"), G3 = hex("d6f5a0"), DK = hex("0c0814");
  const curve = (x, w) => 3 * (1 - Math.min(1, ((x - 34) / w) ** 2));
  const halfOf = (y, sq) => {
    const base = y < 34 ? 19 - 5 * Math.sin((y - 9) / 25 * Math.PI / 2) : 14 + 2.5 * Math.sin((y - 34) / 26 * Math.PI) - (y - 34) * 0.05;
    const d = Math.min(Math.abs(y - 19), Math.abs(y - 49));
    return base - (d < 7 ? sq * 2.5 * (1 - d / 7) : 0);
  };
  const capL = bake(() => {
    part(() => ell(34, 34, 11.4, 11.9, RIM, 0.04));
    part(() => disc(34, 34, 8.2, 8.7, flat(FAB, 0.18)));
    part(() => ell(34, 34, 6.9, 7.4, SKIN, 0.08));
    path(bez([29, 37], [31, 40.4], [37, 40.4], [39, 37], 10), 0.25, SKIN.r[6]);
    disc(31.6, 31, 1.7, 1.4, () => SKIN.r[20]);
    for (let k = 0; k < 28; k++) {
      const a = k * TAU / 28;
      line(34 + Math.cos(a) * 9.6, 34 + Math.sin(a) * 10.1, 34 + Math.cos(a + 0.1) * 9.6, 34 + Math.sin(a + 0.1) * 10.1, 0.26, STB);
    }
  });

  function scene(f, ph) {
    const squeeze = Math.pow(Math.max(0, Math.sin(ph * 2)), 2);
    const n = squeeze * 2;
    // 筒形の伸縮素材
    part(() => {
      area(12, 7, 56, 63, (lx, ly, x, y) => {
        if (ly < 7 + curve(lx, 19) || ly > 59 + curve(lx, 16)) return 0;
        const half = halfOf(clamp(ly, 8, 59), squeeze);
        const u = (lx - 34) / half;
        if (u < -1 || u > 1) return 0;
        const au = Math.abs(u);
        let v = lit(u * 0.92, 0, Math.sqrt(Math.max(0, 1 - u * u * 0.85)));
        if (au > 0.44) return col(BLUE, v - (au < 0.5 ? 0.22 : 0), x, y, lx, ly);
        if (au > 0.36) return col(BLUE, v + 0.14, x, y, lx, ly);
        // 編み目のリブ
        v += ((lx + 40) % 2.2 < 0.8 ? -0.12 : 0.04) - 0.04;
        const dk = Math.min(Math.abs(ly - 19), Math.abs(ly - 49));
        if (dk < 8) v += Math.sin(ly * 2.6) * 0.1 * squeeze;
        return col(FAB, v, x, y, lx, ly);
      });
    });
    for (let x = 16; x <= 52; x += 0.5) {
      if (Math.floor(x) % 3 === 0) continue;
      if (x > 17 && x < 51) { dot(x, 9.2 + curve(x, 19), ST); dot(x, 11 + curve(x, 19), ST); }
      if (x > 21 && x < 47) dot(x, 57.4 + curve(x, 16), ST);
    }
    stamp(capL, 0, 0);
    for (const y of [17, 47]) {
      const w = halfOf(y + 3, squeeze) + 2;
      const band = (x0, x1, m, base, inset) => area(x0, y - 2 + inset, x1, y + 7, (lx, ly, x, py) => {
        if (lx < x0 || lx > x1) return 0;
        const t = ly - y - curve(lx, w);
        if (t < -2 + inset || t > 4 - inset) return 0;
        const u = clamp((lx - 34) / w, -1, 1);
        let v = base - u * u * 0.14 - u * 0.1 + (t < -0.8 + inset ? 0.24 : t > 2.8 - inset ? -0.2 : 0);
        return col(m, v, x, py, lx, ly);
      });
      part(() => band(34 - w, 34 + w, STRAP, 0.52, 0));
      for (let x = 34 - w + 1.6; x < 34 + w - 1; x += 1.1) { dot(x, y - 1.2 + curve(x, w), ST); dot(x, y + 3 + curve(x, w), STRAP.r[3]); }
      part(() => band(37 + n, 47, STRAP, 0.3, 0.5));
      for (let x = 39 + n; x < 46; x += 1.6) for (let k = 0; k < 2; k++) dot(x + k * 0.7, y + curve(x, w) + k * 1.6 + 0.2, STRAP.r[16]);
      part(() => band(23.4 - n, 27.6 - n, BUCKLE, 0.66, -0.2));
      line(25.6 - n, y - 0.6 + curve(25, w), 25.6 - n, y + 2.8 + curve(25, w), 0.45, DK);
    }
    const r = squeeze > 0.85 ? 3.2 : squeeze > 0.45 ? 2.3 : 1.2;
    const tw = Math.floor(f / 4) % 2;
    spark(9, 33, r - (squeeze > 0.45 ? 0 : tw * 0.6), G1, G3);
    spark(59, 27, Math.max(0.6, r - 1.1), G1, G3);
    spark(57, 41, squeeze > 0.45 ? r : 0.6 + tw * 0.6, G2);
    spark(10, 47, Math.max(0.6, r - 1.1), G2);
    if (squeeze > 0.45) spark(11, 11, r - 1, G2, G3);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return knee_brace_hi;
},
function(){
const eyeball_section_hi = (() => {
  // 眼球の断面　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const SCLERA = mat("7a6a8a a8a4c4 d3d9ec f0eef8 fffefc", "soft", 0.06);
  const NERVE = mat("8a5412 cf8d1e f4c048 ffe58a fff8d0", "grainH");
  const IRIS = mat("0c1438 1f2a63 2f52a8 3f86d8 6fbcf0 c2ecff", "stone", 0.1);
  const LENS = mat("3f86d8 8cccf4 c2ecff eafaff ffffff", null, 0.08);
  const CILIA = mat("2a140f 7a4428 a8653a d08f52", "fur");
  const RIM = mat("8a86a8 d3d9ec ffffff", "soft");
  const CHOR = mat("5a0c14 a3162a d02432 ff6a58", "stone");
  const SCL = mat("8a5412 cf8d1e ffcb3d fff09a", "stone");
  const RET = mat("9a3a2a ec5a48 ff8a70 ffc0a8", "soft");
  const VIT = mat("b06070 e89aa0 ffc4c8 ffdce0 fff0f0", "soft", 0.07);
  const GLOWM = mat("d0a088 ffe0c8 fff0e0 fffaf4", "soft", 0.1);
  const VEIN = hex("d02432"), VEIN2 = hex("ec6a68"), K = hex("0c0614"), RIMB = hex("121a44");
  const vein = (pts, r) => {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r - i * 0.1, VEIN);
  };
  const eyeL = bake(() => {
    part(() => tube([[48, 42], [54, 46], [58.4, 47]], 5, 4, NERVE));
    part(() => disc(58.6, 47, 2.6, 4, flat(NERVE, 0.8)));
    line(52, 45, 58, 46.2, 0.55, VEIN);
    line(52, 48.2, 58, 49.2, 0.45, CHOR.r[5]);
    part(() => ell(32, 33, 26.2, 26.2, SCLERA, 0.1));
    vein(bez([24, 7.6], [28, 12], [23, 16], [27, 21], 7), 0.75);
    vein(bez([26, 13], [29, 15], [30, 14], [33.6, 16.6], 5), 0.55);
    vein(bez([8.6, 47], [15, 44], [18, 50], [23.6, 47], 7), 0.75);
    vein([[15, 46.6], [15.4, 49.6], [17, 52.4]], 0.45);
    vein(bez([29, 58.6], [26, 54], [30, 51], [32.6, 50], 6), 0.7);
    vein(bez([6.6, 27], [12, 25], [10, 22], [13, 18.6], 6), 0.65);
    for (const [x, y, a] of [[25, 18, 2.4], [12, 46, 1.9], [28.6, 53, 3.6], [11, 24, 0.6], [19, 49, 1.4]]) {
      path([[x, y], [x + Math.cos(a) * 2, y + Math.sin(a) * 2], [x + Math.cos(a) * 2.4 + 1, y + Math.sin(a) * 3.4]], 0.22, VEIN2);
    }
    disc(19, 33, 11.6, 13.6, () => RIMB);
    ell(19, 33, 11, 13, IRIS, 0.04);
    for (let k = 0; k < 46; k++) {
      const a = k * TAU / 46, r0 = 0.45 + hash(k, 2) * 0.2, r1 = 0.82 + hash(2, k) * 0.13;
      line(19 + Math.cos(a) * 11 * r0, 33 + Math.sin(a) * 13 * r0, 19 + Math.cos(a + 0.05) * 11 * r1, 33 + Math.sin(a + 0.05) * 13 * r1, 0.2, IRIS.r[k % 3 === 0 ? 19 : k % 3 === 1 ? 14 : 5]);
    }
  });
  const cutL = bake(() => {
    part(() => disc(43, 33, 13.6, 23.2, flat(RIM, (lx, ly) => 0.8 - (lx - 43) * 0.012 - (ly - 33) * 0.006)));
    disc(43, 33, 12.2, 21.7, flat(CHOR, (lx, ly) => 0.6 - (ly - 33) * 0.008));
    disc(43, 33, 10.8, 20.2, flat(SCL, 0.6));
    disc(43, 33, 9.4, 18.8, flat(RET, (lx, ly) => 0.62 - (lx - 43) * 0.02));
    disc(43, 33, 8.2, 17.6, flat(VIT, (lx, ly) => 0.66 - (ly - 33) * 0.012 + (lx - 43) * 0.012));
    disc(45, 36, 5, 11, flat(GLOWM, (lx, ly) => 0.9 - Math.hypot((lx - 45) / 5, (ly - 36) / 11) * 0.34));
    for (const s of [-1, 1]) {
      part(() => cap(35, 33 + s * 8, 38.4, 33 + s * 12.4, 1.7, 1.3, CILIA));
      for (let k = 0; k < 4; k++) line(36 + k * 0.5, 33 + s * (9 + k * 0.6), 37.4 + k * 0.3, 33 + s * (6.4 + k * 0.5), 0.2, CILIA.r[5]);
    }
    vein(bez([51, 39], [46, 36], [51, 29], [46, 23.6], 8), 0.6);
    vein(bez([50, 41.6], [46, 42], [46, 47], [43, 49.6], 6), 0.55);
    vein([[49.4, 30], [47.6, 30.6], [45.6, 29.4]], 0.4);
    part(() => disc(50, 40, 2, 2.7, flat(SCL, 0.85)));
  });

  function scene(f, ph) {
    const p = (1 - Math.cos(ph)) / 2;
    const pr = 2.4 + p * 3;
    stamp(eyeL, 0, 0);
    disc(19, 33, pr * 0.9 + 1, pr * 1.1 + 1, () => RIMB);
    disc(19, 33, pr * 0.9 + 0.35, pr * 1.1 + 0.35, () => IRIS.r[4]);
    disc(19, 33, pr * 0.9, pr * 1.1, () => K);
    disc(15.6, 27.4, 1.9, 1.9, () => WHITE);
    disc(22.8, 39.6, 1.1, 1.1, () => LENS.r[16]);
    path(bez([10.6, 36], [9, 27], [13, 20], [20, 19], 12), 0.3, LENS.r[18]);
    stamp(cutL, 0, 0);
    part(() => ell(37.2, 33, 4.6, 8.6 - p * 1.2, LENS, 0.04));
    path(bez([35, 30], [34.6, 27], [36, 25.8], [37.6, 25.8], 8), 0.55, WHITE);
    path(bez([39.8, 36], [39.6, 39], [38.6, 40], [37, 40.2], 8), 0.3, LENS.r[4]);
    for (let i = 0; i < 6; i++) dot(43 + Math.sin(ph + i * 1.9) * 3, 26 + i * 3.6 + Math.cos(ph + i) * 1.2, WHITE);
    if (f % 24 < 12) spark(56, 11, f % 24 < 6 ? 2.3 : 1.2, IRIS.r[17]);
    else spark(7, 57, f % 24 < 18 ? 2.3 : 1.2, IRIS.r[17]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return eyeball_section_hi;
},
function(){
const waving_hand_hi = (() => {
  // バイバイの手　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const SKIN = mat("8a4a3c b9705a dc9a7a f4bc96 ffdcb8 fff0dc", "soft", 0.05);
  const NAIL = mat("c87a72 f0a8a0 ffd0d0 fff4f4", null, 0.06);
  const CUFF = mat("0c1438 1f2a63 2f52a8 3f86d8 6fbcf0 c2ecff", "cloth");
  const BTN = mat("8a5412 cf8d1e ffcb3d fff09a fffbe0", "metal");
  const CR = hex("b9705a"), CR2 = hex("dc9a7a"), STH = hex("c2ecff"), ARC1 = hex("3f86d8"), ARC2 = hex("2f52a8"), ARC3 = hex("9cd4f8");
  const handL = bake(() => {
    part(() => {
      part(() => tube([[26, 34], [21, 17]], 4, 3.6, SKIN));
      part(() => tube([[32, 32], [31, 11]], 4.2, 3.8, SKIN, 0.02));
      part(() => tube([[38, 32], [41, 13]], 4.1, 3.7, SKIN));
      part(() => tube([[43, 35], [50, 21]], 3.6, 3.2, SKIN, -0.03));
      part(() => tube([[27, 46], [18, 40], [14, 32]], 5.1, 3.6, SKIN));
      ell(34, 39, 12.7, 12.2, SKIN, 0.02);
      box(27, 44, 15, 8, flat(SKIN, (lx) => 0.72 - (lx - 33) * 0.022));
      disc(27.4, 43, 4.6, 5.6, flat(SKIN, (lx, ly) => 0.82 - Math.hypot(lx - 26, ly - 41) * 0.035));
    });
    // 手のひらのしわと指の節
    path(bez([27.6, 40], [28, 44], [31, 47], [35, 46.6], 10), 0.35, CR);
    path(bez([25.4, 35.6], [30, 39], [36, 40], [44, 37.6], 10), 0.35, CR);
    path(bez([28, 33.6], [32, 35.6], [37, 35.6], [42, 34], 10), 0.28, CR2);
    for (const [x, y, dx] of [[23.6, 25.6, -0.3], [31.4, 22, 0], [39.6, 22.4, 0.1], [46.6, 28, 0.5], [17.6, 37.6, -0.6]]) {
      line(x - 2, y - dx, x + 2, y + dx, 0.24, CR2);
      line(x - 1.4, y + 1 - dx, x + 1.4, y + 1 + dx, 0.2, CR);
    }
    for (const [x, y, a] of [[21.3, 17.8, -0.28], [31.1, 12, -0.05], [40.8, 14, 0.15], [49.3, 22, 0.47]]) {
      const sx = Math.sin(a), cy2 = Math.cos(a);
      part(() => cap(x - sx * 1.2, y + cy2 * 1.2, x + sx * 1.2, y - cy2 * 1.2, 1.7, 1.7, NAIL, 0.04), true);
      dot(x - 0.8, y - 1, WHITE, 2);
    }
    part(() => poly([[24, 53], [44, 53], [47.4, 61.4], [20.6, 61.4]], (lx, ly, x, y) => {
      let v = 0.62 - (lx - 34) * 0.022 + Math.sin(lx * 0.72 + ly * 0.2) * 0.1;
      if (ly < 55) v -= 0.14;
      return col(CUFF, v, x, y, lx, ly);
    }));
    part(() => {
      rbox(22.8, 48.8, 23.4, 6.4, 1.6, CUFF, (lx) => 0.66 - (lx - 34) * 0.016, 1.4);
    });
    for (let x = 24; x < 45.6; x += 1.4) { dot(x, 50, STH); dot(x, 53.6, STH); }
    part(() => ell(40, 52, 1.8, 1.8, BTN, 0.08));
    dot(39.6, 51.8, BTN.r[4]);
    dot(40.4, 51.8, BTN.r[4]);
  });

  function scene(f, ph) {
    const s = Math.sin(ph * 2);
    stamp(handL, 0, 0, s * 0.3, 34, 53);
    const arc = (cx, cy, r, a0, a1) => {
      const n = 22;
      for (let k = 0; k < n; k++) {
        const u0 = k / n, u1 = (k + 1) / n, w = 0.25 + Math.sin(u0 * Math.PI) * 0.6;
        const x0 = cx + Math.cos(a0 + (a1 - a0) * u0) * r, y0 = cy + Math.sin(a0 + (a1 - a0) * u0) * r;
        const x1 = cx + Math.cos(a0 + (a1 - a0) * u1) * r, y1 = cy + Math.sin(a0 + (a1 - a0) * u1) * r;
        line(x0, y0, x1, y1, w, ARC1);
        line(x0 + 0.5, y0 + 0.5, x1 + 0.5, y1 + 0.5, w * 0.55, ARC2);
        line(x0 - 0.25, y0 - 0.25, x1 - 0.25, y1 - 0.25, w * 0.3, ARC3);
      }
    };
    if (s < -0.25) {
      arc(34, 46, 29, -0.75, -0.2);
      arc(34, 46, 24.6, -0.62, -0.32);
    } else if (s > 0.25) {
      arc(34, 46, 29, Math.PI + 0.2, Math.PI + 0.75);
      arc(34, 46, 24.6, Math.PI + 0.32, Math.PI + 0.62);
    } else {
      arc(34, 46, 29, -0.6, -0.35);
      arc(34, 46, 29, Math.PI + 0.35, Math.PI + 0.6);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return waving_hand_hi;
},
function(){
const mermaid_tail_hi = (() => {
  // 人魚の尾びれ　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const SCALE = mat("062028 12555f 1d8a8a 38c0ac 7ce0c8 d8fff0", "soft", 0.05);
  const FIN = mat("12555f 1d8a8a 38c0ac 7ce0c8 c2fff0 f0ffff", "soft", 0.12);
  const WATER = mat("121a44 1f2a63 2f52a8 3f86d8 6fbcf0 c2ecff", "soft", 0.1);
  const FOAM = mat("8cccf4 c2ecff f0fcff ffffff", null, 0.1);
  const SHEEN = [hex("9a9cf0"), hex("cc96f0"), hex("9cecd4")];
  const RAY = hex("1d8a8a"), RAYH = hex("d8fff0"), WAVE = hex("c2ecff"), BR = hex("3f86d8"), EDGE = hex("2f52a8");

  const best = new Float32Array(S * S);

  function scene(f, ph) {
    const s = Math.sin(ph * 2);
    const jx = 32 + s * 3, jy = 24 + Math.abs(s) * 2;
    const fin = (dir, k) => {
      const flap = Math.sin(ph * 2 - k) * 2.5;
      const X = (d) => jx + dir * d;
      const edge = [[X(2), jy - 3], [X(9), jy - 12 + flap * 0.3], [X(17), jy - 17 + flap * 0.7], [X(25), jy - 17 + flap],
        [X(24), jy - 11 + flap], [X(24.4), jy - 7 + flap], [X(20), jy - 4 + flap * 0.7], [X(20), jy + flap * 0.5],
        [X(13), jy + 1], [X(10), jy + 5], [X(2), jy + 3]];
      part(() => {
        poly(edge, (lx, ly, x, y) => {
          const dx = lx - jx, dy = ly - jy;
          const d = Math.sqrt(dx * dx + dy * dy);
          const ang = Math.atan2(dy, Math.abs(dx));
          const pleat = (ang * 4.2 + 30) % 1;
          let v = 0.3 + d * 0.022 + Math.sin(pleat * TAU) * 0.12 - (dir > 0 ? 0.04 : 0);
          return col(FIN, v, x, y, lx, ly);
        });
      });
      for (let i = 1; i <= 8; i++) {
        const [ex, ey] = edge[i];
        const mx = (jx + ex) / 2 + dir * 0.4, my = (jy + ey) / 2 - 1.2;
        const pts = bez([jx, jy], [mx, my], [mx, my], [jx + (ex - jx) * 0.93, jy + (ey - jy) * 0.93], 8);
        path(pts.slice(2), 0.28, RAY);
        path(pts.slice(3).map(([x, y]) => [x, y - 0.6]), 0.2, RAYH);
      }
    };
    fin(-1, 0);
    fin(1, 0.7);
    const spine = bez([39, 52], [52, 42], [26 + s * 2, 38], [jx, jy], 22);
    const rad = (t) => 9.7 - t * 6.5;
    // 尾の胴体：背骨に沿った座標で鱗を並べる
    part(() => {
      const len = [0];
      best.fill(2);
      for (let i = 0; i < spine.length - 1; i++) len.push(len[i] + Math.hypot(spine[i + 1][0] - spine[i][0], spine[i + 1][1] - spine[i][1]));
      const total = len[len.length - 1];
      for (let i = 0; i < spine.length - 1; i++) {
        const [ax, ay] = spine[i], [bx2, by2] = spine[i + 1];
        const dx = bx2 - ax, dy = by2 - ay, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
        const r = Math.max(rad(len[i] / total), rad(len[i + 1] / total));
        area(Math.min(ax, bx2) - r, Math.min(ay, by2) - r, Math.max(ax, bx2) + r, Math.max(ay, by2) + r, (lx, ly, x, y) => {
          let t = ((lx - ax) * dx + (ly - ay) * dy) / L2;
          t = t < 0 ? 0 : t > 1 ? 1 : t;
          const px2 = lx - ax - t * dx, py2 = ly - ay - t * dy;
          const d = Math.sqrt(px2 * px2 + py2 * py2);
          const along = len[i] + t * L, rr = rad(along / total);
          const q = d / rr;
          const j = y * S + x;
          if (q >= 1 || best[j] <= q) return 0;
          best[j] = q;
          const vj = (px2 * -dy + py2 * dx) / L;
          const side = vj / rr;
          const nx = px2 / rr, ny = py2 / rr;
          let val = lit(nx, ny, Math.sqrt(1 - q * q));
          const row = along / 2.3, ri = Math.floor(row), rf = row - ri;
          const c = ((vj + (ri & 1) * 1.6 + 40) / 3.2) % 1 - 0.5;
          const arc = rf + c * c * 2.4;
          if (arc > 0.95 && arc < 1.3) val -= 0.24;
          else if (arc > 0.62 && arc <= 0.95) val += 0.12;
          if (hash(ri, Math.floor((vj + (ri & 1) * 1.6 + 40) / 3.2)) > 0.86 && arc < 0.8 && arc > 0.3 && Math.abs(side) < 0.7) {
            return SHEEN[(ri + (f >> 3)) % 3];
          }
          return col(SCALE, val, x, y, lx, ly);
        });
      }
    });
    part(() => ell(jx, jy, 3.6, 3.2, SCALE, 0.04));
    // 水面
    part(() => disc(35, 56, 28, 6.6, (lx, ly, x, y) => {
      const r = Math.hypot((lx - 35) / 28, (ly - 56) / 6.6);
      let val = 0.62 - (ly - 56) * 0.035 + Math.sin(lx * 0.7 + ly * 2.6 - ph * 4) * 0.1;
      if (r > 0.9) val -= 0.18;
      if (Math.hypot((lx - 39) / 13, (ly - 54) / 2.8) < 1) val -= 0.26;
      return col(WATER, val, x, y, lx, ly);
    }));
    [[31, 54, 2.4], [35, 55, 3], [40, 55.5, 3.2], [45, 55, 2.8], [48, 54, 2]].forEach(([x, y, r], i) => {
      const yy = y + ((Math.floor(f / 4) + i) % 2) * 0.8;
      part(() => ell(x, yy, r, r * 0.7, FOAM, 0.08), true);
    });
    for (let k = 0; k < 3; k++) {
      const w = 8 + ((f + k * 16) % 48) * 0.4;
      for (let a = 0.15; a < Math.PI - 0.15; a += 0.035) {
        const x = 38 + Math.cos(a) * w * 1.3, y = 55 + Math.sin(a) * w * 0.28;
        if (((x - 35) / 27) ** 2 + ((y - 56) / 6) ** 2 < 1) dot(x, y, WAVE);
      }
    }
    for (let x = 27; x < 53; x += 3) dot(x + (f % 12 < 6 ? 0 : 1), 55 + (x % 2), WHITE, 2);
    [[50, 52, 9, -20, 0], [27, 53, -12, -16, 8], [47, 52, 10, -11, 16], [28, 53, -13, -9, 30], [52, 52, 5, -15, 36]].forEach(([x, y, vx, vy, off]) => {
      const t = ((f + off) % 24) / 24;
      const dx = x + vx * t, dy = y + vy * 4 * t * (1 - t) * 0.9;
      const r = t < 0.7 ? 1.6 : 1;
      puff(dx, dy, r, FOAM, BR);
      dot(dx - r * 0.45, dy - r * 0.45, WHITE);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mermaid_tail_hi;
},
function(){
const tardigrade_hi = (() => {
  // クマムシ　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const BODY = mat("1f3a80 3a68b8 5a96d8 84c2ee b4e2fa e6fbff", "stone", 0.07);
  const FAR = mat("121a44 1f3a80 34599c 4c7cc0 70a4d8", "stone", 0.07);
  const MOUTH = mat("6a1c48 b03a68 e8649a ff9cc0", "soft");
  const PINK = mat("b86a98 e890b8 ffb8d4", null, 0.3);
  const MOSS = mat("08200f 14402f 1f7a4a 3cb45a 8fdc6a d6f5a0", "stone", 0.16);
  const FOLD = hex("3a68b8"), FOLDH = hex("d0f2ff"), CLAW = hex("e8ecf8"), CLAWD = hex("6f6f92"), K = hex("140c22"), CH = hex("b4e2fa");
  const bodyL = bake(() => {
    part(() => {
      ell(36, 31, 23.2, 16.2, BODY, 0.02);
      ell(52, 34, 10.2, 11.2, BODY, -0.04);
    });
    part(() => ell(18, 33, 11.2, 11.7, BODY, 0.04));
    for (const [x, h] of [[29, 14.4], [39, 15.4], [49, 12.4]]) {
      const arc = [];
      for (let a = -1.2; a <= 1.25; a += 0.12) arc.push([x + Math.cos(a) * 4, 31 + Math.sin(a) * h]);
      path(arc, 0.36, FOLD);
      path(arc.slice(1, -3).map(([px2, py2]) => [px2 + 0.8, py2]), 0.28, FOLDH);
    }
    for (let i = 0; i < 70; i++) {
      const x = 14 + hash(i, 61) * 45, y = 19 + hash(61, i) * 24;
      if (((x - 36) / 21) ** 2 + ((y - 31) / 14) ** 2 > 1) continue;
      dot(x, y, i % 2 ? FOLDH : BODY.r[6]);
    }
    disc(30, 21, 6, 2.8, (lx, ly, x, y) => col(BODY, 0.92, x, y, lx, ly));
    disc(27.6, 20.4, 2.6, 1.3, () => WHITE);
    part(() => ell(8.6, 36, 4.6, 4.9, BODY, 0.06));
    part(() => ell(7, 36, 2.2, 2.6, MOUTH));
    disc(6.7, 36.2, 0.8, 1.1, () => K);
    disc(20, 36.4, 3.1, 1.9, flat(PINK, 0.6));
  });
  const mossL = bake(() => {
    part(() => {
      ell(34, 60, 27, 3.6, MOSS, -0.04);
      for (const [x, y, r] of [[9, 59, 4.5], [17, 60, 3.5], [27, 61, 3], [46, 61, 3.5], [55, 59, 4.5], [58, 60, 3]]) ell(x, y, r, r * 0.75, MOSS);
    });
    for (let i = 0; i < 90; i++) {
      const x = 8 + hash(i, 71) * 53, y = 57.6 + hash(71, i) * 4.6;
      line(x, y, x + (i % 2 ? 0.6 : -0.6), y - 1, 0.24, MOSS.r[i % 4 === 0 ? 20 : i % 4 === 1 ? 4 : 15]);
    }
  });
  const leg = (x, y, k, m, ph) => {
    const a = ph * 2 + k * Math.PI / 2;
    const sx = Math.sin(a) * 3, up = Math.max(0, Math.cos(a)) * 3;
    part(() => tube([[x, y], [x + sx * 0.55, y + 4.6 - up * 0.4], [x + sx, y + 9 - up]], 4.7, 3, m));
    path([[x - 3.4 + sx * 0.5, y + 4.4 - up * 0.4], [x + sx * 0.5, y + 5.4 - up * 0.4], [x + 3 + sx * 0.5, y + 4.6 - up * 0.4]], 0.24, m.r[4]);
    for (let c = -2; c <= 2; c += 1.4) {
      const bx2 = x + sx + c, by2 = y + 11.2 - up;
      path([[bx2, by2], [bx2 - 0.2, by2 + 1.4], [bx2 - 1.1, by2 + 1.9]], 0.42, CLAWD);
      line(bx2 - 0.2, by2, bx2 - 0.4, by2 + 1.2, 0.22, CLAW);
    }
  };

  function scene(f, ph) {
    const bob = Math.sin(ph * 4) * 0.8;
    [[22, 42], [33, 43], [44, 42], [54, 38]].forEach(([x, y], i) => leg(x, y - 1, i + 2, FAR, ph));
    stamp(bodyL, 0, bob);
    if (f >= 36 && f < 39) {
      path(bez([13.6, 29 + bob], [15, 31 + bob], [17, 31 + bob], [18.4, 29 + bob], 8), 0.55, K);
    } else {
      part(() => disc(16, 29 + bob, 2.6, 3, () => K));
      disc(15.2, 27.8 + bob, 0.9, 1.1, () => WHITE);
      disc(16.9, 30.4 + bob, 0.45, 0.45, () => CH);
    }
    [[19, 43], [30, 45], [41, 45], [52, 42]].forEach(([x, y], i) => leg(x, y, i, BODY, ph));
    stamp(mossL, 0, 0);
    for (const [x, k] of [[9, 0], [58, 2]]) {
      const sw = Math.sin(ph * 2 + k) * 2;
      part(() => tube([[x, 57], [x + sw * 0.4, 50], [x + sw, 45]], 1.9, 1, MOSS));
      for (const [dy, d] of [[53, -1], [50, 1]]) {
        const sx = x + sw * (57 - dy) / 14;
        part(() => cap(sx, dy, sx + d * 3, dy - 2, 1.2, 0.4, MOSS, 0.1));
      }
      part(() => ell(x + sw, 44, 2.2, 2.2, MOSS, 0.12));
    }
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      if (p < 0.8) dot(6 + i * 17 + Math.sin(p * 7) * 2, 24 - p * 14, CH, 2);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return tardigrade_hi;
},
function(){
const periodic_tiles_hi = (() => {
  // 元素ブロック　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const CASES = [
    mat("4a2808 8a5412 cf8d1e ffcb3d fff09a", "soft"),
    mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "soft"),
    mat("08282e 12555f 1d8a8a 38c0ac 9cecd4", "soft"),
    mat("4a0614 8e1420 d02432 ec4a3c ff9a80", "soft"),
    mat("1e0c34 3c1f5c 6a35a0 9a5cd0 cc96f0", "soft"),
    mat("121a44 1f2a63 2f52a8 3f86d8 9cd4f8", "soft")
  ];
  const INNER = mat("8cccf4 c2ecff e8f8ff ffffff", null, 0.1);
  const LIT = mat("e0b860 ffe890 fff6c8 ffffff", null, 0.1);
  const GOLD = mat("4a2808 8a5412 cf8d1e ffcb3d fff09a ffffff", "stone", 0.1);
  const SILVER = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const COPPER = mat("3a1408 7a3418 b8582a e88a4a ffc490 fff0d8", "metal");
  const SULFUR = mat("8a5412 d89a20 ffcb3d fff09a fffde0", "stone", 0.14);
  const GAS = mat("12555f 38c0ac 9cecd4 e0fff2", null, 0.14);
  const LIQ = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", null, 0.04);
  const WH = hex("ffffff"), PALE = hex("ffcb3d"), ARC = hex("6fbcf0"), SK = hex("f08a50");
  const items = [[5, 45], [25, 45], [45, 45], [25, 27], [45, 27], [45, 9]];
  const sample = (i, cx, cy) => {
    disc(cx, cy + 4.4, 4.6, 0.9, flat(SILVER, 0.55));
    if (i === 0) {
      part(() => {
        poly([[cx - 4.4, cy + 4], [cx - 3.4, cy - 1], [cx - 0.4, cy - 3.4], [cx + 4.4, cy - 0.4], [cx + 3.6, cy + 4]], flat(GOLD, (lx, ly) => 0.6 - (lx - cx) * 0.05 - (ly - cy) * 0.05));
        poly([[cx - 3.4, cy - 1], [cx - 0.4, cy - 3.4], [cx + 0.6, cy], [cx - 2, cy + 1]], flat(GOLD, 0.82));
        ell(cx + 1.4, cy + 1.2, 2.3, 2.1, GOLD, 0.02);
      });
      disc(cx - 1.4, cy - 1.6, 0.7, 0.6, () => WH);
    } else if (i === 1) {
      part(() => {
        poly([[cx - 4.4, cy - 1], [cx - 1, cy - 4.4], [cx + 4.4, cy - 2.2], [cx + 1, cy + 1]], flat(SILVER, (lx) => 0.9 - (lx - cx + 4) * 0.025));
        poly([[cx - 4.4, cy - 1], [cx + 1, cy + 1], [cx + 1, cy + 4.6], [cx - 4.4, cy + 2.2]], flat(SILVER, 0.6));
        poly([[cx + 1, cy + 1], [cx + 4.4, cy - 2.2], [cx + 4.4, cy + 1.2], [cx + 1, cy + 4.6]], flat(SILVER, 0.34));
      });
      path([[cx - 4, cy - 0.9], [cx + 1, cy + 1], [cx + 4, cy - 2]], 0.22, WH);
      line(cx + 1, cy + 1, cx + 1, cy + 4, 0.22, WH);
    } else if (i === 2) {
      part(() => {
        cyl(cx - 3.4, cy - 3.4, 6.8, 7.8, GAS, 0.04);
        disc(cx, cy - 3.4, 3.4, 1, flat(GAS, 0.9));
      });
      part(() => rbox(cx - 2.2, cy - 5.6, 4.4, 2, 0.5, SILVER, 0.5, 0.5));
      box(cx - 2.4, cy - 2.6, 0.7, 6, () => WH);
    } else if (i === 3) {
      for (let k = 2; k >= 0; k--) {
        const y = cy - 2.4 + k * 2.8;
        part(() => {
          box(cx - 4.4, y, 8.8, 1.2, flat(COPPER, (lx) => 0.46 - (lx - cx) * 0.06));
          disc(cx, y + 1.2, 4.4, 1.3, flat(COPPER, (lx) => 0.4 - (lx - cx) * 0.06));
          disc(cx, y, 4.4, 1.4, flat(COPPER, (lx, ly) => 0.74 - (lx - cx) * 0.05 - (ly - y) * 0.1));
        });
      }
    } else if (i === 4) {
      for (const [a, b, c, d, v] of [[-4.6, -3, -2, -0.8, 0.6], [-1.4, 1, -4.8, 3.2, 0.82], [2, 3.4, -1, 5.2, 0.52]]) {
        part(() => {
          poly([[cx + a, cy + 4.2], [cx + b, cy + d * 0 + c], [cx + d, cy + 4.2]], flat(SULFUR, (lx) => (lx < cx + b ? v + 0.16 : v - 0.14)));
        });
      }
    } else {
      part(() => ell(cx - 1.2, cy + 1.4, 3.6, 3.3, LIQ, 0.02));
      disc(cx - 2.4, cy + 0.2, 0.9, 0.8, () => WH);
      line(cx - 3, cy + 3.6, cx + 0.6, cy + 3.6, 0.3, SILVER.r[5]);
    }
  };
  const tile = (i, on) => bake(() => {
    const [x, y] = items[i], m = CASES[i];
    part(() => {
      poly([[x, y + 3], [x + 3, y], [x + 16.4, y], [x + 16.4, y + 13.4], [x + 13.4, y + 16.4], [x, y + 16.4]], flat(m, on ? 0.36 : 0.22));
      poly([[x, y + 3], [x + 3, y], [x + 16.4, y], [x + 13.4, y + 3]], flat(m, (lx) => (on ? 0.96 : 0.8) - (lx - x) * 0.008));
      rbox(x, y + 3, 13.6, 13.4, 0.8, m, on ? 0.72 : 0.55, 1.4);
    });
    rbox(x + 1.8, y + 4.8, 10, 10, 0.6, on ? LIT : INNER, (lx, ly) => 0.82 - (ly - y - 5) * 0.045, 0.5);
    line(x + 2.6, y + 10.6, x + 5.6, y + 5.6, 0.45, WH);
    line(x + 4.4, y + 10.4, x + 6.4, y + 7, 0.22, WH);
    for (let k = 0; k < 3; k++) disc(x + 14.8, y + 5.4 + k * 2.6 - 0.4, 0.45, 0.45, () => m.r[on ? 20 : 14]);
    sample(i, x + 6.8, y + 9.6);
  });
  const OFF = items.map((q, i) => tile(i, false)), ON = items.map((q, i) => tile(i, true));

  function scene(f, ph) {
    const active = Math.floor(f / 8) % 6;
    items.forEach(([x, y0], i) => {
      const on = i === active;
      const up = on ? 1 + Math.sin((f % 8) / 8 * Math.PI) * 2 : 0;
      stamp(on ? ON[i] : OFF[i], 0, -up);
      const cx = x + 6.8, cy = y0 - up + 9.6;
      if (i === 2) {
        for (let k = 0; k < 5; k++) {
          const q = ((Math.floor(f / 2) + k * 3) % 12) / 12;
          dot(cx - 2 + k * 0.95, cy + 3.4 - q * 6, WH, k % 2 + 1);
        }
      } else if (i === 5) {
        const by2 = cy - 2.6 + Math.sin(ph * 3);
        part(() => ell(cx + 3, by2, 1.7, 1.7, LIQ, 0.06));
        disc(cx + 2.4, by2 - 0.6, 0.45, 0.45, () => WH);
      }
      if (on) {
        spark(x + 1, y0 - up - 1, 2.2, PALE);
        spark(x + 16, y0 - up + 15, 1.2, PALE);
      }
    });
    const t = Math.floor(f / 6) % 2;
    spark(12, 14, 1.2 + t, PALE, hex("fff09a"));
    spark(23, 22, t * 1.2 + 0.4, SK, hex("fff09a"));
    spark(8, 30, 1.6 - t, ARC);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return periodic_tiles_hi;
},
function(){
const separatory_funnel_hi = (() => {
  // 分液ろうと　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const STEEL = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const IRON = mat("141022 2e2a3e 48445e 6c6886 a8a4c4", "stone", 0.05);
  const GLASS = mat("7ab4e0 a8d8f4 d0eefc eafaff ffffff", null, 0.06);
  const BLUE = mat("121a44 1f2a63 2f52a8 3f86d8 6fbcf0 c2ecff", "soft", 0.07);
  const YEL = mat("8a5412 cf8d1e f4b424 ffd44a fff09a fffdd8", "soft", 0.07);
  const RED = mat("4a0614 a3162a d02432 ff6a58 ffc0b0", "soft");
  const RIM = hex("3f86d8"), WH = hex("ffffff"), MARK = hex("6f6f92"), D1 = hex("6fbcf0"), E1 = hex("c2ecff");
  const inside = [[27, 9], [37, 9], [43, 11], [47, 16], [47, 21], [43, 27], [35, 37], [29, 37], [21, 27], [17, 21], [17, 16], [21, 11]];
  const standL = bake(() => {
    part(() => {
      cyl(54, 7, 4, 52, STEEL, 0.02);
      ell(56, 7, 2, 1.4, STEEL, 0.14);
    });
    part(() => { rbox(46.6, 57.8, 16, 4.6, 1, IRON, 0.52, 1.2); box(48, 58.2, 13, 0.6, () => IRON.r[16]); });
  });
  const tapL = bake(() => {
    part(() => rbox(28.6, 6, 7.8, 4, 0.6, GLASS, (lx) => 0.66 - (lx - 32) * 0.06, 0.8), true);
    part(() => {
      poly([[29, 5], [36.4, 5], [35.2, 7.4], [30.2, 7.4]], flat(STEEL, 0.55));
      rbox(27.8, 3.4, 9.8, 2.4, 1, STEEL, 0.76, 0.9);
    });
    part(() => {
      rbox(44, 18.8, 12, 3.4, 0.8, IRON, 0.62, 0.8);
      rbox(15.8, 19.8, 4.4, 3.4, 1, IRON, 0.62, 0.8);
      rbox(51.6, 16.6, 8.4, 7.8, 1.4, IRON, 0.52, 1.4);
    });
    part(() => { ell(55.8, 20.4, 1.8, 1.8, STEEL, 0.06); line(54.8, 21.4, 56.8, 19.4, 0.3, IRON.r[2]); });
    part(() => ell(32, 41.5, 5.2, 3.4, STEEL, 0.02));
    part(() => {
      rbox(19.6, 40, 11, 3.2, 1, RED, 0.55, 0.9);
      ell(20, 41.6, 2.9, 3.9, RED, 0.04);
    });
    disc(19, 40, 0.7, 1, () => RED.r[20]);
  });

  function scene(f, ph) {
    stamp(standL, 0, 0);
    // ビーカー
    part(() => poly([[17, 46], [45, 46], [43, 48], [43, 61.4], [41.6, 62.4], [20.4, 62.4], [19, 61.4], [19, 48]], (lx, ly, x, y) => {
      const u = (lx - 31) / 12;
      return col(GLASS, 0.62 + Math.abs(u) * 0.18 - u * 0.12, x, y, lx, ly);
    }), true);
    const level = 56 - f / 48 * 2;
    box(20.2, level, 22, 61.2 - level, (lx, ly, x, y) => {
      const u = (lx - 31) / 11;
      let v = 0.62 - u * 0.2 - (ly - level) * 0.035;
      if (ly < level + 0.9) v = 0.9;
      if (u > 0.72) v -= 0.18;
      return col(BLUE, v, x, y, lx, ly);
    });
    box(21, 48.4, 1.3, 11.6, () => WH);
    box(23, 49.4, 0.5, 8, () => E1);
    for (let y = 49.6; y < 58; y += 1.8) box(Math.round(y * 5) % 2 ? 37.4 : 38.8, y, Math.round(y * 5) % 2 ? 4.6 : 3.2, 0.42, () => MARK);
    box(17.6, 45.8, 27.6, 0.8, () => WH);
    // 脚の管
    part(() => rbox(29.4, 38.6, 5.4, 10, 0.6, GLASS, (lx) => 0.64 - (lx - 32) * 0.08, 0.6), true);
    box(31.2, 39, 1.8, 9, flat(BLUE, 0.66));
    box(31.2, 39, 0.5, 9, () => E1);
    // ガラス本体と二層の液
    part(() => poly(inside, (lx, ly, x, y) => {
      const u = clamp((lx - 32) / 15.2, -1, 1);
      const wave = Math.sin(lx * 0.5 + ph * 2) * 0.7;
      const round = lit(u * 0.95, ly < 24 ? -0.1 : (ly - 24) / 20, Math.sqrt(1 - u * u * 0.85));
      if (ly < 14) return col(GLASS, 0.5 + round * 0.45, x, y, lx, ly);
      if (ly < 24.4 + wave) return col(YEL, ly < 15.2 + wave ? 0.94 : round * 0.86 + 0.14, x, y, lx, ly);
      if (ly < 25.4 + wave) return col(GLASS, 0.95, x, y, lx, ly);
      return col(BLUE, round * 0.82 + 0.1, x, y, lx, ly);
    }), true);
    path([[inside[0][0], inside[0][1] + 0.6], [21.6, 11.6], [18, 16.4], [18, 20.6], [21.8, 26.6], [29.2, 36]], 0.28, E1);
    path(bez([20.4, 21.4], [19.4, 16], [21.4, 14], [25, 12], 10), 0.8, WH);
    path([[22.4, 23.6], [26.4, 28.6]], 0.6, E1);
    disc(21.6, 23.4, 0.7, 0.7, () => WH);
    path([[44.6, 17], [44.8, 20.6], [42, 25]], 0.3, E1);
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const bx2 = 28.6 + k * 2.6 + Math.sin(p * 8), by2 = 34.4 - p * 7.6;
      disc(bx2, by2, 0.75, 0.75, () => E1);
      dot(bx2 - 0.3, by2 - 0.3, WH);
    }
    stamp(tapL, 0, 0);
    // 落ちるしずく
    const t = f % 12;
    const y = 49 + t * t * 0.09;
    if (y < level - 1) {
      part(() => {
        ell(32, y + 1, 2, 2.2, BLUE, 0.12);
        cap(32, y - 1.8, 32, y, 0.35, 1.2, BLUE, 0.12);
      });
      dot(31, y + 0.2, WH, 2);
    }
    if (t >= 8) {
      const r = t - 6;
      for (const d of [-1, 1]) {
        dot(32 + d * r, level - 1, D1, 2);
        dot(32 + d * (r - 1), level - 2, E1, 2);
        line(32 + d * r * 0.8, level + 0.4, 32 + d * (r + 1.6), level + 0.4, 0.28, E1);
      }
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return separatory_funnel_hi;
},
function(){
const stevenson_screen_hi = (() => {
  // 百葉箱　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const PAINT = mat("6f6f92 a3aac6 d3d9ec eef1fa ffffff", "grainH", 0.05);
  const PAINTV = mat("6f6f92 a3aac6 d3d9ec eef1fa ffffff", "grainV", 0.05);
  const DARK = mat("0c0814 1c1628 2e2a3e 48445e", "grainV");
  const GRASS = mat("0a261c 14402f 1f7a4a 3cb45a 8fdc6a d6f5a0", "stone", 0.14);
  const RED = mat("6e0f1e a3162a ec3d3c ff8a70", null, 0.05);
  const ORANGE = mat("5a1c0c c8481c ff9c32 ffc860 fff0c0", "soft");
  const AMBER = mat("8a5412 cf8d1e ffcb3d fff09a", "soft");
  const SKY = mat("121a44 2f52a8 3f86d8 6fbcf0 c2ecff", "soft");
  const AQUA = mat("2f52a8 3f86d8 6fbcf0 c2ecff f0fcff", "soft");
  const WH = hex("ffffff"), K = hex("140c22"), TICK = hex("6f6f92"), SH = hex("8886a6");
  const houseL = bake(() => {
    part(() => {
      rbox(23, 42, 3.2, 15, 0.4, PAINTV, 0.5, 0.7);
      rbox(39, 42, 3.2, 15, 0.4, PAINTV, 0.42, 0.7);
    });
    part(() => { cap(20, 45, 45, 57, 0.95, 0.95, PAINT, -0.05); cap(45, 45, 20, 57, 0.95, 0.95, PAINT); });
    part(() => {
      rbox(18, 41, 4.2, 21.4, 0.5, PAINTV, 0.78, 1.1);
      rbox(43, 41, 4.2, 21.4, 0.5, PAINTV, 0.56, 1.1);
    });
    part(() => {
      box(16, 17, 28, 26, flat(PAINT, 0.8));
      box(44, 17, 5.2, 26, flat(PAINT, 0.52));
    });
    // よろい板
    for (let y = 19.6; y < 39; y += 3) {
      box(18, y, 28.6, 1.7, flat(PAINT, (lx, ly) => (lx < 44 ? 0.96 : 0.68) - (ly - y) * 0.14));
      box(18, y + 1.7, 28.6, 0.8, (lx, ly, x, py) => col(PAINT, lx < 44 ? 0.2 : 0.06, x, py, lx, ly));
    }
    part(() => { rbox(15.6, 17, 2.6, 26, 0.4, PAINTV, 0.72, 0.8); rbox(46.4, 17, 2.8, 26, 0.4, PAINTV, 0.46, 0.8); });
    part(() => rbox(14.8, 39.8, 35.4, 4.4, 0.5, PAINT, (lx) => 0.76 - (lx - 32) * 0.008, 1.1));
    part(() => { rbox(25.6, 19.6, 13.8, 20.6, 0.6, DARK, 0.4, 0.8); box(26.4, 20.4, 12.2, 2, flat(DARK, 0.05)); });
    for (const x of [29, 35]) {
      part(() => rbox(x - 1.7, 22, 4.2, 15.8, 1.4, PAINTV, 0.84, 0.7));
      for (let y = 24; y < 34; y += 1.5) line(x + 0.9, y, x + (Math.round(y * 2) % 2 ? 1.9 : 1.5), y, 0.2, TICK);
    }
    part(() => {
      poly([[19, 9], [46, 9], [54.4, 16], [10.8, 16]], (lx, ly, x, y) => {
        let v = 0.82 - (lx - 32) * 0.01 - (ly - 9) * 0.008;
        if ((ly - 9) % 2.4 > 1.8) v -= 0.22;
        else if ((ly - 9) % 2.4 < 0.6) v += 0.14;
        return col(PAINT, v, x, y, lx, ly);
      });
      rbox(10.8, 14.8, 43.8, 3.2, 0.6, PAINT, (lx) => 0.84 - (lx - 32) * 0.008, 1);
    });
    part(() => rbox(20.6, 8, 24, 1.8, 0.8, PAINT, 0.88, 0.6));
    box(16.4, 18, 32, 1, () => SH);
    disc(42.4, 30.4, 0.9, 0.9, flat(AMBER, 0.7));
  });
  const groundL = bake(() => { part(() => ell(33, 61, 25.4, 2.7, GRASS)); });
  const wingL = (m, l) => [0.65, 0.85, 1].map((w) => bake(() => {
    const x = 32, y = 30;
    for (const d of [-1, 1]) {
      part(() => {
        poly([[x, y], [x + d * 2 * w, y - 5], [x + d * 4 * w, y - 6], [x + d * 5.6 * w, y - 4.4], [x + d * 5.2 * w, y - 1], [x, y + 1]],
          flat(m, (lx, ly) => 0.66 - Math.hypot(lx - x, ly - y) * -0.04 - (lx - x) * 0.02 - 0.12));
        poly([[x, y + 1], [x + d * 4 * w, y + 0.8], [x + d * 4.4 * w, y + 3], [x + d * 2.4 * w, y + 5.2], [x + d * 0.6 * w, y + 4]], flat(l, (lx, ly) => 0.82 - (ly - y) * 0.05));
      });
      path([[x + d * 0.5, y - 0.4], [x + d * 3.4 * w, y - 4]], 0.22, m.r[4]);
      path([[x + d * 0.5, y - 0.2], [x + d * 4.4 * w, y - 2]], 0.22, m.r[4]);
      path([[x + d * 0.5, y + 1.4], [x + d * 2.6 * w, y + 3.4]], 0.22, l.r[5]);
      disc(x + d * 3.8 * w, y - 3.6, 0.9 * w, 0.9, () => WH);
      disc(x + d * 2.4 * w, y + 2.8, 0.6 * w, 0.6, () => m.r[3]);
    }
    part(() => cap(x, y - 2, x, y + 4, 0.9, 0.55, DARK, 0.2));
    disc(x, y - 2.4, 0.95, 0.95, () => K);
    for (const d of [-1, 1]) {
      path([[x + d * 0.4, y - 3], [x + d * 1.2, y - 4.6], [x + d * 2.4, y - 5.4]], 0.24, K);
      disc(x + d * 2.5, y - 5.5, 0.55, 0.55, () => K);
    }
  }));
  const flyA = wingL(ORANGE, AMBER), flyB = wingL(SKY, AQUA);

  function scene(f, ph) {
    stamp(houseL, 0, 0);
    for (const [x, base, k] of [[29, 27, 0], [35, 30, 2]]) {
      const h = base + Math.sin(ph + k) * 2;
      box(x - 0.45, h, 1.1, 36 - h, flat(RED, 0.62));
      box(x - 0.45, h, 0.4, 36 - h, () => RED.r[19]);
      part(() => ell(x + 0.1, 36, 2, 2, RED, 0.04));
      dot(x - 0.8, 35, WH);
    }
    stamp(groundL, 0, 0);
    for (const x of [10, 15, 21, 28, 33, 39, 46, 51, 56]) {
      const sw = Math.sin(ph * 2 + x);
      for (const [d, h, v] of [[-2, 5, 0.42], [0.4, 3.6, 0.58], [2, 6.4, 0.74]]) {
        const tx = x + d + sw, ty = 61 - h;
        poly([[x + d * 0.3 - 1.1, 61.4], [tx - 0.3, ty + h * 0.4], [tx, ty], [x + d * 0.3 + 1.1, 61.4]], flat(GRASS, (lx, ly) => v + (61 - ly) * 0.04));
      }
    }
    const fly = (x, y, k, set) => {
      const w = [2, 1, 0, 1][Math.floor(f / 3 + k) % 4];
      stamp(set[w], x - 32, y - 30);
    };
    fly(10.4 + Math.sin(ph), 30 + Math.sin(ph * 2) * 7, 0, flyA);
    fly(56.4 + Math.sin(ph + 2), 29 - Math.sin(ph * 2) * 8, 2, flyB);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return stevenson_screen_hi;
},
function(){
const korean_hanbok_hi = (() => {
  // チマチョゴリ　12fps・48コマ
  const S = 164, N = 48, Z = S / 68;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const TAU = Math.PI * 2;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const pack = (r, g, b) => (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0;
  const hex = (h) => { const n = parseInt(h, 16); return pack(n >> 16, n >> 8, n); };

  // 質感用の下地ノイズ（NA: なめらか / NB: 粒 / NF: 縦に流れる毛並み）
  const hash = (x, y) => {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  };
  const vnoise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const NA = new Float32Array(S * S), NB = new Float32Array(S * S), NF = new Float32Array(S * S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const i = y * S + x;
      NA[i] = vnoise(x / 7, y / 7) - 0.5;
      NB[i] = hash(x, y) - 0.5;
      NF[i] = vnoise(x / 1.6, y / 5) - 0.5;
    }
  }
  const at = (x, y) => y * S + x;
  const TEX = {
    soft: (lx, ly, x, y) => NA[at(x, y)] * 0.09,
    cloth: (lx, ly, x, y) => ((x + y) & 1 ? 0.028 : -0.028) + (y % 4 === 0 ? -0.035 : 0) + NA[at(x, y)] * 0.06,
    stone: (lx, ly, x, y) => NA[at(x, y)] * 0.14 + (NB[at(x, y)] > 0.43 ? -0.15 : NB[at(x, y)] < -0.46 ? 0.12 : 0),
    grainH: (lx, ly, x, y) => (Math.sin((ly + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    grainV: (lx, ly, x, y) => (Math.sin((lx + NA[at(x, y)] * 2.4) * 4.6) > 0.82 ? -0.15 : 0) + NA[at(x, y)] * 0.1 + NB[at(x, y)] * 0.04,
    metal: (lx, ly, x, y) => (y % 3 === 0 ? 0.035 : 0) + NB[at(x, y)] * 0.035,
    fur: (lx, ly, x, y) => NF[at(x, y)] * 0.3 + NB[at(x, y)] * 0.06,
    leather: (lx, ly, x, y) => NB[at(x, y)] * 0.09 + NA[at(x, y)] * 0.08
  };

  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16 - 0.47);
  function mat(stops, tex, dither) {
    const src = stops.split(" ").map((h) => parseInt(h, 16));
    const n = 22, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1) * (src.length - 1), k = Math.min(src.length - 2, f | 0), t = f - k;
      const a = src[k], b = src[k + 1];
      const mix = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
      r[i] = pack(mix(16), mix(8), mix(0));
    }
    return { r, t: tex ? TEX[tex] : null, d: dither === undefined ? 0.06 : dither };
  }
  // 明るさ v(0〜1) を材質の色にする
  function col(m, v, x, y, lx, ly) {
    if (m.t) v += m.t(lx, ly, x, y);
    let k = ((v + B4[(y & 3) * 4 + (x & 3)] * m.d) * 21 + 0.5) | 0;
    return m.r[k < 0 ? 0 : k > 21 ? 21 : k];
  }
  const lit = (nx, ny, nz) => clamp((-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.74 + 0.24, 0, 1);

  // レイヤー（部品ごとの下絵）
  const newL = () => ({ d: new Uint32Array(S * S), x0: S, y0: S, x1: -1, y1: -1 });
  const fb = newL();
  let T = fb;
  const pool = [];
  function wipe(L) {
    for (let y = L.y0; y <= L.y1; y++) L.d.fill(0, y * S + L.x0, y * S + L.x1 + 1);
    L.x0 = S; L.y0 = S; L.x1 = -1; L.y1 = -1;
  }
  function grow(L, x0, y0, x1, y1) {
    if (x0 < L.x0) L.x0 = x0;
    if (y0 < L.y0) L.y0 = y0;
    if (x1 > L.x1) L.x1 = x1;
    if (y1 > L.y1) L.y1 = y1;
  }
  const ink = (c, k) => pack(20 + (c & 255) * k, 10 + ((c >> 8) & 255) * k * 0.9, 30 + ((c >> 16) & 255) * k);

  // 下絵 L を (ox,oy) 画素ずらして重ねる。line=true なら下の絵との境目に色つき輪郭
  function comp(L, ox, oy, line) {
    if (L.x1 < 0) return;
    const xa = Math.max(1, L.x0 + ox - 1), xb = Math.min(S - 2, L.x1 + ox + 1);
    const ya = Math.max(1, L.y0 + oy - 1), yb = Math.min(S - 2, L.y1 + oy + 1);
    if (xa > xb || ya > yb) return;
    const s = L.d, d = T.d;
    for (let y = ya; y <= yb; y++) {
      const sy = y - oy;
      if (sy < 1 || sy > S - 2) continue;
      for (let x = xa; x <= xb; x++) {
        const sx = x - ox;
        if (sx < 1 || sx > S - 2) continue;
        const j = sy * S + sx, i = y * S + x, c = s[j];
        if (c) d[i] = c;
        else if (line && d[i]) {
          const n = s[j - 1] || s[j + 1] || s[j - S] || s[j + S];
          if (n) d[i] = ink(n, 0.3);
        }
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  function into(L, fn) {
    const base = T;
    T = L;
    fn();
    T = base;
  }
  function part(fn, line) {
    const L = pool.pop() || newL();
    into(L, fn);
    comp(L, 0, 0, line !== false);
    wipe(L);
    pool.push(L);
  }
  const bake = (fn) => { const L = newL(); into(L, fn); return L; };
  // 焼き込んだ下絵を置く。dx,dy は設計座標。a を指定すると (cx,cy) を支点に回転
  function stamp(L, dx, dy, a, cx, cy, line) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    if (!a) { comp(L, ox, oy, line !== false); return; }
    const R = pool.pop() || newL();
    const px = cx * Z, py = cy * Z, ca = Math.cos(a), sa = Math.sin(a);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let k = 0; k < 4; k++) {
      const qx = (k & 1 ? L.x1 + 1 : L.x0) - px, qy = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + qx * ca - qy * sa, Y = py + qx * sa + qy * ca;
      x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y);
    }
    const xa = Math.max(1, Math.floor(x0)), xb = Math.min(S - 2, Math.ceil(x1));
    const ya = Math.max(1, Math.floor(y0)), yb = Math.min(S - 2, Math.ceil(y1));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const qx = x + 0.5 - px, qy = y + 0.5 - py;
        const sx = Math.floor(px + qx * ca + qy * sa), sy = Math.floor(py - qx * sa + qy * ca);
        if (sx < 0 || sy < 0 || sx >= S || sy >= S) continue;
        const c = L.d[sy * S + sx];
        if (c) R.d[y * S + x] = c;
      }
    }
    grow(R, xa, ya, xb, yb);
    comp(R, ox, oy, line !== false);
    wipe(R);
    pool.push(R);
  }

  // ここから図形。座標は 68×68 の設計座標、paint(lx,ly,x,y) が色を返す（0 は塗らない）
  function area(x0, y0, x1, y1, paint) {
    const xa = Math.max(1, Math.floor(x0 * Z)), xb = Math.min(S - 2, Math.ceil(x1 * Z));
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z));
    if (xa > xb || ya > yb) return;
    const d = T.d;
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = paint((x + 0.5) / Z, (y + 0.5) / Z, x, y);
        if (c) d[y * S + x] = c;
      }
    }
    grow(T, xa, ya, xb, yb);
  }
  const flat = (m, v) => typeof v === "function"
    ? (lx, ly, x, y) => col(m, v(lx, ly), x, y, lx, ly)
    : (lx, ly, x, y) => col(m, v, x, y, lx, ly);
  function box(x0, y0, w, h, paint) {
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => lx >= x0 && lx < x0 + w && ly >= y0 && ly < y0 + h ? paint(lx, ly, x, y) : 0);
  }
  // 立体の球・楕円
  function ell(cx, cy, rx, ry, m, bias) {
    const b = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d >= 1 ? 0 : col(m, lit(nx, ny, Math.sqrt(1 - d)) + b, x, y, lx, ly);
    });
  }
  // 平たい楕円
  function disc(cx, cy, rx, ry, paint) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry;
      return nx * nx + ny * ny >= 1 ? 0 : paint(lx, ly, x, y);
    });
  }
  // 角丸の板（縁が面取りされて光る）
  function rbox(x0, y0, w, h, r, m, v, bev) {
    const b = bev === undefined ? 1.2 : bev, hw = w / 2, hh = h / 2, cx = x0 + hw, cy = y0 + hh;
    area(x0, y0, x0 + w, y0 + h, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy;
      const qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ox = qx > 0 ? qx : 0, oy = qy > 0 ? qy : 0, o = Math.sqrt(ox * ox + oy * oy);
      const sd = o + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let s = typeof v === "function" ? v(lx, ly) : v;
      if (sd > -b) {
        let nx, ny;
        if (o > 0) { nx = (dx < 0 ? -ox : ox) / o; ny = (dy < 0 ? -oy : oy) / o; }
        else if (qx > qy) { nx = dx < 0 ? -1 : 1; ny = 0; }
        else { nx = 0; ny = dy < 0 ? -1 : 1; }
        s += (-0.5 * nx - 0.7 * ny) * 0.3 * (1 + sd / b * 0.5);
      }
      return col(m, s, x, y, lx, ly);
    });
  }
  // 縦の円柱
  function cyl(x0, y0, w, h, m, bias) {
    const b = bias || 0;
    box(x0, y0, w, h, (lx, ly, x, y) => {
      const u = clamp((lx - x0) / w * 2 - 1, -1, 1);
      return col(m, lit(u, -0.12, Math.sqrt(1 - u * u)) + b, x, y, lx, ly);
    });
  }
  // 太さが変わる丸い棒
  function cap(x0, y0, x1, y1, r0, r1, m, bias) {
    const b = bias || 0, ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, R = Math.max(r0, r1);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay, r = r0 + (r1 - r0) * t, d2 = px * px + py * py;
      if (d2 >= r * r) return 0;
      const nx = px / r, ny = py / r;
      return col(m, lit(nx, ny, Math.sqrt(1 - d2 / (r * r))) + b, x, y, lx, ly);
    });
  }
  // 単色の線
  function line(x0, y0, x1, y1, r, c) {
    const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (lx, ly) => {
      let t = ((lx - x0) * ax + (ly - y0) * ay) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = lx - x0 - t * ax, py = ly - y0 - t * ay;
      return px * px + py * py < r * r ? c : 0;
    });
  }
  function tube(pts, r0, r1, m, bias) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      cap(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, m, bias);
    }
  }
  function path(pts, r, c) {
    for (let i = 0; i < pts.length - 1; i++) line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r, c);
  }
  function bez(p0, p1, p2, p3, n) {
    const o = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
      o.push([a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]]);
    }
    return o;
  }
  // 多角形（走査線で塗る）
  function poly(p, paint) {
    let y0 = 1e9, y1 = -1e9, x0 = 1e9, x1 = -1e9;
    for (const q of p) {
      x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]);
      y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]);
    }
    const ya = Math.max(1, Math.floor(y0 * Z)), yb = Math.min(S - 2, Math.ceil(y1 * Z)), d = T.d, xs = [];
    for (let y = ya; y <= yb; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const a = p[i], b = p[j];
        if ((a[1] > ly) !== (b[1] > ly)) xs.push((b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]);
      }
      xs.sort((a, b) => a - b);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        const xa = Math.max(1, Math.ceil(xs[k] * Z - 0.5)), xb = Math.min(S - 2, Math.floor(xs[k + 1] * Z - 0.5));
        for (let x = xa; x <= xb; x++) {
          const c = paint((x + 0.5) / Z, ly, x, y);
          if (c) d[y * S + x] = c;
        }
      }
    }
    grow(T, Math.max(1, Math.floor(x0 * Z)), ya, Math.min(S - 2, Math.ceil(x1 * Z)), yb);
  }

  // 輪郭の外に重ねる効果（光・湯気・煙）
  const post = [];
  function px(x, y, c) {
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) out[y * S + x] = c;
  }
  const dot = (x, y, c, s) => post.push([0, x, y, c, s || 1]);
  const spark = (x, y, r, c, core) => { if (r > 0) post.push([1, x, y, c, r, core]); };
  const puff = (x, y, r, m, edge) => post.push([2, x, y, m, r, edge]);
  const WHITE = hex("ffffff");
  function effect(e) {
    const kind = e[0], x = Math.round(e[1] * Z), y = Math.round(e[2] * Z);
    if (kind === 0) {
      for (let j = 0; j < e[4]; j++) for (let i = 0; i < e[4]; i++) px(x + i, y + j, e[3]);
    } else if (kind === 1) {
      const n = Math.round(e[4] * Z), c = e[3], core = e[5] === undefined ? WHITE : e[5];
      for (let k = 0; k <= n; k++) {
        const q = k <= n * 0.45 ? core : c;
        px(x - k, y, q); px(x + k, y, q); px(x, y - k, q); px(x, y + k, q);
      }
      if (n > 2) {
        px(x - 1, y - 1, core); px(x + 1, y - 1, core); px(x - 1, y + 1, core); px(x + 1, y + 1, core);
        px(x - 2, y - 2, c); px(x + 2, y - 2, c); px(x - 2, y + 2, c); px(x + 2, y + 2, c);
      }
    } else {
      const m = e[3], r = e[4] * Z, cx = e[1] * Z, cy = e[2] * Z, edge = e[5];
      for (let j = Math.floor(cy - r - 1); j <= cy + r + 1; j++) {
        for (let i = Math.floor(cx - r - 1); i <= cx + r + 1; i++) {
          const dx = i + 0.5 - cx, dy = j + 0.5 - cy, d = Math.sqrt(dx * dx + dy * dy);
          if (d > r + 0.7 || i < 1 || j < 1 || i > S - 2 || j > S - 2) continue;
          if (d > r - 0.5) out[j * S + i] = edge;
          else out[j * S + i] = col(m, 0.78 - (dx * 0.35 + dy * 0.55) / r * 0.42, i, j, i / Z, j / Z);
        }
      }
    }
  }
  function render(f) {
    wipe(fb);
    T = fb;
    post.length = 0;
    scene(f, f * TAU / N);
    out.fill(0);
    const s = fb.d;
    const xa = Math.max(1, fb.x0 - 1), xb = Math.min(S - 2, fb.x1 + 1);
    const ya = Math.max(1, fb.y0 - 1), yb = Math.min(S - 2, fb.y1 + 1);
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const i = y * S + x, c = s[i];
        if (c) { out[i] = c; continue; }
        let n = s[i - S];
        if (n) { out[i] = ink(n, 0.18); continue; }
        n = s[i - 1] || s[i + 1];
        if (n) { out[i] = ink(n, 0.22); continue; }
        n = s[i + S];
        if (n) out[i] = ink(n, 0.3);
      }
    }
    for (let i = 0; i < post.length; i++) effect(post[i]);
    ctx.putImageData(img, 0, 0);
  }

  const SKIRT = mat("062028 12555f 1d8a8a 38c0ac 8ce4cc e0fff2", "cloth");
  const PINK = mat("6a1c48 b03a68 e8649a ff9cc0 ffcadc fff0f4", "cloth");
  const RED = mat("4a0614 8e1420 c82438 ec4a50 ff8a88", "cloth");
  const GOLD = mat("8a5412 cf8d1e ffcb3d fff09a ffffff", "metal");
  const WHITEC = mat("8a86a8 c0c4dc eef0fa ffffff", "cloth");
  const IVORY = mat("b98a6a ffe6cc fff6ea", "soft");
  const STH = hex("ffd0e0"), FOIL = hex("ffe58a"), FOILD = hex("cf8d1e"), WH = hex("ffffff"), P1 = hex("ffd0e0"), P2 = hex("fff0f4"), SEAM = hex("b03a68");
  const sleeveL = (dir) => bake(() => {
    const X = (d) => 34 + dir * d;
    part(() => poly([[X(7), 9], [X(16), 11], [X(22), 13], [X(27), 17], [X(27.2), 25], [X(22), 29.4], [X(14), 26.4], [X(8), 21]], (lx, ly, x, y) => {
      const d = Math.abs(lx - 34);
      let v = 0.72 - (ly - 17) * 0.02 + Math.sin(d * 0.62 + ly * 0.3) * 0.08 - (dir > 0 ? 0.08 : 0);
      if (ly > 24.6) v -= 0.16;
      return col(PINK, v, x, y, lx, ly);
    }));
    // 色とりどりの袖口（色帯）
    const stripe = (a, b, m, v) => poly([[X(a), 13 + (a - 21) * 0.7], [X(b), 13 + (b - 21) * 0.7], [X(b), 28.4], [X(a), 29.2]], flat(m, (lx, ly) => v - (ly - 20) * 0.014 - (dir > 0 ? 0.08 : 0)));
    part(() => stripe(20.6, 22.4, WHITEC, 0.86));
    stripe(22.4, 23.6, GOLD, 0.66);
    stripe(23.6, 27.2, RED, 0.66);
    for (let y = 18; y < 27; y += 2.6) { disc(X(25.3), y, 0.6, 0.6, () => FOIL); dot(X(25.3) - 0.2, y - 0.2, WH); }
    path([[X(8.4), 10.4], [X(16), 12.2], [X(20), 14]], 0.22, STH);
  });
  const sleeves = [sleeveL(-1), sleeveL(1)];
  const jacketL = bake(() => {
    part(() => poly([[27, 7], [41, 7], [47, 11], [45.2, 25.2], [34, 27.4], [22.8, 25.2], [21, 11]], (lx, ly, x, y) => {
      const u = (lx - 34) / 13;
      let v = 0.7 - u * 0.2 + Math.sin(u * 7 + ly * 0.22) * 0.06 - (ly > 23 ? 0.12 : 0);
      return col(PINK, v, x, y, lx, ly);
    }));
    path([[22.6, 24], [34, 26.2], [45.4, 24]], 0.24, SEAM);
    path([[25, 12], [24.6, 24.4]], 0.22, SEAM);
    path([[43, 12], [43.4, 24.4]], 0.22, SEAM);
    part(() => {
      poly([[27, 7], [31.2, 7], [38.4, 18], [34, 21.4]], flat(RED, (lx, ly) => 0.66 - (ly - 12) * 0.012));
      poly([[41, 7], [36.8, 7], [30.8, 17], [35, 19.4]], flat(RED, (lx, ly) => 0.56 - (ly - 12) * 0.012));
    });
    for (let i = 0; i < 4; i++) { disc(28.8 + i * 1.7, 8.8 + i * 2.8, 0.45, 0.45, () => FOIL); disc(39.4 - i * 1.6, 8.6 + i * 2.6, 0.45, 0.45, () => FOIL); }
    part(() => { cap(30.2, 7, 36, 18, 1.05, 0.9, WHITEC, 0.14); cap(37.8, 7, 33, 16, 1.05, 0.9, WHITEC, 0.08); });
    poly([[31, 6], [37, 6], [34, 11.2]], flat(IVORY, (lx, ly) => 0.8 - (ly - 6) * 0.08));
  });

  function scene(f, ph) {
    const sw = Math.sin(ph);
    const hem = (x) => Math.sin(x * 0.33 - ph * 2) * 1.4;
    const half = (y) => 10 + 17 * Math.sin(Math.min(1, (y - 22) / 34) * Math.PI / 2) + (y > 45 ? sw * 0.6 : 0);
    const shift = (y) => sw * 1.2 * clamp((y - 36) / 10, 0, 1);
    // 裳（チマ）
    part(() => {
      const pts = [];
      for (let y = 22; y <= 58; y += 3) pts.push([34 - half(y) + shift(y), y]);
      for (let x = 7; x <= 61; x += 2) pts.push([clamp(x, 34 - half(59), 34 + half(59)) + sw * 1.2, 60 + hem(x)]);
      for (let y = 58; y >= 22; y -= 3) pts.push([34 + half(y) + shift(y), y]);
      poly(pts, (lx, ly, x, y) => {
        const u = (lx - 34 - shift(ly)) / half(clamp(ly, 22, 58));
        const spread = clamp((ly - 27) / 18, 0, 1);
        const fold = Math.sin(u * 11 + Math.sin(ph * 2) * 0.5);
        let v = 0.6 - u * 0.2 + fold * 0.22 * spread - (fold < -0.75 ? 0.08 * spread : 0);
        if (ly < 28.4) v -= 0.22;
        const h = ly - 54 - hem(lx);
        if (h > 0 && h < 2.6) {
          const t = (lx - shift(ly) + 60) % 4.6;
          if (h < 0.5 || h > 2.1) return FOILD;
          if (Math.abs(t - 2.3) + Math.abs(h - 1.3) * 1.6 < 1.5) return FOIL;
          v -= 0.2;
        }
        return col(SKIRT, v, x, y, lx, ly);
      });
    });
    part(() => rbox(22.8, 25.6, 22.6, 3.4, 0.8, WHITEC, (lx) => 0.8 - (lx - 34) * 0.016, 0.8));
    for (let i = 0; i < 2; i++) {
      const lift = Math.sin(ph * 2 + i) * 0.8;
      stamp(sleeves[i], 0, lift);
    }
    stamp(jacketL, 0, 0);
    // 長い結び紐
    const ribbon = (dx, len, k, bright) => {
      const s = Math.sin(ph * 2 - k);
      const pts = bez([37, 21], [37 + dx, 28], [36 + dx + s * 3, 38], [38 + dx + s * 3.5, len], 16);
      part(() => tube(pts, 1.6, 2.9, RED, bright));
      path(pts.map(([x, y]) => [x - 0.7, y]).slice(2, 15), 0.24, RED.r[19]);
      const [ex, ey] = pts[14];
      disc(ex, ey, 0.9, 0.9, () => FOIL);
      disc(ex, ey, 0.35, 0.35, () => RED.r[6]);
    };
    ribbon(1, 49, 0, -0.04);
    ribbon(7, 44, 1.2, 0.06);
    part(() => {
      ell(33, 20, 4, 2.5, RED, 0.06);
      ell(37.6, 22, 2.8, 2.8, RED, 0.1);
    });
    path([[30.4, 19.4], [33.4, 20.4], [35.6, 21.4]], 0.22, RED.r[4]);
    // 裾の小花
    for (const [x, y] of [[17, 48], [27, 51], [47, 50], [52, 46], [22, 40], [31, 40], [43, 39]]) {
      const ox = shift(y);
      for (let a = 0; a < 5; a++) disc(x + ox + Math.cos(a * TAU / 5 - 1.57) * 1.05, y + Math.sin(a * TAU / 5 - 1.57) * 1.05, 0.66, 0.66, () => (a < 2 || a === 4 ? P2 : P1));
      disc(x + ox, y, 0.55, 0.55, () => FOIL);
    }
    if (f % 24 < 10) spark(10, 40, f % 24 < 3 || f % 24 > 6 ? 1.2 : 2.3, FOIL);
    if ((f + 12) % 24 < 10) spark(58, 36, 1.3, FOIL);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return korean_hanbok_hi;
}
]);
