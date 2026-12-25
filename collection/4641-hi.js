window.pixelBatch("4641-hi",[
function(){
const vietnamese_coffee_hi = (() => {
  // ベトナム練乳コーヒー　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const glass = M("5c6484 8893b6 bcc8e4 dfeafa ffffff", "soft", 0.5);
  const steel = M("252a44 3b3f5c 5c6484 8893b6 bcc8e4 eef4ff ffffff", "metal", 0.45);
  const coffee = M("140806 2a1008 44190c 66280e 8a3c12", "soft");
  const amber = M("5a220c 8a3c12 b86018 d8862a eeac48", "soft");
  const latte = M("a86c30 d0985c e8bc84 f8dcae fff0d4", "soft");
  const milk = M("c4ac84 e8d8b0 f8ecd0 fff8e8 ffffff", "soft", 0.3);

  function glassBody() {
    part(() => {
      poly([[17, 27], [51, 27], [48, 62], [20, 62]], glass, 2.4, 0.06);
    }, "#3b3f5c");
  }
  function front() {
    // ガラスの反射と底
    line(20.4, 30, 22.4, 56, "#ffffff", 3);
    line(23.4, 40, 24, 50, "#ffffff", 1);
    line(46.4, 30, 45, 54, "#ffffff", 2);
    part(() => { box(21, 58, 27, 3, glass, 1.4, 1, 0.1); }, "#8893b6");
    // 抽出器
    part(() => { ell(34, 27, 19.2, 3.5, steel); ell(34, 25.8, 15, 2, steel, 0.12); });
    part(() => {
      area(23, 12, 45.4, 25, (lx, ly, x, y) => {
        const u = (lx - 34.2) / 11.2;
        if (Math.abs(u) > 1) return 0;
        const band = u < -0.72 ? 0.5 : u < -0.45 ? 0.95 : u < -0.36 ? 1.05 : u < 0.1 ? 0.66 : u < 0.5 ? 0.5 : u < 0.76 ? 0.3 : 0.56;
        return tone(steel, band + (vn(x * 0.05, y * 0.8) - 0.5) * 0.12, x, y);
      });
      line(23, 15, 45, 15, "#eef4ff", 1); line(23, 15.6, 45, 15.6, "#5c6484", 1);
      line(23, 22.6, 45, 22.6, "#3b3f5c", 2);
      for (let x = 30; x < 41; x += 3) { dot(x, 19.4, "#252a44", 3); dot(x - 0.3, 19, "#8893b6", 1); }
    });
    part(() => { ell(34.5, 11.6, 14.2, 3.3, steel); ell(34.5, 10.8, 10, 1.7, steel, 0.14); });
    part(() => { box(31, 6, 7.4, 4.2, steel, 1.2, 1.4); box(30.4, 4.8, 8.6, 2.4, steel, 1.2, 1, 0.12); });
    dot(32, 6, "#ffffff", 2);
  }

  function scene(t, ph) {
    const wob = x => Math.sin(x * 0.4 + ph) * 1.6 + Math.sin(x * 0.9 - ph * 2) * 0.8;
    put(keep("glass", glassBody, 0));
    part(() => {
      area(20, 36, 48, 59, (lx, ly, x, y) => {
        const hw = 14 - (ly - 36) * 2 / 23;
        const u = (lx - 34) / hw;
        if (Math.abs(u) > 1) return 0;
        const edge = -u * u * 0.22 - u * 0.06;
        const top = 49 + wob(lx);
        const swirl = (vn(lx * 0.45, ly * 0.45 - t / 6) - 0.5) * 0.3;
        if (ly > top + 3) return tone(milk, 0.84 + edge + (vn(x * 0.06, y * 0.2) - 0.5) * 0.1, x, y);
        if (ly > top) return tone(latte, 0.74 + edge + swirl, x, y);
        if (ly > top - 3) return tone(amber, 0.74 + edge + swirl, x, y);
        if (ly > top - 6 + Math.sin(lx * 0.7 + ph * 2) * 2) return tone(amber, 0.36 + edge + swirl, x, y);
        return tone(coffee, 0.56 + edge * 1.4 + swirl * 0.6, x, y);
      });
      line(21, 36, 47, 36, "#d8862a", 2);
      line(21.6, 37, 46, 37, "#66280e", 1);
    }, "#3f1f1c");
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = 26 + i * 5 + Math.sin(u * TAU) * 2, y = 38 + u * 10;
      strand([[x, y - 1.6], [x + 0.6, y], [x, y + 1.4]], "#b86018", 2);
    }
    put(keep("front", front, 0));
    // 黒い滴
    for (const [i, x] of [[0, 30], [1, 38], [2, 34]]) {
      const u = (t + i * 4) % 12;
      if (u < 3) {
        seg(x + 0.5, 29.6, x + 0.5, 30.6 + u, 0.5, 0.6 + u * 0.3, coffee);
      } else {
        const y = 31 + (u - 3);
        if (y < 36) {
          part(() => { ell(x + 0.5, y + 1.4, 1.2, 1.5, coffee, 0.1); seg(x + 0.5, y - 0.4, x + 0.5, y + 1, 0.3, 0.9, coffee); }, "#d8862a");
          dot(x, y + 0.8, "#ffd898", 1);
        } else {
          const k = u - 8;
          line(x - 1 - k, 36, x - 2.4 - k, 35 + k * 0.3, "#d8862a", 2);
          line(x + 2 + k, 36, x + 3.4 + k, 35 + k * 0.3, "#d8862a", 2);
        }
      }
    }
    if (t % 24 < 6) spark(27, 14, t % 24 < 3 ? 2 : 3, "#b4ecff");
  }

  return run(scene);
})();
return vietnamese_coffee_hi;
},
function(){
const tsurushi_bina_hi = (() => {
  // つるし雛　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const red = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const peachM = M("8a1c58 b83874 df5a90 ff82a8 ffacc4 ffd4e0", "cloth");
  const white = M("8c8098 bcb4c8 e4deec fbf8ff ffffff", "cloth");
  const leafM = M("12402f 1f6a3a 349a45 62c653 b0ee72", "cloth");
  const gold = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.4);
  const ballCols = [
    M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "cloth"), M("6e0f1e a3162a d02432 ec3d3c ff8a70", "cloth"),
    M("12402f 1f6a3a 349a45 62c653 b0ee72", "cloth"), M("95784c d8c8a0 f6ead0 fffaf0 ffffff", "cloth")
  ];

  function hoop() {
    part(() => { seg(34, 3.6, 34, 9, 0.9, 0.9, gold); ell(34, 5, 2.5, 2.5, gold); });
    for (const x of [13, 55]) { line(34, 7, x, 12, "#7a4a12", 2); line(34, 6.6, x, 11.6, "#ffd548", 1); }
    part(() => {
      area(9, 8, 59, 18, (lx, ly, x, y) => {
        const a = (lx - 34) / 24.6, b = (ly - 13) / 4.9, d = a * a + b * b;
        if (d > 1 || d < 0.5) return 0;
        const s = (Math.sqrt(d) - 0.855) / 0.15;
        const twist = Math.sin((lx + ly) * 1.7);
        if (twist > 0.82) return shade(gold, a * s * 0.4, b * s * 0.4, 0.9, x, y, 0.06);
        const nx = a * s * 0.75, ny = b * s * 0.75;
        return shade(red, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, twist > 0.6 ? -0.2 : 0.02);
      });
      clip(() => { strand(bez([11, 11], [34, 4], [57, 11]), "#ff8a70", 1); });
    });
    line(34, 8, 34, 17, "#7a4a12", 2);
  }
  function peach(x, y, w) {
    part(() => {
      seg(x, y - 6, x, y - 2, 0.6, 2.6 * w, peachM, 0.08);
      ell(x - 2.4 * w, y, 4.4 * w + 0.6, 5.1, peachM, 0.04);
      ell(x + 2.4 * w, y, 4.4 * w + 0.6, 5.1, peachM, -0.04);
      strand(bez([x, y - 4.6], [x + 1.8 * w, y - 1], [x, y + 4]), "#a82a6c", 1);
      strand(bez([x + 0.5, y - 4.6], [x + 2.4 * w, y - 1], [x + 0.6, y + 4]), "#ffd4e0", 1);
    });
    part(() => {
      for (const s of [-1, 1]) {
        poly([[x, y + 3.6], [x + s * 3 * w, y + 2.4], [x + s * (5.6 * w + 0.6), y + 4.2], [x + s * 3 * w, y + 6]], leafM, 0.9);
        line(x, y + 3.8, x + s * 4.4 * w, y + 4.2, "#b0ee72", 1);
      }
    });
  }
  function rabbit(x, y, w) {
    part(() => {
      for (const s of [-1, 1]) {
        part(() => {
          ell(x + s * 2.5 * w, y - 5, 1.9, 4.3, white);
          ell(x + s * 2.5 * w, y - 4.8, 0.8, 3, "#ff92b6");
        }, "#8c8098");
      }
      part(() => { ell(x, y + 1, 5.5 * w + 0.9, 4.7, white); }, "#8c8098");
      const e = 2 * w + 0.7;
      for (const s of [-1, 1]) {
        ell(x + s * e, y + 0.6, 1, 1.1, "#d02432");
        dot(x + s * e - 0.4, y + 0.2, "#ffffff", 1);
        ell(x + s * (e + 1.2 * w), y + 2.6, 1.1, 0.7, "#ffacc4");
      }
      strand([[x - 0.8, y + 2.2], [x, y + 3], [x + 0.8, y + 2.2]], "#a82a6c", 1);
    });
    part(() => {
      poly([[x - 4 * w - 0.4, y + 4], [x + 4 * w + 0.4, y + 4], [x + 3 * w + 0.4, y + 7.4], [x - 3 * w - 0.4, y + 7.4]], red, 1);
      dot(x, y + 5.6, "#ffd548", 3);
      line(x - 3 * w, y + 4.2, x + 3 * w, y + 4.2, "#ffd548", 1);
    });
  }
  function temari(x, y, spin) {
    part(() => {
      area(x - 6, y - 6, x + 6, y + 6, (lx, ly, px, py) => {
        const nx = (lx - x) / 5.8, ny = (ly - y) / 5.8, d = nx * nx + ny * ny;
        if (d > 1) return 0;
        const nz = Math.sqrt(1 - d);
        const lon = Math.asin(cl(nx / Math.sqrt(1 - ny * ny + 0.001), -1, 1)) + spin;
        if (Math.abs(ny) < 0.14) return shade(gold, nx, ny, nz, px, py, (px + py) & 2 ? -0.1 : 0.06);
        const v = (lon + Math.abs(ny) * 1.4) / 0.8, k = Math.floor(v), f = v - k;
        if (f < 0.12) return shade(gold, nx, ny, nz, px, py, 0);
        return shade(ballCols[((k % 4) + 4) % 4], nx, ny, nz, px, py, f > 0.82 ? -0.14 : 0.04);
      });
      dot(x - 2, y - 2.6, "#ffffff", 2);
    });
  }
  function tassel(x, y, sw) {
    part(() => {
      poly([[x - 2, y + 1], [x + 2, y + 1], [x + 3.4 + sw, y + 8.4], [x - 3.4 + sw, y + 8.4]], red, 0.8);
      for (let k = -3; k <= 3; k += 1.2) line(x + k * 0.55, y + 2, x + k + sw, y + 8.4, "#ff7a62", 1);
    });
    part(() => { ell(x, y, 2.1, 2.1, gold); });
  }

  const strands = [
    { x: 14, top: 14, items: [[peach, 24], [temari, 40], [rabbit, 52]] },
    { x: 34, top: 17, items: [[rabbit, 29], [peach, 44], [tassel, 54]] },
    { x: 54, top: 14, items: [[temari, 24], [rabbit, 38], [peach, 52]] }
  ];
  function scene(t, ph) {
    put(keep("hoop", hoop, 0));
    strands.forEach((st, i) => {
      const off = y => Math.sin(ph - i * 1.3 - (y - st.top) * 0.03) * 3 * (y - st.top) / 44;
      const pts = [[st.x, st.top]];
      for (let y = st.top + 4; y <= st.items[2][1]; y += 4) pts.push([st.x + off(y), y]);
      strand(pts, "#7a4a12", 2);
      for (let k = 1; k < pts.length; k += 2) dot(pts[k][0], pts[k][1], "#ffd548", 2);
      st.items.forEach(([fn, y], k) => {
        const x = st.x + off(y);
        const a = ph + i * 2.1 + k * 1.7;
        if (fn === temari) fn(x, y, ph * 2 + i);
        else if (fn === tassel) fn(x, y, off(y));
        else fn(x, y, 0.65 + 0.35 * Math.abs(Math.cos(a)));
      });
    });
    if (t % 16 < 5) spark(48, 9, t % 16 < 2 ? 1.2 : 3, "#ffd548");
  }

  return run(scene);
})();
return tsurushi_bina_hi;
},
function(){
const climbing_chalk_bag_hi = (() => {
  // クライミングのチョーク袋　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const bag = M("5a1c10 8a3010 b4491a e8741f ff9c32 ffc766", "cloth");
  const strapM = M("0c0a14 17101c 2f3350 3b3f5c 5c6484", "cloth");
  const steel = M("2f3350 5c6484 8893b6 bcc8e4 eef4ff", "metal", 0.4);
  const fleece = M("95784c c4ac84 e8d8b0 fff0da ffffff", "fleece");
  const chalk = M("8893b6 bcc8e4 dfe8fa ffffff ffffff", "fleece");
  const skin = M("8a4a3c b86a55 e0987a f6c09a ffdcb8 fff0da", "soft");
  const tape = M("18285e 2447a0 2f78d4 55b4f0", "cloth");

  function belt() {
    part(() => {
      box(7, 23, 48, 7.2, strapM, 1.4, 1.4);
      line(8, 24.4, 54, 24.4, "#8893b6", 1);
      line(8, 28, 54, 28, "#8893b6", 1);
      for (let x = 9; x < 53; x += 2.6) line(x, 25.4, x + 1.2, 27, "#17101c", 1);
    });
    part(() => {
      box(8, 21, 8.4, 11, steel, 2, 1.4);
      box(10, 23.4, 4.4, 6.4, strapM, 0.8, 0.8);
      box(11, 25.4, 6, 2, steel, 0.8, 0.6, 0.1);
    });
  }
  function pouch() {
    // つり下げのループ
    part(() => {
      for (const x of [21, 40]) { seg(x, 25, x + 1, 38, 1.9, 1.9, strapM, 0.14); line(x - 0.6, 29, x + 0.2, 37, "#8893b6", 1); ell(x, 26, 2.7, 2.7, steel); ell(x, 26, 1.1, 1.1, "#2f3350"); }
    });
    part(() => { ell(32, 37, 16.2, 6.2, "#3f1f1c"); ell(32, 37.4, 13.4, 4.4, chalk, -0.24); ell(32, 38.6, 12, 3.4, chalk, 0.02); });
  }
  function bagBody() {
    part(() => {
      poly([[16, 38], [24, 42], [32, 43.4], [40, 42], [48, 38], [49.4, 51], [44, 58], [32, 60.4], [20, 58], [14.6, 51]], (lx, ly) => bag, 4.6, 0.02);
      clip(() => {
        strand(bez([23, 43], [19.4, 53], [25, 60]), "#8a3010", 2);
        strand(bez([24, 43], [20.4, 53], [26, 60]), "#ffc766", 1);
        strand(bez([41, 43], [44.6, 53], [39, 60]), "#5a1c10", 2);
        strand(bez([40, 43], [43.6, 53], [38, 60]), "#e8741f", 1);
        for (let x = 17; x < 48; x += 2.4) line(x, 45.6 - Math.abs(x - 32) * -0.02, x + 1.2, 45.8, "#ffd898", 1);
      });
    });
    part(() => {
      poly([[28, 48.6], [36, 48.6], [39.4, 56.4], [24.6, 56.4]], strapM, 1.2);
      poly([[27.4, 55], [30, 51.4], [32, 53.6], [34, 50], [37, 55]], "#eef4ff", 0.6);
      poly([[34, 50], [37, 55], [35, 55], [33.6, 52]], "#8893b6", 0);
    }, "#ffc766");
    // 口の毛の縁
    part(() => {
      for (let k = 0; k <= 12; k++) {
        const a = k / 12 * Math.PI;
        ell(32 - Math.cos(a) * 16, 37 + Math.sin(a) * 6, 3.2, 3, fleece, Math.sin(a) * 0.04);
      }
      for (let k = 0; k < 40; k++) {
        const a = (k + 0.5) / 40 * Math.PI;
        const x = 32 - Math.cos(a) * 16 + (k % 3 - 1) * 0.8, y = 37 + Math.sin(a) * 6 + (k * 7 % 5 - 2) * 0.8;
        line(x, y, x - 0.6, y + 1, k % 2 ? "#c4ac84" : "#ffffff", 1);
      }
    }, "#6b4a30");
  }

  function scene(t, ph) {
    const u = t % 24;
    const dip = u < 8 ? u / 8 : u < 13 ? 1 : u < 19 ? 1 - (u - 13) / 6 : 0;
    const X = Math.round(Math.sin(ph * 2) * 1.2);
    put(keep("belt", belt, 0));
    put(keep("pouch", pouch, 0), X);
    part(() => {
      const hx = 43 - dip * 10, hy = 15 + dip * 15;
      seg(hx + 12, hy - 8, hx + 5, hy - 2, 4.4, 4.1, skin, -0.02);
      ell(hx + 2, hy + 1, 5.6, 5.1, skin);
      for (let k = 0; k < 4; k++) {
        part(() => {
          seg(hx - 3 + k * 3, hy + 2, hx - 6 + k * 3, hy + 8, 1.75, 1.4, skin, k % 2 ? -0.05 : 0.04);
          line(hx - 6.4 + k * 3, hy + 7.4, hx - 5.8 + k * 3, hy + 8.6, "#fff0da", 2);
        }, "#8a4a3c");
      }
      part(() => { seg(hx - 1.6, hy - 2, hx - 7, hy + 1, 1.8, 1.4, skin, -0.02); }, "#8a4a3c");
      seg(hx + 9.6, hy - 8.4, hx + 13, hy - 3, 1.5, 1.5, tape);
      strand([[hx - 0.6, hy - 1.6], [hx + 3, hy - 3], [hx + 5.6, hy - 1.4]], "#b86a55", 1);
    }, "#4a2a2c");
    put(keep("body", bagBody, 0), X);
    if (u >= 8 && u < 23) {
      const k = (u - 8) / 15;
      part(() => {
        for (let i = 0; i < 9; i++) {
          const a = Math.PI * (0.95 + i * 0.11);
          const x = 30 + Math.cos(a) * (8 + k * 14) + (i % 3) - 1;
          const y = 34 + Math.sin(a) * (6 + k * 20) + k * k * 8;
          const r = (1 - k) * (i % 2 ? 3.8 : 2.8) + 0.6;
          ell(x, y, r, r * 0.85, chalk, 0.04);
        }
      }, "#8893b6");
      for (let i = 0; i < 16; i++) {
        const a = Math.PI * (0.9 + i * 0.08);
        const r = 10 + k * 13 + i % 4 * 1.4;
        dot(30 + Math.cos(a) * r, 34 + Math.sin(a) * r + k * k * 10, i % 2 ? "#bcc8e4" : "#8893b6", 2);
      }
    }
    for (const [x, y] of [[13, 59], [52, 57], [55, 53], [10, 55], [49, 61]]) { dot(x, y, "#bcc8e4", 3); dot(x + 1.4, y + 0.4, "#8893b6", 2); }
  }

  return run(scene);
})();
return climbing_chalk_bag_hi;
},
function(){
const neon_tetra_hi = (() => {
  // ネオンテトラの群れ　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const back = M("0e3226 1f4a4a 2f6a6a 4a9090 7ab8b0", "soft", 0.4);
  const silver = M("3b3f5c 5c6484 8893b6 bcc8e4 eef4ff ffffff", "soft", 0.4);
  const redM = M("6e0f1e a3162a d02432 ff4a40 ff8a70", "soft", 0.35);
  const finM = M("5c6484 8893b6 bcc8e4 dfe8fa ffffff", "soft");
  const tailR = M("6e0f1e a3162a d02432 ec3d3c ff7a62", "soft");
  const neon = M("2447a0 2f78d4 37c4f4 8cf2ff ffffff", "none");

  function fish(t, ph, cx, cy, lag, idx) {
    const u = (t - lag + 48) % 48;
    let s = 1;
    if (u >= 20 && u < 28) s = Math.cos((u - 20) / 8 * Math.PI);
    else if (u >= 28 && u < 36) s = -1;
    else if (u >= 36 && u < 42) s = -Math.cos((u - 36) / 6 * Math.PI);
    const dir = s >= 0 ? 1 : -1;
    s = dir * Math.max(0.45, Math.abs(s));
    const x = cx + Math.round(Math.sin(ph + idx) * 2), y = cy + Math.round(Math.sin(ph * 2 + idx * 1.7) * 1.5);
    const X = v => x + v * s;
    const flick = Math.sin(ph * 6 + idx * 2) * 1.6;
    part(() => {
      poly([[X(-7), y], [X(-14), y - 5 + flick], [X(-11.5), y], [X(-14), y + 5 + flick]], (lx, ly) => Math.abs(ly - y) < 2.2 ? tailR : finM, 0.8);
      for (const k of [-3.6, -1.6, 1.6, 3.6]) line(X(-8), y, X(-13), y + k + flick * 0.8, "#8893b6", 1);
      poly([[X(-2), y - 4], [X(3), y - 8.2], [X(5), y - 4]], finM, 0.7);
      poly([[X(-4), y + 4], [X(-1), y + 7.6], [X(2), y + 4]], finM, 0.7, -0.08);
      line(X(0), y - 4.4, X(2.6), y - 7, "#8893b6", 1);
    });
    part(() => {
      const shine = ((t * 2 + idx * 9) % 32) - 11;
      area(x - 14 * Math.abs(s), y - 6, x + 14 * Math.abs(s), y + 6, (lx, ly, px, py) => {
        const v = (lx - x) / s;
        if (v < -9 || v > 13) return 0;
        const top = v < 2 ? -1.5 - (v + 9) / 11 * 3.6 : -5.1 + Math.pow((v - 2) / 11, 2) * 5.1;
        const bot = v < 3 ? 1.6 + (v + 9) / 12 * 3.6 : 5.2 - Math.pow((v - 3) / 10, 2) * 5.2;
        const k = ly - y + v * 0.08;
        if (k < top || k > bot) return 0;
        const n = (k - (top + bot) / 2) / ((bot - top) / 2 || 1);
        const nz = Math.sqrt(Math.max(0.1, 1 - n * n));
        const scale = ((px + (py >> 1) * 2) % 4 === 0 && (py & 1)) ? -0.1 : 0;
        if (k < -3) return shade(back, 0, n, nz, px, py, scale);
        if (k < 0.5) {
          const glow = Math.abs(v - shine) < 2.6 ? 0.42 : 0;
          return tone(neon, (k < -1.7 ? 0.48 : k < -0.7 ? 0.74 : 0.56) + glow - (v < -6 ? 0.16 : 0), px, py);
        }
        if (v < 2) return shade(redM, 0, n * 0.8, nz, px, py, scale);
        return shade(silver, 0, n * 0.8, nz, px, py, scale);
      });
      // えら・口・目
      strand(bez([X(6), y - 3], [X(3.6), y], [X(6), y + 3], 8), "#5c6484", 1);
      line(X(11), y + 0.8, X(12.6), y + 0.3, "#3b3f5c", 1);
      part(() => { poly([[X(2), y + 1], [X(-1.6), y + 3.4], [X(1.6), y + 3.6]], finM, 0.6, 0.08); }, "#5c6484");
      const ex = X(8.2);
      ell(ex, y - 1.2, 2, 2, "#eef4ff");
      ell(ex + dir * 0.3, y - 1.1, 1.25, 1.35, "#17101c");
      dot(ex + dir * 0.1, y - 1.8, "#ffffff", 2);
      dot(ex + dir * 0.8, y - 0.6, "#37c4f4", 1);
    });
    if (Math.floor((t + idx * 11) / 4) % 6 === 0) spark(X(-1), y - 2, 2.2, "#8cf2ff");
  }

  function scene(t, ph) {
    fish(t, ph, 22, 14, 0, 0);
    fish(t, ph, 44, 26, 2, 1);
    fish(t, ph, 20, 39, 3, 2);
    fish(t, ph, 43, 53, 5, 3);
    for (let i = 0; i < 4; i++) {
      const u = ((t + i * 12) % 48) / 48;
      const x = [52, 10, 58, 16][i] + Math.sin(u * 9) * 1.5, y = [18, 30, 46, 60][i] - u * 10;
      const r = 1.3 + (i % 2) * 0.4;
      part(() => {
        area(x - r, y - r, x + r, y + r, (lx, ly) => {
          const d = Math.hypot(lx - x, ly - y) / r;
          return d > 1 ? 0 : rgb(d > 0.55 ? "#55b4f0" : "#dff6ff");
        });
        dot(x - r * 0.35, y - r * 0.35, "#ffffff", 2);
      }, "#2447a0");
    }
  }

  return run(scene);
})();
return neon_tetra_hi;
},
function(){
const kyosoku_hi = (() => {
  // 脇息　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const red = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const lacquer = M("08060c 17101c 251c2c 3b3048 6a5c84 b4a8d8", "soft", 0.7);
  const gold = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.4);
  const brocadeG = M("0e3226 1f6a3a 349a45 62c653 a4e872", "cloth");
  const brocadeB = M("18285e 2447a0 2f78d4 55b4f0 a0dcff", "cloth");
  const pink = M("6e1850 a82a6c df4a88 ff7faa ffc0d4", "soft");

  function maki(x, y, r) {
    for (let k = 0; k < 5; k++) {
      const a = k * TAU / 5 - 1.57;
      ell(x + Math.cos(a) * r, y + Math.sin(a) * r, r * 0.7, r * 0.7, gold, 0.06);
    }
    dot(x, y, "#7a4a12", 2);
  }
  function cushion() {
    part(() => {
      poly([[12, 47], [56, 47], [61, 59], [7, 59]], (lx, ly) => red, 2, 0.04);
      box(7, 58.6, 55, 4.6, red, 1.6, 1.6, -0.08);
      clip(() => {
        for (let y = 49; y < 58; y += 3) for (let x = 12 + (y % 2) * 3; x < 58; x += 6) {
          strand([[x - 1, y], [x, y - 1], [x + 1, y], [x, y + 1], [x - 1, y]], "#ec3d3c", 1);
          dot(x, y, "#ffd548", 1);
        }
      });
      strand(bez([13, 49], [34, 52], [55, 49]), "#f2ae2c", 2);
      strand(bez([10, 57], [34, 54], [58, 57]), "#f2ae2c", 2);
      line(8, 59, 61, 59, "#4a0a16", 1);
    });
    for (const [x, f] of [[7, 1], [61, -1]]) part(() => { ell(x + f, 61, 2.1, 2.1, gold); });
  }
  function stand() {
    part(() => {
      box(9, 49, 50, 5.2, lacquer, 1, 1.4, 0.04);
      line(10, 49.4, 57, 49.4, "#b4a8d8", 1);
      for (let x = 13; x < 57; x += 5) {
        strand(bez([x - 2, 52], [x, 49.6], [x + 2, 52], 8), "#f2ae2c", 1);
        dot(x, 52.2, "#fff29a", 2);
      }
    });
    for (const [x, f] of [[17, -1], [50, 1]]) {
      part(() => {
        curve([x, 25], [x - f * 6, 37], [x + f * 3, 50], 4.3, 4.3, lacquer);
        strand(bez([x - 1.6, 27], [x - f * 6 - 1.6, 37], [x + f * 3 - 2.4, 47]), "#8a7ca8", 1);
        maki(x, 37, 1.5);
        for (const [dx, dy] of [[-3, 37], [3, 37], [0, 32.6], [0, 41.4]]) dot(x + dx, dy, "#ffd548", 2);
        strand(bez([x - 2.6, 45.4], [x, 42], [x + 3, 45.4]), "#f2ae2c", 1);
        strand(bez([x - 2.6, 29], [x, 31.6], [x + 3, 29]), "#c07e1c", 1);
      });
    }
    // 肘掛けの台
    part(() => {
      box(7, 19, 54, 6.4, lacquer, 2.4, 1.8);
      box(9, 16.8, 50, 10, lacquer, 3, 2, 0.04);
      line(10, 17.6, 57, 17.6, "#b4a8d8", 1);
      for (const x of [9, 54]) {
        box(x, 19.6, 5.4, 1.4, gold, 0.4, 0.5);
        maki(x + 2.6, 23.4, 0.9);
        strand(bez([x, 22], [x + 2.4, 20.6], [x + 5, 22.4]), "#ffd548", 1);
        for (let k = 0; k < 7; k++) dot(x + (k * 3 % 5), 17.6 + (k * 5 % 8), k % 2 ? "#fff29a" : "#c07e1c", 1);
      }
    });
    part(() => { ell(34, 17, 22.2, 6.2, red); box(13, 17, 43, 2.2, red, 0, 0.6, -0.12); });
    // 錦の掛け布
    part(() => {
      poly([[20, 11], [48, 11], [50, 18], [48, 33], [20, 33], [18, 18]], (lx, ly) => {
        const a = (lx + ly) / 5, b = (lx - ly + 68) / 5;
        if (ly > 30.4) return gold;
        const fa = a - Math.floor(a), fb = b - Math.floor(b);
        if (fa < 0.14 || fb < 0.14) return gold;
        if (Math.abs(fa - 0.57) < 0.16 && Math.abs(fb - 0.57) < 0.16) return Math.floor(a + b) % 2 ? pink : gold;
        return (Math.floor(a) + Math.floor(b)) % 4 < 2 ? brocadeG : brocadeB;
      }, 2.6, 0.04);
      box(19, 13.6, 31, 2, gold, 0, 0.6);
      for (let x = 20; x < 49; x += 2) { line(x, 31, x, 33, "#c07e1c", 1); }
      part(() => { ell(34, 22.6, 5.2, 5.2, gold); ell(34, 22.6, 3.6, 3.6, red, -0.06); });
      maki(34, 22.6, 1.8);
      for (let k = 0; k < 8; k++) dot(34 + Math.cos(k * TAU / 8) * 4.4, 22.6 + Math.sin(k * TAU / 8) * 4.4, "#fffbd0", 2);
    }, "#4a2a08");
  }

  function scene(t, ph) {
    put(keep("cushion", cushion, 0));
    put(keep("stand", stand, 0));
    for (const [x, f] of [[21, 0], [47, 1.4]]) {
      const sw = Math.sin(ph * 2 + f) * 2.6;
      part(() => {
        curve([x, 31], [x, 35], [x + sw * 0.5, 38], 0.7, 0.7, gold);
        poly([[x - 1.6 + sw * 0.5, 39], [x + 1.6 + sw * 0.5, 39], [x + 3.3 + sw, 46.4], [x - 3.3 + sw, 46.4]], pink, 0.8);
        for (let k = -2.6; k <= 2.6; k += 1.05) line(x + k * 0.4 + sw * 0.5, 40, x + k + sw, 46.4, k < 0 ? "#ffc0d4" : "#a82a6c", 1);
        ell(x + sw * 0.5, 38, 2.3, 2.3, gold);
        line(x - 1.6 + sw * 0.5, 39.6, x + 1.6 + sw * 0.5, 39.6, "#7a4a12", 2);
      });
    }
    const k = Math.floor(t / 12);
    const spots = [[10, 20], [17, 37], [57, 20], [50, 37]];
    if (t % 12 < 7) spark(spots[k][0], spots[k][1], t % 12 < 2 || t % 12 > 4 ? 2.2 : 4, "#ffd548");
  }

  return run(scene);
})();
return kyosoku_hi;
},
function(){
const deer_crossing_sign_hi = (() => {
  // 動物注意の標識　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const steel = M("2f3350 5c6484 8893b6 bcc8e4 eef4ff ffffff", "woodv", 0.3);
  const yellow = M("a86c0c d89410 f4b818 ffd21e ffe04a fff088", "paper", 0.2);
  const rimM = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.35);
  const black = M("08060c 17101c 251728 33263e", "paper");
  const cx = 34, cy = 30, R = 25;
  const K = "#17101c";

  function sign() {
    part(() => {
      box(31, 46, 7.4, 16, steel, 1.2, 2.2, 0.02);
      line(32.4, 50, 32.4, 61, "#ffffff", 1);
      for (const y of [56.6]) box(30.4, y, 8.6, 1.6, steel, 0.4, 0.6);
    });
    part(() => {
      box(26, 58.8, 17.4, 3.4, steel, 1.2, 1.2, -0.04);
      for (const x of [28.4, 39.6]) { dot(x, 60.2, "#3b3f5c", 3); dot(x - 0.3, 59.8, "#eef4ff", 1); }
    });
    part(() => {
      area(cx - R, cy - R, cx + R, cy + R, (lx, ly, x, y) => {
        const dx = lx - cx, dy = ly - cy, d = Math.abs(dx) + Math.abs(dy);
        if (d > R) return 0;
        const nx = Math.sign(dx) * 0.5, ny = Math.sign(dy) * 0.5;
        if (d > R - 2.2) return shade(rimM, nx, ny, 0.7, x, y, 0.02);
        if (d > R - 3.8) return shade(black, nx * 0.4, ny * 0.4, 0.9, x, y, 0);
        const sheen = Math.abs(dx + dy + 13) < 2.4 ? 0.16 : Math.abs(dx + dy + 8.6) < 0.8 ? 0.12 : 0;
        return shade(yellow, 0, 0, 1, x, y, -(dx + dy) / R * 0.14 + sheen);
      });
    });
    for (const [x, y] of [[cx, cy - R + 5.6], [cx, cy + R - 5.6]]) { part(() => { ell(x, y, 1, 1, steel); }, "#3b3f5c"); }
  }
  function deer(air) {
    const y = 0;
    seg(26, 30 + y, 40, 28 + y, 4.6, 4.8, K);
    ell(27, 30, 5.2, 5, K);
    ell(38, 28.6, 5, 5.2, K);
    seg(39, 27 + y, 43, 19 + y, 3, 2, K);
    ell(45, 18 + y, 3.4, 2.6, K);
    seg(46, 19 + y, 49.4, 21 + y, 1.8, 1.1, K);
    poly([[42, 17 + y], [37.6, 13.8 + y], [43, 15 + y]], K, 0);
    seg(43, 16 + y, 40, 9.6 + y, 0.7, 0.45, K); seg(41.4, 13 + y, 36.8, 11.8 + y, 0.6, 0.35, K); seg(40.6, 11.4, 42, 8.6, 0.45, 0.3, K);
    seg(45, 15 + y, 47, 9.6 + y, 0.7, 0.45, K); seg(46, 12.4 + y, 50.4, 11.8 + y, 0.6, 0.35, K); seg(46.6, 10.8, 45, 8.4, 0.45, 0.3, K);
    seg(22, 28 + y, 18.8, 23.6 + y, 1.7, 0.6, K);
    if (air) {
      seg(39, 31, 46, 32, 2.1, 1.1, K); seg(46, 32, 47.2, 37.4, 1.05, 0.7, K);
      seg(37, 32, 42, 36, 1.7, 0.95, K); seg(42, 36, 40.8, 40.4, 0.95, 0.7, K);
      seg(25, 32, 19, 34, 2.5, 1.15, K); seg(19, 34, 15.8, 39.2, 1.05, 0.7, K);
      seg(28, 33, 24, 38, 1.9, 0.95, K); seg(24, 38, 21.8, 43.2, 0.95, 0.7, K);
    } else {
      seg(39, 31, 41, 37, 2.1, 1.1, K); seg(41, 37, 40, 44, 1.05, 0.8, K);
      seg(36, 32, 35, 44, 1.6, 0.8, K);
      seg(25, 32, 22, 37, 2.5, 1.25, K); seg(22, 37, 24, 44, 1.05, 0.8, K);
      seg(29, 33, 29, 44, 1.6, 0.8, K);
    }
    ell(46, 17.2, 0.8, 0.7, "#ffd21e");
  }

  function scene(t) {
    put(keep("sign", sign, 0));
    const u = t % 24;
    const j = u < 16 ? Math.round(Math.sin(u / 16 * Math.PI) * 4) : 0;
    const air = j > 1;
    put(keep(air ? "air" : "land", () => deer(air), 0), 0, 2 - j);
    const corners = [[cx, cy - R + 1], [cx + R - 1, cy], [cx, cy + R - 1], [cx - R + 1, cy]];
    for (let k = 0; k < 4; k++) {
      const p = corners[k], q = corners[(k + 1) % 4];
      for (let m = 1; m < 6; m++) {
        const x = p[0] + (q[0] - p[0]) * m / 6, y = p[1] + (q[1] - p[1]) * m / 6;
        const on = (m + k + Math.floor(t / 6)) % 2;
        ell(x, y, 0.95, 0.95, on ? "#ffffff" : "#f29a18");
        if (on) for (const [dx, dy] of [[-1.2, 0], [1.2, 0], [0, -1.2], [0, 1.2]]) dot(x + dx, y + dy, "#b4ecff", 1);
      }
    }
    const s = t / 12, i = Math.floor(s) % 4, f = s - Math.floor(s);
    const a = corners[i], b = corners[(i + 1) % 4];
    spark(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, t % 4 < 2 ? 3.2 : 2.2, "#b4ecff");
  }

  return run(scene);
})();
return deer_crossing_sign_hi;
},
function(){
const night_market_lanterns_hi = (() => {
  // 夜市の提灯通り　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const lantM = M("4a0a16 8a1222 c42030 ec3d3c ff6a48 ff9c50", "soft", 0.3);
  const coreM = M("c42030 ec3d3c ff6a32 ff9c32 ffc85a ffe890", "soft");
  const wood = M("241012 3f1f1c 6b3422 95512c bd7a3e", "woodv");
  const road = M("3f1f1c 6b3422 95512c bd7a3e dea562 ffc888", "stone");
  const awnR = M("6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const awnB = M("18285e 2447a0 2f78d4 55b4f0 a0dcff", "cloth");
  const awnW = M("95784c c4ac84 e8d8b0 fff0da fffaf0", "cloth");
  const sky = M("17103a 241a52 33246a 4a3180 6a3c8a 9a3c80 c85a60 ec8c3c", "none");

  function backdrop() {
    part(() => {
      area(5, 5, 62, 61.4, (lx, ly, x, y) => {
        const qx = Math.abs(lx - 33.5) - 26.5, qy = Math.abs(ly - 33.2) - 26.4;
        if (Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) > 2.2) return 0;
        return tone(sky, cl((ly - 8) / 36, 0, 1) + (vn(x * 0.05, y * 0.09) - 0.5) * 0.12, x, y);
      });
      // 遠景の街並み
      poly([[24, 44], [24, 32], [30, 32], [30, 27], [37, 27], [37, 33], [44, 33], [44, 44]], M("17103a 241a52 33246a 4a3180", "none"), 0.6);
      for (let x = 26; x < 43; x += 2.6) for (let y = 30; y < 43; y += 3) {
        if (h2(x * 7, y) > 0.45 && (x > 30 && x < 36 || y > 33)) box(x, y, 1.2, 1.4, h2(x, y * 3) > 0.5 ? "#ffd548" : "#ff9c32");
      }
      // 石畳の路地
      area(5, 43, 62, 61.4, (lx, ly, x, y) => {
        const d = ly - 43;
        if (d < 0) return 0;
        const half = 7.5 + d * 1.15;
        if (Math.abs(lx - 34) > half) return tone(sky, 0.1, x, y);
        const row = Math.sqrt(d) * 2.3, r = Math.floor(row);
        const col = (lx - 34) / (d + 6) * 7 + (r & 1) * 0.5;
        const seam = row - r < 0.14 || col - Math.floor(col) < 0.07;
        const glow = Math.max(0, 1 - Math.abs(lx - 34) / half) * 0.3 + Math.max(0, 0.36 - d * 0.04);
        return tone(road, (seam ? 0.14 : 0.38) + glow + road.tex(x, y) * 0.5, x, y);
      });
    }, "#251728");
  }
  function stall(side) {
    const X = v => side < 0 ? v : 67 - v;
    const P = pts => pts.map(p => [X(p[0]), p[1]]);
    part(() => {
      poly(P([[5, 34], [26, 39], [26, 48], [5, 61]]), wood, 1, -0.1);
      poly(P([[5, 37], [23, 41], [23, 46], [5, 52]]), M("a84414 e8741f ff9c32 ffc766 ffe09a", "soft"), 1, side < 0 ? 0.02 : -0.06);
      // 店番の影
      ell(X(12), 41.6, 2.6, 3, "#3f1f1c");
      poly(P([[8, 51], [9, 45], [15, 45], [16.4, 49]]), M("241012 3f1f1c 6b3422", "cloth"), 1);
      line(X(14.6), 39, X(14.6), 45, "#6b3422", 3);
      poly(P([[5, 50], [24, 45], [24, 48.4], [5, 57]]), wood, 0.8, 0.14);
      for (const [x, y, c] of [[8, 48.6, "#d02432"], [11.6, 47.4, "#62c653"], [15, 46.4, "#ffd548"], [18.4, 45.6, "#ff7a62"], [21.6, 44.8, "#e2ecfa"]]) {
        part(() => {
          ell(X(x), y - 0.4, 1.6, 1.5, c);
          box(X(x) - 1.3, y + 0.4, 3.4, 1.7, "#e2ecfa", 0.8);
          line(X(x) - 1.2, y + 1.4, X(x) + 1.2, y + 1.4, "#2f78d4", 1);
          dot(X(x) - 0.6, y - 1, "#fffaf0", 1);
        }, "#3f1f1c");
      }
      for (let y = 54; y < 58; y += 2) line(X(6), y + 3, X(17), y - 2.6, "#241012", 1);
    });
    part(() => {
      poly(P([[5, 25], [27, 35], [28, 40], [5, 36]]), lx => Math.floor((side < 0 ? lx : 67 - lx) / 5) % 2 ? awnW : side < 0 ? awnR : awnB, 1.2, 0.04);
      for (let x = 7.4; x <= 26; x += 3.7) {
        const c = Math.round((x - 7.4) / 3.7) % 2 ? (side < 0 ? awnR : awnB) : awnW;
        ell(X(x), 35.9 + (x - 5) * 0.17, 1.9, 1.6, c, -0.12);
      }
      strand(P([[5, 35.6], [28, 39.8]]), "#6b3422", 1);
      seg(X(5.6), 24.8, X(27), 34.4, 0.9, 0.9, wood, 0.12);
      strand(P([[5, 25.6], [27, 35.4]]), "#ffd548", 1);
    });
    part(() => { seg(X(25), 39, X(25), 49.4, 0.9, 0.9, wood, 0.1); });
  }
  function lanternSprite(r, glow) {
    const x = 34, y = 34;
    return keep("lt" + r + glow, () => {
      part(() => {
        ell(x, y, r, r * 1.1, lantM);
        ell(x, y, r * (glow ? 0.66 : 0.52), r * 0.82, coreM, glow ? 0.1 : -0.02);
        clip(() => {
          for (const k of [-0.66, -0.3, 0.3, 0.66]) strand(bez([x + k * r * 0.45, y - r * 1.1], [x + k * r * 1.75, y], [x + k * r * 0.45, y + r * 1.1], 10), "#a3162a", 1);
          if (r > 3) for (const k of [-0.5, 0, 0.5]) line(x - r, y + k * r, x + r, y + k * r, k ? "#c42030" : "#ffd548", 1);
        });
        if (r > 3) dot(x - r * 0.45, y - r * 0.5, "#fff0da", 3);
      }, "#4a0a16");
      for (const s of [-1, 1]) part(() => {
        box(x - r * 0.56 + 0.3, y + s * r * 1.1 - 0.6, r * 1.12 + 0.3, r > 3 ? 1.8 : 1.2, M("08060c 17101c 3b3f5c 5c6484", "metal"), 0.4, 0.5);
        if (r > 3) line(x - r * 0.5, y + s * r * 1.1 - 0.5, x + r * 0.5, y + s * r * 1.1 - 0.5, "#ffd548", 1);
      }, "#17101c");
      line(x, y + r * 1.1 + 1, x, y + r * 1.1 + 1 + Math.max(1.4, r * 0.7), "#f2ae2c", r > 3 ? 3 : 1);
      if (r > 3) dot(x, y + r * 1.1 + 1.2, "#d02432", 3);
    }, 0);
  }

  function scene(t, ph) {
    put(keep("bg", backdrop, 0));
    for (const [x, y] of [[11, 9], [25, 7], [47, 8], [57, 13], [37, 11], [17, 16], [52, 7], [8, 20]]) {
      const tw = (Math.floor(x) + Math.floor(t / 6)) % 3;
      dot(x, y, tw ? "#a382da" : "#ffffff", tw ? 1 : 2);
      if (!tw) for (const [dx, dy] of [[-0.8, 0], [0.8, 0], [0, -0.8], [0, 0.8]]) dot(x + dx, y + dy, "#d8c4ff", 1);
    }
    put(keep("stalls", () => { stall(-1); stall(1); }, 0));
    // 屋台の湯気
    for (let i = 0; i < 6; i++) {
      const u = ((t + i * 8) % 48) / 48;
      const side = i % 2 ? 1 : -1;
      const x = 34 + side * (18 - i) + Math.sin(u * 7 + i) * 2, y = 46 - u * 16;
      const r = 1.1 + u * 1.9;
      if (u < 0.85) {
        const c = u < 0.3 ? "#fff0e8" : u < 0.6 ? "#e8d0d0" : "#b890a8";
        strand(bez([x, y + r], [x + r * 1.3, y], [x, y - r], 8), c, u < 0.45 ? 3 : 2);
        strand(bez([x, y - r], [x - r, y - r * 1.8], [x + 0.2, y - r * 2.4], 8), c, 1);
      }
    }
    function lantern(x, y, r, lag, sy) {
      const sw = Math.sin(ph * 2 - lag) * r * 0.3;
      const lx = x + sw;
      line(x, sy, lx, y - r, "#17101c", 1);
      put(lanternSprite(r, Math.sin(ph * 4 + lag) > 0 ? 1 : 0), lx - 34, y - 34);
      if ((t + Math.round(lag * 7)) % 24 < 12 && r > 3) {
        for (const [dx, dy] of [[-r - 2, 0], [r + 2, 0], [-r - 1, -r], [r + 1, r]]) {
          dot(lx + dx, y + dy, "#ffc766", 2);
          dot(lx + dx * 1.16, y + dy * 1.16, "#ff9c32", 1);
        }
      }
    }
    strand(bez([5.4, 10], [34, 24], [62.4, 10]), "#17101c", 1);
    lantern(13, 19, 5.2, 0, 13);
    lantern(55, 19, 5.2, 2.5, 13);
    lantern(23, 23, 4.2, 0.8, 16);
    lantern(45, 23, 4.2, 1.8, 16);
    lantern(34, 23, 3.4, 1.2, 17);
    strand(bez([14, 29], [34, 34], [54, 29]), "#17101c", 1);
    for (let i = 0; i < 4; i++) lantern(25 + i * 6, 34 + (i === 1 || i === 2 ? 1 : 0), 1.9, i, 31);
    // 路地の奥を歩く人影
    part(() => { box(32.6, 44.6, 3, 4.8, "#2a1c4e", 1); ell(34, 43.8, 1.7, 1.7, "#3f1f1c"); }, "#ffb448");
  }

  return run(scene);
})();
return night_market_lanterns_hi;
},
function(){
const rolling_boulder_slope_hi = (() => {
  // 大岩が転がる坂　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const wall = M("17103a 241a42 33305a 454a72 5c6484", "stone");
  const floor = M("2f3350 45496a 5c6484 8893b6 bcc8e4 e2ecfa", "stone");
  const pillar = M("5a4630 7a6448 a08a68 c4ac84 e8d8b0 fff6dc", "stone");
  const rock = M("2a1810 4a2c1c 6b4430 8e6448 b48c66 dab890 f6e0bc", "stone");
  const dust = M("95784c c4ac84 e8d8b0 fff0da ffffff", "fleece");
  const top = x => 27 + (x - 5) * 0.46;
  const R = 13;

  function back() {
    part(() => {
      area(5, 5, 63, 56, (lx, ly, x, y) => {
        if (ly > top(lx) + 0.5) return 0;
        const row = Math.floor(ly / 7), off = (row & 1) * 6;
        const fy = ly - row * 7, fx = (lx + off) - Math.floor((lx + off) / 12) * 12;
        if (fy < 0.8 || fx < 0.8) return tone(wall, 0.02, x, y);
        const bevel = fy < 1.8 || fx < 1.8 ? 0.2 : fy > 6 || fx > 11 ? -0.15 : 0;
        const n = h2(row, Math.floor((lx + off) / 12));
        return tone(wall, 0.3 + n * 0.22 + bevel + wall.tex(x, y) * 0.8, x, y);
      });
    });
    part(() => {
      area(5, 26, 63, 61.6, (lx, ly, x, y) => {
        const d = ly - top(lx);
        if (d < 0 || lx < 5 || lx > 62.6) return 0;
        if (d < 1.4) return tone(floor, 0.94 + floor.tex(x, y) * 0.3, x, y);
        if (d < 3.8) return tone(floor, 0.68 + floor.tex(x, y) * 0.7, x, y);
        const e = d - 3.8, row = Math.floor(e / 7), off = (row & 1) * 6;
        const fy = e - row * 7, fx = (lx + off) - Math.floor((lx + off) / 13) * 13;
        if (fy < 0.8 || fx < 0.8) return tone(floor, 0.06, x, y);
        const bevel = fy < 1.9 || fx < 1.9 ? 0.2 : fy > 5.9 || fx > 11.8 ? -0.16 : 0;
        const n = h2(row + 9, Math.floor((lx + off) / 13));
        return tone(floor, 0.36 + n * 0.2 + bevel + floor.tex(x, y) * 0.8 - row * 0.05, x, y);
      });
    });
    strand([[18, 46], [20, 49], [19, 52], [22, 55]], "#2f3350", 1);
    strand([[46, 57], [49, 59], [50, 61]], "#2f3350", 1);
    for (const [x, y] of [[9, 36], [10.4, 36.6], [53, 14], [54, 15], [11, 13]]) dot(x, y, y > 30 ? "#62c653" : "#349a45", 3);
  }
  function front() {
    for (const x of [5, 59]) {
      part(() => {
        const bottom = x < 30 ? 30 : 56;
        box(x, 5, 4.2, bottom - 5, pillar, 0.6, 1.4);
        for (let y = 10; y < bottom; y += 7) {
          line(x, y, x + 3.6, y, "#5a4630", 2);
          line(x, y + 0.8, x + 3.6, y + 0.8, "#fff6dc", 1);
        }
      });
    }
    part(() => {
      box(5, 4, 58.4, 5.2, pillar, 0.8, 1.4, 0.04);
      for (let x = 12; x < 62; x += 9) { line(x, 4, x, 8.4, "#5a4630", 2); line(x + 0.8, 4, x + 0.8, 8.4, "#e8d8b0", 1); }
    });
  }

  function scene(t) {
    put(keep("back", back, 0));
    const bx = -8 + ((t + 24) % 48) / 48 * 84;
    const by = top(bx) - R * 1.08 - Math.abs(Math.sin(t * Math.PI / 6)) * 2;
    const rot = (bx + 8) / R;
    const co = Math.cos(rot), si = Math.sin(rot);
    part(() => {
      area(Math.max(6, bx - R - 1), Math.max(6, by - R - 1), Math.min(62, bx + R + 1), by + R + 1, (lx, ly, x, y) => {
        const dx = lx - bx, dy = ly - by, d = Math.hypot(dx, dy);
        if (d > R + 1.4) return 0;
        const a = Math.atan2(dy, dx);
        const rr = R + Math.sin((a - rot) * 5) * 0.7 + Math.sin((a - rot) * 3 + 1) * 0.6;
        if (d > rr) return 0;
        // 回転に追従する岩肌
        const u = dx * co + dy * si, v = -dx * si + dy * co;
        const grain = (vn(u * 0.42 + 20, v * 0.42 + 20) - 0.5) * 0.3 + (vn(u * 1.1 + 40, v * 1.1 + 40) - 0.5) * 0.16;
        const sector = Math.floor((a - rot + TAU * 4) / (TAU / 7));
        const facet = d > R * 0.55 ? (sector % 2 ? 0.08 : -0.08) : 0;
        const nx = dx / rr, ny = dy / rr;
        return shade(rock, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, grain + facet - rock.tex(x, y) * 0.7, lx, ly);
      });
      const P = (r, a) => [bx + Math.cos(a + rot) * r, by + Math.sin(a + rot) * r];
      const inside = p => p[0] > 7 && p[0] < 61 && p[1] > 9;
      for (const [r, a, rad] of [[8, 0.4, 1.9], [9, 2.6, 1.5], [5, 4.3, 1.3], [6.4, 5.8, 0.9], [10, 1.9, 0.9]]) {
        const p = P(r, a);
        if (!inside(p)) continue;
        ell(p[0], p[1], rad, rad * 0.85, rock, -0.24);
        ell(p[0] + 0.3, p[1] + 0.4, rad * 0.62, rad * 0.5, rock, -0.06);
      }
      for (const [r0, a0, r1, a1] of [[1, 0, 6, 1.5], [6, 1.5, 11.6, 1.4], [1, 0, 7, 3.5], [7, 3.5, 11.6, 3.9], [7, 3.5, 11, 3], [1, 0, 8, 5.4], [8, 5.4, 11.6, 5.8]]) {
        const p = P(r0, a0), q = P(r1, a1), m = P((r0 + r1) / 2, (a0 + a1) / 2 + 0.16);
        if (!inside(p) || !inside(q)) continue;
        strand([p, m, q], "#2a1810", 2);
        strand([[p[0] + 0.5, p[1] + 0.6], [m[0] + 0.5, m[1] + 0.6], [q[0] + 0.5, q[1] + 0.6]], "#dab890", 1);
      }
    }, "#1c100c");
    put(keep("front", front, 0));
    part(() => {
      for (let i = 0; i < 8; i++) {
        const k = ((t * 2 + i * 6) % 24) / 24;
        const x = bx - 9 - k * 14 - (i % 2) * 2;
        if (x < 9 || x > 57) continue;
        const y = top(x) - 2 - k * 6 - (i % 3);
        const r = 2.4 * (1 - k) + 0.7;
        ell(x, y, r * 1.5, r * 0.55, dust, -0.16);
        ell(x - r * 0.7, y - r * 0.4, r * 0.7, r * 0.55, dust, -0.08);
        ell(x + r * 0.5, y - r * 0.6, r * 0.6, r * 0.5, dust, -0.04);
      }
    }, "#8a7a70");
    for (let i = 0; i < 6; i++) {
      const k = ((t * 2 + i * 4) % 24) / 24;
      const x = bx - 7 - k * 18 - i % 3 * 2;
      if (x < 10 || x > 57) continue;
      const y = top(x) - 1 - Math.sin(k * Math.PI) * (5 + i % 3 * 2);
      dot(x, y, "#b48c66", 3); dot(x - 0.3, y - 0.3, "#f6e0bc", 1);
    }
  }

  return run(scene);
})();
return rolling_boulder_slope_hi;
},
function(){
const talking_drum_hi = (() => {
  // トーキングドラム　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const wood = M("3f1f1c 6b3422 95512c bd7a3e dea562 f6c88a", "woodv", 0.3);
  const skinM = M("95784c c4ac84 e8d8b0 fff0da fffaf0", "paper", 0.2);
  const hoopM = M("3f1f1c 6b3422 95512c bd7a3e dea562", "wood", 0.3);
  const cordM = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "soft", 0.2);
  const red = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth");
  const stick = M("3f1f1c 6b3422 95512c bd7a3e dea562 f6c88a", "wood", 0.2);
  const hand = M("3f1f1c 6b3422 95512c bd7a3e dea562 f0c090", "soft");
  const cx = 29;
  const halfAt = (waist, y) => { const k = (y - 39) / 22; return waist + (19 - waist) * k * k; };

  function shell(waist) {
    // 脇にかける赤い帯
    part(() => {
      curve([11, 18], [1, 40], [11, 60], 1.8, 1.8, red);
      strand(bez([11, 19], [2.6, 40], [11, 59]), "#ffd548", 1);
    });
    part(() => {
      area(cx - 20, 18, cx + 20, 60, (lx, ly, x, y) => {
        const w = halfAt(waist, ly) - 1.5, u = (lx - cx) / w;
        if (Math.abs(u) > 1) return 0;
        const slope = (ly - 39) / 22;
        return shade(wood, u * 0.9, -slope * 0.4, Math.sqrt(Math.max(0.1, 1 - u * u * 0.81)), x, y, -0.08);
      });
      for (const y of [28, 50]) {
        const w = halfAt(waist, y) - 1.6;
        strand(bez([cx - w, y - 0.6], [cx, y + 2.6], [cx + w, y - 0.6]), "#3f1f1c", 1);
        strand(bez([cx - w, y + 0.2], [cx, y + 3.4], [cx + w, y + 0.2]), "#f6c88a", 1);
      }
    });
    // 両面を結ぶ紐
    for (let i = 0; i < 7; i++) {
      const v = (i - 3) / 3 * 0.93;
      const pts = [[cx + v * 18.5, 18 + (1 - v * v) * 3]];
      for (let k = 1; k <= 10; k++) {
        const y = 18 + k * 4.2;
        pts.push([cx + v * halfAt(waist, y), y + (1 - v * v) * (3 - k * 0.6)]);
      }
      part(() => {
        path(pts, 0.7, 0.7, cordM, v < -0.2 ? 0.1 : v > 0.4 ? -0.12 : 0);
      }, "#4a2414");
    }
    // 胴を締める帯
    part(() => {
      const w = halfAt(waist, 39);
      const top_ = [], bot = [];
      for (let k = -1; k <= 1.001; k += 0.2) {
        const x = cx + k * w, y = 39 + (1 - k * k) * 1.5;
        top_.push([x, y - 2.2]); bot.unshift([x, y + 2.2]);
      }
      poly(top_.concat(bot), red, 1.2, 0.02);
      for (let x = cx - w + 1; x < cx + w - 0.6; x += 2) {
        const y = 39 + (1 - ((x - cx) / w) ** 2) * 1.5;
        line(x, y - 1.6, x + 0.9, y + 1.6, "#6e0f1e", 1);
        dot(x + 1, y - 0.4, "#ff7a62", 1);
      }
    });
    part(() => {
      ell(cx, 58, 20.2, 4.6, hoopM);
      ell(cx, 57, 18, 2.4, skinM, -0.1);
      for (let i = 0; i < 14; i++) { const a = (i + 0.5) / 14 * Math.PI; dot(cx - Math.cos(a) * 19, 58 + Math.sin(a) * 3.6, "#ffd548", 2); }
    });
  }
  function head(hit) {
    part(() => {
      ell(cx, 17, 20.2, 7.2, hoopM);
      ell(cx, 16, 17.6, 5.3, skinM, 0.04);
      for (let r = 14; r > 6; r -= 4.6) {
        for (let i = 0; i < 40; i += 2) { const a = i * TAU / 40 + r; dot(cx + Math.cos(a) * r, 16 + Math.sin(a) * r * 0.29, "#e8d8b0", 1); }
      }
      ell(cx + 2, 16 + (hit ? 0.8 : 0), 8, 2.4, skinM, hit ? -0.24 : -0.08);
      for (let i = 0; i < 14; i++) {
        const a = i * TAU / 14;
        const x = cx + Math.cos(a) * 19, y = 17 + Math.sin(a) * 6.1;
        dot(x, y, "#f2ae2c", 3); dot(x - 0.3, y - 0.3, "#fff29a", 1);
      }
    });
  }

  function scene(t, ph) {
    const u = t % 12;
    const hit = u < 2 ? 1 : 0;
    const sq = 0.5 - 0.5 * Math.cos(ph * 2);
    const step = Math.round(sq * 8);
    const waist = 11 - step / 8 * 5;
    put(keep("shell" + step, () => shell(waist), 0));
    put(keep("head" + hit, () => head(hit), 0));
    const lift = u < 2 ? 0 : u < 8 ? Math.min(1, (u - 1) / 5) : Math.max(0, 1 - (u - 7) / 5);
    const hx = 36 + lift * 6, hy = 15 - lift * 4;
    part(() => {
      curve([hx, hy], [hx + 6, hy - 8], [hx + 13, hy - 1], 1.9, 2.2, stick);
      part(() => { ell(hx, hy, 3.1, 2.7, stick, 0.08); });
    });
    part(() => {
      ell(hx + 13, hy + 2, 4.3, 4.1, hand);
      for (let k = 0; k < 3; k++) part(() => { seg(hx + 11, hy - 0.4 + k * 2.1, hx + 14.4, hy - 0.8 + k * 2.3, 1.1, 1.1, hand, 0.06); }, "#4a2414");
    });
    if (u < 4) {
      for (const [dx, dy] of [[-6, -2], [-4, -6], [1, -8], [6, 4]]) {
        const x = 37 + dx - (dx < 0 ? u : -u), y = 15 + dy - u / 2;
        line(x, y, x + dx * 0.22, y + dy * 0.22, "#ffd548", 3);
        dot(x + dx * 0.45, y + dy * 0.45, "#f2ae2c", 2);
      }
    }
    if (sq > 0.5) {
      const g2 = (sq - 0.5) * 4;
      for (const s of [-1, 1]) {
        const x = cx + s * (waist + 9 - g2);
        strand([[x + s * 3, 35.6], [x, 39], [x + s * 3, 42.4]], "#55b4f0", 3);
        strand([[x + s * 6, 36.8], [x + s * 4, 39], [x + s * 6, 41.2]], "#b4ecff", 2);
      }
    }
  }

  return run(scene);
})();
return talking_drum_hi;
},
function(){
const hatching_egg_toy_hi = (() => {
  // 水でふ化する恐竜卵　12fps・48コマ
  // 設計座標は16bit版と同じ0〜68。164pxへ画素単位で描き起こす
  const S = 164, Z = S / 68, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  let T = out, BB = [S, S, -1, -1], CLIP = false;
  const post = [], pool = [], cache = new Map(), colors = new Map();

  function rgb(h) {
    let c = colors.get(h);
    if (c === undefined) {
      const n = parseInt(h.slice(1), 16);
      c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
      colors.set(h, c);
    }
    return c;
  }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感ごとの明るさの揺らぎ
  const TEX = {
    wood: (x, y) => Math.sin(y * 0.9 + vn(x * 0.035, y * 0.11) * 11) * 0.075 + (vn(x * 0.09, y * 0.8) - 0.5) * 0.12,
    woodv: (x, y) => Math.sin(x * 0.9 + vn(x * 0.11, y * 0.035) * 11) * 0.075 + (vn(x * 0.8, y * 0.09) - 0.5) * 0.12,
    cloth: (x, y) => ((x + y) % 3 === 0 ? -0.055 : 0.015) + ((x ^ y) & 1) * 0.03 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.09,
    stone: (x, y) => (vn(x * 0.11, y * 0.11) - 0.5) * 0.24 + (vn(x * 0.33, y * 0.33) - 0.5) * 0.14 + (h2(x, y) > 0.93 ? -0.11 : h2(x, y) < 0.06 ? 0.09 : 0),
    metal: (x, y) => (vn(x * 0.07, y * 0.85) - 0.5) * 0.09 + Math.sin((x * 0.9 + y * 0.4) * 0.13) * 0.09,
    fur: (x, y) => (vn(x * 0.7 + y * 0.18, y * 0.2) - 0.5) * 0.24 + (vn(x * 0.2, y * 0.2) - 0.5) * 0.08,
    fleece: (x, y) => (vn(x * 0.38, y * 0.38) - 0.5) * 0.24 + (vn(x * 0.13, y * 0.13) - 0.5) * 0.08,
    food: (x, y) => (vn(x * 0.17, y * 0.17) - 0.5) * 0.2 + (h2(x, y) > 0.93 ? 0.11 : h2(x, y) < 0.07 ? -0.1 : 0),
    paper: (x, y) => (h2(x, y) - 0.5) * 0.05 + (vn(x * 0.09, y * 0.09) - 0.5) * 0.06,
    soft: (x, y) => (vn(x * 0.16, y * 0.16) - 0.5) * 0.05,
    weave: (x, y) => ((((x / 5) | 0) + ((y / 4) | 0)) & 1 ? Math.sin((x % 5) / 4 * Math.PI) * 0.17 - 0.08 : Math.sin((y % 4) / 3 * Math.PI) * 0.17 - 0.12),
    none: () => 0
  };
  // 材質: 暗→明の色並びを14段に補間する
  function M(stops, tex, gl) {
    const src = stops.split(" ").map(h => rgb("#" + h)), r = new Uint32Array(14);
    for (let i = 0; i < 14; i++) {
      const f = i / 13 * (src.length - 1), k = Math.min(src.length - 2, f | 0), u = f - k, a = src[k], b = src[k + 1];
      const ch = s => Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * u);
      r[i] = (0xff000000 | (ch(16) << 16) | (ch(8) << 8) | ch(0)) >>> 0;
    }
    return { r, tex: TEX[tex || "soft"], gl: gl || 0 };
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function tone(m, v, x, y) {
    const k = Math.floor(v * 13 + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.85 + 0.5);
    return m.r[k < 0 ? 0 : k > 13 ? 13 : k];
  }
  // m は色文字列・材質・関数(材質か色か0を返す)のいずれか
  function shade(m, nx, ny, nz, x, y, add, lx, ly) {
    if (typeof m === "function") m = m(lx, ly, x, y);
    if (!m) return 0;
    if (typeof m === "string") return rgb(m);
    if (typeof m === "number") return m;
    let v = (-0.45 * nx - 0.55 * ny + 0.7 * nz) * 0.72 + 0.17 + add + m.tex(x, y);
    if (m.gl) {
      const s = -0.245 * nx - 0.3 * ny + 0.922 * nz;
      if (s > 0.9) v += Math.pow(s, 40) * m.gl;
    }
    return tone(m, v, x, y);
  }
  function set(x, y, c) {
    if (x < 0 || y < 0 || x >= S || y >= S || (CLIP && !T[y * S + x])) return;
    T[y * S + x] = c;
    if (x < BB[0]) BB[0] = x;
    if (y < BB[1]) BB[1] = y;
    if (x > BB[2]) BB[2] = x;
    if (y > BB[3]) BB[3] = y;
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(0, Math.floor((x0 + 0.5) * Z)), xb = Math.min(S - 1, Math.ceil((x1 + 0.5) * Z));
    const ya = Math.max(0, Math.floor((y0 + 0.5) * Z)), yb = Math.min(S - 1, Math.ceil((y1 + 0.5) * Z));
    for (let y = ya; y <= yb; y++) {
      for (let x = xa; x <= xb; x++) {
        const c = fn((x + 0.5) / Z - 0.5, (y + 0.5) / Z - 0.5, x, y);
        if (c) set(x, y, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, add) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (lx, ly, x, y) => {
      const nx = (lx - cx) / rx, ny = (ly - cy) / ry, d = nx * nx + ny * ny;
      return d > 1 ? 0 : shade(m, nx, ny, Math.sqrt(1 - d), x, y, add || 0, lx, ly);
    });
  }
  // 点列に沿った丸棒。太さは r0 から r1 へ変化
  function path(p, r0, r1, m, add) {
    const R = Math.max(r0, r1), n = p.length - 1;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    area(a - R, b - R, e + R, f + R, (lx, ly, x, y) => {
      let best = 9, bx = 0, by = 0, br = 1;
      for (let i = 0; i < n; i++) {
        const p0 = p[i], p1 = p[i + 1], dx = p1[0] - p0[0], dy = p1[1] - p0[1];
        const t = cl(((lx - p0[0]) * dx + (ly - p0[1]) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = lx - p0[0] - dx * t, py = ly - p0[1] - dy * t, r = r0 + (r1 - r0) * (i + t) / n;
        const q = (px * px + py * py) / (r * r);
        if (q < best) { best = q; bx = px; by = py; br = r; }
      }
      if (best > 1) return 0;
      const nx = bx / br, ny = by / br;
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - best)), x, y, add || 0, lx, ly);
    });
  }
  function seg(x0, y0, x1, y1, r0, r1, m, add) { path([[x0, y0], [x1, y1]], r0, r1, m, add); }
  function bez(p0, p1, p2, k) {
    const a = [];
    for (let i = 0; i <= (k || 14); i++) {
      const t = i / (k || 14), u = 1 - t;
      a.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return a;
  }
  function curve(p0, p1, p2, r0, r1, m, add) { path(bez(p0, p1, p2), r0, r1, m, add); }
  // 面取り付きの多角形
  function poly(p, m, bv, add) {
    bv = bv === undefined ? 1.1 : bv;
    let a = 99, b = 99, e = -99, f = -99;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); e = Math.max(e, q[0]); f = Math.max(f, q[1]); }
    const mx = (a + e) / 2, my = (b + f) / 2, w = e - a || 1, h = f - b || 1;
    area(a, b, e, f, (lx, ly, x, y) => {
      let inside = false, best = 1e9, ox = 0, oy = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
      }
      if (!inside) return 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], dx = p[j][0] - xi, dy = p[j][1] - yi;
        const t = cl(((lx - xi) * dx + (ly - yi) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        const px = xi + dx * t - lx, py = yi + dy * t - ly, q = px * px + py * py;
        if (q < best) { best = q; ox = px; oy = py; }
      }
      const d = Math.sqrt(best);
      let nx = 0, ny = 0;
      if (d < bv && d > 0.001) { const k = (1 - d / bv) * 0.72 / d; nx = ox * k; ny = oy * k; }
      const g = -0.13 * ((lx - mx) / w * 0.9 + (ly - my) / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(1 - nx * nx - ny * ny), x, y, g + (typeof add === "function" ? add(lx, ly) : add || 0), lx, ly);
    });
  }
  // 角丸の箱。座標の取り方は16bit版の rect と同じ
  function box(x0, y0, w, h, m, r, bv, add) {
    const cx = x0 - 0.5 + w / 2, cy = y0 - 0.5 + h / 2, hw = w / 2, hh = h / 2;
    r = Math.min(r || 0, hw, hh);
    bv = bv === undefined ? 1 : bv;
    area(cx - hw, cy - hh, cx + hw, cy + hh, (lx, ly, x, y) => {
      const dx = lx - cx, dy = ly - cy, qx = Math.abs(dx) - hw + r, qy = Math.abs(dy) - hh + r;
      const ax = qx > 0 ? qx : 0, ay = qy > 0 ? qy : 0, len = Math.sqrt(ax * ax + ay * ay);
      const sd = len + Math.min(Math.max(qx, qy), 0) - r;
      if (sd > 0) return 0;
      let nx = 0, ny = 0;
      if (-sd < bv) {
        const k = (1 + sd / bv) * 0.72;
        if (len > 0) { nx = ax / len * k * Math.sign(dx); ny = ay / len * k * Math.sign(dy); }
        else if (qx > qy) nx = k * Math.sign(dx); else ny = k * Math.sign(dy);
      }
      const g = -0.13 * (dx / w * 0.9 + dy / h * 1.1);
      return shade(m, nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), x, y, g + (add || 0), lx, ly);
    });
  }
  // 画素幅の細線
  function line(x0, y0, x1, y1, c, w) {
    const col = typeof c === "string" ? rgb(c) : c, ax = (x0 + 0.5) * Z, ay = (y0 + 0.5) * Z;
    const dx = (x1 - x0) * Z, dy = (y1 - y0) * Z, n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))) || 1;
    w = w || 1;
    for (let i = 0; i <= n; i++) {
      const x = Math.floor(ax + dx * i / n - (w - 1) / 2), y = Math.floor(ay + dy * i / n - (w - 1) / 2);
      for (let j = 0; j < w * w; j++) set(x + j % w, y + (j / w | 0), col);
    }
  }
  function strand(p, c, w) { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  function dot(x, y, c, w) { line(x, y, x, y, c, w || 2); }
  function clip(fn) { const prev = CLIP; CLIP = true; fn(); CLIP = prev; }
  function ink(c) {
    return (0xff000000 | ((34 + ((c >> 16) & 255) * 0.2) << 16) | ((12 + ((c >> 8) & 255) * 0.18) << 8) | (22 + (c & 255) * 0.21)) >>> 0;
  }
  function render(buf, fn, edge) {
    const prevT = T, prevB = BB, prevC = CLIP;
    T = buf; BB = [S, S, -1, -1]; CLIP = false;
    fn();
    const bb = BB;
    T = prevT; BB = prevB; CLIP = prevC;
    if (edge !== 0 && bb[2] >= 0) {
      const add = [];
      const xa = Math.max(1, bb[0] - 1), ya = Math.max(1, bb[1] - 1), xb = Math.min(S - 2, bb[2] + 1), yb = Math.min(S - 2, bb[3] + 1);
      for (let y = ya; y <= yb; y++) {
        for (let x = xa; x <= xb; x++) {
          const i = y * S + x;
          if (buf[i]) continue;
          const n = buf[i - S] || buf[i - 1] || buf[i + 1] || buf[i + S];
          if (n) add.push(i, edge ? rgb(edge) : ink(n));
        }
      }
      for (let k = 0; k < add.length; k += 2) buf[add[k]] = add[k + 1];
      bb[0] = xa; bb[1] = ya; bb[2] = xb; bb[3] = yb;
    }
    return { d: buf, bb };
  }
  // 層を移動(tx,ty:設計座標)・回転(a)・横伸縮(sx)して重ねる
  function put(L, tx, ty, a, ox, oy, sx) {
    const bb = L.bb;
    if (bb[2] < 0) return;
    const dx = Math.round((tx || 0) * Z), dy = Math.round((ty || 0) * Z);
    if (!a && (sx === undefined || sx === 1)) {
      for (let y = bb[1]; y <= bb[3]; y++) {
        for (let x = bb[0]; x <= bb[2]; x++) {
          const c = L.d[y * S + x];
          if (c) set(x + dx, y + dy, c);
        }
      }
      return;
    }
    const px = (ox + 0.5) * Z, py = (oy + 0.5) * Z, ca = Math.cos(a || 0), sa = Math.sin(a || 0), k = sx === undefined ? 1 : sx;
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    for (let i = 0; i < 4; i++) {
      const u = ((i & 1 ? bb[2] + 1 : bb[0]) - px) * k, v = (i & 2 ? bb[3] + 1 : bb[1]) - py;
      const X = px + dx + u * ca - v * sa, Y = py + dy + u * sa + v * ca;
      l = Math.min(l, X); r = Math.max(r, X); t = Math.min(t, Y); b = Math.max(b, Y);
    }
    for (let y = Math.floor(t); y <= Math.ceil(b); y++) {
      for (let x = Math.floor(l); x <= Math.ceil(r); x++) {
        const u = x + 0.5 - px - dx, v = y + 0.5 - py - dy;
        const qx = Math.floor(px + (u * ca + v * sa) / k), qy = Math.floor(py - u * sa + v * ca);
        if (qx < bb[0] || qy < bb[1] || qx > bb[2] || qy > bb[3]) continue;
        const c = L.d[qy * S + qx];
        if (c) set(x, y, c);
      }
    }
  }
  // 一時的な層に描いて縁取りし、そのまま重ねる
  function part(fn, edge) {
    const buf = pool.pop() || new Uint32Array(S * S);
    const L = render(buf, fn, edge);
    put(L);
    for (let y = L.bb[1]; y <= L.bb[3]; y++) buf.fill(0, y * S + L.bb[0], y * S + L.bb[2] + 1);
    pool.push(buf);
  }
  // 動かない形は一度だけ描いて使い回す
  function keep(key, fn, edge) {
    let L = cache.get(key);
    if (!L) { L = render(new Uint32Array(S * S), fn, edge); cache.set(key, L); }
    return L;
  }
  function spark(x, y, r, c, core) { post.push([Math.round((x + 0.5) * Z), Math.round((y + 0.5) * Z), Math.round(r * Z), rgb(c || "#ffe27a"), rgb(core || "#ffffff")]); }
  function drawSpark(s) {
    const [x, y, r, c, w] = s;
    for (let k = -r; k <= r; k++) {
      const col = Math.abs(k) <= r * 0.55 ? w : c;
      set(x + k, y, col); set(x, y + k, col);
    }
    for (let k = 1; k <= r / 3 + 0.5; k++) for (const [i, j] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) set(x + i * k, y + j * k, c);
    for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) set(x + i, y + j, w);
  }
  function run(scene) {
    return function(frame = 0) {
      out.fill(0);
      T = out; CLIP = false; BB = [S, S, -1, -1];
      post.length = 0;
      const t = ((frame % N) + N) % N;
      scene(t, t * TAU / N);
      post.forEach(drawSpark);
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  const glass = M("5c6484 8893b6 bcc8e4 dfeafa ffffff", "soft", 0.5);
  const water = M("18285e 2447a0 2f78d4 55b4f0 8ad4fa c8f2ff", "soft");
  const shell = M("8a7a5c b8a882 ddd0a8 f4ecc8 fffaea ffffff", "paper", 0.3);
  const spot = M("0e3226 1f6a3a 349a45 62c653 b0ee72", "soft", 0.3);
  const dino = M("12402f 1f6a3a 2e8a42 4cb44c 78d058 aeee7c", "soft", 0.25);
  const belly = M("62903c 9cc454 d0e878 f0f8a8", "soft");
  const orange = M("7a2a14 b4491a e8741f ff9c32 ffc766", "soft", 0.3);
  const pebbleA = M("5a4630 95784c c4ac84 e8d8b0 fff6dc", "stone", 0.2);
  const pebbleB = M("3f1f1c 6b3422 95512c bd7a3e dea562", "stone", 0.2);
  const cx = 34;

  const eggW = y => {
    const k = (y - 43) / 16;
    return k * k >= 1 ? 0 : 14.5 * Math.sqrt(1 - k * k) * (1 + k * 0.14);
  };
  const zig = x => {
    const q = x - cx + 40, i = Math.floor(q / 4), f = q / 4 - i;
    return i % 2 ? 43 - f * 4 : 39 + f * 4;
  };
  function shellHalf(upper) {
    return keep(upper ? "su" : "sl", () => {
      part(() => {
        area(cx - 17, 26, cx + 17, 60, (lx, ly, x, y) => {
          const w = eggW(ly);
          if (!w || Math.abs(lx - cx) > w) return 0;
          const z = zig(lx);
          if (upper ? ly > z : ly <= z) return 0;
          const nx = (lx - cx) / 15, ny = (ly - 43) / 16.4;
          const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
          const wob = (vn(x * 0.2, y * 0.2) - 0.5) * 1.4;
          const marked = [[-7, 33, 2.6], [5, 31, 2], [8, 47, 3], [-5, 52, 2.4], [-10, 44, 1.8], [2, 55, 1.6], [0, 37, 1.5], [11, 39, 1.2], [-1, 46.6, 1]].some(p => Math.hypot(lx - cx - p[0], ly - p[1]) < p[2] + wob * 0.5);
          return shade(marked ? spot : shell, nx, ny, nz, x, y, marked ? 0 : 0.1 - (Math.abs(ly - z) < 0.8 ? 0.2 : 0));
        });
      });
    }, 0);
  }
  function baby(blink) {
    const hy = 34;
    return keep("dino" + blink, () => {
      part(() => {
        for (const [x, y] of [[cx + 8, hy - 7], [cx + 11, hy - 2]]) part(() => { poly([[x - 3, y - 1], [x + 3.2, y - 3.2], [x + 1, y + 3]], orange, 1.1); });
        part(() => { ell(cx, hy + 8, 8.2, 7.2, dino); ell(cx, hy + 9, 4.6, 5, belly); });
        part(() => {
          ell(cx, hy, 11.2, 9.2, dino);
          ell(cx, hy + 4, 7.2, 4.6, dino, 0.1);
          for (const [dx, dy] of [[-7, -5], [-4, -7], [7, -4], [9, 0], [-9, -1]]) ell(cx + dx, hy + dy, 1, 0.8, "#2e8a42");
        });
        for (const x of [cx - 7, cx + 3]) {
          if (blink) strand(bez([x - 0.4, hy], [x + 1.6, hy + 2], [x + 3.6, hy], 8), "#0e3226", 2);
          else {
            part(() => { ell(x + 1.6, hy - 0.6, 2.6, 3, "#ffffff"); }, "#12402f");
            ell(x + 1.9, hy - 0.2, 1.7, 2.1, "#17101c");
            dot(x + 1.2, hy - 1.4, "#ffffff", 3);
            dot(x + 2.8, hy + 1, "#55b4f0", 2);
          }
        }
        dot(cx - 2, hy + 3, "#12402f", 3); dot(cx + 2, hy + 3, "#12402f", 3);
        box(cx - 3, hy + 5, 7, 2.2, "#6e0f1e", 1.1);
        for (const dx of [-2, 2]) poly([[cx + dx - 0.8, hy + 4.6], [cx + dx + 0.8, hy + 4.6], [cx + dx, hy + 6.2]], "#ffffff", 0);
        ell(cx - 8.2, hy + 3, 1.9, 1.3, "#ff9ab4"); ell(cx + 8.2, hy + 3, 1.9, 1.3, "#ff9ab4");
      });
    }, 0);
  }
  function tank() {
    part(() => {
      ell(cx, 37, 28.2, 25.2, glass, -0.02);
      box(cx - 19, 10, 39, 6, glass, 1, 1.2);
    }, "#2f3350");
    area(8, 20, 60, 61, (lx, ly, x, y) => {
      const nx = (lx - cx) / 26, ny = (ly - 37) / 23, d = nx * nx + ny * ny;
      if (d > 1 || ly < 21) return 0;
      const ray = Math.sin((lx + ly * 0.35) * 0.55) > 0.82 && ly < 40 ? 0.1 : 0;
      return tone(water, 0.88 - (ly - 21) / 40 * 0.55 - nx * 0.1 - (d > 0.82 ? 0.16 : 0) + ray + (vn(x * 0.06, y * 0.1) - 0.5) * 0.1, x, y);
    });
    for (const [x, y, r, m] of [[16, 55, 3.4, pebbleA], [23, 58, 3, pebbleB], [45, 58, 3.4, pebbleA], [52, 54, 3, pebbleB], [34, 60, 3, pebbleA], [28, 60, 2, pebbleB], [40, 60.4, 2, pebbleB]]) {
      part(() => { ell(x, y, r, r * 0.75, m); });
    }
  }
  function rimShine() {
    part(() => {
      box(cx - 21, 10, 43, 4.2, glass, 2, 1.4, 0.04);
      line(cx - 20, 10.4, cx + 20, 10.4, "#ffffff", 2);
    }, "#2f3350");
    strand(bez([13, 27], [7.6, 36], [11, 46]), "#ffffff", 3);
    strand(bez([12, 47], [13, 49], [15, 51]), "#ffffff", 2);
    strand(bez([57, 44], [55, 50], [50, 55]), "#c8f2ff", 2);
  }

  function scene(t, ph) {
    const u = (t + 22) % 48;
    const rise = u < 14 ? 0 : u < 22 ? (u - 14) / 8 : u < 38 ? 1 : u < 46 ? 1 - (u - 38) / 8 : 0;
    const crack = u < 4 ? 0 : u < 14 ? (u - 4) / 10 : 1;
    put(keep("tank", tank, 0));
    for (let x = 10; x <= 58; x += 0.42) {
      const y = 21 + Math.sin(x * 0.5 + ph * 2) * 0.8;
      line(x, y - 0.5, x, y + 0.3, "#ffffff", 1);
      line(x, y + 0.8, x, y + 1.4, "#c8f2ff", 1);
    }
    const dy = rise * 15;
    if (rise > 0) {
      ell(cx, 41, 13.6, 3.6, "#241012");
      put(baby(u >= 30 && u < 32 ? 1 : 0), 0, 45 - rise * 14 - 34);
    }
    put(shellHalf(false));
    if (rise > 0) {
      for (const x of [cx - 9, cx + 9]) part(() => {
        ell(x, 41, 3.1, 2.7, dino, 0.06);
        for (const k of [-1.4, 0, 1.4]) dot(x + k, 42.6, "#f0f8a8", 2);
      });
      put(shellHalf(true), 0, -(dy + (rise > 0.5 ? 1 : 0)), rise * 0.22, cx, 40);
    } else {
      put(shellHalf(true));
      if (crack > 0) {
        const n = crack * 27;
        const pts = [], alt = [];
        for (let x = cx - n / 2; x <= cx + n / 2; x += 1) {
          if (Math.abs(x - cx) < eggW(zig(x)) - 0.5) pts.push([x, zig(x)]);
        }
        strand(pts, "#4a3a28", 2);
        strand(pts.map(p => [p[0], p[1] + 0.8]), "#ffffff", 1);
        if (crack > 0.5) { strand([[cx - 2, zig(cx - 2)], [cx - 3, 36], [cx - 1.6, 34]], "#4a3a28", 1); strand([[cx + 6, zig(cx + 6)], [cx + 7.4, 46], [cx + 6, 48]], "#4a3a28", 1); }
      }
    }
    put(keep("rim", rimShine, 0));
    for (let i = 0; i < 9; i++) {
      const k = ((t + i * 16 / 3) % 16) / 16;
      const x = [13, 18, 52, 56, 15, 50, 22, 47, 54][i] + Math.sin(k * 8 + i) * 1.5;
      const y = 56 - (i % 3) * 5 - k * 24;
      if (y < 24) continue;
      const r = 1 + (i % 3 === 0 ? 0.6 : 0.2);
      area(x - r, y - r, x + r, y + r, (lx, ly) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        return d > 1 ? 0 : d > 0.5 ? rgb("#c8f2ff") : rgb("#55b4f0");
      });
      dot(x - 0.4, y - 0.4, "#ffffff", 2);
    }
  }

  return run(scene);
})();
return hatching_egg_toy_hi;
}
]);
