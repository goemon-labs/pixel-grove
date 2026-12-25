window.pixelBatch("4131-hi",[
function(){
const ryugu_palace_hi = (() => {
  // 竜宮城　12fps・48コマ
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

  const JADE = mat("04202a 0e4a56 1d8a8a 38c0ac 9cecd4 eafff6", "soft");
  const VERM = mat("4a0614 8e1420 c8242e ec4a3a ff8060 ffc0a0", "grainV");
  const GOLD = mat("5a3208 8a5412 cf8d1e ffcb3d fff09a ffffff", "metal");
  const PEARL = mat("6f6f92 a3aac6 d3d9ec ffffff", "soft");
  const ROCK = mat("1e0c34 3c1f5c 6a35a0 9a5cd0 cc96f0", "stone");
  const DEEP = mat("0a1030 1f2a63 2f52a8 3f86d8", "soft");
  const CORP = mat("6a1c48 b03a68 e8649a ff9cc0 ffd0e0", "stone", 0.1);
  const CORO = mat("8a2410 e0621c ff9c32 ffcb3d fff0a0", "stone", 0.1);
  const BUB = mat("3f86d8 8cccf4 c2ecff f0fcff", null, 0.1);
  const WIN = hex("fff6b0"), WIN2 = hex("ffcb3d"), LAT = hex("8a3a10"), RIM = hex("3f86d8");
  const wall = (y, hw, h) => {
    part(() => cyl(34 - hw, y, hw * 2 + 1, h, VERM, 0.02));
    for (let x = 34 - hw + 3; x < 34 + hw - 2; x += 7) {
      part(() => rbox(x, y + 2.2, 4.2, h - 2.2, 1.6, GOLD, (lx, ly) => 0.9 - (ly - y) * 0.03, 0.4));
      line(x + 2.1, y + 2.6, x + 2.1, y + h, 0.24, LAT);
      line(x + 0.3, y + 4.6, x + 3.9, y + 4.6, 0.24, LAT);
      line(x - 1.4, y + 1.4, x - 1.4, y + h, 0.5, VERM.r[18]);
    }
    box(34 - hw, y + h - 1.2, hw * 2 + 1, 1.2, flat(GOLD, 0.45));
  };
  const roofShape = (y, hw, h) => [[34 - hw * 0.55, y], [34 + hw * 0.55, y], [34 + hw * 0.72, y + h * 0.55], [34 + hw + 3, y + h - 4],
    [34 + hw, y + h], [34 - hw, y + h], [34 - hw - 3, y + h - 4], [34 - hw * 0.72, y + h * 0.55]];
  const ROOFS = [[36, 24, 9], [23, 18, 8], [11, 11, 8]];
  // 屋根の瓦（光の筋は毎コマ上書き）
  const roof = (i, f) => {
    const [y, hw, h] = ROOFS[i];
    poly(roofShape(y, hw, h), (lx, ly, x, py) => {
      const band = (lx + ly * 0.5 - f * 1.5 + 96) % 24;
      const s = (lx + 100) % 3.6, row = (ly - y) % 2.6;
      let v = 0.48 + Math.sin(s / 3.6 * Math.PI) * 0.22 - (s < 0.5 ? 0.2 : 0) - (lx - 34) / hw * 0.08 - (row < 0.45 ? 0.1 : 0);
      if (band < 4.4) v += band < 1 || band > 3.4 ? 0.12 : 0.28;
      if (ly <= y + 1.2) v += 0.25;
      if (ly > y + h - 1.6) v -= 0.14;
      return col(JADE, v, x, py, lx, ly);
    });
  };
  const trims = (y, hw, h) => {
    part(() => {
      rbox(34 - hw - 0.4, y + h - 0.8, hw * 2 + 1.8, 2, 0.6, GOLD, 0.66, 0.7);
      for (let x = 34 - hw + 1; x < 34 + hw; x += 3.6) disc(x, y + h + 0.2, 0.55, 0.55, () => GOLD.r[20]);
    });
    for (const d of [-1, 1]) part(() => tube(bez([34 + d * hw, y + h], [34 + d * (hw + 3), y + h - 0.5], [34 + d * (hw + 4), y + h - 3], [34 + d * (hw + 3), y + h - 5.4], 8), 1.1, 0.4, GOLD, 0.1));
    part(() => rbox(34 - hw * 0.55 - 0.5, y - 1.2, hw * 1.1 + 2, 2.2, 0.9, GOLD, 0.6, 0.7));
  };
  const baseL = bake(() => {
    part(() => {
      ell(34, 59, 27, 3.6, ROCK);
      for (const [x, r] of [[12, 3.4], [20, 2.6], [50, 3], [57, 2.6]]) ell(x, 59.4, r, r * 0.8, ROCK, 0.06);
    });
    part(() => {
      rbox(13, 54, 43, 5.4, 0.6, PEARL, 0.7, 1);
      for (let x = 17; x < 55; x += 5) box(x, 55, 0.4, 3.4, () => PEARL.r[7]);
      box(13, 56.6, 43, 0.4, () => PEARL.r[7]);
    });
    wall(42, 18, 12);
    wall(28, 13, 8);
    wall(18, 8, 6);
  });
  const trimL = ROOFS.map((r) => bake(() => trims(r[0], r[1], r[2])));
  const topL = bake(() => {
    part(() => {
      ell(34, 6.6, 3.2, 3.2, GOLD, 0.08);
      rbox(31.6, 8.8, 5.8, 2.4, 0.6, GOLD, 0.5, 0.6);
    });
    disc(33, 5.6, 0.9, 0.9, () => WHITE);
  });
  const gateL = bake(() => {
    part(() => { ell(34, 49, 7.2, 6.2, VERM, 0.02); rbox(26.8, 49, 15.4, 9, 0.3, VERM, 0.5, 1); });
    part(() => {
      disc(34, 50, 5.2, 4.7, flat(DEEP, (lx, ly) => 0.2 + (ly - 45) * 0.06));
      box(29, 50, 10.2, 8, flat(DEEP, (lx, ly) => 0.2 + (ly - 45) * 0.04));
    });
    box(33.6, 46.6, 0.8, 11.4, flat(DEEP, 0.75));
    for (const x of [31.6, 36.4]) { disc(x, 53, 0.7, 0.7, flat(GOLD, 0.8)); disc(x, 50, 0.45, 0.45, flat(GOLD, 0.6)); disc(x, 55.6, 0.45, 0.45, flat(GOLD, 0.6)); }
  });
  const coralL = bake(() => {
    for (const [bx, dir, m] of [[11, -1, CORP], [57, 1, CORO]]) {
      part(() => {
        tube([[bx, 60], [bx - dir, 52], [bx + dir, 45], [bx + dir * 2, 40]], 2.7, 1.5, m);
        tube([[bx - dir, 53], [bx - dir * 5, 48], [bx - dir * 5, 42.6]], 1.9, 1.2, m);
        tube([[bx, 49], [bx + dir * 4, 45], [bx + dir * 4, 39.6]], 1.7, 1.1, m, 0.04);
        for (const [x, y] of [[bx + dir * 2, 40], [bx - dir * 5, 42.6], [bx + dir * 4, 39.6]]) ell(x, y, 1.6, 1.6, m, 0.18);
      });
      for (let i = 0; i < 9; i++) dot(0, 0, 0);
    }
  });

  function scene(f, ph) {
    stamp(baseL, 0, 0);
    for (let i = 0; i < 3; i++) {
      part(() => roof(i, f));
      stamp(trimL[i], 0, 0);
    }
    stamp(topL, 0, 0);
    stamp(gateL, 0, 0);
    stamp(coralL, 0, 0);
    // 水の光の筋が壁にも落ちる
    for (let k = 0; k < 3; k++) {
      const x = 20 + k * 13 + Math.sin(ph + k * 2) * 3;
      for (let j = 0; j < 5; j++) dot(x + Math.sin(ph * 2 + j) * 0.8 + j * 0.5, 55 + (j % 2) * 0.5, PEARL.r[20]);
    }
    [[7, 0, 2.3], [59, 17, 1.8], [12, 30, 1.5], [55, 40, 2.3], [52, 8, 1.5]].forEach(([x, off, r], i) => {
      const p = ((f + off) % 48) / 48;
      const bx = x + Math.sin(p * 9 + i) * 1.5, by = 36 - p * 30;
      puff(bx, by, r, BUB, RIM);
      dot(bx - r * 0.45, by - r * 0.45, WHITE, 2);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ryugu_palace_hi;
},
function(){
const kago_palanquin_hi = (() => {
  // 駕籠　12fps・48コマ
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

  const LAC = mat("08050c 1c1628 2e2a3e 48445e 6c6886 b0acd0", "soft");
  const GOLD = mat("5a3208 8a5412 cf8d1e ffcb3d fff09a ffffff", "metal");
  const SUD = mat("6a4418 a8752a d8ae52 f4d888 fff6c8", "grainH", 0.08);
  const RED = mat("4a0614 8e1420 c8242e ec3d3c ff7a60 ffb8a0", "cloth");
  const POLE = mat("2a140f 5a3018 8a5428 c08848 f0bf7e", "grainH");
  const CORD = mat("2a140f 6a3c22 a8704a d8a878", "cloth");
  const K = hex("140e1e"), DK = hex("7a5418"), THREAD = hex("c8242e");
  const ty = 13;
  const boxL = bake(() => {
    part(() => {
      poly([[24, ty], [27, ty], [20, 29], [17, 29]], flat(CORD, (lx, ly) => 0.66 - ((lx + ly) % 1.8 < 0.6 ? 0.2 : 0)));
      poly([[41, ty], [44, ty], [51, 29], [48, 29]], flat(CORD, (lx, ly) => 0.48 - ((lx - ly + 90) % 1.8 < 0.6 ? 0.18 : 0)));
    });
    part(() => {
      rbox(17, 30, 35, 24, 1.2, LAC, (lx, ly) => 0.36 - (lx - 34) * 0.006, 1.4);
      // 漆の照り
      for (const [x, w] of [[18.6, 0.9], [20.2, 0.45], [47.6, 0.4]]) box(x, 32, w, 20, flat(LAC, (lx, ly) => 0.82 - Math.abs(ly - 39) * 0.025));
      // 蒔絵の草花
      for (const [cx, cy] of [[19.6, 45], [49.2, 39], [49.4, 48]]) {
        for (let a = 0; a < 5; a++) disc(cx + Math.cos(a * TAU / 5) * 1.1, cy + Math.sin(a * TAU / 5) * 1.1, 0.65, 0.65, flat(GOLD, 0.72));
        disc(cx, cy, 0.5, 0.5, () => RED.r[16]);
      }
    });
    part(() => {
      poly([[24, 20], [44, 20], [52, 25], [58, 29], [55, 32], [13, 32], [10, 29], [16, 25]], (lx, ly, x, y) => {
        const rib = (lx - 34) / (12 + (ly - 20) * 1.1);
        let v = 0.62 - (ly - 20) * 0.028 - rib * 0.12;
        if (((rib * 9 + 20) % 1) < 0.16) v -= 0.16;
        else if (((rib * 9 + 20) % 1) < 0.34) v += 0.14;
        return col(LAC, v, x, y, lx, ly);
      });
      rbox(13, 29.8, 43, 2.4, 0.8, GOLD, 0.62, 0.8);
      rbox(23, 19.4, 23, 2.6, 0.9, GOLD, 0.56, 0.8);
      for (let x = 16; x < 55; x += 4) disc(x, 31, 0.5, 0.5, () => GOLD.r[4]);
    });
    part(() => {
      box(22, 36, 25, 14, flat(SUD, (lx, ly) => {
        const s = (ly - 36) % 1.7;
        return 0.62 + (s < 0.7 ? 0.18 : s > 1.25 ? -0.3 : 0) - (lx - 34) * 0.006;
      }));
      for (let x = 24; x < 46; x += 5) {
        box(x, 36, 0.8, 14, flat(SUD, 0.28));
        for (let y = 37; y < 50; y += 1.7) dot(0, 0, 0);
      }
    });
    part(() => {
      rbox(21, 34, 27, 3.2, 0.8, RED, 0.6, 0.9);
      for (let x = 23; x < 47; x += 3) disc(x, 35.6, 0.45, 0.45, () => GOLD.r[18]);
    });
    for (const x of [28, 40]) {
      line(x, 36.6, x, 42, 0.75, THREAD);
      line(x - 0.35, 36.6, x - 0.35, 42, 0.22, RED.r[19]);
      part(() => { ell(x, 43.2, 1.9, 1.9, RED, 0.05); for (let k = -1; k <= 1; k++) line(x + k * 0.8, 44.6, x + k * 1.5, 48, 0.35, RED.r[14 + k * 2]); });
    }
    part(() => {
      rbox(15, 53, 39, 4.2, 1, LAC, 0.5, 1);
      box(15.6, 53.2, 37.8, 0.6, () => LAC.r[18]);
      rbox(18, 57, 4.4, 3.4, 0.8, LAC, 0.46, 0.8);
      rbox(46.6, 57, 4.4, 3.4, 0.8, LAC, 0.34, 0.8);
      for (const x of [18, 34, 50]) { disc(x, 55, 1.3, 1.3, flat(GOLD, 0.65)); disc(x - 0.3, 54.7, 0.45, 0.45, () => WHITE); }
    });
  });
  const poleL = bake(() => {
    part(() => {
      tube([[9, ty - 1], [22, ty - 3], [34, ty - 3], [46, ty - 3], [59, ty - 1]], 3.4, 3.4, POLE);
      for (let i = 0; i < 9; i++) line(12 + i * 5, ty - 3.4 + (i % 3) * 1.4, 15.4 + i * 5, ty - 3.4 + (i % 3) * 1.4, 0.22, POLE.r[4]);
    });
    for (const x of [11, 26, 42, 57]) {
      const y = ty - (x < 13 || x > 55 ? 4.2 : 6.2);
      part(() => { rbox(x - 1.5, y, 3.2, 7.4, 0.8, GOLD, (lx) => 0.7 - (lx - x) * 0.18, 0.7); box(x - 1.5, y + 2, 3.2, 0.5, () => GOLD.r[5]); box(x - 1.5, y + 4.8, 3.2, 0.5, () => GOLD.r[5]); });
    }
  });

  function scene(f, ph) {
    const sw = Math.sin(ph * 2);
    const bob = Math.abs(Math.sin(ph * 2)) * 2;
    const a = sw * 0.1;
    stamp(boxL, 0, bob, a, 34, ty + bob);
    stamp(poleL, 0, bob);
    const tassel = (x, y, k) => {
      const d = Math.sin(ph * 2 - 1.2 - k) * 2.5;
      const hop = Math.abs(Math.sin(ph * 4 - k));
      line(x, y, x + d * 0.5, y + 3.4 + hop, 0.45, GOLD.r[10]);
      part(() => {
        poly([[x + d * 0.5 - 1.2, y + 5 + hop], [x + d * 0.5 + 1.2, y + 5 + hop], [x + d + 3.2, y + 12.4 + hop], [x + d - 3.2, y + 12.4 + hop]], (lx, ly, px2, py2) => {
          const t = (ly - y - 5 - hop) / 7.4;
          const u = (lx - x - d * 0.5 - d * 0.5 * t) / (1.2 + 2 * t);
          return col(RED, 0.6 - u * 0.22 + ((u * 4 + 10) % 1 < 0.3 ? -0.2 : 0.06), px2, py2, lx, ly);
        });
        ell(x + d * 0.5, y + 4.2 + hop, 2.1, 2, GOLD, 0.06);
        box(x + d * 0.5 - 1.7, y + 5.2 + hop, 3.4, 0.8, flat(GOLD, 0.45));
      });
    };
    tassel(10, ty + 2 + bob, 0);
    tassel(57, ty + 2 + bob, 0.8);
    if (f % 24 < 8) spark(43, 22 + bob, 1.2 + (f % 24 > 2 && f % 24 < 6 ? 0.8 : 0), GOLD.r[18]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return kago_palanquin_hi;
},
function(){
const school_bus_hi = (() => {
  // スクールバス　12fps・48コマ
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

  const YEL = mat("5a3406 a86c0c e8a414 ffc822 ffe04a fff6b0 fffef0", "metal", 0.05);
  const BLK = mat("0a0810 1c1628 2e2a3e 48445e 7c78a0", "soft");
  const GLASS = mat("12306a 2f52a8 3f86d8 6fbcf0 c2ecff f4fdff", null, 0.05);
  const CHROME = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const RED = mat("4a0614 a3162a d02432 ec3d3c ff8a70 ffd0c0", "soft");
  const AMB = mat("7a2a08 e0621c ff9c32 ffd040 fff6b0", null, 0.08);
  const SKIN = mat("9a6050 dea286 f8c8a4 ffe6cc", "soft");
  const HAIR = mat("2a140f 5a3020 8a5432 c08a50", "fur");
  const SMOKE = mat("8a86a8 c0c4dc eceef8 ffffff");
  const K = hex("140e1e"), WH = hex("ffffff"), SM = hex("a3aac6");
  const bodyL = bake(() => {
    part(() => poly([[17, 17], [58, 17], [62, 22], [62, 49.4], [6, 49.4], [6, 37], [10, 33], [16, 32]], (lx, ly, x, y) => {
      let v = ly < 19 ? 0.9 : ly < 22 ? 0.74 : 0.62 - (ly - 22) * 0.004;
      if (ly > 45.4) v -= 0.2;
      if (ly > 36 && ly < 37) v += 0.2;
      if (lx < 8) v += 0.12;
      if (lx > 59.4) v -= 0.16;
      return col(YEL, v - (lx - 34) * 0.0016, x, y, lx, ly);
    }));
    box(18, 18, 40, 0.9, () => YEL.r[21]);
    for (let x = 24; x < 58; x += 8.4) box(x, 19, 0.35, 3, () => YEL.r[8]);
    // 窓と中の子ども
    const pane = (x, y, w, h) => {
      part(() => rbox(x - 0.7, y - 0.7, w + 1.4, h + 1.4, 1.6, BLK, 0.42, 0.7));
      rbox(x, y, w, h, 1, GLASS, (lx, ly) => 0.66 - (ly - y) * 0.036, 0.6);
    };
    pane(17, 23, 9.2, 12);
    for (let i = 0; i < 4; i++) pane(29 + i * 8, 23, 6.2, 9.4);
    for (const [x, m] of [[32, HAIR], [48, mat("5a1c0c a8481c e8842c ffc060", "fur")]]) {
      part(() => {
        rbox(x - 2.4, 31, 4.8, 1.6, 0.7, x < 40 ? RED : GLASS, 0.5, 0.5);
        ell(x, 29.4, 2.5, 2.5, SKIN, 0.04);
        disc(x, 27.6, 2.7, 1.5, flat(m, (lx, ly) => 0.7 - (lx - x) * 0.1));
      });
      disc(x - 1, 29.7, 0.42, 0.55, () => K);
      disc(x + 1, 29.7, 0.42, 0.55, () => K);
      line(x - 0.6, 31, x + 0.6, 31, 0.2, RED.r[10]);
    }
    part(() => { ell(21.4, 30, 2.6, 2.8, SKIN); disc(21.4, 27.8, 2.9, 1.5, flat(BLK, 0.5)); rbox(18.6, 32.4, 6.4, 2.6, 1, GLASS, 0.3, 0.6); });
    disc(20.2, 30.2, 0.45, 0.55, () => K);
    for (let i = 0; i < 4; i++) { line(30 + i * 8, 28, 33 + i * 8, 24.2, 0.45, GLASS.r[20]); line(31.4 + i * 8, 29, 33.4 + i * 8, 26.4, 0.2, WH); }
    line(18.4, 28, 21.6, 24, 0.55, GLASS.r[20]);
    // 黒い帯
    for (const y of [39, 43]) { rbox(6, y, 56.4, 2.1, 0.4, BLK, 0.4, 0.6); box(7, y + 0.2, 54, 0.4, () => BLK.r[15]); }
    box(21, 36, 0.6, 13, () => YEL.r[4]);
    box(27, 36, 0.45, 13, () => YEL.r[4]);
    rbox(19, 37, 1.2, 2, 0.4, BLK, 0.6, 0.4);
    for (let x = 9; x < 60; x += 4.6) disc(x, 47, 0.32, 0.32, () => YEL.r[5]);
    part(() => { rbox(6, 41.2, 3.4, 5, 1.2, YEL, 0.86, 0.9); disc(7.6, 43.6, 1.1, 1.6, () => WH); });
    part(() => { rbox(5, 47, 8.4, 4.2, 1.2, CHROME, 0.56, 1); box(6, 48.8, 6.4, 0.5, () => CHROME.r[3]); });
    part(() => { rbox(55, 47, 9, 4.2, 1.2, CHROME, 0.5, 1); box(56, 48.8, 7, 0.5, () => CHROME.r[3]); });
    part(() => rbox(60.4, 36.8, 2.4, 5.4, 0.8, RED, 0.6, 0.6));
    for (const x of [17, 50]) disc(x, 51, 9.4, 8.6, (lx, ly) => (ly > 49.4 ? 0 : BLK.r[2]));
  });
  const wheelL = bake(() => {
    part(() => { ell(17, 52, 8.1, 8.1, BLK, -0.02); });
    for (let k = 0; k < 30; k++) {
      const a = k * TAU / 30;
      line(17 + Math.cos(a) * 6.6, 52 + Math.sin(a) * 6.6, 17 + Math.cos(a) * 7.9, 52 + Math.sin(a) * 7.9, 0.2, K);
    }
    part(() => ell(17, 52, 4.8, 4.8, CHROME, 0.04));
    disc(17, 52, 3.6, 3.6, flat(CHROME, (lx, ly) => 0.45 + (lx + ly - 69) * 0.06));
  });

  function scene(f, ph) {
    const Y = f % 8 < 4 ? 0 : 0.85;
    stamp(bodyL, 0, Y);
    const on = f % 16 < 8;
    for (const [x, lamp] of [[21, on], [54, !on]]) {
      part(() => {
        ell(x, 16 + Y, 2.7, 2.6, lamp ? AMB : RED, lamp ? 0.2 : -0.2);
        rbox(x - 3, 16.6 + Y, 6, 1.4, 0.4, BLK, 0.55, 0.5);
      });
      if (lamp) { disc(x - 0.9, 14.9 + Y, 0.7, 0.6, () => WH); spark(x, 10.4 + Y, 1.8, AMB.r[14]); }
    }
    // 停止板
    const t = f % 48;
    const open = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 38 ? 1 : t < 46 ? 1 - (t - 38) / 8 : 0;
    const w = 1.2 + 6.3 * open;
    const cx = 42 + w;
    part(() => { cap(41, 36.6 + Y, cx, 36.6 + Y, 0.8, 0.8, CHROME); cap(41, 40 + Y, cx, 40 + Y, 0.8, 0.8, CHROME, -0.1); });
    const oct = (k) => [[cx - w * 0.45 * k, 38 - 7 * k + Y], [cx + w * 0.45 * k, 38 - 7 * k + Y], [cx + w * k, 38 - 3 * k + Y], [cx + w * k, 38 + 3 * k + Y],
      [cx + w * 0.45 * k, 38 + 7 * k + Y], [cx - w * 0.45 * k, 38 + 7 * k + Y], [cx - w * k, 38 + 3 * k + Y], [cx - w * k, 38 - 3 * k + Y]];
    part(() => poly(oct(1), () => WH));
    poly(oct(0.82), (lx, ly, x, y) => col(RED, 0.62 - (lx - cx) * 0.025 - (ly - 38 - Y) * 0.028, x, y, lx, ly));
    if (open > 0.7) {
      box(cx - w * 0.6, 37 + Y, w * 1.2, 2.1, () => WH);
      part(() => { ell(cx, 33.6 + Y, 1.2, 1.2, f % 8 < 4 ? AMB : RED, 0.1); ell(cx, 42.4 + Y, 1.2, 1.2, f % 8 < 4 ? RED : AMB, 0.1); });
    }
    for (const x of [17, 50]) {
      stamp(wheelL, x - 17, 0);
      for (let k = 0; k < 5; k++) {
        const a = -ph * 3 + k * TAU / 5;
        cap(x, 52, x + Math.cos(a) * 3.5, 52 + Math.sin(a) * 3.5, 0.8, 0.55, CHROME, 0.12);
        dot(x + Math.cos(a + 0.62) * 2.7 - 0.3, 52 + Math.sin(a + 0.62) * 2.7 - 0.3, CHROME.r[3], 2);
      }
      part(() => ell(x, 52, 1.7, 1.7, YEL, 0.14));
    }
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 12) % 24) / 24;
      puff(58 + p * 2, 55 - p * 3, 1 + p, SMOKE, SM);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return school_bus_hi;
},
function(){
const mochi_pounding_set_hi = (() => {
  // 杵と臼　12fps・48コマ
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

  const WOOD = mat("2a140f 4a2a1e 7a4428 a8653a d08f52 f0bf7e", "soft");
  const ENDW = mat("5a3018 8a5428 c08848 f0bf7e ffe0b0", "stone", 0.08);
  const PALE = mat("5a3018 9a6234 cc9458 f0c488 ffe6bc", "grainH");
  const MOCHI = mat("8a86a8 b8bcd6 dce0f0 fffaf4 ffffff", "soft", 0.05);
  const SMOKE = mat("8a86a8 c0c4dc eceef8 ffffff");
  const HOOP = mat("2a1a14 6a4a2a a87c46 e0b878", "cloth");
  const DK = hex("3a1c12"), FLOUR = hex("e8ecf8"), EDGE = hex("a3aac6");
  const usuL = bake(() => {
    part(() => poly([[11, 45], [57, 45], [55, 51], [50, 55], [54, 62], [14, 62], [18, 55], [13, 51]], (lx, ly, x, y) => {
      const u = clamp((lx - 34) / 23.6, -1, 1);
      const th = Math.asin(u);
      const g = Math.sin(th * 26 + Math.sin(ly * 0.45) * 1.6 + NA[y * S + x] * 3);
      let v = lit(u, -0.1, Math.sqrt(1 - u * u)) * 0.82 + 0.1 - (g > 0.8 ? 0.16 : 0) + NB[y * S + x] * 0.06;
      if (ly > 53.6 && ly < 56.4) v -= 0.16;
      return col(WOOD, v, x, y, lx, ly);
    }));
    part(() => {
      rbox(16.4, 53.4, 35.4, 2.2, 0.8, HOOP, 0.56, 0.7);
      rbox(15.6, 57.8, 37.2, 2.2, 0.8, HOOP, 0.48, 0.7);
    });
    for (const [x, y] of [[22, 49.6], [45, 50.4]]) { disc(x, y, 1.3, 0.9, () => DK); disc(x - 0.3, y - 0.3, 0.5, 0.35, () => WOOD.r[13]); }
    part(() => disc(34, 45, 23, 7, (lx, ly, x, y) => {
      const r = Math.hypot((lx - 34) / 23, (ly - 45) / 7);
      let v = 0.66 - (lx - 34) * 0.004 - (ly - 45) * 0.012;
      if ((r * 17 + NA[y * S + x] * 3) % 1.6 < 0.45) v -= 0.16;
      if (r > 0.93) v += 0.14;
      return col(ENDW, v, x, y, lx, ly);
    }));
    disc(34, 45, 18, 5.2, flat(WOOD, (lx, ly) => 0.14 + (ly - 40) * 0.028));
    disc(34, 46.2, 16.4, 3.8, flat(WOOD, (lx, ly) => 0.32 + (ly - 43) * 0.03));
  });

  function scene(f, ph) {
    const t = f % 24;
    const lift = t < 3 ? 0 : t < 15 ? (t - 3) / 12 : t < 20 ? 1 : t < 22 ? 0.55 : 0.1;
    const hit = t < 3 ? [1, 0.8, 0.5][t] : t === 23 ? 0.5 : 0;
    stamp(usuL, 0, 0);
    const mw = 13 + hit * 5, mh = 6.5 - hit * 3.2;
    part(() => {
      ell(34, 46 - mh * 0.45, mw, mh, MOCHI, 0.14);
      ell(28, 46.4 - mh * 0.5, mw * 0.34, mh * 0.55, MOCHI, 0.2);
    }, true);
    path(bez([34 - mw * 0.55, 45.4 - mh * 0.7], [34 - mw * 0.4, 45 - mh * 1.3], [34 - mw * 0.1, 45.4 - mh * 1.38], [34 + mw * 0.05, 45.6 - mh * 1.3], 10), 0.55, WHITE);
    path(bez([34 - mw * 0.2, 46.6], [34 + mw * 0.1, 47.6 - mh * 0.5], [34 + mw * 0.4, 47], [34 + mw * 0.55, 45.4], 10), 0.28, MOCHI.r[8]);
    for (let i = 0; i < 16; i++) dot(34 + (hash(i, 8) - 0.5) * mw * 1.5, 46 - mh * 0.45 + (hash(8, i) - 0.5) * mh, FLOUR);
    if (hit > 0) {
      part(() => {
        ell(34 - mw - 1, 46, 2.6 * hit + 0.8, 1.9, MOCHI, 0.1);
        ell(34 + mw + 1, 46, 2.6 * hit + 0.8, 1.9, MOCHI, 0.1);
      });
    }
    // 杵
    const ang = (168 + 32 * lift) * Math.PI / 180;
    const ax = 55, ay = 30 - lift * 8;
    const hx = ax + Math.cos(ang) * 23, hy = ay + Math.sin(ang) * 23;
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const ex = ax - 5 * Math.cos(ang), ey = ay - 5 * Math.sin(ang);
    part(() => {
      cap(hx, hy, ex, ey, 2.4, 2.4, PALE);
      line(hx + (ax - hx) * 0.25 - nx, hy + (ay - hy) * 0.25 - ny, ax - nx, ay - ny, 0.22, PALE.r[5]);
      ell(ex, ey, 2.6, 2.6, ENDW, -0.05);
    });
    part(() => {
      cap(hx - nx * 6, hy - ny * 6, hx + nx * 6, hy + ny * 6, 5.5, 5.5, PALE, -0.02);
      for (const k of [-4, -1.2, 1.8, 4.4]) line(hx + nx * (k - 1.4) - ny * 2.6, hy + ny * (k - 1.4) + nx * 2.6, hx + nx * (k + 1.4) - ny * 2.6, hy + ny * (k + 1.4) + nx * 2.6, 0.24, PALE.r[5]);
      for (const k of [-3.6, 3.6]) {
        const cx = hx + nx * k, cy = hy + ny * k, dx = Math.cos(ang) * 5.3, dy = Math.sin(ang) * 5.3;
        line(cx - dx, cy - dy, cx + dx, cy + dy, 0.75, HOOP.r[6]);
      }
    });
    if (t < 4) {
      const r = t * 2;
      line(14 - r * 0.5, 39 - r * 0.6, 10 - r * 0.6, 36 - r * 0.8, 0.7, hex("ffcb3d"));
      spark(13 - r * 0.8, 42 - r, t < 2 ? 2.4 : 1.4, hex("ffcb3d"));
      spark(49 + r, 39 - r * 0.6, 1.4, hex("ffcb3d"));
    }
    for (let k = 0; k < 3; k++) {
      const p = ((f + 48 - 2 + k * 3) % 24) / 24;
      if (p < 0.75) puff(14 - k * 2 - p * 3 + (k === 2 ? 45 : 0), 36 - p * 18 + k * 3, 1.2 + Math.sin(p * 4) * 1.6, SMOKE, EDGE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return mochi_pounding_set_hi;
},
function(){
const pasta_machine_hi = (() => {
  // 手回しパスタマシン　12fps・48コマ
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

  const STEEL = mat("23233a 4c4c6c 7c7ca0 a8aecc d3d9ec f4f6ff ffffff", "metal", 0.05);
  const DOUGH = mat("8a5412 cf8d1e f4bc38 ffdc62 fff09a fffad0", "soft", 0.07);
  const NOODLE = mat("8a5412 d8962a ffcb3d ffe878 fff8c0", null, 0.06);
  const GRIP = mat("08050c 1c1628 2e2a3e 48445e 7c78a0", "leather");
  const BRASS = mat("5a3208 8a5412 cf8d1e ffcb3d fff09a", "metal");
  const DK = hex("23233a"), HI = hex("ffffff");
  const roller = (y) => {
    area(18, y - 5, 46, y + 4, (lx, ly, x, py) => {
      if (lx < 18 || lx >= 46 || ly < y - 5 || ly >= y + 4) return 0;
      const v = (ly - y + 0.5) / 4.5;
      let s = 0.56 - v * 0.34;
      if (v > -0.62 && v < -0.3) s = 0.98;
      if (v > 0.66) s += 0.16;
      return col(STEEL, s + NA[py * S + x] * 0.05, x, py, lx, ly);
    });
  };
  const sheetL = bake(() => {
    part(() => poly([[20, 8], [30, 6], [44, 9], [43, 31], [21, 31]], (lx, ly, x, y) => {
      let v = 0.66 - (lx - 32) * 0.014 + Math.sin(lx * 0.5 + ly * 0.16) * 0.1;
      if (NB[y * S + x] > 0.46) v += 0.18;
      return col(DOUGH, v, x, y, lx, ly);
    }));
    path([[20.6, 8.4], [30, 6.6], [43.4, 9.4]], 0.35, DOUGH.r[20]);
  });
  const frameL = bake(() => {
    part(() => {
      rbox(12, 46, 8, 13, 0.8, STEEL, 0.6, 1.4);
      rbox(44, 46, 8, 13, 0.8, STEEL, 0.4, 1.4);
      box(13.4, 47, 1.2, 11, () => STEEL.r[19]);
      box(45.4, 47, 1, 11, () => STEEL.r[15]);
    });
    part(() => {
      rbox(8, 57.8, 16, 4.4, 0.8, STEEL, 0.62, 1.2);
      rbox(40, 57.8, 16, 4.4, 0.8, STEEL, 0.54, 1.2);
      for (const x of [10.4, 21.6, 42.4, 53.6]) { disc(x, 60, 0.9, 0.9, flat(STEEL, 0.25)); disc(x - 0.2, 59.8, 0.4, 0.4, () => HI); }
    });
  });
  const rollL = bake(() => {
    part(() => roller(30));
    part(() => roller(41));
    box(19, 34.4, 27, 2.6, flat(DOUGH, (lx, ly) => 0.86 - (ly - 34.4) * 0.14));
  });
  const sideL = bake(() => {
    for (const x of [10, 45]) {
      part(() => {
        poly([[x + 2, 22], [x + 7, 22], [x + 9, 26], [x + 9, 48], [x, 48], [x, 26]], (lx, ly, px2, py2) => {
          const u = lx - x;
          let v = u < 1 ? 0.92 : u < 2.6 ? 0.74 : u > 7.6 ? 0.34 : 0.56;
          if (u > 3.4 && u < 4.2) v += 0.2;
          return col(STEEL, v - (ly - 35) * 0.006, px2, py2, lx, ly);
        });
      });
      for (const y of [30, 41]) {
        part(() => ell(x + 4.5, y, 2.2, 2.2, STEEL, 0.08));
        line(x + 3.4, y + 1, x + 5.6, y - 1, 0.35, DK);
      }
      disc(x + 4.5, 24.6, 0.8, 0.8, () => DK);
      disc(x + 4.5, 46, 0.8, 0.8, () => DK);
    }
  });

  function scene(f, ph) {
    const g = (f % 24) / 24;
    stamp(sheetL, 0, 0);
    for (let k = 0; k < 4; k++) {
      const y = 9 + ((f + k * 12) % 48) * 0.42;
      line(26 + (k % 2) * 7, y, 31 + (k % 2) * 7, y + 1, 0.5, DOUGH.r[7]);
      line(26 + (k % 2) * 7, y + 0.9, 31 + (k % 2) * 7, y + 1.9, 0.24, DOUGH.r[21]);
    }
    stamp(frameL, 0, 0);
    stamp(rollL, 0, 0);
    const o = (f / 2) % 6;
    for (const y of [30, 41]) {
      for (let x = 19; x < 46; x += 6) {
        const gx = x + o;
        if (gx > 45) continue;
        line(gx, y - 3.6, gx, y + 2.6, 0.22, STEEL.r[7]);
        line(gx + 0.55, y - 3.6, gx + 0.55, y + 2.6, 0.2, STEEL.r[19]);
      }
    }
    stamp(sideL, 0, 0);
    for (let i = 0; i < 7; i++) {
      const x = 19 + i * 4;
      const len = 12 + 5 * Math.sin(g * TAU + i * 0.9) - (i % 2) * 2;
      const pts = [];
      for (let j = 0; j <= 10; j++) {
        const y = 45 + len * j / 10;
        pts.push([x + Math.sin(j * 0.78 - ph * 2 + i) * 1.1 * Math.min(1, j / 3), y]);
      }
      part(() => tube(pts, 1.45, 1.15, NOODLE, i % 2 ? -0.04 : 0.06));
    }
    part(() => rbox(17, 44.4, 29.4, 1.6, 0.6, STEEL, 0.34, 0.5));
    const a = ph * 2;
    const cx = 53, cy = 33;
    const kx = cx + Math.cos(a) * 8, ky = cy + Math.sin(a) * 8;
    part(() => ell(cx, cy, 3.7, 3.7, STEEL, 0.04));
    part(() => cap(cx, cy, kx, ky, 1.8, 1.6, STEEL, 0.1));
    part(() => {
      ell(kx, ky, 3.9, 3.9, GRIP, 0.02);
      disc(kx, ky, 1.2, 1.2, flat(STEEL, 0.6));
    });
    disc(kx - 1.6, ky - 1.8, 0.8, 0.8, () => GRIP.r[21]);
    part(() => { ell(cx, cy, 1.7, 1.7, BRASS, 0.1); });
    if (f % 24 < 8) spark(12, 24, 1.4 + (f % 8 > 2 && f % 8 < 6 ? 0.8 : 0), STEEL.r[17]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return pasta_machine_hi;
},
function(){
const bee_smoker_hi = (() => {
  // 養蜂の燻煙器　12fps・48コマ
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

  const STEEL = mat("2c2c48 565678 8a8cac b8c0d8 dee4f2 ffffff", "metal", 0.05);
  const LEATHER = mat("2a120c 5a2a1a 8a4a28 b8743c e0a864 f8d098", "leather", 0.08);
  const WOOD = mat("4a2410 8a5428 c08848 e8bc78 ffe4b4", "grainV");
  const DARK = mat("0e0a14 2e2a3e 48445e 6c6886 a8a4c4", "metal");
  const BRASS = mat("5a3208 8a5412 cf8d1e ffcb3d fff09a", "metal");
  const SMOKE = mat("8a86a8 b8bcd6 e4e8f6 ffffff", "soft");
  const K = hex("140e1e"), STITCH = hex("f8d098"), WIRE = hex("4c4c6c"), WIREH = hex("eef0fa"), EDGE = hex("a3aac6");
  const canL = bake(() => {
    part(() => {
      cyl(17, 29, 24, 30, STEEL, 0.04);
      ell(29, 58, 12, 3.6, STEEL, -0.08);
      box(22, 30, 1.6, 28, flat(STEEL, 0.96));
    });
    part(() => {
      for (const y of [32.6, 51.6]) {
        rbox(16.4, y, 25.2, 2.8, 0.8, STEEL, (lx) => 0.42 - (lx - 26) * 0.012, 0.8);
        for (let x = 20; x < 39; x += 4) { disc(x, y + 1.4, 0.75, 0.75, flat(STEEL, 0.9)); dot(0, 0, 0); }
      }
    });
    // 熱よけの針金
    const wire = (x0, y0, x1, y1) => {
      line(x0 + 0.6, y0 + 0.7, x1 + 0.6, y1 + 0.7, 0.42, STEEL.r[3]);
      line(x0, y0, x1, y1, 0.55, WIRE);
      line(x0 - 0.2, y0 - 0.2, x1 - 0.2, y1 - 0.2, 0.22, WIREH);
    };
    for (const x of [20, 27, 34]) wire(x, 36.8, x, 50);
    wire(18, 40, 39, 40);
    wire(18, 47, 39, 47);
    part(() => {
      rbox(15, 57.6, 28, 4.8, 1.2, DARK, 0.5, 1.2);
      box(16, 58, 26, 0.6, () => DARK.r[17]);
    });
    part(() => {
      poly([[16, 30], [17, 24], [13, 17], [15, 15], [27, 19], [38, 23], [42, 30]], (lx, ly, x, y) => {
        let v = 0.9 - (lx - 16) * 0.022 - (ly - 20) * 0.008;
        if (lx > 24 && lx < 26) v += 0.16;
        return col(STEEL, v, x, y, lx, ly);
      });
    });
    path([[17.6, 23.6], [23, 24.6], [40.4, 27]], 0.28, STEEL.r[4]);
    part(() => rbox(15.6, 27.6, 27.8, 3.4, 1, STEEL, (lx) => 0.8 - (lx - 16) * 0.014, 1));
    part(() => tube([[14.4, 16.4], [10.8, 12.8]], 2.7, 2, STEEL, 0.02));
    disc(11, 13, 1.3, 1.3, () => K);
    part(() => ell(30, 24.8, 1.8, 1.8, BRASS, 0.08));
  });

  function scene(f, ph) {
    const sq = Math.max(0, Math.sin(ph * 3));
    const bx = 58 - sq * 6;
    part(() => {
      const w = Math.max(8, bx - 41);
      poly([[41, 34], [bx, 28], [bx, 55], [41, 57]], (lx, ly, x, y) => {
        const k = (lx - 41) / (w / 5);
        const t = k - Math.floor(k);
        let v = (Math.floor(k) % 2 ? 0.34 : 0.6) + (t < 0.3 ? 0.2 : t > 0.8 ? -0.18 : 0) - (ly - 40) * 0.008;
        return col(LEATHER, v, x, y, lx, ly);
      });
    });
    for (let y = 30; y < 54; y += 2.2) dot(bx - 1.2, y, STITCH);
    part(() => rbox(bx, 26, 4.2, 32, 1.4, WOOD, 0.6, 1.2));
    part(() => { disc(bx + 2.1, 30, 1, 1, flat(BRASS, 0.7)); disc(bx + 2.1, 53.6, 1, 1, flat(BRASS, 0.6)); });
    part(() => rbox(39, 32.8, 4.2, 26.4, 1, WOOD, 0.34, 1));
    stamp(canL, 0, 0);
    for (let k = 0; k < 3; k++) {
      const p = ((f + 48 - 4 - k * 16) % 48) / 48;
      const x = 11 + Math.sin(p * Math.PI * 0.9) * 8 + p * p * 24;
      const y = 10 - Math.sin(p * Math.PI) * 2.5 + p * 2;
      const r = 1.5 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.75) * 3.4;
      puff(x - r * 0.55, y + r * 0.2, r * 0.62, SMOKE, EDGE);
      puff(x, y, r, SMOKE, EDGE);
      puff(x + r * 0.45, y + r * 0.25, r * 0.5, SMOKE, EDGE);
    }
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return bee_smoker_hi;
},
function(){
const saiun_cloud_hi = (() => {
  // 彩雲　12fps・48コマ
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

  const HUES = ["ffb8d4", "ffe896", "d0f6a0", "9cecd4", "b8e4ff", "dcb8fa"].map(hex);
  const WHITEM = mat("9ca0c8 c4c8e2 dee2f4 f4f6ff ffffff", "soft", 0.09);
  const HL = hex("fff09a"), SH = hex("c4c8e2"), LINE = hex("6f6f92");
  // 雲の形を一度だけ計算（縁からの深さと色の元）
  const makeCloud = (blobs, baseY) => {
    const list = [], edge = new Float32Array(S * S);
    const inside = new Uint8Array(S * S), dist = new Float32Array(S * S).fill(99);
    for (let y = 0; y < S; y++) {
      const ly = (y + 0.5) / Z;
      if (ly > baseY) continue;
      for (let x = 0; x < S; x++) {
        const lx = (x + 0.5) / Z;
        for (const [cx, cy, r] of blobs) {
          if ((lx - cx) ** 2 + (ly - cy) ** 2 <= r * r) { inside[y * S + x] = 1; break; }
        }
      }
    }
    // 縁からの距離（2回なぞる近似）
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        dist[i] = inside[i] ? Math.min(dist[i - 1] + 1, dist[i - S] + 1, dist[i - S - 1] + 1.41, dist[i - S + 1] + 1.41) : 0;
      }
    }
    for (let y = S - 2; y > 0; y--) {
      for (let x = S - 2; x > 0; x--) {
        const i = y * S + x;
        dist[i] = Math.min(dist[i], dist[i + 1] + 1, dist[i + S] + 1, dist[i + S + 1] + 1.41, dist[i + S - 1] + 1.41);
        if (!inside[i]) continue;
        const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z;
        let v = 0.9;
        for (const [cx, cy, r] of blobs) {
          const d = Math.hypot(lx - cx, ly - cy) / r;
          if (d < 1) v = Math.max(v, 0.9 + (1 - d) * 0.1);
          if (d < 1 && (lx - cx) * 0.3 + (ly - cy) > r * 0.45) v -= 0.05;
        }
        if (ly > baseY - 7) v -= (ly - baseY + 7) * 0.05;
        list.push(i);
        edge[i] = dist[i];
      }
    }
    return { list, edge, dist };
  };
  const big = makeCloud([[20, 30, 12], [34, 23, 15], [49, 31, 11], [12, 37, 6.5], [56, 38, 5.5], [35, 36, 14]], 43);
  const small1 = makeCloud([[18, 55, 6], [26, 52, 7], [33, 56, 5], [11, 57, 4]], 58);
  const small2 = makeCloud([[48, 55, 5], [55, 53, 5.5], [60, 56, 3]], 57);
  const swirls = bake(() => {
    for (const [cx, cy, r] of [[27, 30, 8], [44, 32, 7], [16, 39, 4], [34, 20, 6]]) {
      const arc = [];
      for (let k = 0; k <= 16; k++) {
        const a = Math.PI * (1.02 + k * 0.048);
        arc.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
      }
      path(arc.map(([x, y]) => [x, y + 0.9]), 0.45, SH);
      path(arc, 0.3, WHITE);
      path(bez(arc[16], [cx + r + 1.4, cy + 2.4], [cx + r - 3, cy + 3], [cx + r - 2.6, cy + 0.6], 10), 0.3, SH);
    }
  });
  function drawCloud(c, dx, dy, f) {
    const ox = Math.round(dx * Z), oy = Math.round(dy * Z);
    const d = T.d;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < c.list.length; k++) {
      const i = c.list[k], x = i % S, y = (i / S) | 0, e = c.edge[i];
      const X = x + ox, Y = y + oy;
      if (X < 2 || Y < 2 || X > S - 3 || Y > S - 3) continue;
      let color;
      const flow = (x + y * 0.8) / 17 - f / 8 + NA[i] * 1.2;
      const b4 = B4[(y & 3) * 4 + (x & 3)];
      if (e < 15) {
        const q = flow + e / 4.6;
        const n = Math.floor(q + b4 * 0.55);
        color = HUES[((n % 6) + 6) % 6];
        if (e > 9.5 && b4 + 0.5 < (e - 9.5) / 6) color = WHITEM.r[20];
      } else {
        const ly = y / Z, lx = x / Z;
        let v = 0.94 + NA[i] * 0.14 - Math.max(0, ly - 36) * 0.05;
        if (c !== big) v = 0.94 - Math.max(0, ly - 52) * 0.07;
        color = col(WHITEM, v, x, y, lx, ly);
      }
      d[Y * S + X] = color;
      if (X < x0) x0 = X;
      if (X > x1) x1 = X;
      if (Y < y0) y0 = Y;
      if (Y > y1) y1 = Y;
    }
    grow(T, x0, y0, x1, y1);
  }

  function scene(f, ph) {
    const d = Math.sin(ph), b = Math.sin(ph * 2) * 0.7;
    part(() => drawCloud(big, d, b, f));
    stamp(swirls, d, b, 0, 0, 0, false);
    part(() => drawCloud(small1, -d, -b, f + 12));
    part(() => drawCloud(small2, -d * 0.5, 0, f + 24));
    [[8, 14, 0], [57, 13, 8], [44, 49, 16], [60, 24, 4], [6, 48, 12]].forEach(([x, y, o]) => {
      const t = (f + o) % 24;
      if (t < 12) spark(x, y, t < 3 || t > 8 ? 1.2 : 2.3, hex("ffcb3d"), t < 3 || t > 8 ? HL : WHITE);
    });
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return saiun_cloud_hi;
},
function(){
const frost_columns_hi = (() => {
  // 霜柱　12fps・48コマ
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

  const SOIL = mat("0c0608 1e1010 34201a 503428 705038 98744c", "stone", 0.12);
  const CLOD = mat("160a08 2e1a14 4c3024 72503a 9c7452 c8a474", "stone", 0.12);
  const ICE = mat("2f52a8 4a8ed8 7cc4f0 b4e2fc e2f6ff ffffff", null, 0.08);
  const GLINT = mat("6fbcf0 b4e2fc e8f8ff ffffff ffffff", null, 0.08);
  const RIM = hex("1f3a80"), CYAN = hex("c2ecff"), BLUE = hex("6fbcf0"), PEB = hex("c8a474"), DK = hex("0c0608");
  const COLS = [
    [12, 39, 0, -1], [18, 27, 1, -2], [24, 19, 2, 0], [30, 24, 3, -1], [36, 14, 4, 1], [42, 22, 5, 2], [48, 18, 6, 1], [54, 34, 7, 2],
    [15, 45, 8, 0], [27, 38, 9, 1], [39, 35, 10, -1], [50, 42, 11, 1]
  ];
  const soilL = bake(() => {
    part(() => {
      ell(34, 55, 29, 8, SOIL);
      for (let i = 0; i < 90; i++) {
        const x = 8 + hash(i, 3) * 52, y = 50 + hash(3, i) * 11;
        if (((x - 34) / 27) ** 2 + ((y - 55) / 7) ** 2 > 1) continue;
        disc(x, y, 0.5 + hash(i, i) * 0.9, 0.45 + hash(i, i) * 0.5, flat(CLOD, 0.25 + hash(i, 9) * 0.5));
      }
    });
  });
  const capL = COLS.map(([x, , k]) => bake(() => {
    part(() => {
      ell(x, 30, 3.7, 2.5, CLOD);
      ell(x + 2, 29, 1.9, 1.6, CLOD, 0.14);
      ell(x - 2.2, 30.6, 1.4, 1.1, CLOD, -0.05);
    });
    for (let i = 0; i < 5; i++) dot(0, 0, 0);
    disc(x - 1.2 + (k % 3) * 0.6, 28.8, 0.55, 0.45, () => PEB);
    disc(x + 0.8, 30.8, 0.4, 0.4, () => DK);
  }));
  const frontL = bake(() => {
    for (const [x, y, r] of [[9, 58, 3.5], [21, 60, 4], [33, 61, 3], [45, 60, 4.5], [58, 57, 3.5]]) {
      part(() => { ell(x, y, r, r * 0.7, CLOD); ell(x + r * 0.45, y - r * 0.3, r * 0.45, r * 0.38, CLOD, 0.12); });
      disc(x - r * 0.3, y - r * 0.2, 0.5, 0.4, () => PEB);
    }
  });

  function scene(f, ph) {
    stamp(soilL, 0, 0);
    COLS.forEach(([x, top, k, lean], i) => {
      const grown = 1.5 * Math.sin(ph - k * 0.5) + 1.5;
      const t = top - grown;
      const shine = Math.floor(f / 4) === k;
      const bottom = i < 8 ? 52 : 57;
      part(() => {
        poly([[x - 2.6, bottom], [x - 2.6 + lean, t], [x + 2.6 + lean, t], [x + 2.6, bottom]], (lx, ly, px2, py2) => {
          const s = (bottom - ly) / (bottom - t);
          const u = lx - x - lean * s;
          // 細い氷の繊維が束になった質感
          const fibre = (u + 2.6) % 1.75;
          let v = 0.66 - u * 0.11 + (fibre < 0.5 ? 0.24 : fibre > 1.35 ? -0.22 : 0);
          v += Math.sin(ly * 0.9 + k * 2 + u) * 0.07 + NF[py2 * S + px2] * 0.2 + s * 0.08 - 0.04;
          if (ly > bottom - 3) v -= (ly - bottom + 3) * 0.1;
          return col(shine ? GLINT : ICE, v, px2, py2, lx, ly);
        });
      }, true);
      line(x - 2.4 + lean * 0.95, t + 1, x - 2.4, bottom - 1.6, 0.2, shine ? WHITE : CYAN);
      line(x + 2.2 + lean * 0.95, t + 1, x + 2.2, bottom - 1.6, 0.2, RIM);
      stamp(capL[i], lean, t - 31);
      if (shine) spark(x + lean - 1, t + 6, 2.3, CYAN);
    });
    stamp(frontL, 0, 0);
    for (let i = 0; i < 9; i++) {
      if ((f + i * 5) % 24 < 4) dot(12 + i * 5.4, 34 + (i * 7) % 15, WHITE, 2);
    }
    spark(7, 22, Math.floor(f / 6) % 3 === 0 ? 2.2 : 1.1, BLUE);
    spark(60, 14, Math.floor(f / 6) % 3 === 1 ? 2.2 : 1.1, BLUE);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return frost_columns_hi;
},
function(){
const endoscope_hi = (() => {
  // 内視鏡　12fps・48コマ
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

  const HOSE = mat("07040a 141020 24202f 3c3850 66628a b0aed4", "soft");
  const BODY = mat("0e0a16 24202f 3a3650 56527a 8884ac c8c6e4", "leather", 0.05);
  const STEEL = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const BLUE = mat("121a44 2f52a8 3f86d8 6fbcf0 d8f4ff", "soft");
  const RED = mat("4a0614 a3162a ec3d3c ff8a70 ffd8d0", "soft");
  const LENS = mat("0a1840 2f52a8 3f86d8 6fbcf0 c2ecff ffffff", null, 0.05);
  const BEAM = [hex("fff6c8"), hex("ffe27a"), hex("ffcb3d")];
  const K = hex("07040a"), MARK = hex("d3d9ec"), RIB = hex("07040a"), RIBH = hex("66628a");
  const gripL = bake(() => {
    part(() => {
      poly([[41, 28], [49, 24], [56, 29], [55, 48], [50, 56], [42, 55], [40, 45]], (lx, ly, x, y) => {
        const u = clamp((lx - 48) / 8.6, -1, 1);
        return col(BODY, lit(u, (ly - 40) / 40, Math.sqrt(1 - u * u * 0.9)), x, y, lx, ly);
      });
    });
    part(() => tube(bez([48, 25.4], [48.6, 17], [51, 12], [56, 10], 10), 3.1, 2.4, HOSE, 0.04));
    for (let i = 0; i < 4; i++) line(46 + i * 0.3, 22 - i * 2.4, 51.4 + i * 0.3, 21.4 - i * 2.4, 0.24, RIB);
    box(43, 31, 1.4, 20, flat(BODY, 0.72));
    path([[41.6, 45.4], [50, 44.6], [54.8, 45.4]], 0.28, K);
    part(() => rbox(43.8, 45.8, 9.6, 4.4, 1.6, BLUE, 0.58, 1.2));
    for (let x = 45.6; x < 52; x += 1.8) line(x, 47, x, 49, 0.22, BLUE.r[4]);
    for (let y = 33; y < 43; y += 1.8) line(44.6, y, 46.4, y, 0.22, BODY.r[2]);
  });
  const knobL = bake(() => {
    for (const [x, y, r] of [[54, 36, 8.2], [56, 49, 5.2]]) {
      part(() => {
        ell(x, y, r, r, STEEL, 0.02);
        const n = r > 6 ? 16 : 11;
        for (let k = 0; k < n; k++) {
          const q = k * TAU / n;
          line(x + Math.cos(q) * (r - 1.6), y + Math.sin(q) * (r - 1.6), x + Math.cos(q) * r * 0.97, y + Math.sin(q) * r * 0.97, 0.35, STEEL.r[4]);
        }
      });
      part(() => ell(x, y, r * 0.48, r * 0.48, BODY, 0.06));
    }
    part(() => { ell(47, 29, 2.6, 2.6, RED, 0.04); });
    disc(46.2, 28.2, 0.7, 0.7, () => WHITE);
  });

  function scene(f, ph) {
    const bend = Math.sin(ph);
    const tip = [18 + bend * 3, 17 - Math.abs(bend) * 2 + bend * 2];
    const dirA = -2.3 + bend * 0.55;
    const dx = Math.cos(dirA), dy = Math.sin(dirA);
    const c1 = bez([44, 50], [38, 63], [10, 64], [11, 45], 16);
    const c2 = bez([11, 45], [12, 28], [tip[0] - dx * 14, tip[1] - dy * 14], [tip[0], tip[1]], 16);
    const pts = c1.concat(c2.slice(1));
    part(() => tube(pts, 3.1, 3.1, HOSE));
    path(pts.map(([x, y]) => [x - 0.9, y - 1.1]).slice(3, 29), 0.25, HOSE.r[18]);
    // 先端側の蛇腹と目盛り
    for (let i = 3; i < 15; i++) {
      const [ax, ay] = c2[i], [bx2, by2] = c2[i + 1];
      const l = Math.hypot(bx2 - ax, by2 - ay) || 1, nx = -(by2 - ay) / l, ny = (bx2 - ax) / l;
      const mx = (ax + bx2) / 2, my = (ay + by2) / 2;
      line(ax - nx * 2.8, ay - ny * 2.8, ax + nx * 2.8, ay + ny * 2.8, 0.24, i > 9 ? RIBH : RIB);
      if (i % 4 === 1) line(mx - nx * 2.2, my - ny * 2.2, mx + nx * 2.2, my + ny * 2.2, 0.4, MARK);
    }
    stamp(gripL, 0, 0);
    stamp(knobL, 0, 0);
    for (const [x, y, r, a] of [[54, 36, 8.2, bend * 2.2], [56, 49, 5.2, -bend * 3]]) {
      line(x, y, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, 0.65, RED.r[12]);
      disc(x, y, 0.9, 0.9, flat(STEEL, 0.8));
    }
    const tx = tip[0] + dx * 5, ty = tip[1] + dy * 5;
    for (let k = -3; k <= 3; k++) {
      const q = dirA + k * 0.25;
      const reach = 11.5 - Math.abs(k) * 0.8;
      for (let d = 5.4; d < reach; d += 0.45) {
        if (((d * 2 + f) % 8 + 8) % 8 < 4.2) dot(tip[0] + Math.cos(q) * d, tip[1] + Math.sin(q) * d, BEAM[d < 7.4 ? 0 : d < 9.4 ? 1 : 2], d < 8 ? 2 : 1);
      }
    }
    part(() => {
      tube([[tip[0] - dx * 4, tip[1] - dy * 4], [tip[0] + dx * 2, tip[1] + dy * 2]], 4.3, 4.3, STEEL, 0.02);
    });
    line(tip[0] - dx * 2.2 - dy * 4, tip[1] - dy * 2.2 + dx * 4, tip[0] - dx * 2.2 + dy * 4, tip[1] - dy * 2.2 - dx * 4, 0.3, STEEL.r[5]);
    const lx0 = tx - dx * 2.2, ly0 = ty - dy * 2.2;
    part(() => { disc(lx0, ly0, 3.1, 3.1, flat(STEEL, 0.25)); ell(lx0, ly0, 2.5, 2.5, LENS, 0.04); });
    disc(lx0 - 0.9, ly0 - 0.9, 0.75, 0.75, () => WHITE);
    for (const s of [-1, 1]) disc(tx - dx * 2.6 - dy * s * 3, ty - dy * 2.6 + dx * s * 3, 0.65, 0.65, () => BEAM[0]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return endoscope_hi;
},
function(){
const ventilator_machine_hi = (() => {
  // 人工呼吸器　12fps・48コマ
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

  const CASE = mat("6f6f92 a3aac6 d3d9ec eef1fa ffffff", "soft", 0.04);
  const STEEL = mat("33334e 6f6f92 a3aac6 d3d9ec ffffff", "metal");
  const DARK = mat("07040a 1c1628 2e2a3e 48445e 7c78a0", "soft");
  const BLUE = mat("121a44 2f52a8 3f86d8 6fbcf0 b8e4ff f0fbff", "soft");
  const CLEAR = mat("6fbcf0 a8dcfa d8f4ff ffffff", null, 0.1);
  const LAMP = mat("14402f 1f7a4a 3cb45a 8fdc6a e8ffd0", null, 0.08);
  const AMB = mat("5a3208 cf8d1e ffcb3d fff09a ffffff", null, 0.08);
  const SCREEN = mat("040818 0c1438 1f2a63 2c3f86", null, 0.1);
  const GRID = hex("1c2a5c"), TRACE = hex("8fdc6a"), GLOW = hex("1f7a4a"), WH = hex("ffffff"), CYAN = hex("6fbcf0"), Y2 = hex("ffcb3d");
  const bodyL = bake(() => {
    part(() => { rbox(38, 39, 8.4, 18, 1, STEEL, (lx) => 0.66 - (lx - 40) * 0.05, 1); box(39.4, 40, 1.4, 16, () => WH); });
    part(() => {
      poly([[26, 55], [58, 55], [61, 59], [23, 59]], flat(CASE, (lx, ly) => 0.74 - (ly - 55) * 0.03));
      rbox(23, 58.4, 39, 2.4, 0.8, STEEL, 0.46, 0.8);
    });
    for (const x of [26, 42, 58]) {
      part(() => { ell(x, 62.2, 2.7, 2.7, DARK, 0.04); disc(x, 62.2, 1, 1, flat(STEEL, 0.7)); });
    }
    part(() => {
      rbox(27, 6, 34.4, 31.4, 3, CASE, (lx, ly) => 0.72 - (ly - 20) * 0.006, 2);
      box(57, 9, 0.5, 26, () => CASE.r[5]);
    });
    for (let y = 30.4; y < 35.6; y += 1.5) line(57.8, y, 60, y, 0.25, CASE.r[4]);
    part(() => rbox(29.6, 10.4, 28.6, 17.6, 1.2, DARK, 0.2, 0.8));
    rbox(31, 11.8, 25.8, 15, 0.4, SCREEN, (lx, ly) => 0.55 - (ly - 12) * 0.026, 0.5);
    for (let x = 34; x < 56; x += 4) box(x, 12, 0.42, 14.6, () => GRID);
    for (let y = 15; y < 26; y += 3.5) box(31.2, y, 25.4, 0.42, () => GRID);
    for (let x = 29; x < 56; x += 3) disc(x + 2, 8.3, 0.45, 0.45, () => CASE.r[6]);
    part(() => { disc(52, 32.6, 3.9, 3.9, flat(STEEL, 0.35)); ell(52, 32.6, 3.3, 3.3, STEEL, 0.1); });
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (0.8 + k * 0.233);
      dot(52 + Math.cos(a) * 4.6, 32.6 + Math.sin(a) * 4.6, DARK.r[10]);
    }
  });

  function scene(f, ph) {
    const br = (1 - Math.cos(ph * 2)) / 2;
    stamp(bodyL, 0, 0);
    // 緑の波形
    const wave = (i) => {
      const t = (((i + f) % 24) + 24) % 24 / 24;
      return t < 0.1 ? 20 - t * 60 : t < 0.35 ? 14 + (t - 0.1) * 6 : t < 0.5 ? 16 + (t - 0.35) * 33 : 21;
    };
    const pts = [];
    for (let i = 0; i <= 24; i += 0.5) pts.push([31.6 + i, wave(i)]);
    path(pts, 0.7, GLOW);
    path(pts, 0.34, TRACE);
    disc(55.6, wave(24), 0.8, 0.8, () => WH);
    for (let i = 0; i < 6; i++) box(32 + i, 24.2, 0.7, 1.4, () => CYAN);
    for (let i = 0; i < 3; i++) box(41 + i * 1.6, 24.2, 1.2, 1.4, () => Y2);
    box(48, 24.2, 6 * br + 1, 1.4, () => TRACE);
    const on = f % 16 < 8;
    part(() => { ell(33, 32.5, 2.6, 2.6, LAMP, on ? 0.18 : -0.3); ell(41, 32.5, 2.6, 2.6, AMB, 0.02); });
    if (on) { disc(32.2, 31.6, 0.7, 0.6, () => WH); }
    line(52, 32.6, 52 + Math.cos(ph) * 2.7, 32.6 - Math.abs(Math.sin(ph)) * 2.7, 0.55, DARK.r[2]);
    // 蛇腹
    const top = 48 - br * 7;
    part(() => {
      const h = 54 - top;
      area(46.8, top, 61.2, 54, (lx, ly, x, y) => {
        if (ly < top || ly > 54) return 0;
        const k = ((ly - top) / h * 5) % 1;
        const w = 4.8 + Math.sin(k * Math.PI) * 1.5;
        if (Math.abs(lx - 54) > w) return 0;
        const u = (lx - 54) / w;
        return col(BLUE, lit(u * 0.9, (k - 0.5) * 1.4, Math.sqrt(Math.max(0, 1 - u * u * 0.8))) + 0.04, x, y, lx, ly);
      });
      rbox(46.6, top - 3.2, 14.8, 3.4, 1, CASE, 0.72, 1);
      rbox(46.6, 53, 14.8, 3.4, 1, STEEL, 0.5, 1);
    });
    box(50, top + 0.4, 1, 52.4 - top, () => BLUE.r[20]);
    // 青い蛇腹管
    const hose = bez([28, 33], [10, 30], [2, 52], [16, 55], 24).concat(bez([16, 55], [30, 58], [30, 46], [38, 46], 12).slice(1));
    part(() => tube(hose, 3.4, 3.4, BLUE, -0.04));
    for (let i = 1; i < hose.length - 1; i++) {
      const [ax, ay] = hose[i - 1], [bx2, by2] = hose[i + 1];
      const l = Math.hypot(bx2 - ax, by2 - ay) || 1, nx = -(by2 - ay) / l * 2.9, ny = (bx2 - ax) / l * 2.9;
      const [x, y] = hose[i];
      line(x - nx, y - ny, x + nx, y + ny, 0.28, BLUE.r[3]);
    }
    // 透明な管とマスク
    const clear = bez([28, 16], [20, 8], [8, 14], [12, 28], 20);
    part(() => tube(clear, 2.3, 2.3, CLEAR, 0.04));
    path(clear.map(([x, y]) => [x + 0.6, y + 0.9]).slice(1, 20), 0.25, BLUE.r[9]);
    const mi = ((f % 24) / 24) * 19 | 0;
    disc(clear[mi][0], clear[mi][1], 1.1, 1.1, () => BLUE.r[10]);
    disc(clear[(mi + 8) % 20][0], clear[(mi + 8) % 20][1], 0.7, 0.7, () => BLUE.r[11]);
    part(() => {
      poly([[9, 27], [15, 27], [19.4, 35], [17, 39], [7, 39], [4.6, 35]], (lx, ly, x, y) => col(CLEAR, 0.86 - (lx - 6) * 0.05 - (ly - 28) * 0.012, x, y, lx, ly));
      rbox(7.6, 36.6, 9, 3.4, 1.2, LAMP, 0.54, 1);
    });
    path([[9.4, 28.6], [6.6, 34.6]], 0.45, WH);
    path(bez([10, 34], [11, 30.6], [14, 31], [15.4, 34.6], 8), 0.25, BLUE.r[11]);
  }

  return function(frame = 0) {
    render(((frame % N) + N) % N);
    return canvas;
  };
})();
return ventilator_machine_hi;
}
]);
