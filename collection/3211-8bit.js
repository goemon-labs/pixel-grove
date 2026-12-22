window.pixelBatch("3211-8bit",[
function(){
const callmehand_8bit = (() => {
  // シャカサインの手　12fps・24コマ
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
    const th = 0.18 * Math.sin(f * Math.PI / 6);
    rect(7, 10, 8, 8, "s"); rect(7, 17, 8, 1, "m"); rect(14, 11, 1, 7, "m");
    line(8, 12, 5, 9, "s", 3); line(13, 12, 16, 8, "s", 2);
    put(5, 9, "h"); put(6, 9, "h");
    rect(8, 8, 6, 3, "s"); rect(8, 8, 6, 1, "h");
    rect(10, 8, 1, 3, "K"); rect(12, 8, 1, 3, "K");
    rect(8, 11, 6, 1, "K");
    rect(8, 12, 2, 2, "h");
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
return callmehand_8bit;
},
function(){
const highfive_8bit = (() => {
  // ハイタッチの両手　12fps・24コマ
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
    const hit = f >= 8 && f < 16;
    const o = hit ? 1 : 0;
    const lx = 2 + o, rx = 12 - o;
    // 左手: 小指(1) K 中・薬指(2) K 人差し指(2)
    const hand = (x0, rev, c, hl, sd) => {
      const cols = rev ? [[x0, 2, 4], [x0 + 3, 2, 3], [x0 + 6, 1, 5]] : [[x0, 1, 5], [x0 + 2, 2, 3], [x0 + 5, 2, 4]];
      cols.forEach((q) => { rect(q[0], q[2], q[1], 18 - q[2], c); put(q[0], q[2], hl); });
      rect(x0 + (rev ? 2 : 1), 5, 1, 7, "K"); rect(x0 + (rev ? 5 : 4), 5, 1, 7, "K");
      rect(x0, 16, 7, 2, sd);
      rect(rev ? x0 : x0 + 5, 11, 2, 5, c);
    };
    hand(lx, false, "s", "h", "m");
    hand(rx, true, "v", "x", "u");
    if (hit) { star(7, 3, 1, "Y", "y"); star(14, 3, 1, "Y", "y"); post.push([10, 2, "y"]); post.push([10, 1, "Y"]); }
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
return highfive_8bit;
},
function(){
const muscleflex_8bit = (() => {
  // 力こぶの腕　12fps・24コマ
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
    const gr = 0.5 - 0.5 * Math.cos(f * Math.PI / 12);
    const q = gr > 0.5 ? 1 : 0;
    rect(3, 12, 10, 5, ball("dmsh"));
    rect(3, 16, 14, 1, "d"); rect(12, 8, 5, 9, "m"); rect(12, 8, 4, 8, "s");
    rect(15, 9, 2, 8, "d");
    ell(14, 6, 3.6 + 0.3 * q, 3.4 + 0.2 * q, ball("dmsh"));
    rect(12, 6, 1, 1, "K"); rect(14, 6, 1, 1, "K"); rect(16, 6, 1, 1, "K");
    ell(8, 10.5, 3.6 + q, 2.8 + q, ball("dmsh"));
    rect(3, 12, 2, 5, "m");
    if (q) { put(6, 8, "W"); put(7, 8, "W"); put(6, 9, "h"); }
    else { put(6, 9, "h"); }
    rect(11, 15, 1, 2, "K");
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
return muscleflex_8bit;
},
function(){
const blueeye_8bit = (() => {
  // きらめく青い目　12fps・24コマ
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
    const ry = [5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 5, 3.6, 2, 1, 2, 3.6, 5, 5, 5, 5, 5][f];
    const open = ry > 3;
    if (ry > 1.5) {
      ell(11, 11.5, 8, ry, "W");
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        if (g[y][x] !== "W") continue;
        const dx = x + 0.5 - 11, dy = y + 0.5 - 11.5, d = Math.sqrt(dx * dx + dy * dy);
        if (d < 4.4) g[y][x] = d > 3.3 ? "n" : d > 2.2 ? "B" : (dy > 0.5 ? "l" : "b");
      }
      if (open) {
        rect(10, 10, 2, 3, "K");
        put(8, 9, "W"); put(9, 9, "W"); put(8, 10, "W");
        if (f >= 5 && f < 9) { put(13, 13, "W"); put(14, 12, "W"); put(12, 14, "W"); }
        for (let x = 3; x <= 18; x++) for (let y = 0; y < S; y++) if (g[y][x] === "W" && y < 11.5 - ry + 1.2 && (x < 7 || x > 15)) g[y][x] = "L";
      }
      for (const q of [[3, 8], [2, 7], [5, 6], [4, 5], [8, 4], [7, 3]]) if (open) put(q[0], q[1], "K");
    } else {
      rect(4, 12, 14, 1, "K"); rect(3, 11, 2, 1, "K"); rect(17, 11, 2, 1, "K");
      rect(7, 13, 8, 1, "K");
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
return blueeye_8bit;
},
function(){
const winkeye_8bit = (() => {
  // ウィンクする両目　12fps・24コマ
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
    const eye = (cx, sp) => {
      ell(cx, 11, 3.8, 4.8, ball("Dduv"));
      ell(cx, 11.5, 2.3, 3.2, "K");
      rect(Math.round(cx) - 2, 9, 2, 2, "W"); put(cx + 1, 13, "W");
      if (sp) { put(cx - 2, 8, "W"); put(cx + 2, 8, "W"); put(cx + 2, 9, "W"); }
    };
    eye(6.5, f >= 10 && f < 16);
    const open = f >= 8 && f < 14;
    if (open) eye(15.5, false);
    else for (const q of [[13, 13], [14, 12], [15, 11], [16, 11], [17, 12], [18, 13]]) put(q[0], q[1], "K");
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
return winkeye_8bit;
},
function(){
const starryeyes_8bit = (() => {
  // 星が輝く両目　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff", e: "#101a52", i: "#1c2f80", j: "#2a4cb0", k: "#4a76d8" };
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
    const sz = tri(f % 12, 0, 3, 7);
    const r = sz > 0.6 ? 2 : 1;
    for (const cx of [6.5, 15.5]) {
      ell(cx, 11, 4.2, 5.6, ball("eijk"));
      put(cx - 1.5, 15, "l"); put(cx + 1.5, 15, "l");
    }
    for (const cx of [6, 15]) {
      put(cx, 11, "y");
      for (let k = 1; k <= r; k++) { put(cx - k, 11, "Y"); put(cx + k, 11, "Y"); put(cx, 11 - k, "Y"); put(cx, 11 + k, "Y"); }
      if (r === 2) { put(cx - 1, 10, "Y"); put(cx + 1, 10, "Y"); put(cx - 1, 12, "Y"); put(cx + 1, 12, "Y"); }
      put(cx + 0, 11, "W");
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
return starryeyes_8bit;
},
function(){
const tongueout_8bit = (() => {
  // あっかんべーの舌　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff", z: "#4a0f1f", t: "#e8554f", a: "#ff8fa6", c: "#e0527a" };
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
    const Ls = [7, 7, 7, 7, 7, 7, 7, 7, 7, 7, 6, 4, 2, 1, 1, 2, 4, 6, 7, 7, 7, 7, 7, 7];
    const L = Ls[f], sx = f < 10 ? Math.round(Math.sin(f * 1.2)) : 0;
    ell(11, 8, 8, 5, ball("Qtt"));
    ell(11, 8, 6, 3.4, "z");
    rect(8, 5, 7, 1, "W"); put(7, 6, "W"); put(15, 6, "W");
    for (let y = 8; y <= 8 + L; y++) {
      const hw = y > 8 + L - 2 ? 2 : 3;
      rect(11 - hw + sx, y, hw * 2, 1, "a");
      put(11 - hw + sx, y, "r");
    }
    for (let y = 9; y <= 7 + L; y++) put(11 + sx, y, "c");
    rect(10 + sx, 8, 3, 1, "c");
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
return tongueout_8bit;
},
function(){
const curlymustache_8bit = (() => {
  // 立派なカイゼルひげ　12fps・24コマ
  const pal = { "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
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
    const j = (f >= 4 && f < 7) || (f >= 12 && f < 15) ? 1 : 0;
    const mr = (x, y, w, h, c) => { rect(x, y, w, h, c); rect(22 - x - w, y, w, h, c); };
    const me = (cx, cy, rx, ry, c) => { ell(cx, cy, rx, ry, c); ell(22 - cx, cy, rx, ry, c); };
    const md = (x, y) => { del(x, y); del(21 - x, y); };
    ell(11, 12.5, 3.6, 3.2, ball("1233"));
    me(7.3, 13.4, 4.3, 2.4, ball("1233"));
    me(5, 11.5, 2.6, 2.2, ball("1233"));
    me(4.6, 8.2 - j, 3.1, 3.1, ball("1234"));
    md(4, 7 - j); md(5, 7 - j); md(4, 8 - j); md(5, 8 - j);
    mr(2, 9 - j, 1, 3, "2");
    mr(8, 11, 2, 1, "4");
    put(10, 10, "4"); put(11, 10, "4");
    md(10, 15); md(9, 15);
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
return curlymustache_8bit;
},
function(){
const longbeard_8bit = (() => {
  // ふさふさの白ひげ　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff", U: "#cfd6e6", V: "#eef2fa" };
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
    const ph = f * Math.PI / 12;
    const hw = [5, 7, 7.5, 7.5, 7, 7, 6.5, 6, 5.5, 5, 4.5, 4, 3, 2.5, 1.5, 0.8];
    for (let i = 0; i < hw.length; i++) {
      const y = 3 + i, sw = Math.round(1.8 * Math.sin(ph - i * 0.38) * (i / 15));
      const cx = 11 + sw;
      for (let x = Math.ceil(cx - hw[i]); x < cx + hw[i]; x++) {
        const edge = x < cx - hw[i] + 1.2 || x >= cx + hw[i] - 1.2;
        put(x, y, edge ? "U" : (x - Math.round(cx) + 10 + (i >> 2)) % 4 === 0 ? "V" : "W");
      }
    }
    for (let i = 4; i < 14; i += 2) put(11 + Math.round(1.8 * Math.sin(ph - i * 0.38) * (i / 15)), 3 + i, "U");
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
return longbeard_8bit;
},
function(){
const catmouth_8bit = (() => {
  // にっこり猫口　12fps・24コマ
  const pal = { "7": "#ec6f93", "8": "#c23d6a", K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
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
    const c = f >= 4 && f < 16 ? 1 : 0;
    const arc = (cx, left) => {
      for (let a = 0; a <= 18; a++) {
        const th = a * Math.PI / 18;
        const x = cx + 3.8 * Math.cos(th), y = 8 + 4.2 * Math.sin(th) - ((left ? a < 3 : a > 15) ? c : 0);
        rect(Math.round(x), Math.round(y), 1, 3, "7");
      }
    };
    arc(7.2, true); arc(14.8, false);
    rect(10, 8, 2, 2, "7");
    if (c) { put(14, 14, "W"); put(14, 15, "W"); }
    put(7, 12, "8"); put(15, 12, "8");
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
return catmouth_8bit;
}
]);
