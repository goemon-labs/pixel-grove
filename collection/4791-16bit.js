window.pixelBatch("4791-16bit",[
function(){
const butterfly_wings_back_16bit = (() => {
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
  const wing = ["#2a1c78", "#3a30a8", "#4c50d8", "#6c7cf4", "#9cb0ff"];
  const vio = ["#4a1c80", "#6c2cac", "#9444d0", "#b870ec", "#dcaaff"];
  const open = 0.74 + 0.26 * Math.cos(ph * 2);
  const lift = Math.round((1 - open) * 8);
  function side(s) {
    const X = v => 35 + s * (2 + v * open);
    part(() => {
      const up = [[X(0), 33], [X(8), 17 - lift], [X(17), 9 - lift * 0.5], [X(27), 8], [X(28), 17], [X(25), 29], [X(18), 36], [X(2), 39]];
      poly(up, "#181028");
      const inner = up.map(p => [35 + s * 4 + (p[0] - 35 - s * 4) * 0.8, 29 + (p[1] - 29) * 0.78]);
      poly(inner, (x, y) => pick(wing, 1.05 - Math.hypot(x - 35, y - 34) / 34 + (y < 22 ? 0.1 : 0)));
      for (const v of [[22, 13], [24, 24], [17, 33], [13, 15]]) line(35 + s * 4, 33, X(v[0] * 0.92), v[1] - lift * 0.3, "#181028");
    });
    part(() => {
      const low = [[X(0), 39], [X(14), 38], [X(22), 43 + lift * 0.5], [X(20), 53 + lift], [X(13), 61], [X(7), 58], [X(1), 48]];
      poly(low, "#181028");
      const inner = low.map(p => [35 + s * 5 + (p[0] - 35 - s * 5) * 0.74, 45 + (p[1] - 45) * 0.72]);
      poly(inner, (x, y) => pick(vio, 1.02 - Math.hypot(x - 35, y - 39) / 28));
      line(35 + s * 4, 42, X(12), 55, "#181028");
      line(35 + s * 4, 42, X(17), 45, "#181028");
    });
    // 白斑
    for (const d of [[26, 11, 1.6], [26.5, 17, 1.3], [25, 23, 1.3], [22.5, 29, 1], [21, 9.5, 1], [20, 46, 1.2], [18, 53, 1.3], [13, 58, 1]]) {
      const y = d[1] - (d[1] < 15 ? lift * 0.4 : 0) + (d[1] > 40 ? lift * 0.6 : 0);
      ell(X(d[0] * 0.98), y, d[2], d[2], "#ffffff");
    }
  }
  side(-1);
  side(1);
  // 背中を向けた人物
  const skin = ["#d08868", "#f0b28c", "#ffd2aa"];
  part(() => { rect(30, 50, 4, 11, skin); rect(37, 50, 4, 11, skin); });
  part(() => { rr(29, 59, 6, 4, 1, ["#5a2418", "#8c3c24"]); rr(36, 59, 6, 4, 1, ["#5a2418", "#8c3c24"]); });
  part(() => {
    poly([[31, 32], [40, 32], [42, 43], [46, 53], [25, 53], [29, 43]], ["#b84870", "#e06c90", "#f89cb4", "#ffc8d4"]);
    line(30, 43, 41, 43, "#fff0c0");
  });
  part(() => { seg(30, 35, 27, 46, 1.8, 1.5, skin); seg(41, 35, 44, 46, 1.8, 1.5, skin); });
  part(() => {
    ell(35.5, 25, 8.5, 8.5, ["#4a1c10", "#6e2e18", "#985028", "#c47c3c"]);
    poly([[28, 27], [43, 27], [40, 36], [35, 33], [31, 36]], ["#4a1c10", "#6e2e18", "#985028"]);
  });
  line(35, 18, 35, 24, "#4a1c10");
  line(31, 21, 33, 19, "#e8a860");
  // 鱗粉
  for (let i = 0; i < 10; i++) {
    const t = ((f + i * 19) % 48) / 48;
    const s = i % 2 ? 1 : -1;
    const x = 35 + s * (10 + (i * 7) % 18) * open + Math.sin(t * 9 + i) * 2, y = 30 + t * 32 + (i % 4) * 2;
    if (y > 65) continue;
    fx(x, y, i % 3 ? "#b0c4ff" : "#f0c8ff");
    if ((f + i) % 6 < 3) { fx(x + 1, y, "#7c8cf4"); fx(x, y - 1, "#ffffff"); }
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
return butterfly_wings_back_16bit;
},
function(){
const zipline_ride_16bit = (() => {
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
  const wood = ["#4a2a18", "#6e4022", "#985c30", "#c4844a"];
  const skin = ["#d08868", "#f0b28c", "#ffd2aa"];
  const g = f < 36 ? Math.pow(f / 36, 1.6) : 1 - ease(36, 47, f);
  const fast = f > 10 && f < 36;
  const rope = x => 14 + (x - 8) * 22 / 54;
  // 地面
  ell(11, 60, 5, 2.4, ["#2c6a34", "#48943c", "#7cc04c"]);
  ell(59, 60, 5, 2.4, ["#2c6a34", "#48943c", "#7cc04c"]);
  // 支柱
  part(() => {
    rect(8, 10, 5, 50, wood);
    seg(10, 25, 17, 59, 1.2, 1.2, wood);
  });
  part(() => {
    rect(58, 31, 5, 29, wood);
    seg(59, 42, 53, 59, 1.2, 1.2, wood);
  });
  for (let y = 14; y < 58; y += 9) line(9, y, 11, y + 1, wood[0]);
  part(() => { rect(7, 9, 7, 3, ["#8c1c30", "#d83844", "#ff7060"]); rect(57, 30, 7, 3, ["#8c1c30", "#d83844", "#ff7060"]); });
  const flag = Math.round(Math.sin(ph * 4));
  part(() => poly([[14, 9], [23, 11 + flag], [14, 13]], ["#c88c10", "#ffc828", "#fff08a"]));
  // 綱
  line(9, 13, 61, 35, "#e8d8b0");
  line(9, 14, 61, 36, "#8c6c44");
  // 滑車と乗り手
  const x = 20 + g * 26;
  const y = rope(x);
  const swing = fast ? 3 : Math.round(Math.sin(ph * 4));
  const bx = x - swing, by = y + 17;
  part(() => { path([[x, y + 3], [bx, by + 5]], 0.8, 0.8, ["#3c4466", "#747ea8"]); });
  part(() => {
    seg(bx + 1, by + 5, bx + 8, by + 6, 2.6, 2.2, ["#1c2c60", "#2c4890", "#4c70bc"]);
    seg(bx + 8, by + 6, bx + 11 - swing, by + 12, 2.2, 1.8, ["#1c2c60", "#2c4890", "#4c70bc"]);
  });
  part(() => ell(bx + 12 - swing, by + 13, 2.8, 2, ["#8c1c30", "#d83844", "#ff7060"]));
  part(() => seg(bx - 1, by - 2, bx, by + 4, 4, 4.2, ["#b85c10", "#e8881c", "#ffb038", "#ffd470"]));
  part(() => ell(bx, by + 8, 7, 2, wood));
  part(() => seg(bx - 3, by - 1, x - 3, y + 6, 1.8, 1.4, skin));
  part(() => {
    ell(bx - 1.5, by - 6, 6.2, 6, skin);
  });
  part(() => {
    ell(bx - 2, by - 11, 6.4, 3.4, ["#1c6a44", "#2c9c5c", "#5cd07c"]);
    rect(Math.round(bx - 8), Math.round(by - 10), 12, 1, "#1c6a44");
  });
  if (fast) part(() => poly([[bx - 6, by - 7], [bx - 12, by - 9], [bx - 7, by - 3]], "#8a4c28"));
  rect(Math.round(bx - 2), Math.round(by - 6), 2, 2, K); rect(Math.round(bx + 2), Math.round(by - 6), 2, 2, K);
  put(Math.round(bx - 2), Math.round(by - 6), "#ffffff"); put(Math.round(bx + 2), Math.round(by - 6), "#ffffff");
  line(bx, by - 2, bx + 1, by - 2, "#a8303c");
  put(bx - 4, by - 3, "#ff9c8c"); put(bx - 3, by - 3, "#ff9c8c");
  part(() => {
    seg(bx + 5, by + 1, x + 7, y + 6, 1.8, 1.5, skin);
    seg(x + 7, y + 6, x + 2, y + 4, 1.5, 1.8, skin);
  });
  part(() => rr(x - 2, y + 1, 5, 6, 1, ["#8c1c30", "#d83844", "#ff7060"]));
  part(() => ell(x, y, 3.6, 3.6, ["#3c4466", "#606a94", "#98a4cc", "#d8e0f8"]));
  put(x, y, "#181c34"); put(x - 1, y - 1, "#ffffff");
  // 風の線
  if (fast) {
    for (let i = 0; i < 5; i++) {
      const s = (f * 3 + i * 7) % 14;
      const sx = x - 9 - s, sy = y + 6 + i * 6;
      for (let k = 0; k < 7; k++) {
        const px = sx - k, py = sy - k * 0.4;
        if (px > 13) fx(px, py, k < 3 ? "#7ca4e0" : "#aac8f0");
      }
    }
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
return zipline_ride_16bit;
},
function(){
const towel_warmer_16bit = (() => {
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
  const white = ["#8894b4", "#b4bed6", "#dae0ee", "#f2f5fc", "#ffffff"];
  const open = ease(6, 18, f) - ease(34, 46, f);
  // 本体
  part(() => {
    rr(12, 17, 42, 44, 4, white);
  });
  for (const x of [16, 46]) part(() => rect(x, 61, 5, 3, ["#2c3048", "#474e70"]));
  rect(14, 19, 38, 5, "#dae0ee");
  rect(17, 20, 9, 3, "#1c3c48"); line(18, 21, 20, 21, "#60f0b0"); line(22, 21, 24, 21, "#60f0b0");
  ell(47, 21.5, 2, 2, f % 24 < 12 ? "#ff8c28" : "#c85a14"); ell(41, 21.5, 2, 2, "#8894b4");
  // 庫内
  rect(16, 26, 34, 31, "#5c4660");
  rect(17, 27, 32, 29, "#7c5c74");
  line(16, 41, 49, 41, "#c0c8dc"); line(16, 56, 49, 56, "#c0c8dc");
  function towel(x, y, ramp) {
    part(() => {
      ell(x, y, 5.6, 5.4, ramp);
      let px = x, py = y;
      for (let k = 1; k < 18; k++) {
        const a = k * 0.55, r = k * 0.22;
        const nx = x + Math.cos(a) * r, ny = y + Math.sin(a) * r;
        line(px, py, nx, ny, ramp[0]);
        px = nx; py = ny;
      }
    }, "#3c2c44");
  }
  const pink = ["#c85878", "#ec84a0", "#ffb4c4", "#ffdce4"];
  const blue = ["#3c80b8", "#60a8dc", "#98d0f4", "#d0eeff"];
  const cream = ["#c89c54", "#e8c27c", "#fce0a4", "#fff4d4"];
  towel(23, 35, pink); towel(35, 35, cream); towel(44, 36, blue);
  towel(22, 50, blue); towel(33, 50, pink); towel(44, 50, cream);
  // 左開きのガラス扉
  const w = Math.round(36 - open * 31);
  const skew = Math.round(open * 4);
  part(() => {
    const q = [[15, 25], [15 + w, 25 - skew], [15 + w, 58 + skew], [15, 58]];
    if (open < 0.02) {
      rect(15, 25, 36, 2, white); rect(15, 56, 36, 2, white); rect(15, 25, 2, 33, white); rect(49, 25, 2, 33, white);
    } else {
      poly(q, "#b8e4f8");
      for (let i = 0; i < 4; i++) line(q[i][0], q[i][1], q[(i + 1) % 4][0], q[(i + 1) % 4][1], "#ffffff");
      line(17, 42, 15 + w * 0.6, 29, "#ffffff"); line(17, 46, 15 + w * 0.7, 31, "#d8f4ff");
    }
    const hx = 15 + w - 3;
    rect(hx, 36, 2, 12, "#606a94");
  }, "#606a94");
  if (open < 0.3) {
    line(18, 40, 27, 28, "#ffffff"); line(19, 41, 28, 29, "#d8f4ff"); line(22, 42, 27, 35, "#d8f4ff");
    line(38, 54, 46, 43, "#d8f4ff");
  }
  // あふれる湯気
  if (open > 0.3) {
    for (let i = 0; i < 6; i++) {
      const t = ((f * 2 + i * 8) % 48) / 48;
      const x = 24 + i * 5.5 + Math.sin(t * 6 + i) * 3, y = 32 - t * 24;
      const r = (1 + Math.sin(t * Math.PI) * 2.6) * open;
      for (let yy = -3; yy <= 3; yy++) {
        for (let xx = -3; xx <= 3; xx++) {
          const d = Math.hypot(xx, yy);
          if (d <= r) fx(x + xx, y + yy, d > r - 1 ? (xx + yy > 0 ? "#a8b4d8" : "#e4eaf8") : "#ffffff");
        }
      }
    }
  } else {
    steam(26, 14, f, 4, 7); steam(40, 14, f, 16, 7);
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
return towel_warmer_16bit;
},
function(){
const mead_horn_16bit = (() => {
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
  const horn = ["#4a2814", "#76441e", "#a86c30", "#d09c54", "#f0d09c"];
  const silver = ["#58608c", "#8c96b8", "#c0cadf", "#eef4ff"];
  const mead = ["#b86a08", "#e8980c", "#ffc420", "#ffe25c"];
  // 台座
  part(() => {
    path([[19, 56], [28, 46]], 2, 2, silver);
    path([[36, 57], [28, 46]], 2, 2, silver);
    ell(19, 59, 4, 2.4, silver); ell(37, 60, 4, 2.4, silver);
  });
  // 角
  const P0 = [23, 24], P1 = [24, 50], P2 = [44, 62], P3 = [61, 43];
  const bez = t => {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * P0[i] + 3 * u * u * t * P1[i] + 3 * u * t * t * P2[i] + t * t * t * P3[i]);
  };
  const rad = t => 13.5 * (1 - t) + 1.2;
  part(() => {
    for (let i = 0; i < 40; i++) {
      const a = bez(i / 40), b = bez((i + 1) / 40);
      seg(a[0], a[1], b[0], b[1], rad(i / 40), rad((i + 1) / 40), horn);
    }
  });
  function band(t, w, ramp) {
    const a = bez(t), b = bez(t + w);
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    for (let y = 6; y < 66; y++) {
      for (let x = 6; x < 66; x++) {
        const u = ((x - a[0]) * dx + (y - a[1]) * dy) / L, v = (x - a[0]) * nx + (y - a[1]) * ny;
        if (u >= 0 && u <= L && Math.abs(v) <= rad(t) + 1) on(x, y, pick(ramp, 0.55 + v / (rad(t) + 1) * 0.45));
        if ((u >= -1 && u < 0 || u > L && u <= L + 1) && Math.abs(v) <= rad(t) + 1) on(x, y, K);
      }
    }
  }
  band(0.2, 0.07, silver);
  band(0.55, 0.06, silver);
  for (const t of [0.235, 0.58]) { const p = bez(t); put(p[0], p[1], "#30c8e0"); put(p[0] + 1, p[1], "#30c8e0"); put(p[0], p[1] - 1, "#c8f8ff"); }
  for (const t of [0.36, 0.42, 0.72]) { const p = bez(t); line(p[0] - 2, p[1] + 2, p[0] + 2, p[1] - 2, horn[3]); }
  const e = bez(1);
  part(() => ell(e[0], e[1], 3, 3, silver));
  // 縁と酒
  part(() => ell(23, 22, 17, 7.5, silver));
  for (let x = 10; x < 38; x += 5) put(x, 27 + Math.round(2 * Math.sin((x - 6) / 34 * Math.PI)), "#58608c");
  ell(23, 21, 14, 5, mead);
  // 泡
  const bub = [[13, 20, 3.6], [19, 16, 5], [27, 17, 4.6], [33, 20, 3.4], [23, 20, 4.4], [17, 21, 3.2], [29, 21, 3.2]];
  bub.forEach((b, i) => {
    const s = Math.sin(ph * 3 + i * 2) * 0.6;
    part(() => ell(b[0], b[1] - s, b[2] + s * 0.4, b[2] * 0.85 + s * 0.4, ["#e0b860", "#f8dc90", "#fff0c4", "#ffffff"]), "#c8902c");
  });
  // あふれる泡
  const t = f % 48;
  const len = 4 + ease(0, 30, t) * 12 - ease(40, 47, t) * 12;
  part(() => {
    seg(11, 23, 10, 23 + len, 2.6, 1.8, ["#e0b860", "#f8dc90", "#fff0c4", "#ffffff"]);
    ell(10, 24 + len, 2.4, 2.8, ["#e0b860", "#f8dc90", "#fff0c4", "#ffffff"]);
  }, "#a86c1c");
  // 蜜の滴
  const d = (f + 20) % 24;
  const dy = 31 + d * d * 0.055;
  part(() => { ell(36, dy, 2, 2.4, mead); put(36, dy - 3, mead[2]); });
  put(35, dy - 1, "#ffffff");
  [[8, 10], [39, 9], [51, 24]].forEach((p, i) => {
    const s = (f + i * 8) % 24;
    if (s < 10) spark(p[0], p[1], s < 3 || s > 6 ? 1 : 2, "#ffcc30");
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
return mead_horn_16bit;
},
function(){
const paper_cutting_red_16bit = (() => {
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
  const red = ["#6e0a1c", "#9c1024", "#c81a2c", "#e83438", "#ff6a5c"];
  const open = 0.93 + 0.07 * Math.sin(ph);
  const rot = Math.sin(ph) * 0.07;
  const C = Math.cos(rot), Sn = Math.sin(rot);
  const beam = ((f * 2) % 96) - 20;
  // 1＝紙、0＝透かし。上下に魚、左右に花、中央に花
  function fish(u, v) {
    const bend = v - u * u * 0.012;
    if ((u * u) / 56 + (bend * bend) / 18 <= 1) {
      if (Math.hypot(u - 4, bend + 0.5) < 1.3) return 0;
      if (Math.abs(u - 1 + bend * bend * 0.12) < 0.6 && Math.abs(bend) < 3) return 0;
      return 1;
    }
    // 二股の尾びれ
    if (u < -5 && u > -12.5 && Math.abs(bend) < (-u - 5) * 0.75 + 0.6) return u < -9.5 && Math.abs(bend) < (-u - 9.5) * 0.9 ? 0 : 1;
    if (u > -3 && u < 2 && Math.abs(bend) > 3.6 && Math.abs(bend) < 6.2 - (u + 3) * 0.5) return 1;
    return 0;
  }
  function flower(u, v, size) {
    const r = Math.hypot(u, v), a = Math.atan2(v, u);
    const edge = size * (0.62 + 0.38 * Math.pow(Math.abs(Math.cos(a * 2.5)), 0.5));
    if (r > edge) return 0;
    if (r > 1.6 && r < 2.8) return 0;
    if (r > 3.6 && r < edge - 1.4 && Math.abs(Math.sin(a * 2.5)) < 0.24) return 0;
    return 1;
  }
  for (let y = 4; y < 67; y++) {
    for (let x = 4; x < 67; x++) {
      const dx = (x - 35) / open, dy = (y - 35) / open;
      const u = dx * C + dy * Sn, v = -dx * Sn + dy * C;
      const r = Math.hypot(u, v), a = Math.atan2(v, u);
      const scallop = 27.4 + 2.2 * Math.abs(Math.cos(a * 8));
      if (r > scallop) continue;
      let paper = false;
      if (r > 23) {
        paper = true;
        const k = ((a / 6.2832 * 16 + 0.5) % 1 + 1) % 1;
        if (Math.hypot((k - 0.5) * r * 0.39, r - 25.8) < 1.6) paper = false;
      } else {
        if (fish(u - 2, -v - 16) || fish(-u - 2, v - 16)) paper = true;
        if (flower(u - 17, v, 6.5) || flower(u + 17, v, 6.5) || flower(u, v, 7.6)) paper = true;
        for (let i = 0; i < 4; i++) {
          const q = i * Math.PI / 2 + Math.PI / 4;
          const lu = u * Math.cos(q) + v * Math.sin(q), lv = -u * Math.sin(q) + v * Math.cos(q);
          if (Math.abs(lv) < 0.8 && lu > 7 && lu < 24) paper = true;
          if ((lu - 18) * (lu - 18) + lv * lv < 6) paper = lu < 17 || Math.abs(lv) > 0.6;
        }
      }
      const glow = Math.abs(x + y * 0.5 - 17 - beam);
      if (paper) {
        put(x, y, pick(red, 0.66 - (x - 35 + y - 35) / 120 + (glow < 3 ? 0.28 : 0)));
      } else {
        put(x, y, glow < 4 ? "#ffffff" : glow < 9 ? "#fffbd0" : r < 14 ? "#ffe08a" : "#ffedc0");
      }
    }
  }
  const s = f % 24;
  if (s < 10) spark(60, 10, s < 3 || s > 6 ? 1 : 2, "#ffcc30");
  else if (s > 12 && s < 22) spark(9, 60, s < 15 || s > 18 ? 1 : 2, "#ffcc30");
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
return paper_cutting_red_16bit;
},
function(){
const petanque_balls_16bit = (() => {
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
  const steel = ["#2e3450", "#56607e", "#8a94b0", "#c2cbdd", "#eef3fc", "#ffffff"];
  // 砂地
  part(() => {
    ell(35, 48, 29, 15, ["#a87a3c", "#c4964e", "#dab066", "#ecca86"]);
    ell(34, 45, 25, 11, ["#d0a45c", "#dcb46e", "#e8c682"]);
  });
  for (let i = 0; i < 70; i++) {
    const x = 9 + (i * 37) % 53, y = 37 + (i * 23) % 24;
    if (has(x, y)) put(x, y, i % 3 === 0 ? "#fbe4ac" : i % 3 === 1 ? "#b4863f" : "#cc9c54");
  }
  // 転がる球：0-18で寄り、当たって、後半ゆっくり戻る
  const go = f < 18 ? 1 - Math.pow(1 - f / 18, 1.8) : f < 30 ? 1 : 1 - ease(30, 47, f);
  const push = ease(18, 24, f) - ease(32, 46, f);
  const mx = 15 + go * 14.5, my = 52 - go * 4;
  const spin = mx / 4.5;
  function ball(x, y, r, a) {
    ell(x + 2.5, y + r - 1.5, r + 0.5, 3, "#8a6030");
    part(() => {
      ell(x, y, r, r, steel);
      for (let t = -r + 1; t < r - 1; t++) {
        const w = Math.sqrt(Math.max(0, r * r - t * t));
        const c = Math.cos(a), s = Math.sin(a);
        for (const off of [-2.2, 2.2]) {
          const bow = off + Math.sin(a * 1.3) * w * 0.3;
          const px = x + c * t - s * bow, py = y + s * t + c * bow;
          if (Math.hypot(px - x, py - y) < r - 1.2) put(px, py, "#56607e");
        }
      }
      ell(x - r * 0.38, y - r * 0.42, r * 0.22, r * 0.2, "#ffffff");
    });
  }
  ball(47, 31, 8.5, -0.5);
  // 黄色い的球
  ball(43 + push * 6, 46 - push * 1.5, 10.5, 0.7 + push * 1.4);
  ell(59, 56.5, 3.4, 1.6, "#8a6030");
  part(() => ell(57.5, 54, 3.8, 3.8, ["#9a5c08", "#d89410", "#ffc820", "#ffe860", "#fffbd0"]));
  ball(mx, my, 10.5, spin);
  if (f > 2 && f < 16) {
    for (let i = 0; i < 4; i++) {
      const x = mx - 12 - i * 2 - (f % 3), y = my + 7 + (i % 2) * 3;
      if (x > 3) { fx(x, y, "#ecca86"); fx(x, y - 1, "#c4964e"); }
    }
  }
  if (f >= 18 && f < 25) {
    const x = 37, y = 43, k = f - 18;
    spark(x, y, k < 3 ? 3 : 2, "#ffd020");
    for (const d of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      fx(x + d[0] * (3 + k), y + d[1] * (3 + k), "#ffffff");
      fx(x + d[0] * (4 + k), y + d[1] * (4 + k), "#e8841c");
    }
  }
  if (f % 24 >= 8 && f % 24 < 14) spark(43, 27, 2, "#d8ecff");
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
return petanque_balls_16bit;
},
function(){
const kodama_16bit = (() => {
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
  const spirit = ["#7cbcaa", "#a8dcc4", "#cff0da", "#ecfdee", "#ffffff"];
  const bark = ["#3a2418", "#5c3a22", "#825430", "#a8743e"];
  const moss = ["#1f5a30", "#348040", "#58a844", "#94d058", "#c8ec7c"];
  // 枝
  part(() => {
    path([[10, 58], [23, 55], [44, 57], [59, 51]], 4.4, 2.6, bark);
    path([[46, 57], [55, 62], [61, 62]], 2, 1.2, bark);
    path([[16, 56], [12, 48]], 1.8, 1, bark);
  });
  line(12, 59, 20, 57, bark[0]); line(36, 59, 44, 60, bark[0]); line(52, 55, 58, 53, bark[0]);
  for (const m of [[13, 54, 4.6, 2.6], [21, 52, 6, 3], [47, 53, 7, 3], [55, 50, 4, 2.2], [32, 55, 8, 2.6]]) {
    part(() => ell(m[0], m[1], m[2], m[3], moss), "#173a24");
    put(m[0] - 2, m[1] - 1, moss[4]); put(m[0] + 2, m[1], moss[1]);
  }
  for (const l of [[12, 46, -1], [58, 46, 1]]) {
    part(() => ell(l[0] + l[2], l[1], 3.4, 2.2, moss));
    put(l[0], l[1], moss[4]);
  }
  // 体
  const skin = (x, y, v) => ((x + y) % 2 && v < 0.5 ? "#a8dcc4" : null);
  part(() => {
    poly([[29, 37], [40, 37], [43, 52], [26, 52]], spirit);
  }, "#2c5c58");
  part(() => {
    seg(29, 40, 24, 49, 2.4, 2, spirit);
    seg(40, 40, 45, 49, 2.4, 2, spirit);
  }, "#3c7c70");
  const kick = Math.round(Math.sin(ph * 2));
  part(() => {
    seg(31, 51, 29 - kick, 61, 2.6, 2.2, spirit);
    seg(39, 51, 41 + kick, 61, 2.6, 2.2, spirit);
  }, "#2c5c58");
  // 頭をくるりと傾ける（かたかた震える）
  const tilt = 0.42 * Math.sin(ph) + (f >= 30 && f < 40 ? (f % 2 ? 0.12 : -0.12) : 0);
  const c = Math.cos(tilt), s = Math.sin(tilt);
  const px = 34.5, py = 38;
  const at = (u, v) => [px + u * c - v * s, py + u * s + v * c];
  const h = at(0, -14);
  part(() => {
    for (let y = 6; y < 46; y++) {
      for (let x = 12; x < 58; x++) {
        const dx = x - h[0], dy = y - h[1];
        const u = dx * c + dy * s, v = -dx * s + dy * c;
        const nx = u / 15.5, ny = v / (v < 0 ? 15 : 13.5), d = nx * nx + ny * ny;
        if (d > 1) continue;
        let l = (-0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d)) * 0.7 + 0.34;
        if (d > 0.82 && nx > 0.2) l += 0.22;
        put(x, y, pick(spirit, l));
        const k = skin(x, y, l);
        if (k) put(x, y, k);
      }
    }
  }, "#2c5c58");
  const e1 = at(-6, -14), e2 = at(5.5, -12.5), m = at(0.5, -6);
  ell(e1[0], e1[1], 2.8, 3.6, "#1c3c40");
  ell(e2[0], e2[1], 2.3, 3, "#1c3c40");
  put(e1[0] - 1, e1[1] - 1, "#c8fff0"); put(e2[0] - 1, e2[1] - 1, "#c8fff0");
  ell(m[0], m[1], 1.8, 1.4 + (f >= 30 && f < 40 ? 0.8 : 0), "#1c3c40");
  // 頭の若葉
  const top = at(1, -27);
  part(() => {
    const l = at(5, -29.5);
    ell(l[0], l[1], 3.6, 2.2, moss);
    line(top[0], top[1], l[0], l[1], moss[1]);
  });
  // こぼれる光の粒
  for (let i = 0; i < 9; i++) {
    const t = ((f + i * 16) % 48) / 48;
    const x = (i % 2 ? 50 : 15) + Math.sin(i * 2.3 + t * 5) * 5 + (i % 3) * 2, y = 9 + (i % 4) * 3 + t * 34;
    fx(x, y, "#e8c830");
    if (t < 0.75 && (f + i) % 8 < 5) { fx(x - 1, y, "#8cd870"); fx(x + 1, y, "#8cd870"); fx(x, y - 1, "#8cd870"); fx(x, y + 1, "#8cd870"); fx(x, y, "#fff6a0"); }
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
return kodama_16bit;
},
function(){
const kebaya_16bit = (() => {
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
  const pink = ["#c86c8c", "#e890a8", "#f8b4c4", "#ffd4dc", "#fff0f2"];
  const batik = ["#3c1c10", "#5c2e14", "#80451c", "#a86428", "#e8c078"];
  const sway = Math.sin(ph * 2) * 2.4;
  const skin = ["#b87450", "#d8966c", "#f0b890"];
  // 首元と衣装掛けの芯
  part(() => { rect(32, 7, 7, 9, ["#8a5a30", "#b8844c", "#e0b070"]); ell(35.5, 7, 4.5, 2, ["#8a5a30", "#b8844c", "#e0b070"]); });
  // 腰巻き（蝋染め）
  part(() => {
    for (let y = 38; y <= 63; y++) {
      const t = (y - 38) / 25, off = sway * t * t;
      const half = 11 + 3 * Math.sin(Math.min(1, t * 2.2) * Math.PI / 2) - t * 2.4;
      for (let x = Math.round(35 + off - half); x <= Math.round(35 + off + half); x++) {
        const u = Math.round(x - 35 - off), w = y - 38;
        let l = 2 + (u < -half * 0.45 ? 1 : u > half * 0.5 ? -1 : 0);
        let c = batik[l];
        const d = ((u + w) % 8 + 8) % 8, e = ((u - w) % 8 + 8) % 8;
        if (d === 0 || e === 0) c = batik[4];
        else if (d === 4 && e === 4) c = "#f8e4b0";
        else if ((d === 4 && (e === 3 || e === 5)) || (e === 4 && (d === 3 || d === 5))) c = "#d09850";
        if (y > 59) c = y === 60 ? "#f8e4b0" : (y === 63 ? batik[1] : ((u % 4 + 4) % 4 < 2 ? "#e8c078" : batik[0]));
        put(x, y, c);
      }
    }
    line(39, 41, 39 + sway, 63, batik[0]);
    line(40, 41, 40 + sway, 63, "#c89048");
  });
  // 袖
  const s = Math.round(sway * 0.4);
  part(() => {
    path([[24, 18], [15, 28], [10 + s, 42]], 5.2, 3.4, pink);
  });
  part(() => {
    path([[47, 18], [56, 28], [61 + s, 42]], 5.2, 3.4, pink);
  });
  // 上衣
  part(() => {
    poly([[29, 13], [42, 13], [50, 17], [47, 28], [44, 34], [49 + sway * 0.4, 49], [40, 45], [35.5, 50], [31, 45], [22 + sway * 0.4, 49], [27, 34], [24, 28], [21, 17]], pink);
  });
  // 胸元の内衣
  poly([[30, 13], [41, 13], [35.5, 28]], ["#e8b088", "#f8c8a0"]);
  poly([[31, 20], [40, 20], [35.5, 29]], ["#b02c58", "#d44878"]);
  line(29, 13, 35, 30, "#fff4f4"); line(42, 13, 36, 30, "#fff4f4");
  line(28, 14, 34, 30, "#d8708c"); line(43, 14, 37, 30, "#d8708c");
  line(35.5, 31, 35.5, 47, "#d8708c");
  // ブローチ
  for (const y of [32, 38]) part(() => ell(35.5, y, 2.2, 2.2, ["#a86c10", "#e8ac20", "#ffe060", "#fff8c0"]), "#8c3c58");
  // 透け感と花の刺繍
  function bloom(x, y, i) {
    const lit = Math.floor((f + i * 7) / 4) % 6 === 0;
    const c = lit ? "#ffffff" : "#d8487c";
    put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c);
    put(x, y, "#ffc830");
    put(x + 2, y + 2, "#5ca878"); put(x + 1, y + 2, "#88c898");
    if (lit) spark(x, y, 2, "#ffd860");
  }
  for (let y = 16; y < 46; y += 3) {
    for (let x = 24 + (y % 2) * 2; x < 49; x += 5) if ((x + y) % 2 && (x < 29 || x > 42)) on(x, y, "#ffe4ea");
  }
  [[26, 20], [45, 21], [28, 40], [43, 41], [30, 27], [41, 29], [19, 25], [52, 25], [13 + s, 36], [58 + s, 36]].forEach((p, i) => bloom(p[0], p[1], i));
  for (let x = 24; x < 48; x += 3) on(Math.round(x + sway * 0.4), 46 - (x > 31 && x < 40 ? 1 : 0), "#fff8fa");
  // 手元
  part(() => { ell(10 + s, 45, 2.4, 2.8, skin); ell(61 + s, 45, 2.4, 2.8, skin); });
  line(8 + s, 42, 13 + s, 43, "#fff4f4"); line(58 + s, 43, 63 + s, 42, "#fff4f4");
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
return kebaya_16bit;
},
function(){
const archerfish_16bit = (() => {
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
  const silver = ["#5c6c90", "#8c9cbc", "#bcc8dc", "#e0e8f4", "#ffffff"];
  const leaf = ["#17492f", "#216638", "#348a40", "#58ac48", "#9cd468"];
  const hit = 18;
  const bob = Math.round(Math.sin(ph * 2) * 1.2);
  // 水中
  rr(7, 31, 56, 32, 7, (x, y) => (y < 34 ? "#a8e4f8" : y < 41 ? "#6cc4ec" : y < 51 ? "#489ed8" : "#3278b8"));
  for (let x = 9; x < 61; x++) {
    const y = 31 + Math.round(Math.sin(x * 0.42 + ph * 3));
    put(x, y - 1, "#d8f6ff"); put(x, y, "#ffffff");
  }
  for (const w of [[12, 14, 0], [57, 11, 2]]) {
    for (let k = 0; k < w[1]; k++) {
      const x = w[0] + Math.sin(k * 0.55 - ph * 2 + w[2]) * 1.6;
      put(x, 61 - k, leaf[2]); put(x + 1, 61 - k, leaf[1]);
    }
  }
  // 魚：口を斜め上へ
  const cx = 26, cy = 47 + bob, a = -0.55;
  const ux = Math.cos(a), uy = Math.sin(a);
  const at = (u, v) => [cx + ux * u - uy * v, cy + uy * u + ux * v];
  const wag = Math.sin(ph * 4) * 2;
  part(() => {
    poly([at(-11, -2), at(-18, -8 + wag), at(-16, wag * 0.6), at(-18, 7 + wag), at(-11, 2)], ["#c89820", "#e8c030", "#ffe060"]);
    poly([at(-9, -6), at(-5, -13), at(3, -7)], ["#3c4668", "#5c6c90", "#8c9cbc"]);
    poly([at(-9, 6), at(-7, 12), at(0, 7)], ["#c89820", "#e8c030", "#ffe060"]);
  });
  part(() => {
    for (let y = 30; y < 66; y++) {
      for (let x = 6; x < 52; x++) {
        const u = (x - cx) * ux + (y - cy) * uy, v = -(x - cx) * uy + (y - cy) * ux;
        const top = u > 0 ? 8.4 * (1 - Math.pow(u / 16, 1.5)) : 8.4 * (1 - Math.pow(u / -15, 2) * 0.72);
        const bot = 8.8 * (1 - Math.pow(Math.abs(u) / (u > 0 ? 16.5 : 17), 2));
        if (u > 15 || u < -13 || v < -Math.max(top, 1) || v > Math.max(bot, 1.5)) continue;
        let l = 0.62 - v / 24;
        if (v > 5) l += 0.2;
        let c = pick(silver, l);
        for (const b of [-9, -3, 3]) {
          if (Math.abs(u - b + v * 0.1) < 1.8 && v < 2.5 - (b === -3 ? -1.5 : 0)) c = v < -4 ? "#141828" : "#2c3454";
        }
        put(x, y, c);
      }
    }
  });
  const eye = at(8, -2.5);
  part(() => ell(eye[0], eye[1], 3.4, 3.4, ["#d8a018", "#ffd838", "#fff4a0"]));
  ell(eye[0] + 0.8, eye[1] - 0.6, 1.7, 1.8, "#141828");
  put(eye[0], eye[1] - 1, "#ffffff");
  const g0 = at(3, -5), g1 = at(2, 0), g2 = at(3.5, 5);
  line(g0[0], g0[1], g1[0], g1[1], "#5c6c90"); line(g1[0], g1[1], g2[0], g2[1], "#5c6c90");
  part(() => poly([at(-1, 1), at(-8, 3 + wag * 0.5), at(-2, 6)], ["#c89820", "#e8c030", "#ffe060"]));
  const mo = at(14.5, 0.5), m2 = at(10, 2.5);
  line(mo[0], mo[1], m2[0], m2[1], "#2c3454");
  // 枝と葉
  part(() => {
    path([[63, 9], [56, 11], [52, 17]], 1.6, 1.2, ["#3a2418", "#5c3a22", "#825430"]);
  });
  part(() => {
    poly([[55, 11], [53, 5], [44, 6], [41, 10], [48, 13]], leaf);
  });
  part(() => {
    poly([[56, 17], [52, 16], [43, 19], [39, 23], [48, 24], [55, 21]], leaf);
    line(41, 22, 54, 18, leaf[4]);
  });
  // 虫：撃たれて落ち、また戻る
  let bx = 45, by = 16;
  if (f >= hit && f < 34) {
    const t = f - hit;
    bx = 45 + t * 0.6; by = 16 + t * t * 0.09 - Math.min(t, 3);
  } else if (f >= 34) {
    bx = 63 - ease(34, 47, f) * 18; by = 27 - ease(34, 47, f) * 11;
  }
  if (by < 30) {
    part(() => {
      ell(bx, by, 3.6, 3, ["#8c1420", "#c8202c", "#f0443c", "#ff8a6c"]);
      ell(bx - 3, by - 0.5, 2, 2, "#2c2438");
    });
    line(bx, by - 2, bx + 1, by + 2, "#2c2438");
    put(bx + 2, by - 1, "#141828"); put(bx - 3, by - 1, "#ffffff");
    if (f >= 34) { fx(bx, by - 4 - (f % 2), "#8c9cbc"); fx(bx + 1, by - 5 - (f % 2), "#8c9cbc"); }
  } else {
    for (const d of [[-3, -1], [-2, -3], [0, -4], [2, -3], [3, -1]]) { fx(bx + d[0], 30 + d[1], "#e8faff"); fx(bx + d[0], 31 + d[1], "#6cc4ec"); }
  }
  // 水の弾
  const tip = at(16.5, 0.5);
  if (f >= 11 && f <= hit + 1) {
    const t = Math.min(1, (f - 11) / (hit - 11));
    for (let k = 0; k < 5; k++) {
      const tt = t - k * 0.09;
      if (tt < 0) continue;
      const x = tip[0] + (44 - tip[0]) * tt, y = tip[1] + (17 - tip[1]) * tt - Math.sin(tt * Math.PI) * 2;
      fx(x, y, "#2f8fd0"); fx(x + 1, y, k < 2 ? "#63c0ee" : "#2f8fd0");
      if (k < 3) { fx(x, y - 1, "#e8faff"); fx(x + 1, y - 1, "#63c0ee"); fx(x - 1, y, "#14609c"); fx(x, y + 1, "#14609c"); }
    }
  }
  if (f >= hit && f < hit + 5) spark(44, 16, f < hit + 2 ? 4 : 2, "#8fd8ff");
  // 泡
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 16) % 48;
    const x = 46 + i * 4 + Math.sin(t * 0.3) * 1.5, y = 59 - t * 0.5;
    fx(x, y, "#d8f6ff"); if (i) fx(x + 1, y, "#a8e4f8");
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
return archerfish_16bit;
},
function(){
const douhua_16bit = (() => {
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
  const bowl = ["#2c4878", "#40689c", "#5c8cc0", "#8cb8e4", "#c4e0fc"];
  const tofu = ["#c8b898", "#e4d8bc", "#f6eeda", "#fffaee", "#ffffff"];
  const amber = ["#8a3c08", "#b85c0c", "#e08818", "#ffb830"];
  const amp = Math.exp(-((f % 24)) / 11);
  const wob = Math.sin((f % 24) * Math.PI / 3) * amp;
  // 碗の奥の縁
  part(() => ell(35, 37, 29, 10, ["#8c98b8", "#c8d4ec", "#eef4ff"]));
  ell(35, 38, 25, 7.5, "#40689c");
  // ぷるんと揺れる豆花
  const h = 20 + wob * 3.6, w = 21 - wob * 2.4, lean = wob * 2.2;
  part(() => {
    for (let y = Math.round(40 - h); y <= 44; y++) {
      const t = (40 - y) / h;
      const half = t >= 0 ? w * Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.3))) : w * Math.sqrt(Math.max(0, 1 - Math.pow((y - 40) / 6, 2)));
      const off = lean * Math.max(0, t);
      for (let x = Math.round(35 + off - half); x <= Math.round(35 + off + half); x++) {
        const nx = (x - 35 - off) / w;
        let l = 0.6 - nx * 0.35 + t * 0.3;
        if (Math.abs(nx) > 0.82) l -= 0.18;
        put(x, y, pick(tofu, l));
      }
    }
  });
  const top = 40 - h;
  const X = v => 35 + lean * 0.8 + v;
  // 琥珀の蜜
  part(() => {
    poly([[X(-10), top + 6], [X(-5), top + 1], [X(4), top], [X(11), top + 4], [X(12), top + 8], [X(9), top + 13], [X(7), top + 9], [X(2), top + 8], [X(-3), top + 10], [X(-5), top + 15], [X(-8), top + 9]], amber);
  }, "#8a3c08");
  line(X(-6), top + 4, X(-2), top + 2, "#ffe080");
  put(X(-5), top + 13, "#ffd860"); put(X(9), top + 10, "#ffd860");
  // 小豆と落花生
  for (const b of [[-9, 6], [-5, 4], [-8, 3], [-4, 7], [-2, 4]]) {
    part(() => ell(X(b[0]), top + b[1], 2.2, 1.8, ["#4c101c", "#7c2030", "#a83848", "#d0646c"]), "#3c0c18");
    put(X(b[0]) - 1, top + b[1] - 1, "#f0a0a0");
  }
  for (const n of [[4, 3], [8, 6], [3, 6]]) {
    part(() => { ell(X(n[0]), top + n[1], 2.6, 2, ["#b07834", "#dca858", "#f8d488", "#fff0c0"]); }, "#7c4c1c");
    line(X(n[0]) - 1, top + n[1], X(n[0]) + 1, top + n[1], "#c89040");
  }
  part(() => ell(X(1), top - 1, 2.4, 2.2, ["#1f5a30", "#348040", "#94d058"]));
  // 碗の手前
  part(() => {
    for (let y = 37; y <= 59; y++) {
      for (let x = 6; x <= 64; x++) {
        const nx = (x - 35) / 29;
        if (Math.abs(nx) > 1) continue;
        const lip = 37 + 10 * Math.sqrt(1 - nx * nx) - 1.5;
        const t = (y - 37) / 22;
        const half = Math.sqrt(Math.max(0, 1 - Math.pow(t, 2.4)));
        if (y < lip || Math.abs(nx) > half) continue;
        let l = 0.72 - nx * 0.42 - t * 0.25;
        if (y < lip + 2) { put(x, y, pick(["#8c98b8", "#c8d4ec", "#eef4ff", "#ffffff"], l + 0.2)); continue; }
        put(x, y, pick(bowl, l));
      }
    }
    rr(25, 59, 21, 4, 1, bowl);
  });
  for (let x = 13; x <= 57; x += 11) {
    const y = 52 - Math.round(Math.abs(x - 35) * 0.05);
    for (const d of [[0, -2], [-2, 0], [2, 0], [0, 2], [0, 0]]) on(x + d[0], y + d[1], "#eef6ff");
    on(x + 5, y + 1, "#c4e0fc"); on(x + 6, y, "#c4e0fc");
  }
  line(12, 45, 14, 49, "#c4e0fc");
  if (f % 24 < 9) spark(Math.round(X(-13)), Math.round(top + 8), f % 24 < 3 ? 1 : 2, "#ffe48a");
  steam(20, 19, f, 3, 10);
  steam(52, 21, f, 15, 10);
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
return douhua_16bit;
}
]);
