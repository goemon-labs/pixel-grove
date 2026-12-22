window.pixelBatch("3221-8bit",[
function(){
const teardrop_8bit = (() => {
  // こぼれる大粒の涙　12fps・24コマ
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
    const T = [[0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 1], [0, 2], [1, 2], [2, 2], [2, 1], [1, 1], [0, 0], [0, -1], [0, 0], [0, -1], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [0, 0]];
    const d = T[f][0], s = T[f][1];
    const top = 3 + d, bot = 15 + d + s, r = 5, cyc = bot - r + 0.5;
    for (let y = top; y <= bot; y++) {
      let hw;
      if (y + 0.5 < cyc) hw = Math.max(0.6, r * Math.pow((y + 0.5 - top) / (cyc - top), 1.4));
      else { const dd = (y + 0.5 - cyc) / r; hw = r * Math.sqrt(Math.max(0, 1 - dd * dd)); }
      for (let x = Math.floor(11 - hw); x <= Math.ceil(11 + hw - 1); x++) {
        if (Math.abs(x + 0.5 - 11) > hw) continue;
        const edge = x + 0.5 - 11 > hw - 1.6 || y > bot - 1.5;
        put(x, y, edge ? "b" : "l");
      }
    }
    ell(8.4, cyc - 0.6, 1.1, 2.1, "W");
    put(13, Math.round(cyc + 2), "L");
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
return teardrop_8bit;
},
function(){
const sweatdrop_8bit = (() => {
  // 焦りの汗しずく　12fps・24コマ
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
    const D = [0, 0, 0, 0, 0, 1, 2, 3, 3, 3, 2, 2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    const WB = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, -1, 0, 1, 0, -1, 0, 0, 0];
    const d = D[f], cx = 11 + WB[f];
    const top = 3 + Math.round(d * 0.5), bot = 15 + d, r = 4, cyc = bot - r + 0.5;
    for (let y = top; y <= bot; y++) {
      let hw;
      if (y + 0.5 < cyc) hw = Math.max(0.6, r * Math.pow((y + 0.5 - top) / (cyc - top), 1.5));
      else { const dd = (y + 0.5 - cyc) / r; hw = r * Math.sqrt(Math.max(0, 1 - dd * dd)); }
      for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw - 1); x++) {
        if (Math.abs(x + 0.5 - cx) > hw) continue;
        const edge = x + 0.5 - cx > hw - 1.4 || y > bot - 1.2;
        put(x, y, edge ? "B" : "b");
      }
    }
    rect(cx - 2, Math.round(cyc - 2), 1, 4, "W");
    put(cx - 2, Math.round(cyc - 3), "L");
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
return sweatdrop_8bit;
},
function(){
const ponytail_8bit = (() => {
  // 揺れるポニーテール　12fps・24コマ
  const pal = { "1": "#3a1f14", "2": "#5e3220", "3": "#8a4e2a", "4": "#b8743a", "5": "#dfa05a", K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e3a479", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff" };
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
    const pts = [];
    for (let i = 0; i <= 28; i++) {
      const s = i / 28;
      const x = 6 + 11 * s + 1.2 * Math.sin(ph - s * 3.5) * s;
      const y = 6 + 1.5 * Math.sin(Math.PI * Math.min(1, s * 1.6)) + 10 * s * s + 2.2 * Math.sin(ph - s * 3.5 + 1) * s * (1 - 0.4 * s);
      const r = 1.1 + 3.2 * Math.sin(Math.PI * (0.12 + 0.82 * s));
      pts.push([x, y, r]);
    }
    for (let i = pts.length - 1; i >= 0; i--) ell(pts[i][0], pts[i][1], pts[i][2], pts[i][2], "2");
    for (let i = pts.length - 1; i >= 0; i--) ell(pts[i][0] - 0.5, pts[i][1] - 0.6, Math.max(0.6, pts[i][2] - 0.9), Math.max(0.6, pts[i][2] - 0.9), "3");
    for (let i = pts.length - 1; i >= 3; i--) ell(pts[i][0] - 1, pts[i][1] - 1.2, Math.max(0.5, pts[i][2] - 2), Math.max(0.5, pts[i][2] - 2), "4");
    const hs = Math.floor(5 + ((f / 24) * 16 + 3) % 16);
    const hp = pts[Math.min(28, hs)];
    put(hp[0] - 1, hp[1] - 1, "5"); put(hp[0], hp[1] - 1, "5");
    rect(3, 4, 3, 2, "R"); rect(3, 9, 3, 2, "R"); rect(4, 6, 3, 3, "R"); put(4, 6, "r"); put(3, 4, "r");
    put(5, 7, "Q"); put(5, 8, "Q");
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
return ponytail_8bit;
},
function(){
const beatingheart_8bit = (() => {
  // 鼓動するポップハート　12fps・24コマ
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
    const b = Math.max(tri(f, 1, 3, 7), 0.75 * tri(f, 7, 9, 13));
    const s = 5.2 + 1.3 * b, cy = 11.6;
    hrt(11, cy, s, "Q");
    hrt(10.8, cy - 0.3, s - 0.9, "R");
    hrt(10.4, cy - 0.7, s - 2, "f");
    const hx = Math.round(11 - 0.45 * s), hy = Math.round(cy - 0.5 * s);
    put(hx, hy - 1, "W"); put(hx - 1, hy, "W"); put(hx, hy, "W");
    for (const st of [3, 9]) {
      const e = f - st;
      if (e >= 1 && e <= 6) {
        const so = 6 + 0.28 * e;
        if (so > 7.6) continue;
        for (let y = 1; y < 21; y++) for (let x = 1; x < 21; x++)
          if (inH(x, y, 11, cy, so) && !inH(x, y, 11, cy, so - 0.75) && !inH(x, y, 11, cy, s + 0.9)) post.push([x, y, "r"]);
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
return beatingheart_8bit;
},
function(){
const ribcage_8bit = (() => {
  // あばら骨の胸郭　12fps・24コマ
  const pal = { K: "#251728", W: "#ffffff", h: "#fff0da", s: "#fbc6a0", m: "#eea483", d: "#cf7f62", D: "#a65a48", u: "#c9835a", v: "#e4d3a6", x: "#f0bd96", r: "#ff8176", R: "#d52a3a", Q: "#a3162f", f: "#f2494c", p: "#ffc4b8", y: "#fff08a", Y: "#ffc933", O: "#d98c1a", l: "#a9dcff", b: "#5aa6f0", B: "#2f6fd0", n: "#1e3f8f", L: "#eefcff", V: "#fff6dc", Z: "#bfa87c" };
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
    const e = 0.5 - 0.5 * Math.cos(f * Math.PI / 12), k = Math.round(e * 1.4);
    const Ls = [6, 7, 7, 6, 5, 4];
    rect(10, 3, 2, 13, "V"); rect(11, 4, 1, 12, "v");
    rect(10, 16, 2, 1, "v");
    for (let i = 0; i < 6; i++) {
      const y0 = 3 + 2 * i - (k && i < 3 ? 0 : 0);
      for (let d = 1; d <= Ls[i] + k; d++) {
        const y = y0 + Math.floor(d * 0.33) + (k ? 0 : 0);
        put(10 - d, y, d < 3 ? "V" : "v"); put(11 + d, y, d < 3 ? "V" : "v");
        if (d === Ls[i] + k) { put(10 - d, y, "Z"); put(11 + d, y, "Z"); }
      }
    }
    for (let i = 0; i < 6; i++) { put(9, 3 + 2 * i, "V"); put(12, 3 + 2 * i, "V"); }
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
return ribcage_8bit;
},
function(){
const spinebone_8bit = (() => {
  // 連なる背骨　12fps・48コマ
  const S = 25, N = 48;
  const pal = { "K": "#251728", "h": "#fff7de", "m": "#eadbb4", "s": "#c3ac7e", "d": "#8a7452" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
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
    const ph = f * Math.PI * 2 / 48, env = Math.pow(Math.sin(ph / 2), 2);
    const W = [5, 5, 6, 6, 7, 7, 8], dx = [];
    for (let i = 0; i < 7; i++) dx.push(rd(2.4 * env * Math.sin(2 * ph - i * 0.9)));
    for (let i = 0; i < 7; i++) {
      const y = 2 + 3 * i, w = W[i], x0 = 12 - (w >> 1) + dx[i];
      if (i < 6) rect(10 + rd((dx[i] + dx[i + 1]) / 2), y + 2, 4, 1, "d");
      rect(x0 + 1, y, w - 2, 1, "m");
      rect(x0, y + 1, w, 1, "s");
      rect(x0, y + 1, w >> 1, 1, "m");
      put(x0 + 1, y, "h"); put(x0 + 2, y, "h");
      put(x0 + (w >> 1) + 1, y, "d");
      if (i > 0) { rect(x0 - 2, y + 1, 2, 1, "s"); put(x0 - 2, y + 1, "d"); rect(x0 + w, y + 1, 2, 1, "s"); put(x0 + w + 1, y + 1, "d"); }
    }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return spinebone_8bit;
},
function(){
const skeletonhand_8bit = (() => {
  // ガイコツの手　12fps・48コマ
  const S = 24, N = 48;
  const pal = { "K": "#251728", "h": "#fff7de", "m": "#eadbb4", "s": "#c3ac7e", "d": "#8a7452" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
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


  function finger(x, baseY, L, c) {
    const vis = L - rd(c * 3);
    for (let k = 0; k < vis; k++) {
      const lean = k >= vis - 3 ? rd(c * 1.6) : 0;
      const y = baseY - 1 - k;
      const joint = k === 2 || k === 5;
      const tip = k === vis - 1;
      if (joint || tip) rect(x + lean, y, 2, 1, "h");
      else { put(x + lean, y, "m"); put(x + lean + 1, y, "s"); }
    }
  }
  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const cu = (k) => bump(f, 4 + 4 * k, 16 + 4 * k);
    // 親指
    const th = [[6, 14], [5, 13], [5, 12], [4, 11], [4, 10], [3, 9]];
    const tv = 6 - rd(cu(0) * 2.4);
    for (let k = 0; k < tv; k++) {
      const q = th[k], lean = k >= tv - 2 ? rd(cu(0) * 2) : 0;
      if (k === 2 || k === tv - 1) rect(q[0] + lean, q[1], 2, 1, "h");
      else { put(q[0] + lean, q[1], "m"); put(q[0] + lean + 1, q[1], "s"); }
    }
    rect(6, 15, 2, 2, "m");
    // 四本指
    finger(8, 12, 8, cu(1));
    finger(11, 12, 9, cu(2));
    finger(14, 12, 8, cu(3));
    finger(17, 12, 6, cu(4));
    // 手の甲
    rect(8, 12, 11, 5, "m");
    rect(18, 12, 1, 5, "s");
    for (const x of [10, 13, 16]) rect(x, 12, 1, 4, "d");
    rect(8, 16, 11, 1, "s");
    // 手根骨と手首
    rect(9, 17, 8, 2, "m");
    put(10, 17, "h"); put(12, 18, "s"); put(14, 17, "h"); put(15, 18, "s");
    rect(9, 19, 3, 2, "m"); rect(14, 19, 3, 2, "m");
    rect(9, 19, 3, 1, "h"); rect(14, 19, 3, 1, "h");
    rect(11, 20, 1, 1, "s"); rect(16, 20, 1, 1, "s");
    shear(2, 13, (y) => rd(1.3 * Math.sin(2 * ph) * (13 - y) / 11));
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return skeletonhand_8bit;
},
function(){
const barefootprint_8bit = (() => {
  // 裸足の足跡　12fps・48コマ
  const S = 26, N = 48;
  const pal = { "K": "#251728", "a": "#f6ecd0", "b": "#e8d3a2", "c": "#d4b678", "d": "#b48e52", "e": "#ecdcb4", "f": "#dcc58e", "g": "#c4a265", "h": "#a37e44", "A": "#e2cd9c", "B": "#d0b57c", "C": "#b99555", "D": "#966f3a" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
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


  const FOOT = [
    ".......tt",
    ".....uutt",
    "...ttuutt",
    ".uuttuutt",
    "tuuttuutt",
    "#########",
    "#########",
    "#########",
    ".########",
    ".########",
    "..#######",
    "..######.",
    "..#####..",
    "..#####..",
    ".######..",
    ".#######.",
    ".#######.",
    "..#####.."
  ];
  function foot(ox, oy, left, lv) {
    const L = Math.min(3, lv);
    FOOT.forEach((row, j) => {
      for (let i = 0; i < 9; i++) {
        const ch = row[i];
        if (ch === ".") continue;
        put(left ? ox + i : ox + 8 - i, oy + j, ch === "t" ? "abcd"[L] : ch === "u" ? "efgh"[L] : "ABCD"[L]);
      }
    });
  }
  function scene(f) {
    const pl = kf(f, [[0, 0], [4, 0], [10, 3], [32, 3], [44, 0], [48, 0]]);
    const pr = kf(f, [[0, 0], [12, 0], [18, 3], [34, 3], [46, 0], [48, 0]]);
    foot(2, 4, true, rd(pl));
    foot(14, 2, false, rd(pr));
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return barefootprint_8bit;
},
function(){
const handprint_8bit = (() => {
  // 鮮やかな手形　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#9e1d1d", "b": "#d23a24", "c": "#ee5a2c", "d": "#ff8a4a" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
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
    const gr = f >= 10 && f < 17 ? 1 : 0;
    const ramp = (nx, ny) => { const v = nx * 0.5 + ny * 0.6; return v > 0.6 ? "b" : v < -0.55 ? "d" : "c"; };
    ell(11, 14.5, 5.6 + 0.7 * gr, 4.6 + 0.4 * gr, ramp);
    const fing = (x, y0, y1) => {
      for (let y = y0 - gr; y <= y1; y++) {
        put(x, y, y === y0 - gr ? "d" : "c"); put(x + 1, y, y === y0 - gr ? "c" : "b");
      }
    };
    fing(5, 9, 13); fing(8, 5, 12); fing(11, 3, 12); fing(14, 5, 12);
    // 親指
    rect(17, 13, 2, 3, "c"); rect(18, 11 - gr, 2, 3, "c");
    put(18, 11 - gr, "d"); put(17, 13, "d"); put(19, 12 - gr, "b"); put(19, 13, "b"); put(18, 15, "b");
    put(9, 12, "b"); put(12, 13, "a"); put(8, 16, "a"); put(13, 17, "a");
    if (gr) { put(4, 6, "b"); put(19, 7, "b"); put(3, 17, "b"); put(19, 18, "c"); }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return handprint_8bit;
},
function(){
const angervein_8bit = (() => {
  // ぴくぴく怒りマーク　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#9e0f1d", "b": "#d9202e", "c": "#ff3a3a", "d": "#ff9a8a" };

  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], ONLY = null;
  const rd = Math.round;
  function put(x, y, c) {
    x = rd(x); y = rd(y);
    if (!c || x < 0 || y < 0 || x >= S || y >= S) return;
    if (ONLY && (!g[y][x] || ONLY.indexOf(g[y][x]) < 0)) return;
    g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rell(cx, cy, rx, ry, a, c) {
    const R = Math.max(rx, ry) + 1, co = Math.cos(a), si = Math.sin(a);
    for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
      for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
        const dx = x - cx, dy = y - cy;
        const lx = (dx * co + dy * si) / rx, ly = (-dx * si + dy * co) / ry;
        if (lx * lx + ly * ly > 1) continue;
        put(x, y, typeof c === "function" ? c(lx, ly, x, y) : c);
      }
    }
  }
  function ell(cx, cy, rx, ry, c) { rell(cx, cy, rx, ry, 0, c); }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rd(x0); y0 = rd(y0); x1 = rd(x1); y1 = rd(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 太さが変わる棒。c は文字か関数 (t, 側面, x, y)
  function seg(x0, y0, x1, y1, r0, r1, c) {
    const R = Math.max(r0, r1) + 1, dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1, L = Math.sqrt(L2);
    for (let y = Math.floor(Math.min(y0, y1) - R); y <= Math.ceil(Math.max(y0, y1) + R); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - R); x <= Math.ceil(Math.max(x0, x1) + R); x++) {
        let t = ((x - x0) * dx + (y - y0) * dy) / L2;
        t = t < 0 ? 0 : t > 1 ? 1 : t;
        const px = x0 + t * dx - x, py = y0 + t * dy - y, r = r0 + (r1 - r0) * t;
        if (px * px + py * py > r * r) continue;
        const side = ((x - x0) * dy - (y - y0) * dx) / L / r;
        put(x, y, typeof c === "function" ? c(t, side, x, y) : c);
      }
    }
  }
  function chain(P, R, c) {
    const n = P.length - 1;
    for (let i = 0; i < n; i++) {
      seg(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], R[i], R[i + 1], typeof c === "function" ? (t, s, x, y) => c((i + t) / n, s, x, y) : c);
    }
  }
  function mirror() {
    for (let y = 0; y < S; y++) for (let x = 0; x < S >> 1; x++) if (g[y][x]) g[y][S - 1 - x] = g[y][x];
  }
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
  function kf(t, k) {
    for (let i = 0; i < k.length - 1; i++) {
      if (t >= k[i][0] && t <= k[i + 1][0]) {
        let u = (t - k[i][0]) / (k[i + 1][0] - k[i][0] || 1);
        u = u * u * (3 - 2 * u);
        return k[i][1] + (k[i + 1][1] - k[i][1]) * u;
      }
    }
    return k[k.length - 1][1];
  }
  function bump(t, a, b) { return t >= a && t <= b ? Math.sin((t - a) / (b - a) * Math.PI) : 0; }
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
    const p = Math.max(bump(f, 6, 12), bump(f, 15, 21));
    const ri = 3.4 + p * 0.9, ro = 6.6 + p * 1.5, mid = (ri + ro) / 2, cx = 10.5, cy = 10.5;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy);
        const m = ((Math.atan2(dy, dx) % (Math.PI / 2)) + Math.PI / 2) % (Math.PI / 2);
        const q = Math.min(m, Math.PI / 2 - m);
        if (q < 0.3) continue;
        const u = Math.min(1, (q - 0.3) / (Math.PI / 4 - 0.3));
        const half = (ro - ri) / 2 * Math.min(1, 0.3 + u * 0.9);
        if (Math.abs(d - mid) > half) continue;
        const lit = dx + dy < 0;
        put(x, y, d > mid + half * 0.35 ? "a" : lit && d < mid - half * 0.2 ? "d" : d < mid ? "c" : "b");
      }
    }
  }
  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    ONLY = null;
    scene(f);
    flush();
    return canvas;
  };
})();
return angervein_8bit;
}
]);
