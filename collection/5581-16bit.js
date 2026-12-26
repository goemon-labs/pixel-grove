window.pixelBatch("5581-16bit",[
function(){
const nazar_amulet_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  function scene(f) {
    const a = Math.sin(f / N * TAU) * 0.22;
    const px0 = 34, py0 = 5;
    const at = d => [px0 + Math.sin(a) * d, py0 + Math.cos(a) * d];
    const c = at(35), bead = at(11), knot = at(17);
    const NAVY = ["#0a0f4a", "#141f7c", "#2036ae", "#3458d6", "#6a90f4"];
    layer(() => { ell(34, 5, 3, 3, ["#6a4a1a", "#b8862a", "#f4cc58"]); });
    px(34, 5, K);
    layer(() => { seg(at(3)[0], at(3)[1], knot[0], knot[1], 0.8, 0.8, ["#8a1a24", "#d8343a", "#ff7a6a"]); });
    layer(() => { ell(bead[0], bead[1], 3.2, 3.2, ["#0a3a66", "#1a7ab0", "#40c0e0", "#c8f8ff"]); });
    layer(() => { ell(knot[0], knot[1], 4, 2.4, ["#7a4a10", "#f0b832", "#fff09a"]); });
    layer(() => { ell(c[0], c[1], 20, 20, NAVY); });
    const rot = (dx, dy) => [c[0] + dx * Math.cos(a) + dy * Math.sin(a), c[1] - dx * Math.sin(a) + dy * Math.cos(a)];
    const w = rot(0, 1), b = rot(0, 2.5), k = rot(0, 3.5);
    ell(w[0], w[1], 14.5, 14.5, ["#9aa8d0", "#c8d4ee", "#eef3ff", "#ffffff", "#ffffff"]);
    ell(b[0], b[1], 10, 10, ["#1f6fb4", "#35a0dc", "#62c8f4", "#a4e8ff"]);
    ell(k[0], k[1], 5, 5, ["#05040c", "#100c1e", "#2a2444"]);
    // ガラスの艶
    for (let i = 0; i <= 16; i++) {
      const q = Math.PI * (1.05 + i / 16 * 0.45);
      px(c[0] + Math.cos(q) * 17, c[1] + Math.sin(q) * 17, "#cfe0ff");
      if (i > 3 && i < 12) px(c[0] + Math.cos(q) * 16, c[1] + Math.sin(q) * 16, "#8fb0ff");
    }
    for (let i = 0; i <= 8; i++) {
      const q = Math.PI * (0.18 + i / 8 * 0.25);
      px(c[0] + Math.cos(q) * 17, c[1] + Math.sin(q) * 17, "#5a7ae0");
    }
    ell(c[0] - 9, c[1] - 9, 2.6, 2, "#ffffff");
    px(c[0] - 12, c[1] - 4, "#ffffff");
    const gl = f % 24;
    const r = gl < 8 ? [1, 2, 3, 5, 4, 3, 2, 1][gl] : 0;
    px(k[0] - 2, k[1] - 2, "#ffffff");
    if (r) spark(k[0] - 2, k[1] - 2, r, "#ffffff", "#a4e8ff");
    if (f % 24 > 11 && f % 24 < 17) spark(10, 24, 2, "#ffffff", "#62c8f4");
    if (f % 24 > 17) spark(58, 52, 1, "#a4e8ff");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return nazar_amulet_16bit;
},
function(){
const janggu_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const WD = ["#4a1c10", "#7c3218", "#ad5024", "#d67a34", "#f4ac5c"];
  const HIDE = ["#b08a5c", "#d6b483", "#f0d8ac", "#fff0d0"];
  const CORD = ["#7a0c18", "#c4202c", "#f4504a"];
  const HAND = ["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"];
  function scene(f) {
    const t = f % 12, left = Math.floor(f / 12) % 2 === 0;
    const hitL = left && t < 3, hitR = !left && t < 3;
    const lift = hit => (hit ? 0 : Math.sin(clamp((t - 3) / 9, 0, 1) * Math.PI));
    const vib = [1, -1, 1][t] || 0;
    // 脚
    layer(() => { rect(9, 56, 10, 4, WD.slice(0, 3)); rect(49, 56, 10, 4, WD.slice(0, 3)); });
    // 胴
    const body = (x, y, v) => (v > 0.8 ? WD[4] : v > 0.58 ? WD[3] : v > 0.38 ? WD[2] : v > 0.2 ? WD[1] : WD[0]);
    layer(() => {
      scan(15, 27, 53, 57, (x, y) => {
        const u = Math.abs(x - 34) / 19;
        const h = u < 0.14 ? 6 : 6 + Math.pow((u - 0.14) / 0.86, 0.7) * 9;
        const d = (y - 42) / h;
        return Math.abs(d) > 1 ? null : body(x, y, 0.55 - d * 0.5 + (x < 34 ? 0.05 : -0.05));
      });
    });
    layer(() => { rect(31, 35, 7, 15, ["#8a5412", "#d8981c", "#ffd040", "#fff09a"]); });
    // 皮の面
    const head = (cx, sh) => {
      layer(() => { ell(cx + sh, 42, 7, 18, ["#22202e", "#44425a", "#6c6a86", "#9a98b4"]); });
      layer(() => { ell(cx + sh, 42, 5, 15.5, HIDE); });
      ell(cx + sh, 42, 2.2, 7, HIDE[1]);
      for (let k = -3; k <= 3; k++) px(cx + sh + (Math.abs(k) === 3 ? 4 : 6) * (cx < 34 ? 1 : -1), 42 + k * 4.6, "#fff09a");
    };
    head(16, hitL ? vib : 0);
    head(52, hitR ? vib : 0);
    // 締め紐
    const zig = [[20, 29], [33, 51], [47, 29]];
    const zag = [[20, 55], [35, 33], [47, 55]];
    for (const z of [zag, zig]) {
      for (let i = 0; i < z.length - 1; i++) { line(z[i][0], z[i][1] + 1, z[i + 1][0], z[i + 1][1] + 1, "#4a0810"); line(z[i][0], z[i][1], z[i + 1][0], z[i + 1][1], CORD[z === zig ? 2 : 1]); }
    }
    for (const x of [25, 43]) layer(() => { rect(x, 39, 2, 6, CORD); });
    // 左手
    const ly = 30 - lift(hitL) * 9 + (left ? 0 : 3), lx = 15 - lift(hitL) * 3;
    layer(() => {
      seg(lx - 3, ly - 11, lx, ly - 4, 4, 3, ["#1a3a6a", "#2a5ca4", "#4a88d0", "#7ab4ee"]);
      ell(lx + 1, ly, 4.5, 4, HAND);
      for (let k = 0; k < 3; k++) seg(lx + 1 + k * 2.6, ly + 1, lx + 2 + k * 2.6, ly + 6 - k, 1.2, 1, HAND);
    });
    // 右手と撥
    const l2 = lift(hitR), tipx = 54 - l2 * 4, tipy = 34 - l2 * 16 + (left ? -2 : 0);
    layer(() => { path([[57, 20 - l2 * 6], [tipx, tipy]], 1, 0.8, ["#8a5a24", "#d8a85c", "#fff0c0"]); ell(tipx, tipy, 1.8, 1.8, ["#8a5a24", "#d8a85c", "#fff0c0"]); }, "#4a2a10");
    layer(() => { seg(56, 11 - l2 * 4, 58, 17 - l2 * 6, 4, 3, ["#1a3a6a", "#2a5ca4", "#4a88d0", "#7ab4ee"]); ell(57, 20 - l2 * 6, 3.6, 3.6, HAND); });
    // 打音
    if (hitL || hitR) {
      const x = hitL ? 7 : 60, y = hitL ? 30 : 30, s = hitL ? -1 : 1;
      for (let k = 0; k < 3 + t; k++) { fx(x + s * Math.min(k, 3), y - 3 - k, "#ffe36b"); fx(x + s * Math.min(k, 3), 52 + k, "#ffe36b"); }
      spark(hitL ? 22 : 46, hitL ? 22 : 24, 2 - (t > 1), "#ffffff", "#ffe36b");
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return janggu_16bit;
},
function(){
const cardboard_sheets_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const CB = ["#5a3618", "#86552a", "#ac7740", "#ca985a", "#e4bc7e", "#f6dca8"];
  function sheet(x, y, tilt) {
    // 上面
    layer(() => {
      poly([[x, y], [x + 10, y - 9 + tilt], [x + 49, y - 9 - tilt], [x + 39, y - tilt]], (i, j, v) => (v > 0.62 ? CB[5] : v > 0.25 ? CB[4] : CB[3]));
    });
    // 切り口(表と裏の紙と波芯)
    layer(() => {
      scan(x, y - tilt - 1, x + 39, y + 9, (i, j) => {
        const u = i - x, top = Math.round(y - tilt * u / 39), k = j - top;
        if (k < 0 || k > 8) return null;
        if (k === 0) return CB[5];
        if (k === 1) return CB[4];
        if (k === 7) return CB[3];
        if (k === 8) return CB[2];
        const w = 4 + Math.sin(u * TAU / 7) * 2.2;
        return Math.abs(k - w) < 0.95 ? CB[4] : CB[0];
      });
    });
    layer(() => { poly([[x + 39, y - tilt], [x + 49, y - 9 - tilt], [x + 49, y - 1 - tilt], [x + 39, y + 8 - tilt]], (i, j) => ((j + i) % 5 === 0 ? CB[1] : CB[2])); });
  }
  function scene(f) {
    const t = (f + 30) % N;
    sheet(10, 52, 0);
    sheet(8, 43, 0);
    sheet(10, 34, 0);
    const fall = ease(2, 24, t), away = ease(40, 48, t);
    const y = 25 - (1 - fall) * 9 - away * 9;
    const x = 9 + Math.sin(t / 24 * TAU) * 3 * (1 - fall) - away * 1;
    const tilt = Math.round(Math.sin(t / 24 * TAU * 1.5) * 4 * (1 - fall));
    sheet(x, y, tilt);
    // 紙の繊維
    for (let k = 0; k < 16; k++) {
      const u = ((f + k * 9) % 24) / 24;
      const bx = k % 2 ? 9 + (k % 4) : 58 - (k % 5), by = 28 + (k * 7) % 28;
      const xx = bx + (k % 2 ? -1 : 1) * u * 4 + Math.sin(u * TAU + k) * 1.5, yy = by - u * 9;
      fx(xx, yy, u < 0.6 ? CB[4] : CB[2]);
      if (k % 3 === 0) fx(xx + 1, yy - 1, CB[5]);
    }
    if (t >= 24 && t < 30) {
      const d = t - 23;
      for (const s of [-1, 1]) {
        disc(34 + s * (22 + d * 0.8), 36, 2 - d * 0.2, CB[4]);
        fx(34 + s * (20 + d), 31 - d, CB[5]);
      }
    }
    if (f % 24 < 6) spark(52, 15, 1, "#fff7bd");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cardboard_sheets_16bit;
},
function(){
const airboat_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const HULL = ["#123c34", "#1d5e48", "#2c8460", "#48aa74", "#8ad89c"];
  const METAL = ["#3a3f58", "#646c8c", "#98a0bc", "#ccd2e6", "#ffffff"];
  function scene(f) {
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 4));
    // 奥の葦
    for (let k = 0; k < 7; k++) {
      const x = (((k * 13 - f * 2.5) % 48) + 48) % 48 + 10, h = 12 + (k * 7) % 11;
      layer(() => { path([[x, 55], [x - 1, 55 - h * 0.6], [x - 3, 55 - h]], 0.8, 0.6, ["#3a6a28", "#6a9a34", "#a8c850"]); ell(x - 3, 55 - h - 1, 1.3, 3, ["#5a3418", "#8a5428", "#b87c3c"]); }, "#24421c");
    }
    // 推進器の籠
    const cx = 18, cy = 29 + bob;
    layer(() => { seg(cx, cy + 10, cx - 3, cy + 20, 1.5, 1.5, METAL); seg(cx, cy + 10, cx + 7, cy + 20, 1.5, 1.5, METAL); });
    layer(() => { ell(cx, cy, 10, 16, METAL.slice(0, 4)); });
    ell(cx, cy, 8, 14, "#232840");
    for (let k = 0; k < 3; k++) {
      const a = f * TAU / 16 + k * TAU / 3;
      const ex = cx + Math.cos(a) * 6.5, ey = cy + Math.sin(a) * 12.5;
      seg(cx, cy, ex, ey, 1, 2.2, ["#8a5a24", "#d8a050", "#fff0b0"]);
    }
    for (let a = 0; a < 64; a++) px(cx + Math.cos(a / 64 * TAU) * 5, cy + Math.sin(a / 64 * TAU) * 8, "#646c8c");
    line(cx - 8, cy, cx + 8, cy, "#98a0bc"); line(cx, cy - 14, cx, cy + 14, "#98a0bc");
    layer(() => { ell(cx, cy, 2.4, 2.4, METAL); });
    layer(() => { poly([[cx - 2, cy - 15 ], [cx - 10, cy - 12], [cx - 11, cy - 2], [cx - 7, cy - 8]], ["#7a1220", "#c22a30", "#f4584a"]); });
    // 座席と操縦者
    layer(() => { seg(36, 33 + bob, 36, 48 + bob, 1.5, 1.5, METAL); seg(40, 40 + bob, 34, 49 + bob, 1.2, 1.2, METAL); });
    layer(() => { rect(30, 36 + bob, 11, 3, METAL); rect(30, 28 + bob, 3, 9, ["#7a1220", "#c22a30", "#f4584a"]); });
    layer(() => { seg(37, 36 + bob, 44, 39 + bob, 2.5, 2, ["#23305a", "#35488a", "#5068b4"]); seg(44, 39 + bob, 45, 46 + bob, 2, 1.8, ["#23305a", "#35488a", "#5068b4"]); });
    layer(() => { poly([[33, 27 + bob], [40, 26 + bob], [42, 37 + bob], [33, 37 + bob]], ["#a84a12", "#e8761c", "#ffa630", "#ffd070"]); });
    layer(() => { ell(38, 21 + bob, 4.8, 5, ["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"]); });
    layer(() => { ell(37, 17.5 + bob, 6, 3, ["#8a6a2a", "#c89c44", "#f0cc70", "#fff0a8"]); seg(39, 19 + bob, 45, 19 + bob, 1, 1, "#c89c44"); });
    px(40, 22 + bob, K); px(41, 22 + bob, K);
    layer(() => { seg(39, 29 + bob, 45, 34 + bob, 2, 1.5, ["#a84a12", "#e8761c", "#ffa630"]); seg(46, 34 + bob, 49, 27 + bob, 0.8, 0.8, METAL); });
    // 船体
    layer(() => {
      poly([[9, 47 + bob], [52, 47 + bob], [62, 44 + bob], [58, 53 + bob], [50, 58 + bob], [13, 58 + bob]], HULL);
    });
    layer(() => { poly([[9, 46 + bob], [52, 46 + bob], [63, 42 + bob], [61, 46 + bob], [52, 50 + bob], [10, 50 + bob]], METAL.slice(1)); });
    line(14, 54 + bob, 52, 54 + bob, "#f4d35a"); line(14, 55 + bob, 51, 55 + bob, "#c89c2c");
    // 水面と水しぶき
    layer(() => {
      scan(8, 56, 61, 62, (x, y) => {
        const s = 58 + Math.sin(x * 0.5 + f / N * TAU * 6);
        if (y < s || y > 62 - (x < 10 || x > 59 ? 1 : 0)) return null;
        return y < s + 1 ? "#d8fbff" : (x + f * 3 + y * 5) % 14 < 4 ? "#62c8e4" : "#2684b8";
      });
    }, "#104870");
    for (let k = 0; k < 24; k++) {
      const u = ((f + k * 5) % 16) / 16;
      const x = 16 - u * (6 + k % 7), y = 57 - Math.sin(u * Math.PI) * (3 + (k * 5) % 10);
      if (x > 3) { if (k % 4 === 0) disc(x, y, 1.1, "#d8fbff"); else fx(x, y, k % 2 ? "#ffffff" : "#8ae0f4"); }
    }
    for (let k = 0; k < 6; k++) fx(58 + (k + f) % 5, 56 - (k * 3 + f) % 5, "#d8fbff");
    for (let k = 0; k < 4; k++) {
      const x = 8 + ((k * 7 + 40 - f * 2) % 20 + 20) % 20, y = 7 + k * 5;
      if (x < 14) line(x - 3, y + 6, x + 1, y + 6, "#e8f4ff", fx);
    }
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 8) % 24) / 24;
      line(56 - u * 6 + k * 2, 36 - Math.sin(u * Math.PI) * 14, 58 - u * 6 + k * 2, 35 - Math.sin(u * Math.PI) * 14, "#a8c850", fx);
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return airboat_16bit;
},
function(){
const turf_house_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const TURF = ["#1e4a1e", "#2f7028", "#4a9a30", "#70c23c", "#a8e458", "#e0fa90"];
  const PLANK = ["#4a2714", "#6e3c1c", "#96582a", "#bd7c3c", "#dda45a"];
  function scene(f) {
    const p = f / N, sw = Math.sin(p * TAU * 2);
    // 煙突と煙
    layer(() => { rect(45, 15, 7, 17, ["#4a4a5c", "#6e6e82", "#9a9aae", "#c4c4d4"]); rect(44, 13, 9, 3, ["#4a4a5c", "#6e6e82", "#9a9aae", "#c4c4d4"]); });
    // 壁
    layer(() => { poly([[13, 58], [13, 42], [34, 17], [55, 42], [55, 58]], (x, y) => (x % 6 === 0 ? PLANK[1] : x % 6 === 1 ? PLANK[4] : x > 46 ? PLANK[2] : PLANK[3])); });
    line(13, 42, 55, 42, PLANK[0]); line(13, 43, 55, 43, PLANK[4]);
    // 扉と丸窓
    layer(() => { rect(28, 46, 13, 13, PLANK.slice(0, 3)); ell(34, 46, 6, 4, PLANK.slice(0, 3)); });
    line(31, 44, 31, 58, PLANK[0]); line(37, 44, 37, 58, PLANK[0]);
    px(38, 52, "#ffe36b"); px(38, 53, "#c9861c");
    layer(() => { ell(34, 32, 4.5, 4.5, PLANK.slice(2)); ell(34, 32, 2.8, 2.8, ["#e8901c", "#ffc83a", "#fff09a"]); });
    line(34, 29, 34, 35, PLANK[1]); line(31, 32, 37, 32, PLANK[1]);
    for (const x of [16, 45]) {
      layer(() => { rect(x, 46, 8, 7, PLANK.slice(1)); rect(x + 1, 47, 6, 5, ["#e8901c", "#ffc83a", "#fff09a"]); });
      line(x + 4, 47, x + 4, 51, PLANK[1]); line(x + 1, 49, x + 6, 49, PLANK[1]);
    }
    // 草屋根
    const roof = (side) => {
      layer(() => {
        const e = 34 + side * 25;
        poly([[34, 7], [e, 41], [e - side * 3, 48], [34, 18]], (x, y, v) => {
          const n = (x * 7 + y * 13) % 11;
          const b = side < 0 ? 3 : 2;
          return TURF[n < 2 ? b + 1 : n > 8 ? b - 1 : b];
        });
        for (let k = 0; k <= 11; k++) {
          const u = k / 11, x = 34 + side * u * 24, y = 8 + u * 33;
          const s = Math.round(sw * (k % 2 ? 1 : 0.5) + Math.sin(p * TAU * 3 + k) * 0.6);
          line(x, y, x + s + side, y - 4 - (k % 3), TURF[4]);
          line(x + 1, y, x + 1 + s + side * 2, y - 2, TURF[3]);
          ell(x - side * 2, y + 9 - u * 3, 2.2, 1.8 + (k % 3) * 0.5, TURF.slice(1, 4));
        }
      }, "#14301a");
    };
    roof(-1); roof(1);
    // 花
    const flowers = [[15, 34, "#ff6a8a"], [22, 26, "#ffffff"], [29, 16, "#ffe36b"], [41, 17, "#ff9ad0"], [48, 29, "#ffffff"], [53, 37, "#ffe36b"], [23, 35, "#c49aff"], [44, 27, "#ff6a8a"]];
    flowers.forEach((q, k) => {
      const x = q[0] + Math.round(Math.sin(p * TAU * 2 + k)), y = q[1];
      layer(() => { px(x - 1, y, q[2]); px(x + 1, y, q[2]); px(x, y - 1, q[2]); px(x, y + 1, q[2]); px(x, y, k % 3 === 2 ? "#e8761c" : "#ffd23a"); }, TURF[0]);
    });
    // 地面
    layer(() => { ell(34, 59.5, 25, 3, TURF); });
    for (let x = 11; x < 60; x += 4) if (x < 27 || x > 42) line(x, 58, x + Math.round(sw), 55 - (x % 3), TURF[4]);
    // 煙
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const x = 49 + Math.sin(u * TAU * 1.3) * 4 + u * 6, y = 11 - u * 7;
      const r = 1.4 + Math.sin(u * Math.PI) * 2;
      disc(x, y + 0.5, r, "#9a9ab4"); disc(x - 0.3, y, r - 0.7, "#e4e4f0");
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return turf_house_16bit;
},
function(){
const markhor_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const FUR = ["#4e3a30", "#7a604c", "#a88c70", "#d0b896", "#eee0c4", "#fffaf0"];
  const HORN = ["#3a2418", "#66442a", "#96704a", "#c8a470"];
  const RK = ["#2a2c3c", "#454a60", "#666e86", "#8e98ac", "#bcc6d4"];
  function scene(f) {
    const p = f / N, up = Math.round((Math.sin(p * TAU) + 1) * 1.2), w = Math.sin(p * TAU * 3);
    layer(() => { poly([[5, 62], [9, 55], [18, 52], [31, 53], [42, 50], [55, 51], [62, 62]], RK); });
    poly([[10, 56], [18, 53], [30, 54], [25, 57]], RK.slice(2));
    poly([[36, 53], [43, 51], [54, 52], [50, 55]], RK.slice(2));
    line(33, 55, 36, 61, RK[0]); line(20, 57, 17, 61, RK[0]);
    // 奥の脚と尾
    layer(() => { seg(22, 42, 24, 52, 2.4, 1.6, FUR.slice(0, 3)); seg(40, 42, 39, 51, 2.4, 1.6, FUR.slice(0, 3)); });
    layer(() => { path([[14, 34], [9, 31 - w], [8, 26 - w]], 2.5, 1, FUR.slice(1, 4)); });
    // 奥の角
    const hy = 28 - up;
    const horn = (bx, by, ex, ey, ramp) => {
      layer(() => {
        for (let i = 0; i <= 22; i++) {
          const u = i / 22;
          const x = bx + (ex - bx) * u + Math.sin(u * TAU * 2.5) * 3.2 * (1 - u * 0.5);
          const y = by + (ey - by) * u;
          ell(x, y, 2.9 - u * 1.9, 2.3 - u * 1.3, i % 4 === 0 ? ramp.slice(0, 2) : ramp);
        }
      });
    };
    horn(50, hy - 5, 57, 6, HORN.slice(0, 3));
    // 胴
    layer(() => { ell(27, 39, 15, 9.5, FUR); });
    layer(() => { ell(17, 40, 6, 8, FUR); seg(17, 43, 14, 49, 2.8, 2, FUR); seg(14, 49, 16, 54, 1.8, 1.6, FUR); ell(17, 55, 2.5, 1.8, HORN.slice(0, 2)); });
    // 首
    layer(() => { seg(35, 39, 46, hy + 3, 8, 5.5, FUR); });
    layer(() => { seg(34, 43, 34, 53, 2.8, 1.7, FUR); ell(35, 54, 2.5, 1.8, HORN.slice(0, 2)); });
    layer(() => { seg(41, 41, 45, 45, 3, 2, FUR); seg(45, 45, 45, 50, 1.8, 1.6, FUR); ell(46, 51, 2.5, 1.8, HORN.slice(0, 2)); });
    // 胸毛
    layer(() => {
      for (let k = 0; k < 7; k++) {
        const x = 37 + k * 1.8, y = 40 - k * 1.2;
        path([[x, y - up * k / 7], [x + 1 - w, y + 6], [x - w * 2 - 1, y + 12 - (k % 2) * 3]], 2, 0.6, FUR.slice(2));
      }
    });
    // ひげ
    layer(() => {
      for (let k = 0; k < 3; k++) path([[52 + k * 2, hy + 8], [52 + k * 2 - w, hy + 14], [50 + k * 2 - w * 2.5, hy + 20 - k * 2]], 1.8, 0.5, FUR.slice(3));
    });
    // 頭
    layer(() => { ell(49, hy, 6.5, 6.5, FUR); seg(50, hy + 1, 57, hy + 6, 4.5, 2.8, FUR); });
    layer(() => { ell(57, hy + 6, 2.8, 2.4, FUR.slice(0, 3)); });
    px(58, hy + 5, K);
    horn(46, hy - 5, 37, 5, HORN);
    layer(() => { poly([[45, hy - 2], [36, hy - 1], [34, hy + 2], [43, hy + 3]], FUR.slice(1, 5)); });
    line(37, hy + 1, 42, hy + 1, "#c4807a");
    layer(() => { ell(51, hy - 1, 2.2, 2, ["#e8a01c", "#ffd23a", "#fff09a"]); });
    rect(50, hy - 1, 3, 1, K);
    line(48, hy - 4, 53, hy - 3, FUR[0]);
    // 風
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % 24) / 24;
      const x = 20 - u * 14, y = 14 + k * 7 + (k === 2 ? 1 : 0);
      line(x, y, x + 5 * Math.sin(u * Math.PI), y, "#cfe4ff", fx);
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return markhor_16bit;
},
function(){
const sharps_box_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const YEL = ["#8a5a08", "#c48c0c", "#eeb818", "#ffd93c", "#fff08c"];
  const CRIM = ["#5c0a18", "#94141e", "#cc2428", "#f04a3c", "#ff8a70"];
  function scene(f) {
    const t = (f + 6) % 24;
    const lid = t < 3 ? 1 : t < 14 ? 1 - ease(2, 6, t) * 0 : 1;
    const open = t < 15 ? 1 : 1 - ease(15, 18, t) + ease(22, 24, t);
    // 本体
    layer(() => { poly([[49, 32], [58, 28], [55, 57], [46, 62]], YEL.slice(0, 3)); });
    layer(() => { poly([[11, 32], [49, 32], [46, 62], [14, 62]], (x, y) => (x < 17 ? YEL[4] : x < 36 ? YEL[3] : x < 43 ? YEL[2] : YEL[1])); });
    layer(() => { rect(19, 41, 23, 15, ["#b8bccc", "#e4e8f2", "#ffffff"]); });
    // 感染性の印(三つ輪)
    const ring = (x, y) => { for (let a = 0; a < 24; a++) px(x + Math.cos(a / 24 * TAU) * 3.4, y + Math.sin(a / 24 * TAU) * 3.4, "#c4202c"); };
    ring(30, 45); ring(27, 50); ring(33, 50);
    ell(30, 48.5, 1.4, 1.4, "#5c0a18");
    // ふた
    layer(() => { poly([[9, 29], [50, 29], [59, 24], [59, 29], [50, 35], [9, 35]], CRIM.slice(1, 4)); });
    layer(() => { poly([[9, 29], [19, 23], [59, 23], [50, 29]], CRIM.slice(2)); });
    layer(() => { ell(34, 26, 11, 2.6, "#22040c"); });
    // 回転ぶた
    const h = Math.round(open * 7);
    if (h > 1) {
      layer(() => { poly([[23, 26], [45, 26], [48, 26 - h], [26, 26 - h]], CRIM.slice(1)); });
      line(28, 27 - h, 45, 27 - h, CRIM[4]);
    } else {
      layer(() => { ell(34, 26, 11, 2.6, CRIM.slice(2)); });
    }
    // 針
    if (t < 14) {
      const u = t / 14, y = 4 + u * u * 30, x = 30 + u * 3;
      scan(x - 6, y - 8, x + 6, y + 14, () => null);
      layer(() => {
        const cut = (a, b) => Math.min(b, 25) >= a;
        if (cut(y, y + 2)) rect(x - 3, y, 7, 2, ["#8a90a8", "#d0d6e8"]);
        if (cut(y + 2, y + 10)) rect(x - 2, y + 2, 5, Math.min(9, 25 - y - 2), ["#5aa8c8", "#a8e4f4", "#ecfcff"]);
        if (cut(y + 11, y + 12)) rect(x - 1, y + 11, 3, Math.min(2, 25 - y - 11), ["#e8761c", "#ffb050"]);
        if (cut(y + 13, y + 16)) line(x, y + 13, x, Math.min(25, y + 17), "#c8cee0");
      });
      for (let k = 0; k < 3; k++) if (t > 3 && y < 24) px(x - 1, y + 3 + k * 2.5, "#2a6a8a");
      if (t > 3 && t < 11) { line(x - 6, y - 2, x - 6, y + 4, "#e8f4ff", fx); line(x + 6, y, x + 6, y + 6, "#e8f4ff", fx); }
    }
    if (t >= 18 && t < 22) {
      spark(52, 19, t - 16, "#ffffff", "#ffe36b");
      spark(17, 18, 2, "#ffffff", "#ffe36b");
      for (const s of [-1, 1]) { line(34 + s * 15, 22, 34 + s * 19, 19, "#ffd23a", fx); }
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sharps_box_16bit;
},
function(){
const night_light_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const PLATE = ["#7c80a0", "#aab0ca", "#d4d8ea", "#f0f2fa", "#ffffff"];
  function scene(f) {
    const p = f / N;
    const glow = 1 - (ease(0.6, 0.72, (p + 0.25) % 1) - ease(0.86, 0.98, (p + 0.25) % 1));
    // コンセント板
    layer(() => { rect(18, 39, 32, 22, PLATE); });
    rect(19, 40, 30, 1, PLATE[4]); rect(19, 59, 30, 1, PLATE[0]);
    layer(() => { rect(25, 49, 18, 9, PLATE.slice(1, 4)); });
    rect(29, 51, 2, 5, "#2a2c44"); rect(37, 51, 2, 5, "#2a2c44");
    px(22, 43, PLATE[0]); px(45, 43, PLATE[0]); px(22, 56, PLATE[0]); px(45, 56, PLATE[0]);
    // 差し込み部
    layer(() => { rect(26, 40, 16, 9, PLATE.slice(0, 4)); });
    rect(29, 43, 10, 1, PLATE[0]); rect(29, 45, 10, 1, PLATE[0]);
    // 月
    const on = glow > 0.6, half = glow > 0.2;
    const M = on ? ["#d8901c", "#f8bc2c", "#ffdc4c", "#fff28c", "#fffbd8"] : half ? ["#9a7430", "#c09a40", "#dcbc5c", "#f0da8c", "#fbf0c0"] : ["#4a4c6c", "#64688a", "#8286a6", "#a4a8c4", "#c8cce0"];
    layer(() => {
      scan(15, 7, 49, 41, (x, y) => {
        const d = Math.hypot(x - 32, y - 24), e = Math.hypot(x - 42, y - 19);
        if (d > 16.5 || e < 13) return null;
        const v = (16.5 - d) < 2 ? (x + y < 56 ? 3 : 1) : e < 15 ? 4 : d < 12 && x < 28 ? 3 : 2;
        return M[v];
      });
    }, on ? "#7a4210" : K);
    ell(22, 29, 1.8, 1.8, M[1]); ell(27, 36, 1.5, 1.2, M[1]); ell(21, 20, 1, 1, M[1]);
    // 寝顔
    line(20, 24, 21, 25, "#6a3a14"); line(21, 25, 24, 24, "#6a3a14");
    px(25, 30, "#6a3a14"); px(26, 31, "#6a3a14"); px(27, 30, "#6a3a14");
    if (on) { px(20, 28, "#ff9a6a"); px(21, 28, "#ff9a6a"); }
    // 光の輪(輪郭線の外だけに敷く)
    if (glow > 0.2) {
      const r = 19 + glow * 3 + Math.sin(p * TAU * 4);
      for (let y = 6; y < 52; y++) {
        for (let x = 7; x < 60; x++) {
          const i = y * S + x, d = Math.hypot(x - 33, y - 28);
          if (d > r || base[i] || base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) continue;
          if (d > r - 3) { if (x % 2 === 0 && y % 2 === 0) fx(x, y, "#e8b43c"); }
          else if (d > r - 6) { if ((x + y) % 2 === 0) fx(x, y, "#f8c848"); }
          else if ((x + y) % 2 === 0) fx(x, y, "#ffdc5c");
        }
      }
    }
    // 星の粒
    const stars = [[46, 14, 0], [54, 28, 7], [49, 37, 13], [13, 11, 19], [9, 34, 4], [39, 7, 10], [56, 47, 16], [11, 50, 22]];
    for (const s of stars) {
      const t = (f + s[2]) % 24, r = [0, 1, 2, 3, 2, 1][Math.floor(t / 2)] || 0;
      if (t < 12 && glow > 0.4) spark(s[0], s[1], r, "#fffbd8", "#ffc83a");
      else fx(s[0], s[1], "#c9922c");
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return night_light_16bit;
},
function(){
const shrink_light_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const VIO = ["#2c0c5c", "#4c1c94", "#7434cc", "#a864f4", "#d4a8ff", "#f8ecff"];
  function scene(f) {
    const t = (f + 4) % 24, u = t / 24;
    const cx = 33.5, cy = 33.5;
    // 同心の輪
    for (let k = 0; k < 3; k++) {
      const v = (u + k / 3) % 1, r = 28 - v * 22;
      const th = 2.4 - v;
      layer(() => {
        for (let a = 0; a < 180; a++) {
          const q = a / 180 * TAU;
          if (Math.floor((a + k * 20 + f * 3) / 15) % 4 === 0) continue;
          for (let w = 0; w < th; w++) px(cx + Math.cos(q) * (r - w), cy + Math.sin(q) * (r - w), w === 0 ? VIO[4] : VIO[2]);
        }
      }, VIO[0]);
    }
    // 内向きの矢じり
    const inward = ease(0, 0.8, u);
    for (let k = 0; k < 8; k++) {
      const q = k / 8 * TAU + Math.PI / 8 * 0;
      const r = 27.5 - inward * 12 - (k % 2) * 1.5;
      const c = Math.cos(q), s = Math.sin(q);
      const pt = (d, side) => [cx + c * d - s * side, cy + s * d + c * side];
      layer(() => {
        poly([pt(r - 7, 0), pt(r + 1, -5.5), pt(r - 2, 0), pt(r + 1, 5.5)], [VIO[2], VIO[3], VIO[4], VIO[5]]);
      }, VIO[0]);
      line(pt(r + 2.5, 0)[0], pt(r + 2.5, 0)[1], pt(Math.min(30, r + 6), 0)[0], pt(Math.min(30, r + 6), 0)[1], VIO[3], fx);
    }
    // 光の球
    const rad = t < 18 ? 11 - ease(0, 17, t) * 9 : t < 21 ? 1.2 : 1.2 + (t - 20) * 3.2;
    if (rad > 2) {
      layer(() => {
        ell(cx, cy, rad + 1.5, rad + 1.5, VIO.slice(1, 4));
        ell(cx - 0.3, cy - 0.3, rad * 0.75, rad * 0.75, VIO.slice(3));
        ell(cx - rad * 0.25, cy - rad * 0.25, rad * 0.35, rad * 0.35, "#ffffff");
      }, VIO[0]);
    } else {
      disc(cx, cy, 2, VIO[4]); disc(cx, cy, 1, "#ffffff");
    }
    if (t >= 17 && t < 21) {
      spark(34, 34, [6, 9, 7, 4][t - 17], "#ffffff", "#d4a8ff");
      for (const a of [1, 3, 5, 7]) {
        const q = a / 8 * TAU, d = 4 + (t - 17) * 2.5;
        disc(cx + Math.cos(q) * d, cy + Math.sin(q) * d, 1, VIO[5]);
      }
    }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shrink_light_16bit;
},
function(){
const bleeding_heart_16bit = (() => {
  const S = 68, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const base = new Array(S * S), over = new Array(S * S), post = [], rgb = {};
  let g = base;

  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function ease(a, b, v) { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function pick(c, v, x, y) {
    if (typeof c === "string") return c;
    if (typeof c === "function") return c(x, y, v);
    return c[clamp(Math.floor(v * c.length), 0, c.length - 1)];
  }
  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 1 && y > 1 && x < S - 2 && y < S - 2) g[y * S + x] = c;
  }
  function scan(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) px(x, y, c);
      }
    }
  }
  // 球面陰影の楕円
  function ell(cx, cy, rx, ry, c) {
    scan(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return pick(c, 0.14 + 0.85 * (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)), x, y);
    });
  }
  // 左上光源の多角形
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    const a = Math.min(...xs), b = Math.min(...ys), e = Math.max(...xs), h = Math.max(...ys);
    scan(a, b, e, h, (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? pick(c, 1 - 0.45 * (x - a) / (e - a || 1) - 0.55 * (y - b) / (h - b || 1), x, y) : null;
    });
  }
  function rect(x, y, w, h, c) {
    scan(x, y, x + w - 1, y + h - 1, (i, j) =>
      (i >= x - 0.5 && i < x + w - 0.5 && j >= y - 0.5 && j < y + h - 0.5)
        ? pick(c, 1 - 0.45 * (i - x) / w - 0.55 * (j - y) / h, i, j) : null);
  }
  // 太さが変わる丸棒
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L = dx * dx + dy * dy || 1;
    scan(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      const t = clamp(((x - x0) * dx + (y - y0) * dy) / L, 0, 1);
      const ox = x - x0 - t * dx, oy = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (ox * ox + oy * oy > r * r + 0.15) return null;
      return pick(c, 0.5 + (-0.55 * ox - 0.75 * oy) / (r + 0.3) * 0.6, x, y);
    });
  }
  function path(pts, r0, r1, c) {
    const n = pts.length - 1;
    for (let i = 0; i < n; i++) {
      seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c, put) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) (put || px)(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとの輪郭線つきレイヤー
  function layer(fn, edge) {
    over.fill(null);
    g = over; fn(); g = base;
    for (let i = 0; i < S * S; i++) {
      if (over[i]) base[i] = over[i];
      else if (base[i] && (over[i - 1] || over[i + 1] || over[i - S] || over[i + S])) base[i] = edge || K;
    }
  }
  // 輪郭処理の後に重ねる光や粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push(x, y, c);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      fx(x - k, y, col); fx(x + k, y, col); fx(x, y - k, col); fx(x, y + k, col);
    }
  }
  function disc(x, y, r, c) {
    for (let j = Math.floor(y - r); j <= Math.ceil(y + r); j++) {
      for (let i = Math.floor(x - r); i <= Math.ceil(x + r); i++) {
        if ((i - x) * (i - x) + (j - y) * (j - y) <= r * r) fx(i, j, c);
      }
    }
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      let p = rgb[c];
      if (!p) { const n = parseInt(c.slice(1), 16); p = rgb[c] = [n >> 16, (n >> 8) & 255, n & 255]; }
      const o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let i = 0; i < S * S; i++) {
      if (base[i]) set(i, base[i]);
      else if (base[i - 1] || base[i + 1] || base[i - S] || base[i + S]) set(i, K);
    }
    for (let i = 0; i < post.length; i += 3) set(post[i + 1] * S + post[i], post[i + 2]);
    ctx.putImageData(img, 0, 0);
  }

  const STEM = ["#1c4a24", "#2c6c30", "#46943a", "#72bc4a", "#a8e070"];
  const PINK = ["#8a1448", "#c02868", "#ec4c8c", "#ff80b0", "#ffc0d8"];
  function scene(f) {
    const p = f / N, sway = Math.sin(p * TAU);
    const stem = [[9, 62], [10, 46], [13, 31], [20, 20], [30, 14], [42, 13], [52, 17], [59, 26]];
    // 葉
    const leaf = (x, y, a, len) => {
      const c = Math.cos(a), s = Math.sin(a);
      const pt = (d, w) => [x + c * d - s * w, y + s * d + c * w];
      layer(() => {
        poly([pt(0, 0), pt(len * 0.3, -5), pt(len * 0.55, -3), pt(len * 0.75, -5), pt(len, 0), pt(len * 0.7, 4), pt(len * 0.5, 2), pt(len * 0.25, 4)], STEM.slice(1));
      }, "#123018");
      line(x, y, pt(len - 2, 0)[0], pt(len - 2, 0)[1], STEM[1]);
    };
    leaf(10, 55, -0.35 + sway * 0.05, 24);
    leaf(10, 46, -0.9 - sway * 0.05, 14);
    leaf(10, 60, -0.05, 27);
    leaf(12, 39, 0.25 + sway * 0.05, 17);
    layer(() => { path(stem, 1.8, 0.8, STEM.slice(1)); }, "#123018");
    // 花
    const blooms = [[19, 22, 7.5, 0], [31, 14, 7, 1], [43, 14, 6, 2], [53, 18, 5, 3]];
    for (const b of blooms) {
      const a = Math.sin(p * TAU * 2 - b[3] * 0.8) * 0.28;
      const len = 6 + (3 - b[3]) * 0.3, r = b[2];
      const x = b[0] + Math.sin(a) * len, y = b[1] + Math.cos(a) * len;
      const at = (dx, dy) => [x + dx * Math.cos(a) + dy * Math.sin(a), y - dx * Math.sin(a) + dy * Math.cos(a)];
      line(b[0], b[1], x, y, STEM[2]);
      const tip = at(0, r * 1.7), drop = at(0, r * 2.25);
      layer(() => {
        const d = at(0, r * 1.5);
        seg(tip[0], tip[1] - 2, drop[0], drop[1], 0.8, r * 0.22 + 0.4, ["#b0b8d8", "#e4ecff", "#ffffff"]);
      }, "#5a2450");
      layer(() => {
        const l = at(-r * 0.42, r * 0.35), rr = at(r * 0.42, r * 0.35);
        ell(l[0], l[1], r * 0.62, r * 0.66, PINK.slice(1));
        ell(rr[0], rr[1], r * 0.62, r * 0.66, PINK.slice(0, 4));
        poly([at(-r, r * 0.45), at(r, r * 0.45), at(0.6, r * 1.6), at(-0.6, r * 1.6)], (i, j) => (i < x ? PINK[2] : PINK[1]));
      }, "#4a0a2c");
      const h = at(-r * 0.55, r * 0.15), n = at(0, -r * 0.2), m = at(0, r * 0.6);
      px(h[0], h[1], PINK[4]); px(h[0] + 1, h[1] - 1, "#ffffff");
      line(n[0], n[1], m[0], m[1], PINK[0]);
      const s1 = at(-r * 0.75, r * 1.4), s2 = at(r * 0.75, r * 1.4), s0 = at(0, r * 1.45);
      layer(() => { line(s0[0], s0[1], s1[0], s1[1], "#ff80b0"); line(s0[0], s0[1], s2[0], s2[1], "#ec4c8c"); }, "#4a0a2c");
    }
    for (let k = 0; k < 5; k++) {
      const u = ((f + k * 10) % N) / N;
      const x = 24 + k * 8 + Math.sin(u * TAU * 2) * 2, y = 38 + u * 22;
      if (k % 2 === 0) { fx(x, y, "#ff80b0"); fx(x + 1, y, "#ffc0d8"); }
    }
    if (f % 24 < 6) spark(55, 7, 2, "#ffffff", "#ffc0d8");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bleeding_heart_16bit;
}
]);
