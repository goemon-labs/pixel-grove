window.pixelBatch("4001-hi",[
function(){
const unaju_box_hi = (() => {
  // うな重　12fps・48コマ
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

  const LAC = M(["#140b14", "#22121f", "#3a2233", "#5b3b52"], TX.gloss, 1);
  const RED = M(["#7a1020", "#a81a28", "#d0302f", "#ef5a44"], TX.gloss, 1);
  const EEL = M(["#5c230c", "#8a3a0e", "#b85a12", "#de861f", "#f7b443"], TX.speck, 0.6);
  const RICE = M(["#d8cdb8", "#efe7d6", "#fffaf0"]);
  const GOLD = M(["#8a5a14", "#c8902c", "#e8b84a", "#fff0a0"], TX.soft, 1);
  function fillet(key, x, y) {
    P(key, () => {
      const p = [[x + 3, y], [x + 9, y - 0.8], [x + 14, y - 1], [x + 17, y + 2], [x + 16.4, y + 8], [x + 16, y + 13], [x + 13, y + 16], [x + 7, y + 15.2], [x + 2, y + 15], [x, y + 12], [x + 0.4, y + 7], [x + 1, y + 3]];
      poly(p, EEL);
      for (let k = 0; k < 3; k++) {
        curve([[x + 2.4, y + 6.4 + k * 4], [x + 8, y + 4 + k * 4], [x + 14.6, y + 2 + k * 4]], "#6a2a0c", 3);
        curve([[x + 3, y + 7.6 + k * 4], [x + 8.6, y + 5.2 + k * 4], [x + 14.4, y + 3.4 + k * 4]], "#a85010", 2);
        curve([[x + 4, y + 5.4 + k * 4], [x + 8.4, y + 3 + k * 4], [x + 12, y + 1.8 + k * 4]], "#f7b443", 1);
      }
      curve([[x + 8, y + 0.4], [x + 8.8, y + 5], [x + 7.6, y + 10], [x + 8, y + 14.6]], "#7a320d", 1.6);
      curve([[x + 3, y + 1.2], [x + 8, y + 0.2], [x + 13.4, y + 0.1]], "#ffd36a", 2);
      for (let i = 0; i < 46; i++) {
        const a = x + 1.6 + hash(i, x) * 13.6, b = y + 1 + hash(x, i) * 13.4;
        dot(a, b, i % 4 === 0 ? "#ffd880" : i % 4 === 1 ? "#4c1a08" : "#c86a14", 0.28);
      }
    }, "#3d1608");
  }
  function sheen(x, y, sh) {
    for (let j = 0; j < 15; j += 0.42) {
      const i = sh - j * 0.5;
      if (i >= 1.5 && i <= 14.5) { rect(x + i, y + j + 0.4, 0.84, 0.42, "#fff4bc"); rect(x + i + 0.84, y + j + 0.4, 0.84, 0.42, "#ffd36a"); }
    }
  }
  function scene(f) {
    P("back", () => {
      poly([[11, 22.4], [57, 22.4], [62, 49], [6, 49]], LAC);
      path([[11.6, 23.2], [56.4, 23.2]], "#8c6a88", 1);
    });
    P("red", () => {
      poly([[13, 25], [55, 25], [59, 47], [9, 47]], RED);
      path([[13.6, 25.6], [54.4, 25.6]], "#ff8a68", 1);
      path([[13.2, 26], [9.8, 46.2]], "#ff8a68", 1);
    });
    P("rice", () => {
      poly([[15, 27], [53, 27], [56, 45], [12, 45]], RICE);
      for (let i = 0; i < 210; i++) {
        const v = hash(i, 3), y = 28 + v * 16, x = 14.6 - v * 2 + hash(7, i) * (38.6 + v * 4);
        ell(x, y, 0.95, 0.58, M(i % 3 ? ["#d8cdb8", "#f6f0e2", "#ffffff"] : ["#c9bda6", "#e8dfcc", "#fffaf0"]), hash(i, i) * 3.1);
      }
      for (let i = 0; i < 26; i++) dot(14 + hash(i, 11) * 39, 28.6 + hash(13, i) * 15, "#b8701c", 0.35);
    });
    const sh = (f % 24) * 2 - 8;
    fillet("eelA", 16, 29);
    sheen(16, 29, sh);
    fillet("eelB", 36, 28);
    sheen(36, 28, sh - 4);
    P("front", () => {
      poly([[6, 49], [62, 49], [60, 61], [8, 61]], LAC);
      rect(6.6, 49, 54.8, 0.5, "#9c7494");
      rect(7.6, 51, 53, 1.6, "#c0282c"); rect(7.6, 51, 53, 0.5, "#ff7a58");
      rect(8.6, 58, 51, 1, "#c0282c"); rect(8.6, 58, 51, 0.45, "#ef5a44");
      for (const x of [18, 34, 50]) {
        for (let k = 0; k < 6; k++) ell(x + Math.cos(k * 1.047) * 1.5, 55 + Math.sin(k * 1.047) * 1.05, 0.85, 0.7, GOLD);
        ell(x, 55, 1, 0.8, "#8a5a14"); dot(x - 0.3, 54.7, "#fff0a0", 0.4);
        seg(x - 5.4, 55, x - 2.8, 55, "#c8902c", 2); seg(x + 2.8, 55, x + 5.4, 55, "#c8902c", 2);
        dot(x - 5.6, 55, "#fff0a0", 0.45); dot(x + 5.6, 55, "#fff0a0", 0.45);
      }
      curve([[7.6, 50.6], [8.4, 55], [9.4, 59]], "#6b4a62", 2);
    });
    steam(19, 22, 14, f, 0);
    steam(33, 21, 17, f, 1);
    steam(47, 22, 14, f, 2);
    twinkle(f, 8, 22, 30);
    twinkle(f, 30, 49, 38);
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
return unaju_box_hi;
},
function(){
const tendon_bowl_hi = (() => {
  // 天丼　12fps・48コマ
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

  const IND = M(["#141c48", "#1f2e6e", "#2e469c", "#4668c4", "#7896e4"], TX.gloss, 1);
  const BAT = M(["#9a5410", "#c87a18", "#e9a62c", "#fbcc52", "#ffe892"], TX.crumb);
  const BAT2 = M(["#8a4a0c", "#b86c14", "#d8921f", "#f0b840"], TX.crumb);
  const TAIL = M(["#8a1418", "#c4261e", "#ee4a2c", "#ff8a54"], TX.soft, 1);
  function ebi(key, x0, y0, x1, y1, tx, ty) {
    P(key + "t", () => {
      poly([[x1 - 2, y1 + 1], [x1 + tx - 4, y1 + ty], [x1 + tx - 2.4, y1 + ty + 2.6], [x1 + tx - 1, y1 + ty + 3], [x1 + tx + 1, y1 + ty - 2], [x1 + 2, y1 + 3]], TAIL);
      poly([[x1, y1], [x1 + tx + 2, y1 + ty + 1], [x1 + tx + 5, y1 + ty + 5], [x1 + 3, y1 + 4]], TAIL);
      curve([[x1, y1 + 1], [x1 + tx - 3, y1 + ty + 0.8]], "#ffb080", 1.4);
      curve([[x1 + 1, y1 + 1.4], [x1 + tx + 0.6, y1 + ty + 1]], "#8a1418", 1);
      curve([[x1 + 2, y1 + 2], [x1 + tx + 3.6, y1 + ty + 4]], "#ffa070", 1.4);
    }, "#5c0c10");
    P(key, () => {
      cap(x0, y0, x1, y1, 6, 4.2, BAT);
      for (let k = 0; k <= 5; k++) {
        const t = k / 5.4, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 2, 2.4, 2.2, BAT);
        ell(x + 3, y + 2 + (k % 2), 2.2, 2, BAT2);
      }
      for (let i = 0; i < 34; i++) {
        const t = hash(i, x1), x = x0 + (x1 - x0) * t + (hash(i, 5) - 0.5) * 8, y = y0 + (y1 - y0) * t + (hash(9, i) - 0.5) * 4;
        ell(x, y, 0.8 + hash(i, i) * 0.6, 0.7, i % 3 ? BAT : BAT2, i);
        if (i % 4 === 0) dot(x - 0.3, y - 0.3, "#fff4bc", 0.35);
      }
    }, "#5a2a08");
  }
  function scene(f) {
    P("rim", () => { ell(34, 40, 27, 9, IND); ell(34, 40, 25.2, 7.6, "#e4ecff"); ell(34, 40.2, 24, 6.8, "#101638"); });
    P("rice", () => {
      ell(34, 41, 23, 6, ["#cfc6b4", "#efe8da", "#fffaf0"]);
      for (let i = 0; i < 150; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 150);
        ell(34 + Math.cos(a) * r * 22, 41 + Math.sin(a) * r * 5.4, 0.95, 0.56, ["#cfc6b4", "#f4eee0", "#ffffff"], hash(i, 2) * 3);
      }
    });
    P("pepper", () => {
      cap(12, 37, 17, 26, 3.2, 2.6, M(["#1f5a22", "#2f8a2c", "#58b83a", "#a0e060"], TX.soft, 1.4));
      curve([[17, 26], [18, 24], [19.4, 21.6]], "#3c7a24", 4);
      ell(17.2, 25.6, 2.2, 1.4, ["#245c18", "#3c7a24", "#6ca840"]);
      curve([[11.6, 37], [13, 31.6], [15.8, 27.4]], "#c4f27c", 2);
      curve([[13.4, 38], [15.4, 33], [17.6, 28.6]], "#2a7428", 1.4);
    }, "#0e3414");
    P("pumpkin", () => {
      poly([[45, 41], [46, 31], [48.6, 27.4], [52, 25], [59, 27], [58.6, 31], [58, 35], [53, 41]], M(["#a8400c", "#e06a10", "#ff9420", "#ffbc44"], TX.speck));
      for (let k = 0; k < 6; k++) curve([[47 + k * 1.6, 39.6 - k * 0.6], [49 + k * 1.5, 33 - k * 0.3], [52 + k * 1.2, 28 + k * 0.3]], k % 2 ? "#ffc85c" : "#e87c14", 1);
      curve([[47, 31], [52, 25.8], [58.4, 27], [57.4, 35], [53.6, 40]], "#246a2c", 4);
      curve([[46.4, 32], [50.4, 26.6], [57.6, 26.8]], "#68bc44", 1.4);
    }, "#4c2004");
    ebi("ebiA", 24, 40, 21, 19, -2, -10);
    ebi("ebiB", 34, 41, 45, 20, 6, -9);
    P("bowl", () => {
      area(6, 39, 62, 62, IND, (x, y) => {
        const u = (x - 34) / 27.5, v = (y - 40) / 21, lip = 40 + 8.5 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 27) ** 2));
        if (u * u + v * v > 1 || y < lip) return null;
        return 0.72 - u * 0.5 - v * 0.3 + (y - lip < 0.8 ? 0.3 : 0);
      });
      poly([[24, 58.4], [45, 58.4], [44, 62], [25, 62]], IND);
      rect(24, 58.4, 21, 0.5, "#7896e4");
      for (let x = 12; x <= 56; x += 7) {
        const y = 40 + 8.5 * Math.sqrt(1 - ((x - 34) / 27) ** 2) + 3.4;
        curve([[x - 3, y + 1.6], [x - 1.4, y - 0.4], [x, y - 1.2], [x + 1.4, y - 0.4], [x + 3, y + 1.6]], "#e8efff", 2);
        curve([[x - 1.6, y + 2], [x, y + 0.8], [x + 1.6, y + 2]], "#a8bcf0", 1.4);
        dot(x + 3.5, y - 0.8, "#c4d4ff", 0.45);
      }
      for (let x = 11; x <= 57; x += 1.8) {
        const s = Math.sqrt(Math.max(0, 1 - ((x - 34) / 27) ** 2));
        dot(x, 40 + 8.5 * s + 1.1, "#9cb4f0", 0.36);
      }
    });
    steam(29, 25, 17, f, 0);
    steam(58, 22, 11, f, 2);
    twinkle(f, 4, 22, 28);
    twinkle(f, 20, 40, 29);
    twinkle(f, 34, 52, 31);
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
return tendon_bowl_hi;
},
function(){
const chirashi_sushi_hi = (() => {
  // ちらし寿司　12fps・48コマ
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

  const SHU = M(["#6e0c18", "#9c1422", "#cc2628", "#ee4c38", "#ff8260"], TX.wood, 1.2);
  const INNER = M(["#2c0408", "#4a0810", "#7c1420"], TX.wood);
  const GOLD = M(["#8a5a10", "#c89022", "#f4c440", "#ffee9a"], TX.soft, 1.4);
  const PINK = M(["#e0604c", "#ff8c78", "#ffb4a4", "#ffe0d6"], TX.speck, 1);
  const PEA = M(["#1e6a2c", "#35983a", "#60c04c", "#a8e870"], TX.soft, 1);
  const LOTUS = M(["#d8c4a0", "#f0e2c4", "#fff8e6"], TX.speck);
  function shrimp(key, x, y, fl) {
    P(key, () => {
      for (let k = 0; k < 6; k++) {
        const a = 3.4 - k * 0.62, cx = x + Math.cos(a) * 4 * fl, cy = y - Math.sin(a) * 3;
        ell(cx, cy, 2.8 - k * 0.2, 2.6 - k * 0.2, PINK);
        const nx = Math.cos(a) * fl, ny = -Math.sin(a);
        curve([[cx + nx * 0.3, cy + ny * 0.3], [cx + nx * (2.3 - k * 0.2), cy + ny * (2.1 - k * 0.2)]], "#e8503c", 2);
        dot(cx - 0.7, cy - 0.9, "#fff4f0", 0.4);
      }
      const T = M(["#a41c18", "#d8301c", "#ff6a40"], TX.soft, 1);
      poly([[x + 3 * fl, y + 0.6], [x + 8.4 * fl, y - 0.2], [x + 6.6 * fl, y + 2.4]], T);
      poly([[x + 3 * fl, y + 1.4], [x + 8 * fl, y + 3.2], [x + 5 * fl, y + 5.2]], T);
    }, "#7a2420");
  }
  function pod(key, x, y, dx, dy) {
    P(key, () => {
      cap(x, y, x + dx, y + dy, 2.2, 1.2, PEA);
      curve([[x + 0.6, y - 0.4], [x + dx * 0.5, y + dy * 0.5 - 0.8], [x + dx - 0.6, y + dy - 0.2]], "#c8f48c", 1.4);
      for (const s of [0.25, 0.5, 0.74]) ell(x + dx * s, y + dy * s + 0.5, 1, 0.8, PEA);
    }, "#12421c");
  }
  function renkon(key, x, y) {
    P(key, () => {
      for (let k = 0; k < 6; k++) ell(x + Math.cos(k * Math.PI / 3) * 3.2, y + Math.sin(k * Math.PI / 3) * 2.4, 2.4, 2, LOTUS);
      ell(x, y, 3.4, 2.6, "#fff8e6");
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.3, cx = x + Math.cos(a) * 3, cy = y + Math.sin(a) * 2.1;
        ell(cx, cy, 0.95, 0.75, "#8a6a4c"); ell(cx + 0.2, cy + 0.25, 0.65, 0.45, "#c8a87c");
      }
      ell(x, y, 0.8, 0.65, "#8a6a4c");
    }, "#7a6248");
  }
  function scene(f) {
    P("tub", () => {
      area(5, 32, 63, 62, SHU, (x, y) => {
        const u = (x - 34) / 28;
        if (Math.abs(u) > 1) return null;
        const s = Math.sqrt(1 - u * u);
        if (y < 34 || y > 46 + 14 * s) return null;
        return 0.74 - u * 0.5 - (y > 45 + 14 * s ? 0.3 : 0) + (Math.abs(u + 0.55) < 0.05 ? 0.25 : 0);
      });
      for (const dy of [50, 57]) {
        for (let x = 6.4; x <= 61.6; x += 0.42) {
          const u = (x - 34) / 28, s = Math.sqrt(Math.max(0, 1 - u * u));
          const y = dy - 12 + 13 * s, t = 0.72 - u * 0.5;
          rect(x, y - 0.2, 0.45, 0.6, t > 0.8 ? "#ffee9a" : t > 0.5 ? "#f4c440" : "#c89022");
          rect(x, y + 0.4, 0.45, 0.9, t > 0.8 ? "#f4c440" : t > 0.5 ? "#c89022" : "#8a5a10");
          rect(x, y + 1.3, 0.45, 0.9, "#4a0810");
        }
        for (let x = 11; x <= 57; x += 9.2) {
          const s = Math.sqrt(1 - ((x - 34) / 28) ** 2);
          ell(x, dy - 11.4 + 13 * s, 0.85, 0.85, GOLD);
        }
      }
    });
    P("rim", () => {
      ell(34, 34, 28, 15, SHU); ell(34, 34, 26, 13.3, GOLD); ell(34, 34, 25, 12.5, INNER);
    });
    P("rice", () => {
      ell(34, 35, 24, 11.5, ["#cabfa8", "#e8e0cc", "#fbf6e8", "#fffdf6"]);
      for (let i = 0; i < 240; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 240);
        ell(34 + Math.cos(a) * r * 23, 35 + Math.sin(a) * r * 11, 0.95, 0.58, ["#cabfa8", "#f2ecdc", "#ffffff"], hash(i, 8) * 3);
      }
    });
    P("egg", () => {
      for (let i = 0; i < 120; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 120);
        const x = 34 + Math.cos(a) * r * 21, y = 34 + Math.sin(a) * r * 9.5;
        const d = [[3, 0.2], [2.6, 1.8], [2.8, -1.8], [0.9, 1.9], [2, -2]][i % 5];
        curve([[x - 1, y + 1], [x - 1 + d[0] * 0.5, y + 0.5 + d[1] * 0.5], [x - 1 + d[0], y + 1 + d[1]]], "#c8860c", 1.6);
        curve([[x - 1, y + 0.4], [x - 1 + d[0] * 0.5, y - 0.1 + d[1] * 0.5], [x - 1 + d[0], y + 0.4 + d[1]]], i % 3 ? "#ffd92e" : "#fff080", 1.4);
      }
    }, "");
    renkon("renkonA", 34, 26);
    shrimp("shrimpA", 21, 31, 1);
    shrimp("shrimpB", 47, 33, -1);
    renkon("renkonB", 34, 41);
    pod("podA", 16, 40, 9, -4);
    pod("podB", 41, 27, 10, 2);
    pod("podC", 42, 42, 9, -3);
    [[27, 33], [40, 36], [52, 39], [28, 44]].forEach(([x, y], i) => {
      P("ikura" + i, () => {
        ell(x, y, 1.6, 1.4, M(["#c8320c", "#ff6a1c", "#ffb04c"], TX.soft, 1.6));
        dot(x + 0.3, y + 0.3, "#c8320c", 0.45); dot(x - 0.55, y - 0.55, "#fff0d8", 0.4);
      }, "#7a2408");
    });
    [[21, 29], [34, 24], [49, 30], [47, 41], [34, 40], [19, 39]].forEach((p, i) => twinkle(f, i * 8, p[0], p[1]));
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
return chirashi_sushi_hi;
},
function(){
const hiyashi_chuka_hi = (() => {
  // 冷やし中華　12fps・48コマ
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

  const BLUE = M(["#123a84", "#1f5cc0", "#3a86e8", "#80bcff"], TX.gloss, 1.4);
  const PLATE = M(["#b8c4dc", "#dce4f4", "#f4f8ff", "#ffffff"]);
  const NOOD = M(["#b87c10", "#e0a820", "#ffd23c", "#ffe878", "#fff6b4"]);
  const CUKE = ["#1c6a24", "#3c9c30", "#7ccc48", "#d4f49c"];
  const EGG = ["#c87c08", "#f0ac10", "#ffd428", "#fff298"];
  const HAM = ["#c4485c", "#e8707c", "#ff9ea0", "#ffd4d0"];
  function strips(key, a, cols, dark, skin) {
    P(key, () => {
      for (let k = -2; k <= 2; k++) {
        const b = a + k * 0.14, r0 = 5.4 + hash(k + 5, key.length) * 1.6, r1 = 21.4 - Math.abs(k) * 0.9 - hash(k + 9, 3);
        const x0 = 34 + Math.cos(b) * r0, y0 = 36 + Math.sin(b) * r0 * 0.6, x1 = 34 + Math.cos(b) * r1, y1 = 36 + Math.sin(b) * r1 * 0.58;
        cap(x0, y0, x1, y1, 1, 1.25, M(cols, TX.speck));
        seg(x0, y0 - 0.3, x1 - (x1 - x0) * 0.1, y1 - (y1 - y0) * 0.1 - 0.4, cols[3], 1);
        seg(x0, y0 + 0.9, x1, y1 + 1.1, dark, 1);
        if (skin) { dot(x1, y1, "#c4ec8c", 0.85); seg(x0, y0 + 0.5, x1, y1 + 0.6, "#155a1c", 1.4); }
      }
    }, dark);
  }
  function scene(f) {
    P("plate", () => {
      ell(34, 43, 29, 17, BLUE); poly([[22, 57], [47, 57], [45, 61.4], [24, 61.4]], BLUE);
      ell(34, 42, 25.8, 14.6, "#e8f2ff");
    });
    P("inner", () => {
      ell(34, 42, 25, 14, PLATE);
      for (let i = 0; i < 28; i++) {
        const a = i * Math.PI / 14, x = 34 + Math.cos(a) * 27, y = 43 + Math.sin(a) * 15.4;
        dot(x, y, "#e4f0ff", 0.55);
        curve([[x - Math.sin(a) * 1.2, y + Math.cos(a) * 0.8], [x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9], [x + Math.sin(a) * 1.2, y - Math.cos(a) * 0.8]], "#9cccff", 1);
      }
    });
    P("noodle", () => {
      ell(34, 40, 22, 12.5, NOOD);
      for (let i = 0; i < 64; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 64);
        const x = 34 + Math.cos(a) * r * 18 - 4, y = 40 + Math.sin(a) * r * 10.4;
        const w = [[x, y], [x + 2.6, y - 1.1], [x + 5.4, y + 0.9], [x + 8.2, y - 0.2]];
        curve(w.map(q => [q[0], q[1] + 0.55]), "#b87c10", 1.4);
        curve(w, i % 3 ? "#fff3a0" : "#ffd23c", 1.4);
      }
    }, "#7a5008");
    strips("cukeL", -2.45, CUKE, "#0e3c14", true);
    strips("eggR", -0.7, EGG, "#8a5008");
    strips("hamR", 0.35, HAM, "#8a2c3c");
    strips("cukeF", 1.55, CUKE, "#0e3c14", true);
    strips("eggL", 2.75, EGG, "#8a5008");
    strips("hamB", -1.55, HAM, "#8a2c3c");
    P("tomato", () => {
      ell(34, 29, 8, 7.5, M(["#8a0c14", "#c41c1c", "#ea3424", "#ff6844", "#ff9c74"], TX.speck, 2));
      for (const s of [-1, 1]) curve([[34 + s * 1, 23], [34 + s * 5.4, 26], [34 + s * 6, 32]], "#c41c1c", 1);
      ell(31.2, 26, 1.9, 1.3, "#ffd8c8", -0.6); dot(30.4, 28.6, "#ffd8c8", 0.55); dot(30.6, 25.6, "#ffffff", 0.55);
    }, "#4c060c");
    P("calyx", () => {
      poly([[34, 23.4], [30.6, 22.6], [28.4, 19], [33, 21], [34, 17.4], [35.6, 21], [40.6, 19.6], [37.4, 22.6]], M(["#1c5c18", "#2c7a24", "#54ac34", "#8cd45c"]));
      curve([[34, 22], [34.2, 19.6], [35.4, 17.8]], "#8cd45c", 2);
    }, "#0e3c14");
    const slide = (x, y, at, len) => {
      const t = (f - at + 48) % 48;
      if (t >= 20) return;
      const d = t * len / 20;
      glint(x, y + d, "#ffffff", true); glint(x, y + d + 0.85, "#bfe6ff", true); glint(x - 0.45, y + d + 1.5, "#7cc4f4"); glint(x, y + d - 1.2, "#e8faff");
    };
    slide(39, 26, 0, 8);
    slide(20, 30, 16, 7);
    slide(49, 33, 30, 8);
    twinkle(f, 8, 31, 26);
    twinkle(f, 34, 54, 44, "#aee0ff");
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
return hiyashi_chuka_hi;
},
function(){
const tantanmen_bowl_hi = (() => {
  // 担々麺　12fps・48コマ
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

  const BK = M(["#120a14", "#241826", "#3c2c40", "#64506a"], TX.gloss, 1.6);
  const SOUP = M(["#8c1c08", "#b83008", "#da4a0c", "#f06c14", "#ff9428"], (x, y) => (noise(x * 0.35, y * 0.6) - 0.5) * 0.36, 0.4);
  const MEAT = M(["#4a1e0c", "#6e3012", "#96481c", "#bc6a28", "#e09448"], TX.crumb);
  const STEM = M(["#8cc478", "#c8ecb0", "#f0ffe4"], TX.soft, 1);
  const LEAF = M(["#0f5424", "#1c7c30", "#34a83c", "#64cc4c", "#a4ec6c"], TX.speck, 0.6);
  function choy(key, x, y, a) {
    P(key, () => {
      const ex = x + Math.cos(a) * 11, ey = y + Math.sin(a) * 11;
      cap(x, y, (x + ex) / 2, (y + ey) / 2, 2.6, 2.2, STEM);
      seg(x + 0.6, y, (x + ex) / 2 + 0.6, (y + ey) / 2, "#8cc478", 1);
      ell(ex, ey, 7, 4.8, LEAF, a);
      const mx = (x + ex) / 2, my = (y + ey) / 2, tx = ex + Math.cos(a) * 4.6, ty = ey + Math.sin(a) * 4.6;
      seg(mx, my, tx, ty, "#c4f29c", 2);
      for (const s of [0.34, 0.54, 0.74]) {
        const bx = mx + (tx - mx) * s, by = my + (ty - my) * s;
        for (const d of [-0.9, 0.9]) curve([[bx, by], [bx + Math.cos(a + d * 0.7) * 2, by + Math.sin(a + d * 0.7) * 2], [bx + Math.cos(a + d) * 3.6, by + Math.sin(a + d) * 3.6]], "#94e06c", 1);
      }
    }, "#0a3416");
  }
  function scene(f) {
    P("bowl", () => {
      area(5, 33, 63, 62, BK, (x, y) => {
        const u = (x - 34) / 28.5, v = (y - 33) / 25;
        if (y < 33 || u * u + v * v > 1) return null;
        return 0.6 - u * 0.55 - v * 0.2 + (Math.abs(u * u + v * v - 0.82) < 0.04 && u < -0.3 ? 0.35 : 0);
      });
      poly([[23, 56], [46, 56], [44.6, 62], [24.4, 62]], BK);
      rect(23.4, 57.4, 22, 0.5, "#8c7498");
      for (let x = 8.4; x <= 59.6; x += 0.42) {
        const s = Math.sqrt(Math.max(0, 1 - ((x - 34) / 28) ** 2)), y = 33 + 18 * s;
        rect(x, y - 0.3, 0.45, 0.8, "#e4483c");
        rect(x, y + 3.6 * (0.6 + s * 0.4), 0.45, 0.6, "#c42c24");
        const k = Math.floor((x + 1) % 6);
        if (k < 3) rect(x, y + 0.5, 0.45, 0.9, "#c42c24");
        if (k === 1) rect(x, y + 1.4, 0.45, 1, "#8c1814");
      }
      curve([[11.6, 46], [14, 50.4], [17.4, 53.4]], "#8c7498", 2);
      dot(19, 54.4, "#c4b0d0", 0.55);
    });
    P("rim", () => { ell(34, 33, 28.5, 13, BK); ell(34, 33, 26.6, 11.4, "#e8b84a"); ell(34, 33, 26, 10.8, M(["#6e0c14", "#a41c20", "#d03428"])); });
    P("soup", () => {
      ell(34, 34, 23.5, 9, SOUP);
      for (let i = 0; i < 70; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 70) * 0.94, x = 34 + Math.cos(a) * r * 23, y = 34 + Math.sin(a) * r * 8.6;
        dot(x, y, i % 5 === 0 ? "#ffc040" : i % 2 ? "#ffa028" : "#c83808", 0.3 + hash(i, 4) * 0.45);
      }
    }, "#5c0c08");
    P("noodle", () => {
      for (let i = 0; i < 4; i++) {
        const l = [[13 + i, 34 + i * 2], [18 + i * 2, 36 + i * 2], [23 + i * 2, 35 + i * 2], [28 + i * 3, 38 + i]];
        const r = [[40 + i, 40 - i], [46 + i, 39 - i], [51 + i, 36 - i]];
        for (const p of [l, r]) {
          curve(p.map(q => [q[0], q[1] + 0.6]), "#c87c10", 2);
          curve(p, i % 2 ? "#ffcc38" : "#ffe678", 2);
          curve(p.map(q => [q[0], q[1] - 0.3]), "#fff6b4", 0.8);
        }
      }
    }, "");
    choy("choyA", 22, 32, -2.55);
    choy("choyB", 25, 31, -1.9);
    P("meat", () => {
      ell(37, 33, 10, 6, MEAT);
      for (let i = 0; i < 16; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 16);
        ell(37 + Math.cos(a) * r * 10, 32 + Math.sin(a) * r * 5, 2.2, 1.9, MEAT);
      }
      for (let i = 0; i < 44; i++) {
        const a = i * 2.4 + 1, r = Math.sqrt((i + 0.5) / 44);
        const x = 37 + Math.cos(a) * r * 9.6, y = 31.6 + Math.sin(a) * r * 4.6;
        ell(x, y, 1, 0.85, MEAT, i);
        if (i % 5 === 0) dot(x - 0.3, y - 0.3, "#f8b868", 0.35);
      }
    }, "#32120a");
    P("negi", () => {
      for (const [x, y] of [[35, 28], [41, 31], [33, 34], [44, 34], [38, 35]]) {
        ell(x + 0.6, y + 0.2, 1.3, 0.9, M(["#2c8424", "#58b83c", "#b4ec7c"])); ell(x + 0.6, y + 0.2, 0.55, 0.35, "#e4fcc4");
      }
    }, "#14501c");
    [[18, 36], [27, 40], [47, 39], [53, 32], [39, 41], [50, 27]].forEach((p, i) => {
      const on = (f + i * 8) % 24;
      ell(p[0], p[1], 1.4, 1.2, "#e83808"); ell(p[0], p[1], 1, 0.85, "#ff5c10"); dot(p[0] - 0.4, p[1] - 0.35, "#ffe060", 0.45);
      if (on < 6) star(p[0], p[1] - 1, on < 2 || on > 3 ? 0 : 1);
    });
    steam(18, 24, 14, f, 0);
    steam(37, 24, 19, f, 1);
    steam(51, 25, 15, f, 3);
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
return tantanmen_bowl_hi;
},
function(){
const ebi_fry_plate_hi = (() => {
  // エビフライ定食皿　12fps・48コマ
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

  const FRY = M(["#8c4a0c", "#bc7012", "#e49a1e", "#fcc23c", "#ffe47c"], TX.crumb);
  const FRYD = M(["#7c3c08", "#a85c10", "#cc821a", "#eca830"], TX.crumb);
  const TAIL = M(["#981818", "#d42c1c", "#ff5c34"], TX.soft, 1.4);
  const PL = M(["#8c98b8", "#b4c0dc", "#dce6f8", "#f8fbff"], TX.gloss, 1.4);
  const PL2 = M(["#c4d0e8", "#e4ecfa", "#f6f9ff", "#ffffff"]);
  const TAR = M(["#c8b880", "#ecdcaa", "#fff6d8", "#fffff4"], TX.speck, 1);
  function fry(key, x0, y0, x1, y1) {
    P(key + "t", () => {
      poly([[x1, y1 + 2], [x1 - 2, y1 - 10], [x1 + 0.2, y1 - 7.4], [x1 + 2, y1 - 6], [x1 + 3, y1 - 2]], TAIL);
      poly([[x1 + 1, y1 + 2], [x1 + 9, y1 - 7], [x1 + 8.4, y1 - 3.6], [x1 + 8, y1 - 1], [x1 + 4, y1 + 3]], TAIL);
      curve([[x1 - 1, y1 - 7], [x1 + 0.4, y1 - 4], [x1 + 1.4, y1 - 1]], "#ffa074", 1.6);
      curve([[x1 + 7.4, y1 - 5], [x1 + 5.6, y1 - 2.2], [x1 + 3.6, y1 + 0.4]], "#ffa074", 1.6);
      curve([[x1 + 0.6, y1 - 5], [x1 + 2, y1 - 2]], "#981818", 1);
    }, "#5c0c0c");
    P(key, () => {
      cap(x0, y0, x1, y1, 6.2, 4.4, FRY);
      for (let k = 0; k <= 7; k++) {
        const t = k / 7.5, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
        ell(x - 3 + (k % 2), y - 3, 1.8, 1.6, FRY);
        ell(x + 3 - (k % 2), y + 3, 1.9, 1.7, FRYD);
      }
      for (let i = 0; i < 56; i++) {
        const t = hash(i, x1), s = hash(i, y1) - 0.5;
        const x = x0 + (x1 - x0) * t + s * 6.4, y = y0 + (y1 - y0) * t + s * 6.8;
        ell(x, y, 0.95, 0.6, s > 0.2 ? FRYD : FRY, i * 1.7);
        if (i % 5 === 0 && s < 0.1) dot(x - 0.3, y - 0.3, "#fff0a8", 0.36);
      }
    }, "#5c2a06");
  }
  function scene(f) {
    P("plate", () => {
      ell(34, 46, 29.5, 16, PL);
      for (let a = 0; a < 6.28; a += 0.21) dot(34 + Math.cos(a) * 27.4, 46 + Math.sin(a) * 14.4, "#7c8cc0", 0.3);
    });
    P("well", () => ell(34, 45, 25, 12.5, PL2), "#a0acc8");
    P("cabbage", () => {
      ell(20, 36, 12, 9, M(["#5c9c34", "#88c44c", "#b8e470", "#e4fcac"]));
      for (let i = 0; i < 110; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 110), x = 20 + Math.cos(a) * r * 11.4 - 1.5, y = 36 + Math.sin(a) * r * 8.6;
        const p = [[x, y + 1.6], [x + 1 + hash(i, 1), y - 0.2], [x + 3.4, y - 0.8 + hash(1, i) * 1.4]];
        curve(p.map(q => [q[0], q[1] + 0.5]), "#4c8c2c", 1);
        curve(p, ["#f4ffd0", "#c8ec84", "#a4d864"][i % 3], 1.3);
      }
    }, "#2c5c1c");
    fry("fryA", 20, 49, 40, 30);
    fry("fryB", 32, 55, 52, 37);
    P("tartar", () => {
      ell(17, 50, 8, 5, TAR);
      ell(18, 46, 5, 3.6, TAR);
      ell(19, 43.6, 2.4, 2, TAR);
      curve([[12.6, 49], [16, 47.4], [21.6, 48.6]], "#ecdcaa", 1.4);
      curve([[15, 45.4], [18, 44.2], [21.4, 45.6]], "#ecdcaa", 1.4);
      for (const [x, y] of [[14, 49], [19, 47], [21, 51], [16, 53], [18, 44], [12.6, 52], [23, 48.6]]) { ell(x, y, 0.75, 0.55, "#5ca434", x); dot(x - 0.2, y - 0.2, "#a4d864", 0.3); }
      for (const [x, y] of [[13, 51], [22, 49], [18, 51.6]]) { ell(x, y, 0.8, 0.7, "#e8a828"); dot(x - 0.25, y - 0.25, "#ffe47c", 0.3); }
    }, "#8c6c34");
    const t = (f % 24) / 24;
    if (t < 0.75) {
      const u = t / 0.75;
      star(19 + u * 21, 46 - u * 19, u > 0.15 && u < 0.85 ? 2 : 1);
      star(31 + u * 21, 52 - u * 18, u > 0.3 && u < 0.7 ? 1 : 0);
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
return ebi_fry_plate_hi;
},
function(){
const roll_cabbage_hi = (() => {
  // ロールキャベツ　12fps・48コマ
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

  const PLATE = M(["#9ca4c4", "#c4cce4", "#e8eefc", "#ffffff"], TX.gloss, 1.4);
  const TOM = M(["#780c10", "#a81814", "#d02c1c", "#ec4c28", "#ff7844"], (x, y) => (noise(x * 0.3, y * 0.6) - 0.5) * 0.24, 0.5);
  const CAB = M(["#4c7c2c", "#70a43c", "#9cca58", "#c8e880", "#ecfcb4"], TX.speck, 0.8);
  const PICK = M(["#a87838", "#e8c078", "#fff0b4"], TX.wood);
  function roll(key, x, y, a) {
    const dx = Math.cos(a) * 6, dy = Math.sin(a) * 6;
    P(key, () => {
      cap(x - dx, y - dy, x + dx, y + dy, 7.4, 7.4, CAB);
      const vein = (p, c, w) => { curve(p.map(q => [q[0] + 0.35, q[1] + 0.45]), "#5c8c30", w); curve(p, c, w); };
      vein([[x - dx - 4.4, y - dy], [x - 3, y - 2], [x + 2, y - 3], [x + dx + 3.6, y + dy - 2]], "#e8fcb0", 2.6);
      vein([[x - 3, y - 2], [x - 2.4, y - 4.4], [x - 0.6, y - 6.4]], "#e8fcb0", 1.6);
      vein([[x + 2, y - 3], [x + 4.6, y - 0.4], [x + 5.2, y + 2], [x + 4.6, y + 4.6]], "#e8fcb0", 1.6);
      vein([[x - 3, y - 2], [x - 4.4, y + 0.4], [x - 5, y + 3.4]], "#c8e880", 1.4);
      vein([[x - 6, y - 2.6], [x - 7.4, y - 5]], "#c8e880", 1);
      vein([[x + 6, y - 3], [x + 7, y - 5.6]], "#c8e880", 1);
      curve([[x - dx - 2.4, y - dy + 5], [x - 1, y + 3], [x + 2, y + 7]], "#3c6c20", 2);
      curve([[x - dx - 2, y - dy + 4], [x - 0.6, y + 2.2], [x + 2.8, y + 6.4]], "#d4f090", 1.4);
    }, "#24421a");
    P(key + "p", () => {
      cap(x, y - 5, x + 3, y - 15, 0.8, 0.8, PICK);
      ell(x + 3, y - 15, 1.5, 1.5, M(["#c89c50", "#fff0b4", "#fffbe0"], TX.soft, 1));
      ell(x + 0.1, y - 5, 1.6, 0.8, "#5c8c30");
    }, "#6c4418");
  }
  function scene(f) {
    P("base", () => {
      area(5, 36, 63, 61, PLATE, (x, y) => {
        const u = (x - 34) / 29, v = (y - 37) / 23;
        if (y < 37 || u * u + v * v > 1) return null;
        return 0.78 - u * 0.45 - v * 0.3;
      });
      poly([[22, 58], [47, 58], [45.6, 62], [23.4, 62]], PLATE);
      for (let x = 9.6; x <= 58.4; x += 0.42) {
        const s = Math.sqrt(Math.max(0, 1 - ((x - 34) / 28) ** 2));
        rect(x, 37 + 17.2 * s, 0.45, 1, "#3c68c4");
        rect(x, 37 + 19.4 * s, 0.45, 0.45, "#6c94e0");
      }
      for (let x = 14; x <= 54; x += 5) {
        const s = Math.sqrt(1 - ((x - 34) / 28) ** 2);
        dot(x, 37 + 18.6 * s, "#3c68c4", 0.45);
      }
    });
    P("rim", () => { ell(34, 37, 29, 14, PLATE); ell(34, 37.4, 26, 11.8, "#c4cce4"); });
    P("soup", () => {
      ell(34, 38, 24.5, 10.5, TOM);
      for (let i = 0; i < 46; i++) {
        const a = i * 2.4, r = Math.sqrt((i + 0.5) / 46) * 0.93, x = 34 + Math.cos(a) * r * 23, y = 38 + Math.sin(a) * r * 9.8;
        ell(x, y, 0.5 + hash(i, 6) * 0.7, 0.5, i % 4 ? "#ec4c28" : "#ff9c6c", i);
      }
    }, "#5c0808");
    const bob = Math.sin(f * Math.PI / 12) * 0.7;
    off(0, bob, () => roll("rollA", 24, 34, -0.3));
    off(0, -bob, () => roll("rollB", 43, 36, 0.28));
    const wave = x => 42.2 + Math.sin(x * 0.45 + f * Math.PI / 12);
    area(9, 41, 59, 49, TOM, (x, y) => {
      const u = (x - 34) / 24.5, v = (y - 38) / 10.5;
      if (u * u + v * v > 1 || y < wave(x)) return null;
      return y < wave(x) + 1.6 ? 0.72 : 0.5;
    });
    for (let x = 11.6; x < 56; x += 0.42) {
      const u = (x - 34) / 24.5, y = wave(x);
      if (u * u + ((y - 38) / 10.5) ** 2 < 0.97) rect(x, y - 0.2, 0.45, 0.45, "#ff9c6c");
    }
    [[13, 39, 0], [34, 44, 7], [55, 38, 13], [22, 45, 18], [47, 45, 3], [33, 30, 10]].forEach(([x, y, p]) => {
      const t = (f + p) % 24;
      if (t < 6) { ell(x, y, 1.1 + t * 0.12, 0.9 + t * 0.1, "#ff8450"); dot(x - 0.6, y - 0.5, "#ffd0a8", 0.45); }
      else if (t < 10) { ell(x, y - 0.8, 2.4, 2.1, "#ff8450"); ell(x, y - 0.8, 1.7, 1.45, "#e43c20"); dot(x - 0.9, y - 1.6, "#ffe8cc", 0.55); }
      else if (t < 12) { glint(x - 2.8, y - 2, "#ff9c6c", true); glint(x + 2.8, y - 2, "#ff9c6c", true); glint(x, y - 3.6, "#ff9c6c", true); }
    });
    for (const [x, y] of [[15, 42], [50, 43], [33, 40], [53, 34]]) {
      ell(x + 0.4, y, 1.2, 0.65, "#2c7420", 0.3); ell(x + 1.2, y - 0.3, 0.8, 0.55, "#5cac40", -0.5); dot(x, y - 0.3, "#94d868", 0.3);
    }
    steam(15, 26, 13, f, 0);
    steam(35, 22, 16, f, 2);
    steam(55, 27, 13, f, 1);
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
return roll_cabbage_hi;
},
function(){
const zunda_mochi_hi = (() => {
  // ずんだ餅　12fps・48コマ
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

  const DISH = M(["#140c18", "#281c2c", "#44324a", "#6c5474"], TX.stone, 1.4);
  const WELL = M(["#1a101e", "#281c2c", "#3a2a40"], TX.stone);
  const ZUN = M(["#4c8c14", "#74b01c", "#9cd028", "#c4ea44", "#e8fc7c"], TX.speck, 0.9);
  const MOCHI = M(["#c4bcd0", "#e4deea", "#f8f4fa", "#ffffff"], TX.skin, 0.8);
  function mochi(key, x, y, f, at) {
    const t = (f - at + 48) % 48;
    const sq = t < 12 ? [2, 3, 0, -4, -6, -6, -4, 0, 2, 1, -1, 0][t] : 0;
    const w = 11 + (sq > 0 ? sq : sq < -3 ? -1 : 0), h = 10 - Math.max(0, sq) + (sq < 0 ? 1 : 0);
    const lift = sq < 0 ? -sq : 0, cy = y - h + 1 - lift;
    P(key + "b" + sq, () => {
      ell(x, cy, w, h, MOCHI);
      curve([[x - w * 0.8, cy + h * 0.45], [x, cy + h * 0.8], [x + w * 0.75, cy + h * 0.5]], "#d8d0e4", 1.4);
    }, "#6c5c80");
    P(key + "z" + sq, () => {
      const drip = i => cy - 2 + Math.sin((i - x) * 0.75) * 2.2 + 3 * Math.exp(-((i - x - 4) ** 2) / 2.4) + 2 * Math.exp(-((i - x + 6) ** 2) / 1.6);
      area(x - w - 1, cy - h - 2, x + w + 1, cy + 7, ZUN, (i, j) => {
        const u = (i - x) / (w + 0.5), v = (j - cy + 1) / (h + 0.5);
        if (u * u + v * v > 1 || j > drip(i)) return null;
        return 0.62 - u * 0.3 - v * 0.34 + (j > drip(i) - 1.1 ? 0.2 : 0) - (u * u + v * v > 0.86 && u > 0 ? 0.16 : 0);
      });
      for (let k = 0; k < 24; k++) {
        const a = k * 2.4, r = Math.sqrt((k + 0.5) / 24) * 0.78;
        const bx = x + Math.cos(a) * r * w, by = cy - h * 0.4 + Math.sin(a) * r * h * 0.55;
        ell(bx, by + 0.35, 1.15, 0.85, "#5c981c", a);
        ell(bx, by, 1.05, 0.75, M(["#74b01c", "#a8d830", "#e0f870"], TX.soft, 1.2), a);
        if (k % 4 === 0) dot(bx - 0.35, by - 0.3, "#f8ffc4", 0.35);
      }
    }, "#2c5408");
    if (t >= 12 && t < 20) star(x - 4, cy - 6, [0, 1, 2, 2, 2, 1, 1, 0][t - 12]);
  }
  function scene(f) {
    P("dish", () => ell(34, 48, 29.5, 13.5, DISH));
    P("well", () => {
      ell(34, 47, 25, 10, WELL);
      for (let k = 0; k < 40; k++) dot(34 + (hash(k, 2) - 0.5) * 44, 47 + (hash(2, k) - 0.5) * 15, "#4c3854", 0.3);
    }, "#7c6484");
    P("hl", () => { curve([[9.6, 47], [11.4, 43.4], [16, 40.8]], "#b49cbc", 2); dot(18.4, 39.8, "#b49cbc", 0.55); }, "");
    mochi("m1", 34, 41, f, 8);
    mochi("m2", 20, 53, f, 0);
    mochi("m3", 47, 53, f, 16);
    P("crumbs", () => {
      for (const [x, y] of [[34, 52], [32, 55], [12, 50], [57, 47]]) {
        ell(x + 0.6, y, 1.4, 0.8, ZUN, 0.3); dot(x + 0.1, y - 0.4, "#e8fc7c", 0.4);
      }
    }, "#2c5408");
    twinkle(f, 26, 36, 25);
    twinkle(f, 38, 24, 36);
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
return zunda_mochi_hi;
},
function(){
const ningyoyaki_hi = (() => {
  // 人形焼き　12fps・48コマ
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

  const BAKE = M(["#6c300c", "#9c4c10", "#c87018", "#e89828", "#fcc050"], (x, y, X, Y) => (noise(x * 0.3, y * 0.3) - 0.5) * 0.22 + (noise(x * 1.3, y * 1.3) - 0.5) * 0.1, 0.5);
  const WOOD = M(["#8c5c30", "#b88448", "#d8a864"], TX.wood);
  const WOODD = M(["#5c3418", "#7c4c28", "#9c6838"], TX.wood);
  const LINE = "#5c2808", HI = "#ffdc80";
  const groove = (p, w) => { curve(p.map(q => [q[0] + 0.4, q[1] + 0.45]), HI, w || 1.4); curve(p, LINE, w || 1.4); };
  function scene(f) {
    P("board", () => {
      poly([[10, 49], [58, 49], [62, 58], [6, 58]], WOOD);
      poly([[6, 58], [62, 58], [62, 62], [6, 62]], WOODD);
      curve([[11, 51.6], [26, 52.6], [42, 51.4], [57, 52.2]], "#a87438", 1.4);
      curve([[9, 55.8], [24, 55], [40, 56.6], [59, 55.6]], "#a87438", 1.4);
      for (const [x, y] of [[20, 57], [45, 50.6]]) { ell(x, y, 1.8, 0.7, "#a87438"); ell(x, y, 0.8, 0.35, "#7c4c28"); }
      rect(6.4, 58, 55.4, 0.5, "#e8c080");
    });
    const hop = at => { const t = (f - at + 48) % 48; return t < 10 ? [1, -2, -5, -7, -7, -6, -4, -1, 1, 0][t] : 0; };
    for (const [x, w, at] of [[15, 9, 0], [34, 8, 8], [53, 9, 16]]) {
      const s = w * (1 + hop(at) * 0.04);
      ell(x, 53, s, 1.6, "#94642e"); ell(x, 53, s * 0.65, 1, "#7c5024");
    }
    off(0, hop(0), () => {
      P("bird", () => {
        poly([[7, 40], [12, 43], [11.4, 50], [8, 46]], BAKE);
        ell(15, 45, 9, 7.5, BAKE);
        ell(19, 36, 5.5, 5.5, BAKE);
        poly([[23, 34], [27.4, 37], [23, 39]], M(["#a85410", "#d87c1c", "#f4ac38"]));
        groove([[9, 43], [12, 47], [17, 49], [21, 46], [18, 42], [12, 42], [9, 43]], 2);
        groove([[11, 44.6], [15, 46.4], [19, 44]]);
        groove([[11.6, 43.6], [15, 44.2], [18, 43]], 1);
        for (const d of [0, 1.8, 3.6]) groove([[7.6 + d * 0.3, 41 + d], [10.4 + d * 0.2, 43.4 + d]], 1);
        ell(19.8, 35, 1.2, 1.2, "#4c1c04"); dot(19.4, 34.5, HI, 0.45);
        curve([[15, 36.4], [16.6, 32.6], [20, 30.8]], HI, 2);
        groove([[14, 40.6], [16.4, 41], [18.6, 40]]);
        curve([[23.4, 36.8], [25.6, 36.8]], LINE, 1);
      }, LINE);
    });
    off(0, hop(8), () => {
      P("lantern", () => {
        ell(34, 41, 8.5, 10, BAKE);
        for (const y of [34, 38, 42, 46]) {
          const w = 8 * Math.sqrt(1 - ((y - 41) / 10.5) ** 2);
          groove([[34 - w, y - 0.5], [34 - w * 0.5, y + 0.3], [34, y + 0.55], [34 + w * 0.5, y + 0.3], [34 + w, y - 0.5]], 2);
          curve([[34 - w * 0.8, y + 1.3], [34 - w * 0.4, y + 1.9], [32, y + 2]], HI, 1.4);
        }
        for (const [y, h, c] of [[27, 4, BAKE], [50, 3, BAKE]]) {
          poly([[29, y], [40, y], [39.4, y + h], [29.6, y + h]], c);
          rect(29.2, y, 10.6, 0.5, HI); rect(29.4, y + h - 0.7, 10.2, 0.7, "#7c380c");
          for (const x of [31.4, 34.4, 37.4]) seg(x, y + 1, x, y + h - 1, "#8c400c", 1);
        }
        curve([[32, 26.6], [32.6, 23.6], [34, 22.6], [35.6, 23.6], [36.4, 26.6]], "#c87018", 3);
      }, LINE);
    });
    off(0, hop(16), () => {
      P("pagoda", () => {
        poly([[46, 45], [61, 45], [61, 53], [46, 53]], BAKE);
        rect(46, 45, 15, 0.8, "#7c380c");
        for (let k = 0; k < 4; k++) {
          const y = 42 - k * 5, w = 9 - k;
          poly([[53 - w + 4, y], [53 + w - 3, y], [53 + w - 3, y + 5.4], [53 - w + 4, y + 5.4]], BAKE);
          rect(53 - w + 4.4, y + 3.6, (w - 4) * 2 + 0.2, 0.8, "#7c380c");
          poly([[52.4 - w, y + 3.6], [53 - w + 3, y], [53 + w - 3, y], [54 + w + 0.4, y + 3.6]], M(["#9c4c10", "#c87018", "#e89828", "#fcc050"], TX.speck));
          for (let x = 53 - w + 2; x < 53 + w - 1; x += 2) seg(x, y + 0.8, x + (x - 53.5) * 0.14, y + 2.8, "#a45810", 1);
          seg(52.6 - w, y + 3.7, 53.8 + w, y + 3.7, "#7c380c", 2);
          seg(53 - w + 3, y, 53 + w - 3, y, "#ffd468", 1);
        }
        poly([[52, 21], [55, 21], [55, 27.4], [52, 27.4]], BAKE);
        for (const y of [22.6, 24.6]) ell(53.5, y, 2.8, 0.75, M(["#9c4c10", "#e89828", "#fcc050"]));
        ell(53.5, 20.8, 1.1, 1.1, M(["#9c4c10", "#fcc050", "#ffe47c"]));
        ell(53, 49.4, 2, 2.2, LINE); rect(51, 49.4, 4, 3.6, LINE);
        for (const x of [46.8, 57.8]) { rect(x, 47, 2.2, 3, "#8c400c"); seg(x + 0.6, 47, x + 0.6, 49.6, LINE, 1); rect(x, 50, 2.2, 0.5, HI); }
      }, LINE);
    });
    steam(17, 26, 14, f, 0);
    steam(34, 18, 12, f, 1);
    steam(60, 24, 12, f, 2);
    steam(43, 27, 12, f, 3);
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
return ningyoyaki_hi;
},
function(){
const kohakuto_candy_hi = (() => {
  // 琥珀糖　12fps・48コマ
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

  const GEMS = {
    b: ["#1c4ca8", "#3c84e0", "#70bcfc", "#b8e8ff", "#eafaff"],
    v: ["#4c2490", "#7c48c8", "#ac7cec", "#d8b8ff", "#f4e8ff"],
    p: ["#b4386c", "#e86c98", "#ff9cbc", "#ffd0e0", "#fff0f6"],
    m: ["#14848c", "#30b4b0", "#6cdccc", "#b4f8e4", "#e8fff8"]
  };
  // 砂糖の結晶のざらつき
  const SUGAR = (x, y, X, Y) => (noise(x * 0.75, y * 0.75) - 0.5) * 0.22 + (hash(X, Y) > 0.955 ? 0.4 : 0);
  function gem(key, x, y, w, h, r, skew) {
    const A = [x - w * 0.45 + skew, y - h], B = [x + w * 0.5 + skew, y - h * 0.85], C = [x + w, y - h * 0.15];
    const D = [x + w * 0.55, y + h * 0.75], E = [x - w * 0.6, y + h * 0.7], F = [x - w, y - h * 0.2];
    const a = [x - w * 0.35, y - h * 0.45], b = [x + w * 0.35, y - h * 0.4], c = [x + w * 0.3, y + h * 0.2], d = [x - w * 0.4, y + h * 0.2];
    const face = (p, lv) => {
      let x0 = 99, y0 = 99, x1 = -99, y1 = -99;
      for (const q of p) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }
      area(x0, y0, x1, y1, M(r, SUGAR), (i, j) => inside(p, i, j) ? lv - ((i - x0) / (x1 - x0 + 0.1) - 0.5) * 0.16 - ((j - y0) / (y1 - y0 + 0.1) - 0.5) * 0.2 : null);
    };
    P(key, () => {
      face([A, B, C, D, E, F], 0.52);
      face([A, B, b, a], 0.76);
      face([F, A, a, d], 0.68);
      face([B, C, c, b], 0.32);
      face([C, D, c], 0.24);
      face([E, d, c, D], 0.08);
      face([F, d, E], 0.3);
      face([a, b, c, d], 0.56);
      for (const [p, q] of [[a, A], [b, B], [c, D], [d, E], [b, C], [d, F]]) seg(p[0], p[1], q[0], q[1], r[3], 1);
      seg(a[0], a[1], b[0], b[1], r[4], 1.6); seg(a[0], a[1], d[0], d[1], r[4], 1.6);
      seg(b[0], b[1], c[0], c[1], r[1], 1); seg(d[0], d[1], c[0], c[1], r[1], 1);
      poly([[a[0] + 0.8, a[1] + 0.8], [a[0] + w * 0.34, a[1] + 0.8], [a[0] + 0.8, a[1] + h * 0.36]], r[4]);
      dot(x + w * 0.12, y + h * 0.04, r[3], 0.5); dot(x - w * 0.02, y + h * 0.42, r[2], 0.55);
    }, r[0]);
  }
  function scene(f) {
    P("dish", () => ell(34, 49, 29.5, 12, M(["#7c6890", "#a890b4", "#d4c4dc", "#f4ecf8"], TX.gloss, 1.5)));
    P("well", () => {
      ell(34, 48, 25, 9, M(["#c4b0d0", "#dcd0e4", "#ece4f2", "#fcf8ff"]));
      for (let k = 0; k < 50; k++) dot(34 + (hash(k, 9) - 0.5) * 44, 49 + (hash(9, k) - 0.5) * 13, k % 2 ? "#ffffff" : "#b8a0c8", 0.3);
    }, "#9c84ac");
    gem("g1", 21, 37, 10, 9, GEMS.v, 1);
    gem("g2", 46, 36, 10, 10, GEMS.m, -1);
    gem("g3", 34, 24, 9, 10, GEMS.b, 1);
    gem("g4", 15, 49, 8, 7, GEMS.p, 0);
    gem("g5", 52, 48, 9, 8, GEMS.b, -1);
    gem("g6", 33, 43, 11, 9, GEMS.p, 1);
    gem("g7", 25, 53, 7, 5, GEMS.m, 0);
    gem("g8", 43, 53, 7, 6, GEMS.v, 1);
    [[30, 15], [14, 30], [23, 41], [40, 34], [53, 27], [58, 43], [41, 49], [12, 45]].forEach((p, i) => twinkle(f, i * 6, p[0], p[1], i % 2 ? "#ffe66d" : "#aef0ff"));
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
return kohakuto_candy_hi;
}
]);
