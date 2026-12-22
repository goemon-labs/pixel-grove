window.pixelBatch("3131-8bit",[
function(){
const watercolor_pan_8bit = (() => {
  // 固形水彩絵の具　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const cs = [["r", "H", "E", "B"], ["A", "X", "v", "u"], ["O", "P", "L", "M"]];
    const lit = Math.floor(f / N * 12);
    // 開いたふた（白い混色皿）
    rect(3, 3, 17, 5, (x, y) => (y === 3 ? "k" : "j"));
    for (const x of [5, 10, 15]) { rect(x, 5, 3, 1, "W"); rect(x, 6, 3, 1, "i"); }
    // 本体
    rect(3, 8, 17, 11, (x, y) => (y === 8 ? "g" : x === 3 ? "k" : x === 19 || y === 18 ? "h" : "i"));
    // 固形絵の具 3段×4列
    for (let i = 0; i < 12; i++) {
      const cx = 4 + (i % 4) * 4, cy = 10 + Math.floor(i / 4) * 3, c = cs[Math.floor(i / 4)][i % 4];
      rect(cx, cy, 3, 2, c);
      if (i === lit) { rect(cx, cy, 3, 1, "W"); star(cx + 1, cy, 1, "W"); }
    }
    hl(3 + f / N * 26, 3, "W", "jk");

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
return watercolor_pan_8bit;
},
function(){
const drawing_board_8bit = (() => {
  // 画板　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const a = Math.max(0, Math.sin(ph));
    const s2 = Math.round(Math.sin(ph));
    // 背面の青い肩ひも
    for (let y = 7; y <= 17; y++) {
      const x = 17 + (y === 7 || y === 17 ? 0 : s2);
      rect(x, y, 2, 1, (xx) => (y % 3 === 0 ? "t" : xx === x ? "v" : "u"));
    }
    // 木製の板
    rect(3, 4, 14, 16, (x, y) => (x === 3 ? "e" : x === 16 || y === 19 ? "b" : x === 4 ? "f" : (x * 3 + y * 2) % 7 === 0 ? "c" : "d"));
    // 画用紙（下辺がめくれる）
    const c = Math.round(a * 2);
    rect(5, 7, 10, 11 - c, (x) => (x === 14 ? "n" : "o"));
    if (c > 0) { rect(5, 18 - c, 10, 1, "m"); rect(5, 19 - c, 10, 1, "c"); }
    // 上の二つの銀クリップ
    for (const x of [5, 12]) rect(x, 3, 3, 5, (xx, y) => (y === 7 ? "g" : xx === x ? "W" : "j"));
    if (c === 2) star(15, 18 - c, 1, "W");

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
return drawing_board_8bit;
},
function(){
const sumi_inkstick_8bit = (() => {
  // 墨　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const A = 0.6;
    const m = Math.sin(ph) * 1.6;
    const sp = 2 + f / N * 20;
    rot(11, 11, A, 3, 8, 19, 14, (lx, ly) => {
      const v = ly - 8;
      if (Math.abs(lx - sp) < 1.1 && v < 2) return "W";
      if (v < 1) return "T";
      if (v < 2) return "S";
      if (v >= 5) return "Q";
      if (v >= 3 && v < 4 && lx >= 5.5 && lx < 16.5) return Math.floor(lx) % 3 === 0 ? "E" : "D";
      return "R";
    }, Math.cos(A) * m, Math.sin(A) * m);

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
return sumi_inkstick_8bit;
},
function(){
const bunchin_weight_8bit = (() => {
  // 文鎮　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    // つまみ
    ell(10.5, 7.5, 2.7, 2.7, ball("QRSTT"));
    rect(8, 9, 5, 1, "Q");
    // 上面と前面
    rect(3, 10, 16, 2, (x, y) => (y === 10 ? "T" : "S"));
    rect(3, 12, 16, 4, (x, y) => (y === 12 ? "S" : y === 15 ? "Q" : "R"));
    rect(3, 11, 1, 4, "T");
    rect(8, 13, 5, 1, "Q");
    // 左から右へ渡る反射光
    const t = 9 + f / N * 26;
    hl(t, 3, "W", "QRSTi");
    hl(t - 2, 1, "i", "QRST");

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
return bunchin_weight_8bit;
},
function(){
const hanshi_stack_8bit = (() => {
  // 半紙の束　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const a = Math.max(0, Math.sin(ph));
    // 下の一枚と束の厚み
    rect(3, 7, 16, 7, "n");
    rect(3, 14, 16, 5, (x, y) => (y === 14 ? "l" : y === 18 ? "l" : y % 2 === 0 ? "m" : "n"));
    // 一番上の一枚が右端から風にめくれる
    for (let x = 3; x <= 18; x++) {
      const lift = x >= 12 ? Math.round(a * (x - 11) * 0.45) : 0;
      rect(x, 7 - lift, 1, 7, "o");
      put(x, 13 - lift, "m");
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
return hanshi_stack_8bit;
},
function(){
const fudemaki_roll_8bit = (() => {
  // 筆巻き　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const a = Math.max(0, Math.sin(ph));
    const len = Math.round(a * 3);
    const rows = ["B", "A", "A", "z", "A", "z", "A", "z", "z", "y", "y"];
    // 竹ひごを編んだ筒
    rect(3, 5, 13, 11, (x, y) => rows[y - 5]);
    clr(3, 5); clr(3, 15);
    rect(5, 5, 1, 11, "k");
    rect(13, 5, 1, 11, "k");
    rect(3, 6, 1, 9, "y");
    // ほどけて中をのぞかせる端
    rect(16, 5, 1, 11, "y");
    if (len > 0) rect(17, 7, len, 7, (x, y) => (y % 2 ? "A" : "B"));
    // 赤い留めひも
    rect(9, 5, 2, 11, (x) => (x === 9 ? "s" : "r"));
    rect(9, 16, 2, 2, "r");
    put(10, 17, "q");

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
return fudemaki_roll_8bit;
},
function(){
const desk_underlay_8bit = (() => {
  // 下敷き　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    // 透き通る水色の板
    rect(5, 3, 12, 17, (x, y) => (x === 5 || y === 3 ? "k" : x === 16 || y === 19 ? "v" : x === 6 ? "j" : "x"));
    clr(5, 3); clr(16, 3); clr(5, 19); clr(16, 19);
    put(6, 4, "W");
    // うちわのようにたわむ
    shear(3, 19, (y) => Math.round(1.8 * Math.sin(ph) * (1 - Math.pow((y - 11) / 8.5, 2))));
    hl(6 + f / N * 30, 2, "W", "xkj");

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
return desk_underlay_8bit;
},
function(){
const manuscript_sheet_8bit = (() => {
  // 原稿用紙　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const a = Math.max(0, Math.sin(ph));
    // クリーム色の紙と緑の罫線
    rect(3, 5, 16, 13, (x, y) => {
      if (x === 3 || x === 18 || y === 5 || y === 17) return "z";
      if (x % 3 === 0 || (y - 5) % 3 === 0) return "A";
      return "n";
    });
    // 右下の角がめくれる
    const c = Math.round(a * 3);
    for (let j = 0; j < c; j++) for (let i = 0; i < c - j; i++) put(18 - i, 17 - j, i + j === c - 1 ? "l" : "o");
    // 紙全体がやわらかく波打つ
    shear(5, 17, (y) => Math.round(0.6 * Math.sin(ph - y * 0.45)));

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
return manuscript_sheet_8bit;
},
function(){
const looseleaf_sheets_8bit = (() => {
  // ルーズリーフ　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const p = (1 - Math.cos(ph)) / 2;
    const ang = [0, 0.11 * p, 0.22 * p];
    const fill = ["m", "n", "o"];
    for (let k = 0; k < 3; k++) {
      rot(6, 18.5, ang[k], 4, 3, 15, 18, (lx, ly) => {
        if (lx >= 14 || ly >= 17) return "l";
        if (lx >= 5 && lx < 6 && (Math.floor(ly) === 6 || Math.floor(ly) === 10 || Math.floor(ly) === 14)) return "i";
        if (lx >= 6.5 && ly >= 5 && Math.floor(ly) % 2 === 1 && ly < 16) return "x";
        return fill[k];
      });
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
return looseleaf_sheets_8bit;
},
function(){
const scale_ruler_8bit = (() => {
  // 三角スケール　12fps・48コマ
  const S = 22;
  const N = 48;
  const pal = {
    K: "#251728", W: "#ffffff", a: "#4a2a14", b: "#6e3f1c", c: "#92582a", d: "#b87a3c", e: "#d9a05a", f: "#f0c585",
    g: "#4b5470", h: "#7a86a3", i: "#a9b4cb", j: "#d2dae8", k: "#f4f7fc", l: "#c9c1b0", m: "#e6e0d0", n: "#f7f3e8", o: "#fffdf6",
    p: "#7a1626", q: "#b3223a", r: "#de3a45", s: "#ff6a62", t: "#1d3f8a", u: "#2f6bd0", v: "#5a9cf0", x: "#9ccaff",
    y: "#1f6b45", z: "#2f9a5c", A: "#58c77a", B: "#a5ec9a", C: "#b8801a", D: "#f0b429", E: "#ffd95a", F: "#fff1a0",
    G: "#c25a14", H: "#ee8a2a", I: "#ffb35a", J: "#c4437a", L: "#ee6fa0", M: "#ffa6c6", N: "#5a3a9a", O: "#8a62d0", P: "#b898f0",
    Q: "#0c0a12", R: "#1d1a26", S: "#34303f", T: "#55506a", U: "#1d6e6a", V: "#2f9e96", X: "#6fd2c6"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const ease = (v) => { v = clamp01(v); return v * v * (3 - 2 * v); };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    return ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) { g[y][x] = ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 回転した長方形（ピボット中心に回し、tx/ty で平行移動）
  function rot(px, py, a, x0, y0, x1, y1, fn, tx, ty) {
    const c = Math.cos(a), s = Math.sin(a);
    tx = tx || 0; ty = ty || 0;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x + 0.5 - px - tx, dy = y + 0.5 - py - ty;
        const lx = px + dx * c + dy * s, ly = py - dx * s + dy * c;
        if (lx < x0 || lx >= x1 || ly < y0 || ly >= y1) continue;
        put(x, y, fn(lx, ly));
      }
    }
  }
  // 斜めの光の帯（既存の色 over の上にだけ描く）
  function hl(t, w, c, over) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const u = x + y;
        if (u >= t && u < t + w && g[y][x] && over.indexOf(g[y][x]) >= 0) g[y][x] = c;
      }
    }
  }
  // 行ごとに横ずらし（傾き・たわみ・波打ち）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 文字で描くドット絵
  function paint(rows, x0, y0) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x0 + i, y0 + j, row[i]);
    });
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
    }
  }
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
    const ph = f * Math.PI * 2 / N;

    const prog = f / N;
    const pat = ["k", "k", "r", "j", "u", "j"];
    const sp = 2 + f / N * 20;
    rot(11, 11, -0.6, 3, 8, 19, 14, (lx, ly) => {
      const v = ly - 8;
      if (Math.abs(lx - sp) < 0.9 && v < 2) return "W";
      if (v < 1) return "k";
      if (v >= 5) return "h";
      return pat[Math.floor((v + 6 * prog) % 6)];
    });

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
return scale_ruler_8bit;
}
]);
