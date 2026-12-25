window.pixelBatch("4781-16bit",[
function(){
const bodhran_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const wood = ["#4a2416", "#6e381c", "#985426", "#c07434", "#dd9a52"];
  const skin = ["#b08a60", "#cfae80", "#e6cb9e", "#f4e0b8", "#fff0d2"];
  // 枠の側面と皮
  ell(33, 39, 25, 25, wood);
  part(() => ell(30, 36, 25, 25, ["#6e381c", "#985426", "#c07434", "#dd9a52", "#f2bd74"]));
  part(() => ell(30, 36, 21, 21, skin));
  // 鋲
  for (let k = 0; k < 16; k++) {
    const a = k / 16 * 6.283 + 0.1;
    put(30 + Math.cos(a) * 23, 36 + Math.sin(a) * 23, "#fff0a8");
  }
  // 緑の組紐模様
  for (let y = 18; y <= 54; y++) {
    for (let x = 12; x <= 48; x++) {
      const dx = x - 30, dy = y - 36, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      const w1 = 12 + 3 * Math.sin(a * 4), w2 = 12 - 3 * Math.sin(a * 4);
      const d1 = Math.abs(r - w1), d2 = Math.abs(r - w2);
      const over = Math.cos(a * 4) > 0;
      const first = over ? d1 : d2, second = over ? d2 : d1;
      if (first < 1.2) put(x, y, dy + dx < 0 ? "#4fae5a" : "#2c7a44");
      else if (first < 2.1) put(x, y, "#14432e");
      else if (second < 1.2) put(x, y, dy + dx < 0 ? "#3f9a52" : "#22663c");
      else if (second < 1.9) put(x, y, "#14432e");
      if (r < 5.4) {
        const leaf = Math.abs(Math.cos(a * 2)) * 5.2;
        if (r < leaf || r < 1.6) put(x, y, r < 1.6 ? "#f4c23c" : dy + dx < 0 ? "#4fae5a" : "#2c7a44");
      }
    }
  }
  // 撥：中心を軸に素早く往復
  const s = Math.sin(ph * 6);
  const ang = -1.05 + s * 0.42;
  const hx = 42, hy = 40;
  const ux = Math.cos(ang), uy = Math.sin(ang);
  part(() => {
    seg(hx - ux * 16, hy - uy * 16, hx + ux * 16, hy + uy * 16, 1.7, 1.7, ["#a05a28", "#d08a42", "#f0b868"]);
  });
  for (const k of [-17, 17]) {
    part(() => ell(hx + ux * k, hy + uy * k, 3.8, 3.8, ["#4a2416", "#6e381c", "#a05a28", "#d08a42", "#ffd490"]));
  }
  part(() => {
    ell(hx, hy, 4.5, 4, ["#b0644a", "#dc9070", "#f4b894", "#ffd8b8"]);
    seg(hx + 2, hy + 1, 56, 51, 3.5, 4.5, ["#b0644a", "#dc9070", "#f4b894", "#ffd8b8"]);
  });
  part(() => seg(54, 50, 58, 55, 5, 5.5, ["#14432e", "#22663c", "#3f9a52", "#6cc06a"]));
  // 打音の線
  if (Math.abs(s) > 0.8) {
    const c = "#e2702f";
    const o = s > 0 ? [[55, 14], [59, 18], [60, 23]] : [[10, 8], [6, 13], [5, 19]];
    for (const p of o) { const dx = s > 0 ? 1 : -1; fx(p[0], p[1], c); fx(p[0] + dx, p[1] - 1, c); fx(p[0] + 2 * dx, p[1] - 2, c); }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bodhran_16bit;
},
function(){
const wooden_snake_toy_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const green = ["#14462c", "#1f6b38", "#2f9444", "#56b94c", "#a4e06c"];
  const yellow = ["#96600f", "#c88c16", "#eeb824", "#ffd948", "#fff29a"];
  const skin = ["#b0644a", "#dc9070", "#f4b894", "#ffd8b8"];
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const x = 15 + i * 4.3;
    const amp = 2 + i * 1.0;
    pts.push([x, 37 + Math.sin(i * 0.85 - ph * 2) * amp * (i > 6 ? 0.8 : 1)]);
  }
  // 布の芯
  path(pts, 1.6, 2.4, ["#7a2a2a", "#b0463a", "#d8705a"]);
  for (let i = 0; i < 8; i++) {
    const r = 2.6 + Math.min(i, 5) * 0.62;
    const c = i % 2 ? yellow : green;
    part(() => {
      ell(pts[i][0], pts[i][1], 3.1, r + 0.6, c);
      put(pts[i][0], pts[i][1] - 1, c[4]);
      put(pts[i][0], pts[i][1] + 2, c[1]);
    });
  }
  // 頭
  const hx = pts[8][0] + 2, hy = pts[8][1] - 1;
  const flick = f % 16;
  if (flick < 9) {
    const len = flick < 2 || flick > 6 ? 3 : 6;
    for (let k = 0; k < len; k++) { fx(hx + 7 + k, hy + 3, "#e8384c"); fx(hx + 7 + k, hy + 4, "#a81c34"); }
    if (len > 4) { fx(hx + 7 + len, hy + 2, "#e8384c"); fx(hx + 7 + len, hy + 5, "#e8384c"); }
  }
  part(() => {
    ell(hx + 1, hy, 7.6, 6.6, green);
    seg(hx - 2, hy + 3.5, hx + 6, hy + 2.5, 1.4, 1.4, yellow);
  });
  ell(hx + 2, hy - 2, 2.8, 2.8, "#ffffff");
  rect(Math.round(hx + 2), Math.round(hy - 3), 2, 3, K);
  put(hx + 2, hy - 3, "#ffffff");
  put(hx + 7, hy, "#0f3020");
  // 尾をつまむ手
  const ty = pts[0][1];
  path([[pts[0][0], ty], [9, ty + 1]], 2, 1.2, green);
  part(() => {
    seg(8, ty + 7, 9, 57, 3.6, 4, skin);
    ell(9, ty + 5, 4.6, 4.4, skin);
    seg(9, ty + 2, 14, ty + 1, 2.2, 1.8, skin);
    seg(8, ty - 3, 13, ty - 2.5, 2.1, 1.7, skin);
  });
  part(() => rect(5, 56, 9, 6, ["#1c3a70", "#2b579c", "#4b80c8", "#80b0e8"]));
  if (f % 24 < 8) spark(56, 16, 2, "#ffe36a");
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return wooden_snake_toy_16bit;
},
function(){
const flying_boat_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const silver = ["#4c5678", "#7a86a8", "#a8b4cc", "#d3dceb", "#f8fbff"];
  const dark = ["#22263c", "#3a4060", "#5a6288"];
  const lift = (1 - Math.cos(ph)) / 2;
  const y = 3 - Math.round(lift * 12);
  const tilt = Math.round(Math.sin(ph) * 2);
  // 奥の翼端と尾翼
  part(() => {
    poly([[9, 36 + y], [6, 17 + y + tilt], [13, 17 + y + tilt], [22, 37 + y]], silver);
    poly([[7, 20 + y + tilt], [14, 20 + y + tilt], [16, 24 + y + tilt], [8, 24 + y + tilt]], ["#8c1c30", "#c4303c", "#e85850"]);
  });
  // 胴体（船底形）
  part(() => {
    poly([[7, 35 + y + tilt], [20, 36 + y], [34, 33 + y], [48, 32 + y - tilt], [57, 35 + y - tilt], [63, 41 + y - tilt],
      [57, 47 + y - tilt], [46, 52 + y], [27, 51 + y], [20, 45 + y], [8, 39 + y + tilt]], (x, yy) => {
      const v = yy - y - (x > 44 ? -tilt * 0.5 : 0);
      if (v > 47) return v > 49 ? "#35406a" : "#4c5a8a";
      if (v > 45) return "#b8323c";
      return pick(silver, 1.05 - (v - 32) / 15);
    });
  });
  for (let x = 26; x < 46; x += 5) { rect(x, 40 + y, 3, 3, "#2a4a78"); put(x, 40 + y, "#a8e4ff"); }
  part(() => poly([[50, 34 + y - tilt], [56, 36 + y - tilt], [59, 40 + y - tilt], [50, 40 + y - tilt]], ["#1d3a6a", "#3a78b8", "#8fd0f4"]));
  line(21, 45 + y, 55, 44 + y - tilt, "#8c96b4");
  // 支柱と高翼
  line(30, 29 + y, 32, 35 + y, dark[0]); line(42, 29 + y, 40, 34 + y, dark[0]);
  rect(33, 27 + y, 8, 7, "#7a86a8");
  part(() => {
    poly([[5, 27 + y], [22, 22 + y], [52, 22 + y], [65, 26 + y], [52, 30 + y], [21, 31 + y]], silver);
    line(8, 27 + y, 62, 26 + y, "#a8b4cc");
    rect(5, 26 + y, 4, 2, "#c4303c"); rect(61, 25 + y, 4, 2, "#c4303c");
  });
  // 四発のプロペラ
  const phase = f % 3;
  [13, 25, 45, 57].forEach((x, i) => {
    const yy = 26 + y + (i === 0 || i === 3 ? 0 : 1);
    part(() => {
      rr(x - 3, yy - 3, 7, 8, 3, dark);
      line(x - 2, yy - 2, x + 1, yy - 2, silver[3]);
    });
    const p = (phase + i) % 3;
    const blade = [[0, 1], [0.87, -0.5], [-0.87, -0.5]];
    for (let b = 0; b < 3; b++) {
      const a = b * 2.094 + p * 0.7 + 0.3;
      for (let k = 2; k <= 6; k++) fx(x + Math.cos(a) * k, yy + 1 + Math.sin(a) * k, k > 4 ? "#8c96b4" : "#3a4060");
    }
    fx(x, yy + 1, "#ffd23c"); fx(x + blade[0][0], yy, "#fff1a0");
  });
  // 水面としぶき
  part(() => {
    for (let x = 7; x <= 63; x++) {
      const top = 56 + Math.round(Math.sin(x * 0.45 + ph * 4) * 1.2);
      for (let yy = top; yy <= 62; yy++) {
        put(x, yy, yy === top ? "#d8f4ff" : yy < top + 2 ? "#63c0ee" : yy < 61 ? "#2f8fd0" : "#1f66a8");
      }
    }
  }, "#14407a");
  if (lift < 0.55) {
    const n = Math.round((0.55 - lift) * 40);
    for (let i = 0; i < n; i++) {
      const t = ((f * 3 + i * 11) % 24) / 24;
      const x = 46 - t * 36 - (i % 5) * 2, yy = 56 - Math.sin(t * Math.PI) * (4 + i % 7);
      if (x > 4) { fx(x, yy, "#ffffff"); fx(x + 1, yy, "#a8e0ff"); fx(x, yy + 1, "#63c0ee"); }
    }
    for (let x = 44; x < 56; x++) fx(x, 53 - ((x + f) % 3), "#e8faff");
  } else {
    for (let i = 0; i < 6; i++) { const t = (f + i * 4) % 12; fx(28 + i * 4, 52 + y + t * 0.6 + 2, "#8fd8ff"); }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return flying_boat_16bit;
},
function(){
const covered_arcade_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const glass = ["#5b90c4", "#7fb4dc", "#a8d4ee", "#cfeafa", "#f0fbff"];
  const wall = ["#a87a58", "#cfa078", "#ecc89c", "#f8e0ba"];
  // 透明な半円屋根
  shape_arch();
  function shape_arch() {
    for (let y = 6; y <= 34; y++) {
      for (let x = 6; x <= 64; x++) {
        const d = Math.hypot((x - 35) / 29, (y - 34) / 28);
        if (d > 1) continue;
        let c = pick(glass, 0.75 - (x - 6) / 100 - (y - 6) / 70 + ((x - y) % 17 < 3 ? 0.3 : 0));
        if (d > 0.91) c = d > 0.96 ? "#3d4a74" : "#8a98bc";
        put(x, y, c);
      }
    }
  }
  for (const a of [0.2, 0.34, 0.5, 0.66, 0.8]) line(35, 36, 35 - Math.cos(Math.PI * a) * 27, 34 - Math.sin(Math.PI * a) * 26, "#5c6a96");
  for (let k = 0; k < 40; k++) {
    const a = Math.PI * k / 39;
    put(35 - Math.cos(a) * 17, 34 - Math.sin(a) * 16, "#5c6a96");
  }
  // 通りの奥と路面
  rect(27, 30, 17, 20, ["#6c4a5c", "#8e6470", "#b08480"]);
  rect(30, 36, 11, 12, "#4a3450");
  for (let y = 39; y < 46; y += 4) { rect(31, y, 3, 2, "#ffd878"); rect(37, y, 3, 2, "#ffd878"); }
  poly([[28, 48], [43, 48], [58, 63], [12, 63]], ["#6a6a84", "#8a8aa4", "#a8a8c0", "#c6c6da"]);
  for (let y = 51; y < 63; y += 4) line(35 - (y - 46), y, 35 + (y - 46), y, "#76768f");
  line(35, 48, 35, 62, "#76768f"); line(32, 48, 24, 62, "#76768f"); line(39, 48, 47, 62, "#76768f");
  // 両脇の店
  function shop(left, stripe) {
    const X = v => left ? v : 70 - v;
    part(() => {
      poly([[X(6), 30], [X(27), 35], [X(27), 49], [X(12), 63], [X(6), 63]], left ? wall : ["#8a6a80", "#b08c98", "#d0aab0", "#e8c8c4"]);
    });
    poly([[X(9), 46], [X(19), 46], [X(19), 54], [X(9), 58]], "#3b2a44");
    poly([[X(10), 48], [X(18), 48], [X(18), 52], [X(10), 55]], "#ffd36a");
    line(X(14), 46, X(14), 55, "#3b2a44");
    poly([[X(22), 43], [X(25), 43], [X(25), 49], [X(22), 52]], "#ffe9a8");
    part(() => {
      poly([[X(6), 35], [X(23), 39], [X(27), 45], [X(6), 44]], (x, y) => Math.floor((left ? x : 70 - x) / 4) % 2 ? "#fff4e2" : stripe);
      for (let v = 8; v < 27; v += 4) rect(Math.min(X(v), X(v + 1)), 43 + Math.floor(v / 10), 2, 3, v % 8 ? "#fff4e2" : stripe);
    });
  }
  shop(true, "#d83848");
  shop(false, "#2f9a68");
  // 吊り飾り
  const cols = [["#a81c34", "#e83c48", "#ff8a78"], ["#b87a10", "#ffc028", "#fff08a"], ["#1c6a9c", "#30a8d8", "#a0ecff"]];
  [[18, 19], [27, 24], [35, 16], [44, 24], [52, 19]].forEach((p, i) => {
    const sw = Math.round(Math.sin(ph * 2 + i * 1.3) * 2);
    const c = cols[i % 3];
    line(p[0], p[1] - 6, p[0] + sw, p[1], "#3d4a74");
    part(() => {
      ell(p[0] + sw, p[1] + 3, 3.4, 3.8, c);
      line(p[0] + sw - 1, p[1] - 1, p[0] + sw + 1, p[1] - 1, "#4a2a30");
      line(p[0] + sw, p[1] + 7, p[0] + sw + Math.round(sw / 2), p[1] + 9, c[1]);
    });
  });
  // 流れる灯り
  for (let k = 1; k < 16; k++) {
    const a = Math.PI * k / 16;
    const x = Math.round(35 - Math.cos(a) * 28), y = Math.round(34 - Math.sin(a) * 27);
    const on1 = ((k - Math.floor(f / 3)) % 4 + 4) % 4 === 0;
    rect(x, y, 2, 2, on1 ? "#fff6a0" : "#c89040");
    if (on1) { fx(x - 1, y, "#ffd23c"); fx(x + 2, y + 1, "#ffd23c"); fx(x, y, "#ffffff"); }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return covered_arcade_16bit;
},
function(){
const gardenia_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const leaf = ["#0f3226", "#17492f", "#216638", "#348a40", "#7cc466"];
  const petal = ["#a9b4c8", "#cfd6de", "#ebeee8", "#fbfaf0", "#ffffff"];
  const sway = Math.round(Math.sin(ph) * 1.4);
  function blade(bx, by, tx, ty, w) {
    part(() => {
      const mx = (bx + tx) / 2, my = (by + ty) / 2;
      const dx = tx - bx, dy = ty - by, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
      poly([[bx, by], [mx - dx * 0.18 + nx * w, my - dy * 0.18 + ny * w], [mx + dx * 0.2 + nx * w * 0.8, my + dy * 0.2 + ny * w * 0.8], [tx, ty],
        [mx + dx * 0.2 - nx * w * 0.8, my + dy * 0.2 - ny * w * 0.8], [mx - dx * 0.18 - nx * w, my - dy * 0.18 - ny * w]], leaf);
      line(bx, by, tx - dx * 0.12, ty - dy * 0.12, leaf[4]);
      line(mx + nx * w * 0.6 - dx * 0.1, my + ny * w * 0.6 - dy * 0.1, mx + nx * w * 0.3 + dx * 0.1, my + ny * w * 0.3 + dy * 0.1, "#c8f0b0");
    });
  }
  path([[35, 63], [33, 50], [32, 42]], 1.6, 1.6, leaf);
  blade(33, 48, 7 + sway, 32, 7);
  blade(34, 50, 62 - sway, 36, 8);
  blade(34, 52, 12, 62, 7);
  blade(34, 54, 57, 62, 6);
  // 橙の実
  path([[50, 46], [55, 46]], 1, 1, leaf);
  part(() => {
    ell(54, 51, 5.5, 7, ["#9a3c0c", "#cc5c10", "#f08418", "#ffac30", "#ffd870"]);
    line(52, 46, 51, 56, "#cc5c10"); line(56, 46, 57, 56, "#cc5c10");
  });
  path([[54, 44], [52, 40]], 0.6, 0.6, leaf); path([[55, 44], [57, 40]], 0.6, 0.6, leaf); path([[54, 44], [55, 40]], 0.6, 0.6, leaf);
  // 渦巻きの花
  const cx = 30 + sway, cy = 32;
  function whorl(n, len, wid, off, ramp) {
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + off;
      part(() => {
        const ux = Math.cos(a), uy = Math.sin(a);
        const sx = Math.cos(a + 0.8), sy = Math.sin(a + 0.8);
        poly([[cx, cy], [cx + Math.cos(a - 0.55) * len * 0.72, cy + Math.sin(a - 0.55) * len * 0.66],
          [cx + ux * len, cy + uy * len * 0.92], [cx + sx * len * 0.96, cy + sy * len * 0.88], [cx + Math.cos(a + 0.9) * wid, cy + Math.sin(a + 0.9) * wid]], (x, y) => {
          const d = Math.hypot(x - cx, y - cy) / len;
          return pick(ramp, 0.18 + d * 0.8 - (x - cx + y - cy) / len * 0.14);
        });
      }, "#7c88a4");
    }
  }
  whorl(6, 18, 9, 0.25, petal);
  whorl(5, 11.5, 6, 0.9, petal);
  part(() => ell(cx, cy, 5.5, 5, ["#c8cbb8", "#eeeccf", "#fffde8", "#ffffff"]), "#8c96ac");
  for (let k = 0; k < 20; k++) {
    const a = k * 0.5, r = k * 0.23;
    put(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "#c4b87c");
  }
  // 香りの粒
  for (let i = 0; i < 6; i++) {
    const t = ((f + i * 8) % 48) / 48;
    const a = t * 9 + i;
    const x = 38 + Math.cos(a) * (5 + t * 9) + t * 8, y = 26 - t * 20 + Math.sin(a) * 3;
    fx(x, y, "#ffd860");
    if (t < 0.7) { fx(x + 1, y, "#fff6c0"); fx(x, y + 1, "#e8a830"); fx(x + 1, y + 1, "#ffd860"); }
  }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return gardenia_16bit;
},
function(){
const bilby_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const fur = ["#3f4a6a", "#5c6a8c", "#7f8fac", "#a6b4cc", "#cbd6e6"];
  const pale = ["#b9b4be", "#ded8da", "#f6f0ea", "#ffffff"];
  const pink = ["#b85468", "#e07c8c", "#f6a6ac", "#ffd0cc"];
  const hop = f < 24 ? Math.round(Math.abs(Math.sin(f * Math.PI / 12)) * 7) : 0;
  const dig = f >= 24 ? (Math.floor(f / 3) % 2) : 0;
  const lean = f >= 24 ? Math.round(ease(24, 28, f) * 3 - ease(44, 47, f) * 3) : 0;
  const y = -hop;
  // 地面
  ell(36, 62, 24, 2.5, ["#a8743c", "#c8924c", "#e4b66c"]);
  // 尾
  part(() => {
    path([[20, 44 + y], [12, 40 + y], [9, 32 + y]], 3.4, 2.6, ["#14121e", "#2a2838", "#45425a"]);
    path([[9, 31 + y], [9, 25 + y], [12, 20 + y]], 3, 1, pale);
  });
  // 奥の耳と脚
  part(() => path([[42, 28 + y + lean], [38, 18 + y], [35, 13 + y + lean]], 3.6, 1.4, ["#3f4a6a", "#5c6a8c", "#7f8fac"]));
  part(() => seg(42, 48 + y, 45 + dig * 3, 58 + y - dig * 2, 2.8, 2, ["#3f4a6a", "#5c6a8c", "#7f8fac"]));
  // 胴
  part(() => {
    ell(29, 45 + y, 14, 12, fur);
    ell(38, 42 + y + lean, 10, 10, fur);
  });
  ell(34, 50 + y, 9, 5, pale);
  // 後ろ脚
  part(() => {
    ell(25, 49 + y, 8, 8, fur);
    seg(25, 55 + y, 33, 60 + y, 2.8, 2.2, pale);
    seg(27, 60 + y, 36, 60 + y, 1.8, 1.8, pale);
  });
  // 頭
  const hx = 45, hy = 34 + y + lean * 2;
  part(() => {
    ell(hx, hy, 9.5, 9, fur);
    poly([[hx + 3, hy - 6], [hx + 16, hy + 3], [hx + 14, hy + 6], [hx + 2, hy + 8]], fur);
  });
  ell(hx + 4, hy + 4, 7, 3.5, pale);
  part(() => ell(hx + 15, hy + 4, 2.2, 2, pink));
  // 手前の耳
  part(() => {
    path([[hx - 1, hy - 6], [hx, hy - 14], [hx + 2, hy - 20 + (hop > 5 ? 2 : 0) + lean]], 4.6, 1.6, fur);
  });
  path([[hx - 1, hy - 8], [hx, hy - 14], [hx + 1, hy - 17 + lean]], 2.2, 0.8, pink);
  if (f % 24 === 11 || f % 24 === 12) line(hx + 2, hy - 1, hx + 5, hy - 1, K);
  else { rect(hx + 2, hy - 3, 3, 4, K); put(hx + 2, hy - 3, "#ffffff"); }
  put(hx + 2, hy + 3, pink[2]); put(hx + 3, hy + 3, pink[2]);
  line(hx + 9, hy + 5, hx + 13, hy + 9, "#5c6a8c");
  // 手前の前脚
  part(() => {
    seg(41, 47 + y + lean, 47 + dig * 4, 57 + y + dig * 3, 3.2, 2.2, fur);
    ell(48 + dig * 4, 58 + y + dig * 2, 3, 2.2, pale);
  });
  if (f >= 26 && f < 46) {
    for (let i = 0; i < 9; i++) {
      const t = ((f * 2 + i * 7) % 16) / 16;
      const x = 51 - t * 4 + (i % 3) * 4 + t * (i % 2 ? 6 : -2), yy = 60 - Math.sin(t * Math.PI) * (5 + i % 4 * 2);
      fx(x, yy, "#e4b66c"); fx(x + 1, yy, "#a8743c");
    }
  }
  if (f < 24 && hop < 3) { fx(16, 60, "#e4b66c"); fx(14, 58, "#e4b66c"); fx(13, 61, "#c8924c"); }
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return bilby_16bit;
},
function(){
const hotteok_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const bread = ["#8a3e10", "#b86018", "#de8a24", "#f4b23c", "#ffd66c"];
  const syrup = ["#2c0f0a", "#52200c", "#7c3710", "#ae581a"];
  const paper = ["#a9b0c4", "#cdd3e0", "#eceff5", "#ffffff"];
  // 紙の奥側
  poly([[11, 33], [59, 33], [55, 46], [15, 46]], paper[1]);
  // パン
  part(() => {
    ell(35, 35, 26, 21, bread);
    ell(34, 33, 21, 16, ["#b86018", "#de8a24", "#f4b23c", "#ffd66c"]);
  });
  for (const p of [[18, 30, 4], [46, 25, 5], [50, 39, 4], [23, 21, 3], [35, 18, 2]]) {
    ell(p[0], p[1], p[2], p[2] * 0.6, ["#b86018", "#c8701c", "#de8a24"]);
    on(p[0] - 1, p[1], "#8a3e10");
  }
  // 割れ目と黒糖蜜
  const gap = 1 + Math.sin(ph * 2) * 0.5;
  part(() => {
    poly([[19, 34 - gap], [25, 27], [30, 30 - gap], [37, 25], [42, 30], [52, 28], [46, 35 + gap], [49, 40], [39, 38 + gap], [32, 43], [28, 37], [19, 37]], syrup);
  }, "#8a3e10");
  path([[24, 33], [30, 33], [36, 30], [43, 33]], 1, 1, "#ae581a");
  line(26, 31, 29, 31, "#f0a040"); line(37, 28, 39, 29, "#f0a040");
  for (const n of [[25, 34, 2.3], [34, 35, 2.8], [42, 32, 2.2], [31, 39, 1.8], [46, 31, 1.6], [38, 30, 1.5]]) {
    ell(n[0], n[1], n[2], n[2] * 0.85, ["#a06a30", "#d6a05a", "#f4cc88", "#fff0c4"]);
  }
  // 垂れる蜜
  const t = f % 48;
  const len = t < 30 ? 3 + t * 0.35 : 3 + (48 - t) * 0.6;
  part(() => {
    seg(32, 41, 32, 43 + len, 2.4, 1.2, syrup);
    ell(32, 43 + len, 2.2, 2.6, syrup);
  });
  put(31, 42 + len, "#ffc868"); put(31, 41 + len, "#ffc868");
  // 紙の手前
  part(() => {
    poly([[8, 41], [16, 45], [24, 43], [28, 47], [36, 48], [43, 45], [51, 47], [62, 40], [55, 59], [49, 63], [22, 63], [15, 59]], paper);
  });
  line(15, 45, 24, 62, paper[1]); line(56, 44, 47, 62, paper[1]);
  for (let x = 25; x < 48; x += 7) { rect(x, 55, 3, 3, "#e8784c"); put(x + 1, 54, "#e8784c"); put(x + 1, 58, "#e8784c"); }
  line(20, 51, 50, 52, "#e8a088");
  // 紙の上にかかる蜜
  if (len > 6) part(() => { seg(32, 45, 32, 43 + len, 1.6, 1, syrup); ell(32, 43 + len, 2.2, 2.6, syrup); }, "#7c3710");
  steam(23, 17, f, 0, 11);
  steam(36, 15, f, 9, 10);
  steam(49, 19, f, 17, 12);
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return hotteok_16bit;
},
function(){
const train_conductor_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const navy = ["#101838", "#1c2a5c", "#2c4284", "#4462ac"];
  const gold = ["#a86c10", "#e0a41c", "#ffd23c", "#fff29a"];
  const skin = ["#d08868", "#f0b28c", "#ffd2aa", "#ffe6c8"];
  const glove = ["#a8b0cc", "#d8deee", "#ffffff"];
  const up = ease(6, 14, f) - ease(34, 42, f);
  const bob = up > 0.9 ? 0 : Math.round((1 - Math.cos(ph * 4)) / 3);
  // 脚と靴
  part(() => {
    rect(26, 51, 8, 10, navy); rect(37, 51, 8, 10, navy);
  });
  part(() => { rr(24, 59, 11, 5, 2, ["#141018", "#2c2636", "#4c4660"]); rr(36, 59, 11, 5, 2, ["#141018", "#2c2636", "#4c4660"]); });
  // 胴
  part(() => {
    poly([[26, 36 + bob], [45, 36 + bob], [49, 53], [22, 53]], navy);
  });
  poly([[31, 36 + bob], [40, 36 + bob], [35.5, 43 + bob]], "#ffffff");
  poly([[34, 37 + bob], [37, 37 + bob], [36, 43 + bob], [35, 43 + bob]], "#c82c40");
  line(35, 44 + bob, 35, 52, "#101838");
  for (const y of [45, 49]) { put(33, y, gold[2]); put(38, y, gold[2]); put(33, y - 1, gold[3]); put(38, y - 1, gold[3]); }
  line(23, 52, 48, 52, gold[1]);
  // 左手側（画面左）：切符ばさみ
  part(() => seg(27, 39 + bob, 18, 47, 3.8, 3.2, navy));
  line(17, 45, 21, 49, gold[2]);
  part(() => ell(16, 48, 3.4, 3.2, glove));
  const snip = f % 12 < 4 ? 0 : 2;
  part(() => {
    seg(14, 47, 8, 41 - snip, 1.3, 1.6, ["#5a6288", "#98a2c0", "#eef2ff"]);
    seg(14, 49, 7, 45 + snip, 1.3, 1.6, ["#5a6288", "#98a2c0", "#eef2ff"]);
  });
  part(() => rect(7, 42, 5, 4, ["#e8c880", "#fff0c0"]));
  // 懐中時計
  const sw = Math.round(Math.sin(ph * 3) * 2);
  line(33, 48, 41, 51, gold[1]); line(41, 51, 42 + sw, 54, gold[2]);
  part(() => { ell(42 + sw, 57, 4, 4, gold); ell(42 + sw, 57, 2.5, 2.5, "#fffdf0"); });
  line(42 + sw, 57, 42 + sw, 55, K); line(42 + sw, 57, 43 + sw, 58, K);
  // 頭
  const hy = 26 + bob;
  part(() => {
    ell(35.5, hy, 12, 11.5, skin);
    ell(23.5, hy + 1, 2.4, 3, skin); ell(47.5, hy + 1, 2.4, 3, skin);
  });
  part(() => {
    poly([[24, hy - 6], [47, hy - 6], [48, hy + 1], [45, hy - 1], [43, hy - 3], [28, hy - 3], [26, hy - 1], [23, hy + 1]], ["#3a1c14", "#5c2e1c", "#8a4c28"]);
  });
  const blink = f % 48 === 24 || f % 48 === 25;
  for (const ex of [29, 40]) {
    if (blink) line(ex, hy + 2, ex + 2, hy + 2, K);
    else { rect(ex, hy, 3, 4, K); put(ex, hy, "#ffffff"); put(ex + 1, hy + 3, "#6a4a80"); }
  }
  rect(26, hy + 5, 3, 2, "#ff9c8c"); rect(43, hy + 5, 3, 2, "#ff9c8c");
  line(34, hy + 7, 37, hy + 7, "#a8424c"); put(33, hy + 6, "#a8424c"); put(38, hy + 6, "#a8424c");
  // 帽子
  part(() => {
    poly([[22, hy - 15], [28, hy - 19], [43, hy - 19], [49, hy - 15], [46, hy - 7], [25, hy - 7]], navy);
    rect(25, hy - 9, 22, 3, gold[2]); line(25, hy - 7, 46, hy - 7, gold[0]);
  });
  part(() => poly([[24, hy - 6], [47, hy - 6], [44, hy - 3], [27, hy - 3]], ["#0a0c1c", "#181c34", "#404870"]));
  ell(35.5, hy - 13, 2.8, 2.6, gold);
  // 敬礼する手
  const hxp = 55 - up * 6, hyp = 48 + bob - up * (28 + bob);
  const ex = 53 + up * 4, ey = 45 - up * 4;
  part(() => {
    seg(44, 39 + bob, ex, ey, 3.8, 3.4, navy);
    seg(ex, ey, hxp, hyp, 3.4, 3, navy);
  });
  put(hxp + up, hyp + 3, gold[2]); put(hxp + up + 1, hyp + 3, gold[2]); put(hxp + up - 1, hyp + 3, gold[1]);
  part(() => {
    ell(hxp, hyp, 3.2, 3.2, glove);
    if (up > 0.5) seg(hxp, hyp - 1, hxp - 6, hyp - 3, 2, 1.6, glove);
  });
  if (f >= 16 && f < 30) spark(58, 11, f % 6 < 3 ? 2 : 1, "#ffd23c");
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return train_conductor_16bit;
},
function(){
const euglena_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const body = ["#155a34", "#22854a", "#38b058", "#6cd460", "#b8f27c"];
  const pulse = Math.sin(ph * 4);
  const len = 21 + pulse * 2.2, wid = 10.5 - pulse * 1.4;
  const cx = 30, cy = 41, a = -0.62;
  const ux = Math.cos(a), uy = Math.sin(a);
  const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
  // 鞭毛
  const tip = at(len - 1, 0);
  let prev = tip;
  for (let i = 1; i <= 22; i++) {
    const t = i / 22;
    const wave = Math.sin(t * 8 - ph * 6) * (1.5 + t * 4);
    const p = at(len - 1 + i * 0.95 - t * t * 5, wave);
    seg(prev[0], prev[1], p[0], p[1], 0.9, 0.7, i % 2 ? "#3c9a58" : "#56b868");
    prev = p;
  }
  // 胴体（紡錘形）
  const half = u => {
    const t = u / len;
    if (Math.abs(t) > 1) return -1;
    return wid * Math.pow(1 - t * t, 0.72) * (1 + 0.12 * t) + (t < -0.8 ? 0.4 : 0.6);
  };
  part(() => {
    for (let y = 5; y < 66; y++) {
      for (let x = 5; x < 66; x++) {
        const u = (x - cx) * ux + (y - cy) * uy, v = -(x - cx) * uy + (y - cy) * ux;
        const h = half(u);
        if (h < 0 || Math.abs(v) > h) continue;
        let l = 0.66 - v / h * 0.34 - u / len * 0.04;
        if (Math.abs(v) > h - 1.3) l -= 0.22;
        if (((Math.round(u + v * 1.4) % 6) + 6) % 6 === 0) l -= 0.18;
        put(x, y, pick(body, l));
      }
    }
  });
  // 葉緑体と核
  [[-12, -1], [-8, 4], [-5, -4], [8, 4], [10, -2], [-14, 3], [4, 5]].forEach((q, i) => {
    const p = at(q[0] + Math.sin(ph * 2 + i) * 0.8, q[1] * wid / 11);
    ell(p[0], p[1], 2.6, 2, ["#14603a", "#1c7c42", "#2c9c4c"]);
    put(p[0] - 1, p[1] - 1, "#8ae468");
  });
  const n = at(-1, 1);
  ell(n[0], n[1], 4.2, 3.8, ["#3a7c8c", "#58a8a8", "#90d4c4", "#d0f4e4"]);
  put(n[0] + 1, n[1] + 1, "#2a5c6c");
  const eye = at(len - 8, -2);
  part(() => ell(eye[0], eye[1], 3, 2.8, ["#8c1420", "#c8202c", "#f0443c", "#ff8a6c"]), "#0f4028");
  put(eye[0] - 1, eye[1] - 1, "#ffffff");
  for (let k = -12; k < 8; k++) {
    const p = at(k * len / 21, -half(k * len / 21) + 2.4);
    if (k % 5) put(p[0], p[1], "#dcffa8");
  }
  // 泡
  [[12, 0, 2], [57, 20, 2], [50, 33, 1], [20, 9, 1]].forEach(b => {
    const t = (f + b[1]) % 48;
    const x = b[0] + Math.sin(t / 48 * 12.566) * 1.5, y = 62 - t * 0.9;
    if (y < 8) return;
    const r = b[2];
    fx(x - r, y, "#5cb4e0"); fx(x + r, y, "#5cb4e0"); fx(x, y - r, "#8fd4f4"); fx(x, y + r, "#3c90c8");
    if (r > 1) { fx(x - 1, y - 1, "#ffffff"); fx(x + 1, y + 1, "#5cb4e0"); fx(x + 1, y - 1, "#8fd4f4"); fx(x - 1, y + 1, "#5cb4e0"); }
  });
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return euglena_16bit;
},
function(){
const slit_lamp_16bit = (() => {
  const S = 70;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(S, S);
  const K = "#251728";
  const main = new Array(S * S).fill(null);
  const post = [];
  const rgb = {};
  let T = main;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) T[y * S + x] = c;
  }
  function has(x, y) { return !!T[Math.round(y) * S + Math.round(x)]; }
  function on(x, y, c) { if (has(x, y)) put(x, y, c); }
  function pick(r, v) {
    const k = Math.floor(v * r.length);
    return r[k < 0 ? 0 : k >= r.length ? r.length - 1 : k];
  }
  function col(c, x, y, v) {
    if (typeof c === "function") return c(x, y);
    return Array.isArray(c) ? pick(c, v) : c;
  }
  function shape(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) {
        const c = fn(x, y);
        if (c) put(x, y, c);
      }
    }
  }
  // 球状の陰影つき楕円（配列は暗い色から明るい色の順）
  function ell(cx, cy, rx, ry, c) {
    shape(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
      if (d > 1) return null;
      return col(c, x, y, (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.82 + 0.2);
    });
  }
  function poly(p, c) {
    let a = 999, b = 999, e = -999, f = -999;
    for (const q of p) {
      a = Math.min(a, q[0]); e = Math.max(e, q[0]); b = Math.min(b, q[1]); f = Math.max(f, q[1]);
    }
    shape(a, b, e, f, (x, y) => {
      let inside = false;
      const px = x + 0.01, py = y + 0.013;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? col(c, x, y, 1 - ((x - a) / (e - a + 1) * 0.55 + (y - b) / (f - b + 1) * 0.45)) : null;
    });
  }
  function rect(x, y, w, h, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4)));
  }
  function rr(x, y, w, h, r, c) {
    shape(x, y, x + w - 1, y + h - 1, (px, py) => {
      const dx = Math.max(x + r - px, 0, px - (x + w - 1 - r));
      const dy = Math.max(y + r - py, 0, py - (y + h - 1 - r));
      if (dx * dx + dy * dy > r * r + 0.6) return null;
      return col(c, px, py, 1 - ((px - x) / w * 0.6 + (py - y) / h * 0.4));
    });
  }
  // 太さが変化する丸い棒。配列指定なら左上から光が当たった円柱になる
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1), dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    shape(Math.min(x0, x1) - R, Math.min(y0, y1) - R, Math.max(x0, x1) + R, Math.max(y0, y1) + R, (x, y) => {
      let t = ((x - x0) * dx + (y - y0) * dy) / L2;
      t = t < 0 ? 0 : t > 1 ? 1 : t;
      const px = x - x0 - t * dx, py = y - y0 - t * dy, r = r0 + (r1 - r0) * t;
      if (px * px + py * py > r * r + 0.25) return null;
      return col(c, x, y, 0.55 - (px * 0.5 + py * 0.7) / (r + 0.5) * 0.6);
    });
  }
  function path(p, r0, r1, c) {
    const n = p.length - 1;
    for (let i = 0; i < n; i++) {
      seg(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n, c);
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品を別レイヤーに描き、下の絵との境目に濃い線を入れて重ねる
  function part(draw, edge) {
    const prev = T, layer = new Array(S * S).fill(null);
    T = layer; draw(); T = prev;
    const e = edge || K;
    for (let i = S; i < S * S - S; i++) {
      if (!layer[i] && prev[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) prev[i] = e;
    }
    for (let i = 0; i < S * S; i++) if (layer[i]) prev[i] = layer[i];
  }
  // 輪郭を付けない効果（湯気・水滴・光）
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    fx(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }
  function steam(x, y, f, off, h) {
    const t = ((f + off) % 24) / 24;
    const yy = y - t * h, xx = x + Math.sin(t * 6.283 + off) * 2.2;
    const n = t < 0.7 ? 5 : 3;
    for (let k = 0; k < n; k++) {
      const px = xx + Math.sin(k * 1.2 + t * 5) * 1.3, py = yy - k;
      fx(px, py, "#ffffff"); fx(px + 1, py, "#b4bfdc");
    }
  }
  function ease(a, b, v) {
    const t = v <= a ? 0 : v >= b ? 1 : (v - a) / (b - a);
    return t * t * (3 - 2 * t);
  }
  function hex(c) {
    if (!rgb[c]) {
      const n = parseInt(c.slice(1), 16);
      rgb[c] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }
    return rgb[c];
  }
  function flush() {
    const d = img.data;
    d.fill(0);
    function set(i, c) {
      const p = hex(c), o = i * 4;
      d[o] = p[0]; d[o + 1] = p[1]; d[o + 2] = p[2]; d[o + 3] = 255;
    }
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (main[i]) set(i, main[i]);
        else if (main[i - 1] || main[i + 1] || main[i - S] || main[i + S]) set(i, K);
      }
    }
    for (const q of post) {
      if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) set(q[1] * S + q[0], q[2]);
    }
    ctx.putImageData(img, 0, 0);
  }

  const scene = function(f, ph) {
  const body = ["#7c88a8", "#a8b4cc", "#d0d8e8", "#eef2fa", "#ffffff"];
  const dark = ["#181a2c", "#2c3048", "#474e70", "#727ca0"];
  const sweep = Math.round(Math.sin(ph * 2) * 5);
  // 台
  part(() => {
    poly([[10, 52], [60, 52], [64, 58], [6, 58]], ["#8890ac", "#aab2c8", "#cbd2e2"]);
    rect(6, 58, 59, 5, ["#3c4466", "#545e84", "#7480a8"]);
    line(8, 59, 62, 59, "#8c98c0");
  });
  for (const x of [11, 57]) part(() => ell(x, 63, 3, 1.6, dark));
  // 顎台と額当て
  part(() => {
    rect(8, 12, 3, 42, body); rect(23, 12, 3, 42, body);
    rr(7, 8, 20, 6, 3, body);
  });
  part(() => rr(11, 13, 12, 4, 2, ["#12607a", "#1c8ca8", "#3cc0d0", "#90ecf0"]));
  part(() => {
    rr(9, 36, 16, 5, 2, ["#12607a", "#1c8ca8", "#3cc0d0", "#90ecf0"]);
    rect(14, 41, 6, 11, body);
  });
  part(() => { rect(12, 45, 10, 3, dark); });
  // 光源の塔
  part(() => {
    rect(36, 36, 8, 18, body);
    rr(34, 17, 9, 21, 3, body);
    rr(33, 9, 11, 10, 4, dark);
  });
  rect(34, 25, 3, 9, "#ffffff"); line(33, 25, 33, 33, "#12607a");
  for (let y = 12; y < 17; y += 2) line(36, y, 42, y, "#8c98c0");
  // 双眼顕微鏡
  part(() => {
    rect(47, 33, 7, 21, body);
    rr(40, 24, 18, 12, 4, body);
  });
  part(() => {
    seg(53, 27, 63, 20, 3, 3.4, dark);
  });
  part(() => {
    seg(54, 33, 63, 28, 3, 3.4, dark);
  });
  ell(63, 19.5, 2, 3, ["#1a5a8c", "#3c9cd0", "#a8ecff"]);
  ell(63, 27.5, 2, 3, ["#1a5a8c", "#3c9cd0", "#a8ecff"]);
  part(() => ell(41, 30, 3, 4.6, dark));
  ell(40, 30, 1.6, 3, ["#1a5a8c", "#3c9cd0", "#a8ecff"]);
  part(() => ell(50, 45, 4, 4, dark));
  put(49, 43, "#c8d0f0"); line(50, 45, 50 + Math.round(Math.cos(ph * 2) * 2), 45 + Math.round(Math.sin(ph * 2) * 2), "#e8ecff");
  // 操作レバー
  part(() => { seg(34, 52, 30 + sweep * 0.4, 44, 1.2, 1.2, body); ell(30 + sweep * 0.4, 43, 2.8, 2.8, dark); });
  // 青白い縦の光
  const x = 18 + sweep;
  for (let y = 18; y <= 34; y++) {
    fx(x, y, "#ffffff"); fx(x + 1, y, "#bff4ff");
    if ((y + f) % 2) { fx(x - 1, y, "#63d4ff"); fx(x + 2, y, "#63d4ff"); }
  }
  fx(x, 17, "#63d4ff"); fx(x, 35, "#63d4ff");
  for (let k = 33; k > x + 3; k -= 3) { fx(k - (f % 3), 23, "#7cdcff"); fx(k - 1 - (f % 3), 23, "#bff4ff"); }
  put(33, 23, "#ffffff"); put(34, 23, "#bff4ff");
};

  return function(frame = 0) {
    main.fill(null);
    post.length = 0;
    T = main;
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return slit_lamp_16bit;
}
]);
