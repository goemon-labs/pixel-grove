window.pixelBatch("5181-8bit",[
function(){
const menpo_mask_8bit = (() => {
  // 武者の面頬　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a0c18", b: "#8a1822", c: "#c22c2c", e: "#ff6a50", m: "#2c2a40", n: "#4d4a68", g: "#e0a020", h: "#ffe070", t: "#d8cfc0", w: "#ffffff", x: "#cdd8ee", z: "#14060c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 喉垂れ（小札）
    art(5, 16, [
      ".bbbbbbbbbbb.",
      ".nngnnnnngnn.",
      "bbbbbbbbbbbbb",
      "mmhmmmhmmmhmm",
      "nnnnnnnnnnnnn"
    ]);
    // 緒
    line(5, 7, 3, 10, "g"); line(3, 10, 4, 14, "g");
    line(17, 7, 19, 10, "g"); line(19, 10, 18, 14, "g");
    // 面の本体
    part(() => art(5, 4, [
      "bb.........bb",
      "cbb..ccc..bbb",
      "cecbbcecbbcbb",
      "ceccbcecbcccb",
      "ccccbcccbcccb",
      ".bcbbzczbbcb.",
      ".bccccccccbb.",
      ".bzwzzzzzwzb.",
      ".bzwzzzzzwzb.",
      "..bzttttzbb..",
      "..abbbbbbba..",
      "...aaaaaaa..."
    ]));
    // 白い髭
    const q = Math.round(Math.sin(ph * 2));
    for (const s of [-1, 1]) {
      line(11 + s, 10, 11 + s * 3, 10, "w");
      line(11 + s * 4, 11, 11 + s * 5, 12 + q, "w");
    }
    art(9, 15, ["xwwwx", ".xwx.", "..x.."]);
    // 鉄の鈍い光
    const gx = (f % 48) - 4;
    for (let y = 4; y <= 15; y++) {
      const x = gx + Math.floor((15 - y) / 2);
      if (x < 0 || x >= S) continue;
      if (g[y][x] === "b") g[y][x] = "c";
      else if (g[y][x] === "c") g[y][x] = "e";
    }
    // 口元の白い息
    for (const s of [-1, 1]) {
      const p = ((f + (s > 0 ? 12 : 0)) % 24) / 24;
      if (p > 0.85) continue;
      const x = 11 + s * (6 + Math.round(p * 2)), y = 13 - Math.round(p * 4);
      glint(x, y, "w"); glint(x + s, y, "x");
      if (p > 0.2 && p < 0.7) { glint(x, y - 1, "x"); glint(x + s, y - 1, "w"); glint(x, y + 1, "x"); }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return menpo_mask_8bit;
},
function(){
const talos_giant_8bit = (() => {
  // 青銅の番人タロス　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#5a2c18", b: "#8a4a20", c: "#c07828", d: "#eaaa48", t: "#2a8a78", u: "#5cc8a8", m: "#55516a", n: "#807c94", o: "#aaa6ba", p: "#d6d2e0", r: "#d8281c", s: "#ff7a1e", y: "#ffe860" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N, u = f / N;
    const lift = u < 0.4 ? Math.round(Math.sin(u / 0.4 * Math.PI) * 2) : 0;
    const b = (u < 0.4 ? (lift > 1 ? -1 : 0) : u < 0.52 ? f % 2 : 0);
    // 脚
    art(6, 16, ["ccc", "bcb", "bcb", "ccb", "dccb"]);
    art(12, 16 - lift, ["ccb", "bba", "bba", "cba", "cbbb"]);
    // 胴
    art(7, 11 + b, ["dccccccb", "dccccccb", ".cccccb.", ".dccccb.", ".bbbbbb.", "..cccb.."]);
    // 腕と大岩
    for (const [x0, s] of [[5, -1], [16, 1]]) {
      part(() => {
        art(x0, 11 + b, ["dc", "cb"]);
        art(x0 + s, 8 + b, ["cb", "cb", "cb"]);
        art(x0 + (s < 0 ? -1 : 0), 7 + b, ["dcc", "ccb"]);
      });
    }
    part(() => art(3, 2 + b, [
      "....ppoonn.....",
      "..ppoooonmnn...",
      ".pooomooonnmn..",
      "poooomooonnnmm.",
      "oonnnnmnnnnmmm.",
      ".mmm.....mmm..."
    ]));
    // 頭
    part(() => art(9, 7 + b, ["cddc", "dcccb", "aaaaa", "bcacb", ".bbb."]));
    // 胸の熱い赤光
    const hot = (Math.sin(ph * 3) + 1) / 2;
    const c1 = hot > 0.66 ? "y" : hot > 0.33 ? "s" : "r";
    put(10, 10 + b, c1); put(12, 10 + b, c1);
    art(10, 13 + b, ["r.r", ".r.", ".r."]);
    put(11, 13 + b, c1); put(11, 14 + b, c1); put(11, 15 + b, c1);
    if (hot > 0.6) { put(10, 14 + b, "s"); put(12, 14 + b, "s"); }
    // 緑青
    for (const [x, y] of [[8, 12], [13, 15], [7, 17], [13, 18], [4, 8], [18, 12], [9, 8]]) {
      const yy = y + (y < 16 ? b : 0);
      if (g[yy][x] && "abcd".includes(g[yy][x])) g[yy][x] = (x + y) % 2 ? "u" : "t";
    }
    // 着地の砂煙
    if (u >= 0.4 && u < 0.62) {
      const d = u < 0.5 ? 0 : 1;
      glint(17 + d, 20 - d, "o"); glint(18 + d, 20 - d, "p"); glint(19 + d, 19 - d, "o");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return talos_giant_8bit;
},
function(){
const mokumokuren_8bit = (() => {
  // 目だらけ障子の目目連　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a2618", b: "#7a4526", c: "#b07040", p: "#e8dcc4", q: "#fff6e0", s: "#c8c4dc", w: "#ffffff", i: "#f08a18", k: "#d8244a", m: "#2a78d8", z: "#1d0f16" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    rect(2, 2, 19, 19, "b");
    rect(2, 2, 19, 1, "c"); rect(2, 2, 1, 19, "c");
    rect(2, 20, 19, 1, "a");
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
      rect(3 + i * 6, 3 + j * 6, 5, 5, "p");
      rect(3 + i * 6, 3 + j * 6, 5, 1, "q");
    }
    // 破れ穴
    art(15, 3, ["zzzzz", ".zzzz", "...zz", "....z"]);
    art(3, 17, ["z...", "zz..", "zzz."]);
    const lx = Math.round(Math.sin(ph));
    const eyes = [
      [0, 0, 6, "i"], [1, 1, 22, "k"], [2, 1, 34, "m"], [0, 2, 40, "i"], [2, 2, 14, "k"],
      [1, 0, 30, "m"], [0, 1, 2, "k"], [1, 2, 18, "i"], [2, 0, 44, "m"]
    ];
    eyes.forEach(([i, j, at, iris], n) => {
      const x = 3 + i * 6, y = 4 + j * 6;
      const d = (f - at + N) % N;
      if (d >= 1 && d <= 3) {
        put(x, y + 1, "K"); rect(x + 1, y + 2, 3, 1, "K"); put(x + 4, y + 1, "K");
        return;
      }
      if (d === 0 || d === 4) {
        rect(x, y + 1, 5, 1, "K"); rect(x + 1, y + 2, 3, 1, iris);
        return;
      }
      art(x, y, [".KKK.", "KwwwK", ".sss."]);
      const dx = x + 1 + (n % 4 === 3 ? -lx : lx);
      put(dx, y + 1, iris); put(dx + 1, y + 1, "z"); put(dx + 2, y + 1, iris);
      put(dx + 1, y, iris); put(dx + 1, y + 2, iris);
    });
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mokumokuren_8bit;
},
function(){
const sashigane_8bit = (() => {
  // 大工の曲尺　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#6a3a1c", b: "#a86a30", c: "#d89a50", d: "#f0c078", n: "#8a92ac", o: "#c4ccdc", p: "#f4f8ff", t: "#4a4458", y: "#ffc828", r: "#e8485a", u: "#ff9a20", v: "#fff070", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    rect(2, 4, 19, 15, "d");
    rect(2, 4, 19, 1, "d"); rect(2, 19, 19, 2, "b");
    for (const [x, y, l] of [[9, 6, 5], [15, 9, 4], [10, 11, 3], [14, 18, 5], [3, 5, 4]]) rect(x, y, l, 1, "c");
    put(17, 7, "a"); put(18, 7, "b"); put(17, 6, "b");
    // 曲尺
    part(() => art(3, 6, [
      "poo", "pot", "poo", "pot", "poo", "pot", "poo", "pot", "poo",
      "pooooooooooooooo",
      "potototototototo",
      "nnnnnnnnnnnnnnnn"
    ]));
    // 鉛筆で直角線を引く
    const L = 14;
    const pos = l => l <= 6 ? [8, 7 + l] : [8 + (l - 6), 13];
    const n = Math.floor(Math.min(1, f / 30) * L);
    const erase = f >= 41 ? Math.floor((f - 41) / 7 * L) : 0;
    const glow = f >= 30 && f < 41 && f % 4 < 3;
    for (let l = erase; l <= n; l++) {
      const [x, y] = pos(l);
      put(x, y, glow ? "u" : "t");
      if (glow) { if (l <= 6) put(x + 1, y, "v"); else put(x, y - 1, "v"); }
    }
    let tip;
    if (f <= 30) tip = pos(n);
    else {
      const e = (f - 30) / 18, a = pos(L), s = pos(0);
      tip = [a[0] + (s[0] - a[0]) * e, a[1] + (s[1] - a[1]) * e - Math.sin(e * Math.PI)];
    }
    const tx = Math.round(tip[0]), ty = Math.round(tip[1]);
    part(() => {
      put(tx, ty, "t");
      put(tx + 1, ty - 1, "d");
      for (let k = 2; k <= 3; k++) { put(tx + k, ty - k, "y"); put(tx + k, ty - k + 1, "u"); }
      put(tx + 4, ty - 4, "r"); put(tx + 4, ty - 3, "o");
    });
    if (glow && f % 8 < 4) { glint(8, 13, "w"); glint(7, 13, "v"); glint(8, 14, "v"); glint(16, 13, "w"); glint(17, 13, "v"); glint(16, 12, "v"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sashigane_8bit;
},
function(){
const sheep_shears_8bit = (() => {
  // 羊毛刈りの握りばさみ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#5a3420", b: "#96602e", m: "#4d4a68", n: "#7a80a4", o: "#aab2d0", p: "#dce4f6", w: "#ffffff", u: "#f4eee0", t: "#cfc4b4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const phase = f % 24;
    const open = phase < 10 ? 1 : phase < 13 ? [0.6, 0.25, 0][phase - 10] : phase < 17 ? 0 : Math.min(1, (phase - 16) / 7);
    const gap = Math.round(open * 3);
    // 足元の毛の山
    art(5, 18, ["..ww...ww..", ".wwuwwwwuw.", "tuuttuuttut"]);
    // U字のばね
    const hx = 2 + (open > 0.5 ? 1 : 0);
    line(11 - hx, 11, 11 - hx - 2, 13, "o"); line(11 - hx - 2, 13, 11 - hx - 2, 15, "n");
    line(11 + hx, 11, 11 + hx + 2, 13, "n"); line(11 + hx + 2, 13, 11 + hx + 2, 15, "m");
    art(8, 16, ["n.....m", ".nnnnm."]);
    // 革巻きの持ち手
    for (const s of [-1, 1]) {
      const x = 11 + s * (hx + 2);
      rect(x - (s < 0 ? 1 : 0), 13, 2, 3, "b");
      rect(x - (s < 0 ? 1 : 0), 14, 2, 1, "a");
    }
    // 交差する二枚の刃
    for (const s of [1, -1]) {
      part(() => {
        const bx = 11 - s * hx, tip = 11 + s * gap;
        line(bx, 11, 11, 10, "n");
        line(11, 10, tip, 2, s < 0 ? "p" : "o");
        line(11 - s, 10, tip - s, 4, s < 0 ? "o" : "n");
        put(11 - s, 9, s < 0 ? "o" : "n");
      });
    }
    put(11, 10, "m");
    // 落ちる毛の房
    for (let k = 0; k < 2; k++) {
      const p = ((f + k * 24) % 48) / 48;
      const s = k ? 1 : -1;
      const x = Math.round(11 + s * (5 + Math.sin(p * Math.PI * 0.5) * 2)), y = Math.round(5 + p * 11);
      part(() => art(x - 1, y - 1, [".ww", "wwu", "ut."]));
    }
    if (phase >= 12 && phase < 16) { glint(11, 2, "w"); glint(9, 3, "p"); glint(13, 3, "p"); glint(8, 6, "p"); glint(14, 6, "p"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sheep_shears_8bit;
},
function(){
const knitting_needles_8bit = (() => {
  // 編み針と編みかけ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#6e0e20", b: "#a81830", c: "#d82e3c", d: "#f4584c", e: "#ff8e74", h: "#8a5128", i: "#c4843f", j: "#f0c27a", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const rows = 4 + Math.floor(f / 12);
    const click = [0, 0, 1, 1][Math.floor(f / 3) % 4];
    // 編み地（一段ずつ伸びる）
    const y1 = 9 + rows + 1;
    for (let y = 9; y <= y1; y++) {
      for (let x = 3; x <= 12; x++) {
        if (y === y1 && x % 2) continue;
        const u = (x - 3) % 3;
        put(x, y, u === 0 ? "b" : (y + (u === 1 ? 0 : 1)) % 2 ? "d" : "c");
      }
    }
    // 毛糸玉と糸
    line(12, 10, 16 + Math.round(Math.sin(ph * 2)), 11, "d"); line(16 + Math.round(Math.sin(ph * 2)), 11, 17, 14, "d");
    part(() => {
      ell(16, 16, 4, 4, (nx, ny) => (nx + ny < -0.7 ? "d" : nx + ny > 0.7 ? "b" : "c"));
      line(13, 15, 17, 19, "a"); line(14, 13, 19, 17, "e"); line(18, 13, 20, 15, "a");
    });
    // 交差する木の針
    part(() => {
      line(19 - click, 3, 5 - click, 10, "j");
      line(19 - click, 4, 5 - click, 11, "h");
      art(18 - click, 2, ["jj.", "jih", ".hh"]);
    });
    part(() => {
      line(3 + click, 3, 15 + click, 9, "j");
      line(3 + click, 4, 15 + click, 10, "i");
      art(2 + click, 2, [".jj", "jih", "hh."]);
    });
    if (f % 12 < 5) { glint(13, 5, "w"); if (f % 12 < 3) { glint(13, 4, "j"); glint(13, 6, "j"); } }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return knitting_needles_8bit;
},
function(){
const lacquer_artisan_8bit = (() => {
  // 漆塗りの職人　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#1c2c66", c: "#2e469c", d: "#4a66c4", s: "#ffcfa0", t: "#e09a6c", h: "#3a241c", y: "#ffffff", x: "#cdd4e8", r: "#8a0c18", m: "#d8201c", n: "#ff5840", g: "#c4843f", j: "#f0c27a", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const nod = Math.sin(ph) > 0.5 ? 1 : 0;
    // 藍の作務衣とあぐら
    art(4, 11, [
      "...dccsscb...",
      "..dcccsccbb..",
      ".dccccxcccbb.",
      ".dcccccccccb.",
      "dcccccccccccb",
      "dccccccccccbb",
      "ccccccccccbbb",
      "dccccbbccccbb",
      "bbbbbbbbbbbbb"
    ]);
    // 頭と鉢巻き
    part(() => art(7, 2 + nod, [
      "..hhhhh..",
      ".hhhhhhh.",
      "yyyyyyyyx",
      "hsssssssh",
      "sKKsssKKs",
      "tssssssst",
      ".tsstsst.",
      "..ttttt.."
    ]));
    put(16, 3 + nod, "y"); put(17, 3 + nod, "x"); put(17, 5 + nod, "x");
    // 朱塗りの椀
    part(() => art(3, 15, [
      ".mmmmmmmmm.",
      "mnrrrrrrrnm",
      "rnmmmmmmmmr",
      ".rnmmmmmmr.",
      "...rrrrr..."
    ]));
    // 回る椀の艶
    const gx = Math.round(Math.sin(ph * 2) * 3);
    put(8 + gx, 17, "n"); put(8 + gx, 18, "n");
    part(() => art(2, 18, ["ss", "st"]));
    // 刷毛を持つ右手
    const bx = Math.round(10 + Math.sin(ph * 3) * 2);
    part(() => {
      line(bx + 1, 15, bx + 7, 11, "g");
      put(bx, 15, "K"); put(bx, 16, "K"); put(bx + 1, 16, "h");
      art(bx + 4, 11, [".ss", "sst", "t.."]);
    });
    // 縁を一周する光
    for (let k = 0; k < 3; k++) {
      const a = ph - k * 0.4;
      glint(8 + Math.cos(a) * 5, 16 + Math.sin(a) * 1.4, k === 0 ? "w" : "j");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lacquer_artisan_8bit;
},
function(){
const fire_breather_8bit = (() => {
  // 火吹き芸人　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3a1a70", b: "#6a34b4", c: "#9a5ce0", s: "#ffcfa0", t: "#e09a6c", h: "#5a2c1c", g: "#c4843f", n: "#77748a", r: "#d8281c", o: "#ff6a14", y: "#ffb020", z: "#ffe860", w: "#ffffff", m: "#3c3860", p: "#ffd23a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const t = (f + 14) % N;
    const blow = t < 34 ? Math.min(1, (t + 6) / 16) : Math.max(0.25, 1 - (t - 34) / 9);
    // 脚
    line(6, 18, 5, 20, "m"); line(7, 18, 6, 20, "m");
    line(9, 18, 11, 20, "m"); line(10, 18, 12, 20, "m");
    rect(3, 20, 3, 1, "h"); rect(12, 20, 3, 1, "h");
    // 縞の衣装
    art(5, 13, ["..cwcw.", ".bcwcwb", "bbwcwcb", "abwbwb.", "ppppppp"]);
    // 松明
    line(3, 11, 3, 16, "g");
    rect(2, 10, 3, 1, "n");
    const fl = Math.floor(f / 3) % 4;
    art(2, 6, [[".o.", ".o.", "oyo", "yzy"], ["o..", "oo.", "oyo", "yzy"], [".o.", "oo.", "yzo", "yzy"], ["..o", ".oo", "oyo", "yzy"]][fl]);
    // 腕
    line(6, 15, 4, 15, "b"); put(3, 14, "s"); put(3, 15, "s");
    // 上を向く頭
    part(() => art(5, 7, [
      ".hhhh.",
      "hhhhss",
      "hhsKss",
      "hhssssK",
      "htsssK.",
      ".tsst.."
    ]));
    part(() => { line(10, 15, 13, 15, "c"); put(14, 15, "s"); put(14, 14, "s"); });
    // ふくらむ炎
    const blobs = [];
    for (let k = 0; k < 5; k++) {
      const u = k / 4 * blow;
      const wob = Math.sin(ph * 4 - k * 1.4) * k * 0.18;
      blobs.push([13 + u * 4.4, 9 - u * 3 + wob, 0.6 + u * 2.4]);
    }
    part(() => blobs.forEach(([x, y, r]) => ell(x, y, r, r, "o")));
    blobs.forEach(([x, y, r]) => ell(x - 0.4, y, r * 0.68, r * 0.62, "y"));
    blobs.slice(0, 4).forEach(([x, y, r]) => ell(x - 0.8, y, r * 0.36, r * 0.32, "z"));
    // 火の粉
    for (let k = 0; k < 6; k++) {
      const p = ((f / 24) + k / 6) % 1;
      const x = 16 + (k * 3) % 4 + p, y = 9 + (k * 2) % 4 + p * p * 8;
      glint(x, y, p < 0.35 ? "z" : p < 0.7 ? "y" : "o");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fire_breather_8bit;
},
function(){
const dondurma_seller_8bit = (() => {
  // 伸びるアイスの露店商　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#8a0c18", b: "#c81c28", c: "#ee4038", g: "#ffc828", h: "#4a2a1c", s: "#ffcfa0", t: "#e09a6c", w: "#ffffff", x: "#d4dcee", m: "#5a6484", n: "#8c98b8", o: "#c4cede", j: "#e8a040", k: "#a86a28", q: "#2c2a48" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const circle = ph * 2;
    const tx = Math.round(16 + Math.cos(circle) * 2), ty = Math.round(8 + Math.sin(circle) * 2);
    const bob = Math.sin(circle) > 0.5 ? 1 : 0;
    // 脚
    rect(4, 18, 2, 2, "q"); rect(8, 18, 2, 2, "q");
    rect(3, 20, 3, 1, "h"); rect(8, 20, 3, 1, "h");
    // 赤いベストと白シャツ
    art(3, 12, ["bbwwwbb.", "cbwwwbbb", "cbbwbbab", ".bbwbba.", ".bbwbbb.", ".gggggg."]);
    // 顔と房帽子
    part(() => art(4, 6 + bob, [
      "sssssss",
      "sKssKss",
      "sKssKst",
      "shhhhht",
      "hhtsthh",
      ".sssst."
    ]));
    part(() => art(4, 2 + bob, ["..cccc..", ".ccbbba.", ".cbbbba.", "ccbbbbaa"]));
    const sw = Math.round(Math.sin(circle));
    line(7, 2 + bob, 3, 4 + bob, "q");
    put(3 + sw, 5 + bob, "g"); put(3 + sw, 6 + bob, "g");
    if (f >= 30 && f < 40) { put(8, 7 + bob, "s"); put(9, 8 + bob, "K"); }
    // 樽
    art(13, 16, ["xxxxxxxx", "onnnnnnm", "mmmmmmmm", "onnnnnnm", ".onnnnm."]);
    // 伸びるアイス
    const mx = Math.round((tx + 16) / 2 - Math.sin(circle) * 2), my = Math.round((ty + 16) / 2 + 1);
    part(() => {
      for (const d of [0, 1]) {
        line(16 + d, 16, mx + d, my, d ? "x" : "w");
        line(mx + d, my, tx + d, ty + 1, d ? "x" : "w");
      }
      rect(14, 15, 5, 1, "w");
    });
    // 長い棒とコーン
    part(() => line(9, 16, tx - 1, ty + 1, "o"));
    const spin = f >= 24 && f < 40 ? Math.floor((f - 24) / 4) % 4 : 0;
    part(() => {
      if (spin === 0) art(tx - 2, ty - 5, ["..ww.", ".wwwx", "wwwxx", "jjjkk", ".jkk.", "..k.."]);
      else if (spin === 1) art(tx - 3, ty - 3, ["j..ww.", "kjjwww", "kjjwwx", "k..wx."]);
      else if (spin === 2) art(tx - 2, ty - 3, ["..k..", ".jkk.", "jjjkk", "wwwxx", ".wwx."]);
      else art(tx - 2, ty - 3, [".ww..j", "wwwjjk", "xwwjjk", ".xw..k"]);
    });
    // 手
    part(() => art(8, 15, ["ss", "st"]));
    if (f >= 40) { glint(tx + 3, ty - 5, "w"); if (f % 4 < 2) { glint(tx + 2, ty - 5, "g"); glint(tx + 4, ty - 5, "g"); glint(tx + 3, ty - 6, "g"); glint(tx + 3, ty - 4, "g"); } }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dondurma_seller_8bit;
},
function(){
const video_grid_call_8bit = (() => {
  // ビデオ会議の分割画面　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#232844", b: "#353c62", c: "#5a648e", g: "#2ee45a", w: "#ffffff", r: "#e8303c", p: "#c8b4f0", o: "#ffd89a", u: "#8adcb4", q: "#5ab4ec", s: "#ffcfa0", t: "#c07848", d: "#7a4a30", h: "#5a2c1c", y: "#ffd23a", v: "#8a50d0", e: "#d8453c", m: "#2a6ac4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    rect(3, 2, 18, 19, "a");
    rect(3, 2, 18, 1, "c");
    const speak = Math.floor(f / 12);
    const tiles = [
      { x: 4, y: 4, back: "p", skin: "t", hair: "h", top: "e" },
      { x: 13, y: 4, back: "o", skin: "d", hair: "K", top: "v" },
      { x: 4, y: 11, back: "u", skin: "s", hair: "y", top: "m" },
      { x: 13, y: 11, back: "q", skin: "s", hair: "h", top: "v" }
    ];
    const order = [0, 1, 3, 2];
    tiles.forEach((t, i) => {
      const { x, y } = t;
      const on = order[speak] === i;
      rect(x, y, 7, 6, t.back);
      const bob = on && f % 6 < 3 ? 1 : 0;
      art(x + 1, y + 4, ["." + t.top.repeat(3) + ".", t.top.repeat(5)]);
      rect(x + 2, y + 1 + bob, 3, 3, t.skin);
      rect(x + 2, y + bob, 3, 1, t.hair);
      put(x + 1, y + 1 + bob, t.hair); put(x + 5, y + 1 + bob, t.hair);
      if (i === 2) { rect(x + 1, y + 2 + bob, 1, 3, t.hair); rect(x + 5, y + 2 + bob, 1, 3, t.hair); }
      const blink = (f + i * 13) % 48 < 2;
      if (!blink) { put(x + 2, y + 2 + bob, "K"); put(x + 4, y + 2 + bob, "K"); }
      if (on && f % 6 < 3) put(x + 3, y + 3 + bob, "r");
      if (on) {
        for (let px = x - 1; px <= x + 7; px++) { put(px, y - 1, "g"); put(px, y + 6, "g"); }
        for (let py = y - 1; py <= y + 6; py++) { put(x - 1, py, "g"); put(x + 7, py, "g"); }
      }
    });
    // 通話ボタン
    for (const [x, c] of [[5, "c"], [10, "c"], [15, "r"]]) art(x, 18, [c + c + c + c, c + c + c + c]);
    rect(6, 18, 2, 2, "w");
    rect(10, 18, 3, 2, "w"); put(13, 18, "w");
    rect(15, 18, 4, 1, "w"); put(15, 19, "w"); put(18, 19, "w");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return video_grid_call_8bit;
}
]);
