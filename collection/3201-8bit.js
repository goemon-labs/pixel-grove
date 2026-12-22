window.pixelBatch("3201-8bit",[
function(){
const clenchedfist_8bit = (() => {
  // 握りこぶし　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const k = f >= 6 && f < 16 ? 1 : 0, dy = k, sh = k && f % 2 ? 1 : 0;
    const fx = [4, 8, 12, 16], fw = [3, 3, 3, 2], tp = [6, 5, 5, 6];
    for (let i = 0; i < 4; i++) {
      const x = fx[i] + (i === 3 ? sh : 0), top = tp[i] + dy;
      rect(x, top, fw[i], 11 + dy - top, "s");
      rect(x, top, fw[i] - 1, 1, "h");
      rect(x + fw[i] - 1, top + 1, 1, 10 + dy - top, "m");
    }
    for (const x of [7, 11]) rect(x, 6 + dy, 1, 5, "K");
    rect(15 + sh, 6 + dy, 1, 5, "K");
    rect(4, 11 + dy, 14, 1, "K");
    rect(4, 12 + dy, 14, 5 - k, "m");
    rect(4, 12 + dy, 11, 3, "s");
    rect(5, 12 + dy, 8, 1, "h");
    rect(4, 15 + dy, 11, 1, "K");
    rect(5, 16 + dy, 12, 1, "d");
    del(4, 16 + dy); del(17, 16 + dy);
    if (k) for (const q of [[2, 6], [2, 7], [2, 10], [19, 6], [19, 7], [19, 10]]) post.push([q[0], q[1], "K"]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return clenchedfist_8bit;
},
function(){
const okhand_8bit = (() => {
  // OKサインの手　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const k = f >= 4 && f < 12 ? 1 : 0, w = (f >> 2) & 1;
    rect(6, 11, 11, 7, "s");
    rect(6, 17, 11, 1, "m"); rect(16, 12, 1, 6, "m");
    const fy = [-w, w - 1 + 1, 0];
    rect(9, 3 + fy[0], 2, 9, "s"); rect(12, 4 + fy[1], 2, 8, "s"); rect(15, 6 + fy[0], 2, 6, "s");
    for (const q of [[9, 3 + fy[0]], [12, 4 + fy[1]], [15, 6 + fy[0]]]) put(q[0], q[1], "h");
    rect(10, 4 + fy[0], 1, 8, "s");
    rect(11, 4, 1, 8, "K"); rect(14, 6, 1, 6, "K");
    for (const q of [[10, 6 + fy[0]]]) put(q[0], q[1], "s");
    ell(6.5, 8, 3.6, 3.6, "s");
    rect(4, 10, 3, 3, "s");
    if (k) { rect(5, 8, 2, 2, ""); rect(5, 8, 2, 2, "d"); del(5, 8); del(6, 8); del(5, 9); del(6, 9); }
    else { for (let y = 7; y < 10; y++) for (let x = 5; x < 8; x++) del(x, y); }
    put(4, 5, "h"); put(5, 4, "h");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return okhand_8bit;
},
function(){
const rocksign_8bit = (() => {
  // ロックサインの手　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const th = 0.2 * Math.sin(f * Math.PI / 6);
    rect(5, 10, 10, 8, "s");
    rect(5, 3, 3, 8, "s"); rect(13, 5, 2, 6, "s");
    put(5, 3, ""); put(5, 4, "s"); put(13, 5, ""); 
    rect(5, 3, 2, 1, "h"); put(13, 5, "h");
    rect(7, 4, 1, 7, "m"); rect(14, 6, 1, 5, "m");
    rect(8, 8, 5, 3, "s");
    rect(10, 8, 1, 3, "K");
    rect(8, 8, 2, 1, "h"); rect(11, 8, 2, 1, "h");
    rect(7, 11, 7, 1, "K");
    rect(7, 12, 6, 2, "s"); rect(8, 12, 4, 1, "h");
    rect(7, 14, 7, 1, "K");
    rect(5, 15, 10, 3, "m"); rect(5, 15, 2, 3, "s");
    rect(14, 11, 1, 7, "m");
    shear(0, 19, (y) => Math.round(th * (18 - y)));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return rocksign_8bit;
},
function(){
const prayhands_8bit = (() => {
  // 祈りの合わせ手　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const dy = Math.round(1.2 * Math.sin(f * Math.PI / 12));
    rect(12, 6 + dy, 3, 11, "m"); rect(14, 8 + dy, 1, 9, "d");
    rect(8, 4 + dy, 5, 13, "s"); del(8, 4 + dy); del(12, 4 + dy);
    rect(9, 4 + dy, 3, 1, "h"); rect(8, 5 + dy, 1, 4, "h");
    rect(8, 9 + dy, 5, 1, "m");
    rect(8, 15 + dy, 5, 2, "m");
    rect(6, 11 + dy, 2, 4, "s"); rect(6, 11 + dy, 1, 3, "h");
    rect(13, 5 + dy, 1, 1, "K"); rect(13, 9 + dy, 1, 1, "D");
    if (f >= 8 && f < 14) star(16, 4, f < 10 || f > 11 ? 1 : 2, "y", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return prayhands_8bit;
},
function(){
const fingerheart_8bit = (() => {
  // 指ハート　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const hy = f < 6 ? 0 : f < 9 ? -1 : f < 12 ? 0 : f < 14 ? -1 : 0;
    const rub = (f % 8) < 4 ? 0 : 1;
    ell(11, 15, 5.5, 3.6, "s");
    rect(7, 16, 9, 3, "s"); rect(7, 18, 9, 1, "m"); rect(15, 14, 1, 4, "m");
    finger(14, 13, 10, 9, "m");
    finger(8, 13, 12 + rub, 9, "s");
    rect(8, 13, 1, 2, "h");
    const H = [".RR.RR.", "RrRRRRR", "RRRRRRR", ".RRRRR.", "..RRR..", "...R..."];
    H.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] !== ".") put(8 + i, 3 + hy + j, r[i]); });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fingerheart_8bit;
},
function(){
const pinkypromise_8bit = (() => {
  // 指切りげんまん　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", T: "#a06a3a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const dy = Math.round(Math.sin(f * Math.PI / 6));
    ell(6, 15 + dy, 3.9, 3.7, ball("dmsh"));
    ell(16, 15 + dy, 3.9, 3.7, ball("uvx"));
    rect(7, 13 + dy, 2, 1, "D"); rect(7, 16 + dy, 2, 1, "D");
    rect(13, 13 + dy, 2, 1, "T"); rect(13, 16 + dy, 2, 1, "T");
    line(8, 13 + dy, 9, 9 + dy, "s", 2); line(9, 9 + dy, 12, 8 + dy, "s", 2); line(12, 8 + dy, 13, 11 + dy, "s", 2);
    line(14, 15 + dy, 10, 14 + dy, "v", 2); line(10, 14 + dy, 9, 11 + dy, "v", 2);
    put(9, 9 + dy, "h"); put(10, 8 + dy, "h"); put(10, 14 + dy, "x"); put(11, 14 + dy, "x");
    put(13, 13 + dy, "K"); put(12, 13 + dy, "K"); put(11, 12 + dy, "K");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pinkypromise_8bit;
},
function(){
const fingersnap_8bit = (() => {
  // 指パッチン　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", T: "#a06a3a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const tips = [[15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [13, 10], [10, 13], [10, 13], [10, 13], [10, 13], [10, 13], [10, 13], [13, 10], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7], [15, 7]];
    const tip = tips[f];
    rect(4, 13, 9, 6, "s"); rect(4, 18, 9, 1, "m"); rect(12, 14, 1, 5, "m");
    rect(4, 13, 9, 1, "h"); del(4, 18); del(12, 18);
    rect(6, 13, 1, 3, "D"); rect(8, 13, 1, 3, "D"); rect(10, 13, 1, 3, "D");
    line(11, 16, 15, 12, "m", 2);
    line(9, 12, tip[0], tip[1], "s", 2);
    put(10, 12, "h"); put(9, 12, "h");
    if (f >= 10 && f < 18) {
      const k = f - 10;
      const pts = [[1, -1], [1, 0], [0, -1]];
      if (k < 6) pts.forEach((p, i) => post.push([Math.round(16 + p[0] * (k * 0.9 + 2)), Math.round(7 + p[1] * (k * 0.9 + 2)), i === 1 ? "y" : "Y"]));
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fingersnap_8bit;
},
function(){
const fistbump_8bit = (() => {
  // グータッチの拳　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const hit = f >= 9 && f < 16;
    const cxl = hit ? 8 : f < 9 ? 6.5 + 1.5 * (f / 8) : 6.5;
    const L = Math.round(cxl) - 4, R = 22 - L - 8;
    rect(2, 11, 3, 4, "s"); rect(17, 11, 3, 4, "v");
    const fist = (x0, c, ramp, face) => {
      rect(x0, 8, 8, 9, ball(ramp) && "s");
      rect(x0, 8, 8, 9, (x, y) => (y === 8 ? (c === "s" ? "h" : "x") : y > 14 || (x === (face === 1 ? x0 : x0 + 7)) ? (c === "s" ? "m" : "u") : c));
      del(x0, 8); del(x0 + 7, 8); del(x0, 16); del(x0 + 7, 16);
      rect(face === 1 ? x0 : x0 + 4, 10, 4, 1, "K"); rect(face === 1 ? x0 : x0 + 4, 12, 4, 1, "K"); rect(face === 1 ? x0 : x0 + 4, 14, 4, 1, "K");
    };
    fist(L, "s", "dmsh", 1);
    fist(R, "v", "uvx", 0);
    if (hit) {
      const e = f - 9, n = e < 1 ? 1 : e < 5 ? 2 : 1;
      for (let i = 0; i < n; i++) {
        put(11, 5 - i + 1, "W"); put(10, 18 + i - 1, "W");
        put(8 - i + 1, 5 + i, "W"); put(13 - 1 + i, 5 + i, "W");
        put(8 - i + 1, 18 - i - 1, "W"); put(13 - 1 + i, 18 - i - 1, "W");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return fistbump_8bit;
},
function(){
const handheart_8bit = (() => {
  // 両手のハート　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const b = 0.7 * tri(f, 2, 7, 14) + 0.7 * tri(f, 15, 19, 23);
    const s = 6.2 + b;
    hrt(11, 11.4, s, "d");
    hrt(10.6, 11, s - 0.9, ball("dmsh"));
    hrt(11, 11.9, s * 0.44, "Q");
    hrt(11, 11.6, s * 0.38, "R");
    for (const q of [[5, 5], [6, 4], [16, 4], [17, 5]]) put(q[0], q[1], "h");
    rect(11, 16, 1, 2, "K"); rect(5, 8, 1, 3, "m"); rect(17, 8, 1, 3, "m");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return handheart_8bit;
},
function(){
const crossedfinger_8bit = (() => {
  // 幸運のクロス指　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
  const N = 24;

  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function del(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x + 0.5 - cx) / rx, ny = (y + 0.5 - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function hrt(cx, cy, s, c) {
    for (let y = Math.floor(cy - 1.3 * s); y <= Math.ceil(cy + 1.1 * s); y++) {
      for (let x = Math.floor(cx - 1.2 * s); x <= Math.ceil(cx + 1.2 * s); x++) {
        const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
        if (a * a * a - u * u * v * v * v > 0) continue;
        put(x, y, typeof c === "function" ? c(u, v, x, y) : c);
      }
    }
  }
  function inH(x, y, cx, cy, s) {
    const u = (x + 0.5 - cx) / s, v = -(y + 0.5 - cy) / s, a = u * u + v * v - 1;
    return a * a * a - u * u * v * v * v <= 0;
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      rect(x0, y0, w, w, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 縁取り付きの太線
  function finger(x0, y0, x1, y1, c, w = 2) {
    line(x0 - 1, y0 - 1, x1 - 1, y1 - 1, "K", w + 2);
    line(x0, y0, x1, y1, c, w);
  }
  // 行ごとに横ずらし
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
  const tri = (f, a, b, c) => f <= a || f >= c ? 0 : f < b ? (f - a) / (b - a) : (c - f) / (c - b);
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const w = f % 6 < 3 ? 0 : 1;
    rect(5, 11, 12, 7, "s"); rect(5, 17, 12, 1, "m"); rect(16, 12, 1, 6, "m");
    del(5, 11); del(16, 11); del(5, 17); del(16, 17);
    rect(9, 3, 3, 9, "s"); del(9, 3); rect(10, 3, 1, 1, "h"); rect(9, 4, 1, 7, "h"); rect(11, 4, 1, 8, "m");
    rect(5, 14, 3, 1, "K"); rect(5, 16, 3, 1, "K");
    rect(12, 13, 1, 3, "K");
    finger(14, 12, 8 + w, 6, "s");
    put(14, 11, "h"); put(13, 10, "h");
    star(16, 5, f >= 8 && f < 16 ? 2 : 1, "Y", "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return crossedfinger_8bit;
}
]);
