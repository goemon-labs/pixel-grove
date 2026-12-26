window.pixelBatch("5441-hi",[
function(){
const quarry_steps_hi = (() => {
  // 段々に削られた石切り場　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const SEAM = "#5c5e74";
  const TOP = M(["#c8c7c4", "#dcdbd4", "#ecebe4", "#f8f7f0", "#ffffff"], "stone", 0.3);
  const FRONT = M(["#8e8fa0", "#a8a8b4", "#c2c1c8", "#d6d4d6", "#ecebe4"], "stone", 0.42);
  const SIDE = M(["#54566c", "#6e7086", "#85879a", "#9c9daa", "#b0b1bc"], "stone", 0.42);
  const WARM = M(["#a88850", "#c8a870", "#e8cc94", "#f8e4b4", "#fff4d4"], "stone", 0.35);
  const block = (x, y, w, h, d, warm) => {
    poly([[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], warm ? WARM : TOP, SEAM, 0.75);
    poly([[x + w, y], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h]], warm ? M(["#8a6a3c", "#a88850", "#c8a870"], "stone", 0.4) : SIDE, SEAM, "v");
    box(x, y, w, h, warm ? WARM : FRONT, warm ? "#251728" : SEAM);
    line([[x + 0.6, y + 0.8], [x + w - 0.6, y + 0.8]], warm ? "#fff6d8" : "#f8f7f0", 2);
    line([[x + 0.5, y + 1], [x + 0.5, y + h - 1]], warm ? "#fff0c8" : "#e4e2e0", 1);
    for (let yy = y + 5, r = 0; yy < y + h - 1; yy += 5, r++) {
      line([[x + 0.6, yy], [x + w - 0.6, yy]], warm ? "#a88850" : "#8e8fa0", 1);
      line([[x + 1, yy + 0.5], [x + w - 1, yy + 0.5]], warm ? "#fff0c8" : "#e4e2e0", 1);
      for (let xx = x + 3 + (r % 2) * 4; xx < x + w - 1.6; xx += 8) {
        line([[xx, yy + 0.8], [xx, Math.min(yy + 4.6, y + h - 0.8)]], warm ? "#a88850" : "#8e8fa0", 1);
        for (let k = 0; k < 3; k++) dot(xx + 1.6 + k * 1.3, yy + 2 + (k % 2), warm ? "#a88850" : "#9c9daa", 1);
      }
    }
  };
  const base = layer(() => {
    block(13, 24, 36, 22, 4);
    block(6, 18, 9, 32, 4);
    block(14, 31, 8, 19, 4);
    block(21, 41, 7, 10, 4);
    block(50, 27, 8, 25, 4);
    block(43, 37, 8, 15, 3);
    poly([[6, 50], [21, 50], [27, 45], [45, 45], [50, 52], [58, 52], [62, 48], [62, 54], [56, 61], [12, 61], [6, 56]], M(["#76747e", "#8e8c96", "#aaa7ac", "#c6c2c0", "#dcd8d2"], "stone", 0.5), SEAM, "d");
    for (const p of [[[14, 55], [30, 55], [33, 57.6]], [[40, 50], [48, 56]], [[20, 59], [24, 56]], [[52, 57], [57, 53]]]) { line(p, "#76747e", 1); line(p.map(q => [q[0], q[1] + 0.5]), "#dcd8d2", 1); }
    for (let i = 0; i < 26; i++) { const x = 11 + h2(i, 31) * 46, y = 52 + h2(i, 33) * 8; ell(x, y, 0.9, 0.65, ["#8e8c96", "#c6c2c0", "#ecebe4"]); }
    for (const [x, y] of [[9, 17], [13, 15], [56, 25]]) {
      ell(x, y, 3.2, 2.1, M(["#1f4228", "#2f5b32", "#46823a", "#6fae45", "#a5d45a"], "stone", 0.55));
      line([[x, y - 1.4], [x - 0.8, y - 3.2]], "#6fae45", 2); line([[x + 1, y - 1.4], [x + 2, y - 2.8]], "#a5d45a", 1);
    }
    block(12, 53, 7, 5, 2); block(46, 54, 6, 5, 2);
    const WOOD = M(["#4a2410", "#6e3a1c", "#9c5a2a", "#c98440", "#eab264"], "wood", 0.2);
    seg(55, 24, 55, 6, 1.4, WOOD);
    seg(55, 7, 32, 7, 1.3, M(["#4a2410", "#6e3a1c", "#9c5a2a", "#c98440", "#eab264"], "woodh", 0.2));
    seg(55, 15, 47, 7, 0.9, WOOD);
    seg(55, 6, 60, 22, 0.6, ["#8a6a48", "#c98440", "#eab264"]);
    for (const [x, y] of [[55, 7], [47, 7], [55, 15]]) ell(x, y, 0.9, 0.9, ["#3c3e52", "#8a90a8", "#eef2ff"]);
    ell(34, 8, 2.3, 2.3, ["#22222e", "#3c3e52", "#8a90a8", "#c4cadc"]);
    ell(34, 8, 0.7, 0.7, "#22222e", 0);
  });
  function render(f, t) {
    blit(base);
    const lift = (1 - Math.cos(t)) / 2;
    const by = 40 - lift * 22, bx = 30 + Math.sin(t * 2) * 1.2;
    line([[34, 10], [bx + 5, by - 6]], "#4a3a30", 2);
    line([[bx + 5, by - 6], [bx, by]], "#8a6a48", 2); line([[bx + 5, by - 6], [bx + 10, by - 3]], "#8a6a48", 2);
    line([[bx + 5, by - 6], [bx + 3, by - 3]], "#8a6a48", 1);
    ell(bx + 5, by - 6, 1, 1, ["#8a5412", "#ffcb3d", "#fff09a"]);
    block(bx, by, 10, 8, 3, true);
    for (let i = 0; i < 18; i++) {
      const u = ((f + i * 4) % 24) / 24;
      const x = 24 + (i * 11) % 24 + Math.sin(i + u * 4) * 3, y = 53 - u * 12 + (i % 3);
      fx(x, y, "#f4f2ea", u < 0.5 ? 3 : 2);
      if (u < 0.5) { fx(x + 1.2, y + 0.3, "#d6d4d6", 2); fx(x - 0.3, y + 1.2, "#c2c1c8", 2); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return quarry_steps_hi;
},
function(){
const spike_needle_mountain_hi = (() => {
  // 鋭い針の山　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const HILL = ["#100a1a", "#1a1024", "#2a1a3a", "#3e2854", "#543a70", "#6c4c8c"];
  const TONE = [
    { lit: ["#1e1230", "#2a1a3c", "#3c2a56", "#54407c"], dk: ["#0e0816", "#140c20", "#241838"], rim: "#6a4c94" },
    { lit: ["#2a1a42", "#3e2a5c", "#584080", "#7a60a8"], dk: ["#140c24", "#1e1230", "#30204c"], rim: "#a888d8" },
    { lit: ["#3c2860", "#553a80", "#7a58a8", "#a484d0"], dk: ["#1c1230", "#2a1a42", "#423066"], rim: "#cbb0f4" }
  ];
  const spike = (x, tip, base, w, tone) => {
    const c = TONE[tone], lit = M(c.lit, "stone", 0.6), dk = M(c.dk, "stone", 0.55);
    const mid = tip + (base - tip) * 0.45;
    poly([[x - w, base], [x - w * 0.4, mid], [x, tip], [x + 1, base + 2]], lit, undefined, "v");
    poly([[x, tip], [x + w * 0.45, tip + (base - tip) * 0.4], [x + w, base], [x + 1, base + 2]], dk, 0, "v");
    line([[x, tip], [x - w * 0.4, mid], [x - w + 1.6, base - 2]], c.rim, 1);
    line([[x + 0.3, tip + 3], [x + 0.8, base]], c.dk[0], 2);
    line([[x - 0.4, tip + 4], [x - 0.2, mid], [x - w * 0.35, base - 4]], c.lit[3], 1);
    // 岩の割れ目
    for (let k = 0; k < 3; k++) {
      const y = tip + 10 + k * 7 + (x % 3);
      if (y > base - 3) break;
      const hw = w * (y - tip) / (base - tip) * 0.7;
      line([[x - hw, y + 1.6], [x - hw * 0.4, y], [x, y + 1]], c.dk[1], 1);
      line([[x - hw, y + 2.2], [x - hw * 0.4, y + 0.6]], c.lit[2], 1);
    }
  };
  const base = layer(() => {
    ell(34, 54, 27, 8, M(HILL.slice(1), "stone", 0.45));
    spike(18, 18, 46, 6, 0); spike(48, 13, 46, 6, 0); spike(28, 14, 46, 5, 0); spike(57, 30, 52, 4, 0);
    spike(10, 30, 54, 5, 1); spike(36, 8, 52, 8, 1); spike(52, 22, 54, 6, 1);
    spike(23, 23, 56, 7, 2); spike(44, 28, 58, 6, 2); spike(15, 40, 58, 4, 2); spike(34, 37, 59, 5, 2); spike(54, 42, 58, 4, 2);
    for (let i = 0; i < 22; i++) { const x = 11 + h2(i, 41) * 46, y = 55 + h2(i, 43) * 5; ell(x, y, 1 + h2(i, 45), 0.8, ["#1a1024", "#3e2854", "#6c4c8c"]); }
  });
  const tips = [[10, 30], [18, 18], [23, 23], [28, 14], [36, 8], [44, 28], [48, 13], [52, 22], [57, 30]];
  const MIST = M(["#0e0818", "#1c1230", "#33224e", "#4a346c"], "soft", 0.5);
  function render(f, t) {
    blit(base);
    for (let i = 0; i < tips.length; i++) {
      const u = (f - i * 5 + 48) % 48, p = tips[i];
      if (u < 8) {
        const r = [1.4, 2.4, 3.4, 4, 3.4, 2.4, 1.6, 1][u];
        line([[p[0], p[1] + 0.6], [p[0] - 0.6, p[1] + 3 + u]], "#f0d8ff", 2);
        dot(p[0], p[1] + 1, "#ffffff", 3);
        star(p[0], Math.max(p[1], 8), r, "#e8b8ff");
      }
    }
    for (let i = 0; i < 9; i++) {
      const x = 13 + ((i * 5 + f * (i % 2 ? 1 : -1) + 480) % 48) * 0.875;
      const y = 54 + Math.sin(t + i * 1.7) * 2 + (i % 3) * 2;
      const rx = 6 + (i % 3);
      shape(x - rx, y - 3.4, x + rx, y + 3.4, (lx, ly, X, Y) => {
        const d = ((lx - x) / rx) ** 2 + ((ly - y) / 3) ** 2 + Math.sin(lx * 1.3 + ly * 0.9 + i) * 0.16;
        if (d > 1 || (d > 0.62 && ((X + Y) & 1)) || (d > 0.3 && (X & 1) && (Y & 1))) return 0;
        return MIST(0.62 - (ly - y) * 0.2 - d * 0.2, X, Y);
      }, 0);
      line([[x - 3.4, y - 1.4], [x - 1, y - 2.2], [x + 1.4, y - 1.6]], "#6c5298", 2);
    }
    for (let i = 0; i < 12; i++) {
      const u = ((f + i * 6) % 24) / 24;
      const x = 9 + i * 4.6 + Math.sin(u * 5 + i) * 3, y = 52 - u * 16;
      fx(x, y, "#2a1a42", u < 0.6 ? 3 : 2); fx(x + 1.2, y, "#3e2854", 2); if (u < 0.6) fx(x + 1, y - 1.2, "#2a1a42", 2);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return spike_needle_mountain_hi;
},
function(){
const spring_water_hi = (() => {
  // 岩間の湧き水　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const ROCK = ["#2c2e40", "#41445a", "#5c6076", "#7c8094", "#a0a3b2", "#c4c6d0", "#e0e2e8"];
  const MOSS = ["#163820", "#24502c", "#39743a", "#5ca23e", "#94cc4a", "#c8e874"];
  const WATER = ["#0c4460", "#14607e", "#1e88ac", "#36b4d0", "#74dcea", "#d0faff"];
  const rock = M(ROCK.slice(1), "stone", 0.55), water = M(WATER.slice(1), "soft", 0.16);
  const base = layer(() => {
    poly([[10, 36], [9, 23], [15, 14], [26, 9], [31, 14], [31, 40]], rock);
    poly([[36, 14], [42, 8], [53, 13], [59, 24], [57, 37], [36, 40]], rock);
    poly([[29, 17], [39, 17], [40, 38], [29, 38]], M(["#14161e", "#20222e", "#2c2e40", "#41445a"], "stone", 0.6));
    poly([[6, 40], [9, 30], [18, 28], [23, 36], [21, 46], [9, 48]], rock);
    poly([[47, 33], [55, 29], [62, 37], [60, 47], [49, 47]], rock);
    for (const p of [[[17, 17], [20, 22], [18, 27], [21, 31]], [[50, 17], [47, 23], [49, 28], [46, 33]], [[10, 34], [13, 38], [12, 43]], [[55, 33], [53, 39], [56, 43]], [[24, 14], [25, 20]], [[41, 19], [43, 24]]]) {
      line(p, ROCK[0], 1); line(p.map(q => [q[0] + 0.5, q[1] + 0.2]), ROCK[5], 1);
    }
    let seed = 0;
    for (const [x, y, rx, ry] of [[19, 12, 8, 3.5], [27, 12, 4, 3], [45, 11, 8, 3.5], [55, 19, 3, 5], [12, 22, 3, 5], [13, 30, 5, 2.5], [54, 31, 5, 2.5]]) {
      ell(x, y, rx, ry, M(MOSS.slice(1, 5), "stone", 0.55), MOSS[1]);
      for (let k = 0; k < 14; k++) {
        const a = k * 2.4 + seed, r = Math.sqrt((k + 0.5) / 14);
        ell(x + Math.cos(a) * rx * r, y + Math.sin(a) * ry * r, 0.95, 0.8, MOSS.slice(Math.sin(a) < 0 ? 3 : 1, Math.sin(a) < 0 ? 6 : 4), 0);
      }
      seed++;
    }
    for (const [x, y] of [[15, 16], [16, 17], [23, 15], [42, 14], [43, 15], [50, 15], [11, 27], [57, 34]]) { line([[x, y], [x, y + 1.4]], MOSS[2], 2); dot(x, y + 2, MOSS[4]); }
    ell(34, 49, 25, 12, rock);
    for (let i = 0; i < 18; i++) { const a = i * TAU / 18; line([[34 + Math.cos(a) * 22, 48.5 + Math.sin(a) * 9.6], [34 + Math.cos(a) * 24.8, 49 + Math.sin(a) * 11.8]], ROCK[1], 1); }
    ell(34, 48.5, 21.5, 9, M(WATER.slice(0, 5), "soft", 0.2), ROCK[1]);
    ell(34, 51, 14, 5, M(["#3a7480", "#6a8a78", "#8a8a6a", "#b0a880", "#cfc498"], "stone", 0.5), 0);
    for (const [x, y] of [[25, 52], [29, 54], [41, 53], [45, 50], [22, 50], [36, 54.6], [31, 50], [39, 49.6]]) { ell(x, y, 1.3, 0.8, ["#41445a", "#7c8094", "#c4c6d0"], 0); }
  });
  function render(f, t) {
    blit(base);
    for (const [x, y, p] of [[14, 10, 0], [50, 9, 2], [8, 31, 4]]) {
      const s = Math.sin(t + p);
      line([[x, y], [x - 0.8, y - 2.4], [x - 2 + s, y - 4.4]], "#5ca23e", 2);
      line([[x + 1, y], [x + 1.1, y - 3], [x + 1 + s, y - 5.6]], "#94cc4a", 2);
      line([[x + 2, y], [x + 3, y - 2], [x + 4 + s, y - 3.4]], "#5ca23e", 2);
      line([[x + 0.4, y], [x - 0.4 + s * 0.5, y - 3.2]], "#c8e874", 1);
    }
    for (const [bx, p] of [[27, 0], [40, 8], [34, 16]]) {
      const u = (f + p) % 24;
      if (u < 12) {
        for (const s of [-2, -1.4, -0.7, 0.7, 1.4, 2]) fx(bx + s * (1 + u / 5), 53 - Math.sin(u / 12 * Math.PI) * (4 - Math.abs(s)), "#e8dcae", 2);
        ell(bx, 53 - u * 0.6, 1, 1, ["#36b4d0", "#d0faff", "#ffffff"], 0);
      }
    }
    shape(28, 24, 41, 46, (x, y, X, Y) => {
      const half = 3 + (y - 24) * 0.14 + Math.sin(y * 0.7 - t * 4) * 0.5, dx = x - 34.5;
      if (y < 25 || y > 45 || Math.abs(dx) > half) return 0;
      const s = (((y - f + Math.sin(dx * 2.6) * 3) % 8) + 8) % 8;
      if (s < 1.3 && Math.abs(dx) < half - 0.6) return C(WATER[5]);
      return water(s < 3.6 ? 0.78 : dx < -half + 1.2 ? 0.85 : dx > half - 1.4 ? 0.2 : 0.52 - dx * 0.05, X, Y);
    }, "#1e88ac");
    ell(34.5, 25, 4, 1.8, ["#36b4d0", "#74dcea", "#d0faff", "#ffffff"], "#14607e");
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24, rx = 5 + u * 15, ry = 2 + u * 6;
      for (let i = 0; i < 120; i++) {
        const a = i * TAU / 120;
        if (Math.sin(a) < -0.35 && rx < 9) continue;
        const x = 34.5 + Math.cos(a) * rx, y = 46.5 + Math.sin(a) * ry;
        if (((x - 34) / 20.5) ** 2 + ((y - 48.5) / 8.2) ** 2 < 1 && (u < 0.6 || i % 6 < 3)) dot(x, y, u < 0.45 ? WATER[5] : WATER[4], u < 0.3 ? 2 : 1);
      }
    }
    for (let i = 0; i < 10; i++) {
      const u = ((f + i * 2.4) % 12) / 12, s = i % 2 ? 1 : -1;
      fx(34.5 + s * (4 + u * (3 + i * 0.7)), 45 - Math.sin(u * Math.PI) * (3 + i % 3), i % 3 ? WATER[5] : WATER[4], i % 4 ? 2 : 3);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return spring_water_hi;
},
function(){
const dashcam_hi = (() => {
  // ドライブレコーダー　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const BODY = ["#0a0a14", "#141422", "#24263a", "#3a3e58", "#585e7e", "#868eac"];
  const shell = M(BODY.slice(1), "leather", 0.14), metal = M(["#3a3e58", "#585e7e", "#868eac", "#b8c0da", "#e8ecf8", "#ffffff"], "brush", 0.18);
  const base = layer(() => {
    poly([[23, 8], [45, 8], [42, 13], [37, 16], [31, 16], [26, 13]], shell, undefined, "h");
    ell(34, 8, 15, 3.6, M(["#6c7696", "#98a4c4", "#ccd6ee", "#eef2ff", "#ffffff"], "grain", 0.07));
    ell(34, 7.8, 9, 1.6, ["#7c86a8", "#98a4c4", "#ccd6ee"], 0);
    line([[22, 8.6], [28, 10.6], [34, 11], [40, 10.6], [46, 8.6]], "#eef2ff", 1);
    seg(34, 15, 34, 25, 2, M(BODY.slice(2), "brush", 0.14));
    ell(34, 19.5, 3.7, 3.7, M(BODY.slice(2), "grain", 0.1));
    ell(34, 19.5, 1.7, 1.7, metal);
    line([[33.2, 18.7], [34.8, 20.3]], "#141422", 2);
    seg(41, 11, 49, 14, 1.3, ["#8a1c10", "#c12d18", "#f75218", "#ffbd5d"]);
    poly([[10, 27], [13, 24], [56, 24], [60, 28], [60, 52], [56, 56], [11, 56], [8, 53], [8, 30]], shell);
    line([[13, 25.2], [55.4, 25.2]], BODY[5], 2);
    line([[9.4, 30], [9.4, 52]], BODY[4], 2);
    line([[12, 54.6], [55, 54.6], [58.6, 51], [58.6, 29]], BODY[1], 2);
    for (let x = 40; x < 56; x += 2.4) line([[x, 51.6], [x - 0.8, 54]], BODY[0], 2);
    for (const [x, y] of [[11.4, 27.6], [57, 27.8]]) { ell(x, y, 0.9, 0.9, metal); }
    ell(22, 41, 12.5, 12.5, metal);
    for (let i = 0; i < 40; i++) { const a = i * TAU / 40; line([[22 + Math.cos(a) * 10.4, 41 + Math.sin(a) * 10.4], [22 + Math.cos(a) * 11.8, 41 + Math.sin(a) * 11.8]], "#585e7e", 1); }
    ell(22, 41, 9.6, 9.6, ["#0a0a14", "#141422", "#24263a", "#3a3e58"], "#24263a");
    ell(22, 41, 7, 7, M(["#080c30", "#0c1440", "#1c2c6e", "#2c50a8", "#4c84d8"], "grain", 0.07), "#3a3e58");
    ell(22, 41, 5, 5, ["#0c1440", "#1c2c6e", "#3c50a0"], "#2c50a8");
    ell(22, 41, 3, 3, ["#04040e", "#0a0c24", "#1c2050"], 0);
    box(36, 30, 21, 19, "#0a0c18", "#868eac");
  });
  const onLamp = M(["#8a0c10", "#c81c18", "#ff3028", "#ff7a68", "#ffc4b4"], "grain", 0.08);
  function render(f, t) {
    blit(base);
    const gl = Math.sin(t) * 2;
    line([[17.6 + gl, 38.6], [18.8 + gl, 36.8], [21.4 + gl, 35.6]], "#c4f0ff", 3);
    ell(18.6 + gl, 39.6, 0.9, 0.9, "#ffffff", 0);
    ell(25.4 - gl, 45, 1.2, 0.8, "#8cc8ff", 0);
    dot(23.4 - gl * 0.6, 46, "#c4f0ff");
    // 小窓の道路
    shape(38, 32, 55, 47, (x, y, X, Y) => {
      const h = y - 37;
      if (h < 0) {
        const hill = 35.6 + Math.sin(x * 0.8) * 0.7 + Math.sin(x * 2.1) * 0.3;
        if (y > hill) return C(((X + Y) & 3) ? "#4a7a5a" : "#5c9068");
        const cloud = ((x - 42) / 2.6) ** 2 + ((y - 33.8) / 0.9) ** 2 < 1 || ((x - 51) / 2) ** 2 + ((y - 34.6) / 0.7) ** 2 < 1;
        return C(cloud ? "#f4faff" : y < 33.4 ? "#4c84d8" : y < 34.8 ? "#8cc0f0" : "#c8e4fa");
      }
      const half = 1 + h * 0.85, dx = x - 46.5;
      if (Math.abs(dx) > half + 1) return C((h * 2.2 + 8 - f * 0.5) % 4 < 2 ? "#3c8a3c" : "#52a446");
      if (Math.abs(dx) > half) return C("#e8ecf8");
      const phase = (((Math.sqrt(h + 0.6) * 8 - f) % 8) + 8) % 8;
      if (Math.abs(dx) < 0.25 + h * 0.06 && phase < 4) return C("#ffe466");
      return C(h2(X, Y + f) > 0.85 ? "#686c82" : "#55586c");
    }, 0);
    for (const s of [-1, 1]) {
      const u = ((f + (s > 0 ? 8 : 0)) % 16) / 16;
      const x = 46.5 + s * (3 + u * u * 6), y = 36 + u * u * 7;
      line([[x, y], [x, y - 1 - u * 3]], "#6e3a1c", u > 0.5 ? 3 : 2);
      ell(x, y - 2 - u * 3, 0.7 + u * 1.5, 0.9 + u * 1.7, ["#12482a", "#1f6a3c", "#3c9a50", "#7cc870"], 0);
    }
    line([[39, 47], [44, 32.6]], "#8cc0f0", 1);
    const on = f % 16 < 9;
    ell(38, 51, 2.3, 2.1, on ? onLamp : ["#2a080c", "#5a1418", "#7a2a2c"], "#141422");
    if (on) {
      dot(37.3, 50.2, "#ffffff");
      for (const dx of [-4, 4]) fx(38 + dx, 51, "#ff6a58", 3);
      for (const dx of [-3, 3]) { fx(38 + dx, 48.8, "#ff3028", 2); fx(38 + dx, 53.2, "#ff3028", 2); }
      ell(40.8, 33.8, 1.1, 1.1, "#ff3028", "#5a0c10");
    }
    box(12, 23.6, 6, 1.4, "#f75218", 0);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return dashcam_hi;
},
function(){
const bauble_ornament_hi = (() => {
  // 硝子の飾り玉　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const BLUE = ["#040a2c", "#0a1448", "#122470", "#1c3ca0", "#2c60d0", "#54a0f4", "#a8dcff"];
  const GOLD = ["#5a3408", "#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a", "#fffbe0"];
  const gloss = M(BLUE.slice(1), "grain", 0.05), silverM = M(["#5a6aa8", "#8090c0", "#c8d4f0", "#eef4ff", "#ffffff"], "grain", 0.16), gold = M(GOLD.slice(1), "brush", 0.2);
  const cx = 34, cy = 39, R = 21;
  // 球面上の各画素の緯度・経度と明るさは変わらないので先に計算しておく
  const sphere = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const nx = ((x + 0.5) / Z - cx) / R, ny = ((y + 0.5) / Z - cy) / R, d = nx * nx + ny * ny;
    if (d > 1) continue;
    let v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
    if (d > 0.76 && nx + ny > 0.3) v = 0.34 + (nx + ny - 0.3) * 0.34 * (d - 0.76) / 0.24 * 2;
    const lat = Math.asin(ny);
    sphere.push({ x, y, v: (v + 0.25) / 1.2, lit: v, lat, cl: Math.cos(lat), lon: Math.asin(Math.max(-1, Math.min(1, nx / (Math.sqrt(1 - ny * ny) || 1)))) });
  }
  const cap = layer(() => {
    for (let i = 0; i < 90; i++) {
      const a = i * TAU / 90;
      for (const r of [4.5, 3.9, 3.3]) dot(34 + Math.cos(a) * r, 9.5 + Math.sin(a) * r, r > 4 ? GOLD[1] : a > 2.6 && a < 5 ? GOLD[r > 3.5 ? 5 : 4] : GOLD[r > 3.5 ? 3 : 2]);
    }
    box(28, 13, 12, 7, gold, undefined, "h");
    for (let x = 29.6; x < 39; x += 1.8) { line([[x, 14.4], [x, 18.6]], GOLD[1], 2); line([[x + 0.7, 14.4], [x + 0.7, 18.6]], GOLD[4], 1); }
    line([[28, 13.4], [40, 13.4]], GOLD[5], 2);
    for (let x = 28; x <= 40; x += 3) ell(x, 20, 1.7, 1.6, GOLD.slice(1, 5), GOLD[1]);
  });
  function render(f, t) {
    const spin = f / N * TAU / 5, step = TAU / 5;
    for (const p of sphere) {
      const lon = p.lon + spin, lat = p.lat;
      let silver = false;
      const du = ((lon % step) + step * 1.5) % step - step / 2;
      const a = du * p.cl * R, b = (lat + 0.04) * R, r = Math.hypot(a, b);
      if (r < 8) {
        const th = Math.atan2(b, a);
        const k = Math.abs((((th % (Math.PI / 3)) + Math.PI / 3) % (Math.PI / 3)) - Math.PI / 6);
        const off = (Math.PI / 6 - k) * r;
        if (off < 0.55 || r < 1.6 || (Math.abs(r - 4.6) < 0.5 && off < 2.2) || (Math.abs(r - 6.4) < 0.4 && off < 1.4) || (r > 7.3 && off < 0.9)) silver = true;
      }
      const zig = 0.64 + Math.abs(((lon * 9 / Math.PI) % 2 + 2) % 2 - 1) * 0.09;
      if (Math.abs(lat - zig) < 0.035 || Math.abs(lat + zig) < 0.035 || Math.abs(Math.abs(lat) - 0.84) < 0.015) silver = true;
      const dl = (((lon + step / 2) % step) + step) % step - step / 2;
      const d1 = Math.hypot(dl * p.cl * R, (lat - 0.38) * R), d2 = Math.hypot(dl * p.cl * R, (lat + 0.46) * R);
      if (d1 < 1.25 || d2 < 1.25 || (Math.abs(dl * p.cl * R) + Math.abs(lat - 0.2) * R) < 0.8) silver = true;
      tg[p.y * size + p.x] = silver ? silverM(p.lit + 0.18, p.x, p.y) : gloss(p.v, p.x, p.y);
    }
    // 映り込み（窓明かりと縁の反射）
    ell(25, 29, 3.4, 4.8, ["#54a0f4", "#a8dcff", "#e4f4ff"], 0);
    ell(24, 28, 1.8, 2.7, "#ffffff", 0);
    ell(29.4, 24, 1, 0.9, "#ffffff", 0);
    line([[20.6, 35], [20.2, 39], [20.8, 42]], "#a8dcff", 2);
    line([[38, 57], [44, 54.6], [49, 50], [52, 44]], "#54a0f4", 2);
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 48) / 48, a = u * Math.PI;
      const x = cx - Math.cos(a) * 16, y = cy + 8 + Math.sin(a) * 6 + k * 2;
      if (u > 0.08 && u < 0.92) { fx(x, y, "#ffffff", 3); fx(x + 1.2, y, "#a8dcff", 2); }
    }
    blit(cap);
    if (f % 24 < 10) star(46, 27, [1, 2, 3, 3, 4, 4, 3, 2, 2, 1][f % 24], "#a8dcff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return bauble_ornament_hi;
},
function(){
const gingerbread_house_hi = (() => {
  // お菓子の家の置き飾り　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const BREAD = ["#4a200a", "#6e3410", "#96501a", "#b86c28", "#d48a3c", "#eca858"];
  const ICE = ["#8a96c4", "#a8b4dc", "#cfd8f4", "#eef2ff", "#ffffff"];
  const bread = M(BREAD.slice(1), "stone", 0.26), ice = M(ICE.slice(1), "soft", 0.14), snow = M(ICE, "soft", 0.22);
  const CANDY = [["#8a1c10", "#c12d18", "#f75218", "#ffbd5d"], ["#12503a", "#1f7a4a", "#2fb56a", "#9cf0b0"], ["#5a2a92", "#8a46c8", "#b476ee", "#dcb0ff"], ["#b06c0c", "#e8a418", "#ffd84a", "#fff6b0"]];
  const candy = (x, y, r, k) => {
    ell(x, y, r, r, CANDY[k]);
    for (let i = 0; i < 14; i++) { const a = i * 0.6, q = i / 14 * r * 0.85; dot(x + Math.cos(a) * q, y + Math.sin(a) * q, CANDY[k][3], 1); }
    dot(x - r * 0.4, y - r * 0.45, "#ffffff");
  };
  const house = layer(() => {
    ell(34, 57, 26, 5, snow);
    box(44, 13, 7, 17, bread, undefined, "h");
    for (let y = 17; y < 30; y += 3) line([[44.4, y], [50.6, y]], BREAD[0], 1);
    box(43, 11, 9, 4, ice);
    for (const [x, h] of [[44, 2.4], [47, 1.4], [50, 2]]) seg(x, 14.6, x, 14.6 + h, 0.8, ice);
    poly([[14, 33], [34, 14], [54, 33], [54, 57], [14, 57]], bread);
    for (const [x, y] of [[19, 36], [49, 37], [21, 52], [47, 54], [34, 21], [28, 28], [42, 30], [26, 37], [41, 36], [52, 53], [16, 45], [52, 43]]) {
      ell(x, y, 0.9, 0.8, BREAD[1], 0); dot(x + 0.7, y + 0.8, BREAD[5]);
    }
    line([[14.6, 33.6], [14.6, 56.4]], BREAD[5], 2);
    for (const s of [-1, 1]) {
      poly([[34, 7], [34 + s * 27, 32], [34 + s * 23, 37], [34, 16]], s < 0 ? M(ICE.slice(2), "soft", 0.14) : M(ICE.slice(1, 4), "soft", 0.14));
      for (let i = 1; i < 9; i++) ell(34 + s * i * 2.7, 15.5 + i * 2.3, 1.7, 2.3, s < 0 ? ["#cfd8f4", "#eef2ff", "#ffffff"] : ["#a8b4dc", "#cfd8f4", "#eef2ff"], "#8a96c4");
      line([[34 + s * 1.4, 10.6], [34 + s * 25, 32.4]], s < 0 ? "#cfd8f4" : "#a8b4dc", 1);
      for (let i = 0; i < 4; i++) candy(34 + s * (4 + i * 6), 13 + i * 5.3, 2.3, (i + (s > 0 ? 2 : 0)) % 4);
    }
    candy(34, 9, 3.6, 0);
    ell(34, 27, 5, 5, ice);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12; dot(34 + Math.cos(a) * 4.4, 27 + Math.sin(a) * 4.4, i % 2 ? "#d02432" : "#2fb56a"); }
    poly([[29, 57], [29, 43], [31, 40], [34, 39], [37, 40], [39, 43], [39, 57]], M(["#4a0a16", "#6e1424", "#a3162a", "#d02432", "#ff6a58"], "wood", 0.3), "#ffffff", "h");
    for (const x of [31.6, 34, 36.4]) line([[x, 47], [x, 56.4]], "#6e1424", 1);
    ell(37, 49.4, 1, 1, ["#cf8d1e", "#ffcb3d", "#fff09a"]);
    for (const s of [-1, 1]) {
      const x = 34 + s * 23;
      const stripe = M(["#7a1420", "#d02432", "#ff6a58"], "grain", 0.1), white = M(["#a8b4dc", "#eef2ff", "#ffffff"], "grain", 0.1);
      const paintCane = (v, px, py) => ((((py + px * 0.9) % 10) + 10) % 10 < 4 ? stripe : white)(v, px, py);
      seg(x, 43, x, 56.6, 1.4, paintCane, "#4a1020");
      seg(x, 43, x - s * 1.4, 41.2, 1.4, paintCane, 0); seg(x - s * 1.4, 41.2, x - s * 3.4, 41.6, 1.4, paintCane, 0); seg(x - s * 3.4, 41.6, x - s * 3.8, 43.4, 1.4, paintCane, 0);
    }
    for (const [x, k] of [[19, 1], [24, 0], [45, 2], [50, 3]]) candy(x, 57, 2, k);
  });
  function render(f, t) {
    blit(house);
    const glow = f % 24 < 12;
    const lamp = glow ? M(["#ffc52e", "#ffe466", "#fff6b0", "#fffce0"], "soft", 0.2) : M(["#e89a20", "#ffc52e", "#ffe070"], "soft", 0.2);
    ell(34, 27, 3.6, 3.6, lamp, "#cf8d1e");
    line([[34, 23.8], [34, 30.2]], "#96501a", 2); line([[30.8, 27], [37.2, 27]], "#96501a", 2);
    for (const x of [17, 43]) {
      box(x, 39, 8, 9, lamp, "#ffffff", "v");
      box(x, 45, 8, 3, glow ? "#ffb820" : "#f09018", 0);
      line([[x + 4, 39], [x + 4, 48]], "#96501a", 2); line([[x, 43], [x + 8, 43]], "#96501a", 2);
      line([[x + 0.6, 40], [x + 2.4, 40]], "#ffffff", 1);
      box(x - 1.2, 48.4, 10.4, 1.4, ice, "#8a96c4");
      seg(x + 1, 49.4, x + 1, 51.2, 0.55, ice, 0); seg(x + 6.6, 49.4, x + 6.6, 50.6, 0.55, ice, 0);
    }
    ell(34, 44, 1.8, 1.8, lamp, "#8a5412");
    for (let i = 0; i < 5; i++) {
      const u = ((f + i * 9.6) % 48) / 48;
      const x = 47.5 + Math.sin(u * 6 + i) * 2 + u * 9, y = 9 - u * 5;
      const r = u < 0.6 ? 1.8 : 1.1;
      ell(x, y, r + 0.3, r, ["#cfd8f4", "#eef2ff", "#ffffff"], 0);
      fx(x + 2.2, y + 1, "#cfd8f4", 2);
    }
    for (let i = 0; i < 7; i++) if ((f + i * 7) % 24 < 8) fx(20 + i * 5, 56 - (i % 3), "#ffffff", 2);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return gingerbread_house_hi;
},
function(){
const tiki_statue_hi = (() => {
  // 南の島の木彫り神像　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const WOOD = ["#24100a", "#3c1c0c", "#602e14", "#85461e", "#aa642c", "#cc8a44", "#eaac62"];
  const grain = M(WOOD.slice(1, 7), "wood", 0.3), dark = M(WOOD.slice(1, 5), "wood", 0.3), lite = M(WOOD.slice(3), "wood", 0.3);
  const carve = (p) => { line(p, WOOD[0], 2); line(p.map(q => [q[0], q[1] + 0.8]), WOOD[5], 1); };
  const base = layer(() => {
    ell(34, 58.5, 26, 3.5, M(["#332e40", "#4a4456", "#6a6478", "#8c869a", "#aaa4b6"], "stone", 0.55));
    for (const s of [-1, 1]) {
      const x = 34 + s * 21;
      seg(x, 28, x, 58, 1.8, ["#5a3a10", "#8a5a1c", "#c0892e", "#e4b454", "#ffd888"]);
      for (let y = 36; y < 56; y += 7) { box(x - 2, y, 4, 1.2, "#6e3a1c", 0); line([[x - 2, y + 1.8], [x + 2, y + 1.8]], "#ffd888", 1); }
      poly([[x - 5, 24], [x + 5, 24], [x + 3, 31], [x - 3, 31]], dark, undefined, "h");
      for (let k = -3; k <= 3; k += 2) line([[x + k, 26], [x + k * 0.6, 30.4]], WOOD[0], 1);
      line([[x - 4.4, 25], [x + 4.4, 25]], "#ffcb3d", 2);
    }
    poly([[24, 9], [28, 6], [40, 6], [44, 9], [46, 20], [44, 56], [47, 60], [21, 60], [24, 56], [22, 20]], grain, undefined, "h");
    for (const p of [[[27, 24], [26, 34], [27.4, 44], [26, 54]], [[42, 30], [41.4, 40], [42.6, 52]]]) line(p, WOOD[2], 1);
    poly([[23, 9], [27, 4], [30, 9], [34, 4], [38, 9], [41, 4], [45, 9], [44, 13], [24, 13]], grain);
    for (const x of [27, 34, 41]) { line([[x, 5.6], [x, 12]], WOOD[1], 1); line([[x - 2, 11], [x, 8.6], [x + 2, 11]], WOOD[6], 1); }
    carve([[24, 14], [44, 14]]);
    for (let x = 25; x < 44; x += 3) dot(x, 16.2, WOOD[0]);
    poly([[23, 17], [33, 20], [33, 23], [23, 20]], lite, WOOD[0]);
    poly([[45, 17], [35, 20], [35, 23], [45, 20]], grain, WOOD[0]);
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) line([[34 + s * (1 + i * 2.6), 19.8 - i * 0.7], [34 + s * (1 + i * 2.6), 22 - i * 0.7]], WOOD[2], 1);
    poly([[32, 23], [36, 23], [38, 36], [36, 38], [32, 38], [30, 36]], lite, WOOD[0], "h");
    ell(31.4, 36.2, 0.9, 0.7, WOOD[0], 0); ell(36.6, 36.2, 0.9, 0.7, WOOD[0], 0);
    line([[33, 24], [32.6, 33]], WOOD[6], 2);
    poly([[24, 40], [30, 39], [38, 39], [44, 40], [42, 48], [37, 51], [31, 51], [26, 48]], M(["#1a0604", "#2a0c08", "#4a1810"], "soft", 0.3), WOOD[5]);
    for (let x = 27; x < 42; x += 4) {
      poly([[x, 40], [x + 3, 40], [x + 3, 43], [x, 43]], M(["#c0a880", "#e0caa0", "#f4e4c0", "#fff8e0"], "wood", 0.22), "#8a6a48");
      poly([[x, 46], [x + 3, 46], [x + 3, 49], [x, 49]], M(["#a88c64", "#c8b088", "#e0caa0", "#f4e4c0"], "wood", 0.22), "#8a6a48");
    }
    ell(34, 45.2, 4.6, 1.2, ["#6e1420", "#a3242a", "#d0484a"], 0);
    carve([[24, 53], [44, 53]]);
    for (let x = 24; x < 43; x += 5) carve([[x, 59], [x + 2.4, 55], [x + 5, 59]]);
    carve([[23, 33], [27, 37]]); carve([[45, 33], [41, 37]]);
    carve([[23.4, 29], [27, 33]]); carve([[44.6, 29], [41, 33]]);
  });
  const eyes = [false, true].map(gold => layer(() => {
    for (const x of [28, 40]) {
      ell(x, 26, 5, 4.6, gold ? M(["#cf8d1e", "#ffcb3d", "#ffe878", "#fff6c0"], "grain", 0.12) : M(["#aa7c48", "#d8b078", "#f0d0a0"], "wood", 0.2), WOOD[0]);
      const sp = [];
      for (let i = 0; i <= 44; i++) { const a = i * 0.32, r = 0.3 + i * 0.085; sp.push([x + Math.cos(a) * r * 1.05, 26 + Math.sin(a) * r * 0.96]); }
      line(sp, gold ? "#8a4a0c" : WOOD[0], 2);
      if (gold) ell(x, 26, 0.9, 0.9, "#ffffff", 0);
    }
  }));
  function render(f, t) {
    blit(base);
    for (const s of [-1, 1]) {
      const x = 34 + s * 21, ph = t * 4 + (s > 0 ? 2 : 0);
      const sw = Math.sin(ph) * 2.2, h = 12 + Math.sin(t * 3 + s) * 2;
      poly([[x - 5, 22], [x - 4, 18], [x - 1 + sw * 0.5, 17], [x + sw, 23 - h], [x + 2 + sw * 0.4, 16], [x + 4, 14 + Math.cos(ph)], [x + 5, 21], [x + 3, 24], [x - 3, 24]], M(["#8a1c10", "#c12d18", "#f75218", "#ff8e17", "#ffac24"], "soft", 0.3), "#8a2410", "v");
      ell(x + sw * 0.3, 20, 2.9, 4.2, ["#ff8e17", "#ffbf2f", "#ffd848"], 0);
      ell(x + sw * 0.2, 21.6, 1.7, 2.5, ["#ffe070", "#fff09a", "#fffbe0"], 0);
      for (let k = 0; k < 2; k++) {
        const u = (f + (s > 0 ? 12 : 0) + k * 11) % 24;
        fx(x + Math.sin(u * 0.5 + k) * 3, 14 - u * 0.4, u < 12 ? "#ffbf2f" : "#f75218", u < 12 ? 3 : 2);
      }
    }
    const gold = f % 24 >= 8 && f % 24 < 20;
    blit(eyes[gold ? 1 : 0]);
    if (gold && f % 24 < 14) { star(24, 23, 2.6, "#fff09a"); star(44, 23, 2.6, "#fff09a"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return tiki_statue_hi;
},
function(){
const onigawara_hi = (() => {
  // 屋根の鬼瓦　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const SILVER = ["#1c2030", "#2e3448", "#465066", "#647088", "#8a96ac", "#b4c0d2", "#e4ecf8", "#ffffff"];
  const tone = [M(SILVER.slice(1, 5), "stone", 0.24), M(SILVER.slice(2, 6), "stone", 0.24), M(SILVER.slice(3, 7), "stone", 0.2), M(SILVER.slice(4, 8), "soft", 0.2)];
  const glint = new Map();
  let sheen = 0;
  const base = layer(() => {
    poly([[8, 54], [60, 54], [62, 58], [6, 58]], tone[0], undefined, "v");
    for (let x = 11; x <= 57.5; x += 9.2) {
      ell(x, 58.5, 4.3, 3.6, tone[1]);
      ell(x, 58.5, 2.8, 2.4, tone[0], SILVER[1]);
      ell(x, 58.5, 1.2, 1.1, tone[2], SILVER[1]);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8; dot(x + Math.cos(a) * 2, 58.5 + Math.sin(a) * 1.7, SILVER[5], 1); }
    }
    poly([[12, 55], [8, 46], [13, 42], [9, 34], [14, 29], [13, 18], [22, 12], [34, 9], [46, 12], [55, 18], [54, 29], [59, 34], [55, 42], [60, 46], [56, 55]], tone[0]);
    line([[13.6, 29], [13.8, 18.6], [22.4, 12.8], [34, 10], [45.6, 12.8], [54.2, 18.6]], SILVER[5], 2);
    for (let i = 0; i < 13; i++) { const a = Math.PI + (i + 0.5) / 13 * Math.PI; ell(34 + Math.cos(a) * 18.4, 26 + Math.sin(a) * 13.6, 1, 1, tone[2], SILVER[1]); }
    for (const s of [-1, 1]) {
      const x = 34 + s * 20, sp = [];
      for (let i = 0; i <= 40; i++) { const a = i * 0.3, r = 4.6 - i * 0.1; sp.push([x + s * Math.cos(a + 1.4) * r, 47 + Math.sin(a + 1.4) * r]); }
      line(sp, SILVER[0], 2); line(sp.map(q => [q[0] - 0.4, q[1] - 0.6]), SILVER[5], 1);
      poly([[34 + s * 5, 20], [34 + s * 9, 11], [34 + s * 17, 7], [34 + s * 23, 6], [34 + s * 18, 11], [34 + s * 16, 17], [34 + s * 13, 22]], tone[3], SILVER[0]);
      for (const [a, b] of [[[9, 14], [13.6, 17.6]], [[11, 11.6], [15, 14.4]], [[14, 9.4], [17.4, 11]], [[7.4, 17], [12.6, 20.4]]]) {
        line([[34 + s * a[0], a[1]], [34 + s * b[0], b[1]]], SILVER[3], 1);
      }
      poly([[34 + s * 2, 27], [34 + s * 6, 21], [34 + s * 15, 20], [34 + s * 20, 25], [34 + s * 14, 24], [34 + s * 7, 26], [34 + s * 3, 30]], tone[2], SILVER[0]);
      for (let i = 0; i < 4; i++) line([[34 + s * (6 + i * 3), 25 - i * 0.4], [34 + s * (8 + i * 3), 21.6 + i * 0.2]], SILVER[2], 1);
      ell(34 + s * 15, 39, 6.5, 6, tone[1], SILVER[0]);
      const e = [];
      for (let i = 0; i <= 24; i++) { const a = i * 0.34, r = 3.8 - i * 0.12; e.push([34 + s * (15 + Math.cos(a) * r), 39 + Math.sin(a) * r]); }
      line(e, SILVER[1], 2);
    }
    for (const s of [-1, 1]) ell(34 + s * 9, 31, 6, 5.2, tone[1], SILVER[0]);
    ell(34, 36, 5.5, 5, tone[2], SILVER[0]);
    ell(30.5, 38, 2.3, 2.1, tone[1], SILVER[0]); ell(37.5, 38, 2.3, 2.1, tone[1], SILVER[0]);
    ell(30.5, 38.8, 1.1, 0.8, SILVER[0], 0); ell(37.5, 38.8, 1.1, 0.8, SILVER[0], 0);
    line([[34, 24.6], [34, 29.4]], SILVER[1], 2); line([[31.6, 33.6], [33, 32.4]], SILVER[6], 2);
    poly([[20, 43], [27, 42], [34, 43], [41, 42], [48, 43], [45, 50], [39, 53], [29, 53], [23, 50]], M(["#0a0c16", "#161826", "#2a2c40"], "grain", 0.2), SILVER[5]);
    for (let x = 25; x < 43; x += 4) { box(x, 43, 3, 3, tone[2], SILVER[1]); box(x, 50, 3, 2, tone[1], SILVER[1]); }
    ell(34, 49, 4.2, 2, ["#3a1a2a", "#5a2a3a", "#8a3c4c", "#b05a66"], 0);
    line([[34, 47.6], [34, 50]], "#3a1a2a", 1);
    for (const p of [[[22, 43], [26, 43], [24, 50]], [[42, 43], [46, 43], [44, 50]], [[27, 52], [30, 52], [28, 46]], [[38, 52], [41, 52], [40, 46]]]) {
      poly(p, M(["#b4c0d2", "#e4ecf8", "#f4f8ff", "#ffffff"], "grain", 0.08), SILVER[0]);
    }
  });
  // 銀の表面だけを帯状に明るくする
  const shine = c => {
    let v = glint.get(c);
    if (v === undefined) {
      const r = c & 255, g = (c >> 8) & 255, b = (c >> 16) & 255;
      v = b >= r ? mix(c, C("#eef4ff"), 0.36) : c;
      glint.set(c, v);
    }
    return v;
  };
  function render(f, t) {
    blit(base);
    sheen = (f / N) * 110 - 25;
    for (let y = base.y0; y <= base.y1; y++) {
      const ly = (y + 0.5) / Z;
      const a = Math.ceil((sheen - ly * 0.6) * Z), b = Math.floor((sheen - ly * 0.6 + 6) * Z);
      for (let x = Math.max(0, a); x <= Math.min(size - 1, b); x++) {
        const i = y * size + x;
        if (tg[i] && (x - a > 2 || ((x + y) & 1))) tg[i] = shine(tg[i]);
      }
    }
    const glance = f < 12 ? 0 : f < 22 ? -2 : f < 34 ? 2 : 0;
    const flash = f >= 38 && f < 45;
    for (const s of [-1, 1]) {
      const x = 34 + s * 9;
      ell(x, 31, 4.3, 3.7, flash ? M(["#e8a418", "#ffd84a", "#ffe466", "#fff6b0"], "grain", 0.1) : M(["#a8b0cc", "#d4daec", "#eef2fc", "#ffffff"], "grain", 0.08), SILVER[0]);
      ell(x + glance, 31.3, 2.1, 2.4, ["#0a0c16", "#1c2030", "#3a4260"], 0);
      ell(x + glance, 31.3, 0.9, 1.1, "#05060c", 0);
      ell(x + glance - 0.9, 30.2, 0.7, 0.7, "#ffffff", 0);
      if (flash) star(x + 4, 27, f % 2 ? 2.6 : 3.6, "#ffe466");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return onigawara_hi;
},
function(){
const african_wood_mask_hi = (() => {
  // 彫刻の祭礼仮面　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // (cx, cy) を支点に回して重ねる
  function blitRot(L, a, cx, cy, dx, dy) {
    const px = cx * Z, py = cy * Z, tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = size, ay = size, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    for (let y = Math.max(0, ay | 0), ye = Math.min(size - 1, Math.ceil(by)); y <= ye; y++) {
      for (let x = Math.max(0, ax | 0), xe = Math.min(size - 1, Math.ceil(bx)); x <= xe; x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.buf[sy * size + sx];
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const WOOD = ["#220e06", "#3a1a0c", "#5e2c14", "#844420", "#a86030", "#c88448", "#e4a868"];
  const wood = M(WOOD.slice(2), "wood", 0.32), woodD = M(WOOD.slice(2, 6), "wood", 0.32);
  const cx = 34, cy = 32;
  const lit = (hl) => {
    const c = (i, a, b) => hl === i ? b : a;
    return layer(() => {
      poly([[28, 13], [27, 6], [31, 9], [34, 4], [37, 9], [41, 6], [40, 13]], wood);
      for (const x of [29, 34, 39]) line([[x, 8], [x, 12]], WOOD[1], 1);
      poly([[24, 13], [29, 10], [39, 10], [44, 13], [48, 23], [47, 34], [43, 45], [39, 53], [34, 55], [29, 53], [25, 45], [21, 34], [20, 23]], wood, undefined, "h");
      for (const s of [-1, 1]) {
        poly([[34 + s * 14, 23], [34 + s * 19, 26], [34 + s * 18, 35], [34 + s * 13, 34]], woodD);
        line([[34 + s * 15.4, 26], [34 + s * 17, 28], [34 + s * 16.4, 32]], WOOD[1], 2);
        ell(34 + s * 17, 36, 2.1, 2.1, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
        ell(34 + s * 17, 36, 0.8, 0.8, WOOD[2], 0);
      }
      for (let i = 0; i < 5; i++) {
        const x = 25 + i * 4;
        poly([[x, 14], [x + 4, 14], [x + 2, 19]], M(c(0, i % 2 ? ["#8a1420", "#d02432", "#ec4a3c"] : ["#c8b48c", "#f4e8c8", "#fff8e4"], i % 2 ? ["#d02432", "#ff6a58", "#ffa090"] : ["#fff4d8", "#ffffff", "#ffffff"]), "weave", 0.3), WOOD[0]);
      }
      box(23, 20.6, 22, 2.4, M(c(1, ["#a8660c", "#cf8d1e", "#e8a418", "#ffc83c"], ["#ffcb3d", "#fff09a", "#fffbe0"]), "brush", 0.24), WOOD[0], "v");
      for (let x = 25; x < 45; x += 2.6) dot(x, 21.8, WOOD[1]);
      for (const s of [-1, 1]) {
        poly([[34 + s * 2, 28], [34 + s * 7, 24], [34 + s * 12, 27], [34 + s * 8, 31], [34 + s * 3, 30]], M(c(2, ["#c8b48c", "#e4d4ac", "#f4e8c8", "#fff8e4"], ["#ffe070", "#fff09a", "#fffbe0"]), "stone", 0.2), WOOD[0]);
        line([[34 + s * 3.6, 28.4], [34 + s * 7, 27.2], [34 + s * 10.4, 27.6]], "#1a0c08", 3);
        ell(34 + s * 6.6, 28.2, 1.3, 1.1, "#1a0c08", 0);
        dot(34 + s * 6.6 - 0.6, 27.6, "#ffffff", 1);
        line([[34 + s * 2.4, 25.4], [34 + s * 7, 22.8], [34 + s * 12.6, 25.4]], WOOD[1], 2);
        for (let k = 0; k < 3; k++) {
          const col2 = c(3, ["#f4e8c8", "#2b6fc0", "#f4e8c8"][k], ["#ffffff", "#8fd8ff", "#ffffff"][k]);
          line([[34 + s * 12, 33 + k * 3], [34 + s * 6, 36 + k * 3]], col2, 3);
          line([[34 + s * 12, 34.2 + k * 3], [34 + s * 6, 37.2 + k * 3]], WOOD[0], 1);
        }
      }
      poly([[32, 22], [36, 22], [37, 39], [34, 41], [31, 39]], M(c(4, ["#6e0f1e", "#a3162a", "#d02432", "#ec4a3c"], ["#d02432", "#ff6a58", "#ffa090"]), "wood", 0.3), WOOD[0], "h");
      for (let y = 24; y < 38; y += 4) { poly([[34, y - 0.6], [35.4, y + 0.8], [34, y + 2.2], [32.6, y + 0.8]], c(4, "#f4e8c8", "#ffffff"), 0); }
      line([[31.6, 39.6], [34, 40.6], [36.4, 39.6]], WOOD[0], 2);
      poly([[29, 45], [34, 43], [39, 45], [34, 49]], M(["#c8b48c", "#f4e8c8", "#fff8e4"], "wood", 0.2), WOOD[0]);
      line([[30, 45], [34, 46], [38, 45]], "#1a0c08", 2);
      for (const x of [32, 34, 36]) line([[x, 44], [x, 48]], "#8a6a48", 1);
      for (let i = 0; i < 3; i++) ell(31 + i * 3, 52, 1.25, 1.25, c(5, ["#8a5412", "#cf8d1e", "#e8a418"], ["#ffcb3d", "#fff09a", "#fffbe0"]), WOOD[0]);
      for (let i = 0; i < 9; i++) { dot(24 + i * 0.9 - (i > 6 ? 0.4 : 0), 42 + i * 1.2, WOOD[6], 1); dot(44 - i * 0.9 + (i > 6 ? 0.4 : 0), 42 + i * 1.2, WOOD[1], 1); }
    });
  };
  const faces = [0, 1, 2, 3, 4, 5].map(lit);
  const RAFFIA = [["#5a3a10", "#8a5a1c", "#c0892e", "#e8bc5c"], ["#6a4414", "#9c6a24", "#d29c3c", "#f8d478"]];
  function render(f, t) {
    const tilt = Math.sin(t) * 0.11;
    for (let i = 0; i < 15; i++) {
      const a = 0.12 + i / 14 * (Math.PI - 0.24);
      const p = rot([[34 + Math.cos(a) * 13, 39 + Math.sin(a) * 11]], cx, cy, tilt)[0];
      const sway = Math.sin(t + i * 0.4) * 2.2 - Math.cos(t) * 1.5;
      const ex = p[0] + Math.cos(a) * 7 + sway, ey = Math.min(61, p[1] + 9 + (i % 3));
      seg(p[0], p[1], ex, ey, 1.35, RAFFIA[i % 2]);
      line([[p[0], p[1]], [ex, ey]], RAFFIA[i % 2][0], 1);
      seg(p[0] + (ex - p[0]) * 0.72, p[1] + (ey - p[1]) * 0.72, p[0] + (ex - p[0]) * 0.83, p[1] + (ey - p[1]) * 0.83, 1.35, ["#6e0f1e", "#a3162a", "#d02432"], 0);
    }
    blitRot(faces[Math.floor(f / 8) % 6], tilt, cx, cy);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return african_wood_mask_hi;
},
function(){
const carillon_bells_hi = (() => {
  // 鐘を連ねたカリヨン　12fps・48コマ
  const size = 164, Z = size / 68, TAU = Math.PI * 2, NPX = size * size, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  const frameData = ctx.createImageData(size, size);
  const data = new Uint32Array(frameData.data.buffer);
  const fb = new Uint32Array(NPX), mask = new Uint8Array(NPX);
  const PIX = new Int32Array(NPX), PCO = new Uint32Array(NPX);
  const top = [], cache = new Map();
  let tg = fb, pn = 0;

  function pack(r, g, b) { return (0xff000000 | (r & 255) | ((g & 255) << 8) | ((b & 255) << 16)) >>> 0; }
  function C(c) {
    if (typeof c !== "string") return c;
    let v = cache.get(c);
    if (v === undefined) { const n = parseInt(c.slice(1), 16); v = pack(n >> 16, n >> 8, n); cache.set(c, v); }
    return v;
  }
  function mix(a, b, t) {
    return pack((a & 255) + ((b & 255) - (a & 255)) * t + 0.5, ((a >> 8) & 255) + (((b >> 8) & 255) - ((a >> 8) & 255)) * t + 0.5, ((a >> 16) & 255) + (((b >> 16) & 255) - ((a >> 16) & 255)) * t + 0.5);
  }
  function h2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
  }
  function vn(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y), fx0 = x - xi, fy0 = y - yi;
    const u = fx0 * fx0 * (3 - 2 * fx0), v = fy0 * fy0 * (3 - 2 * fy0);
    const a = h2(xi, yi), b = h2(xi + 1, yi), c = h2(xi, yi + 1), d = h2(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { return vn(x, y) * 0.6 + vn(x * 2.2 + 7, y * 2.2 + 3) * 0.28 + vn(x * 4.5 + 1, y * 4.5 + 9) * 0.12; }

  // 質感テクスチャ（木目・石肌・織物・金属など）
  const TEXFN = {
    grain: (x, y) => h2(x, y) - 0.5,
    soft: (x, y) => (fbm(x * 0.08, y * 0.08) - 0.5) * 1.1 + (h2(x, y) - 0.5) * 0.2,
    stone: (x, y) => { const h = h2(x, y); return (fbm(x * 0.11, y * 0.11) - 0.5) * 1.5 + (h > 0.93 ? -0.55 : h > 0.88 ? 0.35 : 0); },
    wood: (x, y) => Math.sin((x + vn(x * 0.05, y * 0.045) * 16) * 1.05) * 0.3 + (vn(x * 0.55, y * 0.05) - 0.5) * 0.9,
    woodh: (x, y) => Math.sin((y + vn(x * 0.045, y * 0.05) * 16) * 1.05) * 0.3 + (vn(x * 0.05, y * 0.55) - 0.5) * 0.9,
    weave: (x, y) => ((((x >> 1) + (y >> 1)) & 1) ? 0.32 : -0.32) + (h2(x, y) - 0.5) * 0.35,
    twill: (x, y) => (((x + y) & 3) < 2 ? 0.24 : -0.24) + (h2(x, y) - 0.5) * 0.3,
    cloth: (x, y) => (((x ^ y) & 1) ? 0.14 : -0.14) + (vn(x * 0.5, y * 0.14) - 0.5) * 0.5,
    brush: (x, y) => (vn(x * 0.09, y * 0.85) - 0.5) * 1.1,
    leather: (x, y) => (vn(x * 0.5, y * 0.5) - 0.5) * 0.7 + (vn(x * 0.11, y * 0.11) - 0.5) * 0.7
  };
  function tex(name) {
    let t = cache.get("t:" + name);
    if (!t) {
      t = new Float32Array(NPX);
      const fn = TEXFN[name];
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) t[y * size + x] = fn(x, y);
      cache.set("t:" + name, t);
    }
    return t;
  }
  const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  // 暗→明の色列を補間して多段階の陰影材質を作る
  function M(colors, name, amp) {
    const key = "m:" + colors.join() + name + amp;
    let m = cache.get(key);
    if (m) return m;
    const src = colors.map(C), n = Math.max(9, colors.length * 3 - 2), r = new Uint32Array(n);
    for (let i = 0; i < n; i++) {
      const p = (i / (n - 1)) * (src.length - 1), k = Math.min(src.length - 2, p | 0);
      r[i] = mix(src[k], src[k + 1], p - k);
    }
    const T = tex(name || "grain"), a = amp === undefined ? 0.1 : amp;
    m = (v, x, y) => {
      const k = Math.floor((v + T[y * size + x] * a + (B4[(y & 3) * 4 + (x & 3)] / 16 - 0.47) * 0.07) * (n - 1) + 0.5);
      return r[k < 0 ? 0 : k >= n ? n - 1 : k];
    };
    cache.set(key, m);
    return m;
  }
  function mat(c) { return Array.isArray(c) ? M(c) : typeof c === "string" ? C(c) : c; }
  function col(m, v, x, y) { return typeof m === "number" ? m : m(v, x, y); }
  function dim(c) { return pack((c & 255) * 0.46 + 10, ((c >> 8) & 255) * 0.4 + 5, ((c >> 16) & 255) * 0.48 + 18); }

  function add(i, c) { if (c) { PIX[pn] = i; PCO[pn] = c; mask[i] = 1; pn++; } }
  // o: 0=縁なし, 省略=下地を暗くした縁, 色=その色の縁
  function commit(o) {
    if (o !== 0) {
      const line = o === undefined ? 0 : C(o);
      for (let k = 0; k < pn; k++) {
        const i = PIX[k];
        if (!mask[i - 1] && tg[i - 1]) tg[i - 1] = line || dim(tg[i - 1]);
        if (!mask[i + 1] && tg[i + 1]) tg[i + 1] = line || dim(tg[i + 1]);
        if (!mask[i - size] && tg[i - size]) tg[i - size] = line || dim(tg[i - size]);
        if (!mask[i + size] && tg[i + size]) tg[i + size] = line || dim(tg[i + size]);
      }
    }
    for (let k = 0; k < pn; k++) { tg[PIX[k]] = PCO[k]; mask[PIX[k]] = 0; }
    pn = 0;
  }
  function lo(v) { return Math.max(1, Math.ceil(v * Z - 0.5)); }
  function hi(v) { return Math.min(size - 2, Math.floor(v * Z - 0.5)); }
  // 任意形状。fn(lx, ly, x, y) が色を返した画素を塗る
  function shape(x0, y0, x1, y1, fn, o) {
    for (let y = lo(y0), ye = hi(y1); y <= ye; y++) {
      for (let x = lo(x0), xe = hi(x1); x <= xe; x++) add(y * size + x, fn((x + 0.5) / Z, (y + 0.5) / Z, x, y));
    }
    commit(o);
  }
  function ell(cx, cy, rx, ry, c, o) {
    const m = mat(c);
    for (let y = lo(cy - ry), ye = hi(cy + ry); y <= ye; y++) {
      const ny = ((y + 0.5) / Z - cy) / ry, q = 1 - ny * ny;
      if (q <= 0) continue;
      const half = rx * Math.sqrt(q);
      for (let x = lo(cx - half), xe = hi(cx + half); x <= xe; x++) {
        const nx = ((x + 0.5) / Z - cx) / rx;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, q - nx * nx));
        add(y * size + x, col(m, (l + 0.35) / 1.3, x, y));
      }
    }
    commit(o);
  }
  // mode: "d"=左上から光, "h"=円柱, "v"=上が明るい, 数値=一定
  function poly(p, c, o, mode) {
    const m = mat(c);
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) { a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]); }
    const xs = [];
    for (let y = lo(b), ye = hi(f); y <= ye; y++) {
      const ly = (y + 0.5) / Z;
      xs.length = 0;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const yi = p[i][1], yj = p[j][1];
        if ((yi > ly) !== (yj > ly)) xs.push((p[j][0] - p[i][0]) * (ly - yi) / (yj - yi) + p[i][0]);
      }
      xs.sort((s, t) => s - t);
      const w = (ly - b) / (f - b || 1);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        for (let x = lo(xs[k]), xe = hi(xs[k + 1]); x <= xe; x++) {
          const u = ((x + 0.5) / Z - a) / (e - a || 1);
          let v;
          if (mode === "h") { const n = u * 2 - 1; v = (-0.62 * n + 0.68 * Math.sqrt(Math.max(0.02, 1 - n * n)) + 0.3) / 1.22; }
          else if (mode === "v") v = 0.95 - w * 0.85;
          else if (typeof mode === "number") v = mode;
          else v = 0.95 - u * 0.44 - w * 0.44;
          add(y * size + x, col(m, v, x, y));
        }
      }
    }
    commit(o);
  }
  function box(x, y, w, h, c, o, mode) { poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], c, o, mode); }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, c, o, r1) {
    const m = mat(c), rb = r1 === undefined ? r0 : r1, R = Math.max(r0, rb);
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, len = Math.sqrt(L2);
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (lx, ly, x, y) => {
      let t = ((lx - x0) * dx + (ly - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const ex = x0 + dx * t - lx, ey = y0 + dy * t - ly, r = r0 + (rb - r0) * t, d2 = ex * ex + ey * ey;
      if (d2 > r * r) return 0;
      const s = (lx - x0) * -dy + (ly - y0) * dx >= 0 ? Math.sqrt(d2) / r : -Math.sqrt(d2) / r;
      const l = -0.45 * (-dy / len) * s - 0.55 * (dx / len) * s + 0.7 * Math.sqrt(Math.max(0, 1 - s * s));
      return col(m, (l + 0.35) / 1.3, x, y);
    }, o);
  }
  function blk(X, Y, s, c) {
    for (let y = Y; y < Y + s; y++) for (let x = X; x < X + s; x++) if (x > 0 && y > 0 && x < size - 1 && y < size - 1) tg[y * size + x] = c;
  }
  // 画素幅 w の折れ線
  function line(p, c, w) {
    const cc = C(c), s = w || 1;
    for (let k = 1; k < p.length; k++) {
      const ax = p[k - 1][0] * Z - s / 2, ay = p[k - 1][1] * Z - s / 2, bx = p[k][0] * Z - s / 2, by = p[k][1] * Z - s / 2;
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
      for (let i = 0; i <= n; i++) blk(Math.round(ax + (bx - ax) * i / n), Math.round(ay + (by - ay) * i / n), s, cc);
    }
  }
  function dot(x, y, c, s) { const w = s || 2; blk(Math.round(x * Z - w / 2), Math.round(y * Z - w / 2), w, C(c)); }
  // 縁取りの後に重ねる粒と光
  function fx(x, y, c, s) { top.push([Math.round(x * Z), Math.round(y * Z), s || 2, C(c), 0]); }
  function star(x, y, r, c) { top.push([Math.round(x * Z), Math.round(y * Z), Math.round(r * Z), C(c), 1]); }
  function rot(p, cx, cy, a) {
    const c = Math.cos(a), s = Math.sin(a);
    return p.map(q => [cx + (q[0] - cx) * c - (q[1] - cy) * s, cy + (q[0] - cx) * s + (q[1] - cy) * c]);
  }
  // 一度だけ描いて使い回す層
  function layer(draw) {
    const buf = new Uint32Array(NPX), prev = tg;
    tg = buf; draw(); tg = prev;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let i = 0; i < NPX; i++) if (buf[i]) {
      const x = i % size, y = (i / size) | 0;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { buf, x0, y0, x1, y1 };
  }
  // 移動して重ねる（dx, dy は設計座標）。shift は行ごとの横ずれ
  function blit(L, dx, dy, shift) {
    const ox = Math.round((dx || 0) * Z), oy = Math.round((dy || 0) * Z);
    for (let y = L.y0; y <= L.y1; y++) {
      const ty = y + oy;
      if (ty < 0 || ty >= size) continue;
      const sh = ox + (shift ? Math.round(shift((y + 0.5) / Z) * Z) : 0);
      for (let x = L.x0; x <= L.x1; x++) {
        const c = L.buf[y * size + x], tx = x + sh;
        if (c && tx >= 0 && tx < size) tg[ty * size + tx] = c;
      }
    }
  }
  // (cx, cy) を支点に回して重ねる
  function blitRot(L, a, cx, cy, dx, dy) {
    const px = cx * Z, py = cy * Z, tx = Math.round((dx || 0) * Z), ty = Math.round((dy || 0) * Z);
    const ca = Math.cos(a), sa = Math.sin(a);
    let ax = size, ay = size, bx = 0, by = 0;
    for (let k = 0; k < 4; k++) {
      const u = (k & 1 ? L.x1 + 1 : L.x0) - px, v = (k & 2 ? L.y1 + 1 : L.y0) - py;
      const X = px + tx + u * ca - v * sa, Y = py + ty + u * sa + v * ca;
      ax = Math.min(ax, X); bx = Math.max(bx, X); ay = Math.min(ay, Y); by = Math.max(by, Y);
    }
    for (let y = Math.max(0, ay | 0), ye = Math.min(size - 1, Math.ceil(by)); y <= ye; y++) {
      for (let x = Math.max(0, ax | 0), xe = Math.min(size - 1, Math.ceil(bx)); x <= xe; x++) {
        const u = x + 0.5 - px - tx, v = y + 0.5 - py - ty;
        const sx = Math.floor(px + u * ca + v * sa), sy = Math.floor(py - u * sa + v * ca);
        if (sx < L.x0 || sx > L.x1 || sy < L.y0 || sy > L.y1) continue;
        const c = L.buf[sy * size + sx];
        if (c) tg[y * size + x] = c;
      }
    }
  }
  function put(x, y, c) { if (x > 0 && y > 0 && x < size - 1 && y < size - 1) data[y * size + x] = c; }
  function finish() {
    data.fill(0);
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const i = y * size + x, c = fb[i];
        if (c) { data[i] = c; continue; }
        const n = fb[i - size] || fb[i - 1] || fb[i + 1] || fb[i + size];
        if (n) data[i] = pack((n & 255) * 0.22 + 20, ((n >> 8) & 255) * 0.18 + 10, ((n >> 16) & 255) * 0.24 + 30);
      }
    }
    const white = C("#ffffff");
    for (const [x, y, s, c, kind] of top) {
      if (!kind) {
        for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) put(x - (s >> 1) + i, y - (s >> 1) + j, c);
        continue;
      }
      for (let k = 1; k <= s; k++) {
        const cc = k <= s / 3 ? white : c;
        put(x - k, y, cc); put(x + k, y, cc); put(x, y - k, cc); put(x, y + k, cc);
      }
      put(x - 1, y - 1, c); put(x + 1, y - 1, c); put(x - 1, y + 1, c); put(x + 1, y + 1, c); put(x, y, white);
    }
    ctx.putImageData(frameData, 0, 0);
  }

  const WOOD = ["#301608", "#4a2410", "#743c1a", "#9c5a2a", "#c88440", "#eaaa60"];
  const BRONZE = ["#341c06", "#4a2c0c", "#7a4a12", "#a86c1c", "#d0982c", "#f4c850", "#fff0a0", "#fffbe0"];
  const PAT = ["#1e5a50", "#2e7a6a", "#4cac90", "#8cd8bc"];
  const post = M(WOOD.slice(1), "wood", 0.3), beam = M(WOOD.slice(1), "woodh", 0.3), bronze = M(BRONZE.slice(1, 7), "brush", 0.14);
  const frame0 = layer(() => {
    const roof = M(["#123038", "#1f4a56", "#2e6e78", "#46969c", "#70bcb8", "#a8e0d8"], "grain", 0.14);
    poly([[6, 15], [34, 5], [62, 15], [59, 18], [9, 18]], (v, x, y) => {
      const lx = (x + 0.5) / Z, ly = (y + 0.5) / Z, d = ly + Math.abs(lx - 34) * -0.36;
      const row = Math.floor(d / 2.2), q = d / 2.2 - row, k = (((lx + (row & 1) * 1.3) / 2.6) % 1 + 1) % 1;
      return roof(v * 0.85 + (q < 0.2 ? -0.26 : q < 0.45 ? 0.18 : 0) + (k < 0.14 ? -0.2 : 0), x, y);
    });
    line([[10, 15], [34, 6.6], [58, 15]], "#a8e0d8", 2);
    line([[9.4, 17.6], [58.6, 17.6]], "#123038", 2);
    ell(34, 5.5, 2, 2, ["#8a5412", "#cf8d1e", "#ffcb3d", "#fff09a"]);
    for (const x of [9, 55]) {
      box(x, 17, 4, 42, post, undefined, "h");
      line([[x + 1.2, 23], [x + 1.2, 34]], WOOD[5], 1); line([[x + 2.8, 40], [x + 2.6, 55]], WOOD[1], 1);
    }
    box(12, 19, 44, 3, beam, undefined, "v");
    box(12, 36, 44, 3, beam, undefined, "v");
    box(6, 57, 56, 5, beam, undefined, "v");
    line([[6.6, 57.6], [61.4, 57.6]], WOOD[5], 1);
    for (let x = 16; x < 56; x += 13) line([[x, 58], [x, 61.4]], WOOD[1], 1);
    for (const x of [11, 57]) { for (const y of [20.4, 37.4, 59.4]) ell(x, y, 1, 1, ["#8a5412", "#ffcb3d", "#fff09a"]); }
    for (const s of [-1, 1]) { seg(34 + s * 21, 26, 34 + s * 17, 22, 0.7, WOOD.slice(1, 5)); seg(34 + s * 21, 43, 34 + s * 17, 39, 0.7, WOOD.slice(1, 5)); }
  });
  const bells = [[19, 22, 4.5, 11, 0], [34, 22, 4.5, 11, 24], [49, 22, 4.5, 11, 8], [24, 39, 7.5, 15, 32], [44, 39, 7.5, 15, 16]].map(([x, y, w, h, start]) => ({
    x, y, w, h, start,
    L: layer(() => {
      poly([[x - w * 0.45, y + 3], [x - w * 0.25, y + 1], [x + w * 0.25, y + 1], [x + w * 0.45, y + 3], [x + w * 0.62, y + h * 0.65], [x + w, y + h - 1], [x + w, y + h], [x - w, y + h], [x - w, y + h - 1], [x - w * 0.62, y + h * 0.65]], (v, px, py) => bronze(v * 0.84, px, py), undefined, "h");
      line([[x - w * 0.9, y + h - 2], [x + w * 0.9, y + h - 2]], BRONZE[1], 2);
      line([[x - w * 0.85, y + h - 1], [x + w * 0.8, y + h - 1]], BRONZE[6], 1);
      line([[x - w * 0.55, y + h * 0.45], [x + w * 0.55, y + h * 0.45]], PAT[1], 2);
      line([[x - w * 0.55, y + h * 0.45 + 0.9], [x - w * 0.1, y + h * 0.45 + 0.9]], PAT[2], 2);
      for (let k = -0.4; k <= 0.41; k += 0.2) dot(x + w * k, y + h * 0.58, BRONZE[2]);
      line([[x - w * 0.42, y + 4], [x + w * 0.42, y + 4]], BRONZE[2], 1);
      line([[x - w * 0.3, y + 4.4], [x - w * 0.36, y + h * 0.5], [x - w * 0.5, y + h * 0.72]], BRONZE[7], 2);
      for (let i = 0; i < 7; i++) dot(x + w * (h2(i, x) * 0.9 - 0.2), y + h * (0.6 + h2(x, i) * 0.22), i % 2 ? PAT[2] : PAT[3], 1);
    })
  }));
  function render(f, t) {
    blit(frame0);
    const rings = [];
    for (const b of bells) {
      const { x, y, w, h } = b;
      const u = (f - b.start + 48) % 48;
      const ang = u < 24 ? Math.sin(u * Math.PI / 5) * 0.34 * (1 - u / 24) : 0;
      seg(x, y - 1, x, y + 2, 0.8, ["#14121e", "#2c2a3a", "#7a7890"], 0);
      if (ang) blitRot(b.L, ang, x, y); else blit(b.L);
      const side = x < 34 ? -1 : 1, k = w / 7.5;
      const gap = u < 3 ? 0 : u < 8 ? (u - 3) * 0.7 : u < 44 ? 3.5 : (48 - u) * 0.8;
      const hx = x + side * (w + 1.5 + gap * (k < 1 ? 0.7 : 1)), hy = y + h - 3;
      seg(hx + side * 2.5, hy - 5, hx, hy, 0.6, "#8a90a8", "#2c2a3a");
      ell(hx, hy, 1.8, 1.8, ["#22222e", "#3c3e52", "#8a90a8", "#c4cadc", "#ffffff"]);
      if (u < 16) rings.push([x, y + h * 0.6, w, u]);
      if (u < 3) star(x + side * w, y + h - 3, 2.6, "#fff09a");
    }
    for (const [x, y, w, u] of rings) {
      const r = w + 1 + u * 0.55;
      for (let i = 0; i < 120; i++) {
        const a = i * TAU / 120;
        if (Math.abs(Math.sin(a)) > 0.72 || (u > 9 && i % 6 > 2)) continue;
        const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r;
        if (px > 6 && px < 62) { fx(px, py, u < 7 ? "#ffe466" : "#f0a830", 2); if (u < 5) fx(px - Math.sign(Math.cos(a)) * 0.6, py, "#fff6c0", 1); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    fb.fill(0);
    top.length = 0;
    tg = fb;
    render(f, f / N * TAU);
    finish();
    return canvas;
  };
})();
return carillon_bells_hi;
}
]);
