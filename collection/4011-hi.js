window.pixelBatch("4011-hi",[
function(){
const polar_bear_hi = (() => {
  // ホッキョクグマ　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const FUR = M(["#8c9cc8", "#b8c6e6", "#dbe5f6", "#f4f8ff", "#ffffff"], TX.fur);
  const MUZ = M(["#b8c6e6", "#e8eefc", "#ffffff"], TX.fur);
  const ICE = ["#3c78b0", "#5ca4d4", "#8cd0ec", "#c4ecfc", "#f0fcff"];
  const ice = i => M([ICE[Math.max(0, i - 1)], ICE[i], ICE[Math.min(4, i + 1)]], TX.stone, 1);
  const hl = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#ffffff", "#c4d0ec", len);
  function paw(x, y) {
    ell(x, y, 7.5, 5, FUR); hl(x, y, 7, 4.6, 18, 1.4);
    ell(x, y + 1.6, 4.6, 2.2, M(["#c4b0cc", "#e4d4e4", "#f8ecf4"]));
    for (const d of [-3, 0, 3]) { curve([[x + d, y + 1], [x + d + 0.2, y + 3.4]], "#8c9cc8", 1); dot(x + d, y + 3.6, "#5c6894", 0.55); }
  }
  function scene(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2 * 2) / 2, breathe = f % 24 < 12 ? 0 : 1;
    P("ice", () => {
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [58, 60], [12, 60]], ice(1));
      poly([[9, 52], [18, 48], [52, 48], [62, 52], [50, 55], [22, 55]], ice(3));
      poly([[22, 55], [50, 55], [46, 62], [26, 62]], ice(2));
      poly([[9, 52], [22, 55], [26, 62], [12, 60]], ice(1));
      poly([[62, 52], [50, 55], [46, 62], [58, 60]], M([ICE[0], "#5090c4", ICE[1]], TX.stone));
      path([[9.6, 52.2], [22, 55], [50, 55], [61.4, 52.2]], "#f0fcff", 1);
      seg(17, 50.4, 30, 49, "#ffffff", 2); seg(33, 49, 37, 49, "#ffffff", 2);
      path([[24, 56.6], [27, 58], [26.4, 59], [29.6, 60.8]], "#e0f8ff", 1);
      path([[52, 55.6], [54, 57], [55.6, 58.6]], "#8cd0ec", 1);
      path([[40, 50], [43, 52], [42, 53.4], [45, 54.6]], "#8cd0ec", 1);
      for (const x of [14, 36, 44]) seg(x, 56.6, x + 1, 59.6, "#c4ecfc", 1);
    }, "#1c3c68");
    P("body" + breathe, () => { ell(34, 41, 16, 14 + breathe * 0.4, FUR); hl(34, 41, 15.4, 13.4, 90, 2); });
    P("legL", () => paw(20, 49), "#4c5884");
    P("legR", () => paw(47, 49), "#4c5884");
    P("armL", () => { cap(25, 36, 30, 47, 4.6, 3.6, FUR); hl(27.5, 41.5, 3.4, 5.6, 14, 1.3); for (const d of [-1.6, 0.4, 2.4]) dot(30 + d, 49.6 - Math.abs(d) * 0.4, "#5c6894", 0.45); }, "#4c5884");
    const k = f % 12, a = -0.55 + Math.sin(k * Math.PI / 6) * 0.35;
    P("wave" + k, () => {
      const hx = 46 + Math.cos(a) * 11, hy = 39 + Math.sin(a) * 11;
      cap(44, 39, hx, hy, 5, 4.4, FUR);
      hl((44 + hx) / 2, (39 + hy) / 2, 4.4, 3.6, 14, 1.2);
      ell(hx + 1, hy, 2.1, 1.9, M(["#a488a4", "#c4a8bc", "#e8d0e0"]));
      for (const [dx, dy] of [[-0.6, -2.9], [1.6, -2.8], [3.2, -1.4]]) ell(hx + dx, hy + dy, 0.85, 0.75, "#a494b8");
    }, "#4c5884");
    off(tilt, Math.abs(tilt) > 1 ? 1 : 0, () => {
      for (const x of [22, 44]) P("ear" + x, () => { ell(x, 12, 4.6, 4.6, FUR); ell(x, 13, 2.4, 2.4, M(["#9c7898", "#c4a0b8", "#e4c4d4"])); hairs(x, 13.6, 2.2, 1.8, 7, "#ffffff", "#dbe5f6", 1.2); }, "#3c4470");
      P("head", () => { ell(33, 22, 14, 12, FUR); hl(33, 22, 13.4, 11.4, 76, 1.7); }, "#3c4470");
      P("muzzle", () => { ell(33, 27, 7, 5, MUZ); }, "#8c9cc8");
      P("nose", () => {
        ell(33, 25, 2.9, 1.7, M(["#140c18", "#251728", "#4c3c5c"], TX.speck, 1.6));
        dot(32, 24.4, "#c4b8dc", 0.45);
        seg(33, 26.4, 33, 29, "#251728", 2);
        curve([[29.6, 28.8], [30.8, 30], [33, 29], [35.2, 30], [36.4, 28.8]], "#251728", 2);
        for (const s of [-1, 1]) for (const [dx, dy] of [[3.8, 1], [4.8, 2.2], [3.6, 2.8]]) dot(33 + s * dx, 26 + dy, "#a4b0d4", 0.25);
      }, "");
      const blink = f === 30 || f === 31;
      eye(25, 19, blink); eye(40, 19, blink);
      for (const x of [24.4, 42]) { ell(x, 26.6, 2, 1.1, "#ffc4cc"); for (const d of [-0.8, 0.5]) seg(x + d, 27.2, x + d + 0.6, 26, "#f498a8", 1); }
      for (const x of [24, 39]) curve([[x, 16.6], [x + 1.6, 15.8], [x + 3.4, 16.4]], "#a4b4dc", 1.4);
    });
    const t = (f + 40) % 24;
    if (t < 16) {
      const x = 50 + t / 2, y = 29 - t / 4, r = t < 4 ? 1.4 : t < 11 ? 2.6 : 1.8;
      puff(x, y, r); if (t > 4) puff(x + 4, y - 3, r * 0.75); if (t > 7) puff(x + 1, y - 4.2, r * 0.4);
    }
    twinkle(f, 10, 16, 53, "#aee8ff");
    twinkle(f, 34, 53, 57, "#aee8ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return polar_bear_hi;
},
function(){
const reindeer_animal_hi = (() => {
  // トナカイ　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const BR = M(["#4c2410", "#6e3816", "#94501e", "#b86c2c", "#d89048"], TX.fur);
  const BRD = M(["#3c1c0c", "#4c2410", "#6e3816"], TX.fur);
  const CR = M(["#c4a884", "#e8d4b0", "#fff4dc", "#ffffff"], TX.fur);
  const HOOF = M(["#140c0c", "#2c1c1c", "#6c5048"], TX.soft, 1.6);
  const ANT = ["#8c6030", "#bc8c4c", "#e4bc78", "#fce0a8"];
  const ANTB = ["#6c4420", "#8c6030", "#bc8c4c"];
  const hb = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#d89048", "#7c4018", len);
  const hc = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#ffffff", "#d4bc94", len);
  function leg(key, x, y, kx, ky, fx, fy, m) {
    P(key, () => {
      cap(x, y, kx, ky, 3.2, 2.1, m);
      cap(kx, ky, fx, fy, 2, 1.8, m);
      ell(kx, ky, 2.3, 2.1, m);
      poly([[fx - 1.8, fy], [fx + 1.8, fy], [fx + 2.8, fy + 2.8], [fx - 2.2, fy + 2.8]], HOOF);
      rect(fx - 1.8, fy - 0.4, 3.6, 0.9, "#c4a884");
      seg(fx + 0.4, fy + 1, fx + 0.6, fy + 2.4, "#140c0c", 1);
    });
  }
  function antler(key, dy, cols) {
    P(key, () => {
      const m = M(cols, TX.wood, 0.8);
      cap(48, 22, 43, 14, 1.7, 1.5, m);
      cap(43, 14, 42, 6, 1.5, 1, m);
      cap(43, 14, 36, 10, 1.3, 0.9, m);
      cap(36, 10, 34, 5, 1, 0.8, m);
      cap(42, 9, 47, 5, 1.1, 0.8, m);
      cap(46, 18, 53, 14, 1.3, 0.9, m);
      cap(39, 12, 35, 14, 1, 0.8, m);
      for (const [x, y] of [[42, 6], [34, 5], [47, 5], [53, 14], [35, 14]]) dot(x - 0.2, y - 0.2, cols[cols.length - 1], 0.55);
      curve([[47, 21], [43, 15], [42, 8]], cols[cols.length - 1], 1);
      curve([[42, 13], [38, 11], [35.6, 9]], cols[cols.length - 1], 1);
    }, "#3c2410");
  }
  function scene(f, ph) {
    const bob = f % 24 < 12 ? 0 : 1;
    const paw = f % 24;
    const lift = paw < 6 ? [1, 3, 5, 6, 4, 2][paw] : 0;
    const drag = paw >= 6 && paw < 12 ? [3, 1, -1, -3, -2, -1][paw - 6] : 0;
    off(8, 0, () => antler("antB", 0, ANTB));
    leg("legBL", 22, 44, 20, 54, 21, 62, BRD);
    leg("legBR", 43, 45, 43, 54, 43, 62, BRD);
    P("tail", () => { ell(11, 35, 4, 5.5, CR, 0.6); hc(11, 35, 3.4, 4.6, 14, 1.8); }, "#4c2410");
    P("body", () => {
      ell(30, 41, 20, 11.5, BR);
      hb(30, 41, 19, 10.6, 130, 1.8);
      ell(16, 40, 5, 7, CR); hc(16, 40, 4.6, 6.4, 22, 1.6);
      for (const [x, y] of [[24, 36], [30, 34], [27, 41], [35, 37], [21, 33.6], [38, 42]]) ell(x + 0.6, y, 1.3, 0.7, "#e4a864", 0.3);
      curve([[14, 33], [24, 29.8], [34, 30], [43, 33]], "#5c2c10", 2);
      curve([[20, 49], [30, 51.2], [40, 49]], "#c4a884", 2);
    });
    leg("legFL", 17, 45, 13, 54, 15, 62, BR);
    leg("legFR" + (paw < 12 ? paw : "s"), 46, 44, 47 + drag, 54 - lift, 47 + drag * 2, 62 - lift, BR);
    off(0, bob, () => {
      P("neck", () => { cap(43, 40, 52, 27, 8.5, 6, BR); hb(47.5, 33, 6, 9, 40, 1.6); });
      P("ruff", () => {
        ell(49, 39, 6.5, 10, CR, 0.5);
        for (const [x, y] of [[45, 46], [48, 49], [51, 45], [46.6, 43], [52.4, 41]]) poly([[x - 2, y - 3], [x + 3, y - 3], [x, y + 2]], "#fff4dc");
        hc(49, 39, 5.6, 9, 46, 2.6);
      }, "#8c6c4c");
      P("head", () => { ell(52, 27, 8.5, 7.5, BR); cap(54, 29, 62, 32, 5.5, 3.8, BR); hb(52, 27, 7.8, 6.8, 32, 1.3); curve([[55, 25.6], [59, 29], [63, 29.6]], "#e4a864", 1); });
      P("muzzle", () => {
        ell(62, 32.5, 4, 3.6, CR);
        ell(64, 31, 2.2, 1.8, M(["#140c18", "#251728", "#5c4458"], TX.speck, 1.6));
        dot(63.2, 30.2, "#c4a8bc", 0.45);
        curve([[59.6, 34.6], [61.6, 35.6], [64, 34.8]], "#4c2410", 2);
      }, "#6e3816");
      eye(53, 24, f === 20 || f === 21);
      curve([[51.6, 22.6], [54, 21.4], [56.8, 22.4]], "#4c2410", 2);
      const tw = f % 48 >= 36 && f % 48 < 44 ? (f % 4 < 2 ? 3 : 1) : 0;
      P("ear" + tw, () => {
        cap(46, 24, 38, 21 + tw, 3.2, 1.2, BR);
        cap(44.6, 23.8, 39.6, 21.8 + tw, 1.4, 0.6, M(["#a86868", "#e0a0a0", "#f8c4c0"]));
      });
    });
    off(0, bob, () => antler("antF", 0, ANT));
    if (paw >= 7 && paw < 14) {
      for (const [x, y, s] of [[55, 63, 1], [58, 61, 2], [61, 64, 3]]) {
        const d = paw - 7;
        if (d < 4 + s) { ell(x + d / 2 + 0.5, y - d / 2 + 0.5, 1.3, 1.1, s % 2 ? "#a4805c" : "#c8a87c"); dot(x + d / 2 + 0.1, y - d / 2 + 0.1, "#e8d4b0", 0.4); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return reindeer_animal_hi;
},
function(){
const ermine_stoat_hi = (() => {
  // オコジョ　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const SN = M(["#a4a8c8", "#ccd0e4", "#eceef8", "#ffffff"], TX.fur);
  const BLK = M(["#140c18", "#2c2030", "#4c3c54", "#6c5874"], TX.fur);
  const PINK = M(["#c87888", "#f0a8b8", "#ffd0d8"]);
  const hw = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#ffffff", "#c4c8e0", len);
  function foot(key, x, y, rx, ry) {
    P(key, () => { ell(x, y, rx, ry, SN); hw(x, y - 0.4, rx - 0.6, ry - 0.6, 8, 1); }, "#4c4c74");
  }
  function scene(f, ph) {
    const look = [0, 0, -1, -2, -3, -3, -3, -2, -1, 0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 2, 1, 0, 0, 0][Math.floor(f / 2)];
    const sw = Math.round(Math.sin(f * Math.PI / 12) * 2.4 * 2) / 2;
    P("tail" + sw, () => {
      cap(38, 54, 50, 56, 5, 4.4, SN);
      cap(50, 56, 56 + sw * 0.5, 47, 4.4, 3.8, SN);
      hw(46, 55, 8, 3.6, 22, 1.6); hw(53 + sw * 0.25, 51, 3.2, 5, 14, 1.4);
      cap(56 + sw * 0.5, 47, 55 + sw, 37, 4, 3, BLK);
      ell(55 + sw, 36, 3, 4, BLK);
      hairs(55.6 + sw * 0.75, 41.6, 3.2, 6, 24, "#7c6884", "#140c18", 1.8);
      for (const d of [-1.6, 0.4, 2]) seg(55 + sw + d, 33.6, 55 + sw + d * 1.3, 31.6, "#2c2030", 1);
    }, "#4c4c74");
    P("feetB", () => { ell(20, 59, 6, 3, SN); ell(39, 59, 6, 3, SN); }, "#4c4c74");
    P("body", () => {
      cap(30, 30, 29, 50, 8.5, 11, SN);
      ell(30, 52, 12, 9, SN);
      ell(28.4, 42, 5, 12, M(["#e4e8f6", "#f8f9ff", "#ffffff"], TX.fur));
      hw(29, 43, 9.4, 15, 90, 2); hw(30, 53, 11, 7.6, 30, 1.8);
      for (const y of [33, 38, 43, 48]) curve([[26, y], [28.4, y + 2], [30.8, y]], "#dce0f0", 1);
    });
    foot("haunchL", 22, 55, 6, 7);
    foot("haunchR", 39, 55, 6, 7);
    P("toes", () => {
      for (const x of [20, 40]) { ell(x, 61, 5.5, 2.4, SN); for (const d of [-2.4, 0, 2.4]) { seg(x + d, 61.6, x + d, 63, "#6c6c94", 1); dot(x + d - 0.4, 60.6, "#ffffff", 0.45); } }
    }, "#4c4c74");
    P("armL", () => { cap(22, 37, 27, 43, 3.4, 2.4, SN); hw(24.4, 40, 2.6, 3.4, 8, 1); }, "#6c6c94");
    P("armR", () => { cap(38, 37, 32, 43, 3.4, 2.4, SN); hw(35.4, 40, 2.6, 3.4, 8, 1); }, "#6c6c94");
    P("paws", () => { for (const [x, y] of [[26, 45], [28.2, 45.4], [31, 45.4], [33.2, 45]]) { ell(x + 0.3, y, 1.2, 1.5, PINK); dot(x + 0.1, y + 1.2, "#b4586c", 0.35); } }, "#8c5c78");
    off(look, 0, () => {
      const s = Math.sign(look);
      for (const x of [19, 41]) off(-s, 0, () => {
        P("ear" + x, () => { ell(x, 12, 5, 5.5, SN); ell(x, 13, 2.6, 3, PINK); hairs(x, 14, 2.4, 2.4, 9, "#ffffff", "#eceef8", 1.4); }, "#4c4c74");
      });
      P("head", () => {
        poly([[18, 23], [42, 23], [34, 33], [26, 33]], M(["#ccd0e4", "#eceef8", "#ffffff"], TX.fur));
        ell(30, 21, 13.5, 11, SN);
        hw(30, 21, 12.8, 10.4, 70, 1.6); hw(30, 28, 7, 4.6, 16, 1.2);
      }, "#4c4c74");
      off(look * 0.7, 0, () => {
        const blink = f === 12 || f === 13;
        eye(23, 18, blink); eye(35, 18, blink);
        P("muzzle", () => {
          ell(30, 28, 5, 3.6, M(["#dce0f0", "#f4f6ff", "#ffffff"]));
          ell(30, 25.6, 2.8, 1.6, M(["#b4405c", "#e4687c", "#ff9cac"], TX.speck, 1.6));
          dot(29.2, 25, "#ffe4ea", 0.45);
          seg(30, 26.8, 30, 28.6, "#8c3c54", 1.6);
          curve([[27, 29], [28.2, 30.2], [30, 28.8], [31.8, 30.2], [33, 29]], "#4c3c54", 1.6);
          for (const q of [-1, 1]) for (const [dx, dy] of [[3, 2], [4, 3]]) dot(30 + q * dx, 26 + dy, "#a4a8c8", 0.25);
        }, "");
        ell(21, 25, 1.8, 1.1, "#ffc0cc"); ell(39.4, 25, 1.8, 1.1, "#ffc0cc");
      });
    });
    for (const q of [-1, 1]) {
      curve([[30.5 + look + q * 9, 27], [30.5 + look + q * 13, 25.8], [30.5 + look + q * 17.4, 26]], "#8488ac", 1);
      curve([[30.5 + look + q * 9, 29], [30.5 + look + q * 13, 29.4], [30.5 + look + q * 16.4, 31.4]], "#8488ac", 1);
    }
    twinkle(f, 30, 12, 46, "#c4d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ermine_stoat_hi;
},
function(){
const dormouse_sleep_hi = (() => {
  // ヤマネ　12fps・48コマ
  const S = 68;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const DM = M(["#7c4a20", "#a86c30", "#cc9048", "#e8b468", "#f8d490"], TX.fur);
  const BEL = M(["#d8b888", "#f4dcb0", "#fff0d4"], TX.fur);
  const STR = M(["#2c140c", "#4c2814", "#6c3c1c"], TX.fur);
  const TL = M(["#6c3c18", "#94581e", "#bc7c34", "#dca054", "#f4c480"], TX.fur);
  const INEAR = M(["#b86860", "#e89890", "#ffc0b4"]);
  const hd = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#f8d490", "#9c602c", len);
  function scene(f, ph) {
    const b = Math.max(0, Math.sin(ph * 2)), br = Math.round(b * 4) / 2;
    const tw = f >= 32 && f < 38 ? [2, 3, 0, 2, 3, 1][f - 32] : 0;
    P("body" + br, () => { ell(33, 40 - br / 2, 26, 19 + br / 2, DM); hd(33, 40 - br / 2, 25, 18 + br / 2, 230, 2.2); });
    P("stripe" + br, () => {
      for (let k = 0; k <= 16; k++) {
        const a = 0.14 + k / 16 * 1.5, x = 33 + Math.cos(a) * 19, y = 40 - br / 2 - Math.sin(a) * (15 + br / 2);
        ell(x, y, 2.3, 2.3, STR);
      }
      for (let k = 0; k <= 30; k++) {
        const a = 0.14 + k / 30 * 1.5, x = 33 + Math.cos(a) * 19, y = 40 - br / 2 - Math.sin(a) * (15 + br / 2);
        seg(x, y - 1, x + Math.cos(a - 0.9) * 3, y - Math.sin(a - 0.9) * 3, k % 3 ? "#6c3c1c" : "#a86c30", 1);
      }
    }, "#a86c30");
    for (const [x, y] of [[30, 25], [38, 30], [47, 34], [55, 42], [52, 30], [22, 25], [44, 24], [57, 34]]) curve([[x, y - br / 2], [x + 2, y + 0.4 - br / 2], [x + 3.4, y + 1.8 - br / 2]], "#f8d490", 1);
    P("head", () => { ell(22, 41, 14.5, 12.5, DM); hd(22, 41, 13.8, 11.8, 90, 1.7); curve([[22, 29.4], [23.6, 33], [23, 36]], "#8c5424", 2.6); }, "#4c2810");
    P("cheek", () => { ell(19, 47, 8, 5.5, BEL); hairs(19, 47, 7.4, 5, 24, "#ffffff", "#d8b888", 1.3); }, "#a87c4c");
    P("face", () => {
      for (const [p, l] of [[[[12.6, 39], [15, 41.4], [18, 41.4], [20.4, 39]], [[12.6, 39], [11, 37.6]]], [[[25.6, 40], [28, 42.4], [31, 42.4], [33.4, 40]], [[33.4, 40], [35.2, 38.4]]]]) {
        curve(p, "#251728", 2); curve(l, "#251728", 1.6);
        curve(p.map(q => [q[0], q[1] - 1.6]), "#f8d490", 1.4);
        seg(p[1][0], p[1][1], p[1][0] - 0.4, p[1][1] + 1.3, "#4c2810", 1);
        seg(p[2][0], p[2][1], p[2][0] + 0.4, p[2][1] + 1.3, "#4c2810", 1);
      }
      ell(20, 46, 2.4, 1.6, M(["#b4485c", "#e4707c", "#ff9ca0"], TX.speck, 1.6)); dot(19.2, 45.3, "#ffd4d4", 0.45);
      seg(20, 47.4, 20, 49.4, "#7c4a20", 1.4);
      curve([[17, 49], [18.6, 50.2], [20, 49.4], [21.4, 50.2], [23, 49]], "#7c4a20", 1.6);
      ell(12, 45, 2.4, 1.4, "#ff9c94"); ell(29, 47, 2.6, 1.4, "#ff9c94");
    }, "");
    for (const [y, d] of [[47, -1], [50, 1]]) {
      curve([[13, y], [9, y + d * 0.2], [5, y + d * 1.4]], "#6c4428", 1);
      curve([[27, y], [30.6, y + d * 0.2], [34.4, y + d * 1.2]], "#6c4428", 1);
    }
    P("earL", () => { ell(11, 27, 5.5, 6, DM, -0.5); ell(11, 28, 2.8, 3.4, INEAR, -0.5); hairs(11.6, 30, 2.6, 2.2, 8, "#f8d490", "#cc9048", 1.6); }, "#3c1c0c");
    P("earR" + tw, () => { ell(31, 27 + (tw > 1 ? 2 : 0), 5.5, 6 - tw / 2, DM, 0.5); ell(31, 28 + (tw > 1 ? 2 : 0), 2.8, 3.4 - tw / 2, INEAR, 0.5); }, "#3c1c0c");
    P("tail", () => {
      const pts = [[53, 41], [53, 48], [49, 53], [43, 56], [36, 57], [30, 57], [23, 55]];
      pts.forEach((p, i) => ell(p[0], p[1], 7.6 - i * 0.35, 6.4 - i * 0.25, TL));
      pts.forEach((p, i) => {
        hairs(p[0], p[1], 7 - i * 0.35, 6 - i * 0.25, 26, "#f8d490", "#7c4a20", 2.6);
        curve([[p[0] - 2.4, p[1] - 2.6], [p[0], p[1] - 4], [p[0] + 1.8, p[1] - 4]], "#ffe0a0", 1);
      });
      ell(21, 55, 4, 3.6, BEL); hairs(21, 55, 3.8, 3.4, 12, "#ffffff", "#d8b888", 1.6);
    }, "#3c1c0c");
    P("paws", () => {
      for (const [x, y] of [[28, 51], [34, 52]]) {
        ell(x, y, 2.4, 2, M(["#d89c8c", "#fcd0bc", "#ffe8dc"]));
        for (const d of [-1.1, 0.4]) seg(x + d, y + 0.4, x + d, y + 1.9, "#a86050", 1);
      }
    }, "#8c4c3c");
    [0, 1].forEach(i => {
      const t = (f + i * 24) % 48;
      if (t < 30) {
        const r = (t < 8 ? 1.4 : t < 22 ? 2.4 : 1.4), x = 44.5 + t / 4, y = 17.5 - t / 4;
        star(x, y, r > 2 ? 2 : 1, "#8c9cf0");
        glint(x + 3.4, y - 3.4, "#8c9cf0", true);
      }
    });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return dormouse_sleep_hi;
},
function(){
const manul_cat_hi = (() => {
  // マヌルネコ　12fps・48コマ
  const S = 74;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const MG = M(["#4c4858", "#6c6878", "#908c98", "#b4b0b8", "#d4d0d4"], TX.fur);
  const MC = M(["#b4aca8", "#d8d0c8", "#f4eee4"], TX.fur);
  const TL = M(["#6c6878", "#908c98", "#b4b0b8", "#d4d0d4", "#ece8e8"], TX.fur);
  const BLK = M(["#140c18", "#2c2434", "#4c4054"], TX.fur);
  const hg = (x, y, rx, ry, n, len) => hairs(x, y, rx, ry, n, "#e4e0e4", "#5c5868", len);
  function tufts(list, c) {
    for (const [x, y, dx, dy] of list) {
      poly([[x, y - 2.5], [x + dx, y + dy], [x, y + 2.5]], c);
      poly([[x, y - 0.6], [x + dx * 0.8, y + dy + 2.6], [x, y + 3.4]], c);
    }
  }
  function scene(f, ph) { off(1, 4, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const q = Math.round(Math.sin(ph) * 8) / 8;
    P("body", () => {
      ell(34, 43, 20, 16.5, MG);
      tufts([[16, 36, -5, 2], [15, 44, -6, 2], [18, 52, -5, 3], [52, 36, 5, 2], [53, 44, 6, 2], [50, 52, 5, 3]], M(["#6c6878", "#908c98", "#b4b0b8"], TX.fur));
      hg(34, 43, 19, 15.6, 200, 2.4);
      ell(34, 46, 10, 11, MC); hairs(34, 46, 9.4, 10.4, 60, "#ffffff", "#b4aca8", 2.2);
      for (const [x, y] of [[25, 41], [30, 45], [37, 43], [42, 47], [28, 51]]) curve([[x, y], [x + 1.4, y + 0.8], [x + 2, y + 2.4]], "#b4b0b8", 1.4);
      for (const s of [-1, 1]) for (const y of [36, 42, 48]) curve([[34 + s * 18.6, y - 0.6], [34 + s * 15, y + 0.4], [34 + s * 12, y + 2.4]], "#4c4858", 2);
    });
    for (const x of [26, 41]) P("paw" + x, () => {
      ell(x, 56, 6, 4.5, MG); hg(x, 55.6, 5.4, 3.8, 16, 1.4);
      for (const d of [-2.4, 0, 2.4]) { curve([[x + d, 57.4], [x + d, 60]], "#4c4858", 1.4); dot(x + d - 0.9, 58.2, "#d4d0d4", 0.4); }
    });
    P("tail" + q, () => {
      const p = [[47, 56], [57, 58], [63, 52 - q * 0.5], [63 + q * 0.5, 43], [61 + q * 1.5, 36]];
      for (let i = 0; i < 4; i++) cap(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], 4.4, 4.4, TL);
      for (let i = 0; i < 4; i++) hg((p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2, 4, 4, 14, 1.8);
      for (const i of [1, 2, 3]) {
        const a = p[i - 1], b = p[i + 1], x = p[i][0], y = p[i][1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
        cap(x + dy / L * 3.3, y - dx / L * 3.3, x - dy / L * 3.3, y + dx / L * 3.3, 1.5, 1.5, "#2c2434");
        seg(x + dy / L * 3.4 - dx / L, y - dx / L * 3.4 - dy / L, x - dy / L * 3.4 - dx / L, y + dx / L * 3.4 - dy / L, "#4c4054", 1);
      }
      ell(p[4][0], p[4][1], 4.2, 4.6, BLK);
      hairs(p[4][0], p[4][1], 3.8, 4.2, 14, "#6c5874", "#140c18", 1.6);
    }, "#1c1424");
    for (const [x, s] of [[13, -1], [55, 1]]) {
      P("ear" + x, () => {
        ell(x, 17, 6.5, 6, MG); ell(x + s, 17, 3, 2.8, M(["#8c5c68", "#c898a0", "#e8c0c4"]));
        hairs(x + s * 0.4, 18.4, 2.8, 2, 10, "#f4eee4", "#d8d0c8", 1.8);
        seg(x - 3, 12, x + 3, 12, "#2c2434", 3);
      });
    }
    P("head", () => {
      ell(34, 25, 22, 14.5, MG);
      tufts([[15, 26, -8, 3], [17, 32, -7, 5], [53, 26, 8, 3], [51, 32, 7, 5]], M(["#908c98", "#b4b0b8", "#d4d0d4"], TX.fur));
      hg(34, 25, 21, 13.6, 170, 1.9);
      for (const [x, y] of [[29, 13], [34, 12], [39, 13], [31, 16], [37, 16], [26, 15.6], [42, 15.6], [34, 18]]) ell(x + 0.5, y + 0.5, 1, 1.3, "#4c4858");
      for (const s of [-1, 1]) {
        curve([[34 + s * 14, 28], [34 + s * 17, 28.4], [34 + s * 21, 30.4]], "#3c3448", 2);
        curve([[34 + s * 13, 31], [34 + s * 16, 32], [34 + s * 19, 34.4]], "#3c3448", 2);
      }
    });
    for (const s of [-1, 1]) P("orbit" + s, () => { ell(34 + s * 9, 23, 6, 4.5, MC); hairs(34 + s * 9, 23, 5.6, 4.2, 20, "#ffffff", "#b4aca8", 1.2); }, "#6c6878");
    P("muzzle", () => { ell(34, 32, 9, 6, MC); hairs(34, 32, 8.4, 5.4, 34, "#ffffff", "#b4aca8", 1.5); }, "#6c6878");
    const squint = f >= 24 && f < 36, blink = f === 8 || f === 9;
    for (const x of [25, 43]) {
      const s = x < 34 ? 1 : -1;
      if (blink) curve([[x - 4, 24.2], [x + 0.4, 25.2], [x + 4.8, 24.2]], "#251728", 2.6);
      else P("eye" + x + (squint ? "s" : ""), () => {
        const half = squint ? 2 : 3.2;
        ell(x + 0.4, 23.8, 4.6, half, M(["#b47c14", "#f4c434", "#ffe878"], TX.speck));
        ell(x + 0.4, 24, 1.8, squint ? 1.6 : 2.6, "#251728");
        dot(x - 0.6, 22.8, "#ffffff", 0.75); dot(x + 1.6, 25, "#fff4c4", 0.35);
        const top = i => (squint ? 22.8 : 21.2) + i * s * 0.22;
        area(x - 5, 17, x + 6, 26, M(["#5c5868", "#6c6878", "#807c8c"], TX.fur), (i, j) => {
          const t = top(i - x - 0.4);
          return j < t && ((i - x - 0.4) / 5.2) ** 2 + ((j - 23.8) / 4.6) ** 2 < 1 ? 0.55 : null;
        });
        seg(x - 4.6, top(-5), x + 5.4, top(5), "#251728", 2.6);
        curve([[x - 3.6, 26.6], [x + 0.4, 27.6], [x + 4.4, 26.6]], "#4c4858", 1.4);
      }, "");
    }
    P("nose", () => {
      poly([[31, 28], [38, 28], [34.5, 32]], M(["#7c3450", "#a4546c", "#d4849c"], TX.speck, 1));
      dot(33.2, 29, "#ffc4d4", 0.6);
      seg(34.5, 31.6, 34.5, 33.6, "#3c3448", 1.6);
      curve([[30, 36.4], [32, 34.4], [34.5, 33.4], [37, 34.4], [39, 36.4]], "#3c3448", 2);
      for (const s of [-1, 1]) for (const [dx, dy] of [[4, 32], [5.6, 33.4], [4.6, 34.6]]) dot(34.5 + s * dx, dy, "#8c8490", 0.3);
    }, "");
    for (const s of [-1, 1]) {
      curve([[34.5 + s * 7, 32], [34.5 + s * 14, 33], [34.5 + s * 21, 36.4]], "#f4eee4", 1);
      curve([[34.5 + s * 7, 34], [34.5 + s * 13, 36], [34.5 + s * 18, 40.4]], "#f4eee4", 1);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return manul_cat_hi;
},
function(){
const leopard_gecko_hi = (() => {
  // ヒョウモントカゲモドキ　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const GY = M(["#a86808", "#d89410", "#f8c020", "#ffe048", "#fff490"], TX.scale, 0.8);
  const BEL = M(["#e8d4b8", "#fff0dc", "#ffffff"], TX.scale);
  const TOE = M(["#d09470", "#f4c498", "#ffe4c4"], TX.skin, 1);
  const TONG = M(["#d4547c", "#f884a4", "#ffb4c8"], TX.speck, 1.2);
  const SPOT = M(["#1c0c08", "#3c2018", "#5c3420"], TX.speck);
  function spots(list) {
    for (const [x, y, r] of list) {
      if (r > 1) { ell(x + 1.5, y + 0.8, 1.8, 1.4, SPOT, x * 0.7); ell(x + 0.6, y - 0.4, 0.9, 0.8, SPOT); }
      else ell(x + 1, y + 0.4 + r * 0.5, 1.2, 0.8 + r * 0.4, SPOT, y * 0.5);
    }
  }
  // いぼ状の粒々
  function bumps(cx, cy, rx, ry, n) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.82, x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      dot(x, y, "#fff8b0", 0.38); dot(x + 0.4, y + 0.45, "#c88408", 0.34);
    }
  }
  function glimb(key, x, y, kx, ky, fx, fy) {
    P(key, () => {
      cap(x, y, kx, ky, 4, 3, GY);
      cap(kx, ky, fx, fy, 2.8, 2.2, GY);
      bumps((x + kx) / 2, (y + ky) / 2, 3, 3.6, 8);
      for (const [a, b] of [[-5, 1], [-2, 3], [2, 3], [5, 1]]) { cap(fx, fy, fx + a, fy + b, 1.2, 0.8, TOE); dot(fx + a, fy + b, "#ffe4c4", 1); }
    }, "#5c3404");
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const sw = Math.round(Math.sin(ph) * 6) / 6;
    P("tail" + sw, () => {
      cap(46, 46, 54, 43, 6, 7.4, GY);
      cap(54, 43, 57, 32 + sw, 7.4, 6, GY);
      cap(57, 32 + sw, 52 + sw * 2, 22 + sw * 2, 6, 3, GY);
      cap(52 + sw * 2, 22 + sw * 2, 46 + sw * 3, 20 + sw * 3, 2.8, 1.2, GY);
      bumps(55, 40, 6, 9, 26); bumps(55 + sw, 29 + sw, 4.6, 6, 14);
      for (const [x, y, w] of [[54, 37, 6], [55 + sw, 28 + sw, 5]]) curve([[x - w, y + 1], [x, y - 1], [x + w, y + 0.6]], "#fff490", 1.6);
      spots([[49, 42, 2], [55, 45, 1], [54, 36, 2], [60, 30, 0], [52, 29, 1], [50 + sw * 2, 23 + sw * 2, 1], [57, 40, 0], [49, 33, 0], [58, 24 + sw, 0]]);
    }, "#5c3404");
    glimb("legBack", 44, 44, 49, 50, 50, 56);
    P("body", () => { ell(37, 43, 15, 10.5, GY, -0.12); bumps(37, 42, 14, 9, 44); }, "#5c3404");
    P("belly", () => ell(34, 49, 12, 4, BEL), "#d89410");
    P("bspot", () => spots([[36, 35, 2], [43, 38, 2], [30, 41, 1], [39, 43, 1], [47, 43, 0], [33, 35, 0], [46, 35, 1], [40, 33, 0]]), "");
    glimb("legMid", 31, 46, 36, 53, 37, 58);
    glimb("legFront", 19, 43, 13, 50, 13, 56);
    P("head", () => { ell(22, 29, 17, 13.5, GY); ell(16, 36, 12, 7.5, GY); bumps(22, 27, 16, 12, 60); }, "#5c3404");
    P("face", () => {
      ell(17, 39.5, 10, 3.6, BEL);
      spots([[20, 17, 2], [28, 19, 1], [14, 19, 1], [33, 25, 2], [34, 33, 0], [25, 16, 0], [10, 25, 0], [31, 31, 0]]);
      curve([[5, 36], [9, 38], [14, 39], [20, 38], [24, 36.6], [27, 34]], "#6c3810", 2);
      ell(7.6, 32.4, 0.9, 0.7, "#6c3810");
      ell(34.4, 27.6, 1.3, 2, "#b47408", 0.2); ell(34.6, 27.8, 0.6, 1.2, "#5c3404", 0.2);
    }, "");
    P("socket", () => ell(22, 27, 7.8, 7.8, M(["#d89410", "#f8c020", "#ffe048"])), "#5c3404");
    const blink = f === 40 || f === 41;
    if (blink) {
      P("lid", () => { ell(22, 27, 7, 7, M(["#d89410", "#f8c020", "#ffe048"], TX.scale)); curve([[15.6, 28], [19, 30.4], [23, 30.8], [28.4, 28]], "#251728", 2.6); }, "");
    } else P("eye", () => {
      ell(22, 27, 6.6, 6.6, "#2c1420");
      ell(22.5, 28, 5, 4.8, M(["#2c1830", "#4c2c44", "#8c5464"], TX.speck));
      ell(22, 27, 2.2, 5, "#140810");
      ell(20, 24.4, 1.9, 1.7, "#ffffff"); dot(25.4, 30.4, "#c4d4ff", 1.1); dot(18.4, 28, "#c4d4ff", 0.45);
      curve([[16.4, 30.6], [20, 33], [25, 32.6], [28, 30]], "#fff490", 1.4);
    }, "");
    curve([[14, 21], [18, 17.8], [25, 17.8], [30.4, 22]], "#d89410", 2.6);
    curve([[15, 19.6], [20, 17], [27, 18.4]], "#fff490", 1);
    const t = f - 12;
    if (t >= 0 && t < 18) {
      const k = t < 6 ? t / 6 : t < 12 ? 1 : (18 - t) / 6;
      P("tongue" + t, () => {
        const mx = 10, my = 38, ex = t < 6 ? 8 : 8 + (t >= 6 && t < 12 ? (t - 6) * 1.4 : 0), ey = 38 - 10 * k;
        cap(mx, my, mx - 4 * k, my - 6 * k, 2, 2, TONG);
        cap(mx - 4 * k, my - 6 * k, ex + 7 * k, ey - 1 * k, 2, 2.4, TONG);
        curve([[mx, my - 0.4], [mx - 4 * k, my - 6 * k], [ex + 6 * k, ey - 1 * k]], "#c4446c", 1);
      }, "#8c2448");
    }
    twinkle(f, 34, 40, 33);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return leopard_gecko_hi;
},
function(){
const poison_dart_frog_hi = (() => {
  // ヤドクガエル　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const BL = ["#0c1c7c", "#1434b8", "#1c5ce8", "#3c90ff", "#90d0ff"];
  const SKINB = M(BL, TX.speck, 1.5);
  const LEAF = ["#14501c", "#1c7428", "#2c9c34", "#54c444", "#98e464"];
  const DOT = M(["#080420", "#100c2c", "#28245c"], TX.speck, 1.2);
  const wet = (x, y, a) => curve([[x - 2, y + 1.4], [x - 0.6, y - 0.6], [x + 1.8, y - 1.2]], "#b8e4ff", a || 1.4);
  function blot(x, y, rx, ry) { ell(x, y, rx, ry, DOT, x); ell(x + rx * 0.7, y + ry * 0.6, rx * 0.55, ry * 0.5, DOT); ell(x - rx * 0.6, y - ry * 0.5, rx * 0.4, ry * 0.45, DOT); }
  function toes(key, x, y) {
    [[-5, 1], [0, 3], [5, 1]].forEach(([a, b], i) => {
      P(key + i, () => {
        cap(x, y, x + a, y + b, 1.6, 1.2, M(BL.slice(1), TX.speck)); ell(x + a, y + b, 1.9, 1.6, M(BL.slice(2), TX.soft, 2));
        dot(x + a - 0.5, y + b - 0.5, "#d0f0ff", 0.4);
      }, "#0c1448");
    });
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const puffv = [0, 1, 2, 3, 3, 2, 1, 0, 0, 0, 0, 0][Math.floor(f / 2) % 12];
    P("leaf", () => {
      poly([[3, 52], [9, 48.6], [14, 46], [22, 44.6], [30, 44], [40, 44.4], [48, 45], [58, 47], [65, 43], [63, 48], [61, 52], [56, 56.4], [50, 60], [41, 61.6], [32, 62], [23, 61], [15, 59], [8, 56]], M(LEAF, TX.speck, 0.5));
      poly([[3, 52], [30, 53], [58, 47], [65, 43], [61, 52], [50, 60], [32, 62], [15, 59]], M(LEAF.slice(0, 4), TX.speck));
      curve([[5, 52], [20, 55], [36, 55], [52, 51], [63, 45]], "#98e464", 2.6);
      for (const x of [13, 22, 32, 42, 51]) {
        curve([[x, 54.4], [x + 3, 56.4], [x + 5.6, 59.6]], "#54c444", 1.4);
        curve([[x - 1, 53], [x + 1, 50.4], [x + 4.4, 48.4]], "#54c444", 1.4);
        curve([[x + 2, 56], [x + 2.4, 57.6], [x + 2, 59]], "#54c444", 1);
      }
      ell(56, 51.6, 1.5, 1.1, M(["#4cb4e4", "#a4e4ff", "#ffffff"], TX.soft, 2)); dot(55.5, 51.1, "#ffffff", 0.45);
    }, "#08300c");
    for (const s of [-1, 1]) {
      P("thigh" + s, () => {
        ell(34 + s * 17, 43, 8.5, 9.5, SKINB, -s * 0.5);
        blot(34 + s * 19, 40, 2.4, 2); blot(34 + s * 17, 47, 2, 1.8); ell(34 + s * 22, 45, 1, 0.9, DOT);
        wet(34 + s * 15, 37);
      }, "#0c1448");
      toes("toeB" + s, 34 + s * 22, 51);
    }
    P("body", () => { ell(34, 37, 17, 14.5, SKINB); wet(24, 30, 2); }, "#0c1448");
    P("spots", () => {
      for (const [x, y, r] of [[21, 34, 2.2], [47, 33, 2.4], [23, 43, 1.8], [45, 43, 1.8], [34, 20, 2.6], [27, 33, 1], [42, 37, 1.1]]) blot(x, y, r, r * 0.8);
    }, "");
    for (const s of [-1, 1]) {
      P("arm" + s, () => { cap(34 + s * 11, 40, 34 + s * 12, 51, 4.2, 3, SKINB); blot(34 + s * 11.4, 44, 1.4, 1.3); curve([[34 + s * 10, 39], [34 + s * 9.8, 44], [34 + s * 10.6, 49]], "#90d0ff", 1); }, "#0c1448");
      toes("toeF" + s, 34 + s * 12, 52);
    }
    P("throat" + puffv, () => {
      ell(34, 38 + puffv, 10 + puffv * 1.6, 6 + puffv * 1.3, M(["#2c74e8", "#58a8ff", "#90d0ff", "#d0f0ff"], TX.speck, 2));
      for (const d of [-0.5, 0.2]) curve([[27 - puffv, 40 + puffv + d * 4], [34, 42 + puffv * 1.6 + d * 4], [41 + puffv, 40 + puffv + d * 4]], "#58a8ff", 1);
      if (puffv > 1) { ell(30.4, 37.6 + puffv * 0.6, 2, 1.2, "#eafaff", -0.4); dot(33, 39 + puffv, "#eafaff", 0.45); }
    }, "#0c2484");
    for (const x of [21, 47]) P("bulge" + x, () => ell(x, 20, 8, 8, SKINB), "#0c1448");
    P("brow", () => ell(34, 27, 18, 9, SKINB), "");
    const blink = f === 26 || f === 27 || f === 44;
    for (const x of [21, 47]) {
      if (blink) { curve([[x - 5.4, 19], [x - 2.6, 21.8], [x, 22.4], [x + 2.6, 21.8], [x + 5.4, 19]], "#100c2c", 2.6); curve([[x - 4, 16.6], [x, 15], [x + 4, 16.6]], "#90d0ff", 1.4); }
      else P("eye" + x, () => {
        ell(x, 20, 5.4, 5.4, "#100818");
        ell(x, 21, 4, 3.8, M(["#1c1028", "#34243c", "#6c4c6c"], TX.speck));
        ell(x, 20.4, 2.6, 3, "#0c0410");
        ell(x - 1.6, 18.2, 1.7, 1.6, "#ffffff"); dot(x + 2.2, 23, "#c4d4ff", 0.85);
        curve([[x - 3.6, 23.4], [x, 24.8], [x + 3.6, 23.4]], "#5c4c8c", 1);
      }, "#08104c");
    }
    P("details", () => {
      for (const [x, y] of [[30, 23], [37, 24], [34, 17]]) blot(x + 1, y + 1, 1.3, 1.2);
      dot(31.4, 27.4, "#100c2c", 0.65); dot(37.4, 27.4, "#100c2c", 0.65);
      curve([[22, 29], [26, 32], [30, 32.8], [34, 33.2], [38, 32.8], [42, 32], [46, 29]], "#08104c", 2);
      curve([[25, 33], [34, 34.6], [43, 33]], "#90d0ff", 1);
      wet(16, 16.6, 2); wet(42, 16.6, 2);
    }, "");
    twinkle(f, 6, 10, 53, "#c4ff9c");
    twinkle(f, 30, 57, 50, "#c4ff9c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return poison_dart_frog_hi;
},
function(){
const japanese_white_eye_hi = (() => {
  // メジロ　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const OL = ["#506410", "#748c18", "#98b422", "#bcd438", "#e0ec6c"];
  const OLIVE = M(OL, TX.feather, 0.4);
  const PET = M(["#8c0c28", "#bc1430", "#e4283c", "#ff5860", "#ff9490"], TX.soft, 0.8);
  const BARK = M(["#3c1c14", "#5c3020", "#7c482c", "#a06c40"], TX.stone);
  const GRN = M(["#0c3c1c", "#145824", "#1c782c", "#38a038", "#74c850"], TX.speck, 1.6);
  function tsubaki(key, x, y, s) {
    P(key, () => {
      for (let k = 0; k < 5; k++) {
        const a = k * Math.PI * 2 / 5 - 1.2;
        P(key + "p" + k, () => {
          ell(x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 5 * s, 5 * s, PET);
          for (const d of [-0.3, 0, 0.3]) curve([[x + Math.cos(a + d * 0.4) * 3 * s, y + Math.sin(a + d * 0.4) * 3 * s], [x + Math.cos(a + d) * 6 * s, y + Math.sin(a + d) * 6 * s], [x + Math.cos(a + d * 1.3) * 8 * s, y + Math.sin(a + d * 1.3) * 8 * s]], "#bc1430", 1);
        }, "#7c0820");
      }
    }, "#4c0418");
    P(key + "c", () => {
      ell(x, y, 3.6 * s, 3.6 * s, M(["#c88c0c", "#f4c020", "#ffe458", "#fff8a8"], TX.speck));
      for (let k = 0; k < 11; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 11) * 3.4 * s;
        seg(x, y, x + Math.cos(a) * r, y + Math.sin(a) * r, "#e8a818", 1);
        dot(x + Math.cos(a) * r, y + Math.sin(a) * r, k % 2 ? "#fff8a8" : "#c87c08", 0.42);
      }
    }, "#8c3c08");
  }
  function leaf(key, x, y, a, r) {
    P(key, () => {
      ell(x, y, r, r * 0.52, GRN, a);
      const c = Math.cos(a), s = Math.sin(a);
      seg(x - c * r * 0.9, y - s * r * 0.9, x + c * r * 0.8, y + s * r * 0.8, "#8cd060", 2);
      for (const t of [-0.45, -0.1, 0.25, 0.55]) for (const q of [-1, 1]) {
        const bx = x + c * r * t, by = y + s * r * t;
        seg(bx, by, bx + c * r * 0.25 - s * q * r * 0.32, by + s * r * 0.25 + c * q * r * 0.32, "#54b044", 1);
      }
    }, "#04200c");
  }
  function scene(f, ph) {
    const peck = f % 24;
    const dip = peck < 10 ? [0, 1, 3, 5, 6, 4, 6, 4, 2, 0][peck] : 0;
    const tail = f % 16 < 8 ? Math.round(Math.sin((f % 8) * Math.PI / 4) * 3 * 2) / 2 : 0;
    leaf("leafA", 17, 60, -0.5, 8);
    leaf("leafB", 61, 47, 1.1, 7);
    leaf("leafC", 44, 62, 0.35, 9);
    P("branch", () => {
      cap(10, 63, 24, 55, 3.4, 3, BARK);
      cap(24, 55, 46, 54, 3, 2.6, BARK);
      cap(46, 54, 58, 46, 2.6, 2, BARK);
      cap(30, 55, 38, 64, 1.8, 1.2, BARK);
      for (const [x, y] of [[12, 61], [28, 55], [41, 54], [50, 51]]) curve([[x, y], [x + 2, y - 1], [x + 4.4, y - 1.2]], "#c48c58", 1);
      for (const [x, y] of [[19, 58], [36, 54.6], [54, 49]]) { ell(x, y, 1.4, 1, "#3c1c14"); dot(x - 0.3, y - 0.3, "#a06c40", 0.4); }
    }, "#1c0c08");
    P("tail" + tail, () => {
      poly([[23, 36 - tail], [8, 33 - tail * 2], [6, 37 - tail * 2], [10, 39 - tail * 2], [8, 43 - tail * 2], [25, 45]], M(OL.slice(0, 4), TX.feather));
      curve([[10, 36 - tail * 2], [17, 38 - tail], [24, 40 - tail / 2]], "#bcd438", 2);
      curve([[11, 40 - tail * 2], [17, 41.6 - tail], [24, 43]], "#506410", 2);
      curve([[10, 34.4 - tail * 2], [17, 35.4 - tail], [23, 37 - tail]], "#98b422", 1);
    }, "#283408");
    P("feet", () => {
      for (const x of [30, 37]) {
        cap(x, 49, x, 53.4, 0.75, 0.75, M(["#4c302c", "#6c4c44", "#a47c6c"]));
        for (const d of [-2.4, 0, 2.4]) { curve([[x, 53.6], [x + d * 0.6, 54], [x + d, 55.4]], "#8c6458", 2); dot(x + d, 55.8, "#3c2420", 0.45); }
      }
    }, "");
    P("body", () => { ell(32, 39, 14, 11, OLIVE, -0.2); hairs(32, 39, 13, 10, 60, "#e0ec6c", "#748c18", 1.8); }, "#283408");
    P("belly", () => { ell(36, 45, 9, 5, M(["#c4bca0", "#e4dcc0", "#f8f4dc"], TX.fur), -0.2); hairs(36, 45, 8, 4.4, 26, "#ffffff", "#c4bca0", 1.6); }, "#98b422");
    P("wing", () => {
      ell(27, 39, 10, 5.5, M(OL.slice(0, 4), TX.soft, 0.4), 0.25);
      for (let k = 0; k < 4; k++) curve([[20 + k * 0.6, 36.4 + k * 1.9], [26, 38.6 + k * 1.8], [33.6 - k * 1.4, 41.6 + k * 0.9]], k % 2 ? "#506410" : "#e0ec6c", 1.4);
      for (const [x, y] of [[25, 35.6], [28.6, 36.6], [32, 38]]) curve([[x - 1.4, y - 0.6], [x + 0.6, y], [x + 1, y + 1.6]], "#bcd438", 1);
    }, "#384808");
    off(dip * 0.6, dip, () => {
      P("head", () => {
        ell(40, 27, 11, 10.5, OLIVE); hairs(40, 26, 10, 9.4, 44, "#e0ec6c", "#748c18", 1.4);
        ell(43, 33, 6, 4, M(["#d4a808", "#f4cc20", "#ffe858"], TX.fur));
      }, "#283408");
      P("beak", () => {
        poly([[49, 25], [59, 29], [49, 31]], M(["#2c2028", "#4c3c44", "#7c6c74"], TX.soft, 1));
        curve([[49.6, 26], [54, 27.4], [58, 29]], "#a4949c", 1);
        curve([[49.6, 28.6], [54, 29], [58.6, 29.2]], "#1c1018", 1);
        dot(51, 26.8, "#1c1018", 0.35);
      }, "#1c1018");
      P("ring", () => {
        ell(44, 25, 5.2, 5.2, "#ffffff");
        for (let k = 0; k < 16; k++) { const a = k * 0.393; dot(44 + Math.cos(a) * 4.2, 25 + Math.sin(a) * 4.2, k % 2 ? "#dce0e8" : "#c4ccd8", 0.3); }
      }, "#98a41c");
      if (f === 18 || f === 19) curve([[41, 24.8], [44, 26.4], [47, 24.8]], "#251728", 2.6);
      else P("eye", () => { ell(44, 25, 3, 3, "#1c0c14"); ell(44, 25.8, 1.8, 1.4, "#4c2c24"); dot(43, 24, "#ffffff", 0.95); dot(45.4, 26.4, "#e8d4c4", 0.4); }, "");
      curve([[47.6, 27.4], [49, 27], [50.4, 27.2]], "#384808", 2);
    });
    tsubaki("flowerA", 58, 36, 0.9);
    tsubaki("flowerB", 20, 56, 0.75);
    if (dip >= 6) { star(61, 32, 1); glint(64, 28, "#ffe458", true); glint(56, 27, "#ffe458", true); }
    twinkle(f, 14, 63, 41);
    twinkle(f, 38, 17, 53);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return japanese_white_eye_hi;
},
function(){
const crested_ibis_hi = (() => {
  // トキ　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const TKL = ["#d88494", "#f4a8ac", "#ffc8c0", "#ffe0d8", "#fff4f0"];
  const TK = M(TKL, TX.feather);
  const BACK = M(["#c46c84", "#e8909c", "#f4a8ac"], TX.feather);
  const FACE = M(["#a40c20", "#d8202c", "#f84c3c"], TX.speck, 1.4);
  const LEG = M(["#a42c2c", "#d84838", "#f87858"], TX.scale, 1.2);
  const BILL = M(["#241c28", "#3c3040", "#74647c"], TX.soft, 2);
  function wing(key, a, m, line) {
    P(key, () => {
      const sx = 31, sy = 37;
      for (let k = 4; k >= 0; k--) {
        const b = a - k * 0.19, L = 25 - k * 2.4;
        P(key + "q" + k, () => {
          const ex = sx + Math.cos(b) * L, ey = sy + Math.sin(b) * L;
          cap(sx - k, sy + k, ex, ey, 4, 1.8, m);
          seg(sx - k, sy + k, ex, ey, "#fff4f0", 1);
          for (let s = 0.35; s < 0.95; s += 0.15) {
            const px = sx - k + (ex - sx + k) * s, py = sy + k + (ey - sy - k) * s, w = 4 - 2.2 * s;
            for (const q of [-1, 1]) seg(px, py, px + Math.cos(b) * 2.4 - Math.sin(b) * q * w * 0.8, py + Math.sin(b) * 2.4 + Math.cos(b) * q * w * 0.8, "#e8909c", 1);
          }
        }, "#c46c84");
      }
      ell(sx, sy + 1, 7, 5.5, m);
      for (const [dx, dy] of [[-3, -1], [1, -2], [3, 1], [-1, 2]]) curve([[sx + dx - 2, sy + dy], [sx + dx, sy + dy + 1.6], [sx + dx + 2, sy + dy]], "#ffc8c0", 1);
    }, line);
  }
  function scene(f, ph) {
    const open = Math.round((1 - Math.cos(ph)) / 2 * 12) / 12, bob = f % 24 < 12 ? 0 : 1;
    const flut = Math.round(Math.sin(f * Math.PI / 6) * 1.5 * 2) / 2;
    wing("wb" + open, -2.2 - open * 0.25 + 0.35, BACK, "#6c2c44");
    P("legStand", () => {
      cap(35, 51, 35, 66, 1.4, 1.3, LEG);
      cap(35, 67, 41, 68.4, 0.8, 0.5, LEG); cap(35, 67, 30, 68.4, 0.8, 0.5, LEG); cap(35, 67, 37, 69.2, 0.8, 0.5, LEG);
      ell(35, 59, 1.9, 1.5, LEG);
    }, "#5c1414");
    P("legUp", () => {
      cap(30, 50, 25, 56, 1.8, 1.4, LEG); cap(25, 56, 31, 58, 1.2, 1.1, LEG);
      for (const d of [-1.2, 0.2, 1.4]) curve([[30.6, 58], [32.6, 58.4 + d * 0.6], [33.4, 60 + d]], "#d84838", 2);
    }, "#5c1414");
    P("tail", () => {
      poly([[20, 40], [5, 50], [7, 53], [11, 52], [12, 55], [26, 50]], M(TKL.slice(0, 4), TX.feather));
      curve([[8, 51], [14, 47.4], [21, 44]], "#ffe0d8", 2);
      curve([[12, 53.4], [18, 50], [24, 47]], "#d88494", 2);
      curve([[10, 52], [16, 48.6], [23, 45.6]], "#d88494", 1);
    }, "#6c2c44");
    P("body", () => {
      ell(32, 43, 15, 10, TK, -0.28);
      for (let r = 0; r < 4; r++) for (let k = 0; k < 6; k++) {
        const x = 23 + k * 3.8 + (r & 1) * 1.8, y = 42 + r * 2.8 - k * 0.9;
        curve([[x - 1.7, y], [x, y + 1.4], [x + 1.7, y - 0.4]], r < 2 ? "#f4a8ac" : "#e8949c", 1);
      }
    }, "#6c2c44");
    off(0, bob, () => {
      P("neck", () => {
        cap(41, 40, 47, 31, 6, 3.8, TK);
        cap(47, 31, 45, 22, 3.8, 4, TK);
        for (let k = 0; k < 8; k++) curve([[41.6 + (k % 3) * 2, 40 - k * 2], [43 + (k % 3) * 2, 37.6 - k * 2], [45.4 + (k % 2), 36.4 - k * 2]], "#f4a8ac", 1);
      }, "#6c2c44");
      P("crest" + flut, () => {
        for (let k = 0; k < 4; k++) {
          const ex = 31 + k * 2, ey = 11 + k * 5 + (k % 2 ? flut : -flut);
          cap(43, 17 + k, ex, ey, 2, 0.8, M(TKL.slice(1), TX.soft));
          curve([[43, 17 + k], [(43 + ex) / 2, (17 + k + ey) / 2 - 0.3], [ex, ey]], "#e8909c", 1);
        }
      }, "#8c3c54");
      P("head", () => { ell(47, 19, 7.5, 6.5, TK); hairs(46, 18, 6.4, 5.4, 16, "#fff4f0", "#f4a8ac", 1.4); }, "#6c2c44");
      P("bill", () => {
        for (let k = 0; k <= 24; k++) {
          const t = k / 24, x = 54 + t * 11, y = 20 + t * t * 15, r = 2.1 - t * 1.2;
          ell(x, y, r, r, k > 20 ? M(["#a81c14", "#e0382c", "#ff7c64"]) : BILL);
        }
        curve([[54, 19], [57.4, 20], [60, 22.4], [62.4, 26.6]], "#a494ac", 1);
        curve([[54.4, 21.2], [58, 23], [61, 27]], "#140c18", 1);
      }, "#140c18");
      P("mask", () => { ell(51, 20, 5.2, 4.6, FACE); for (let k = 0; k < 10; k++) { const a = k * 0.63; dot(51 + Math.cos(a) * 4, 20 + Math.sin(a) * 3.4, "#f87060", 0.3); } }, "#7c0818");
      P("iris", () => ell(51, 19, 2.7, 2.7, M(["#c89008", "#ffd428", "#fff088"])), "#8c5008");
      if (f === 14 || f === 15) curve([[48.6, 19], [51, 20.6], [53.8, 19]], "#251728", 2.6);
      else P("pupil", () => { ell(51, 19, 1.6, 1.7, "#251728"); dot(50.4, 18.3, "#ffffff", 0.6); }, "");
    });
    wing("wf" + open, 2.85 + open * 1.15, TK, "#6c2c44");
    twinkle(f, 24, 14, 62, "#ffc8d4");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return crested_ibis_hi;
},
function(){
const silkworm_cocoon_hi = (() => {
  // カイコと繭　12fps・48コマ
  const S = 72;
  const size = 164, Z = size / S, N = size * size;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(size, size);
  const data = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(N), mist = new Uint8Array(N);
  const cache = new Map(), pool = [], post = [], rampCache = new Map(), hexCache = {};
  let g = fb, ox = 0, oy = 0, misted = false;

  function pack(r, gg, b) { return (0xff000000 | (b << 16) | (gg << 8) | r) >>> 0; }
  function hex(h) {
    let c = hexCache[h];
    if (c === undefined) { const n = parseInt(h.slice(1), 16); c = hexCache[h] = pack(n >> 16 & 255, n >> 8 & 255, n & 255); }
    return c;
  }
  function mix(a, b, t) {
    const r = a & 255, gg = a >> 8 & 255, bb = a >> 16 & 255;
    return pack(Math.round(r + ((b & 255) - r) * t), Math.round(gg + ((b >> 8 & 255) - gg) * t), Math.round(bb + ((b >> 16 & 255) - bb) * t));
  }
  function ramp(list) {
    let out = rampCache.get(list);
    if (out) return out;
    const src = list.map(hex);
    src.unshift(mix(src[0], hex("#1c0c30"), 0.28));
    src.push(mix(src[src.length - 1], hex("#fffbe8"), 0.4));
    const n = (src.length - 1) * 3 + 1;
    out = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = i / 3, k = Math.min(src.length - 2, Math.floor(p));
      out[i] = mix(src[k], src[k + 1], p - k);
    }
    rampCache.set(list, out);
    return out;
  }
  function hash(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  // 質感（明るさの増減を返す）
  const TX = {
    soft: (x, y) => (noise(x * 0.55, y * 0.55) - 0.5) * 0.09,
    speck: (x, y, X, Y) => (noise(x * 0.8, y * 0.8) - 0.5) * 0.1 + (hash(X, Y) > 0.93 ? 0.14 : hash(X, Y) < 0.06 ? -0.14 : 0),
    crumb: (x, y) => { const a = noise(x * 1.15, y * 1.15), b = noise(x * 1.15 - 0.4, y * 1.15 - 0.4); return (a - b) * 0.75 + (noise(x * 0.4, y * 0.4) - 0.5) * 0.18; },
    wood: (x, y) => { const w = y * 1.5 + noise(x * 0.12, y * 0.35) * 5; return (Math.abs((w % 2 + 2) % 2 - 1) < 0.28 ? -0.14 : 0.02) + (noise(x * 0.3, y * 2) - 0.5) * 0.09; },
    weave: (x, y, X, Y) => ((X % 3 === 0) !== (Y % 3 === 0) ? -0.07 : 0.03) + (noise(x * 0.25, y * 0.25) - 0.5) * 0.08,
    fur: (x, y) => (noise(x * 1.7 + y * 0.35, y * 0.6) - 0.5) * 0.24 + (noise(x * 0.35, y * 0.35) - 0.5) * 0.08,
    feather: (x, y) => { const w = (x * 0.55 + y * 0.9) + noise(x * 0.4, y * 0.4) * 1.6; return ((w % 1.5 + 1.5) % 1.5 < 0.35 ? -0.11 : 0.03); },
    skin: (x, y) => (noise(x * 0.4, y * 0.4) - 0.5) * 0.035,
    scale: (x, y) => { const row = Math.floor(y / 1.6), u = ((x / 1.9 + (row & 1) * 0.5) % 1 + 1) % 1 - 0.5, v = ((y / 1.6) % 1 + 1) % 1; return u * u * 4 + v * v > 1.05 ? -0.13 : 0.03; },
    stone: (x, y, X, Y) => (noise(x * 0.5, y * 0.5) - 0.5) * 0.16 + (hash(X, Y) > 0.95 ? 0.12 : hash(X, Y) < 0.05 ? -0.12 : 0),
    gloss: (x, y) => { const w = noise(x * 0.18 + 3, y * 0.6); return w > 0.64 ? (w - 0.64) * 0.7 : 0; }
  };
  const mats = new Map();
  // M(色の並び, 質感, 光沢)
  function M(r, tex, sh) { return { r: ramp(r), tex: tex || TX.soft, sh: sh || 0 }; }
  function mat(m) {
    if (typeof m === "string" || m.r) return m;
    let o = mats.get(m);
    if (!o) mats.set(m, o = M(m));
    return o;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, t, x, y, X, Y) {
    const r = m.r, n = r.length;
    t += m.tex(x, y, X, Y) + (B4[(Y & 3) * 4 + (X & 3)] / 16 - 0.47) * 0.05;
    const k = Math.round(t * (n - 3)) + 1;
    return r[k < 0 ? 0 : k >= n ? n - 1 : k];
  }

  function put(X, Y, c) { if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) g[Y * size + X] = c; }
  // 設計座標の範囲を1画素ずつ塗る。fnは色(0なら塗らない)を返す
  function scan(x0, y0, x1, y1, fn) {
    const xa = Math.floor((x0 + 0.5) * Z), xb = Math.ceil((x1 + 0.5) * Z);
    const ya = Math.floor((y0 + 0.5) * Z), yb = Math.ceil((y1 + 0.5) * Z);
    for (let Y = ya; Y <= yb; Y++) {
      for (let X = xa; X <= xb; X++) {
        const c = fn((X + 0.5) / Z - 0.5, (Y + 0.5) / Z - 0.5, X, Y);
        if (c) put(X + ox, Y + oy, c);
      }
    }
  }
  function ell(cx, cy, rx, ry, m, a) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const ca = Math.cos(a || 0), sa = Math.sin(a || 0), R = Math.max(rx, ry);
    scan(cx - R, cy - R, cx + R, cy + R, (x, y, X, Y) => {
      const u = ((x - cx) * ca + (y - cy) * sa) / rx, v = ((y - cy) * ca - (x - cx) * sa) / ry;
      const d = u * u + v * v;
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = u * ca - v * sa, ny = u * sa + v * ca, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.45) / 1.45;
      if (ny > 0.45 && nx > 0.1 && d > 0.72) t += 0.1;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function cap(x0, y0, x1, y1, r0, r1, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, X, Y) => {
      let s = ((x - x0) * dx + (y - y0) * dy) / L;
      s = s < 0 ? 0 : s > 1 ? 1 : s;
      const ex = x - x0 - s * dx, ey = y - y0 - s * dy, w = r0 + (r1 - r0) * s, d = (ex * ex + ey * ey) / (w * w);
      if (d > 1) return 0;
      if (flat) return flat;
      const nx = ex / w, ny = ey / w, nz = Math.sqrt(1 - d);
      let t = (-0.45 * nx - 0.55 * ny + 0.7 * nz + 0.4) / 1.4;
      if (ny > 0.4 && d > 0.72) t += 0.09;
      if (m.sh) { const h = -0.34 * nx - 0.42 * ny + 0.84 * nz; if (h > 0.93) t += (h - 0.93) * 7 * m.sh; }
      return shade(m, t, x, y, X, Y);
    });
  }
  function inside(p, x, y) {
    let c = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function poly(p, m) {
    m = mat(m);
    const flat = typeof m === "string" ? hex(m) : 0;
    let a = 999, b = 999, c = -999, d = -999;
    for (const q of p) { a = Math.min(a, q[0]); b = Math.min(b, q[1]); c = Math.max(c, q[0]); d = Math.max(d, q[1]); }
    scan(a, b, c, d, (x, y, X, Y) => {
      if (!inside(p, x, y)) return 0;
      if (flat) return flat;
      let t = 1 - ((x - a) / (c - a || 1) * 0.45 + (y - b) / (d - b || 1) * 0.55);
      t = 0.1 + t * 0.78;
      if (!inside(p, x - 0.7, y - 0.8)) t += 0.2;
      else if (!inside(p, x + 0.8, y + 0.9)) t -= 0.18;
      return shade(m, t, x, y, X, Y);
    });
  }
  // fnが明るさ(0〜1)を返す自由な形
  function area(x0, y0, x1, y1, m, fn) {
    m = mat(m);
    scan(x0, y0, x1, y1, (x, y, X, Y) => { const t = fn(x, y); return t === null ? 0 : shade(m, t, x, y, X, Y); });
  }
  function rect(x, y, w, h, c) {
    const col = hex(c);
    for (let Y = Math.round(y * Z); Y < Math.round((y + h) * Z); Y++)
      for (let X = Math.round(x * Z); X < Math.round((x + w) * Z); X++) put(X + ox, Y + oy, col);
  }
  // 太さwは仕上がりの画素数
  function seg(x0, y0, x1, y1, c, w) {
    const col = hex(c), W = w || 1.6, h = Math.floor(W / 2);
    const X0 = (x0 + 0.5) * Z, Y0 = (y0 + 0.5) * Z, X1 = (x1 + 0.5) * Z, Y1 = (y1 + 0.5) * Z;
    const n = Math.ceil(Math.max(Math.abs(X1 - X0), Math.abs(Y1 - Y0), 1)), k = Math.max(1, Math.round(W));
    for (let i = 0; i <= n; i++) {
      const X = Math.floor(X0 + (X1 - X0) * i / n) - h, Y = Math.floor(Y0 + (Y1 - Y0) * i / n) - h;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) put(X + a + ox, Y + b + oy, col);
    }
  }
  function path(p, c, w) { for (let i = 1; i < p.length; i++) seg(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], c, w); }
  // なめらかな曲線
  function curve(p, c, w) {
    const pts = [];
    for (let i = 0; i < p.length - 1; i++) {
      const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)];
      for (let s = 0; s < 8; s++) {
        const t = s / 8, t2 = t * t, t3 = t2 * t;
        pts.push([0, 1].map(k => 0.5 * (2 * b[k] + (d[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t2 + (3 * b[k] - a[k] - 3 * d[k] + e[k]) * t3)));
      }
    }
    pts.push(p[p.length - 1]);
    path(pts, c, w);
  }
  function dot(x, y, c, r) { ell(x, y, r || 0.5, r || 0.5, c); }
  function off(dx, dy, fn) {
    const a = ox, b = oy;
    ox += Math.round(dx * Z); oy += Math.round(dy * Z); fn(); ox = a; oy = b;
  }
  // 部品を1回だけ描いて使い回す。line=輪郭色(""でなし)、shadow=下の部品へ落とす影
  function P(key, fn, line, shadow) {
    let L = cache.get(key);
    if (!L) {
      const prev = g, a = ox, b = oy, buf = pool.pop() || new Uint32Array(N);
      g = buf; ox = 0; oy = 0; fn(); g = prev; ox = a; oy = b;
      const idx = [], col = [], ol = [], sh = [];
      const s2 = size * 3 + 2;
      for (let i = 0; i < N; i++) {
        if (buf[i]) { idx.push(i); col.push(buf[i]); continue; }
        if (buf[i - 1] || buf[i + 1] || buf[i - size] || buf[i + size]) ol.push(i);
        else if (buf[i - s2] || buf[i - size * 2 - 1]) sh.push(i);
      }
      buf.fill(0); pool.push(buf);
      L = { idx: Int32Array.from(idx), col: Uint32Array.from(col), ol: Int32Array.from(ol), sh: Int32Array.from(sh), line: line === "" ? 0 : hex(line || "#251728") };
      cache.set(key, L);
    }
    const d = oy * size + ox, idx = L.idx, col = L.col;
    if (shadow !== false && L.line) {
      const sh = L.sh;
      for (let i = 0; i < sh.length; i++) { const j = sh[i] + d, c = g[j]; if (c) g[j] = (c - ((c >>> 2) & 0x003f3f3f)) >>> 0; }
    }
    if (L.line) { const ol = L.ol; for (let i = 0; i < ol.length; i++) { const j = ol[i] + d; if (g[j]) g[j] = L.line; } }
    for (let i = 0; i < idx.length; i++) g[idx[i] + d] = col[i];
  }
  function glint(x, y, c, big) {
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy, col = hex(c);
    post.push(X, Y, col, X - 1, Y, col, X, Y - 1, col, X - 1, Y - 1, col);
    if (big) post.push(X + 1, Y, col, X, Y + 1, col, X - 2, Y, col, X, Y - 2, col);
  }
  function star(x, y, r, c) {
    if (r < 0) return;
    const X = Math.floor((x + 0.5) * Z) + ox, Y = Math.floor((y + 0.5) * Z) + oy;
    const W = hex("#ffffff"), C = hex(c || "#ffe66d"), len = Math.round(r * Z * 1.15) + 1;
    for (let k = -1; k <= 1; k++) for (let j = -1; j <= 1; j++) post.push(X + k, Y + j, k && j ? C : W);
    for (let k = 2; k <= len; k++) {
      const col = k > len * 0.55 ? C : W;
      post.push(X - k, Y, col, X + k, Y, col, X, Y - k, col, X, Y + k, col);
    }
  }
  function twinkle(f, at, x, y, c) {
    const t = (f - at + 48) % 48;
    if (t < 8) star(x, y, [0, 1, 2, 3, 3, 2, 1, 0][t], c);
  }
  function puff(x, y, r) {
    const cx = (x + 0.5) * Z + ox, cy = (y + 0.5) * Z + oy, R = r * Z;
    for (let Y = Math.floor(cy - R); Y <= cy + R; Y++) {
      for (let X = Math.floor(cx - R); X <= cx + R; X++) {
        if (X > 1 && Y > 1 && X < size - 2 && Y < size - 2 && (X + 0.5 - cx) ** 2 + (Y + 0.5 - cy) ** 2 <= R * R) { mist[Y * size + X] = 1; misted = true; }
      }
    }
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k += 0.4) {
      const ph = ((k - f / 2 + seed * 5) % 12 + 12) % 12;
      if (ph >= 8) continue;
      const sx = x + 0.5 + Math.sin(k * 0.5 - f * Math.PI / 12 + seed) * 1.7;
      puff(sx, y - k, (0.3 + 0.65 * Math.sin((ph + 0.4) / 8.8 * Math.PI)) * (k > h - 4 ? 0.7 : 1));
    }
  }
  function eye(x, y, shut) {
    const cx = x + 0.5, cy = y + 1.5;
    if (shut) { curve([[cx - 2.2, cy + 0.2], [cx, cy + 1.2], [cx + 2.2, cy + 0.2]], "#251728", 2); return; }
    ell(cx, cy, 2, 2.6, "#251728");
    ell(cx, cy + 1, 1.4, 1.3, "#6c3c40");
    ell(cx, cy + 0.2, 1.1, 1.4, "#160c18");
    dot(cx - 0.6, cy - 1, "#ffffff", 0.8);
    dot(cx + 0.8, cy + 1.2, "#ffd8c8", 0.45);
  }
  function ink(c) { return pack(20 + (c & 255) * 0.2 | 0, 10 + (c >> 8 & 255) * 0.17 | 0, 30 + (c >> 16 & 255) * 0.22 | 0); }
  function flush() {
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1, i = y * size + 1; x < size - 1; x++, i++) {
        let c = fb[i];
        if (!c) {
          const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size] || fb[i - size * 2];
          c = n ? ink(n) : 0;
        }
        data[i] = c;
      }
    }
    if (misted) {
      const edge = hex("#968db3"), body = hex("#f4f6ff"), low = hex("#d4d8f4");
      for (let i = size * 2; i < N - size * 2; i++) {
        if (mist[i]) data[i] = mist[i + 1] && mist[i + size] ? body : low;
        else if (!data[i] && (mist[i - 1] || mist[i + 1] || mist[i - size] || mist[i + size])) data[i] = edge;
      }
    }
    for (let i = 0; i < post.length; i += 3) {
      const X = post[i], Y = post[i + 1];
      if (X > 0 && Y > 0 && X < size - 1 && Y < size - 1) data[Y * size + X] = post[i + 2];
    }
    ctx.putImageData(img, 0, 0);
  }
  // 毛並み：楕円の中に外向きへ流れる短い毛を散らす
  function hairs(cx, cy, rx, ry, n, light, dark, len) {
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996, r = Math.sqrt((i + 0.5) / n) * 0.86;
      const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry;
      const dx = Math.cos(a) * r * 0.9, dy = Math.sin(a) * r * 0.6 + 0.6, k = (len || 1.6) / (Math.hypot(dx, dy) || 1);
      const lit = Math.cos(a) * r * 0.5 + Math.sin(a) * r * 0.8 < 0.05;
      seg(x, y, x + dx * k, y + dy * k, lit ? light : dark, 1);
    }
  }

  const MUL = M(["#165820", "#22802c", "#34a834", "#60c844", "#a0e868"], TX.speck, 0.4);
  const SILK = M(["#b4b4cc", "#d8d8e8", "#f4f4fc", "#ffffff"], TX.skin, 1);
  const COC = M(["#b4b4cc", "#d8d8e8", "#f4f4fc", "#ffffff"], TX.fur, 0.6);
  const SNOUT = M(["#c4b8b0", "#e4dcd4", "#f8f4ec"], TX.skin);
  // 円形に葉をかじり取る（画素を消す）
  function erase(cx, cy, r2) {
    scan(cx - 7, cy - 7, cx + 7, cy + 7, (x, y, X, Y) => {
      const a = Math.atan2(y - cy, x - cx), w = r2 * (1 + 0.12 * Math.sin(a * 9));
      if ((x - cx) ** 2 + (y - cy) ** 2 < w) g[(Y + oy) * size + X + ox] = 0;
      return 0;
    });
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const chew = f % 12 < 6;
    const bite = Math.floor((f % 48) / 12);
    P("leaf" + bite, () => {
      poly([[3, 40], [5, 34], [9, 29], [13, 28], [18, 27], [20, 22.6], [23, 19], [28, 18.4], [34, 17], [40, 17.6], [45, 19], [47.6, 22.4], [50, 26], [55, 25.8], [60, 27], [63.6, 32], [65, 38], [63.6, 44], [61, 50], [56, 54], [50, 58], [42, 60.6], [34, 62], [26, 60.6], [18, 58], [12, 55], [7, 51], [4, 45]], MUL);
      const vein = (p, w) => { curve(p.map(q => [q[0] + 0.4, q[1] + 0.5]), "#22802c", w); curve(p, "#a0e868", w); };
      vein([[33, 62], [34, 45], [35, 20]], 2.6);
      for (const [x, y, x2, y2] of [[34, 52, 12, 42], [34, 40, 18, 29], [34, 52, 58, 42], [34, 40, 49, 27], [34, 30, 27, 22], [34.6, 29, 42, 21]]) {
        vein([[x, y], [(x + x2) / 2, (y + y2) / 2 + 0.6], [x2, y2]], 1.4);
        for (const s of [0.4, 0.7]) {
          const bx = x + (x2 - x) * s, by = y + (y2 - y) * s;
          seg(bx, by, bx + (x2 > x ? 1.2 : -1.2), by - 5, "#60c844", 1);
          seg(bx, by, bx + (x2 > x ? 5 : -5), by + 1.4, "#60c844", 1);
        }
      }
      erase(7, 33, 20 + bite * 4);
    }, "#08300c");
    P("stem", () => cap(33, 61, 37, 66, 1.6, 1.2, MUL), "#08300c");
    P("cocoon", () => {
      ell(48, 40, 10, 15, COC, 0.45);
      for (let k = -3; k <= 3; k++) curve([[41 + k * 0.8, 36 + k * 4], [47 + k * 0.8, 33.6 + k * 4], [54 + k * 0.4, 37 + k * 4]], k % 2 ? "#d8d8e8" : "#ffffff", 1);
      for (let k = 0; k < 40; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 40), x = 48 + Math.cos(a) * r * 8, y = 40 + Math.sin(a) * r * 11;
        seg(x, y, x + Math.cos(a * 1.7) * 2.4, y + Math.sin(a * 1.7) * 1.4, k % 3 ? "#e8e8f4" : "#c8c8de", 1);
      }
      curve([[43, 48], [50, 47], [54, 42]], "#b4b4cc", 1.6);
    }, "#54547c");
    curve([[55, 27], [58.6, 24], [61.4, 22.6]], "#f4f4fc", 1); curve([[55, 27], [59, 26.6], [62.6, 27.8]], "#e8e8f4", 1);
    curve([[40, 54], [36.6, 56.6], [32.6, 57]], "#f4f4fc", 1); curve([[40, 54], [38, 57.6], [37.6, 60]], "#e8e8f4", 1);
    [[37, 52], [32, 51], [27, 49], [22, 47], [18, 43]].forEach((p, i) => {
      const w = Math.round(Math.max(0, Math.sin(ph * 4 - i * 1.1)) * 3 * 2) / 2;
      P("seg" + i + "_" + w, () => {
        ell(p[0], p[1] - w, 5.6, 6.2 + w * 0.2, SILK);
        curve([[p[0] - 1.6, p[1] - w - 5.4], [p[0] + 1.6, p[1] - w - 1], [p[0] + 1.6, p[1] - w + 4.4]], "#c8c8de", 1.4);
        ell(p[0] + 1.6, p[1] + 2.4 - w, 0.75, 0.9, "#8c8cb4");
        if (i === 1 || i === 3) curve([[p[0] - 2.6, p[1] - w - 3], [p[0] - 1, p[1] - w - 4.4], [p[0] + 0.8, p[1] - w - 3.6]], "#a4a4bc", 1.6);
        if (i < 4) { ell(p[0] + 0.5, p[1] + 6.8 - w, 1.7, 1.2, M(["#a07c58", "#c4a47c", "#e8d0a8"])); }
      }, "#54547c");
    });
    P("tailend", () => { ell(40, 51, 3, 3, SILK); curve([[41, 49], [42.6, 46.6], [43.4, 45]], "#54547c", 2); dot(41.4, 47.4, "#8c8cb4", 0.4); }, "#54547c");
    const hx = chew ? 12 : 13, hy = chew ? 36 : 38;
    off(hx - 12, hy - 36, () => {
      P("head", () => { ell(14, 37, 7.6, 7, SILK); curve([[16.6, 31], [19, 35], [18.6, 40]], "#c8c8de", 1.4); }, "#54547c");
      P("face", () => {
        ell(10, 35, 4, 4.4, SNOUT);
        ell(15, 34.4, 1.4, 1.9, "#251728"); dot(14.5, 33.5, "#ffffff", 0.55);
        ell(10, 34, 1.2, 1.2, "#251728"); dot(9.6, 33.5, "#ffffff", 0.4);
        ell(17.4, 39, 1.8, 1.2, "#ffb4bc");
      }, "#8c8cb4");
    });
    if (chew) curve([[hx - 4.2, hy + 1.2], [hx - 2.6, hy + 2], [hx - 1, hy + 1.2]], "#6c4c40", 2.6);
    else { ell(hx - 2.6, hy + 2, 1.8, 1.5, "#6c4c40"); dot(hx - 2.6, hy + 2.5, "#e47c7c", 0.6); }
    if (!chew) { ell(5, 34 + bite, 1.2, 0.9, "#60c844", 0.5); ell(8, 43.6, 0.9, 0.8, "#a0e868", -0.4); }
    twinkle(f, 4, 52, 31, "#c4d4ff");
    twinkle(f, 20, 44, 45, "#c4d4ff");
    twinkle(f, 36, 57, 40, "#c4d4ff");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    fb.fill(0); post.length = 0;
    if (misted) { mist.fill(0); misted = false; }
    g = fb; ox = 0; oy = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return silkworm_cocoon_hi;
}
]);
