window.pixelBatch("3141-8bit",[
function(){
const stencil_ruler_8bit = (() => {
  // テンプレート定規　12fps・48コマ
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

    const tilt = 0.12 * Math.sin(ph);
    rot(11, 11, tilt, 3, 5, 19, 17, (lx, ly) => {
      // 大小の丸・三角・四角の抜き穴
      if ((lx - 6.5) * (lx - 6.5) + (ly - 11) * (ly - 11) <= 4.8) return null;
      if (ly >= 7.5 && ly < 14.5 && Math.abs(lx - 11.5) <= (ly - 7.5) / 6.5 * 2.8 + 0.2) return null;
      if (lx >= 14.7 && lx < 17.7 && ly >= 10 && ly < 13) return null;
      return lx < 4 || ly < 6 ? "B" : lx >= 18 || ly >= 16 ? "z" : "A";
    });
    hl(5 + f / N * 30, 2, "W", "ABz");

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
return stencil_ruler_8bit;
},
function(){
const index_tabs_8bit = (() => {
  // インデックスシール　12fps・48コマ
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
    const L = Math.round(a * 1.6);
    const rc = [["s", "r", "q"], ["F", "E", "D"], ["B", "A", "z"], ["x", "v", "u"]];
    // 白い台紙
    rect(4, 3, 15, 17, (x, y) => (x === 18 || y === 19 ? "m" : "o"));
    for (let r = 0; r < 4; r++) {
      const y = 4 + r * 4;
      const c = rc[r];
      for (const x of [5, 12]) {
        if (r === 0 && x === 5) {
          rect(5, y, 3, 3, (xx, yy) => (yy === y ? c[0] : yy === y + 2 ? c[2] : c[1]));
          if (L > 0) rect(8, y, 3, 3, "m");
          rect(8, y - L, 3, 3, (xx, yy) => (yy === y - L ? "W" : yy === y - L + 2 ? c[2] : c[1]));
        } else {
          rect(x, y, 6, 3, (xx, yy) => (yy === y ? c[0] : yy === y + 2 ? c[2] : c[1]));
        }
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
return index_tabs_8bit;
},
function(){
const sticker_sheet_8bit = (() => {
  // シールシート　12fps・48コマ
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

    // 淡い水色の光沢台紙
    rect(4, 3, 15, 17, (x, y) => (x === 4 || y === 3 ? "k" : x === 18 || y === 19 ? "v" : "x"));
    paint([
      "..E..",
      ".EEE.",
      "EEEEE",
      ".EEE.",
      ".E.D."
    ], 6, 5);
    put(7, 6, "F"); put(8, 7, "F");
    paint([
      ".s.s.",
      "rrrrr",
      ".rrr.",
      "..q.."
    ], 12, 6);
    put(13, 6, "W");
    paint([
      "LL.J.LL",
      "LLLJLLL",
      "LL.J.LL"
    ], 8, 14);
    put(8, 14, "M"); put(9, 14, "M");
    put(6, 16, "W"); put(16, 15, "W");
    // 星・ハート・リボンが順番にきらめく
    const s = f % 16, id = Math.floor(f / 16);
    const sp = [[8, 7], [14, 8], [11, 15]][id];
    if (s >= 3 && s <= 12) star(sp[0], sp[1], s >= 6 && s <= 9 ? 2 : 1, "W");
    // 台紙がわずかに傾く
    shear(3, 19, (y) => Math.round(0.9 * Math.sin(ph) * (y - 11) / 9));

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
return sticker_sheet_8bit;
},
function(){
const document_tray_8bit = (() => {
  // 書類トレー　12fps・48コマ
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
    const s = Math.round(a * 2);
    const rail = (ry) => rect(3, ry, 16, 4, (x, y) => (y === ry ? "k" : y === ry + 3 ? "h" : (x + y) % 2 ? "j" : "i"));
    // 支柱
    rect(3, 6, 1, 12, "j"); rect(18, 6, 1, 12, "j");
    // 下段（用紙＋ワイヤー枠）
    rect(5, 11, 12, 3, (x, y) => (y === 11 ? "o" : y === 12 ? "n" : "m"));
    rail(14);
    // 上段が手前へすっと引き出される
    rect(5, 3, 12, 3 + s, (x, y) => (y === 3 ? "o" : "n"));
    rail(6 + s);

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
return document_tray_8bit;
},
function(){
const metal_bookend_8bit = (() => {
  // ブックエンド　12fps・48コマ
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

    // 青緑のＬ字金属
    rect(3, 3, 7, 16, (x, y) => (x === 3 ? "X" : x === 9 ? "U" : "V"));
    rect(3, 3, 7, 1, "X");
    for (const x of [4, 6, 8]) rect(x, 5, 1, 8, "Q");
    rect(3, 16, 16, 3, (x, y) => (y === 16 ? "X" : y === 18 ? "U" : "V"));
    hl(3 + f / N * 34, 2, "W", "XVU");
    if (f > 36) put(3, 3, "W");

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
return metal_bookend_8bit;
},
function(){
const accordion_file_8bit = (() => {
  // 蛇腹ファイル　12fps・48コマ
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
    const e = Math.round(a * 1.6);
    const tc = [["s", "r"], ["I", "H"], ["F", "E"], ["B", "A"], ["v", "u"]];
    // 階段状の色分け見出し（広がると少し持ち上がる）
    for (let i = 0; i < 5; i++) {
      const top = 4 + i - e;
      rect(3 + i * 3, top, 3, 10 - top, (x, y) => (y === top || x === 3 + i * 3 ? tc[i][0] : tc[i][1]));
    }
    // ベージュの蛇腹ケース
    rect(3, 9, 16, 9, (x, y) => (y === 9 ? "n" : y === 17 || x === 18 ? "l" : "m"));
    for (const x of [7, 11, 15]) { rect(x, 10, 1, 7, "l"); rect(x + 1, 10, 1, 7, "n"); }
    if (e > 0) rect(4, 18, 14, 1, "l");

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
return accordion_file_8bit;
},
function(){
const chalk_box_8bit = (() => {
  // チョークの箱　12fps・48コマ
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

    const L = Math.round(Math.max(0, Math.sin(ph)) * 2);
    // 開いたふた
    rect(4, 2, 14, 4, (x, y) => (y === 2 ? "n" : y === 5 ? "l" : "m"));
    // 紙箱
    rect(3, 6, 16, 12, "m");
    rect(3, 6, 16, 1, "l");
    rect(4, 7, 14, 8, "l");
    const cs = [["W", "k"], ["s", "r"], ["E", "D"], ["v", "u"]];
    for (let i = 0; i < 4; i++) {
      const j = Math.round(Math.sin(ph + i * 1.6));
      const y = 7 + i * 2 - (i === 0 ? L : 0);
      rect(5 + j, y, 12, 2, (x, yy) => (yy === y ? cs[i][0] : cs[i][1]));
    }
    // 手前のふち
    rect(3, 15, 16, 3, (x, y) => (y === 15 ? "n" : y === 17 ? "l" : "m"));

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
return chalk_box_8bit;
},
function(){
const open_textbook_8bit = (() => {
  // 開いた教科書　12fps・60コマ
  const S = 22;
  const N = 60;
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

    // 見開きの教科書
    rect(3, 5, 17, 14, (x, y) => (y === 5 ? "u" : "t"));
    rect(4, 6, 7, 12, "o");
    rect(12, 6, 7, 12, "o");
    rect(11, 6, 1, 12, "m");
    rect(4, 17, 15, 1, "m");
    // 左：青い図形
    rect(5, 8, 3, 3, "u");
    ell(8.5, 13.5, 1.6, 1.6, ball("uvxx"));
    rect(5, 15, 5, 1, "x");
    // 右：赤いグラフ
    rect(13, 14, 2, 2, "r"); rect(15, 12, 2, 4, "s"); rect(17, 10, 2, 6, "r");
    rect(13, 16, 6, 1, "x");
    const th = Math.PI * (0.5 - 0.5 * Math.cos(ph));
    if (th > 0.12) {
      const cx = 11 + 7 * Math.cos(th);
      const snap = [];
      for (let x = 12; x <= 18; x++) snap.push(g.map((row) => row[x]));
      rect(12, 6, 7, 12, "n");
      if (cx > 11.5) {
        const w = cx - 11;
        for (let x = 12; x <= Math.round(cx); x++) {
          const xs = Math.min(6, Math.floor((x - 11.5) / w * 7));
          const d = Math.abs(x - cx) < 1.6 ? 1 : 0;
          for (let y = 6; y <= 17; y++) g[y - d][x] = snap[xs][y] || "o";
        }
      } else {
        const x0 = Math.round(cx);
        for (let x = x0; x <= 10; x++) {
          const d = Math.abs(x - cx) < 1.6 ? 1 : 0;
          for (let y = 6; y <= 17; y++) g[y - d][x] = x === x0 ? "m" : "n";
        }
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
return open_textbook_8bit;
},
function(){
const music_notebook_8bit = (() => {
  // 五線譜ノート　12fps・48コマ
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
    const L = Math.round(a * 2);
    // 折り返した淡い黄色の表紙
    rect(3, 5, 17, 13, (x, y) => (y === 17 ? "E" : "F"));
    // 左のページ
    rect(4, 6, 7, 11, "o");
    for (let k = 0; k < 5; k++) rect(5, 7 + k * 2, 5, 1, "h");
    rect(10, 6, 1, 11, "m");
    // 右のページ（右上がそよ風で浮く）
    for (let x = 11; x <= 18; x++) {
      const d = -Math.round(L * Math.max(0, x - 13) / 5);
      rect(x, 6 + d, 1, 11, x === 11 ? "m" : "o");
      if (x >= 13 && x <= 17) for (let k = 0; k < 5; k++) put(x, 7 + k * 2 + d, "h");
    }
    hl(9 + f / N * 26, 2, "W", "h");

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
return music_notebook_8bit;
},
function(){
const hanamaru_paper_8bit = (() => {
  // 花丸の答案用紙　12fps・48コマ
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
    const gl = a > 0.66 ? 2 : a > 0.25 ? 1 : 0;
    // 罫線入りの白い答案用紙
    rect(4, 3, 14, 17, (x, y) => (x === 17 || y === 19 ? "m" : "o"));
    for (const y of [5, 8, 14, 17]) rect(5, y, 12, 1, "x");
    // 赤い筆致の花丸
    const main = gl > 0 ? "s" : "r";
    for (let k = 0; k < 8; k++) {
      const an = k * Math.PI / 4;
      ell(11 + 4.6 * Math.cos(an), 11.5 + 4.6 * Math.sin(an), 1.7, 1.7, main);
    }
    ell(11, 11.5, 3.5, 3.5, "o");
    ell(11, 11.5, 2.1, 2.1, gl === 2 ? "s" : "r");
    ell(11, 11.5, 0.9, 0.9, "o");
    if (gl === 2) { put(7, 8, "W"); put(15, 9, "W"); put(8, 15, "W"); }
    // 周囲にきらめく小さな星粒
    if (a > 0.3) star(6, 5, 1, "r", "s");
    if (a > 0.55) star(16, 18, 1, "r", "s");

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
return hanamaru_paper_8bit;
}
]);
