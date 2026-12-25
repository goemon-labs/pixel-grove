window.pixelBatch("4021-hi",[
function(){
const sushi_chef_hi = (() => {
  // 寿司職人　12fps・48コマ
  const S = 76;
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

  const SKIN = M(["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const FACE = M(["#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const SL = "#6c3020";
  function hand(key, x, y, r) {
    P(key, () => {
      const R = r || 3.2;
      ell(x, y, R, R * 0.94, SKIN);
      for (const d of [-0.45, 0.05, 0.55]) curve([[x + d * R, y + R * 0.15], [x + d * R + 0.15, y + R * 0.75]], "#c87c54", 1);
      dot(x - R * 0.35, y - R * 0.4, "#ffe8d0", 0.5);
    }, SL);
  }
  // 目・頬・口。eyes=[左x, 右x]はface中心からの差
  function features(x, y, f, mouth) {
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    for (const q of [-1, 1]) {
      const cx = x + q * 8.6 + 0.2;
      ell(cx, y + 3.8, 2, 1.15, "#ff9c90");
      for (const d of [-0.9, 0.4]) seg(cx + d, y + 4.4, cx + d + 0.6, y + 3.2, "#f47870", 1);
    }
    curve([[x + 0.6, y + 2.2], [x + 1.1, y + 3], [x + 0.2, y + 3.3]], "#d8906c", 1);
    if (mouth === "smile") curve([[x - 2, y + 4.4], [x - 0.8, y + 5.5], [x + 0.2, y + 5.7], [x + 1.2, y + 5.5], [x + 2.4, y + 4.4]], SL, 2);
    else if (mouth === "open") { ell(x + 0.2, y + 5.2, 1.9, 1.9, "#8c2430"); ell(x + 0.2, y + 6.2, 1.3, 0.8, "#ff7c78"); }
    else { ell(x, y + 5, 1.7, 0.9, "#d42c48"); dot(x - 0.4, y + 4.7, "#ff8c98", 0.4); }
  }
  // 髪のつや
  function locks(lines, c) { for (const p of lines) curve(p, c, 1); }
  const WH = M(["#a8b0cc", "#d0d8ec", "#eef2fc", "#ffffff"], TX.weave);
  const NV = M(["#10163c", "#1c2860", "#2c3c88", "#4860b4"], TX.weave);
  const HAIR = M(["#1c1018", "#34202c", "#54384c"], TX.fur, 1);
  const TUNA = M(["#b41c28", "#e4383c", "#ff6c58", "#ff9c80"], TX.speck, 1.6);
  function nigiri(key, x, y) {
    P(key + "r", () => {
      ell(x, y + 2, 7, 3.6, M(["#cfc6b4", "#f0eadc", "#fffcf4"]));
      for (let i = 0; i < 26; i++) ell(x + (hash(i, 1) - 0.5) * 11, y + 2.6 + (hash(1, i) - 0.5) * 4, 0.8, 0.5, i % 3 ? "#fffcf4" : "#d8ceb8", i);
    }, "#6c5444");
    P(key + "f", () => {
      poly([[x - 8, y], [x - 5, y - 3], [x + 5, y - 3], [x + 9, y - 1], [x + 8, y + 2], [x + 4, y], [x - 5, y], [x - 8, y + 2]], TUNA);
      for (const d of [-4.4, -0.8, 2.8]) curve([[x + d, y - 2.8], [x + d + 1.4, y - 1.6], [x + d + 2.2, y - 0.2]], "#ffc8b8", 1);
      seg(x - 4, y - 2.2, x - 1, y - 2.2, "#fff0e8", 2);
    }, "#6c0c18");
  }
  function scene(f, ph) { off(2, 2, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const t = f % 24;
    const press = t < 12 ? (t % 6 < 3 ? 2 : 0) : 0;
    const bob = press ? 1 : 0;
    P("legs", () => {
      for (const x of [25, 38]) { poly([[x, 58], [x + 9, 58], [x + 9, 66], [x, 66]], NV); curve([[x + 3, 58], [x + 3.6, 62], [x + 3, 66]], "#10163c", 1); }
    });
    P("shoes", () => { for (const x of [28, 44]) { ell(x, 66, 6, 2.6, HAIR); curve([[x - 3.6, 65], [x, 64.2], [x + 3, 65]], "#7c5c74", 1); } });
    off(0, bob, () => {
      P("coat", () => {
        poly([[26, 35], [46, 35], [54, 44], [50, 60], [22, 60], [18, 44]], WH);
        for (const q of [-1, 1]) { curve([[36 + q * 12, 40], [36 + q * 11, 46], [36 + q * 13, 52]], "#a8b0cc", 1); curve([[36 + q * 8, 40], [36 + q * 10, 45]], "#d0d8ec", 1); }
      });
      P("apron", () => {
        poly([[25, 48], [47, 48], [50, 63], [22, 63]], NV);
        poly([[24, 46.6], [49, 46.6], [49, 49.6], [24, 49.6]], M(["#2c3c88", "#4860b4", "#7088d4"], TX.weave));
        for (const x of [30, 41]) curve([[x, 50], [x + (x > 36 ? 1.4 : -1.4), 56], [x + (x > 36 ? 1.8 : -1.8), 62.6]], "#10163c", 1.4);
        curve([[33, 50], [32.6, 56], [33.4, 62]], "#4860b4", 1);
        for (let x = 32; x <= 39.6; x += 1.3) dot(x + 0.3, 53.4, "#e4e8ff", 0.42);
        curve([[34, 55.4], [36, 56.4], [38, 55.4]], "#e4e8ff", 1.6);
      }, "#080c24");
      P("collar", () => {
        ell(36, 34, 5, 3, SKIN);
      }, "#a8b0cc");
      curve([[29, 35], [32.4, 40], [36, 45]], "#7c84a8", 2); curve([[43, 35], [39.6, 40], [36, 45]], "#7c84a8", 2);
      curve([[30.4, 35], [36, 42.4]], "#ffffff", 1);
      for (const s of [-1, 1]) P("ear" + s, () => { ell(36 + s * 16, 22, 3, 4, SKIN); curve([[36 + s * 16, 20.4], [36 + s * 17, 22], [36 + s * 16, 23.6]], "#c87c54", 1); }, SL);
      P("face", () => ell(36, 21, 15, 13, FACE), SL);
      features(36, 21, f, "smile");
      for (const q of [-1, 1]) curve([[36 + q * 9, 16.4], [36 + q * 6.6, 15.6], [36 + q * 4, 16.4]], "#34202c", 2);
      P("hair", () => {
        poly([[21, 21], [20, 12], [26, 6], [36, 4], [47, 6], [52, 12], [51, 21], [49.4, 16.6], [48, 14], [24, 14], [22.6, 16.6]], HAIR);
        locks([[[25, 10], [30, 6.4], [36, 6]], [[40, 6.6], [45, 8], [49, 11.6]], [[22, 14], [22.6, 18], [22, 20]], [[50, 14], [49.6, 18], [50.4, 20]]], "#7c5c70");
      }, "#140810");
      P("band", () => {
        cap(21, 13, 51, 13, 2.4, 2.4, WH);
        for (let x = 22; x < 50; x += 5) { seg(x, 15, x + 3, 11, "#d0303c", 3); seg(x + 1.2, 15, x + 4.2, 11, "#8c1c28", 1); }
      }, "#4c4c74");
      P("knot", () => {
        poly([[53, 11], [60, 7], [58, 13]], WH); poly([[53, 13], [59, 18], [53, 17]], WH); ell(52, 12, 3, 3, WH);
        seg(54, 12, 57.6, 9.6, "#d0303c", 3); seg(54.6, 14.4, 56.6, 16.4, "#d0303c", 3);
        curve([[50.6, 11], [52, 12.6], [53.4, 11.4]], "#a8b0cc", 1);
      }, "#4c4c74");
      for (const s of [-1, 1]) {
        P("upper" + s + press, () => { cap(36 + s * 15, 40, 36 + s * (16 - press), 49, 5, 4.4, WH); curve([[36 + s * 13, 44], [36 + s * (16 - press), 46], [36 + s * 17, 49]], "#a8b0cc", 1); }, "#606890");
        P("fore" + s + press, () => { cap(36 + s * (16 - press), 49, 36 + s * (9 - press), 47, 4.2, 3.4, WH); curve([[36 + s * (11 - press), 44.6], [36 + s * (10.4 - press), 47], [36 + s * (11 - press), 49.6]], "#606890", 1); }, "#606890");
      }
      const pop = t >= 12 ? [3, 7, 9, 10, 10, 9, 9, 9, 7, 5, 3, 1][t - 12] : 0;
      if (pop) {
        hand("hl", 29, 49, 4); hand("hr", 43, 49, 4);
        off(0, 3 - pop, () => nigiri("n", 36, 45));
        if (t >= 14 && t < 21) { star(24, 40, t < 17 ? 2 : 1); star(49, 36, t < 16 ? 1 : 2); }
      } else {
        off(0, (press ? 1 : 0), () => nigiri("n", 36, 45));
        for (const q of [-1, 1]) P("grip" + q + press, () => {
          const x = 36 + q * (7 - press);
          ell(x, 49, 4.6, 3.6, SKIN);
          for (const d of [0, 1.8]) curve([[x - q * 5, 48 + d], [x - q * 3, 48.2 + d], [x - q * 1.4, 47.6 + d]], "#c87c54", 1);
          dot(x + q, 47.2, "#ffe8d0", 0.5);
        }, SL);
        if (press) for (const q of [-1, 1]) { seg(36 + q * 14, 46.4, 36 + q * 16.6, 44.6, "#8c84ac", 2); seg(36 + q * 14.6, 49, 36 + q * 17.4, 48.6, "#8c84ac", 2); }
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
return sushi_chef_hi;
},
function(){
const carpenter_daiku_hi = (() => {
  // 大工の棟梁　12fps・48コマ
  const S = 76;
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

  const SKIN = M(["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const FACE = M(["#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const SL = "#6c3020";
  function hand(key, x, y, r) {
    P(key, () => {
      const R = r || 3.2;
      ell(x, y, R, R * 0.94, SKIN);
      for (const d of [-0.45, 0.05, 0.55]) curve([[x + d * R, y + R * 0.15], [x + d * R + 0.15, y + R * 0.75]], "#c87c54", 1);
      dot(x - R * 0.35, y - R * 0.4, "#ffe8d0", 0.5);
    }, SL);
  }
  // 目・頬・口。eyes=[左x, 右x]はface中心からの差
  function features(x, y, f, mouth) {
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    for (const q of [-1, 1]) {
      const cx = x + q * 8.6 + 0.2;
      ell(cx, y + 3.8, 2, 1.15, "#ff9c90");
      for (const d of [-0.9, 0.4]) seg(cx + d, y + 4.4, cx + d + 0.6, y + 3.2, "#f47870", 1);
    }
    curve([[x + 0.6, y + 2.2], [x + 1.1, y + 3], [x + 0.2, y + 3.3]], "#d8906c", 1);
    if (mouth === "smile") curve([[x - 2, y + 4.4], [x - 0.8, y + 5.5], [x + 0.2, y + 5.7], [x + 1.2, y + 5.5], [x + 2.4, y + 4.4]], SL, 2);
    else if (mouth === "open") { ell(x + 0.2, y + 5.2, 1.9, 1.9, "#8c2430"); ell(x + 0.2, y + 6.2, 1.3, 0.8, "#ff7c78"); }
    else { ell(x, y + 5, 1.7, 0.9, "#d42c48"); dot(x - 0.4, y + 4.7, "#ff8c98", 0.4); }
  }
  // 髪のつや
  function locks(lines, c) { for (const p of lines) curve(p, c, 1); }
  const NAVY = M(["#10163c", "#1c2860", "#2c3c88", "#4860b4"], TX.weave);
  const TIM = M(["#8c5420", "#b87830", "#dca050", "#f4c878", "#ffe4a4"], TX.wood);
  const IRON = M(["#38384c", "#606078", "#9494ac", "#d0d0e0"], TX.stone, 2);
  const HAIR = M(["#1c1018", "#34202c", "#54384c"], TX.fur, 1);
  const SHOE = M(["#1c1018", "#38283c", "#5c445c"], TX.weave, 0.8);
  const BAND = M(["#a8b0cc", "#d0d8ec", "#ffffff"], TX.weave);
  function scene(f, ph) { off(1, 3, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const t = f % 16;
    const sw = [0, -0.25, -0.5, -0.6, -0.6, -0.4, 0.3, 1, 1.05, 1.05, 0.9, 0.7, 0.5, 0.35, 0.2, 0.1][t];
    const bob = t >= 7 && t < 10 ? 1 : 0;
    P("legs", () => {
      cap(29, 55, 26, 64, 4.6, 3.8, NAVY); cap(41, 55, 45, 64, 4.6, 3.8, NAVY);
      for (const [x, q] of [[27, -1], [43.6, 1]]) curve([[x - 3, 61], [x, 62], [x + 3, 60.6]], "#10163c", 1.4);
    });
    P("shoes", () => { for (const x of [25, 46]) { ell(x, 66, 6, 2.8, SHOE); curve([[x - 3, 63.8], [x - 1, 66], [x - 1.4, 68]], "#7c647c", 1); curve([[x - 5, 67.6], [x, 68.4], [x + 5, 67.6]], "#8c6c8c", 1); } });
    off(0, bob, () => {
      P("chest", () => { poly([[27, 36], [44, 36], [49, 43], [46, 57], [25, 57], [22, 43]], SKIN); curve([[31, 38], [35.5, 40], [40, 38]], "#c87c54", 1); }, SL);
      P("apron", () => {
        poly([[28, 41], [43, 41], [47, 58], [24, 58]], NAVY);
        for (const [a, b] of [[28, 26], [43, 45]]) { curve([[a, 41], [b, 36]], "#2c3c88", 4); curve([[a, 41], [b, 36]], "#4860b4", 1); }
        rect(29, 48, 14, 6, "#2c3c88"); rect(29, 48, 14, 0.8, "#7088d4"); seg(35.5, 49, 35.5, 54, "#10163c", 1);
        for (let x = 30; x < 43; x += 1.4) dot(x, 53.4, "#7088d4", 0.3);
        rect(32, 43.4, 7, 0.9, "#e4e8ff"); rect(35, 43.4, 0.9, 4, "#e4e8ff"); curve([[32, 46.6], [35.5, 44.6], [39, 46.6]], "#e4e8ff", 1);
      }, "#080c24");
      P("belt", () => {
        poly([[24, 55], [48, 55], [48, 59], [24, 59]], M(["#8c1c28", "#c4343c", "#f46450"], TX.weave));
        rect(24, 55, 24, 0.7, "#ff8a70");
        ell(36, 57.4, 3, 1.8, M(["#6c101c", "#8c1c28", "#c4343c"]));
        curve([[35, 58], [33.6, 60], [33.2, 62.4]], "#c4343c", 4); curve([[37, 58], [38.6, 60.4], [38.6, 61.8]], "#8c1c28", 4);
      }, "#4c0c18");
      P("face", () => ell(35, 27, 13, 12, FACE), SL);
      features(35, 27, f, t >= 6 && t < 11 ? "open" : "smile");
      curve([[26.6, 22.2], [29.6, 21.8], [32, 23.4]], "#34202c", 3); curve([[43.4, 22.2], [40.4, 21.8], [38, 23.4]], "#34202c", 3);
      P("hair", () => {
        poly([[21, 27], [20, 18], [26, 12], [35, 10], [45, 13], [50, 20], [48, 27], [46, 20], [24, 20]], HAIR);
        locks([[[24, 17], [28, 13], [34, 11.6]], [[38, 12], [43, 14], [47, 18]], [[22, 20], [22, 24]], [[48, 21], [48, 24.6]]], "#7c5c70");
      }, "#140810");
      P("band", () => {
        cap(22, 19, 48, 19, 2.2, 2.2, BAND);
        for (let x = 25; x < 47; x += 4) { rect(x, 17.6, 1.8, 3, "#2c3c88"); rect(x, 17.6, 1.8, 0.7, "#6078c4"); }
        ell(49.4, 19, 1.8, 1.8, BAND); poly([[50, 18], [55, 15], [53.6, 19.4]], BAND); poly([[50, 20], [54.4, 24], [49.6, 22.6]], BAND);
      }, "#4c4c74");
      off(0, 6, () => P("beam", () => {
        poly([[6, 36], [32, 33], [32, 42], [6, 45]], TIM);
        poly([[6, 36], [10, 33], [36, 30], [32, 33]], M(["#dca050", "#f4c878", "#ffe4a4"], TX.wood));
        poly([[32, 33], [36, 30], [36, 39], [32, 42]], M(["#8c5420", "#b87830", "#dca050"]));
        ell(34, 36, 1.5, 2.8, "#8c5420"); ell(34, 36, 0.9, 1.8, "#b87830"); ell(34, 36, 0.4, 0.8, "#8c5420");
        curve([[7, 39.6], [13, 38.4], [22, 37.8], [31, 36]], "#b87830", 1.4);
        curve([[8, 43], [17, 42.6], [29, 40]], "#b87830", 1.4);
        curve([[18, 40.6], [21, 39.8], [24, 40.2], [21, 41.2], [18, 40.6]], "#8c5420", 1);
        curve([[20, 34.6], [26, 34], [31, 32.6]], "#dca050", 1);
      }, "#4c2408"));
      P("armBeam", () => { cap(24, 49, 17, 52, 4.4, 3.8, SKIN); }, SL);
      P("sleeveL", () => cap(25, 43, 24, 49, 4.4, 4.4, NAVY), "#080c24");
      hand("holdL", 15, 49, 4);
      for (const x of [13, 15, 17]) { ell(x, 47.4, 1.05, 2, SKIN); dot(x - 0.3, 46.4, "#ffe8d0", 0.35); seg(x + 1, 46, x + 1, 49, "#a85c3c", 1); }
      const a = -1.25 + sw * 1.25, hx = 53 + (sw > 0.5 ? 0 : 2), hy = 46;
      P("armR" + hx, () => cap(47, 41, hx, hy, 5, 3.6, SKIN), SL);
      P("sleeveR", () => { cap(46, 40, 49, 43, 5, 4.6, NAVY); curve([[45, 43.6], [48.4, 42], [52, 39.6]], "#4860b4", 1); }, "#080c24");
      const tx = hx + Math.cos(a) * 12, ty = hy + Math.sin(a) * 12;
      P("handle" + t, () => cap(hx - Math.cos(a) * 3, hy - Math.sin(a) * 3, tx, ty, 1.5, 1.5, TIM), "#4c2408");
      P("head" + t, () => {
        const nx = -Math.sin(a), ny = Math.cos(a);
        cap(tx - nx * 5, ty - ny * 5, tx + nx * 5, ty + ny * 5, 3.2, 3.2, IRON);
        for (const s of [-3, 3]) seg(tx + nx * s - ny * -2.6, ty + ny * s + nx * -2.6, tx + nx * s + ny * -2.6, ty + ny * s - nx * -2.6, "#38384c", 1);
        seg(tx - nx * 4 - 0.6, ty - ny * 4 - 1, tx + nx * 4 - 0.6, ty + ny * 4 - 1, "#f0f0ff", 1);
      }, "#141424");
      hand("holdR" + hx, hx, hy, 3.8);
    });
    if (t >= 7 && t < 14) {
      const d = t - 7;
      if (d < 3) star(60, 58, 3 - d, "#ffb020");
      [[-1.3, -1.6, "#f4c878"], [1, -1.8, "#ffe4a4"], [1.4, -0.4, "#dca050"], [-0.4, -2.4, "#f4c878"], [0.6, 0.5, "#ffb020"]].forEach(([vx, vy, c], i) => {
        const x = 60 + vx * d * 1.3, y = 58 + vy * d * 1.3 + d * d * 0.25;
        glint(x, y, c, true); glint(x + 0.8, y + 0.4, i % 2 ? "#b87830" : c);
      });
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
return carpenter_daiku_hi;
},
function(){
const ama_diver_hi = (() => {
  // 海女　12fps・48コマ
  const S = 76;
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

  const SKIN = M(["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const FACE = M(["#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const SL = "#6c3020";
  function hand(key, x, y, r) {
    P(key, () => {
      const R = r || 3.2;
      ell(x, y, R, R * 0.94, SKIN);
      for (const d of [-0.45, 0.05, 0.55]) curve([[x + d * R, y + R * 0.15], [x + d * R + 0.15, y + R * 0.75]], "#c87c54", 1);
      dot(x - R * 0.35, y - R * 0.4, "#ffe8d0", 0.5);
    }, SL);
  }
  // 目・頬・口。eyes=[左x, 右x]はface中心からの差
  function features(x, y, f, mouth) {
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    for (const q of [-1, 1]) {
      const cx = x + q * 8.6 + 0.2;
      ell(cx, y + 3.8, 2, 1.15, "#ff9c90");
      for (const d of [-0.9, 0.4]) seg(cx + d, y + 4.4, cx + d + 0.6, y + 3.2, "#f47870", 1);
    }
    curve([[x + 0.6, y + 2.2], [x + 1.1, y + 3], [x + 0.2, y + 3.3]], "#d8906c", 1);
    if (mouth === "smile") curve([[x - 2, y + 4.4], [x - 0.8, y + 5.5], [x + 0.2, y + 5.7], [x + 1.2, y + 5.5], [x + 2.4, y + 4.4]], SL, 2);
    else if (mouth === "open") { ell(x + 0.2, y + 5.2, 1.9, 1.9, "#8c2430"); ell(x + 0.2, y + 6.2, 1.3, 0.8, "#ff7c78"); }
    else { ell(x, y + 5, 1.7, 0.9, "#d42c48"); dot(x - 0.4, y + 4.7, "#ff8c98", 0.4); }
  }
  // 髪のつや
  function locks(lines, c) { for (const p of lines) curve(p, c, 1); }
  const ISO = M(["#a4acc8", "#ced6ea", "#eef2fc", "#ffffff"], TX.weave);
  const WOODT = M(["#5c3010", "#8c501c", "#b87430", "#dc9c4c", "#f4c474"], TX.wood);
  const HOOP = M(["#8c6410", "#d0a030", "#ffe478"], TX.stone, 1.6);
  const BLK = M(["#140c18", "#2c1c28", "#4c3440", "#6c4c5c"], TX.fur, 0.8);
  const SEA = M(["#1c6cc0", "#3c9cec", "#8cd4ff", "#e8faff"], TX.soft, 1);
  const RIM = M(["#5c6078", "#8c94ac", "#d4dcec"], TX.soft, 2);
  const LENS = M(["#2c7cc4", "#5cb4f0", "#b4e8ff"], TX.soft, 2);
  const SHELL = M(["#4c2c18", "#74482c", "#a46c40", "#cc9860"], TX.stone, 0.8);
  const NACRE = M(["#5c9cb4", "#8cd4cc", "#d4f4e0", "#fff4fc"], TX.soft, 2);
  function scene(f, ph) { off(2, 3, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const lift = Math.round(Math.sin(ph * 2) * 1.5 * 2) / 2, bob = f % 24 < 12 ? 0 : 1;
    P("backhair", () => {
      ell(36, 19, 17, 15, BLK); poly([[19, 19], [53, 19], [55, 35], [50.6, 33], [46, 34.6], [26, 33.6], [21.4, 35.6], [17, 35]], BLK);
      locks([[[21, 20], [21, 27], [19.6, 33]], [[24, 24], [23.6, 30], [24, 33]], [[51, 20], [51.6, 27], [53, 33]], [[48, 25], [48.6, 31]]], "#7c5c6c");
    }, "#08040c");
    P("legs", () => { cap(30, 55, 30, 65, 3.8, 3, SKIN); cap(42, 55, 42, 65, 3.8, 3, SKIN); }, SL);
    P("feet", () => { for (const x of [29, 43]) { ell(x, 66, 4.8, 2.4, SKIN); for (const d of [-2, 0, 2]) seg(x + d, 66.6, x + d, 68, "#c87c54", 1); } }, SL);
    off(0, bob, () => {
      P("robe", () => {
        poly([[29, 34], [43, 34], [50, 42], [50, 60], [22, 60], [22, 42]], ISO);
        for (const x of [27, 45]) curve([[x, 50], [x - 0.2, 55], [x - 1, 59]], "#a4acc8", 1.4);
        curve([[46, 44], [47.4, 50], [47, 58]], "#ced6ea", 1);
      }, "#4c5480");
      curve([[29, 34.4], [32, 39], [36, 43]], "#6c749c", 2); curve([[43, 34.4], [40, 39], [36, 43]], "#6c749c", 2);
      curve([[30.4, 34.4], [36, 41], [41.6, 34.4]], "#d42c3c", 2.4);
      P("face", () => ell(36, 23, 13, 12, FACE), SL);
      features(36, 23, f, "smile");
      P("bangs", () => {
        poly([[22, 24], [21, 13], [28, 8], [37, 7], [46, 9], [51, 15], [50, 24], [46, 16], [40, 17], [34, 14], [27, 18], [25, 17]], BLK);
        locks([[[24, 17], [28, 11.6], [34, 9.6]], [[36, 10], [40, 13], [44, 14]], [[45, 11], [49, 16], [49.4, 20]]], "#8c6c7c");
      }, "#140810");
      P("strap", () => cap(24, 12, 48, 12, 1.4, 1.4, M(["#3c2c3c", "#5c485c"])), "#140810");
      for (const x of [30, 42]) P("glass" + x, () => {
        ell(x, 12, 5.4, 4.6, RIM); ell(x, 12, 3.6, 3, LENS);
        curve([[x - 2.4, 12.4], [x - 1.6, 10.4], [x + 0.6, 9.8]], "#ffffff", 2);
        dot(x + 1.6, 13.4, "#e8faff", 0.45);
      }, "#241c34");
      seg(35, 12, 37.4, 12, "#8c94ac", 3);
      P("armL", () => { cap(25, 39, 16, 47, 4.6, 3.6, ISO); curve([[24, 40.6], [20, 43], [16.6, 47]], "#a4acc8", 1); }, "#4c5480");
      P("tub", () => {
        poly([[10, 46], [38, 46], [36, 61], [12, 61]], WOODT);
        for (const x of [17, 22, 27, 32]) { seg(x, 47, x, 60.4, "#8c501c", 2); seg(x + 0.8, 47, x + 0.8, 60.4, "#dc9c4c", 1); }
        for (const y of [49, 57]) {
          poly([[10.6, y], [37.4, y], [37.2, y + 2.2], [10.9, y + 2.2]], HOOP);
          for (const x of [14, 24, 34]) dot(x, y + 1, "#8c6410", 0.45);
        }
      }, "#341808");
      P("water", () => {
        ell(24, 46, 14, 4, WOODT); ell(24, 46, 11.5, 2.6, SEA);
      }, "#341808");
      const wv = Math.floor(f / 4) % 6;
      seg(16 + wv, 45.4, 20 + wv, 45.4, "#e8faff", 2); seg(32 - wv, 46.8, 34.4 - wv, 46.8, "#c4ecff", 1);
      hand("holdL", 13, 53, 3.6); hand("holdR", 35, 55, 3.6);
      P("armR" + lift, () => { cap(47, 39, 56, 40 + lift, 4.6, 3.8, ISO); curve([[48, 40], [52, 41.6 + lift * 0.6], [55, 41 + lift]], "#a4acc8", 1); }, "#4c5480");
      off(0, lift, () => {
        P("forearm", () => cap(55, 40, 58, 34, 2.8, 2.4, SKIN), SL);
        P("abalone", () => {
          ell(57, 27, 8, 6.4, SHELL, -0.35);
          ell(56, 28, 5.4, 3.9, NACRE, -0.35);
          curve([[52.4, 29.6], [55, 27.4], [59, 26.4]], "#f4b4e4", 2);
          curve([[53.4, 31], [57, 29.4], [60, 27.8]], "#a4c4f4", 1.4);
          for (const [x, y] of [[52.6, 23.6], [55.4, 22], [58.6, 21.8], [61.6, 23]]) { ell(x + 0.5, y + 0.5, 1.1, 0.75, "#341808", -0.35); dot(x + 0.2, y + 0.1, "#cc9860", 0.35); }
          for (const [a, b, c, d] of [[63, 25, 64, 29], [61, 30, 63, 31], [50, 27, 51, 24]]) curve([[a, b], [(a + c) / 2 + 0.3, (b + d) / 2], [c, d]], "#cc9860", 1);
        }, "#241008");
        hand("holdS", 57, 33, 3.2);
        twinkle(f, 4, 56, 27); twinkle(f, 22, 62, 24, "#aef0ff"); twinkle(f, 38, 53, 30, "#ffc4f0");
      });
    });
    const drop = (k, x, y, vx, vy, at) => {
      const t = (f - at + 48) % 24;
      if (t >= 12) return;
      const a = x + vx * t, b = y + vy * t + t * t * 0.16;
      P("drop" + k + "_" + t, () => {
        ell(a, b, 1.35, 1.6, SEA); poly([[a - 0.9, b - 0.8], [a, b - 3], [a + 0.9, b - 0.8]], "#3c9cec"); dot(a - 0.4, b - 0.3, "#ffffff", 0.4);
      }, "#14447c", false);
    };
    drop(0, 12, 43, -0.45, -1.7, 0);
    drop(1, 22, 42, -0.1, -1.2, 8);
    drop(2, 34, 43, 0.5, -1.5, 15);
    drop(3, 52, 59, 0.5, -1.4, 4);
    drop(4, 17, 58, -0.6, -1.2, 18);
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
return ama_diver_hi;
},
function(){
const maiko_dancer_hi = (() => {
  // 舞妓　12fps・48コマ
  const S = 76;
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

  const SKIN = M(["#c87c54", "#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const FACE = M(["#eca878", "#ffcca0", "#ffe0bc"], TX.skin);
  const SL = "#6c3020";
  function hand(key, x, y, r) {
    P(key, () => {
      const R = r || 3.2;
      ell(x, y, R, R * 0.94, SKIN);
      for (const d of [-0.45, 0.05, 0.55]) curve([[x + d * R, y + R * 0.15], [x + d * R + 0.15, y + R * 0.75]], "#c87c54", 1);
      dot(x - R * 0.35, y - R * 0.4, "#ffe8d0", 0.5);
    }, SL);
  }
  // 目・頬・口。eyes=[左x, 右x]はface中心からの差
  function features(x, y, f, mouth) {
    const blink = f === 34 || f === 35;
    eye(x - 7, y - 2, blink); eye(x + 5, y - 2, blink);
    for (const q of [-1, 1]) {
      const cx = x + q * 8.6 + 0.2;
      ell(cx, y + 3.8, 2, 1.15, "#ff9c90");
      for (const d of [-0.9, 0.4]) seg(cx + d, y + 4.4, cx + d + 0.6, y + 3.2, "#f47870", 1);
    }
    curve([[x + 0.6, y + 2.2], [x + 1.1, y + 3], [x + 0.2, y + 3.3]], "#d8906c", 1);
    if (mouth === "smile") curve([[x - 2, y + 4.4], [x - 0.8, y + 5.5], [x + 0.2, y + 5.7], [x + 1.2, y + 5.5], [x + 2.4, y + 4.4]], SL, 2);
    else if (mouth === "open") { ell(x + 0.2, y + 5.2, 1.9, 1.9, "#8c2430"); ell(x + 0.2, y + 6.2, 1.3, 0.8, "#ff7c78"); }
    else { ell(x, y + 5, 1.7, 0.9, "#d42c48"); dot(x - 0.4, y + 4.7, "#ff8c98", 0.4); }
  }
  // 髪のつや
  function locks(lines, c) { for (const p of lines) curve(p, c, 1); }
  const PINK = M(["#a82c60", "#dc4c84", "#ff7ca8", "#ffa8c4", "#ffd4e0"], TX.weave, 0.4);
  const GOLD = M(["#8c5c0c", "#c4901c", "#f0c43c", "#ffec94"], (x, y, X, Y) => ((X + Y) % 4 === 0 ? 0.14 : (X - Y + 400) % 4 === 0 ? -0.12 : 0), 1.6);
  const INK = M(["#100810", "#241820", "#44303c", "#64485c"], TX.fur, 1.2);
  const WHITEF = M(["#f0ccbc", "#ffe4d4", "#fff4ec"], TX.skin);
  function flower(key, x, y, c) {
    P(key, () => {
      for (let k = 0; k < 5; k++) {
        const a = k * 1.257 - 1.57;
        ell(x + Math.cos(a) * 2.2, y + Math.sin(a) * 2.2, 1.8, 1.8, M(c, TX.soft, 1));
        seg(x + Math.cos(a) * 0.8, y + Math.sin(a) * 0.8, x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, c[0], 1);
      }
      ell(x, y, 1, 1, "#ffc418"); dot(x - 0.3, y - 0.3, "#fff4a0", 0.45);
    }, "#5c1434");
  }
  const sakura = (x, y) => {
    for (let k = 0; k < 5; k++) { const a = k * 1.257 - 1.57; ell(x + Math.cos(a) * 1.35, y + Math.sin(a) * 1.35, 0.85, 0.85, "#ffffff"); }
    dot(x, y, "#ffc418", 0.55);
  };
  function scene(f, ph) { off(0, 4, () => draw0(f, ph)); }
  function draw0(f, ph) {
    const tilt = Math.round(Math.sin(ph) * 2 * 2) / 2, dy = Math.round(Math.sin(ph * 2) * 0.8 * 2) / 2;
    const fan = Math.round(Math.sin(ph + 0.8) * 2 * 2) / 2;
    P("kimono", () => {
      poly([[27, 36], [44, 36], [49, 50], [54, 66], [18, 66], [23, 50]], PINK);
      for (let x = 22; x < 52; x += 7) curve([[x - 1, 56], [x, 61], [x + 2, 66]], "#a82c60", 1.6);
      for (const [a, b] of [[24, 54], [47, 58], [40, 40], [30, 52]]) curve([[a - 3, b + 1], [a - 1, b - 1], [a + 1, b], [a + 3, b - 1.4]], "#ffc0d4", 1);
      poly([[18, 63.6], [54, 63.6], [54, 66], [18, 66]], M(["#8c1838", "#d42c48", "#f4586c"], TX.weave));
      for (const [x, y] of [[27, 58], [44, 55], [37, 62], [24, 63], [49, 61], [21.6, 59]]) sakura(x, y);
    }, "#4c0c2c");
    P("obiTail", () => {
      poly([[30, 45], [42, 45], [41, 59], [43, 66], [38.6, 64.4], [34, 63], [31, 66], [31, 56]], GOLD);
      for (let y = 50; y < 63; y += 5) {
        curve([[32, y], [36, y + 2.4], [40, y]], "#fff8c4", 1.6);
        curve([[32, y + 1.4], [36, y + 3.8], [40, y + 1.4]], "#c43c3c", 1.6);
        dot(36, y + 0.2, "#c43c3c", 0.55);
      }
    }, "#5c3404");
    P("obi", () => {
      poly([[26, 43], [46, 43], [46, 49], [26, 49]], GOLD);
      rect(26, 43, 20, 0.7, "#fff8c4"); rect(26, 45.8, 20, 1.2, "#d43c48"); rect(26, 46.1, 20, 0.45, "#ff7c88");
      ell(36, 46.4, 2, 1.5, M(["#14848c", "#30b4b0", "#b4f8e4"], TX.soft, 2));
      for (let x = 27.6; x < 45; x += 3.2) dot(x, 44.4, "#c4901c", 0.4);
    }, "#5c3404");
    P("sleeveL", () => {
      poly([[28, 36], [18, 38], [7, 44], [8, 59], [18, 56], [23, 46], [30, 43]], PINK);
      curve([[25, 39], [17, 42], [12, 48], [11.6, 56]], "#dc4c84", 1.4);
      curve([[21, 43], [18, 48], [18, 54]], "#ffc0d4", 1);
      sakura(11.4, 53); sakura(15, 47.6); sakura(21.6, 41);
      curve([[8.6, 58], [13, 56.4], [17.6, 55]], "#d42c48", 2.6);
    }, "#5c1038");
    curve([[30, 36], [32.6, 40], [36, 43], [39.4, 40], [42, 36]], "#d42c48", 2.4);
    curve([[31.4, 36], [36, 41], [40.6, 36]], "#ffffff", 2);
    off(0, dy, () => hand("handL", 12, 57, 2.8));
    P("sleeveR", () => {
      poly([[43, 36], [52, 37], [56, 30], [62, 36], [58, 47], [53, 56], [47, 52], [44, 44]], PINK);
      curve([[47, 38], [54, 38], [58, 34]], "#dc4c84", 1.4);
      curve([[50, 42], [51, 47], [50, 52]], "#dc4c84", 1);
      sakura(53.4, 45); sakura(58, 40); sakura(49, 49);
      curve([[47.6, 51], [50.6, 53.4], [53, 54.6]], "#d42c48", 2.6);
    }, "#5c1038");
    off(0, fan, () => {
      P("fan", () => {
        area(41, 14, 71, 32, GOLD, (x, y) => {
          const a = x - 56, b = y - 30, r = Math.hypot(a, b), t = Math.atan2(b, a);
          if (r > 15 || r < 5 || t > -0.4 || t < -2.75) return null;
          return Math.floor((t + 3) * 4.2) % 2 ? 0.82 : 0.56;
        });
        const arc = (r, c, w) => { const p = []; for (let t = -2.73; t <= -0.42; t += 0.165) p.push([56 + Math.cos(t) * r, 30 + Math.sin(t) * r]); path(p, c, w); };
        arc(14.2, "#d42c48", 4); arc(12.4, "#fff8c4", 1); arc(7.4, "#c4901c", 1);
        ell(57, 21, 3, 3, M(["#b41c34", "#e4384c", "#ff7c84"], TX.weave)); dot(56, 20, "#ffb4b4", 0.5);
        for (const t of [-2.6, -2.1, -1.57, -1.05, -0.55]) seg(56, 30, 56 + Math.cos(t) * 6.4, 30 + Math.sin(t) * 6.4, "#5c2c10", 2);
      }, "#4c2008");
      hand("handR", 56, 31, 3);
    });
    off(tilt, dy, () => {
      P("backhair", () => { ell(35, 18, 17, 14, INK); locks([[[20.6, 17], [21, 23], [24, 28]], [[50, 18], [49.6, 24], [46, 29]]], "#8c6c80"); }, "#08040c");
      P("neck", () => ell(35, 34, 4, 4, M(["#e8c4b4", "#fff0e4"])), SL);
      P("face", () => ell(35, 24, 12.5, 11.5, WHITEF), SL);
      const blink = f === 30 || f === 31;
      eye(28, 22, blink); eye(40, 22, blink);
      for (const q of [-1, 1]) {
        curve([[35 + q * 9.4, 20.8], [35 + q * 7, 19.6], [35 + q * 4, 20.6]], "#e4485c", 2);
        ell(35 + q * 8.8 + 0.4, 28, 2.1, 1.2, "#ffa8b0");
      }
      curve([[35.6, 25.6], [36, 26.6], [35.2, 26.8]], "#e4ac98", 1);
      ell(35.4, 30.2, 1.9, 0.9, "#d41c38"); ell(35.4, 31.2, 1.1, 0.7, "#b41430"); dot(34.9, 29.9, "#ff7c8c", 0.4);
      P("fronthair", () => {
        poly([[22, 24], [21, 14], [28, 9], [36, 8], [44, 10], [50, 16], [48, 25], [46, 18], [40, 15], [35, 14], [30, 16], [24, 19]], INK);
        locks([[[24, 17], [28, 12.6], [34, 11]], [[37, 10.6], [43, 12.6], [47.6, 17.6]], [[23, 20], [23.4, 23]]], "#8c6c80");
      }, "#08040c");
      P("mage", () => {
        ell(36, 6, 9, 4.5, INK);
        locks([[[29, 6], [32, 3.4], [37, 2.8]], [[39, 3.4], [43, 5], [43.6, 7.4]]], "#8c6c80");
        rect(31, 8, 11, 2, "#d42c48"); rect(31, 8, 11, 0.6, "#ff7c88");
        for (let x = 32.4; x < 42; x += 2.6) dot(x, 9.2, "#ffec94", 0.42);
      }, "#08040c");
      P("kogai", () => { cap(16, 10, 28, 9, 0.8, 0.8, GOLD); ell(16, 10, 1.7, 1.7, GOLD); dot(15.5, 9.5, "#ffffff", 0.45); }, "#5c3404");
      flower("fl1", 48, 12, ["#dc4c84", "#ff7ca8", "#ffa8c4"]);
      flower("fl2", 44, 7, ["#d8d0e4", "#ffffff", "#ffffff"]);
      flower("fl3", 23, 13, ["#d4384c", "#ff5c6c", "#ff9ca0"]);
      const sway = Math.sin(f * Math.PI / 8) * 1.6;
      for (const [x, y, n] of [[50, 15, 10], [47, 16, 7], [20, 15, 8]]) {
        for (let k = 0; k < n; k++) {
          const sx = x + sway * k / n;
          ell(sx, y + k, 0.62, 0.62, k % 3 === 2 ? "#ffec94" : k % 3 ? "#ff8cac" : "#e86c94");
          if (k % 3 === 2) dot(sx + 0.9, y + k + 0.2, "#c4901c", 0.45);
        }
        poly([[x + sway - 0.8, y + n], [x + sway + 0.8, y + n], [x + sway, y + n + 2]], "#f0c43c");
      }
    });
    twinkle(f, 6, 30, 45);
    twinkle(f, 22, 61, 17 + fan);
    twinkle(f, 40, 16, 10);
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
return maiko_dancer_hi;
},
function(){
const kappa_yokai_hi = (() => {
  // 河童　12fps・48コマ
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

  const GRN = M(["#1c5c2c", "#2c8438", "#4cac44", "#7cd05c", "#b4ec84"], TX.speck, 1);
  const SHELL = M(["#3c2c10", "#645018", "#8c7424", "#b89c3c"], TX.stone, 1);
  const PLATEG = M(["#2c5424", "#447434", "#649444", "#8cb45c"], TX.stone, 0.6);
  const BEAK = M(["#c47c0c", "#f0b01c", "#ffd83c", "#fff090"], TX.soft, 1.6);
  const BELLY = M(["#c4b444", "#e8dc68", "#fcf49c", "#fffcd0"], TX.skin, 0.6);
  const HAIRK = M(["#142c34", "#24444c", "#3c6468"], TX.fur, 1);
  const DISH = M(["#8c94b4", "#c4cce4", "#eef2fc", "#ffffff"], TX.soft, 2);
  const WATER = M(["#1c74c4", "#40a4ec", "#8cd8ff"], TX.soft, 1.4);
  const CUKE = M(["#062c1c", "#0c4824", "#146428", "#2c8430", "#4ca838"], TX.speck, 1.4);
  const FLESH = M(["#a4d464", "#d4f49c", "#f8ffd8"], TX.soft);
  function scene(f, ph) {
    const t = f % 24;
    const lift = t < 12 ? [0, 2, 4, 6, 7, 7, 7, 7, 6, 4, 2, 0][t] : 0;
    const chomp = t >= 5 && t < 9 ? (t % 2) * 2 : (t >= 12 && t < 20 ? (t % 4 < 2 ? 1 : 0) : 0);
    const bitten = f >= 7 && f < 40;
    P("shell", () => {
      ell(36, 47, 22, 17, SHELL);
      for (let k = 0; k < 16; k++) { const a = k * 0.393; seg(36 + Math.cos(a) * 19.4, 47 + Math.sin(a) * 14.4, 36 + Math.cos(a) * 21.8, 47 + Math.sin(a) * 16.8, "#3c2c10", 2); }
      ell(36, 47, 19, 14, PLATEG);
      for (const [x, y] of [[20, 43], [52, 43], [22, 54], [50, 54], [24, 36], [48, 36]]) {
        const p = []; for (let k = 0; k <= 6; k++) p.push([x + Math.cos(k * 1.047) * 3.6, y + Math.sin(k * 1.047) * 3.2]);
        path(p, "#2c4018", 2); curve([[x - 2, y - 0.6], [x - 0.6, y - 2], [x + 1.4, y - 2]], "#a4cc70", 1);
      }
    }, "#1c1404");
    P("legs", () => { cap(29, 56, 25, 64, 4.6, 3.6, GRN); cap(43, 56, 47, 64, 4.6, 3.6, GRN); }, "#0c2c14");
    for (const x of [23, 49]) P("foot" + x, () => {
      ell(x, 66, 6.5, 2.6, BEAK);
      for (const d of [-3, 1]) { seg(x + d, 66, x + d, 68.2, "#c47c0c", 2); seg(x + d + 1, 66.4, x + d + 1, 68, "#fff090", 1); }
    }, "#6c3c04");
    P("torso", () => ell(36, 48, 13, 13, GRN), "#0c2c14");
    P("belly", () => {
      ell(36, 50, 8.5, 9.5, BELLY);
      for (const y of [46, 50, 54, 57.4]) {
        const w = 8.2 * Math.sqrt(1 - ((y - 50) / 9.6) ** 2);
        curve([[36 - w, y - 0.6], [36, y + 0.8], [36 + w, y - 0.6]], "#c4b444", 2);
        curve([[36 - w * 0.8, y + 0.4], [36, y + 1.7], [36 + w * 0.8, y + 0.4]], "#fffcd0", 1);
      }
      seg(36, 43, 36, 59, "#d8c850", 1);
    }, "#4c6420");
    P("head", () => {
      ell(36, 27, 17, 14.5, GRN);
      for (const [x, y, r] of [[23, 34, 0.9], [25.4, 36.6, 0.7], [49, 34, 0.9], [46.6, 36.4, 0.7], [36, 40, 0.6]]) { ell(x, y, r, r, "#2c8438"); dot(x - 0.3, y - 0.3, "#b4ec84", 0.3); }
    }, "#0c2c14");
    const blink = f === 22 || f === 23;
    for (const x of [28, 44]) {
      if (blink) curve([[x - 4, 25], [x - 1.4, 23.2], [x + 1.8, 23.2], [x + 4.4, 25]], "#251728", 2.6);
      else P("eye" + x, () => {
        ell(x, 24, 4.6, 4.8, "#ffffff");
        const ex = x + (x < 36 ? 1 : -1);
        ell(ex, 25, 2.8, 3.2, "#180c14"); ell(ex, 26, 1.7, 1.5, "#4c2c34");
        dot(ex - 0.9, 23.6, "#ffffff", 1); dot(ex + 1, 26.6, "#c4d4ff", 0.45);
      }, "#14481c");
    }
    for (const x of [23, 50]) { ell(x, 31.8, 2.4, 1.3, "#ff9c74"); for (const d of [-1, 0.6]) seg(x + d, 32.6, x + d + 0.7, 31.2, "#e47454", 1); }
    P("hair", () => {
      poly([[20, 19], [15, 25], [19, 24], [18, 29], [23, 21], [26, 18]], HAIRK);
      poly([[52, 19], [57, 25], [53, 24], [54, 29], [49, 21], [46, 18]], HAIRK);
      for (let k = 0; k < 9; k++) {
        const x = 20 + k * 4, y = 14 + Math.abs(k - 4) * 1.1;
        poly([[x - 3, y], [x + 3, y], [x + (k - 4) * 0.5, y + 7]], HAIRK);
        curve([[x, y + 0.6], [x + (k - 4) * 0.2, y + 3], [x + (k - 4) * 0.45, y + 5.6]], "#64948c", 1);
      }
    }, "#08181c");
    P("dish", () => {
      ell(36, 13, 13, 5.5, DISH);
      for (let k = 0; k < 18; k++) { const a = k * 0.349; dot(36 + Math.cos(a) * 11.6, 13 + Math.sin(a) * 4.6, "#a4acc8", 0.35); }
    }, "#34304c");
    P("water", () => { ell(36, 12.5, 10, 3.6, WATER); }, "#4c648c");
    const wv = Math.floor(f / 4) % 6;
    curve([[29 + wv, 12], [31 + wv, 11.4], [33 + wv, 12]], "#e8faff", 2); curve([[41.6 - wv, 14.2], [43 - wv, 14.8], [44.4 - wv, 14.2]], "#c4ecff", 1.4);
    twinkle(f, 2, 29, 11); twinkle(f, 26, 44, 12);
    if (f % 16 < 8) { const y = 8.6 - (f % 8 < 4 ? 1 : 0); ell(36, y, 0.9, 1.3, "#8cd8ff"); dot(35.7, y - 0.3, "#ffffff", 0.35); }
    P("beakTop", () => {
      poly([[29, 34], [33, 30], [39, 30], [43, 34], [39, 34.6], [33, 34.6]], BEAK);
      curve([[31.4, 32.8], [34, 30.8], [38, 30.8]], "#fff090", 1);
      dot(34, 32, "#8c5404", 0.55); dot(38, 32, "#8c5404", 0.55);
    }, "#6c3c04");
    if (chomp) rect(31, 34.6, 10, chomp + 1.4, "#8c2430");
    off(0, chomp, () => P("beakLow", () => poly([[30, 35], [42, 35], [39, 38], [33, 38]], BEAK), "#6c3c04"));
    off(0, -lift, () => {
      const l2 = Math.round(lift);
      for (const n of [-1, 1]) P("arm" + n + "_" + l2, () => cap(36 + n * 13, 43 + l2 / 2, 36 + n * 11, 51, 3.8, 3, GRN), "#0c2c14");
      P("cuke" + (bitten ? 1 : 0), () => {
        const ex = bitten ? 40 : 52, ey = bitten ? 43 : 37;
        cap(23, 52, ex, ey, 4.2, 4, CUKE);
        curve([[24, 50], [(22 + ex) / 2, (50 + ey) / 2 - 1.2], [ex - 2, ey - 2.2]], "#94d85c", 2);
        curve([[25, 54.6], [(24 + ex) / 2, (54 + ey) / 2 + 1], [ex - 1, ey + 2]], "#0c4824", 1.4);
        for (let k = 0; k < 9; k++) {
          const x = 25 + k * 3, y = 52 - (x - 23) * 0.52 + (k % 2 ? 1.2 : -0.8);
          if (x < ex - 1) { dot(x, y, "#d4f47c", 0.55); dot(x + 0.5, y + 0.8, "#062c1c", 0.4); }
        }
        ell(23.6, 51.8, 1.3, 1.5, "#c4a838");
      }, "#f0ffc8");
      if (bitten) {
        P("cut", () => {
          ell(41, 42, 2.8, 4, FLESH, -0.5);
          ell(41, 42, 1.4, 2.4, "#c4e884", -0.5);
          for (const [a, b] of [[40.4, 40.8], [41.6, 42.4], [42, 43.8], [40.4, 42.8]]) dot(a, b, "#f8ffd8", 0.4);
        }, "#062c1c");
        ell(43.6, 39.6, 1.3, 1.3, "#8cd05c");
      } else P("bloom", () => { ell(53, 36, 2.4, 2.4, BEAK); for (let k = 0; k < 5; k++) seg(53, 36, 53 + Math.cos(k * 1.26) * 2, 36 + Math.sin(k * 1.26) * 2, "#c47c0c", 1); }, "#6c3c04");
      for (const [x, y] of [[27, 52], [37, 47]]) P("grip" + x, () => {
        ell(x, y, 3.6, 3.4, GRN);
        for (const d of [-1, 1]) curve([[x + d - 0.2, y - 2.6], [x + d, y - 1], [x + d + 0.2, y + 0.4]], "#1c5c2c", 2);
      }, "#062c14");
    });
    if (t >= 7 && t < 13) {
      const d = t - 7;
      for (const [vx, vy] of [[1.3, -0.8], [1.6, 0.5], [0.7, 1.2]]) {
        const x = 46 + vx * d, y = 38 + vy * d + d * d * 0.15;
        ell(x, y, 1.1, 1, d % 2 ? "#d4f49c" : "#68bc44"); dot(x - 0.3, y - 0.3, "#f8ffd8", 0.35);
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
return kappa_yokai_hi;
},
function(){
const kyubi_fox_hi = (() => {
  // 九尾の狐　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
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
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 0;
  const tailA = M("#8a5530 #c08a4c #e6bc6c #f6da9a", fur(0.9));
  const tailB = M("#a9713c #dba85c #f3d794 #fff0c4", fur(2.2));
  const tailC = M("#c8a880 #f0dcb4 #fff0d4 #fffbee", fur(1.4));
  const coat = M("#8a5530 #c8924e #ecc57c #fff0c4 #fffbee", fur(1.57));
  const coat2 = M("#8a5530 #b47a40 #dba85c #f3d794 #fff0c4", fur(1.57));
  const face = M("#a9713c #dba85c #f3d794 #fff0c4 #fffbee", fur(0.3));
  const white = M("#d2b48c #f6e8cc #fffbee #ffffff", fur(1.57));
  const red = M("#6a1028 #8e1f34 #d8323a #ff6a58");
  const gold = M("#b06a10 #e8a81c #ffd23c #fff4a0");
  const K = C("#251728"), ruby = C("#d8323a"), deep = C("#8e1f34"), strand = C("#a9713c"), pale = C("#fffbee");

  // 九本の尾は一本ずつ保存して、付け根を支点に波打たせる
  const bx = 36, by = 49;
  const tails = [2, 178, 23, 157, 45, 135, 68, 112, 90].map(deg => {
    const a = deg * Math.PI / 180;
    const len = 28 + 9.6 * Math.sin(a), side = deg > 90 ? -1 : 1;
    const ex = bx + Math.cos(a) * len, ey = by - Math.sin(a) * len;
    const px = Math.sin(a) * side, py = Math.cos(a) * side;
    const p0 = [bx, by];
    const p1 = [bx + (ex - bx) * 0.35 + px * 5, by + (ey - by) * 0.35 + py * 5];
    const p2 = [bx + (ex - bx) * 0.75 + px * 3, by + (ey - by) * 0.75 + py * 3];
    const at = t => bez(p0, p1, p2, [ex, ey], t);
    const L = bake(() => part(() => {
      let q = p0;
      for (let k = 1; k <= 20; k++) {
        const t = k / 20, p = at(t);
        const r0 = 1.6 + 2.9 * Math.sin(Math.PI * Math.min(1, (t - 0.05) * 0.84 + 0.06));
        const r1 = 0.7 + 3.7 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.04));
        seg(q[0], q[1], p[0], p[1], r0, r1, t < 0.3 ? tailA : t < 0.78 ? tailB : tailC);
        q = p;
      }
      clip(() => {
        for (const [off, col, from, to] of [[1.3, C("#c08a4c"), 4, 17], [-1.4, C("#fff6da"), 5, 18], [0.1, C("#dba85c"), 9, 15]]) {
          for (let k = from; k < to; k += 2) {
            const u = at(k / 20), v = at((k + 1.4) / 20);
            line(u[0] + off * px, u[1] + off * py, v[0] + off * px * 0.7, v[1] + off * py * 0.7, col, 0.5);
          }
        }
      });
    }));
    return { L, idx: Math.round(deg / 22) };
  });

  const body = bake(() => {
    part(() => {
      ell(36, 52, 11.5, 11, coat);
      ell(27, 58, 5.5, 6, coat);
      ell(45, 58, 5.5, 6, coat2);
      for (const [x, y] of [[25, 56], [27, 59], [46, 56], [44, 59], [29, 50], [43, 50]]) line(x, y, x - 0.6, y + 2.2, strand, 0.5);
    });
    part(() => { seg(32, 51, 31, 62, 2.6, 2.4, coat); ell(30.5, 62.5, 3.4, 2.4, white); });
    part(() => { seg(40, 51, 41, 62, 2.6, 2.4, coat2); ell(41.5, 62.5, 3.4, 2.4, white); });
    part(() => {
      poly([[28, 43], [44, 43], [42, 50], [39.5, 48], [36, 55], [33, 48], [30, 50]], white);
      line(33, 45, 34.5, 50, C("#f0dcb4"), 0.6); line(39, 45, 37.5, 50, C("#f0dcb4"), 0.6);
      line(36, 46, 36, 52, C("#f0dcb4"), 0.6);
    });
    for (const x of [29, 31, 41, 43]) line(x, 62.4, x, 64, strand, 0.6);
  });

  function head(f) {
    part(() => {
      poly([[24, 32], [23, 16], [34, 26]], coat);
      poly([[48, 32], [49, 16], [38, 26]], coat2);
      poly([[25, 29], [25, 20], [31, 26]], red);
      poly([[47, 29], [47, 20], [41, 26]], red, -0.2);
      line(26, 23, 28, 26.5, C("#ff9d9a"), 0.6); line(46, 23, 44, 26.5, C("#ff9d9a"), 0.6);
    });
    part(() => {
      ell(36, 34, 12, 10, face, 0.06);
      poly([[24, 34], [19, 40], [28, 41]], face);
      poly([[48, 34], [53, 40], [44, 41]], face, -0.12);
      poly([[28, 38], [44, 38], [36, 46]], white);
      ell(36, 39, 7, 4.5, white);
      // 隈取り
      poly([[34.6, 25], [37.4, 25], [36, 31.5]], red);
      for (const s of [-1, 1]) {
        line(36 + s * 3, 27, 36 + s * 4.4, 25.6, ruby, 0.9);
        line(36 + s * 10.5, 37, 36 + s * 6, 39, ruby, 0.9);
        line(36 + s * 10, 39.3, 36 + s * 7.6, 40.3, ruby, 0.8);
        line(36 + s * 11, 33, 36 + s * 12.6, 36, strand, 0.5);
      }
    });
    const blink = f === 30 || f === 31;
    for (const [ex, dir] of [[30, -1], [42, 1]]) {
      if (blink) {
        path([[ex - 2.4, 33.6], [ex, 34.6], [ex + 2.4, 33.6]], K, 0.9);
      } else {
        ell(ex, 34, 2.5, 1.8, gold);
        path([[ex - 2.7, 33], [ex, 31.9], [ex + 2.7, 33]], K, 0.9);
        line(ex + 0.1, 32.8, ex + 0.1, 35.2, K, 0.9);
        dot(ex - 1, 33.4, 0.55, pale);
      }
      path([[ex - 2 * dir, 35.6], [ex + 3 * dir, 31.4], [ex + 5 * dir, 29]], ruby, 0.8);
    }
    ell(36, 38.4, 1.9, 1.3, K); dot(35.3, 37.9, 0.4, C("#a06a78"));
    line(36, 39.5, 36, 41.2, strand, 0.5);
    path([[33.4, 41.6], [34.8, 42.4], [36, 41.3], [37.2, 42.4], [38.6, 41.6]], deep, 0.6);
    for (const s of [-1, 1]) for (const dy of [0, 1.4]) dot(36 + s * (3.2 + dy), 39.4 + dy * 0.4, 0.3, strand);
  }
  const headA = bake(() => head(0)), headB = bake(() => head(30));

  const flame = [M("#1c3290 #2b4fd0 #3f9cff #8fe3ff"), M("#3f9cff #5ec4ff #8fe3ff #d4fbff"), M("#8fe3ff #d4fbff #ffffff")];
  function render(f, T) {
    for (const t of tails) turn(t.L, -4.5 * Math.sin(T * 2 - t.idx * 0.75) * Math.PI / 180, bx, by);
    stamp(body);
    stamp(f === 30 || f === 31 ? headB : headA, 0, f % 24 < 12 ? 0 : -0.5);
    [[10, 58, 0], [62, 58, Math.PI]].forEach(([x, y, ph]) => {
      const yy = y + 1.6 * Math.sin(T * 2 + ph), w = 1.6 * Math.sin(T * 6 + ph), w2 = 1.3 * Math.sin(T * 4 + ph + 1);
      part(() => {
        ell(x, yy, 4.2, 4.2, flame[0]);
        poly([[x - 4.1, yy - 0.5], [x - 2.4 + w2, yy - 6], [x - 1, yy - 3.4], [x + w, yy - 10.5], [x + 1.8, yy - 4], [x + 3.4 + w2, yy - 6.4], [x + 4.1, yy - 0.5]], flame[0]);
        ell(x, yy + 1, 2.8, 2.8, flame[1]);
        poly([[x - 2.2, yy], [x + w / 2, yy - 5.4], [x + 2.2, yy]], flame[1]);
        ell(x, yy + 1.5, 1.5, 1.7, flame[2]);
      }, 0.5);
      for (let k = 0; k < 3; k++) {
        const p = ((f + k * 16 + ph * 4) % 48) / 48;
        spark(x + Math.sin(p * 9 + k) * 3.2, yy - 8 - p * 7, p < 0.3 ? 0.6 : 0.1, C("#8fe3ff"), C("#3f9cff"));
      }
    });
  }
  return run(render);
})();
return kyubi_fox_hi;
},
function(){
const akaoni_club_hi = (() => {
  // 赤鬼　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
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
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = -1; OY = 3;
  const skin = M("#5e1020 #8e1c2a #ba2a32 #da3a34 #f25c44 #ff9070", pore);
  const skinD = M("#4e0c1c #7a1626 #ad2430 #c83430 #da3a34", pore);
  const gold = M("#a85e14 #e08a1c #ffd030 #fff3a0", grain);
  const stripe = M("#181028 #2c2340 #4a3c66", fur(1.57));
  const hair = M("#181028 #2c2340 #4a3c66 #6e5c90", fur(1.9));
  const iron = M("#1e1c2c #343244 #565470 #9a98b8 #d4d2ec", metal);
  const horn = M("#a85e14 #e08a1c #ffd030 #fff3a0 #fffbe0", woodH);
  const horn2 = M("#8a4a10 #c87614 #f0b424 #ffe070", woodH);
  const K = C("#251728"), W = C("#fffaf0"), dk = C("#7a1626"), pink = C("#ff8a9a"), blue = C("#b9c8e0");

  const lerp = (a, b, t) => a + (b - a) * t;
  function club(hx, hy, ang, len) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const tx = hx + c * len, ty = hy - s * len;
    part(() => {
      const ex = hx - c * 6, ey = hy + s * 6;
      seg(ex, ey, hx, hy, 1.6, 1.6, iron);
      seg(hx, hy, tx, ty, 2.2, 5.4, iron);
      for (let k = 0; k < 4; k++) line(lerp(ex, hx, k / 4) - s, lerp(ey, hy, k / 4) - c, lerp(ex, hx, k / 4) + s, lerp(ey, hy, k / 4) + c, K, 0.45);
      for (let k = 3; k <= 8; k++) {
        const u = k / 8, x = lerp(hx, tx, u), y = lerp(hy, ty, u);
        for (const off of [-1, 0, 1]) {
          const w = (1.8 + 2.2 * u) * off + (k % 2 ? 0.7 : -0.7);
          const px = x + s * w, py = y + c * w;
          dot(px + 0.35, py + 0.35, 1, C("#1e1c2c"));
          dot(px, py, 0.85, iron.r[off < 0 ? 11 : 7]);
          dot(px - 0.3, py - 0.3, 0.3, C("#d4d2ec"));
        }
      }
      ell(ex, ey, 2.4, 2.4, iron, 0.05);
    });
  }
  const legs = bake(() => {
    for (const x of [22, 39]) {
      part(() => {
        seg(x, 52, x, 61, 4.6, 3.8, x < 30 ? skin : skinD);
        ell(x + (x < 30 ? -1 : 1), 62, 5.5, 3, x < 30 ? skin : skinD, 0.05);
        line(x - 2, 56, x + 1.5, 56.6, dk, 0.5);
      });
      for (const d of [-3, 0, 3]) { ell(x + d, 63.6, 1.1, 0.9, W); line(x + d + 1.4, 62, x + d + 1.4, 64.4, dk, 0.5); }
    }
  });
  const torso = bake(() => {
    part(() => {
      ell(30.5, 44, 14.5, 11.5, skin);
      path([[22.5, 39], [26, 41.6], [30, 40.6]], dk, 0.7); path([[31.5, 40.6], [35, 41.6], [38.5, 39]], dk, 0.7);
      line(30.7, 41, 30.7, 48, C("#ad2430"), 0.6);
      for (const y of [43.6, 46.4]) { path([[26.6, y], [29.6, y + 0.6]], C("#ad2430"), 0.6); path([[32, y + 0.6], [35, y]], C("#ad2430"), 0.6); }
      dot(31, 49.5, 0.6, dk);
    });
    part(() => {
      const hem = [[17, 48], [45, 48], [47, 58], [41, 56], [36, 59], [31, 55], [26, 59], [20, 56], [14, 58]];
      poly(hem, gold);
      clip(() => {
        for (let x = 18; x < 48; x += 7) {
          poly([[x, 48], [x + 3.4, 48], [x + 0.6, 53], [x + 1.4, 53.4], [x - 1, 59]], stripe);
          poly([[x + 4, 54], [x + 5.6, 53], [x + 5.4, 59]], stripe);
        }
        rect(16, 48, 31, 2.4, M("#7a4a10 #c87614 #ffc028", weave));
      });
      ell(31, 49.2, 2.6, 1.8, horn);
    });
    part(() => {
      seg(19, 39, 11, 45, 4.4, 3.6, skin);
      seg(11, 45, 17, 50, 3.4, 3, skin);
      ell(17, 50, 3.8, 3.6, skin, 0.05);
      line(15, 50, 19, 49.6, dk, 0.5); line(15.6, 51.6, 18.8, 51.2, dk, 0.5);
      seg(15.6, 44.4, 12.6, 47, 0.8, 0.8, gold);
    });
  });
  function headArt() {
    part(() => {
      poly([[20, 16], [17, 3.6], [27, 13]], horn);
      poly([[34, 13], [44, 3.6], [41, 16]], horn2);
      for (const k of [0.3, 0.55, 0.78]) {
        line(lerp(17, 20, k), lerp(4, 16, k), lerp(17, 27, k), lerp(4, 13, k), C("#c87614"), 0.6);
        line(lerp(44, 34, k), lerp(4, 13, k), lerp(44, 41, k), lerp(4, 16, k), C("#a85e14"), 0.6);
      }
    });
    part(() => {
      for (const [x, y, r] of [[18, 20, 6], [23, 15, 6], [31, 14, 6.5], [39, 15, 6], [44, 21, 5.5], [15, 27, 4.5], [46, 28, 4]]) {
        ell(x, y, r, r, hair);
        path([[x - r * 0.5, y], [x - r * 0.2, y - r * 0.55], [x + r * 0.4, y - r * 0.4]], C("#6e5c90"), 0.6);
      }
    });
    part(() => {
      ell(31, 27, 13.5, 12, skin, 0.04);
      ell(17, 29, 2.6, 3.4, skin);
      ell(17, 29.4, 1, 1.8, dk);
      poly([[25, 15], [28, 20], [31, 16], [35, 21], [37, 15]], hair);
    });
    for (const x of [25, 38]) {
      const s = x > 30 ? -1 : 1;
      ell(x + 0.3, 26.6, 2.7, 2.3, W);
      ell(x + 0.6 * s, 27, 1.3, 1.8, K);
      dot(x + 0.2 * s - 0.2, 26.2, 0.45, blue);
      line(x - 2.6, 24.6, x + 2.8, 24.6, dk, 0.5);
    }
    seg(20.6, 21, 29.2, 24.2, 1.1, 1.4, hair); seg(42.4, 21, 33.8, 24.2, 1.1, 1.4, hair);
    part(() => { ell(31.5, 30, 3.4, 2.4, skin, 0.16); });
    dot(30, 31, 0.6, dk); dot(33, 31, 0.6, dk);
    poly([[23.6, 33.6], [39.4, 33.6], [37, 36.8], [26, 36.8]], M("#3c0814 #7a1626"));
    rect(26, 34, 11.5, 1.2, W);
    for (let x = 28; x < 37; x += 2.2) line(x, 33.8, x, 34.8, blue, 0.35);
    for (const [a, b, c] of [[25, 26.5, 29], [34, 36.5, 38]]) {
      poly([[a - 0.2, 37.4], [b, 31.6], [c + 0.2, 37.4]], M("#c9a070 #f4e4c4 #fffaf0 #ffffff"));
    }
    for (const x of [21.5, 42]) {
      ell(x, 32, 2, 1.3, pink);
      line(x - 1, 32.6, x - 0.2, 31.4, W, 0.4); line(x + 0.6, 32.6, x + 1.4, 31.4, W, 0.4);
    }
  }
  const head = bake(headArt);

  function render(f) {
    const A = [51, 45, 68, 31], Mi = [45, 41, 4, 19], B = [53, 36, -83, 23];
    let q = A, hit = 0;
    if (f === 22 || f === 37) q = Mi;
    else if (f >= 23 && f <= 36) { q = B; hit = f - 22; }
    const dy = hit >= 1 && hit <= 3 ? 1 : q === A && f % 16 >= 8 ? -1 : 0;
    const hx = q[0], hy = q[1] + dy, ang = q[2] * Math.PI / 180;
    const tx = hx + Math.cos(ang) * q[3], ty = hy - Math.sin(ang) * q[3];
    if (q === A) club(hx, hy, ang, q[3]);
    stamp(legs);
    stamp(torso, 0, dy);
    stamp(head, 0, dy);
    if (q !== A) club(hx, hy, ang, q[3]);
    const sx = 42, sy = 39 + dy, mx = (sx + hx) / 2 + 1, my = (sy + hy) / 2 + 4;
    part(() => {
      seg(sx, sy, mx, my, 4.4, 3.6, skin);
      seg(mx, my, hx, hy, 3.4, 3, skin);
      seg(lerp(mx, hx, 0.45) - 1.4, lerp(my, hy, 0.45) - 1.4, lerp(mx, hx, 0.45) + 1.4, lerp(my, hy, 0.45) + 1.4, 1, 1, gold);
    });
    part(() => {
      ell(hx, hy, 3.8, 3.8, skin, 0.06);
      line(hx - 1, hy - 0.6, hx + 2.6, hy - 0.6, dk, 0.5); line(hx - 1, hy + 1.2, hx + 2.6, hy + 1.2, dk, 0.5);
    });
    if (hit >= 2 && hit <= 11) {
      const d = hit - 2, r = d < 6 ? 2 + d / 3 : 4 - (d - 5) / 2;
      after(() => {
        for (const s of [-1, 1]) {
          const x = 31.5 + s * (6 + d), y = 33 + dy + d * 0.6;
          dot(x, y, r, blue); dot(x - 0.4, y - 0.4, r * 0.72, C("#eaf2ff"));
          dot(x + s * r, y - r * 0.5, r * 0.45, C("#eaf2ff")); dot(x - 0.6, y - 0.8, r * 0.35, W);
        }
      });
    }
    if (hit >= 1 && hit <= 6) {
      after(() => {
        for (let k = 0; k < 3; k++) {
          const x = Math.min(68, tx + (k - 1) * (4 + hit)), y = 65 - hit * (k === 1 ? 0 : 1);
          const r = hit < 4 ? 1.8 : 1;
          dot(x, y, r, C("#c9a070")); dot(x - 0.4, y - 0.4, r * 0.55, C("#e8cca0"));
          dot(x + (k - 1) * 3, y - 2, 0.6, C("#c9a070"));
        }
      });
    }
  }
  return run(render);
})();
return akaoni_club_hi;
},
function(){
const lamp_djinn_hi = (() => {
  // ランプの精ジン　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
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
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 2; OY = 4;
  const brass = M("#5a2c0c #8a4a14 #c57c1c #f0ac2c #ffd95c #fff6b8", metal);
  const brassD = M("#4a220a #8a4a14 #c57c1c #f0ac2c #ffd95c", metal);
  const smoke = M("#1f3f9c #2f6cd0 #48a0ee #7cd0fc #c8f2ff", grain);
  const smokeL = M("#2f6cd0 #48a0ee #7cd0fc #c8f2ff", grain);
  const smokeD = M("#1c3488 #1f3f9c #2f6cd0 #48a0ee #7cd0fc", grain);
  const hair = M("#160c2c #2a1c4c #4c3878", fur(1.2));
  const gem = M("#8a1030 #e0405c #ff9ab0 #ffffff");
  const W = C("#ffffff"), h = C("#2a1c4c"), rose = C("#e0405c"), pink = C("#ff9ab0"), edge = C("#8a4a14"), shine = C("#fff6b8");

  const upper = wink => bake(() => {
    part(() => {
      poly([[22, 23], [46, 23], [42, 33], [40, 39], [30, 39], [26, 33]], smoke);
      ell(29, 27, 7, 6, smoke, 0.04);
      ell(39, 27, 7, 6, smoke, -0.08);
      path([[34, 24], [34, 30], [34.4, 36]], C("#2f6cd0"), 0.6);
      path([[24, 30], [29, 32], [33.4, 30.4]], C("#2f6cd0"), 0.6); path([[34.6, 30.4], [39, 32], [44, 30]], C("#2f6cd0"), 0.6);
    });
    part(() => {
      rect(28, 37, 13, 3, brass);
      for (let x = 29; x < 40; x += 2) dot(x, 39, 0.45, edge);
      ell(34, 38, 1.8, 1.8, gem);
    });
    part(() => {
      seg(22, 26, 21, 33, 3.8, 3.2, smoke);
      seg(46, 26, 47, 33, 3.8, 3.2, smokeD);
    });
    part(() => {
      seg(46, 33, 30, 30, 3, 2.8, smoke);
      ell(29, 30, 3, 3, smokeL);
      seg(40.4, 29, 40.4, 35, 1.5, 1.5, brass);
      for (const y of [30, 32, 34]) line(39, y, 42, y, edge, 0.35);
    });
    part(() => {
      seg(21, 33, 37, 34, 3.2, 2.8, smokeL);
      ell(39, 34, 3, 3, smokeL);
      line(39, 33, 41.6, 33, C("#2f6cd0"), 0.45); line(39, 35, 41.4, 35, C("#2f6cd0"), 0.45);
      seg(25, 30, 25, 36, 1.5, 1.5, brass);
      for (const y of [31, 33, 35]) line(23.6, y, 26.6, y, edge, 0.35);
    });
    part(() => {
      seg(34, 7, 39, 4, 2.4, 1.2, hair);
      seg(39, 4, 42, 6, 1.2, 0.6, hair);
      ell(34, 8, 3, 3, hair);
      seg(31.6, 9.4, 36.4, 9.4, 1, 1, brass);
      poly([[25, 14], [19, 10.6], [26, 20]], smokeL);
      poly([[43, 14], [49, 10.6], [42, 20]], smoke);
      line(22, 13, 25, 17, C("#2f6cd0"), 0.6); line(46, 13, 43, 17, C("#1f3f9c"), 0.6);
    });
    part(() => { ell(34, 16.5, 9, 8, smoke, 0.1); });
    line(27.6, 12, 31.6, 13.2, h, 0.9); line(40.6, 12, 36.6, 13.2, h, 0.9);
    ell(29.6, 16, 1.2, 1.8, h); dot(29.3, 15.2, 0.5, W);
    if (wink) path([[36.8, 17], [38.6, 15.6], [40.4, 17]], h, 0.8);
    else { ell(38.6, 16, 1.2, 1.8, h); dot(38.3, 15.2, 0.5, W); }
    line(34, 16.5, 33.4, 18.6, C("#48a0ee"), 0.6);
    poly([[29.8, 19.8], [39.4, 19.8], [37, 23.2], [32, 23.2]], M("#1a0c34 #2a1c4c"));
    line(31, 20.2, 38.2, 20.2, W, 0.8); ell(34.6, 22.3, 2, 0.8, rose);
    for (const x of [27.6, 41]) { ell(x, 19.2, 1.5, 0.9, pink); }
    poly([[32, 23.4], [37.2, 23.4], [34.5, 27]], hair);
    for (const x of [23, 45]) { dot(x, 20.2, 0.9, brass.r[11]); dot(x, 21.8, 1.1, brass.r[9]); dot(x - 0.3, 21.4, 0.4, W); }
  });
  const openEyes = upper(false), winkEyes = upper(true);

  const lamp = bake(() => {
    part(() => {
      for (let a = 0; a <= 28; a++) {
        const t = Math.PI * 0.35 + a / 28 * Math.PI * 1.35;
        ell(17 + Math.cos(t) * 8, 56 + Math.sin(t) * 6, 2, 2, a < 10 ? brassD : brass);
      }
    });
    part(() => {
      poly([[44, 53], [53, 51], [56, 47], [62, 47], [59, 52], [52, 60], [42, 61]], brass);
      path([[46, 55], [54, 52], [57, 48]], shine, 0.8);
      line(47, 59, 54, 55, edge, 0.6);
      seg(56.5, 47, 62, 47, 1, 1, brass, 0.15);
      line(58, 47, 60.6, 47, edge, 0.5);
    });
    part(() => {
      poly([[26, 62], [42, 62], [46, 66], [22, 66]], brassD);
      line(24, 65, 44, 65, C("#ffd95c"), 0.6);
      for (let x = 25; x < 45; x += 3) dot(x, 64, 0.35, shine);
    });
    part(() => {
      ell(34, 56, 17, 7.5, brass, 0.04);
      clip(() => {
        line(17, 56.2, 51, 56.2, edge, 0.7); line(17, 57.4, 51, 57.4, C("#ffd95c"), 0.7);
        for (let x = 20; x < 50; x += 4) path([[x, 59], [x + 1.6, 61], [x + 3.2, 59]], edge, 0.45);
        path([[19, 54], [23, 51.4], [28, 50.4]], shine, 0.9);
      });
    });
    part(() => { ell(34, 60, 1.9, 2.1, gem); }, 0.4);
    part(() => {
      ell(34, 49, 9, 3, brass, 0.06);
      line(27, 49.6, 41, 49.6, edge, 0.4);
      ell(34, 45.5, 2.4, 2.4, brass, 0.1);
      dot(33.2, 44.7, 0.6, shine);
    });
  });

  function render(f, T) {
    const b = 1.4 * Math.sin(T * 2);
    part(() => {
      const p0 = [58, 49], p1 = [68, 32], p2 = [33, 50], p3 = [35, 36 + b];
      const at = t => {
        const p = bez(p0, p1, p2, p3, t), w = Math.sin(t * 8 - T * 3) * 2.2 * Math.sin(t * Math.PI);
        return [p[0] + w, p[1] + w * 0.4];
      };
      let prev = p0;
      for (let k = 1; k <= 22; k++) {
        const t = k / 22, p = at(t);
        seg(prev[0], prev[1], p[0], p[1], 0.8 + 6.4 * Math.max(0, t - 0.045), 0.8 + 6.4 * t, t < 0.35 ? smokeL : smoke);
        prev = p;
      }
      clip(() => {
        for (const [off, col, w] of [[-2.2, C("#c8f2ff"), 0.6], [0.4, C("#7cd0fc"), 0.7], [3, C("#2f6cd0"), 0.9]]) {
          for (let k = 3; k < 20; k += 3) {
            const a = at(k / 22), c = at((k + 1.8) / 22), s = k / 22;
            line(a[0] + off * s, a[1] + off * s, c[0] + off * s, c[1] + off * s, col, w);
          }
        }
      });
    });
    const wink = f >= 30 && f <= 35;
    stamp(wink ? winkEyes : openEyes, 0, b);
    stamp(lamp);
    const k = f % 16;
    if (k < 8) spark(25 + (f % 48 < 24 ? 0 : 18), 53, k < 2 || k > 5 ? 1 : 2, W, shine);
    spark(11, 18 + b, f % 24 < 12 ? 1 : 2, C("#ffd95c"), shine);
    spark(58, 17 - b, f % 24 < 12 ? 2 : 1, C("#ffd95c"), shine);
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 48) / 48;
      spark(52 + Math.sin(p * 7 + i * 2) * 8, 42 - p * 14, p < 0.5 ? 0.5 : 0, C("#c8f2ff"), C("#48a0ee"));
    }
  }
  return run(render);
})();
return lamp_djinn_hi;
},
function(){
const gassho_house_hi = (() => {
  // 合掌造りの家　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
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
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 3;
  const thatchL = M("#4a2a24 #70442c #966034 #bc8444 #dcae66", fur(2.1));
  const thatchR = M("#3a2020 #5a3428 #70442c #966034 #bc8444", fur(1.05));
  const wall = M("#3c2430 #6a3e30 #8c5838 #a87048", woodV);
  const gable = M("#4a2a24 #6a3e30 #8c5838 #a87048", woodV);
  const beam = M("#2a1620 #3c2430 #6a3e30", woodH);
  const rock = M("#54506a #8c8a9c #b8b6c4 #dcdae6", stone);
  const snow = M("#7c9ccc #a9c4e8 #d8e8fa #f6faff #ffffff", grain);
  const paper = M("#e8761c #ffc23c #fff29a #fffbe0");
  const dim = M("#c85a14 #e8761c #ffc23c #fff29a");
  const m = C("#3c2430"), a = C("#4a2a24"), e = C("#dcae66"), W = C("#ffffff"), s = C("#a9c4e8"), frame2 = C("#c8a070");

  const shojis = [[33, 22, 7, 5], [27, 33, 5, 5], [34, 33, 5, 5], [41, 33, 5, 5], [21, 44, 6, 5], [29, 44, 6, 5], [38, 44, 6, 5], [46, 44, 6, 5], [19, 55, 8, 5], [46, 55, 8, 5]];
  const house = bake(() => {
    part(() => {
      for (let x = 12; x < 62; x += 6.2) ell(x + 1.6, 63.4 + (h2(x | 0, 3) - 0.5), 3.8, 2.3, rock);
    });
    part(() => {
      rect(14, 51, 45, 11, wall);
      for (let x = 17; x < 58; x += 5) line(x, 51, x, 61, m, 0.6);
      rect(14, 51, 45, 2, beam);
      rect(14, 60, 45, 2, M("#6a3e30 #8c5838 #bc8444", woodH));
    });
    // 茅葺き屋根（段の重なりと茅の束）
    part(() => {
      poly([[31, 6], [42, 6], [67, 50], [65, 55], [56, 53], [36, 18], [36, 6]], thatchR);
      poly([[31, 6], [36.5, 6], [36.5, 18], [17, 53], [7, 55], [5, 50]], thatchL);
      clip(() => {
        for (let row = 0; row < 8; row++) {
          const y = 14 + row * 5.6;
          for (let x = 4; x < 68; x += 1.9) {
            const j = h2((x * 3) | 0, row) * 1.8;
            const dir = x < 36 ? -0.55 : 0.55;
            line(x, y + j, x + dir * 2.4, y + j + 2.6, h2(row, (x * 7) | 0) > 0.55 ? (x < 36 ? e : C("#bc8444")) : a, 0.45);
          }
        }
        path([[31, 7], [6, 50]], e, 0.8); path([[42, 7], [66, 50]], C("#bc8444"), 0.8);
      });
    });
    part(() => {
      poly([[5, 50], [17, 52], [16, 56], [7, 56]], M("#4a2a24 #70442c #966034", fur(1.57)));
      poly([[67, 50], [55, 52], [56, 56], [65, 56]], M("#3a2020 #4a2a24 #70442c", fur(1.57)));
      for (let x = 6; x < 17; x += 1.4) line(x, 53.4, x, 55.6, e, 0.4);
      for (let x = 56.5; x < 66.5; x += 1.4) line(x, 53.4, x, 55.6, C("#bc8444"), 0.4);
    });
    part(() => {
      poly([[36, 15], [57, 53], [15, 53]], gable);
      clip(() => { for (let x = 19; x < 56; x += 3.4) line(x, 16, x, 53, C("#6a3e30"), 0.4); });
      rect(28, 29, 17, 2, beam); rect(22, 40, 29, 2, beam); rect(15, 51, 43, 2, beam);
      line(36, 16, 36, 22, m, 1);
      seg(36, 16, 16, 52, 1.1, 1.1, beam); seg(36, 16, 56, 52, 1.1, 1.1, beam);
    });
    for (const [x, y, w, h] of shojis) {
      part(() => {
        rect(x - 1.2, y - 1.2, w + 2.4, h + 2.4, beam);
        rect(x, y, w, h, dim);
      });
      part(() => {
        rect(x - 1.6, y + h + 0.8, w + 3.2, 1.2, M("#8c5838 #dcae66", woodH));
      });
    }
    part(() => {
      rect(32, 54, 9, 8, M("#2a1620 #4a2a24 #6a3e30", woodV));
      line(36.2, 54, 36.2, 61, m, 0.8);
      dot(34.6, 58, 0.8, C("#ffc23c")); dot(38, 58, 0.8, C("#ffc23c"));
      for (const x of [33.4, 39]) line(x, 55, x, 60.6, C("#8c5838"), 0.4);
    });
    // 屋根の雪
    part(() => {
      poly([[31, 3], [42, 3], [49, 15], [55.6, 26], [52, 26.5], [50, 23], [47, 24.5], [43, 16], [39, 12], [36, 16], [34, 12], [29, 18], [26, 25.5], [23, 23], [20, 27.5], [17.6, 26], [24, 15]], snow, 0.12);
      for (const [x, y, r] of [[20, 25.5, 2], [26.5, 23, 1.8], [34, 11, 2.4], [39, 11.4, 2.2], [47.5, 22.5, 2], [53, 24.6, 2], [36, 4.6, 3]]) ell(x, y, r, r * 0.8, snow, 0.08);
      clip(() => {
        poly([[42, 3], [49, 15], [55.6, 26], [52, 26], [42, 8]], snow, -0.18);
        line(44, 17, 50, 23, s, 0.6); line(30, 15, 33, 12, s, 0.6); line(32, 6, 41, 6, C("#d8e8fa"), 0.7);
      });
    });
    part(() => { ell(10, 50, 5.5, 2.4, snow, 0.1); ell(62, 50, 5.5, 2.4, snow, 0.04); });
    part(() => { ell(10, 64, 6, 2.2, snow, 0.08); ell(61, 64, 7, 2.2, snow); });
  });

  function render(f) {
    stamp(house);
    shojis.forEach(([x, y, w, h], i) => {
      const fl = (f + i * 7) % 24;
      area(x - 0.5, y - 0.5, x + w - 0.5, y + h - 0.5, (lx, ly, px, py) => {
        const dx = (lx - (x + w / 2 - 0.5)) / w, dy = (ly - (y + h / 2)) / h;
        const v = (fl < 3 ? 0.42 : fl > 12 ? 0.86 : 0.7) - (dx * dx + dy * dy) * 0.9;
        return shade(paper, v, lx, ly, px, py);
      });
      const cx = x + w / 2 - 0.5;
      line(cx, y - 0.5, cx, y + h - 0.5, frame2, 0.45);
      line(x - 0.5, y + h / 2 - 0.5, x + w - 0.5, y + h / 2 - 0.5, frame2, 0.45);
      if (w > 5) for (const q of [0.25, 0.75]) line(x - 0.5 + w * q, y - 0.5, x - 0.5 + w * q, y + h - 0.5, C("#a87048"), 0.35);
    });
    [[34, 7], [46, 17], [24, 19], [10, 49], [62, 49], [39, 5]].forEach(([x, y], i) => {
      const p = (f + i * 8) % 48;
      if (p < 9) spark(x, y, p < 3 || p > 5 ? 1 : 2, W, s);
    });
    [[9, 6, 0], [59, 9, 20], [15, 26, 30], [63, 30, 8], [5, 36, 40], [66, 12, 12], [4, 22, 24]].forEach(([x, y, o], i) => {
      const p = (f + o) % 48;
      const yy = y + p / 4, xx = x + Math.sin(p * Math.PI / 12);
      if (i < 5) spark(xx, yy, 0.8, s, s);
      after(() => { dot(xx, yy, i < 5 ? 0.6 : 0.5, W); });
    });
  }
  return run(render);
})();
return gassho_house_hi;
},
function(){
const mushroom_cottage_hi = (() => {
  // キノコの家　12fps・48コマ
  const S = 164, Z = S / 76, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const out = new Uint32Array(img.data.buffer);
  const fb = new Uint32Array(S * S);
  const lay = new Uint32Array(S * S);
  let base = fb, g = fb, OX = 0, OY = 0, CL = false, post = [];
  let bx0 = S, by0 = S, bx1 = 0, by1 = 0;

  const pack = (r, gr, b) => (0xff000000 | (b << 16) | (gr << 8) | r) >>> 0;
  function C(h) { const n = parseInt(h.slice(1), 16); return pack(n >> 16, (n >> 8) & 255, n & 255); }
  function mix(a, b, t) {
    const r0 = a & 255, g0 = (a >> 8) & 255, b0 = (a >> 16) & 255;
    return pack((r0 + ((b & 255) - r0) * t + 0.5) | 0, (g0 + (((b >> 8) & 255) - g0) * t + 0.5) | 0, (b0 + (((b >> 16) & 255) - b0) * t + 0.5) | 0);
  }
  // 暗→明の色列を細かい階調に補間した素材
  function M(list, tex) {
    const src = list.split(" ").map(C), n = (src.length - 1) * 3 + 1, r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const k = Math.min(src.length - 2, (i / 3) | 0);
      r[i] = mix(src[k], src[k + 1], i / 3 - k);
    }
    return { r, t: tex || null };
  }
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
  // 質感（明るさの増減を返す）
  const grain = (x, y, px, py) => (vn(px * 0.45, py * 0.45) - 0.5) * 0.16;
  const fur = ang => {
    const c = Math.cos(ang), s = Math.sin(ang);
    return (x, y) => (vn((x * c + y * s) * 0.55, (y * c - x * s) * 2.3) - 0.5) * 0.34;
  };
  const woodH = (x, y) => Math.sin(y * 3.1 + vn(x * 0.16, y * 0.5) * 7) * 0.09 + (vn(x * 0.5, y * 2) - 0.5) * 0.1;
  const woodV = (x, y) => Math.sin(x * 3.1 + vn(x * 0.5, y * 0.16) * 7) * 0.09 + (vn(x * 2, y * 0.5) - 0.5) * 0.1;
  const stone = (x, y, px, py) => (vn(px * 0.3, py * 0.3) - 0.5) * 0.24 + (h2(px, py) > 0.92 ? -0.14 : 0);
  const metal = (x, y) => Math.sin((x * 0.8 + y) * 0.55) * 0.09 + Math.sin((x - y * 0.3) * 1.4) * 0.04;
  const weave = (x, y, px, py) => (((px + py) & 3) === 0 ? -0.08 : ((px - py) & 3) === 0 ? 0.05 : 0);
  const pore = (x, y, px, py) => (vn(px * 0.6, py * 0.6) - 0.5) * 0.12 + (h2(px, py) > 0.95 ? -0.1 : 0);

  const BY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  function shade(m, v, x, y, px, py) {
    if (typeof m === "number") return m;
    if (m.t) v += m.t(x, y, px, py);
    const n = m.r.length - 1;
    const k = Math.floor(v * n + 0.5 + (BY[(py & 3) * 4 + (px & 3)] / 16 - 0.47) * 0.8);
    return m.r[k < 0 ? 0 : k > n ? n : k];
  }
  function area(x0, y0, x1, y1, fn) {
    const xa = Math.max(1, Math.floor((x0 + OX + 0.5) * Z - 0.5)), xb = Math.min(S - 2, Math.ceil((x1 + OX + 0.5) * Z - 0.5));
    const ya = Math.max(1, Math.floor((y0 + OY + 0.5) * Z - 0.5)), yb = Math.min(S - 2, Math.ceil((y1 + OY + 0.5) * Z - 0.5));
    for (let py = ya; py <= yb; py++) {
      const y = (py + 0.5) / Z - 0.5 - OY;
      for (let px = xa; px <= xb; px++) {
        const i = py * S + px;
        if (CL && !g[i]) continue;
        const c = fn((px + 0.5) / Z - 0.5 - OX, y, px, py);
        if (!c) continue;
        g[i] = c;
        if (g === lay) {
          if (px < bx0) bx0 = px; if (px > bx1) bx1 = px;
          if (py < by0) by0 = py; if (py > by1) by1 = py;
        }
      }
    }
  }
  const light = (nx, ny, nz) => (-0.42 * nx - 0.52 * ny + 0.68 * nz) * 0.6 + 0.36;
  function ell(cx, cy, rx, ry, m, bias) {
    bias = bias || 0;
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y, px, py) => {
      const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
      return d > 1 ? 0 : shade(m, light(a, b, Math.sqrt(1 - d)) + bias, x, y, px, py);
    });
  }
  function dot(x, y, r, c) { ell(x, y, r, r, c); }
  function seg(x0, y0, x1, y1, r0, r1, m, bias) {
    bias = bias || 0;
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1, len = Math.sqrt(L);
    area(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y, px, py) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + t * dx - x, ey = y0 + t * dy - y, r = r0 + (r1 - r0) * t, d = ex * ex + ey * ey;
      if (d > r * r) return 0;
      if (typeof m === "number") return m;
      let s = Math.sqrt(d) / r;
      if ((x - x0) * -dy + (y - y0) * dx < 0) s = -s;
      return shade(m, light((-dy / len) * s, (dx / len) * s, Math.sqrt(1 - s * s)) + bias, x, y, px, py);
    });
  }
  function line(x0, y0, x1, y1, c, w) {
    const r = (w || 0.7) / 2;
    seg(x0, y0, x1, y1, r, r, c);
  }
  function path(pts, c, w) {
    for (let k = 1; k < pts.length; k++) line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], c, w);
  }
  function inside(p, x, y) {
    let inn = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inn = !inn;
    }
    return inn;
  }
  function poly(p, m, bias) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
    for (const q of p) { a = Math.min(a, q[0]); c = Math.max(c, q[0]); b = Math.min(b, q[1]); d = Math.max(d, q[1]); }
    const w = c - a || 1, h = d - b || 1;
    area(a, b, c, d, (x, y, px, py) => (inside(p, x, y) ? shade(m, 0.58 + (0.5 - (x - a) / w) * 0.24 + (0.5 - (y - b) / h) * 0.3 + (bias || 0), x, y, px, py) : 0));
  }
  // 16bit版の rect と同じ範囲 [x-0.5, x+w-0.5]
  function rect(x, y, w, h, m, bias) {
    poly([[x - 0.5, y - 0.5], [x + w - 0.5, y - 0.5], [x + w - 0.5, y + h - 0.5], [x - 0.5, y + h - 0.5]], m, bias);
  }
  function bez(a, b, c, d, t) {
    const u = 1 - t;
    return [
      u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * c[0] + t * t * t * d[0],
      u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * c[1] + t * t * t * d[1]
    ];
  }
  function clip(fn) { const old = CL; CL = true; fn(); CL = old; }
  const ink = c => pack(22 + (((c & 255) * 0.2) | 0), 12 + ((((c >> 8) & 255) * 0.17) | 0), 30 + ((((c >> 16) & 255) * 0.22) | 0));
  const HI = C("#fff6dc"), LO = C("#1c0c34");
  // 独立した輪郭とふち光を持つ部品
  function part(fn, rim) {
    bx0 = S; by0 = S; bx1 = 0; by1 = 0;
    g = lay;
    fn();
    g = base;
    if (bx1 < bx0) return;
    const k = rim === undefined ? 1 : rim;
    for (let y = Math.max(1, by0 - 1); y <= Math.min(S - 2, by1 + 1); y++) {
      for (let x = Math.max(1, bx0 - 1); x <= Math.min(S - 2, bx1 + 1); x++) {
        const i = y * S + x, c = lay[i];
        if (c) {
          let v = c;
          if (k) {
            if (!lay[i - S] || !lay[i - 1]) v = mix(c, HI, 0.3 * k);
            else if (!lay[i + S] || !lay[i + 1]) v = mix(c, LO, 0.36 * k);
            else if (!lay[i + S * 2] || !lay[i + 2]) v = mix(c, LO, 0.18 * k);
          }
          base[i] = v;
        } else {
          const n = lay[i - 1] || lay[i + 1] || lay[i - S] || lay[i + S];
          if (n) base[i] = ink(n);
        }
      }
    }
    for (let y = by0; y <= by1; y++) lay.fill(0, y * S + bx0, y * S + bx1 + 1);
  }
  // 静止部分は一度だけ描いて保存する
  function bake(fn) {
    const d = new Uint32Array(S * S), old = base;
    base = d; g = d;
    fn();
    base = old; g = old;
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (!d[y * S + x]) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
    }
    return { d, x0, y0, x1, y1 };
  }
  function stamp(L, dx, dy) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 1 || ty > S - 2) continue;
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.d[y * S + x], tx = x + ox;
        if (c && tx > 0 && tx < S - 1) g[ty * S + tx] = c;
      }
    }
  }
  // 支点(cx,cy)まわりに回して重ねる
  function turn(L, ang, cx, cy, mx) {
    const ox = Math.round((mx || 0) * Z);
    const qx = (cx + OX + 0.5) * Z, qy = (cy + OY + 0.5) * Z, ca = Math.cos(ang), sa = Math.sin(ang);
    let x0 = S, y0 = S, x1 = 0, y1 = 0;
    for (let k = 0; k < 4; k++) {
      const ex = (k & 1 ? L.x1 + 1 : L.x0) - qx, ey = (k & 2 ? L.y1 + 1 : L.y0) - qy;
      const rx = qx + ex * ca - ey * sa, ry = qy + ex * sa + ey * ca;
      x0 = Math.min(x0, rx + ox); x1 = Math.max(x1, rx + ox); y0 = Math.min(y0, ry); y1 = Math.max(y1, ry);
    }
    for (let y = Math.max(1, Math.floor(y0)); y <= Math.min(S - 2, Math.ceil(y1)); y++) {
      for (let x = Math.max(1, Math.floor(x0)); x <= Math.min(S - 2, Math.ceil(x1)); x++) {
        const dx = x + 0.5 - qx - ox, dy = y + 0.5 - qy;
        const sx = Math.floor(qx + dx * ca + dy * sa), sy = Math.floor(qy - dx * sa + dy * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.d[sy * S + sx];
        if (c) g[y * S + x] = c;
      }
    }
  }
  // 輪郭処理の後に重ねる光・湯気・粒
  function after(fn) { post.push(fn); }
  function put(px, py, c) { if (px > 0 && py > 0 && px < S - 1 && py < S - 1) out[py * S + px] = c; }
  function spark(x, y, r, c, c2) {
    after(() => {
      const px = Math.round((x + OX + 0.5) * Z), py = Math.round((y + OY + 0.5) * Z), len = Math.round(r * Z) + 1;
      put(px, py, HI);
      for (let k = 1; k <= len; k++) {
        const v = k > len * 0.55 ? (c2 || c) : c;
        put(px - k, py, v); put(px + k, py, v); put(px, py - k, v); put(px, py + k, v);
      }
      put(px - 1, py - 1, c); put(px + 1, py - 1, c); put(px - 1, py + 1, c); put(px + 1, py + 1, c);
    });
  }
  function run(render) {
    const cache = [];
    return function(frame = 0) {
      const f = ((frame % N) + N) % N;
      if (cache[f]) out.set(cache[f]);
      else {
        fb.fill(0);
        base = fb; g = fb; CL = false; post = [];
        render(f, f * Math.PI / 24);
        out.fill(0);
        for (let y = 1; y < S - 1; y++) {
          for (let x = 1; x < S - 1; x++) {
            const i = y * S + x;
            if (fb[i]) { out[i] = fb[i]; continue; }
            const n = fb[i - 1] || fb[i + 1] || fb[i - S] || fb[i + S];
            if (n && (n & 255) + ((n >> 8) & 255) + ((n >> 16) & 255) > 170) out[i] = ink(n);
          }
        }
        g = out;
        for (const fn of post) fn();
        g = fb;
        cache[f] = out.slice();
      }
      ctx.putImageData(img, 0, 0);
      return canvas;
    };
  }

  OX = 1; OY = 3;
  const cap = M("#4e0a24 #7c1430 #b31e34 #de3238 #f7554a #ff8c78", grain);
  const spotM = M("#dccbb0 #f6ead2 #fffcf2 #ffffff", grain);
  const plaster = M("#8c7460 #b8a48c #dccbb0 #f6ead2 #fffcf2", grain);
  const gill = M("#8c7460 #b8a48c #dccbb0 #f6ead2");
  const brick = M("#7c3c40 #b06050 #d88870 #f0b098", stone);
  const wood = M("#3c2018 #5a3020 #8c5030 #b97840", woodV);
  const pane = M("#d88820 #ffcf3c #fff6a8 #ffffe8");
  const rock = M("#6c687c #9a96a8 #d8d6e4 #f0eef8", stone);
  const leaf = M("#1c5430 #2f7c38 #5cb842 #a6e060", grain);
  const smokeM = M("#9a96a8 #d8d6e4 #ffffff");
  const m = C("#5a3020"), y = C("#ffcf3c"), W = C("#fffcf2"), seam = C("#7c1430");

  const house = bake(() => {
    part(() => {
      rect(49, 14, 7, 14, brick);
      rect(48, 13, 9, 3, brick, 0.2);
      for (let r = 0; r < 4; r++) {
        const yy = 16.6 + r * 3;
        line(48.6, yy, 55.6, yy, seam, 0.4);
        for (let x = 50 + (r % 2) * 1.6; x < 56; x += 3.2) line(x, yy, x, yy + 3, seam, 0.4);
      }
    });
    part(() => {
      const w = [[20, 36], [52, 36], [55, 52], [54, 63], [18, 63], [17, 52]];
      area(17, 36, 55, 63, (x, yy, px, py) => {
        if (!inside(w, x, yy)) return 0;
        const u = (x - 36) / 20;
        return shade(plaster, 0.82 - (u + 0.35) * (u + 0.35) * 0.36 - (yy < 42 ? (42 - yy) * 0.055 : 0), x, yy, px, py);
      });
      for (const [x, yy] of [[20, 55], [21.5, 58], [50, 57], [48.6, 60], [39, 41], [52, 45]]) {
        line(x, yy, x + 2.4, yy, C("#b8a48c"), 0.5);
      }
    });
    part(() => {
      ell(36, 36, 27, 5, gill);
      clip(() => { for (let x = 10; x <= 62; x += 2.2) line(x, 36, 36 + (x - 36) * 0.6, 41, C("#8c7460"), 0.5); });
    });
    part(() => {
      area(5, 9, 67, 37, (x, yy, px, py) => {
        const a = (x - 36) / 30, b = (yy - 34) / 24;
        if (a * a + b * b > 1 || yy > 36.4) return 0;
        const v = light(a, b, Math.sqrt(Math.max(0, 1 - a * a - b * b)));
        return shade(cap, yy > 33.6 ? v - 0.28 : v + 0.04, x, yy, px, py);
      });
      clip(() => {
        line(8, 33.6, 64, 33.6, seam, 0.5);
        const spot = (x, yy, rx, ry) => {
          ell(x + 0.7, yy + 0.8, rx, ry, seam);
          ell(x, yy, rx, ry, spotM, 0.14);
        };
        spot(24, 18, 5.5, 4); spot(43, 15, 3.5, 2.5); spot(36, 27, 6, 4.5); spot(56, 27, 4.5, 4);
        spot(13, 29, 4, 3.5); spot(49, 22, 2, 1.8); spot(17, 22, 1.5, 1.5); spot(31, 13, 1.2, 1); spot(47, 31, 1.4, 1.1);
        path([[14, 20], [19, 14.6], [27, 11.4]], C("#ff8c78"), 0.8);
      });
    });
    part(() => {
      ell(30, 49, 6.5, 6.5, wood);
      rect(24, 49, 13, 14, wood);
      for (const x of [27, 30, 33]) line(x, 44.4, x, 62, m, 0.5);
      for (const yy of [49.5, 58.5]) { seg(24, yy, 31, yy, 0.8, 0.8, M("#241820 #54506a #9a96a8", metal)); dot(25, yy, 0.45, C("#d8d6e4")); }
      dot(34, 54.4, 1.1, y); dot(33.6, 54, 0.45, W);
    });
    part(() => {
      ell(45.5, 49, 6, 6, wood);
      for (let k = 0; k < 8; k++) dot(45.5 + Math.cos(k * 0.785 + 0.39) * 5.2, 49 + Math.sin(k * 0.785 + 0.39) * 5.2, 0.35, m);
    });
    part(() => { seg(27, 64, 34, 64, 1.2, 1.2, rock); ell(26, 64.4, 1.6, 1, rock); });
  });
  const tufts = [[14, 1], [20, 0.6], [53, 0.8], [59, 1]];

  function render(f, T) {
    stamp(house);
    const lit = f % 24;
    ell(45.5, 49, 4.2, 4.2, pane, lit < 12 ? -0.14 : 0);
    ell(45, 48, lit < 12 ? 2.4 : 3, lit < 12 ? 2.4 : 3, pane, 0.2);
    line(45.3, 45, 45.3, 53, m, 0.7); line(41.4, 49, 49.6, 49, m, 0.7);
    if (lit >= 8 && lit < 20) for (const [x, yy] of [[53, 45], [54, 49], [53, 53]]) spark(x, yy, 0.6, y, y);
    const sw = Math.sin(T * 2);
    for (const [x, s] of tufts) {
      part(() => {
        for (const [bx, tx, ty] of [[-3, -4.4, 58], [-1.4, -1.6, 61], [0, 0.2, 65 - 10 * s], [1.6, 2.4, 61], [3, 5, 59]]) {
          seg(x + bx * 0.8, 65, x + tx + sw, ty, 1.3, 0.35, leaf, bx < 0 ? 0.08 : -0.06);
        }
        ell(x, 65, 4.6, 1.2, leaf, -0.12);
      });
    }
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 52 + p * 10 + Math.sin(p * 7) * 1.5, yy = 10 - p * 4, r = 1.6 + 2 * Math.sin(p * 2.6);
      if (p < 0.92) part(() => {
        ell(x, yy, r, r, smokeM, 0.1);
        ell(x + r * 0.7, yy + r * 0.25, r * 0.65, r * 0.65, smokeM);
        ell(x - r * 0.6, yy + r * 0.35, r * 0.55, r * 0.55, smokeM, 0.06);
      }, 0.5);
    }
  }
  return run(render);
})();
return mushroom_cottage_hi;
}
]);
