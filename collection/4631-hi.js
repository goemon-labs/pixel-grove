window.pixelBatch("4631-hi",[
function(){
const ibex_hi = (() => {
  // アイベックス　12fps・48コマ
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

  const rockA = M("2f3350 3b3f5c 5c6484 8893b6 bcc8e4", "stone");
  const rockB = M("252a44 2f3350 45496a 6a7296 98a2c4", "stone");
  const rockC = M("3b3f5c 5c6484 8893b6 bcc8e4 e2ecfa", "stone");
  const hide = M("3f1f1c 6b3422 95512c bd7a3e dea562 f0c488", "fur");
  const hideD = M("2a1210 3f1f1c 6b3422 95512c bd7a3e", "fur");
  const cream = M("95703c c4ac84 e8d8b0 fff0da ffffff", "fur");
  const horn = M("5a3a28 95714c c4ac84 e8d8b0 fffaf0", "woodv", 0.2);
  const hornB = M("3f2818 6b4a30 95714c c4ac84 e8d8b0", "woodv");
  const hoof = M("17101c 251728 3f1f1c 6b3422 95512c", "soft", 0.4);

  function rocks() {
    part(() => {
      poly([[7, 61.4], [12, 55], [17, 53], [22, 50], [30, 52], [38, 49], [43, 51], [50, 50], [55, 55], [60.6, 61.4]], rockA, 1.5);
      poly([[7, 61.4], [12, 55], [17, 53], [22, 50], [30, 52], [28, 61.4]], rockA, 1.2, 0.1);
      poly([[38, 49], [43, 51], [50, 50], [46, 57], [34, 61.4], [36, 55]], rockB, 1.2);
      poly([[22, 50], [30, 52], [38, 49], [36, 54.4], [26, 55]], rockC, 1);
      for (const p of [[[17, 54], [15.6, 57], [14, 61]], [[30, 53], [31, 57], [33, 61]], [[50, 51], [50.6, 56], [52, 61]], [[43, 52], [41, 55], [42, 57]], [[11, 58], [15, 59]]]) {
        strand(p, "#2f3350", 1);
        strand(p.map(q => [q[0] + 0.5, q[1]]), "#bcc8e4", 1);
      }
      dot(20, 58, "#62c653", 3); dot(21, 58.6, "#349a45", 3); dot(48, 59, "#349a45", 3); dot(47, 58.4, "#62c653", 2);
    });
  }
  function hornShape(dx, dy, nod, back) {
    part(() => {
      const p0 = [46 + dx, 21 + dy], p1 = [41 + dx - nod, 4.6 + dy], p2 = [18 + dx - nod, 15 + dy + nod];
      curve(p0, p1, p2, 3.6, 0.8, back ? hornB : horn);
      for (let k = 1; k < 9; k++) {
        const s = k / 10, q = 1 - s;
        const px = q * q * p0[0] + 2 * q * s * p1[0] + s * s * p2[0];
        const py = q * q * p0[1] + 2 * q * s * p1[1] + s * s * p2[1];
        part(() => { ell(px, py - 1.5, 2.5 - s * 1.5, 2.3 - s * 1.3, back ? hornB : horn, 0.04); }, back ? "#5a3a28" : "#7a5a3c");
      }
      strand(bez([p0[0] - 1, p0[1] - 1], [p1[0], p1[1] + 1.4], p2), back ? "#c4ac84" : "#fffaf0", 1);
    });
  }
  function leg(x, hy, fx, fy, m) {
    part(() => {
      const kx = (x + fx) / 2 + 1, ky = (hy + fy) / 2 + 1;
      seg(x, hy, kx, ky, 3.1, 1.9, m);
      seg(kx, ky, fx, fy - 2, 1.9, 1.45, m, -0.08);
      ell(kx, ky, 2, 1.9, m, -0.02);
      poly([[fx - 1.8, fy - 2.6], [fx + 1.4, fy - 2.6], [fx + 2.7, fy + 0.7], [fx - 2.6, fy + 0.7]], hoof, 0.8);
      line(fx + 0.1, fy - 1, fx + 0.2, fy + 0.6, "#17101c", 1);
    });
  }

  function scene(t, ph) {
    const u = t % 24;
    const hop = u < 12 ? Math.round(Math.sin(u / 12 * Math.PI) * 4) : 0;
    const nod = Math.round(Math.sin(ph * 2) * 1.5);
    put(keep("rocks", rocks, 0));
    const y = -hop;
    hornShape(4, 1 + y, nod, true);
    const tuck = hop > 1 ? 3 : 0;
    leg(22, 37 + y, 24 + tuck, 52 + y - tuck, hideD);
    leg(40, 39 + y, 43 - tuck, 51 + y - tuck, hideD);
    put(keep("body", () => {
      part(() => {
        seg(16, 31, 12.6, 25.4, 2.4, 0.8, hideD);
        ell(29, 36, 15.2, 10.2, hide);
        ell(38, 34, 10, 10.6, hide, 0.02);
        clip(() => {
          ell(30, 44.4, 11, 3.8, cream, -0.06);
          curve([16, 30], [28, 25], [40, 26], 1.1, 0.9, hideD);
          for (let i = 0; i < 40; i++) {
            const x = 17 + (i * 37 % 29), yy = 29 + (i * 23 % 14);
            line(x, yy, x - 1, yy + 1.4, i % 3 ? "#95512c" : "#dea562", 1);
          }
          curve([21, 31], [27, 34], [22, 44], 0.3, 0.3, "#6b3422");
        });
      });
    }, 0), 0, y);
    leg(18, 38 + y, 17 + tuck, 53 + y - tuck, hide);
    leg(37, 40 + y, 36 - tuck, 52 + y - tuck, hide);
    put(keep("head" + (u < 12 ? 0 : 1), () => {
      part(() => {
        poly([[36, 29], [45, 20], [52, 25], [48, 38], [40, 40.4]], hide, 2.6, 0.02);
        ell(49, 25, 7.6, 6.6, hide);
        ell(55, 29, 6.2, 4.4, hide, 0.06);
        ell(57.2, 30.2, 3.6, 2.8, cream);
        clip(() => {
          line(48, 27, 55, 30, "#6b3422", 2);
          for (let i = 0; i < 14; i++) line(39 + i % 5 * 2, 29 + i * 0.7, 38 + i % 5 * 2, 31 + i * 0.7, "#dea562", 1);
        });
      });
      dot(59.4, 29, "#3f1f1c", 3);
      strand([[55.6, 32], [57, 32.4], [59, 31.4]], "#6b3422", 1);
      part(() => { seg(44, 22.4, 38.4, 25.4, 2.1, 0.7, hide, 0.08); line(43.4, 23.2, 40.4, 24.8, "#e0987a", 2); });
    }, 0), 0, y);
    part(() => { poly([[51.4, 32 + y], [56.4, 33 + y], [54.6, 36 + y], [53 + nod * 0.4, 39.6 + y + nod], [52.4, 35 + y]], hideD, 1); line(53.4, 34 + y, 53 + nod * 0.3, 37.6 + y + nod, "#bd7a3e", 1); });
    hornShape(0, y, nod, false);
    if (t % 24 === 20 || t % 24 === 21) line(49.6, 25 + y, 52.4, 25 + y, "#251728", 2);
    else {
      part(() => { ell(51, 24 + y, 1.8, 1.7, "#ffd548"); });
      box(50.6, 23.6 + y, 1.8, 1.6, "#251728");
      dot(50.6, 23.4 + y, "#ffffff", 2);
    }
    line(49.6, 22 + y, 53, 22.6 + y, "#3f1f1c", 2);
    if (u >= 11 && u < 17) {
      for (const [x, s] of [[13, -1], [27, 1], [47, 1]]) {
        const k = u - 11;
        part(() => { ell(x + s * k * 1.1, 52.4 - k / 2, 1.8 - k * 0.2, 1.4 - k * 0.15, cream, 0.1); }, "#c4ac84");
      }
    }
  }

  return run(scene);
})();
return ibex_hi;
},
function(){
const jiangshi_hi = (() => {
  // 跳ねる僵尸キョンシー　12fps・48コマ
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

  const robe = M("12183c 18285e 22387c 2f4a9c 4468c0 6c94e0", "cloth");
  const robeD = M("0e1230 141c48 18285e 243a78 34509c", "cloth");
  const apron = M("1c1038 2a1c4e 4a3180 6448a0 8a6cc4", "cloth");
  const red = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff7a62", "cloth", 0.2);
  const gold = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.3);
  const pale = M("56648c 7c8cb4 a2b4d4 c6d6ec e4eefa ffffff", "soft");
  const black = M("0c0a14 17101c 2f3350 3b3f5c 5c6484", "cloth", 0.2);
  const hair = M("0c0a14 17101c 2a1c4e 4a3180", "fur");
  const paper = M("c07e1c f2ae2c ffd548 ffe77a fff29a fffbd0", "paper");

  function hand(x, y, curl) {
    part(() => {
      ell(x, y, 3.6, 3.1, pale);
      for (let k = 0; k < 3; k++) {
        seg(x + k * 2.1 - 0.4, y + 1, x + 0.6 + k * 2.1, y + 5 - curl, 0.95, 0.6, pale, -0.04 * k);
        line(x + 0.6 + k * 2.1, y + 5 - curl, x + 1 + k * 2.1, y + 6 - curl, "#2a1c4e", 2);
      }
      line(x - 1.6, y - 1, x + 1.6, y - 1.6, "#e4eefa", 1);
    });
  }
  function arm(dx, dy, m, dark, curl) {
    part(() => {
      poly([[32 + dx, 36 + dy], [50.4 + dx, 37 + dy], [51.4 + dx, 46 + dy], [44 + dx, 45 + dy], [33 + dx, 44.4 + dy]], m, 2.2);
      line(34 + dx, 40.6 + dy, 47 + dx, 41.6 + dy, m.r[2], 1);
      line(36 + dx, 40 + dy, 45 + dx, 40.6 + dy, m.r[11], 1);
      line(38 + dx, 43 + dy, 47 + dx, 43.6 + dy, m.r[3], 1);
      box(48 + dx, 37 + dy, 3.4, 9.4, dark ? M_cuffD : gold, 0.6, 0.9);
      for (let y = 38; y < 46; y += 2) dot(49.4 + dx, y + dy, dark ? "#c07e1c" : "#a3162a", 2);
    });
    hand(54 + dx, 40 + dy, curl);
  }
  const M_cuffD = M("4a300a 7a4a12 a86c18 c07e1c d89a2c", "metal");

  function upper() {
    // 胴と前掛け
    part(() => {
      poly([[22, 35], [39, 35], [42, 56], [18, 56]], (lx) => lx < 36 ? robe : robeD, 2.4);
      poly([[24, 45], [36, 45], [38, 56], [22, 56]], apron, 1.4);
      line(27, 47, 25.4, 55, "#8a6cc4", 1);
      line(33, 47, 35, 55, "#2a1c4e", 1);
      box(20, 44, 21, 3.2, red, 0.8, 1.1);
      for (let x = 22; x < 40; x += 3) dot(x, 45, "#ffd548", 2);
      part(() => { ell(30, 40.4, 4.2, 3.8, gold); ell(30, 40.4, 2.6, 2.4, red); });
      strand([[28.6, 40.4], [30, 39], [31.4, 40.4], [30, 41.8], [28.6, 40.4]], "#ffd548", 1);
      seg(23, 35, 30, 37.4, 1.2, 1.2, gold); seg(38, 35, 30, 37.4, 1.2, 1.2, gold, -0.06);
      for (const x of [24, 36]) strand(bez([x - 1, 38], [x + 1, 42], [x, 44]), "#6c94e0", 1);
    });
    // 顔
    part(() => {
      ell(30, 26, 11.6, 10.6, pale);
      part(() => { ell(19, 27.4, 2.3, 3.1, pale, -0.06); ell(19.2, 27.6, 1, 1.6, "#7c8cb4"); });
      for (const x of [23, 34]) {
        ell(x + 2, 25.6, 3.2, 2.6, "#2a1c4e");
        ell(x + 2.2, 25.8, 1.9, 1.7, "#ffd548");
        ell(x + 2.4, 25.9, 0.9, 1.1, "#a3162a");
        dot(x + 1.4, 25, "#ffffff", 2);
        seg(x - 1, 21.6 + (x < 30 ? -0.8 : 0.8), x + 4.4, 22 + (x < 30 ? 0.8 : -0.8), 0.6, 0.45, hair);
        line(x, 29, x + 4, 29.2, "#7c8cb4", 1);
      }
      ell(21.8, 30.6, 2.3, 1.3, "#ff9ab4"); ell(39.2, 30.6, 2.3, 1.3, "#ff9ab4");
      box(26.6, 31, 7.6, 2.4, "#6e0f1e", 1);
      for (const x of [27.8, 32.6]) poly([[x - 0.9, 31], [x + 0.9, 31], [x, 34]], "#ffffff", 0);
      line(29, 32.6, 31.6, 32.6, "#d02432", 2);
      strand([[29.4, 28.4], [30, 29], [30.8, 28.6]], "#56648c", 1);
    });
    // 丸帽
    part(() => {
      ell(30, 15.6, 10.2, 5.8, black);
      for (let x = 23; x <= 37; x += 3.5) strand(bez([30, 10], [x, 12], [x * 1.3 - 9, 18]), "#3b3f5c", 1);
    });
    part(() => {
      poly([[15, 16.2], [20, 13], [40, 13], [45, 16.2], [42, 20.4], [18, 20.4]], black, 1.8, 0.04);
      box(18, 17, 25, 1.6, red, 0.4, 0.5);
      for (let x = 20; x < 42; x += 3) dot(x, 17.3, "#ffd548", 2);
      line(17, 15.4, 43, 15.4, "#5c6484", 1);
    });
    part(() => { ell(30, 10, 2.8, 2.8, red); });
    dot(29.2, 9, "#ffffff", 2);
  }

  function scene(t, ph) {
    const u = t % 24;
    const air = u < 16 ? Math.sin(u / 16 * Math.PI) : 0;
    const y = -Math.round(air * 4);
    const squash = u >= 17 && u < 20 ? 2 : u >= 20 && u < 22 ? 1 : 0;
    const by = y + squash;
    const sh = 14 - air * 5;
    ell(30, 61.6, sh, 1.5, "#2a1c4e");
    ell(30, 61.6, sh * 0.6, 0.8, "#17101c");
    const curl = air > 0.5 ? 1 : 0;
    arm(3, by - 5, robeD, true, curl);
    put(keep("feet", () => {
      for (const x of [22, 34]) part(() => {
        box(x, 55, 7, 6.6, black, 1.4, 1.4);
        box(x, 58.6, 10.4, 3.4, black, 1.6, 1.4, 0.04);
        box(x, 61, 10.4, 1.2, "#e2ecfa", 0.4);
        line(x + 1, 56, x + 1, 58.6, "#8893b6", 1);
        line(x + 2, 59, x + 7, 59, "#5c6484", 1);
      });
    }, 0), 0, y);
    // 長衣のすそ
    part(() => {
      poly([[21, 45 + by], [40, 45 + by], [43.4, 57.4 + y], [16.6, 57.4 + y]], robe, 2);
      poly([[24, 45 + by], [36, 45 + by], [38, 57.4 + y], [22, 57.4 + y]], apron, 1.4);
      line(30, 47 + by, 30, 56 + y, "#2a1c4e", 1);
      box(17, 54 + y, 27, 1.2, gold, 0, 0.4);
      for (let x = 18; x < 43; x += 4) {
        strand(bez([x - 0.4, 57 + y], [x + 1, 54.4 + y], [x + 2.6, 57 + y], 6), "#55b4f0", 2);
        dot(x + 2.6, 56.4 + y, "#d02432", 2);
      }
    });
    put(keep("upper", upper, 0), 0, by);
    // 黄色の無地の札
    const flap = air * 4 + Math.sin(ph * 4);
    part(() => {
      poly([[27.6, 17 + by], [34.4, 17 + by], [34.4 + flap, 29.4 + by - flap / 2], [27.6 + flap, 29.4 + by - flap / 2]], paper, 0.8, 0.04);
      line(28.6, 19 + by, 28.6 + flap * 0.8, 27.6 + by - flap * 0.4, "#fff29a", 1);
      line(33.4, 19 + by, 33.4 + flap * 0.8, 27.6 + by - flap * 0.4, "#c07e1c", 1);
      box(28.4, 17.6 + by, 6.2, 1.4, red, 0, 0.3);
    }, "#7a4a12");
    arm(0, by, robe, false, curl);
    if (u >= 16 && u < 21) {
      for (const s of [-1, 1]) {
        const d = 14 + (u - 16) * 1.5;
        part(() => {
          ell(30 + s * d, 60.6, 2.2 - (u - 16) * 0.3, 1.7 - (u - 16) * 0.22, "#c6d6ec");
          ell(30 + s * (d + 2.4), 58.6, 1.2, 1, "#eef4ff");
        }, "#7c8cb4");
      }
    }
  }

  return run(scene);
})();
return jiangshi_hi;
},
function(){
const animal_onesie_hi = (() => {
  // 着ぐるみパジャマ　12fps・48コマ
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

  const fur = M("12402f 1f6a3a 2e8a42 45ad4c 6ccc58 a4e872", "fleece");
  const furD = M("0e3226 12402f 1f6a3a 2e8a42 45ad4c", "fleece");
  const belly = M("95784c c4ac84 e8d8b0 fff0da fffaf0", "fleece");
  const spikeM = M("a86c18 e8941f ffc23c ffdf66 fff29a", "fleece");
  const pink = M("a82a6c df4a88 ff7faa ffc0d4", "fleece");
  const lining = M("17101c 251c3c 3a2a62 4a3180", "cloth");
  const claw = M("c4ac84 fff0da ffffff", "soft", 0.3);

  function spike(x, y, a, r) {
    part(() => {
      const c = Math.cos(a), s = Math.sin(a);
      poly([[x - s * r, y + c * r], [x + c * r * 1.4 - s * r * 0.25, y + s * r * 1.4 + c * r * 0.25], [x + c * r * 1.75, y + s * r * 1.75], [x + s * r, y - c * r]], spikeM, 1.2);
      line(x, y, x + c * r * 1.3, y + s * r * 1.3, "#fff29a", 1);
    });
  }
  function stitches(pts, col) {
    for (let i = 1; i < pts.length; i += 2) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], col, 1);
  }
  function body() {
    part(() => {
      seg(24, 46, 21, 57, 7, 5.6, fur, -0.02); seg(38, 46, 41, 57, 7, 5.6, fur, -0.1);
      ell(30.5, 42, 13.6, 14, fur);
    });
    for (const x of [20, 41]) {
      part(() => {
        ell(x, 57.4, 7.6, 4.6, fur, 0.03);
        ell(x, 59, 3, 1.8, pink, -0.05);
        for (let k = -1; k <= 1; k++) ell(x + k * 4, 60.2 - (k ? 0.6 : 0), 1.3, 1.2, claw);
      });
    }
    part(() => {
      ell(30.5, 45, 8.2, 10.2, belly);
      clip(() => {
        for (let y = 41; y < 55; y += 3.4) {
          strand(bez([22, y - 1], [30.5, y + 2], [39, y - 1]), "#c4ac84", 1);
          strand(bez([22, y - 0.4], [30.5, y + 2.6], [39, y - 0.4]), "#fffaf0", 1);
        }
      });
    }, "#1f6a3a");
    // 前ファスナー
    line(30.5, 34, 30.5, 40.6, "#12402f", 3);
    for (let y = 34.4; y < 40; y += 1.1) dot(30.5, y, "#bcc8e4", 1);
    part(() => { ell(30.6, 40.8, 1.1, 1.4, M("7a4a12 c07e1c ffd548 fff29a", "metal", 0.4)); });
    stitches(bez([18, 34], [15, 44], [20, 52], 16), "#a4e872");
    stitches(bez([43, 34], [46, 44], [41, 52], 16), "#12402f");
  }
  function hood() {
    for (const x of [17, 44]) {
      part(() => { ell(x, 11, 6.2, 6.2, fur); ell(x, 11, 3.2, 3.2, pink, -0.04); });
    }
    spike(30.5, 10, -Math.PI / 2, 3.5); spike(24, 11, -1.95, 2.6); spike(37, 11, -1.19, 2.6);
    part(() => {
      ell(30.5, 22, 16.6, 14.2, fur);
      clip(() => { stitches(bez([17, 24], [20, 9], [30.5, 9], 18), "#a4e872"); });
    });
    part(() => {
      ell(30.5, 26, 10.8, 8.8, belly);
      ell(30.5, 27, 8.6, 7.2, lining);
    }, "#12402f");
    for (let k = 0; k < 4; k++) {
      const x = 24 + k * 4.4, y = 19.4 + (k === 0 || k === 3 ? 1.5 : 0);
      part(() => { poly([[x - 1.6, y - 0.4], [x + 1.6, y - 0.4], [x, y + 3.6]], claw, 0.6, 0.1); }, "#95784c");
    }
    for (const x of [22, 36]) {
      part(() => { box(x - 0.2, 10.6, 4.4, 5.4, claw, 2, 1.2, 0.1); }, "#12402f");
      box(x + 0.9, 11.8, 3, 4, "#17101c", 1.4);
      dot(x + 1.3, 12.4, "#ffffff", 3);
      dot(x + 3, 14.4, "#7250b4", 2);
    }
    dot(29, 16.4, "#12402f", 3); dot(32.4, 16.4, "#12402f", 3);
    for (const x of [19.4, 41.6]) ell(x, 19, 1.8, 1.2, "#ff9ab4");
  }

  function scene(t, ph) {
    const wag = Math.sin(ph * 2);
    const bob = Math.round(Math.max(0, Math.sin(ph * 4)));
    spike(45, 14 - bob, -0.6, 3.5); spike(48, 22 - bob, 0, 3.5);
    const tx = 57 + wag * 3, ty = 43 - wag * 5;
    spike(48, 47, -1.3 - wag * 0.2, 3); spike(53, 46 - wag * 2, -1.1 - wag * 0.3, 2.8);
    part(() => {
      curve([40, 50], [52, 56], [tx, ty], 6.5, 1.8, fur);
      strand(bez([41, 53], [52, 59], [tx, ty + 1]), "#1f6a3a", 1);
    });
    part(() => {
      seg(20, 36, 9, 46 + bob, 5.6, 4.5, fur, 0.02);
      seg(41, 36, 51, 44 - bob, 5.6, 4.5, fur, -0.08);
      for (const [x, y] of [[9, 47 + bob], [51, 45 - bob]]) {
        part(() => { ell(x, y, 4.6, 4.1, fur, 0.03); ell(x, y + 0.8, 2, 1.6, pink); });
        for (let k = -1; k <= 1; k++) dot(x + k * 2.2, y - 1.6 + Math.abs(k) * 0.6, "#ffc0d4", 3);
      }
    });
    put(keep("body", body, 0));
    put(keep("hood", hood, 0), 0, -bob);
    // フードのひも
    for (const [x0, x1] of [[27, 25], [34, 36]]) {
      part(() => {
        curve([x0, 34 - bob], [x0 - 1, 37], [x1, 40], 0.5, 0.5, belly);
        ell(x1, 41, 1.7, 1.7, belly, 0.08);
      }, "#1f6a3a");
    }
  }

  return run(scene);
})();
return animal_onesie_hi;
},
function(){
const galette_des_rois_hi = (() => {
  // 王様のパイ菓子　12fps・48コマ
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

  const crust = M("5c2408 8a3c0c b45c12 d8801c f0a62c ffc84c ffe08a", "food", 0.45);
  const rim = M("4a1c08 7a2a14 a84414 cc661a e88a26 ffb448", "food", 0.3);
  const cream = M("a86c18 d89a34 f2bc52 ffd878 ffeaa6 fff6d0", "food");
  const gold = M("6a3c0a 9a640f c8901c f2b82c ffd548 ffee8a fffbd0", "metal", 0.4);
  const ruby = M("4a0a16 8a1222 d02432 ff6a58 ffc0b0", "soft", 0.6);
  const sapph = M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "soft", 0.6);
  const emer = M("12402f 1f6a3a 349a45 62c653 c0f59a", "soft", 0.6);
  const china = M("8893b6 bcc8e4 eef4ff ffffff", "soft", 0.5);
  const blueC = M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "soft", 0.4);
  const flesh = M("b86a55 e0987a f6c09a ffdcb8 fff0da", "soft", 0.3);
  const cx = 31, cy = 34, RX = 26, RY = 15, TH = 9, A0 = 0.35, A1 = 1.35;

  const norm = (x, y) => Math.hypot((x - cx) / RX, (y - cy) / RY);
  const inCut = (x, y) => { const a = Math.atan2((y - cy) / RY, (x - cx) / RX); return a > A0 && a < A1; };
  function pie(slice) {
    const has = (x, y) => norm(x, y) <= 1 && inCut(x, y) === slice;
    part(() => {
      area(cx - RX, cy - RY, cx + RX, cy + RY + TH, (lx, ly, x, y) => {
        if (has(lx, ly)) {
          const r = norm(lx, ly), a = Math.atan2((ly - cy) / RY, (lx - cx) / RX);
          const nx = (lx - cx) / RX, ny = (ly - cy) / RY;
          if (r > 0.83) {
            const scal = Math.sin(a * 26);
            return shade(rim, nx * 0.7, ny * 0.7, 0.7, x, y, scal * 0.14);
          }
          const g = -(nx + ny) * 0.1 + (1 - r) * 0.05;
          // 葉脈模様の切り込み
          const leaf = (a * 8 / TAU + 100) % 1;
          const side = Math.abs(leaf - 0.5) * 2;
          let add = g;
          if (side < 0.1 && r > 0.3) add -= 0.3;
          else {
            const chevron = ((r * 8 + side * 2.4) % 1 + 1) % 1;
            if (chevron < 0.2 && r > 0.34 && side < 0.82) add -= 0.24;
            else if (chevron < 0.4 && r > 0.34 && side < 0.82) add += 0.1;
          }
          if (r > 0.79) add -= 0.22;
          return shade(crust, nx * 0.35, ny * 0.35, 0.92, x, y, add);
        }
        for (let k = 1; k <= TH * 2; k++) {
          const q = k / 2;
          if (has(lx, ly - q)) {
            const nx = (lx - cx) / RX;
            const flake = Math.sin(q * 3.6 + vn(x * 0.09, y * 0.2) * 4);
            const m = q < 2.4 ? rim : q > 3.4 && q < 7 ? cream : crust;
            return shade(m, nx * 0.8, 0.2, Math.sqrt(Math.max(0.1, 1 - nx * nx * 0.7)), x, y, flake * 0.12 - 0.06 - (q > 8 ? 0.2 : 0));
          }
        }
        return 0;
      });
    });
  }
  function face(a) {
    const ex = cx + Math.cos(a) * RX, ey = cy + Math.sin(a) * RY;
    part(() => {
      poly([[cx, cy], [ex, ey], [ex, ey + TH], [cx, cy + TH]], (lx, ly, x, y) => {
        const s = (lx - cx) / (ex - cx || 1), k = ly - (cy + (ey - cy) * s);
        const flake = Math.sin(k * 3.8 + vn(x * 0.12, y * 0.12) * 5);
        if (k < 1.8 || k > 7.6) return tone(crust, 0.5 + flake * 0.16, x, y);
        return tone(cream, 0.66 + flake * 0.12 + (h2(x, y) > 0.9 ? 0.12 : 0) - (h2(x >> 1, y >> 1) < 0.1 ? 0.2 : 0), x, y);
      }, 0.5);
    });
  }
  function crown() {
    part(() => {
      poly([[20, 33], [17.6, 16], [25, 23.4], [30, 11], [35, 23.4], [43.4, 15], [41, 33], [30, 36.4]], gold, 1.6, 0.02);
      clip(() => {
        for (const [a, b] of [[[21, 19], [23, 29]], [[30, 15], [29, 26]], [[40.6, 19], [38, 28]]]) line(a[0], a[1], b[0], b[1], "#fffbd0", 2);
        line(25, 24, 27, 31, "#9a640f", 1); line(35, 24, 34, 31, "#9a640f", 1);
      });
    }, "#5a320c");
    part(() => {
      curve([20, 30.2], [30, 36], [41, 30.2], 1.9, 1.9, gold, 0.1);
      for (let i = 1; i < 12; i++) {
        const s = i / 12, q = 1 - s;
        dot(q * q * 20 + 2 * q * s * 30 + s * s * 41, q * q * 30.2 + 2 * q * s * 36 + s * s * 30.2, "#fffbd0", 2);
      }
    }, "#7a4a12");
    for (const [x, y, r, m] of [[30, 29, 2.5, ruby], [23, 28, 1.7, sapph], [37, 28, 1.7, emer]]) {
      part(() => { ell(x, y, r, r, m); }, "#5a320c");
      dot(x - r * 0.35, y - r * 0.4, "#ffffff", 2);
    }
    for (const [x, y] of [[17.8, 15], [30, 10], [43.2, 14]]) {
      part(() => { ell(x, y, 2.3, 2.3, gold); });
      dot(x - 0.7, y - 0.8, "#ffffff", 2);
    }
  }
  function figure() {
    const fx = 44, fy = 38.6;
    part(() => {
      ell(fx, fy + 6, 3.7, 4.2, blueC);
      box(fx - 3.4, fy + 8.4, 7.6, 2.2, china, 1);
      part(() => { ell(fx, fy + 1, 3, 3, flesh); });
      part(() => { poly([[fx - 3.2, fy - 0.4], [fx - 3.6, fy - 4.4], [fx - 1.2, fy - 2.6], [fx, fy - 5], [fx + 1.4, fy - 2.6], [fx + 3.8, fy - 4.4], [fx + 3.2, fy - 0.4]], gold, 0.7); });
      dot(fx - 1.2, fy + 1, "#251728", 2); dot(fx + 1.2, fy + 1, "#251728", 2);
      line(fx - 0.6, fy + 2.4, fx + 0.6, fy + 2.4, "#a3162a", 1);
      line(fx, fy + 4, fx, fy + 8, "#eef4ff", 2);
      dot(fx - 2, fy + 4, "#ffffff", 2);
    });
  }

  function scene(t, ph) {
    const out_ = (0.5 - 0.5 * Math.cos(ph + 2.2)) * 9;
    put(keep("base", () => {
      part(() => { ell(cx, cy + TH + 1, RX + 2.6, RY + 1.4, china, -0.14); }, "#3b3f5c");
      pie(false);
      face(A0);
    }, 0));
    if (out_ > 1) {
      put(keep("fig", figure, 0));
      if (out_ > 4 && t % 8 < 5) spark(48, 35, t % 8 < 2 ? 1.4 : 3, "#ffd548");
    }
    const dx = out_ * 0.75, dy = out_ * 0.85;
    put(keep("slice", () => { face(A1); pie(true); }, 0), dx, dy);
    put(keep("crown", crown, 0));
    if (t % 16 < 6) spark(24, 16, t % 16 < 3 ? 2.2 : 1.2, "#fff29a");
  }

  return run(scene);
})();
return galette_des_rois_hi;
},
function(){
const snake_charmer_hi = (() => {
  // 笛の蛇使い　12fps・48コマ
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

  const rug = M("2a1c4e 4a3180 6448a0 8a6cc4", "cloth");
  const shirt = M("7a2a14 b4491a e8741f ff9c32 ffc766", "cloth");
  const pants = M("95784c c4ac84 e8d8b0 fff0da ffffff", "cloth");
  const sash = M("4a0a16 8a1222 d02432 ff7a62", "cloth");
  const skin = M("8a4a3c b86a55 e0987a f6c09a ffdcb8", "soft");
  const turban = M("4a0a16 6e0f1e a3162a d02432 ec3d3c ff8a70", "cloth");
  const beard = M("3b3f5c 5c6484 8893b6 bcc8e4 eef4ff", "fur");
  const wood = M("3f1f1c 6b3422 95512c bd7a3e dea562", "wood", 0.3);
  const snake = M("12402f 1f6a3a 349a45 62c653 b0ee72", "soft", 0.3);
  const belly = M("95784c d8b060 ffd878 fff29a", "soft");
  const basket = M("4a2614 7a4420 a8682e cc9048 eab870 ffd898", "weave");
  const gold = M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "metal", 0.4);
  const gem = M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "soft", 0.5);

  function charmer() {
    part(() => {
      ell(24, 57.4, 17.4, 5.6, rug);
      strand(bez([8, 57], [24, 65], [40, 57]), "#ffd548", 1);
      for (let x = 11; x < 38; x += 4) { dot(x, 60, "#ffd548", 2); dot(x + 2, 60.6, "#d02432", 2); }
    });
    part(() => {
      ell(20, 45, 9.2, 10.2, shirt);
      box(12, 50, 17, 3.2, sash, 1, 1.2);
      strand(bez([20, 37], [22, 43], [20, 49]), "#ffd548", 2);
      for (const y of [40, 44, 48]) dot(21.6, y, "#fff29a", 2);
      strand(bez([14, 41], [13, 46], [15, 49]), "#b4491a", 1);
    });
    part(() => {
      seg(13, 54, 28, 57, 4.1, 3.8, pants);
      seg(29, 53, 15, 58, 4.1, 3.8, pants, 0.05);
      strand(bez([16, 55], [21, 58], [26, 56]), "#c4ac84", 1);
      part(() => { ell(30.4, 55.2, 3.6, 2.6, skin); ell(11, 57.2, 3.6, 2.6, skin); });
    });
    part(() => {
      ell(20, 29, 8.2, 8.7, skin);
      part(() => {
        poly([[14, 31], [20, 33.4], [27, 31], [25, 39], [21, 42.4], [16, 38]], beard, 2);
        for (let x = 16; x < 26; x += 2) strand([[x, 34], [x + 0.6, 37], [x + 1.6, 39]], "#eef4ff", 1);
      });
    });
    for (const x of [17.4, 23.4]) {
      line(x - 0.6, 26.8, x + 2.4, 26.6, "#3f1f1c", 2);
      box(x + 0.4, 28.6, 1.6, 2.2, "#17101c", 0.6);
      dot(x + 0.6, 29, "#ffffff", 1);
    }
    seg(22.6, 30, 23.4, 32.8, 0.8, 1, skin, 0.1);
    part(() => { curve([17, 34.6], [22, 32.4], [27.4, 34.6], 1.1, 1.1, beard); }, "#3b3f5c");
    part(() => {
      ell(19.6, 20, 11.2, 7.8, turban);
      clip(() => {
        for (const [a, b, c] of [[[9, 23], [18, 12], [31, 19]], [[9, 19.6], [21, 26], [30, 15]], [[10, 16], [20, 20], [27, 13]], [[13, 25], [24, 19], [31, 23]]]) {
          strand(bez(a, b, c), "#6e0f1e", 2);
          strand(bez([a[0], a[1] - 1], [b[0], b[1] - 1], [c[0], c[1] - 1]), "#ff8a70", 1);
        }
      });
      box(11, 23.4, 18, 2.4, turban, 1, 1, -0.12);
    });
    part(() => { ell(22, 19, 2.8, 3, gold); ell(22, 19, 1.6, 1.9, gem); });
    dot(21.4, 18.2, "#ffffff", 2);
  }
  function basketShape() {
    part(() => {
      poly([[38, 47], [61, 47], [58.4, 61.4], [40.6, 61.4]], (lx) => basket, 2.4);
      clip(() => {
        box(38, 52.6, 24, 2.6, wood, 0, 0.8);
        box(39, 58.6, 21, 2, wood, 0, 0.6);
      });
    });
    part(() => {
      ell(49.5, 47, 12.2, 3.3, basket, 0.14);
      ell(49.5, 47, 9.2, 1.9, "#241012");
      for (let i = 0; i < 20; i++) { const a = i * TAU / 20; dot(49.5 + Math.cos(a) * 10.8, 47 + Math.sin(a) * 2.6, "#7a4420", 2); }
    });
  }

  function scene(t, ph) {
    const sw = Math.sin(ph), sw2 = Math.sin(ph * 2);
    put(keep("man", charmer, 0));
    const puff = t % 12 < 6 ? 1 : 0;
    ell(16.4, 33.2, 2.2 + puff * 0.7, 2 + puff * 0.3, "#ff9a8a");
    part(() => { curve([23, 16], [23 + sw2, 7.6], [28 + sw2, 8], 2.1, 0.5, pants); strand(bez([23.6, 16], [23.6 + sw2, 9], [28 + sw2, 8]), "#c4ac84", 1); });
    part(() => {
      seg(25, 35, 40, 43, 1.3, 1.4, wood);
      part(() => { ell(29, 37.4, 3.5, 3.5, wood, 0.06); });
      part(() => { ell(41, 44, 3.3, 3.3, wood); seg(40, 43.4, 43, 45.4, 1.6, 2.2, wood); });
      for (let k = 0; k < 4; k++) dot(33 + k * 1.9, 39.4 + k, "#241012", 2);
      line(25.4, 34.6, 27, 35.6, "#ffd548", 3);
    });
    part(() => {
      seg(13, 40, 24, 43.4, 3.7, 2.9, shirt, 0.04); seg(24, 43.4, 33, 40, 2.9, 2.2, shirt, 0.08);
      box(30.6, 39, 2, 3.6, sash, 0.6, 0.8);
      part(() => { ell(34.4, 40, 2.9, 2.7, skin); line(34, 39, 36.4, 39.4, "#b86a55", 1); });
    });
    // 腕の下から出る笛の先
    part(() => {
      seg(33.4, 40.4, 38.4, 43.2, 1.3, 1.6, wood, 0.06);
      ell(38.8, 43.4, 2.9, 2.9, wood, 0.04);
      ell(39.6, 44, 1.2, 1.2, "#241012");
      line(35, 40.6, 36, 42.4, "#ffd548", 3);
    });
    part(() => { ell(34.2, 39.6, 2.5, 2.3, skin); });
    const hx = 47 + sw * 6, hy = 19 + Math.cos(ph * 2) * 2;
    part(() => {
      const pts = [], front = [];
      for (let k = 0; k <= 16; k++) {
        const s = k / 16;
        const x = 49 + (hx - 49) * s * s + Math.sin(s * Math.PI * 2 - ph * 2) * 4 * (1 - s * 0.5);
        const y = 49 + (hy - 49) * s;
        pts.push([x, y]); front.push([x + 1, y]);
      }
      path(pts, 3.4, 3, snake);
      clip(() => {
        path(front, 1.3, 1.1, belly);
        for (let k = 1; k < 16; k++) {
          const [x, y] = pts[k];
          line(x - 0.2, y, x + 2.2, y - 0.3, "#c49840", 1);
          dot(x - 2, y - 0.4, "#1f6a3a", 3); dot(x - 1.6, y - 1.4, "#b0ee72", 1);
        }
      });
      // 広げた首
      part(() => { ell(hx, hy + 3, 6.6, 6.2, snake); ell(hx, hy + 4.2, 3.2, 4.2, belly); });
      for (let k = 0; k < 4; k++) line(hx - 2.2, hy + 2 + k * 1.8, hx + 2.2, hy + 2 + k * 1.8, "#c49840", 1);
      dot(hx - 4.6, hy + 3, "#ffd548", 3); dot(hx + 4.6, hy + 3, "#ffd548", 3);
      part(() => { ell(hx, hy - 2, 4.8, 4.1, snake, 0.05); });
      for (const s of [-1, 1]) {
        ell(hx + s * 2.3, hy - 2.6, 1.3, 1.4, "#ffd548");
        line(hx + s * 2.3, hy - 3.4, hx + s * 2.3, hy - 1.9, "#17101c", 2);
        dot(hx + s * 2.7, hy - 3.2, "#ffffff", 1);
        dot(hx + s * 1, hy - 0.2, "#12402f", 1);
      }
    });
    if (t % 12 < 5) strand([[hx, hy + 0.6], [hx, hy + 2.8], [hx - 1.4, hy + 4.4], [hx, hy + 2.8], [hx + 1.4, hy + 4.4]], "#ff4a5a", 2);
    put(keep("basket", basketShape, 0));
    part(() => {
      const x = 49 + Math.sin(-ph * 2) * 1.5;
      seg(49, 47, x, 43, 3.1, 3.1, snake, -0.06);
      line(50.2, 46.6, x + 1.2, 43, "#ffd878", 3);
    });
    for (let i = 0; i < 2; i++) {
      const u = ((t + i * 24) % 48) / 48;
      const x = 36 + u * 6 - i * 3 + Math.sin(u * 9) * 2, y = 30 - u * 22;
      part(() => {
        ell(x, y, 2.1, 1.7, i ? "#ff7faa" : "#55b4f0");
        seg(x + 1.6, y, x + 1.6, y - 5.4, 0.55, 0.55, i ? "#df4a88" : "#2f78d4");
        curve([x + 1.6, y - 5.4], [x + 4.2, y - 4.6], [x + 3.8, y - 2.4], 0.7, 0.4, i ? "#df4a88" : "#2f78d4");
        dot(x - 0.8, y - 0.6, "#ffffff", 2);
      });
    }
  }

  return run(scene);
})();
return snake_charmer_hi;
},
function(){
const dry_ice_fog_hi = (() => {
  // ドライアイスの白煙　12fps・48コマ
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
  const ice = M("8893b6 bcc8e4 e2ecfa fbfdff ffffff", "stone", 0.2);
  const fog = M("7c8cb4 a4b4d8 c8d6ee e6eefc ffffff ffffff", "soft");
  const stand = M("252a44 3b3f5c 5c6484 8893b6 bcc8e4", "metal", 0.3);

  function flask() {
    part(() => {
      ell(34, 42, 20.2, 19.2, glass, -0.04);
      box(22, 20, 25, 11, glass, 1, 1.4);
    }, "#2f3350");
    area(16, 24, 52, 59, (lx, ly, x, y) => {
      const nx = (lx - 34) / 17.6, ny = (ly - 42) / 16.6, body = nx * nx + ny * ny;
      const neck = lx >= 23.6 && lx <= 44.4 && ly <= 30;
      if (body > 1 && !neck || ly < 33) return body <= 1 || neck ? shade(glass, nx * 0.5, ny * 0.4, 0.8, x, y, 0.1) : 0;
      const deep = (ly - 33) / 26;
      return tone(water, 0.86 - deep * 0.5 - nx * 0.18 - (body > 0.8 ? 0.2 : 0) + (vn(x * 0.07, y * 0.12) - 0.5) * 0.14, x, y);
    });
  }
  function chunk() {
    part(() => {
      poly([[25, 50], [30, 45], [37, 47], [42, 44.6], [45.6, 53], [39, 58.4], [29, 57]], ice, 2.6, 0.02);
      poly([[30, 45], [37, 47], [34, 52], [28, 51]], ice, 0.9, 0.12);
      poly([[40, 54], [45.6, 53], [39, 58.4], [36, 55]], ice, 0.9, -0.14);
      strand([[30, 46], [33, 52], [40, 54]], "#8893b6", 1);
      strand([[28, 51], [33, 52], [31, 56]], "#bcc8e4", 1);
      strand([[37, 47], [40, 54]], "#ffffff", 1);
    }, "#2447a0");
  }
  function bubble(x, y, r) {
    part(() => {
      area(x - r, y - r, x + r, y + r, (lx, ly, px, py) => {
        const d = Math.hypot(lx - x, ly - y) / r;
        if (d > 1) return 0;
        if (d > 0.62) return rgb((lx - x) + (ly - y) > 0 ? "#8ad4fa" : "#ffffff");
        return rgb("#55b4f0");
      });
      dot(x - r * 0.3, y - r * 0.35, "#ffffff", r > 1.8 ? 3 : 2);
    }, "#2447a0");
  }
  function puff(x, y, rx, ry, add) {
    ell(x, y, rx, ry, fog, add);
  }

  function scene(t, ph) {
    put(keep("flask", flask, 0));
    // 波打つ水面
    for (let x = 17; x <= 51; x += 0.42) {
      const y = 33 + Math.sin(x * 0.5 + ph * 4);
      line(x, y - 1, x, y, "#ffffff", 1);
      line(x, y + 0.5, x, y + 1.4, "#c8f2ff", 1);
    }
    put(keep("chunk", chunk, 0));
    for (let i = 0; i < 9; i++) {
      const u = ((t * 2 + i * 11) % 48) / 48;
      const x = 34 + ((i * 7) % 17) - 8 + Math.sin(u * 8 + i) * 2, y = 52 - u * 22;
      bubble(x, y, (i % 3 === 0 ? 2.5 : 1.6) * (0.8 + u * 0.3));
    }
    put(keep("front", () => {
      // ガラスの映り込み
      strand(bez([20.4, 34], [17, 42], [20, 50]), "#ffffff", 3);
      strand(bez([21.4, 52], [23, 55], [26, 57]), "#ffffff", 2);
      strand(bez([49, 48], [46, 55], [40, 58]), "#c8f2ff", 2);
      part(() => { ell(34, 61, 12.4, 2.7, stand); });
      part(() => {
        box(19, 20, 31, 4.2, glass, 2, 1.4, 0.06);
        line(20, 20.4, 48, 20.4, "#ffffff", 2);
      }, "#2f3350");
    }, 0));
    // 縁からあふれて流れ落ちる白煙
    for (const side of [-1, 1]) {
      part(() => {
        for (let i = side > 0 ? 1 : 0; i < 8; i += 2) {
          const u = ((t + i * 6) % 48) / 48;
          const x = 34 + side * (9 + Math.min(1, u * 2.2) * 9 + u * u * 5);
          const y = 17 + Math.max(0, u - 0.12) * 50;
          const r = 5.6 - u * 2.6;
          puff(x, y, r + 1, r * 0.8, -0.04 - u * 0.08);
          puff(x - side * 4, y - 2 + u * 3, r * 0.7, r * 0.6, -u * 0.1);
        }
      }, "#8893b6");
    }
    part(() => {
      for (const [dx, dy, r, off] of [[-9, 0, 6, 0], [9, 0, 6, 2], [-3, -3, 7.5, 4], [5, -2, 6.5, 1], [0, 1, 7, 3]]) {
        const w = Math.sin(ph * 2 + off), x = 34 + dx + w, y = 18 + dy - w * 1.2, rr = r + w * 0.6;
        puff(x, y, rr, r * 0.75 + w * 0.5, 0.06);
        strand(bez([x - rr * 0.6, y + 1], [x, y - rr * 0.9], [x + rr * 0.6, y - 0.4], 8), "#ffffff", 1);
        strand(bez([x - rr * 0.7, y + 2.2], [x, y + rr * 0.9], [x + rr * 0.7, y + 1.6], 8), "#a4b4d8", 1);
      }
    }, "#7c8cb4");
    for (let i = 0; i < 3; i++) {
      const u = ((t + i * 16) % 48) / 48;
      const r = 4.5 * (1 - u) + 0.8;
      part(() => { puff(29 + i * 6 + Math.sin(u * 6 + i) * 3, 13 - u * 6, r, r * 0.8, 0.04); }, "#8893b6");
    }
  }

  return run(scene);
})();
return dry_ice_fog_hi;
},
function(){
const dental_braces_hi = (() => {
  // 歯の矯正ワイヤー　12fps・48コマ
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

  const gum = M("6e1850 a82a6c d44280 ee689c ff92b6 ffc0d4", "soft", 0.35);
  const tooth = M("8c7c70 b8a890 e0d4b8 f6efd8 fffcf0 ffffff", "soft", 0.5);
  const silver = M("2f3350 5c6484 8893b6 bcc8e4 eef4ff ffffff", "metal", 0.4);
  const bandM = [
    M("6e1850 a82a6c df4a88 ff7faa ffc0d4", "soft", 0.4), M("18285e 2447a0 2f78d4 55b4f0 b4ecff", "soft", 0.4),
    M("12402f 1f6a3a 349a45 62c653 b0ee72", "soft", 0.4), M("7a4a12 c07e1c f2ae2c ffd548 fff29a", "soft", 0.4),
    M("2a1c4e 4a3180 7250b4 a382da d8c4ff", "soft", 0.4), M("7a2a14 b4491a e8741f ff9c32 ffc766", "soft", 0.4),
    M("4a0a16 8a1222 d02432 ff6a58 ffb0a0", "soft", 0.4)
  ];
  const bandOf = [0, 1, 2, 3, 4, 5, 6, 1];
  const curveY = x => (x - 33.5) * (x - 33.5) / 90;
  const xs = [7, 14, 21, 28, 35, 42, 49, 56];

  function gumShape(upper) {
    part(() => {
      area(4.6, 6, 62.4, 62, (lx, ly, x, y) => {
        if (lx < 4.6 || lx > 62.4) return 0;
        const q = (lx - 33.5) * (lx - 33.5), c = 8 - curveY(lx);
        const t = upper ? 9 + q / 80 : 46 + c * 0.2;
        const b = upper ? 23 - c * 0.2 : 59 - q / 80;
        if (ly < t || ly > b) return 0;
        const k = (ly - t) / (b - t || 1), side = (lx - 33.5) / 29;
        const ny = k < 0.3 ? (k - 0.3) * 2.4 : k > 0.7 ? (k - 0.7) * 2.4 : 0;
        const nx = Math.abs(side) > 0.86 ? (side > 0 ? 1 : -1) * (Math.abs(side) - 0.86) * 4 : 0;
        const papilla = Math.cos((lx - 7) / 7 * TAU) * 0.06 * (upper ? k : 1 - k);
        return shade(gum, cl(nx, -0.7, 0.7), ny, Math.sqrt(Math.max(0.2, 1 - ny * ny - nx * nx)), x, y, papilla - (upper ? 0 : 0.03), lx, ly);
      });
    });
  }
  function jaw(upper, spots) {
    gumShape(upper);
    xs.forEach((x, i) => {
      const big = i === 3 || i === 4;
      const h = upper ? (big ? 15 : i === 0 || i === 7 ? 10 : 13) : (big ? 12 : i === 0 || i === 7 ? 10 : 11);
      const dy = (x + 2.5 - 33.5) * (x + 2.5 - 33.5) / 220;
      const y = upper ? 19 - dy : 50 - h + dy;
      part(() => {
        box(x, y, 6.2, h, tooth, 2.6, 2.2, 0.06);
        line(x + 1, y + 2, x + 1, y + h - 3, "#ffffff", 2);
        line(x + 3, upper ? y + h - 4 : y + 2, x + 3, upper ? y + h - 1.6 : y + 4, "#e0d4b8", 1);
        line(x + 1, upper ? y + h - 1.4 : y + 0.4, x + 4, upper ? y + h - 1.4 : y + 0.4, "#b4ecff", 1);
      }, "#8a3458");
      spots.push([x + 2.6, y + Math.floor(h / 2), upper, i]);
    });
  }
  function braces(upper, spots) {
    const row = spots.filter(s => s[2] === upper);
    const wire = row.map(s => [s[0], s[1]]);
    wire.unshift([row[0][0] - 3.4, row[0][1]]);
    wire.push([row[7][0] + 3, row[7][1]]);
    strand(wire, "#3b3f5c", 3);
    strand(wire.map(p => [p[0], p[1] - 0.3]), "#dfe8fa", 1);
    row.forEach(([x, y, u, i]) => {
      const band = bandM[bandOf[(i + (u ? 0 : 3)) % 8]];
      part(() => {
        box(x - 2.4, y - 2.6, 5.8, 6.2, band, 2.4, 1.4, 0.04);
        part(() => {
          box(x - 0.8, y - 0.8, 2.6, 2.6, silver, 0.6, 0.8);
          line(x - 1, y + 0.2, x + 1.8, y + 0.2, "#3b3f5c", 2);
          line(x - 1, y - 0.2, x + 1.8, y - 0.2, "#eef4ff", 1);
        }, "#2f3350");
        dot(x - 0.8, y - 0.8, "#ffffff", 2);
      }, "#3b3f5c");
    });
  }
  function make(upper) {
    const spots = [];
    const L = keep(upper ? "up" : "low", () => { jaw(upper, spots); braces(upper, spots); }, 0);
    if (spots.length) cache.set(upper ? "us" : "ls", spots);
    return L;
  }

  function scene(t, ph) {
    const open = 1.5 - 1.5 * Math.cos(ph * 2);
    const up = make(true), low = make(false);
    const uo = -Math.floor(open / 2), lo = Math.ceil(open / 2);
    put(up, 0, uo);
    put(low, 0, lo);
    const spots = cache.get("us").concat(cache.get("ls"));
    const idx = Math.floor(t / 3) % 16;
    const s = spots[idx < 8 ? idx : 23 - idx];
    spark(s[0] - 1, s[1] - 1 + (s[2] ? uo : lo), t % 3 === 1 ? 4 : 2.2, "#b4ecff");
  }

  return run(scene);
})();
return dental_braces_hi;
},
function(){
const ram_curl_horns_hi = (() => {
  // 羊の巻き角　12fps・48コマ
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

  const ivory = M("5a2c18 8a5230 bd8c54 e0bc84 f6e0b4 fff6dc", "woodv", 0.35);
  const ivoryLit = M("c49860 f6e0b4 fff6dc ffffff ffffff", "woodv", 0.3);
  const bone = M("3f1f1c 6b3422 95512c bd7a3e dea562", "stone");
  const wool = M("95784c c4ac84 e8d8b0 fff0da ffffff", "fleece");
  const Q = 24;

  const at = (side, s) => {
    const a = (-30 - s * 500) * Math.PI / 180, r = 13.5 * (1 - s * 0.72);
    const x = 20.9 + Math.cos(a) * r - s * 0.5;
    return [side < 0 ? x : 67 - x, 35 + Math.sin(a) * r * 1.05 + s * 2, 6.5 * (1 - s) + 1.3];
  };
  function horn(side, hl) {
    const M_ = 42;
    for (const [i0, i1] of [[42, 28], [28, 14], [14, 0]]) {
      part(() => {
        // 渦の帯ごとに塗り、節の溝を刻む
        for (let i = i0; i >= i1; i--) {
          const s = i / M_, [x, y, r] = at(side, s);
          const glow = Math.max(0, 1 - Math.abs(s - hl) / 0.09);
          const ring = (s * 17) % 1;
          ell(x, y, r, r, glow > 0.45 ? ivoryLit : ivory, (ring < 0.3 ? -0.05 : ring > 0.7 ? 0.05 : 0) + glow * 0.1 - s * 0.04);
        }
        for (let k = 0; k < 17; k++) {
          const s = (k + 0.15) / 17, i = s * M_;
          if (i > i0 - 1 || i < i1 + 1) continue;
          const [x, y, r] = at(side, s), [x2, y2] = at(side, s + 0.012);
          let tx = x2 - x, ty = y2 - y;
          const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
          const nx = -ty, ny = tx;
          const lit = Math.abs(s - hl) < 0.1;
          const arc = d => bez([x - nx * r * 0.94 + tx * d, y - ny * r * 0.94 + ty * d], [x + tx * (2.4 + d), y + ty * (2.4 + d)], [x + nx * r * 0.94 + tx * d, y + ny * r * 0.94 + ty * d], 10);
          strand(arc(0), lit ? "#e8941f" : "#7a4a28", r > 3.5 ? 2 : 1);
          strand(arc(0.6), lit ? "#fff29a" : "#fff0d0", 1);
        }
      }, "#4a2414");
    }
  }
  function skull() {
    part(() => {
      poly([[26, 24], [41, 24], [44, 34], [39, 50], [28, 50], [23, 34]], bone, 4);
      for (let y = 36; y < 49; y += 3.4) {
        strand(bez([29.6, y], [33.5, y + 2.4], [37.4, y]), "#3f1f1c", 1);
        strand(bez([29.6, y + 0.6], [33.5, y + 3], [37.4, y + 0.6]), "#dea562", 1);
      }
      line(33.5, 34, 33.5, 49, "#6b3422", 1);
    });
  }
  function tuft() {
    part(() => {
      for (const [x, y, r] of [[28, 27, 5], [39, 27, 5], [33.5, 24, 6], [33.5, 30, 5]]) part(() => { ell(x, y, r, r - 0.5, wool); }, "#95784c");
      for (const [x, y] of [[29, 26], [35, 23], [38, 29], [32, 30], [27, 29], [33, 27], [37, 25]]) {
        strand(bez([x - 1.6, y + 0.4], [x, y - 1.8], [x + 1.4, y], 8), "#c4ac84", 1);
        dot(x, y + 0.4, "#ffffff", 2);
      }
    });
  }

  function scene(t) {
    const hi = t % Q, hl = hi / Q;
    put(keep("skull", skull, 0));
    put(keep("horns" + hi, () => { horn(-1, hl); horn(1, hl); }, 0));
    put(keep("tuft", tuft, 0));
    if (t % 6 < 4) for (const side of [-1, 1]) {
      const [x, y] = at(side, hl);
      spark(x, y, 2.2, "#ffd548", "#fff29a");
    }
  }

  return run(scene);
})();
return ram_curl_horns_hi;
},
function(){
const paper_sumo_hi = (() => {
  // 紙相撲　12fps・48コマ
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

  const card = M("4a2614 7a4420 a8682e cc9048 e8b468 ffd898", "paper");
  const ring = M("a86c18 d8b060 f2d898 fff0c8", "paper");
  const clay = M("7a4420 a8682e c8884a e0a866 f0c488", "food");
  const white = M("8893b6 bcc8e4 e2ecfa ffffff", "paper");
  const face = M("b86a55 e0987a f6c09a ffdcb8 fff0da", "paper");
  const hair = M("0c0a14 17101c 2a1c4e 4a3180", "paper");
  const reds = [M("3a0610 6e0f1e 8a1222 a3162a", "paper"), M("6e0f1e a3162a d02432 ec3d3c", "paper"), M("a3162a d02432 ec3d3c ff7a62", "paper")];
  const blues = [M("101c48 18285e 2447a0 2a54b4", "paper"), M("18285e 2447a0 2f78d4 4494e4", "paper"), M("2447a0 2f78d4 55b4f0 8ad4fa", "paper")];

  function stand() {
    part(() => {
      poly([[10, 37], [58, 37], [63, 50], [5, 50]], card, 1.4, 0.1);
      box(5, 50, 59, 11.4, card, 1, 1.6, -0.14);
      line(6, 50, 62, 50, "#ffd898", 2);
      line(6, 58, 62, 58, "#4a2614", 1);
      for (let x = 10; x < 60; x += 9) {
        line(x, 53, x + 3, 57, "#4a2614", 2);
        line(x + 0.8, 53, x + 3.8, 57, "#cc9048", 1);
      }
      for (let x = 8; x < 62; x += 2) line(x, 59.2, x, 60.6, "#7a4420", 1);
    });
    part(() => {
      ell(34, 44, 23.2, 5.8, ring, 0.04);
      ell(34, 44, 20.8, 4.5, ring, -0.16);
      ell(34, 43.7, 19, 3.7, clay, 0.02);
      for (let i = 0; i < 36; i++) { const a = i * TAU / 36; dot(34 + Math.cos(a) * 22, 44 + Math.sin(a) * 5.2, "#a86c18", 2); }
      box(28.6, 42, 1.4, 4, "#ffffff"); box(37.6, 42, 1.4, 4, "#ffffff");
    }, "#7a4420");
  }
  function rikishi(side, c, key) {
    const [lo, mid, hi] = c;
    const X = v => 34 + side * v;
    return keep(key, () => {
      part(() => {
        poly([[X(9), 31], [X(20), 33], [X(21), 44], [X(15), 44], [X(14), 37]], lo, 1.4);
        poly([[X(8), 31], [X(14), 33], [X(9), 40], [X(10), 44], [X(3), 44], [X(4), 37]], mid, 1.4);
        line(X(9), 34, X(6), 43, hi.r[9], 1);
        line(X(16), 35, X(18), 43, mid.r[5], 1);
      });
      part(() => {
        poly([[X(3), 18], [X(15), 14], [X(21), 26], [X(17), 36], [X(5), 35]], mid, 1.2);
        poly([[X(3), 18], [X(15), 14], [X(10), 26]], hi, 0.8);
        poly([[X(15), 14], [X(21), 26], [X(10), 26]], lo, 0.8);
        line(X(3), 18, X(10), 26, hi.r[13], 1); line(X(10), 26, X(21), 26, lo.r[2], 1); line(X(10), 26, X(15), 14, hi.r[11], 1);
        poly([[X(5), 30.6], [X(18.4), 30.6], [X(17), 36], [X(5), 35]], white, 0.8);
        line(X(5), 32.8, X(17.6), 33.4, "#8893b6", 1);
        for (let k = 7; k < 17; k += 2.4) line(X(k), 31.4, X(k), 35, "#bcc8e4", 1);
      });
      part(() => {
        poly([[X(3), 9], [X(12), 5], [X(17), 12], [X(12), 20], [X(5), 17]], face, 1);
        poly([[X(12), 5], [X(17), 12], [X(12), 20], [X(11), 12]], face, 0.8, -0.14);
        line(X(11), 12, X(12), 19, "#fff0da", 1);
        poly([[X(3), 9], [X(12), 4], [X(18), 11], [X(15), 12.4], [X(10), 9]], hair, 0.8);
        poly([[X(10.6), 6], [X(13), 4], [X(17), 5.4], [X(14.6), 2.6], [X(12), 3.4]], hair, 0.6, 0.12);
        line(X(11), 5.4, X(15), 9, "#4a3180", 1);
        box(X(6.6) - 0.7, 12, 1.8, 2.2, "#17101c", 0.5);
        dot(X(6.6), 12.3, "#ffffff", 1);
        line(X(3.8), 10.6, X(8.4), 11.4, "#3f1f1c", 2);
        ell(X(8.6), 15.4, 1.6, 1.1, "#ff9ab4");
        line(X(3.8), 16, X(6.4), 16.2, "#a3162a", 1);
      }, "#4a2414");
      part(() => {
        poly([[X(13), 20], [X(9), 27], [X(-1), 27], [X(-1), 22], [X(6), 22], [X(9), 18]], hi, 1.2);
        line(X(10), 23, X(0), 24.8, lo.r[4], 1);
        line(X(9), 19, X(5), 22.6, hi.r[13], 1);
      });
    }, 0);
  }

  function scene(t, ph) {
    const beat = t % 8;
    const tap = beat < 2 ? 1 : 0;
    const shake = t % 4 < 2 ? 1 : 0;
    const push = Math.sin(ph) * 3;
    put(keep("stand", stand, 0), 0, tap);
    for (const [side, c, key] of [[-1, reds, "r"], [1, blues, "b"]]) {
      const jit = side < 0 ? shake : 1 - shake;
      put(rikishi(side, c, key), push, tap - jit + 2);
    }
    if (beat < 4) {
      const k = beat;
      for (const s of [-1, 1]) {
        const x = 34 + s * 23;
        line(x + s * k, 36 - k, x + s * (k + 2), 34 - k, "#f2ae2c", 2);
        line(x + s * (k + 1), 40, x + s * (k + 3), 40, "#f2ae2c", 2);
        line(x + s * k, 44 + k * 0.5, x + s * (k + 2), 45.4 + k * 0.5, "#ffd548", 2);
      }
    }
    if (t % 16 >= 8 && t % 16 < 13) spark(34 + push, 19, t % 16 < 10 ? 2.2 : 4, "#ffd548");
  }

  return run(scene);
})();
return paper_sumo_hi;
},
function(){
const sensor_trash_bin_hi = (() => {
  // 自動開閉ゴミ箱　12fps・48コマ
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

  const steel = M("2f3350 5c6484 8893b6 bcc8e4 dfe8fa ffffff", "woodv", 0.3);
  const lidM = M("3b3f5c 5c6484 8893b6 bcc8e4 eef4ff ffffff", "metal", 0.4);
  const black = M("0c0a14 17101c 2f3350 3b3f5c 5c6484", "soft", 0.4);
  const glassOff = M("17101c 2a1c4e 18285e 2447a0 2f78d4", "soft", 0.7);
  const glassOn = M("2447a0 2f78d4 55b4f0 b4ecff ffffff", "soft", 0.6);
  const skin = M("2a1c4e 4a3180 6448a0 8a6cc4 b49ce0", "soft");

  function bin() {
    part(() => {
      area(21.5, 27.5, 51.5, 60.5, (lx, ly, x, y) => {
        const u = (lx - 36.5) / 15;
        if (Math.abs(u) > 1) return 0;
        const corner = Math.max(0, Math.abs(u) - 0.82) * 6;
        if (ly < 27.5 + corner || ly > 60.5 - corner) return 0;
        // 円筒状の縦ヘアライン
        const band = u < -0.82 ? 0.38 : u < -0.6 ? 0.56 : u < -0.3 ? 0.92 : u < -0.22 ? 1.02 : u < 0.1 ? 0.7 : u < 0.5 ? 0.6 : u < 0.72 ? 0.42 : u < 0.9 ? 0.28 : 0.46;
        return tone(steel, band + (vn(x * 0.9, y * 0.05) - 0.5) * 0.14 - (ly - 44) * 0.003, x, y);
      });
      box(23, 57, 28, 4, black, 1, 1, 0.08);
      line(23, 57, 50, 57, "#8893b6", 1);
      line(22, 30, 51, 30, "#dfe8fa", 1);
    });
    part(() => {
      box(30, 34, 15.4, 11.4, black, 2.4, 1.4);
    }, "#8893b6");
    part(() => { box(32, 48.6, 11.4, 3.4, black, 1.4, 0.8); }, "#8893b6");
  }
  function lid(led) {
    part(() => {
      box(23, 22, 30, 6.4, lidM, 1.6, 1.4);
      box(25, 19.8, 26, 3, lidM, 1.4, 1.2, 0.1);
      line(24, 22, 51, 22, "#ffffff", 2);
      line(24, 26, 51, 26, "#5c6484", 1);
      line(29, 20.2, 35, 20.2, "#ffffff", 2);
      box(32, 23, 12, 2.4, black, 0.8, 0.6);
      dot(34, 23.6, led, 3);
    });
  }

  function scene(t, ph) {
    const open = t < 8 ? 0 : t < 16 ? (t - 8) / 8 : t < 32 ? 1 : t < 40 ? 1 - (t - 32) / 8 : 0;
    const hand = t < 12 ? t / 12 : t < 28 ? 1 : t < 40 ? 1 - (t - 28) / 12 : 0;
    const on = open > 0.3;
    put(keep("bin", bin, 0));
    if (open > 0) {
      part(() => {
        ell(37, 28.4, 14.2, 3.6, steel, 0.2);
        ell(37, 29, 11.6, 2.4, "#17101c");
        ell(37, 29.8, 9, 1.4, on ? "#2f78d4" : "#2a1c4e");
      });
    } else {
      line(22.4, 28.4, 51, 28.4, "#3b3f5c", 2);
    }
    part(() => {
      const lit = open > 0 || hand > 0.7;
      ell(37.5, 39.5, 4, 4, lidM, -0.1);
      ell(37.5, 39.5, 3, 3, lit ? glassOn : glassOff);
      ell(37.5, 39.5, 1.3, 1.3, lit ? "#2447a0" : "#17101c");
      dot(36.4, 38.2, "#ffffff", 3);
      dot(38.8, 40.8, lit ? "#ffffff" : "#55b4f0", 1);
    }, "#17101c");
    const led = on ? (t % 4 < 2 ? "#b4ecff" : "#55b4f0") : "#2447a0";
    box(33, 49.6, 9.4, 1.4, led, 0.6);
    if (on) {
      line(34, 49.8, 41, 49.8, "#ffffff", 1);
      for (let x = 33; x < 42; x += 2) dot(x, 52.6, "#2f78d4", 2);
      for (let k = 0; k < 6; k++) {
        const x = 27 + k * 4, y = 25 - ((t + k * 5) % 10);
        if (y > 17) { line(x, y, x, y + 1.6, "#55b4f0", 2); dot(x, y - 0.2, "#b4ecff", 2); }
      }
      spark(37, 40, t % 8 < 4 ? 5 : 3, "#55b4f0", "#b4ecff");
    }
    put(keep("lid" + (on ? 1 + (t % 4 < 2 ? 1 : 0) : 0), () => lid(led), 0), 0, 0, open * 0.52, 53, 28);
    if (hand > 0) {
      const d = (1 - hand) * -6, x = 13 + d, y = 12 + d;
      part(() => {
        seg(7.4, 10.4 + d * 0.5, x, y, 3.4, 4, skin, -0.1);
        ell(x + 2, y + 2, 5.6, 5.1, skin);
        for (const [a, b, c, e, r, m] of [[4, 0, 11, 2, 1.7, 0.02], [4, 3, 11, 7, 1.7, 0.04], [2, 5, 7, 11, 1.7, -0.04], [-1, 5, 1, 10, 1.6, -0.1]]) {
          part(() => { seg(x + a, y + b, x + c, y + e, r, r - 0.3, skin, m); }, "#2a1c4e");
        }
        ell(x + 2, y + 1.4, 3.6, 3, skin, 0.04);
      }, "#1c1038");
      if (hand > 0.9) for (let k = 0; k < 3; k++) {
        const bx = x + 9 + k * 2.4, by = y + 12 + k * 1.6;
        strand([[bx + 2, by - 2], [bx + 1.6, by], [bx, by + 1.6], [bx - 2, by + 2]], t % 6 < 3 ? "#55b4f0" : "#b4ecff", 2);
      }
    }
  }

  return run(scene);
})();
return sensor_trash_bin_hi;
}
]);
