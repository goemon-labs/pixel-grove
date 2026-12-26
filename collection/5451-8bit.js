window.pixelBatch("5451-8bit",[
function(){
const agogo_bells_8bit = (() => {
  // 双子の鐘アゴゴ　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const left = f < 24, k = f % 24;
    const jit = k >= 8 && k < 14 ? (k & 1 ? 1 : 0) : 0;
    const jl = left ? jit : 0, jr = left ? 0 : -jit;
    // 曲がった柄
    art(["s......s", "s......s", ".ssttss.", "...mm..."], 6, 16);
    // 左の大きい鐘と右の小さい鐘
    part(() => {
      trap(9, 15, 3 + jl, 9 + jl, 5, 7, "s");
      trap(9, 15, 4 + jl, 4 + jl, 5, 5, "S");
      rect(4 + jl, 8, 5, 1, "S");
      rect(4 + jl, 9, 5, 1, "d");
    });
    part(() => {
      trap(11, 15, 12 + jr, 17 + jr, 13, 15, "s");
      trap(11, 15, 13 + jr, 13 + jr, 13, 13, "S");
      rect(13 + jr, 10, 4, 1, "S");
      rect(13 + jr, 11, 4, 1, "d");
    });
    const e = k < 8 ? (k / 8) * (k / 8) : k < 12 ? 1 : Math.pow(1 - (k - 12) / 12, 2);
    const tx = Math.round(left ? 9 - 3 * e : 10 + 4 * e);
    const ty = Math.round(left ? 5 + 2 * e : 4 + 5 * e);
    part(() => {
      line(tx, ty, tx + 3, ty - 3, "t");
      rect(tx - 1, ty, 2, 2, "u");
    });
    if (k >= 8 && k < 11) spark(tx + (left ? -2 : -1), ty, "y", "W");
    const note = (x, y, c) => art([".cc", ".c.", "cc.", "cc."].map(r => r.replace(/c/g, c)), x, y, dot);
    for (let n = 0; n < 2; n++) {
      const age = (f - (n ? 32 : 8) + 48) % 48;
      if (age < 22) {
        if (n) note(16, Math.round(6 - age * 0.2), "p");
        else note(1 + (age % 12 < 6 ? 0 : 1), Math.round(5 - age * 0.18), "y");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return agogo_bells_8bit;
},
function(){
const shekere_8bit = (() => {
  // ビーズ網のシェケレ　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", G: "#4cab3c", b: "#3b8fe0", c: "#8fd8ff", v: "#5e2880", p: "#f070ac", d: "#4a4668", s: "#8b92a8", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  // 行ごとの横ずらし（傾き・揺れ）
  function shear(fn) {
    for (let y = 0; y < S; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = blank()[0];
      for (let x = 2; x <= S - 3; x++) if (g[y][x - d]) row[x] = g[y][x - d];
      g[y] = row;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const sway = Math.sin(ph * 2);
    const slip = Math.round(Math.sin(ph * 2 - 1));
    // 首と丸い瓢箪
    rect(9, 3, 4, 5, "t");
    rect(9, 3, 4, 1, "m");
    rect(9, 3, 1, 5, "u");
    rect(9, 6, 4, 1, "R");
    ell(10.5, 12.5, 7, 5.8, (nx, ny) => (nx + ny > 0.6 ? "m" : "t"));
    // ずれる網と色玉
    const cols = ["R", "b", "y", "G", "p"];
    for (let r = 0; r < 4; r++) {
      const y = 9 + r * 2;
      for (let x = 2; x <= 19; x++) {
        const k = x - slip * (r > 1 ? 1 : 0) - (r % 2) * 1 - 1 + 30;
        if (!g[y][x]) continue;
        if (k % 3 === 0) g[y][x] = cols[(Math.floor(k / 3) + r * 2) % 5];
        if (g[y + 1][x] && (x - slip + r + 30) % 3 === 0) g[y + 1][x] = "w";
      }
    }
    rect(9 + slip, 18, 3, 1, "r");
    rect(9 + slip * 2, 19, 1, 1, "R");
    rect(11 + slip * 2, 19, 1, 1, "R");
    shear(y => Math.round(sway * (11 - y) / 6));
    const v = Math.cos(ph * 2);
    if (Math.abs(v) > 0.6) {
      const x = v > 0 ? 2 : 19, d = v > 0 ? 1 : -1;
      dot(x, 8, "y"); dot(x - d, 11, "o"); dot(x, 11, "y"); dot(x, 14, "y");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return shekere_8bit;
},
function(){
const dodgeball_8bit = (() => {
  // ドッジボールの剛速球　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", b: "#3b8fe0", c: "#8fd8ff", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", W: "#ffffff", h: "#ffcfa0", H: "#e0946c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const u = ((f + 6) % 48) / 48;
    const bx = Math.round(17 - 12 * u), by = Math.round(5 - Math.sin(u * Math.PI));
    const duck = Math.max(0, 1 - Math.abs(bx - 8) / 7);
    const d = Math.min(3, Math.round(duck * 4));
    const lean = -Math.round(duck);
    // 脚と青い靴
    rect(6, 17, 2, 1, "h"); rect(10, 17, 2, 1, "h");
    rect(4, 18, 4, 2, "b"); rect(10, 18, 4, 2, "b");
    // 胴と腕
    const top = Math.min(15, 13 + d);
    rect(6, top, 6, 17 - top, "W");
    rect(6, top + 1, 6, 1, "R");
    rect(6, 16, 6, 1, "b");
    line(5, top, 3, top - 1 + d, "h");
    line(12, top, 14, top + 1 - d, "h");
    // 頭
    const hx = 5 + lean, hy = 7 + d;
    part(() => {
      art([
        "..nnnn..",
        ".nmnnnn.",
        "nnhhhhnn",
        "nhKhhKhh",
        "hqhhhhqh",
        ".hhrrhh."
      ], hx, hy);
      if (duck > 0.6) { put(hx + 2, hy + 3, "H"); put(hx + 2, hy + 4, "K"); put(hx + 5, hy + 4, "K"); }
    });
    for (let k = 0; k < 3; k++) {
      const x = bx + 4 + ((k + f) % 2);
      dot(x, by - 2 + k * 2, "c"); dot(x + 1, by - 2 + k * 2, "b");
    }
    part(() => {
      ell(bx, by, 3, 3, (nx, ny) => (nx + ny > 0.5 ? "r" : "R"));
      put(bx - 1, by - 2, "q"); put(bx - 2, by - 1, "q");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return dodgeball_8bit;
},
function(){
const safflower_cake_8bit = (() => {
  // 紅花の染め餅　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", G: "#4cab3c", c: "#8fd8ff", C: "#d4f4ff", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    // 藁の敷物
    for (let y = 11; y <= 18; y++) {
      const off = y % 3;
      for (let x = 3 - (y > 12 && y < 17 ? 1 : 0); x <= 15; x++) put(x, y, (x + off * 2) % 5 === 0 ? "o" : y % 2 ? "y" : "u");
    }
    // 紅花
    const nod = Math.round(Math.sin(ph));
    line(9, 10, 8 + nod, 5, "g");
    rect(6, 8, 2, 1, "G"); rect(10, 7, 2, 1, "G");
    art(["y.o.y", "oyoyo", ".oRo.", ".GGG."], 6 + nod, 2);
    const cake = (x, y) => part(() => art([".RRR.", "RqRRr", "rRrRr", ".rrr."], x, y));
    cake(12, 7);
    cake(3, 10);
    cake(5, 15);
    // 水の皿とにじむ紅
    part(() => {
      ell(15, 15, 4.2, 3.6, "S");
      ell(15, 14.5, 3.2, 2.4, "C");
      const q = (t * 2) % 1;
      ell(15, 14.5, 1.2 + q * 2.4, 0.8 + q * 1.8, q < 0.35 ? "R" : q < 0.7 ? "p" : "P");
      art([".RR.", "rRRr"], 13, 13);
    });
    if (f % 16 < 8) dot(17, 12, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return safflower_cake_8bit;
},
function(){
const citrine_cluster_8bit = (() => {
  // 黄水晶の群晶　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const lit = Math.floor(t * 5);
    const crystal = (i, rows, x, y) => part(() => {
      const on = lit === i;
      art(on ? rows.map(r => r.replace(/y/g, "Y").replace(/o/g, "y")) : rows, x, y);
    });
    // 左右の結晶と中央の大結晶
    crystal(0, ["Y....", "YYy..", "Yyyo.", ".Yyoo", ".Yyyo", "..Yyo", "...yo"], 2, 8);
    crystal(4, ["....Y", "..Yyo", ".Yyoo", "Yyyo.", "Yyoo.", "yoo..", "oo..."], 15, 8);
    crystal(1, ["Y...", "Yyo.", "Yyoo", "Yyyo", ".Yyo", ".Yyo", ".Yyo", "..yo"], 5, 5);
    crystal(3, ["...Y", ".Yyo", "Yyyo", "Yyoo", "Yyo.", "Yyo.", "yoo."], 13, 5);
    crystal(2, ["..YY..", ".YYyo.", "YYyyoo", "YWyyoo", "YWyyoo", "YYyyoo", "YYyyoo", "YYyyoo", "YYyyoo", "YYyyoo", "YYyyoo", "YYyyoo", "YYyyoo"], 8, 2);
    // 母岩
    part(() => {
      trap(15, 17, 5, 16, 2, 19, "d");
      trap(18, 19, 3, 18, 5, 16, "d");
      art(["ss..", "s..."], 4, 16);
      rect(10, 17, 3, 1, "s"); rect(15, 16, 2, 1, "s");
      put(8, 18, "y"); put(14, 18, "o");
    });
    const tips = [[3, 8], [6, 5], [10, 2], [16, 5], [19, 8]];
    if (f % 10 > 2) spark(tips[lit][0], tips[lit][1], "Y", "W");
    if (f % 24 < 8) dot(12, 9, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return citrine_cluster_8bit;
},
function(){
const rattan_coil_8bit = (() => {
  // 籐の巻き束　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", b: "#3b8fe0", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  // 行ごとの横ずらし（傾き・揺れ）
  function shear(fn) {
    for (let y = 0; y < S; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = blank()[0];
      for (let x = 2; x <= S - 3; x++) if (g[y][x - d]) row[x] = g[y][x - d];
      g[y] = row;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const boing = Math.sin(ph * 3) * (1 - t * 0.6);
    // 飴色の輪
    ell(10, 11.5, 7.6, 7.2, (nx, ny, x, y) => {
      const r = Math.sqrt(nx * nx + ny * ny);
      if (r < 0.48) return "";
      if (r > 0.7 && r < 0.84) return (x + y) % 4 === 0 ? "t" : "n";
      return (x * 2 + y) % 7 === 0 ? "n" : nx + ny < -0.3 ? "t" : "m";
    });
    // 赤い紐
    part(() => { line(3, 14, 6, 13, "R"); line(3, 15, 6, 14, "r"); });
    part(() => { line(13, 5, 11, 8, "R"); line(14, 5, 12, 8, "r"); });
    part(() => { line(14, 14, 16, 16, "R"); line(13, 14, 15, 16, "r"); });
    line(5, 16, 3, 19, "r");
    line(6, 16, 7 + Math.round(boing * 0.6), 19, "R");
    // ぴんと跳ねる一本
    const tx = 17 + Math.round(boing), ty = 3 + Math.round(boing * 1.4);
    part(() => {
      line(14, 9, 17, 7, "t");
      line(17, 7, tx, ty, "t");
      put(tx, ty, "u");
    });
    shear(y => Math.round(Math.sin(ph) * (19 - y) / 18));
    if (Math.abs(boing) > 0.55) { dot(14, 2, "y"); dot(15, 3, "y"); dot(20, 8, "y"); dot(20, 10, "o"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rattan_coil_8bit;
},
function(){
const pot_trivet_8bit = (() => {
  // 木の鍋敷き　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    // 輪切りの丸太台
    ell(10.5, 17, 8.4, 2.4, (nx, ny, x) => (ny > 0.3 ? (x % 3 ? "n" : "m") : "u"));
    rect(3, 16, 2, 1, "t"); rect(16, 16, 3, 1, "t"); rect(6, 17, 10, 1, "t");
    // 赤い小鍋
    part(() => {
      rect(3, 11, 2, 2, "r"); rect(17, 11, 2, 2, "r");
      trap(10, 16, 5, 16, 6, 15, "R");
      rect(5, 10, 12, 1, "r");
      rect(14, 11, 2, 5, "r");
      rect(6, 11, 1, 4, "q");
      put(9, 13, "w"); put(12, 13, "w");
    });
    const hop = Math.max(0, Math.sin(ph * 4));
    const ly = -Math.round(hop * 2);
    const tilt = hop > 0.6 ? (f % 24 < 12 ? 1 : -1) : 0;
    part(() => {
      rect(7, 8 + ly + tilt, 4, 2, "R");
      rect(11, 8 + ly - tilt, 4, 2, "R");
      rect(5, 9 + ly + tilt, 2, 1, "r"); rect(15, 9 + ly - tilt, 2, 1, "r");
      rect(7, 8 + ly + tilt, 2, 1, "q");
      rect(9, 6 + ly, 4, 2, "m");
      rect(9, 6 + ly, 2, 1, "t");
    });
    for (let n = 0; n < 4; n++) {
      const q = (t * 3 + n / 4) % 1, side = n % 2 ? 1 : -1;
      const x = Math.round(10.5 + side * (5 + q * 3)), y = Math.round(8 - q * 6);
      if (q < 0.85) {
        dot(x, y, "W"); dot(x + side, y, "S");
        if (q > 0.25 && q < 0.7) { dot(x, y - 1, "W"); dot(x + side, y - 1, "S"); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pot_trivet_8bit;
},
function(){
const spirit_orbs_8bit = (() => {
  // 巡る精霊の灯玉　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", b: "#3b8fe0", c: "#8fd8ff", T: "#2bb0a0", U: "#a8f0dc", V: "#a446ae", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const ramps = [["U", "T"], ["P", "p"], ["Y", "y"]];
    const rot = [0, 1.047, -1.047];
    const pos = (k, a) => {
      const th = a + k * TAU / 3;
      const x = 7 * Math.cos(th), y = 3 * Math.sin(th);
      return [10.5 + x * Math.cos(rot[k]) - y * Math.sin(rot[k]), 10.5 + x * Math.sin(rot[k]) + y * Math.cos(rot[k]), Math.sin(th)];
    };
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 8; j++) { const q = pos(k, TAU * j / 8 + 0.2); dot(q[0], q[1], ["T", "V", "o"][k]); }
    }
    const big = Math.sin(ph * 3) > 0;
    spark(11, 11, "c", "W");
    if (big) { dot(11, 9, "b"); dot(11, 13, "b"); dot(9, 11, "b"); dot(13, 11, "b"); }
    const lit = Math.floor(t * 6) % 3;
    const orbs = [0, 1, 2].map(k => ({ k, p: pos(k, ph) })).sort((a, b) => a.p[2] - b.p[2]);
    for (const { k, p } of orbs) {
      for (let j = 6; j >= 1; j--) {
        const q = pos(k, ph - j * 0.13);
        dot(q[0], q[1], ramps[k][j > 3 ? 1 : 0]);
      }
    }
    for (const { k, p } of orbs) {
      const x = Math.round(p[0]), y = Math.round(p[1]);
      part(() => {
        art([".aa.", "abaa", "aaac", ".cc."].map(r => r.replace(/a/g, ramps[k][0]).replace(/b/g, "W").replace(/c/g, ramps[k][1])), x - 1, y - 1);
      });
      if (k === lit) { dot(x - 2, y - 2, ramps[k][0]); dot(x + 3, y - 2, ramps[k][0]); dot(x - 2, y + 3, ramps[k][0]); dot(x + 3, y + 3, ramps[k][0]); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return spirit_orbs_8bit;
},
function(){
const steam_automobile_8bit = (() => {
  // 蒸気の古典自動車　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", Y: "#fff08a", b: "#3b8fe0", c: "#8fd8ff", T: "#2bb0a0", U: "#a8f0dc", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const bob = f % 6 < 3 ? 0 : -1;
    for (let n = 0; n < 3; n++) {
      const q = (t * 3 + n / 3) % 1;
      const x = Math.round(12 - q * 9), y = Math.round(3 - Math.sin(q * 2));
      part(() => { if (q < 0.7) ell(x, y + 0.5, 1.2, 1.2, "W"); else rect(x, y, 2, 1, "S"); });
    }
    // 煙突と銅の釜
    part(() => {
      rect(14, 5 + bob, 3, 4, "d");
      rect(13, 4 + bob, 5, 1, "y");
      rect(12, 8 + bob, 7, 6, "o");
      rect(13, 8 + bob, 2, 6, "y");
      rect(17, 8 + bob, 2, 6, "m");
      rect(12, 10 + bob, 7, 1, "Y");
    });
    // 運転手
    part(() => {
      art([".mmm.", "mmmmm", ".hhK.", ".hhh.", ".bbbhh", ".bbb.."], 6, 6 + bob);
    });
    part(() => {
      rect(3, 9 + bob, 2, 4, "r");
      rect(3, 12 + bob, 9, 2, "R");
    });
    rect(10, 14 + bob, 8, 2, "n");
    const wheel = (x, y, r, spin) => part(() => {
      ell(x, y, r, r, (nx, ny) => (nx * nx + ny * ny > 0.55 ? "n" : "w"));
      const a = Math.round(spin / (TAU / 16)) * TAU / 16;
      for (let k = 0; k < 4; k++) line(x, y, x + Math.cos(a + k * TAU / 4) * (r - 1.3), y + Math.sin(a + k * TAU / 4) * (r - 1.3), "o");
      put(x, y, "d");
    });
    wheel(6, 15, 4, ph * 3);
    wheel(16, 16, 3, ph * 4);
    dot(1 + (11 - f % 12) % 3, 19, "u");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return steam_automobile_8bit;
},
function(){
const pile_driver_8bit = (() => {
  // 杭打ち重機　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const k = f % 48;
    let lift = k < 28 ? Math.min(1, k / 24) : k < 34 ? Math.max(0, 1 - Math.pow((k - 28) / 5, 2)) : 0;
    const hit = k >= 33;
    const sink = hit ? 2 : k < 20 ? Math.round(2 - k / 10) : 0;
    const shake = hit && k < 40 ? (k & 1) : 0;
    const top = 11 + sink;
    const hy = Math.round(top - 3 - lift * 5);
    // 地面
    rect(2, 18, 18, 2, "m");
    rect(2, 18, 18, 1, "t");
    // 高い柱
    rect(11, 3, 1, 15, "o");
    rect(19, 3, 1, 15, "o");
    rect(11, 2, 9, 2, "y");
    for (let y = 5; y < 17; y += 3) { put(12, y, "o"); put(18, y + 1, "o"); }
    // 運転席と履帯
    part(() => {
      line(6 + shake, 11, 10 + shake, 6, "s");
      rect(3 + shake, 10, 6, 5, "y");
      rect(3 + shake, 9, 6, 1, "o");
      rect(5 + shake, 11, 3, 2, "c");
      rect(3 + shake, 7, 1, 2, "s");
    });
    part(() => {
      rect(3, 15, 7, 3, "d");
      rect(2, 16, 9, 1, "d");
      for (let x = 3; x <= 9; x += 2) put(x + (f >> 2) % 2, 16, "S");
    });
    if (f % 12 < 8) { const y = 5 - Math.floor((f % 12) / 3); dot(3, y, "W"); dot(2, y, "S"); }
    // 杭と重い槌
    part(() => {
      rect(14, top, 3, 18 - top, "t");
      rect(16, top, 1, 18 - top, "m");
      rect(14, top, 3, 1, "s");
    });
    part(() => {
      rect(13, hy, 5, 3, "d");
      for (let x = 13; x <= 17; x++) put(x, hy + 1, (x + 1) % 2 ? "y" : "K");
      rect(13, hy, 5, 1, "s");
    });
    if (hit && k < 46) {
      const a = k - 33;
      const s = Math.min(3, Math.floor(a / 3));
      for (const d of [-1, 1]) {
        const x = 15 + d * (3 + s), y = 17 - Math.floor(a / 5);
        if (a < 10) { dot(x, y, "w"); dot(x + d, y, "u"); dot(x, y - 1, "w"); }
        dot(x - d, y + 1, "u");
      }
      if (a < 4) { spark(12, top, "y", "W"); spark(19, top + 1, "y", "W"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return pile_driver_8bit;
}
]);
