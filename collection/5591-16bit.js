window.pixelBatch("5591-16bit",[
function(){
const incline_cart_16bit = (() => {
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

  const PLY = ["#5a3414", "#8a5422", "#ba7a34", "#e0a454", "#f8cc84"];
  function scene(f) {
    const t = (f + 33) % N;
    const x0 = 9, y0 = 23, x1 = 58, y1 = 52;
    const len = Math.hypot(x1 - x0, y1 - y0), c = (x1 - x0) / len, s = (y1 - y0) / len;
    const at = (d, h) => [x0 + c * d + s * h, y0 + s * d - c * h];
    // 支えと床
    layer(() => { poly([[11, 27], [21, 33], [21, 58], [11, 58]], PLY.slice(0, 3)); });
    line(13, 30, 19, 56, PLY[0]); line(19, 35, 13, 56, PLY[0]);
    layer(() => { rect(8, 57, 53, 5, ["#3a3f58", "#646c8c", "#98a0bc", "#ccd2e6"]); });
    // 斜面
    layer(() => { poly([at(-1, 0), at(len + 1, 0), at(len + 1, -7), at(-1, -7)], PLY.slice(1)); });
    line(at(0, -1)[0], at(0, -1)[1], at(len, -1)[0], at(len, -1)[1], PLY[4]);
    line(at(0, -6)[0], at(0, -6)[1], at(len, -6)[0], at(len, -6)[1], PLY[1]);
    const u = clamp(t / 36, 0, 1);
    const dist = 9 + u * u * (len - 19);
    // 記録の点(板の側面に残る)
    for (let k = 0; k <= 5; k++) {
      const uk = k / 6;
      if (t >= uk * 36) {
        const q = at(9 + uk * uk * (len - 19), -3.2);
        layer(() => { ell(q[0], q[1], 1.6, 1.6, ["#1a48a0", "#3484e8", "#a8d8ff"]); }, "#101c48");
      }
    }
    // 台車
    const fade = t >= 44;
    const d = fade ? 9 : dist;
    if (!fade || t % 2 === 0) {
      layer(() => { poly([at(d - 9, 4), at(d + 9, 4), at(d + 9, 11), at(d - 9, 11)], ["#8a101c", "#c8242c", "#f0483c", "#ff8a70"]); });
      layer(() => { poly([at(d - 6, 11), at(d + 2, 11), at(d + 1, 15), at(d - 5, 15)], ["#8a5a08", "#eeb818", "#ffe060"]); });
      line(at(d - 8, 9)[0], at(d - 8, 9)[1], at(d + 8, 9)[0], at(d + 8, 9)[1], "#ffb0a0");
      for (const w of [-6, 6]) {
        const q = at(d + w, 3.5);
        layer(() => { ell(q[0], q[1], 3.6, 3.6, ["#181824", "#2c2c40", "#4a4a64"]); });
        ell(q[0], q[1], 1.4, 1.4, "#ccd2e6");
        const a = d / 3.6;
        px(q[0] + Math.cos(a) * 2.4, q[1] + Math.sin(a) * 2.4, "#ffffff");
      }
      if (t > 14 && t < 44) {
        for (let k = 0; k < 3; k++) {
          const l = 3 + u * 6 - k, a = at(d - 11, 6 + k * 3), b = at(d - 11 - l, 6 + k * 3);
          line(a[0], a[1], b[0], b[1], "#8ab8e8", fx);
        }
      }
    }
    if (t >= 36 && t < 42) { const q = at(len - 2, 8); spark(Math.min(59, q[0]), q[1], 3 - ((t - 36) >> 1), "#ffffff", "#ffe36b"); }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return incline_cart_16bit;
},
function(){
const vyshyvanka_shirt_16bit = (() => {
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

  const LINEN = ["#8c7458", "#c4ac88", "#e6d4ae", "#f8ecce", "#fffaea"];
  const RD = "#c4182c", BK = "#1c1420";
  function scene(f) {
    const p = f / N, sway = Math.sin(p * TAU * 2);
    const t = (f + 36) % N;
    // 袖
    layer(() => { poly([[21, 12], [11, 20], [5, 49], [15, 52], [23, 29]], LINEN.slice(1)); });
    layer(() => { poly([[47, 12], [57, 20], [63, 49], [53, 52], [45, 29]], LINEN.slice(0, 4)); });
    // 身頃
    layer(() => { poly([[21, 11], [28, 8], [40, 8], [47, 11], [46, 30], [49, 61], [19, 61], [22, 30]], (x, y, v) => (x < 25 ? LINEN[4] : x > 43 ? LINEN[2] : LINEN[3])); });
    for (const x of [26, 42]) line(x, 46, x + (x < 34 ? -2 : 2), 59, LINEN[1]);
    line(23, 31, 25, 36, LINEN[2]); line(45, 31, 43, 36, LINEN[2]);
    // 襟ぐり
    layer(() => { poly([[28, 7], [40, 7], [37, 12], [31, 12]], ["#5a4432", "#8c7458"]); });
    // 刺繍(下の段から順に浮かぶ)
    const shown = y => t >= 38 || y >= 60 - t * 1.6;
    const fade = y => shown(y);
    const stitch = (x, y, c) => {
      if (!fade(y)) { px(x, y, LINEN[2]); return; }
      const edge = t < 38 && y < 60 - t * 1.6 + 3;
      px(x, y, edge ? "#ff8a70" : c);
    };
    const motif = ["..r.r..", ".rkrkr.", "rk.r.kr", ".rrkrr.", "rk.r.kr", ".rkrkr.", "..r.r.."];
    const block = (ox, oy, rows) => {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") stitch(ox + i, oy + j, row[i] === "r" ? RD : BK);
      });
    };
    // 胸の立て襟あき
    for (let y = 13; y < 41; y++) { stitch(30, y, RD); stitch(38, y, RD); }
    for (let k = 0; k < 4; k++) block(31, 13 + k * 7, motif);
    // 襟
    for (let x = 25; x <= 43; x++) { if (x > 29 && x < 39) continue; stitch(x, 11 + (x % 2), RD); stitch(x, 13 - (x % 2), BK); }
    // 裾
    for (let x = 21; x <= 47; x++) {
      stitch(x, 54, RD); stitch(x, 59, RD);
      const k = x % 6;
      stitch(x, 55 + (k < 4 ? k : 6 - k), BK);
      stitch(x, 58 - (k < 4 ? k : 6 - k), RD);
    }
    // 肩と袖
    for (const side of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        const cx = 34 + side * (19 + k * 1.3), cy = 23 + k * 6;
        block(Math.round(cx - 3), cy - 3, ["...r...", "..rkr..", ".rk.kr.", "..rkr..", "...r..."]);
      }
      for (let i = -4; i <= 4; i++) {
        const x = 34 + side * 25 + i, y = 45 + Math.round(side * i * -0.3);
        stitch(x, y, RD); stitch(x, y + 3, BK); stitch(x, y + 1 + (i & 1), RD);
      }
    }
    // 結び紐と房
    for (const side of [-1, 1]) {
      const ex = 34 + side * 6 + sway * 2.5, ey = 27 + side * 2;
      layer(() => {
        path([[34, 13], [34 + side * 3 + sway, 20], [ex, ey]], 0.6, 0.6, ["#8a101c", "#d8242c"]);
        poly([[ex - 1, ey], [ex + 1, ey], [ex + 3 + sway * 0.5, ey + 7], [ex - 3 + sway * 0.5, ey + 7]], ["#7a0c18", "#c4182c", "#f0483c"]);
      }, "#3a0610");
      px(ex, ey + 1, "#ffd23a");
    }
    if (t >= 38 && t < 46) { spark(10, 10, 2, "#ffffff", "#ffe36b"); spark(58, 57, 1, "#ffffff"); }
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return vyshyvanka_shirt_16bit;
},
function(){
const overheat_gauge_16bit = (() => {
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

  const STEEL = ["#1c1e2e", "#343850", "#545a78", "#8890ac", "#c4cce0", "#f4f8ff"];
  function scene(f) {
    const t = (f + 20) % N;
    const rise = ease(0, 26, t), cool = ease(34, 47, t);
    const level = clamp(0.12 + rise * 0.88 - cool * 0.88, 0.12, 1);
    const hot = t >= 24 && t < 37;
    const shake = hot ? (f % 2 ? 1 : 0) : 0;
    const x = 24 + shake;
    const tube = (i, ramp) => { const u = (i - x + 9) / 18; return ramp[u < 0.12 ? 1 : u < 0.3 ? 4 : u < 0.55 ? 3 : u < 0.8 ? 2 : 1]; };
    // 銃身
    layer(() => {
      rect(x - 7, 6, 15, 8, i => tube(i, STEEL));
      rect(x - 9, 5, 19, 3, i => tube(i, STEEL));
    });
    layer(() => { rect(x - 9, 13, 19, 40, i => tube(i, STEEL)); });
    layer(() => { rect(x - 11, 52, 23, 5, i => tube(i, STEEL)); });
    layer(() => { rect(x - 8, 57, 17, 6, i => tube(i, STEEL)); });
    ell(x, 6, 4, 1.3, "#0a0a14");
    // 目盛り窓
    layer(() => { rect(x - 5, 15, 11, 36, "#14101e"); });
    const blue = t >= 37;
    const top = Math.round(50 - level * 34);
    for (let y = top; y <= 49; y++) {
      const h = (50 - y) / 34;
      let ramp;
      if (blue) ramp = ["#1c58b8", "#3c9ae8", "#a4e4ff"];
      else if (h > 0.72) ramp = ["#9c1020", "#e42c28", "#ff8a6a"];
      else if (h > 0.45) ramp = ["#b04808", "#f87c14", "#ffc060"];
      else ramp = ["#b88408", "#ffc820", "#fff08c"];
      if (hot && f % 4 < 2) ramp = [ramp[1], ramp[2], "#ffffff"];
      for (let i = x - 4; i <= x + 4; i++) px(i, y, i === x - 3 || i === x - 2 ? ramp[2] : i > x + 1 ? ramp[0] : ramp[1]);
    }
    line(x - 4, top, x + 4, top, blue ? "#e4f8ff" : "#fff8c4");
    for (let y = 18; y <= 46; y += 5) { px(x + 3, y, "#f4f8ff"); px(x + 4, y, "#f4f8ff"); }
    for (const y of [15, 52]) { px(x - 7, y + 1, STEEL[5]); px(x + 7, y + 1, STEEL[1]); }
    // 右側の印
    const blink = hot && f % 6 < 4;
    layer(() => { rect(42, 38, 20, 22, STEEL.slice(1, 3)); });
    rect(44, 40, 16, 18, "#14101e");
    const F = blink ? ["#e4281c", "#ff9a1c", "#fff08c"] : blue ? ["#1c4a78", "#2c6aa0", "#58a0d0"] : ["#4a3040", "#6a4450", "#8a6060"];
    layer(() => { poly([[52, 42], [55, 47], [57, 46], [58, 52], [56, 56], [48, 56], [46, 52], [47, 47], [49, 49]], F[0]); }, "#14101e");
    poly([[52, 47], [55, 52], [54, 55], [50, 55], [49, 52]], F[1]);
    poly([[52, 51], [53, 54], [52, 55], [51, 54]], F[2]);
    // 煙
    const smoke = ease(24, 30, t) - ease(40, 46, t);
    if (smoke > 0.1) {
      for (let k = 0; k < 4; k++) {
        const u = ((f + k * 6) % 24) / 24;
        const sx = 50 + Math.sin(u * TAU + k) * 3 + u * 4, sy = 34 - u * 24;
        const r = (1.5 + u * 4) * smoke;
        layer(() => { ell(sx, sy, r, r * 0.85, u < 0.5 ? ["#54546a", "#7c7c94", "#a8a8bc", "#d4d4e0"] : ["#7c7c94", "#a8a8bc", "#d4d4e0", "#f4f4fc"]); }, "#34344a");
      }
      for (const q of [[9, 12], [38, 9], [10, 27]]) if ((f + q[0]) % 8 < 4) spark(q[0], q[1], 2, "#ffe36b", "#ff6a26");
    } else {
      layer(() => { ell(52, 29, 3, 3, ["#1c4a78", "#3c9ae8", "#c4ecff"]); });
      line(52, 20, 52, 34, "#58b8ff", fx); line(46, 27, 58, 27, "#58b8ff", fx);
      if (blue) { line(48, 23, 56, 31, "#a4e4ff", fx); line(56, 23, 48, 31, "#a4e4ff", fx); spark(12, 12, 2, "#ffffff", "#a4e4ff"); }
      spark(52, 27, 2, "#e4f8ff", "#58b8ff");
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
return overheat_gauge_16bit;
},
function(){
const retiarius_net_16bit = (() => {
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

  const ROPE = ["#6a4420", "#a87838", "#d8ac60", "#f8dc98"];
  const LEAD = ["#2a2c40", "#4c506c", "#7c82a0", "#b4bcd4", "#eef2ff"];
  function scene(f) {
    const p = f / N;
    const open = 0.5 + 0.5 * Math.cos(p * TAU);
    const spin = p * TAU * 1 + Math.sin(p * TAU) * 1.2;
    const R = 10 + open * 16, cx = 34, cy = 33 + (1 - open) * 2;
    const tw = (1 - open) * 2.4;
    const at = (k, u) => {
      const a = k / 10 * TAU + spin + tw * u;
      const sag = 1 + (1 - open) * 0.12 * Math.sin(u * Math.PI * 3 + k);
      return [cx + Math.cos(a) * R * u * sag, cy + Math.sin(a) * R * u * (0.62 + (1 - open) * 0.28) * sag];
    };
    const rope = (a, b, c) => {
      line(a[0], a[1] + 1, b[0], b[1] + 1, ROPE[0], fx);
      line(a[0], a[1], b[0], b[1], c, fx);
    };
    for (let ring = 1; ring <= 4; ring++) {
      const u = ring / 4;
      for (let k = 0; k < 10; k++) {
        const a = at(k, u), b = at(k + 1, u), m = at(k + 0.5, u * 0.92);
        rope(a, m, ring === 4 ? ROPE[3] : ROPE[2]); rope(m, b, ring === 4 ? ROPE[3] : ROPE[2]);
      }
    }
    for (let k = 0; k < 10; k++) {
      for (let j = 0; j < 4; j++) rope(at(k, j / 4), at(k, (j + 1) / 4), ROPE[2]);
    }
    // 引き綱
    const hand = [57, 57];
    const mid = [cx + 14 + Math.sin(p * TAU * 2) * 4, cy + 18];
    rope([cx, cy], mid, ROPE[1]); rope(mid, hand, ROPE[1]);
    disc(cx, cy, 2.6, K); disc(cx, cy, 1.7, ROPE[2]); fx(cx - 1, cy - 1, ROPE[3]);
    // 鉛玉
    const balls = [];
    for (let k = 0; k < 10; k++) balls.push(at(k, 1));
    balls.sort((a, b) => a[1] - b[1]);
    for (const b of balls) {
      disc(b[0], b[1], 3.5, K); disc(b[0], b[1], 2.6, LEAD[1]); disc(b[0] - 0.4, b[1] - 0.4, 1.9, LEAD[2]); disc(b[0] - 0.8, b[1] - 0.8, 1, LEAD[3]);
      fx(b[0] - 1, b[1] - 1, LEAD[4]);
    }
    disc(hand[0], hand[1], 4.5, K); disc(hand[0], hand[1], 3.5, ROPE[1]); disc(hand[0] - 0.5, hand[1] - 0.5, 2, ROPE[2]); disc(hand[0], hand[1], 0.8, K);
    // 回転の風
    if (open > 0.6) {
      for (let k = 0; k < 3; k++) {
        for (let i = 0; i < 9; i++) {
          const a = spin * 1.5 + k * TAU / 3 + i * 0.05;
          fx(cx + Math.cos(a) * 29, cy + Math.sin(a) * 22, i > 5 ? "#e4f0ff" : "#8aa8d8");
        }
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
return retiarius_net_16bit;
},
function(){
const capillary_net_16bit = (() => {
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

  function mix(u) {
    const stops = [["#5c0a18", "#c4202c", "#ff7a6a"], ["#5a0e38", "#b02864", "#f880ac"], ["#3c1460", "#7c34ac", "#c488e8"], ["#1c2070", "#4448c4", "#8c98f8"], ["#0c2c6c", "#1c64c8", "#6cb8ff"]];
    return stops[clamp(Math.floor(u * 5), 0, 4)];
  }
  function scene(f) {
    const col = (x, y, v) => { const r = mix((x - 10) / 48 + ((x + y) % 2) * 0.03); return r[v > 0.68 ? 2 : v > 0.3 ? 1 : 0]; };
    const beat = Math.sin(f / N * TAU * 4) > 0.6 ? 0.3 : 0;
    const routes = [
      [[9, 33], [15, 32], [20, 22], [27, 15], [35, 13], [44, 17], [50, 26], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [21, 33], [27, 29], [34, 32], [42, 36], [49, 33], [53, 33], [59, 33]],
      [[9, 33], [15, 32], [19, 44], [26, 51], [35, 53], [44, 48], [50, 41], [53, 33], [59, 33]]
    ];
    const twigs = [
      [[20, 22], [15, 15], [11, 12]], [[27, 15], [25, 8], [19, 6]], [[35, 13], [40, 7], [47, 6]], [[50, 26], [54, 19], [57, 14]],
      [[19, 44], [14, 49], [11, 54]], [[26, 51], [24, 57], [19, 60]], [[44, 48], [47, 56], [54, 60]], [[50, 41], [54, 46], [57, 52]],
      [[20, 22], [27, 29]], [[35, 13], [37, 23], [34, 32]], [[36, 43], [35, 53]], [[42, 36], [44, 48]], [[27, 29], [26, 40], [19, 44]]
    ];
    layer(() => {
      for (const tw of twigs) path(tw, 0.9, 0.5, col);
      for (const r of routes) {
        for (let i = 0; i < r.length - 1; i++) {
          const w = k => (k === 0 || k === r.length - 1 ? 3 : k === 1 || k === r.length - 2 ? 2.2 + beat : 1.1);
          seg(r[i][0], r[i][1], r[i + 1][0], r[i + 1][1], w(i), w(i + 1), col);
        }
      }
    });
    // 流れる血球
    const along = (r, u) => {
      const n = r.length - 1, i = Math.min(n - 1, Math.floor(u * n)), v = u * n - i;
      return [r[i][0] + (r[i + 1][0] - r[i][0]) * v, r[i][1] + (r[i + 1][1] - r[i][1]) * v];
    };
    routes.forEach((r, j) => {
      for (let k = 0; k < 3; k++) {
        const u = (f / N + k / 3 + j * 0.11) % 1;
        const q = along(r, u), c = mix((q[0] - 10) / 48);
        disc(q[0], q[1], 2.9, K); disc(q[0], q[1], 2, c[2]); disc(q[0] + 0.3, q[1] + 0.3, 1, c[1]);
        fx(q[0] - 1, q[1] - 1, "#ffffff");
      }
    });
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return capillary_net_16bit;
},
function(){
const crokinole_16bit = (() => {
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

  const MAPLE = ["#8a5422", "#b87c36", "#dca454", "#f2c87a", "#ffe4a8"];
  const DARK = ["#2a1008", "#4e2010", "#78361a", "#a45428"];
  function scene(f) {
    const t = (f + 6) % N;
    const cx = 34, cy = 34, k = 0.74;
    const E = (rx, c, dy) => ell(cx, cy + (dy || 0), rx, rx * k, c);
    layer(() => { E(28, DARK, 5); });
    layer(() => { E(28, DARK.slice(1), 0); });
    E(25, "#1c0a06");
    layer(() => { E(23.5, (x, y) => ((x - 34) * (x - 34) + (y - 34) * (y - 34) * 1.6 > 420 ? MAPLE[1] : MAPLE[2]), 0); });
    E(19, "#4e2010"); E(18, MAPLE[3]);
    E(14, "#4e2010"); E(13, MAPLE[2]);
    ell(27, 29, 4, 1.6, MAPLE[4]);
    for (let q = 0; q < 4; q++) {
      const a = q * Math.PI / 2 + Math.PI / 4;
      line(cx + Math.cos(a) * 19, cy + Math.sin(a) * 19 * k, cx + Math.cos(a) * 23, cy + Math.sin(a) * 23 * k, "#4e2010");
    }
    // 中央の穴
    layer(() => { E(4.5, "#14060a"); });
    // 円盤の軌道
    const route = [[21, 52], [27, 40], [38, 33], [34, 34]];
    let dx, dy, sink = 0;
    if (t < 8) { dx = 21; dy = 52; }
    else if (t < 15) { const u = (t - 8) / 7; dx = 21 + u * 6; dy = 52 - u * 12; }
    else if (t < 24) { const u = ease(15, 24, t) * 0.5 + (t - 15) / 18; dx = 27 + u * 11; dy = 40 - u * 7; }
    else if (t < 30) { const u = (t - 24) / 6; dx = 38 - u * 4; dy = 33 + u; }
    else { dx = 34; dy = 34; sink = ease(30, 34, t); }
    if (t >= 42) { dx = 21; dy = 52; sink = 0; }
    const disk = () => {
      if (sink < 0.95) {
        const s = 1 - sink * 0.35;
        layer(() => { ell(dx, dy + 2 + sink * 1, 4.6 * s, 3.2 * s, ["#14285c", "#20409a"]); ell(dx, dy + sink, 4.6 * s, 3.2 * s, ["#1c3a8c", "#2c60c8", "#4c90f0", "#9ccaff"]); });
        ell(dx, dy + sink, 2 * s, 1.2 * s, "#1c3a8c"); px(dx - 2, dy - 1 + sink, "#e4f2ff");
      } else {
        ell(34, 35, 3, 1.8, "#1c3a8c");
      }
    };
    // 杭
    const peg = i => {
      const a = i / 8 * TAU + TAU / 16;
      let x = cx + Math.cos(a) * 10.5, y = cy + Math.sin(a) * 10.5 * k;
      if (i === 0 && t >= 22 && t < 28) x += t % 2 ? 1 : -1;
      layer(() => { seg(x, y - 2, x, y, 1.1, 1.1, ["#6a6e88", "#b8c0d8", "#ffffff"]); ell(x, y - 2.5, 1.7, 1.4, ["#8a5412", "#e8b83c", "#fff6b0"]); });
    };
    for (let i = 4; i < 8; i++) peg(i);
    disk();
    for (let i = 0; i < 4; i++) peg(i);
    if (t >= 30) disk();
    // ほかの円盤
    for (const q of [[18, 29], [50, 41]]) {
      layer(() => { ell(q[0], q[1] + 2, 4, 2.8, ["#5c0a18", "#8c141e"]); ell(q[0], q[1], 4, 2.8, ["#94141e", "#cc2428", "#f04a3c", "#ff9a80"]); });
      ell(q[0], q[1], 1.7, 1, "#94141e");
    }
    // 指
    if (t < 11 || t >= 42) {
      const flick = t >= 8 && t < 11;
      const hx = 12 + (flick ? 3 : 0), hy = 58 - (flick ? 2 : 0);
      const SK = ["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"];
      layer(() => { ell(11, 57, 5.5, 4.5, SK); });
      layer(() => { path([[hx, hy], [hx + 4, hy - 4], [flick ? 21 : 17, flick ? 52 : 55]], 2.4, 1.8, SK); });
      layer(() => { path([[hx - 2, hy + 2], [hx + 5, hy + 3], [17, 58]], 2.2, 1.6, SK); });
    }
    if (t >= 11 && t < 15) for (let i = 0; i < 3; i++) line(dx - 5 - i * 2, dy + 3 + i * 3, dx - 8 - i * 2, dy + 8 + i * 3, "#ffffff", fx);
    if (t >= 22 && t < 26) spark(44, 33, 3 - (t - 22 >> 1), "#ffffff", "#ffe36b");
    if (t >= 32 && t < 41) {
      spark(34, 23, t < 36 ? 3 : 2, "#ffffff", "#ffe36b");
      spark(23, 30, 1, "#ffe36b"); spark(46, 29, 1, "#ffe36b");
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
return crokinole_16bit;
},
function(){
const barber_chair_16bit = (() => {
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

  const LEATHER = ["#4a0612", "#7c0e1c", "#b01a28", "#dc3438", "#ff7a6a"];
  const CHR = ["#343850", "#60688a", "#9aa4c0", "#d4dcf0", "#ffffff"];
  function scene(f) {
    const t = (f + 22) % N;
    const rise = Math.round((ease(2, 16, t) - ease(34, 46, t)) * 5);
    const rec = (ease(17, 25, t) - ease(27, 34, t)) * 0.6;
    const pump = t >= 2 && t < 16 && t % 6 < 3;
    const sy = 40 - rise;
    const top = 26;
    // 台座
    layer(() => { ell(33, 58, 18, 4.5, CHR.slice(0, 4)); });
    ell(33, 56.5, 13, 2.2, CHR[3]);
    layer(() => { rect(29, 45, 9, 13, CHR); });
    layer(() => { rect(31, sy + 6, 5, 48 - sy - 4, CHR.slice(1)); });
    layer(() => { rect(28, 46, 11, 3, CHR.slice(1)); });
    // 足踏み
    layer(() => { seg(36, 52, 49, pump ? 58 : 53, 1.3, 1.3, CHR); rect(47, pump ? 57 : 52, 8, 3, CHR.slice(0, 3)); });
    // 背もたれ
    const bx = 24, by = sy;
    const at = (d, w) => [bx - Math.sin(rec) * d + Math.cos(rec) * w, by - Math.cos(rec) * d - Math.sin(rec) * w];
    layer(() => { seg(at(1, -2)[0], at(1, -2)[1], at(19, -2)[0], at(19, -2)[1], 5, 5.5, LEATHER); });
    layer(() => { poly([at(3, -2), at(3, 4), at(19, 4), at(19, -2)], LEATHER.slice(1, 4)); });
    for (const d of [8, 14]) for (const w of [-4, 1]) { const q = at(d, w); px(q[0], q[1], LEATHER[0]); px(q[0] - 1, q[1] - 1, LEATHER[4]); }
    // 頭当て
    layer(() => { seg(at(22, -1)[0], at(22, -1)[1], at(25, -1)[0], at(25, -1)[1], 1, 1, CHR); });
    layer(() => { const q = at(top, -1); ell(q[0], q[1], 5.5, 3.6, LEATHER); });
    // 座面
    layer(() => { rect(21, sy + 3, 29, 5, CHR); });
    layer(() => { seg(24, sy + 1, 46, sy + 1, 3.6, 3.6, LEATHER); });
    // 足置き
    layer(() => { seg(48, sy + 3, 54, sy + 10 - rec * 8, 2, 2, LEATHER.slice(0, 4)); });
    layer(() => { seg(54, sy + 10 - rec * 8, 56, sy + 14 - rec * 9, 1, 1, CHR); rect(51, Math.round(sy + 14 - rec * 9), 10, 3, CHR.slice(1)); });
    // 肘掛け
    layer(() => { seg(29, sy - 1, 30, sy - 7, 1.5, 1.5, CHR); seg(42, sy - 1, 42, sy - 7, 1.5, 1.5, CHR); });
    layer(() => { seg(27, sy - 8, 45, sy - 8, 2.4, 2.4, CHR); });
    layer(() => { seg(28, sy - 10, 42, sy - 10, 1.8, 1.8, LEATHER.slice(1)); });
    if (t >= 2 && t < 16) {
      for (const x of [12, 57]) { line(x, sy - 2 - (t % 4), x, sy + 3 - (t % 4), "#8ab8f0", fx); line(x, sy - 2 - (t % 4), x - 2, sy - (t % 4), "#8ab8f0", fx); line(x, sy - 2 - (t % 4), x + 2, sy - (t % 4), "#8ab8f0", fx); }
    }
    if (t >= 38 || t < 2) spark(52, 14, 2, "#ffffff", "#a4d8ff");
    if (f % 24 < 6) spark(31, 49, 1, "#ffffff");
  }

  return function(frame = 0) {
    base.fill(null);
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barber_chair_16bit;
},
function(){
const hk_milk_tea_16bit = (() => {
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

  const TEA = ["#4a1404", "#82280a", "#b84c12", "#e07c24"];
  const ENAM = ["#7c84a8", "#b0b8d4", "#dce2f2", "#ffffff"];
  const MILK = ["#8a5428", "#b87c48", "#daa872", "#f0cc98", "#fce8c4"];
  function scene(f) {
    const p = f / N, bob = Math.round(Math.sin(p * TAU * 2) * 1.5) + 1;
    // 袋こし
    const sag = Math.sin(p * TAU * 4);
    layer(() => {
      poly([[10, 10 + bob], [30, 10 + bob], [28, 18 + bob], [24.5, 27 + bob], [22 + sag * 0.5, 34 + bob], [18, 34 + bob], [15.5, 27 + bob], [12, 18 + bob]],
        (x, y) => (y > 22 + bob ? (x < 18 ? "#a8642c" : x > 22 ? "#5c2c10" : "#84461c") : x < 15 ? "#f8ecd0" : x > 26 ? "#b89c70" : y > 18 + bob ? "#c4985c" : "#e4d0a4"));
    });
    line(17, 14 + bob, 19, 30 + bob, "#a8845c"); line(24, 14 + bob, 22, 30 + bob, "#6a3c18");
    layer(() => { ell(20, 10 + bob, 11, 2.8, ["#3a3f58", "#8890ac", "#d4dcf0"]); });
    ell(20, 10 + bob, 8, 1.4, TEA[1]);
    layer(() => { seg(30, 10 + bob, 45, 7 + bob, 1.4, 1.4, ["#4a2410", "#8a4c20", "#c4823c"]); });
    layer(() => { ell(46, 7 + bob, 3.5, 3, ["#a35a3c", "#d98a5c", "#f4b786", "#ffd9ac"]); });
    // 壺
    layer(() => { path([[10, 47], [7, 49], [7.5, 55], [11, 57]], 1.7, 1.7, ENAM); });
    layer(() => { poly([[9, 43], [32, 43], [30, 58], [27, 61], [14, 61], [11, 58]], (x, y) => (x < 13 ? ENAM[2] : x < 17 ? ENAM[3] : x < 26 ? ENAM[2] : ENAM[1])); });
    line(12, 56, 29, 56, "#2c5ab0"); line(12, 57, 29, 57, "#5c8ae0");
    layer(() => { ell(20.5, 43, 12.5, 3, ["#1c3a80", "#2c5ab0", "#7ca8f0"]); });
    ell(20.5, 43, 9.5, 1.8, TEA[1]);
    // 落ちる紅茶
    for (let y = 35 + bob; y <= 43; y++) {
      const w = Math.round(Math.sin(y * 0.9 - f * TAU / 8) * 0.6);
      px(19 + w, y, TEA[1]); px(20 + w, y, (y - f) % 5 === 0 ? "#ffc060" : TEA[3]); px(21 + w, y, TEA[2]);
    }
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 3) % 12) / 12, s = k % 2 ? 1 : -1;
      fx(20 + s * (2 + u * 5), 42 - Math.sin(u * Math.PI) * 4, k % 2 ? TEA[3] : TEA[2]);
    }
    // 受け皿とカップ
    layer(() => { ell(46.5, 58, 13.5, 3.2, ENAM); });
    layer(() => { path([[55, 46], [59, 47], [59, 53], [55, 55]], 1.9, 1.9, ENAM); });
    layer(() => { poly([[36, 40], [58, 40], [56, 55], [52, 58], [42, 58], [38, 55]], (x, y) => (x < 40 ? ENAM[2] : x < 44 ? ENAM[3] : x < 53 ? ENAM[2] : ENAM[1])); });
    line(39, 51, 55, 51, "#c4202c"); line(39, 52, 55, 52, "#f0645a");
    layer(() => { ell(47, 40, 11.5, 3.6, ENAM.slice(1)); });
    layer(() => { ell(47, 40, 9, 2.4, MILK[1]); }, ENAM[0]);
    const spread = 2 + ((f % 24) / 24) * 7;
    ell(47, 40, Math.min(8.5, spread), Math.min(2.2, spread * 0.28), MILK[3]);
    ell(47 + Math.sin(p * TAU * 2) * 2, 40, Math.min(5, spread * 0.55), 1.1, MILK[4]);
    // 湯気
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      for (let i = 0; i < 6; i++) {
        const y = 33 - u * 12 - i;
        const x = 42 + k * 10 + Math.sin(y * 0.55 + k * 2) * 1.8;
        if (i < 6 - u * 4) { fx(x, y, "#e4ecff"); if (i % 2) fx(x + 1, y, "#b8c4e4"); }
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
return hk_milk_tea_16bit;
},
function(){
const peg_light_art_16bit = (() => {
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
    const t = (f + 36) % N;
    layer(() => { rect(6, 6, 56, 56, ["#14225c", "#2444a0", "#3870d0", "#68a0f0"]); });
    layer(() => { rect(10, 10, 48, 48, "#14101e"); });
    for (let y = 13; y <= 55; y += 6) for (let x = 13; x <= 55; x += 6) { px(x, y, "#3a3450"); px(x + 1, y, "#2a2440"); }
    for (const q of [[8, 8], [59, 8], [8, 59], [59, 59]]) layer(() => { ell(q[0], q[1], 1.3, 1.3, ["#8a5412", "#f0b832", "#fff09a"]); });
    const COL = {
      y: ["#c87c0c", "#ffc41c", "#fff27c", "#ffffff"], p: ["#b0145c", "#ff3c90", "#ff94c4", "#ffe4f0"],
      g: ["#127834", "#2cc454", "#8cf48c", "#e4ffd8"], b: ["#1c4cc0", "#38a0ff", "#94dcff", "#e8faff"], r: ["#9c1428", "#f4343c", "#ff8c78", "#ffe0d8"]
    };
    // [x, y, 色] 差す順に並べる
    const pegs = [
      [34, 53, "g"], [34, 47, "g"], [28, 47, "g"], [22, 41, "g"], [34, 41, "g"], [40, 47, "g"], [46, 41, "g"],
      [34, 23, "y"], [31, 29, "y"], [37, 29, "y"],
      [34, 15, "p"], [28, 17, "p"], [40, 17, "p"], [25, 23, "p"], [43, 23, "p"], [26, 30, "p"], [42, 30, "p"], [30, 35, "r"], [38, 35, "r"],
      [16, 15, "b"], [52, 17, "b"], [15, 29, "b"], [53, 31, "b"], [17, 52, "b"], [51, 52, "b"]
    ];
    pegs.forEach((q, i) => {
      const born = i * 1.4;
      const c = COL[q[2]];
      if (t < born) return;
      const fresh = t - born < 3 && t < 40;
      const tw = (t >= 36 && (i + f) % 8 < 3) || fresh;
      layer(() => { ell(q[0], q[1], 2.8, 2.8, tw ? c.slice(1) : c.slice(0, 3)); }, c[0]);
      px(q[0] - 1, q[1] - 1, c[3]);
      if (tw) { px(q[0], q[1] - 1, c[3]); px(q[0] - 1, q[1], c[3]); }
      if (fresh) spark(q[0], q[1], 3, "#ffffff", c[2]);
    });
    // 次に差す指先の光
    const next = Math.floor(t / 1.4) + 1;
    if (next < pegs.length) {
      const q = pegs[next];
      layer(() => { seg(q[0], q[1] - 4, q[0] + 2, q[1] - 7, 1.6, 1.6, COL[q[2]].slice(0, 3)); });
    }
    if (t >= 36) {
      for (const s of [[21, 22, 0], [48, 40, 3], [46, 12, 6], [19, 45, 9]]) if ((t + s[2]) % 12 < 6) spark(s[0], s[1], 2, "#ffffff", "#8ca8ff");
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
return peg_light_art_16bit;
},
function(){
const skeleton_sled_16bit = (() => {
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

  const ICE = ["#2c5c98", "#5898cc", "#94d0ec", "#d0f4fc", "#ffffff"];
  const SUIT = ["#12205c", "#1c38a0", "#2c5cd8", "#5c94f8", "#a4c8ff"];
  function scene(f) {
    const p = f / N, bob = [0, 0, 1, 0, -1, 0][f % 6];
    const tilt = x => Math.round((x - 34) * 0.16);
    const curve = x => 48 + tilt(x) + Math.round(Math.pow((x - 34) / 28, 2) * -3);
    // 氷の曲面
    layer(() => {
      scan(5, 38, 62, 63, (x, y) => {
        const s = curve(x);
        if (y < s || y > 62 - Math.max(0, Math.abs(x - 33.5) - 25)) return null;
        const d = y - s;
        if (d < 1) return ICE[4];
        if (d < 4) return ICE[3];
        if (((x + f * 4) % 16 < 6) && (d === 6 || d === 10)) return ICE[3];
        return d < 8 ? ICE[2] : d < 12 ? ICE[1] : ICE[0];
      });
    });
    const P = (x, y) => [x, y + bob + tilt(x)];
    const S2 = (a, b, r0, r1, c) => seg(a[0], a[1], b[0], b[1], r0, r1, c);
    // そりの刃と台
    layer(() => { S2(P(13, 46), P(52, 46), 0.8, 0.8, ["#545a78", "#c4cce0", "#ffffff"]); S2(P(52, 46), P(55, 43), 0.8, 0.8, ["#545a78", "#c4cce0", "#ffffff"]); });
    layer(() => { for (const x of [19, 43]) S2(P(x, 43), P(x, 45), 0.8, 0.8, ["#343850", "#8890ac"]); });
    layer(() => { S2(P(14, 42), P(50, 42), 2, 2, ["#5c0a18", "#c4202c", "#f04a3c", "#ff9a80"]); });
    // 奥の脚
    layer(() => { S2(P(26, 34), P(15, 33), 3, 2.2, SUIT.slice(0, 3)); S2(P(15, 33), P(8, 31), 2.2, 1.8, SUIT.slice(0, 3)); });
    layer(() => { S2(P(9, 31), P(6, 28), 2.2, 1.8, ["#8a1018", "#c4202c", "#f04a3c"]); });
    // 胴
    layer(() => { S2(P(24, 36), P(41, 33), 5.5, 7, SUIT); });
    // 手前の脚
    layer(() => { S2(P(27, 37), P(17, 39), 3.8, 2.8, SUIT); S2(P(17, 39), P(10, 38), 2.6, 2, SUIT); });
    layer(() => { S2(P(10, 38), P(7, 37), 2.6, 2.2, ["#8a1018", "#c4202c", "#f04a3c", "#ff9a80"]); });
    // 番号帯の模様
    for (let i = 0; i < 3; i++) { const a = P(27 + i * 5, 31), b = P(24 + i * 5, 40); line(a[0], a[1], b[0], b[1], i === 1 ? "#ffd23a" : "#ffffff"); }
    // 頭とヘルメット
    layer(() => { const h = P(50, 33); ell(h[0], h[1], 9, 8.5, ["#8a5a08", "#d89c10", "#ffc820", "#ffe460", "#fff8b4"]); });
    layer(() => { const v = P(54, 36); ell(v[0], v[1], 5.5, 3.8, ["#14101e", "#24304c", "#3c5884", "#8cc4ec"]); });
    { const v = P(53, 35); px(v[0], v[1], "#ffffff"); px(v[0] + 1, v[1], "#d0f4fc"); const h = P(45, 28); line(h[0], h[1] + 2, h[0] + 7, h[1] - 2, "#c4202c"); line(h[0], h[1] + 3, h[0] + 7, h[1] - 1, "#f04a3c"); }
    // 手前の腕
    layer(() => { S2(P(40, 35), P(34, 41), 3.4, 2.4, SUIT.slice(1)); S2(P(34, 41), P(25, 43), 2.2, 1.8, SUIT.slice(1)); });
    layer(() => { const h = P(24, 43); ell(h[0], h[1], 2.6, 2.3, ["#14101e", "#343850", "#60688a"]); });
    // 速度線
    for (let k = 0; k < 7; k++) {
      const u = ((f * 2 + k * 7) % 24) / 24;
      const x = 34 - u * 30 + (k % 3) * 5, y = 8 + k * 3.6 + (k % 2) * 2;
      const len = 5 + (k * 3) % 7;
      if (x + len > 4) line(Math.max(3, x), y, Math.max(3, x + len), y, k % 2 ? "#8ac4f4" : "#e4f4ff", fx);
    }
    // 氷片
    for (let k = 0; k < 14; k++) {
      const u = ((f + k * 5) % 12) / 12;
      const x = 20 - u * 16 + (k % 4) * 2, y = curve(Math.max(5, x)) - 1 - Math.sin(u * Math.PI) * (2 + (k * 3) % 8);
      if (x > 3) { if (k % 3 === 0) { fx(x, y, ICE[4]); fx(x + 1, y, ICE[2]); fx(x, y + 1, ICE[1]); } else fx(x, y, k % 2 ? ICE[3] : ICE[1]); }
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
return skeleton_sled_16bit;
}
]);
