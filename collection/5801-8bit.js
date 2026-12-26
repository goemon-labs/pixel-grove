window.pixelBatch("5801-8bit",[
function(){
const sand_cat_8bit = (() => {
  // 砂漠のスナネコ　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const P = { F: "#f2d7a4", D: "#a9774a", P: "#ee9a98", W: "#fffaee", E: "#e8a52c", K: "#251728", N: "#c96a72" };
  const dig = t >= 8 && t < 26, scoop = dig ? Math.floor((t - 8) / 3) % 2 : 0;
  const tw = (t >= 30 && t < 32) || (t >= 35 && t < 37);
  const sw = Math.round(Math.sin(t * Math.PI / 12));
  art([
    "F.................F",
    "FF...............FF",
    "FPF.............FPF",
    "FPPF...........FPPF",
    ".FPPFFFFFFFFFFFPPF.",
    ".FFFFFFFDFDFFFFFFF.",
    "..FFFFFFDFDFFFFFF..",
    "..FFKEFFFFFFFKEFF..",
    ".FFFKKFFFFFFFKKFFF.",
    "..DWWWWWWNWWWWWWD..",
    "...FWWWWDWDWWWWF...",
    ".....FFWWWWWFF.....",
    "....FFFWWWWWFFF....",
    "....FFFFWWWFFFF....",
    "....FFF.FWF.FFF...."
  ], 3, 4, P);
  if (tw) { put(21, 4, ""); put(21, 5, ""); put(21, 7, "#f2d7a4"); }
  if (t >= 40 && t < 43) for (const x of [7, 8, 16, 17]) { put(x, 11, "#f2d7a4"); put(x, 12, "#5a3a2a"); }
  line(18, 18, 20, 17 + sw, "#f2d7a4"); put(20 + (sw > 0 ? 1 : 0), 16 + sw, "#7d5436"); put(20, 15 + sw, "#7d5436");
  rect(5, 19, 15, 1, "#ebcb8e"); rect(3, 20, 19, 1, "#dbb374");
  rect(7, 17 - scoop, 3, 2, "#fffaee");
  rect(15, 17 - (dig ? 1 - scoop : 0), 3, 2, "#fffaee");
  if (dig) for (let k = 0; k < 4; k++) {
    const q = ((t + k * 3) % 9) / 9, s = k % 2 ? 1 : -1;
    dot(12 + s * (6 + q * 3), 19 - Math.sin(q * Math.PI) * (3 + k % 3), k < 2 ? "#c4965a" : "#a87a45");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sand_cat_8bit;
},
function(){
const galton_board_8bit = (() => {
  // 玉が降るゴルトン盤　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const BALL = ["#d93a3f", "#2a86cc", "#e0a11c"];
  rect(3, 3, 19, 19, "#ad6b35"); rect(3, 3, 19, 1, "#e6ad65"); rect(3, 20, 19, 2, "#8c4f2a");
  rect(5, 4, 15, 16, "#f5ecd2");
  line(5, 5, 9, 6, "#cf8d48"); line(19, 5, 15, 6, "#cf8d48");
  const stock = 5 - Math.floor(t / 10);
  for (let i = 0; i < stock; i++) put([12, 10, 14, 8, 16][i], 4, BALL[i % 3]);
  for (const [x, y] of [[12, 8], [10, 10], [14, 10], [8, 12], [12, 12], [16, 12]]) put(x, y, "#596178");
  [[1, -1, 1], [-1, 1, 1], [1, 1, -1], [-1, -1, 1], [1, -1, -1], [-1, 1, -1]].forEach((path, i) => {
    const q = ((t + i * 8) % 48) / 24;
    if (q >= 1) return;
    const s = q * 4, step = Math.min(3, Math.floor(s)), f = s - step;
    let x = 12;
    for (let k = 0; k < step; k++) x += path[k] * 2;
    if (step < 3) x += path[step] * 2 * f;
    const y = 6 + step * 2 + f * 2 - (step < 3 ? Math.round(Math.sin(f * Math.PI)) : 0);
    rect(Math.round(x), Math.round(y), 1, 2, BALL[i % 3]);
  });
  const level = t < 40 ? 0.5 + 0.5 * t / 40 : 1 - 0.5 * (t - 40) / 8;
  [[5, 2, 2], [8, 2, 3], [11, 3, 5], [15, 2, 3], [18, 2, 2]].forEach(([x, w, h], i) => {
    const n = Math.max(1, Math.round(h * level));
    rect(x, 20 - n, w, n, BALL[i % 3]);
  });
  for (const x of [7, 10, 14, 17]) rect(x, 15, 1, 5, "#8c96ad");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return galton_board_8bit;
},
function(){
const life_jacket_8bit = (() => {
  // 橙の救命胴衣　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const P = { O: "#ff8c2e", D: "#c9491a", H: "#ffb259", S: "#dfe7f2", K: "#2e2a3c", B: "#8d9bb0" };
  const by = Math.round(Math.sin(t * Math.PI / 12));
  const y = 4 + by;
  art([
    "..OOO.....OOO..",
    ".OHHOD...DOOOO.",
    ".OHOOD...DOOOO.",
    ".SSSSOD.DOSSSS.",
    ".SSSSOOKOOSSSS.",
    "OHOOOOOKOOOOOOO",
    "KKKKKKBSBKKKKKK",
    "OHOOOOOKOOOOOOD",
    "OHOOOOOKOOOOOOD",
    "KKKKKKBSBKKKKKK",
    "OOOOOOOKOOOOOOD",
    "OOOOOOOKOOOOOOD",
    ".DDDDDD.DDDDDD."
  ], 5, y, P);
  const sw = Math.round(Math.sin(t * Math.PI / 12 - 1));
  put(17, y + 5, "#2e2a3c");
  rect(16 + sw, y + 7, 2, 2, "#ffd93a"); put(18 + sw, y + 7, "#ffd93a");
  const f = t % 24;
  if (f < 11) {
    const x = 6 + f;
    if (x <= 9 || x >= 15) { put(x, y + 3, "#ffffff"); put(x - 1, y + 4, "#ffffff"); }
  }
  for (let x = 3; x <= 21; x++) {
    const top = 17 + Math.round(0.7 * Math.sin(x * 0.8 + t * Math.PI / 8));
    for (let j = top; j <= 21; j++) {
      if (j === 21 && (x < 5 || x > 19)) continue;
      put(x, j, j === top ? "#d6f6ff" : j === top + 1 ? "#35a5d6" : "#1f7db4");
    }
  }
  if (t % 16 < 8) spark(4, 6, "#ffd23e", t % 16 < 4 ? 1 : 0);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return life_jacket_8bit;
},
function(){
const toast_rack_8bit = (() => {
  // 銀のトーストスタンド　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  let hop = 0;
  if (t < 8) hop = Math.round(3 * Math.sin(Math.PI * (0.5 + t / 16)));
  else if (t >= 36) hop = Math.round(3 * Math.sin(Math.PI * 0.5 * (t - 36) / 12));
  const toast = (x, y) => {
    art([
      ".CCCC",
      "CYYYYC",
      "CYYLYC",
      "CYYYC",
      "CYLYC",
      "CYYC",
      "CYYC",
      "CYYC",
      "CCCC"
    ], x, y, { C: "#9c5220", Y: "#f9d68e", L: "#dfa552" });
    line(x + 1, y + 1, x + 4, y + 1, "#ffe9b4");
  };
  toast(4, 9); toast(14, 9); toast(9, 7 - hop);
  for (const x of [3, 8, 13, 19]) {
    line(x, 15, x, 18, "#b4bfd3"); put(x + 1, 14, "#ffffff"); line(x + 2, 15, x + 2, 18, "#7d889f");
  }
  rect(3, 18, 19, 1, "#e4ecf8");
  rect(3, 19, 19, 2, "#c07c3c"); rect(3, 20, 19, 1, "#8c4f2a");
  put(4, 21, "#b4bfd3"); put(12, 21, "#b4bfd3"); put(20, 21, "#b4bfd3");
  for (let k = 0; k < 2; k++) {
    const q = ((t + k * 24) % 48) / 48, x = 7 + k * 10, y = Math.round(7 - q * 3);
    for (let j = 0; j < 3; j++) dot(x + ((y + j + Math.floor(t / 4)) % 4 < 2 ? 0 : 1), y + j - 1, "#a9a3bd");
  }
  if (t >= 9 && t < 14) { spark(8, 5, "#e8a818", 1); spark(18, 6, "#e8a818", t < 12 ? 1 : 0); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toast_rack_8bit;
},
function(){
const bubble_ward_8bit = (() => {
  // 虹色の泡の護り膜　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const RAIN = ["#ff6f91", "#ff9e5e", "#ffd95e", "#8ade60", "#3cc9b9", "#4b9cf5", "#9a85ff", "#e27cf0"];
  const hits = [[-2.36, 0], [0.79, 16], [-0.79, 32]];
  const dents = hits.map(([a, s]) => {
    const u = (t - s + 48) % 48;
    return [a, u >= 7 && u < 14 ? 2 * Math.exp(-(u - 7) * 0.25) * Math.cos((u - 7) * 0.8) : 0, u];
  });
  for (let y = 3; y <= 21; y++) {
    for (let x = 3; x <= 21; x++) {
      const dx = x - 12, dy = y - 12, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      let rad = 8.2;
      for (const [ha, d] of dents) {
        const da = Math.atan2(Math.sin(a - ha), Math.cos(a - ha));
        rad -= d * Math.exp(-da * da * 6);
      }
      const e = r - rad;
      const k = ((Math.floor(a / (Math.PI * 2) * 8 + t / 6) % 8) + 8) % 8;
      if (e > 0.2 && e <= 1.15) dot(x, y, "#453a78");
      else if (e > -1.1 && e <= 0.2) dot(x, y, RAIN[k]);
    }
  }
  for (const [x, y] of [[7, 10], [7, 9], [8, 8], [9, 7], [10, 7], [16, 16], [15, 17]]) dot(x, y, "#ffffff");
  for (const [x, y] of [[7, 11], [11, 6], [14, 17], [17, 15]]) dot(x, y, "#a8d8ff");
  const big = t % 8 >= 4;
  rect(11, 10, 3, 5, "#ffcf3f"); rect(10, 11, 5, 3, "#ffcf3f");
  rect(11, 11, 2, 2, "#fff6b0"); put(11, 11, "#ffffff");
  const rays = big ? [[12, 7], [12, 17], [7, 12], [17, 12], [9, 9], [15, 15], [15, 9], [9, 15]] : [[12, 8], [12, 16], [8, 12], [16, 12]];
  for (const [x, y] of rays) dot(x, y, "#f0a824");
  for (const [a, , u] of dents) {
    if (u >= 14) continue;
    const dist = u < 7 ? 11 - u * 0.2 : 9.6 + (u - 7) * 0.2;
    const x = Math.round(11.5 + Math.cos(a) * dist), y = Math.round(11.5 + Math.sin(a) * dist);
    for (const [i, j, c] of [[0, 0, "#e2c8ff"], [1, 0, "#9a5ce8"], [0, 1, "#9a5ce8"], [1, 1, "#5a2c9c"]]) dot(x + i, y + j, c);
    if (u >= 7 && u < 10) spark(Math.round(12 + Math.cos(a + 0.5) * 9.4), Math.round(12 + Math.sin(a + 0.5) * 9.4), "#ff7ccc", 1);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bubble_ward_8bit;
},
function(){
const red_sprite_8bit = (() => {
  // 雲上の赤いスプライト放電　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const on = t < 30;
  const k = t < 4 ? 0.7 + t * 0.075 : t < 22 ? 1 : (30 - t) / 8;
  const R = t < 22 ? ["#c41c46", "#f03456", "#ff7080", "#ffc4c8"] : ["#7c1238", "#a41c44", "#c83c58", "#e07080"];
  if (on) {
    const len = Math.round(3 + 3 * k);
    for (let i = 0; i < 5; i++) {
      const u = i - 2, x0 = 12 + u * 2, x1 = 12 + u * (k > 0.6 ? 4 : 3);
      const y1 = 10 + len - (i % 2 ? 0 : 1) + (Math.abs(u) === 2 ? -1 : 0);
      line(x0, 10, x1 + ((t + i) % 4 < 2 || u === 0 ? 0 : Math.sign(u) * -1), y1, R[i % 2 ? 2 : 1]);
    }
    ell(12, 7, 5 + (k > 0.8 ? 1 : 0), 3, R[1]);
    ell(12, 7, 4, 2, R[2]);
    rect(10, 6, 5, 2, R[3]);
    for (const [x, y] of [[8, 3], [12, 3], [16, 3]]) if (k > 0.6) dot(x, y, R[1]);
  } else {
    for (let i = 0; i < 4; i++) if ((t + i * 5) % 9 < 5) { dot(7 + i * 3, 8 + (i * 5) % 6, "#c41c46"); dot(7 + i * 3, 9 + (i * 5) % 6, "#8a1038"); }
    spark(6, 5, "#8c89bc", t % 6 < 3 ? 1 : 0); spark(18, 9, "#8c89bc", t % 8 < 4 ? 1 : 0);
  }
  const bright = (t >= 3 && t < 9) || (t >= 14 && t < 17) || (t >= 40 && t < 42);
  const C = bright ? ["#8c89bc", "#c4c4e8", "#ffffff"] : ["#2c2a50", "#403d6c", "#585586"];
  ell(7, 18, 4, 2.5, C[1]); ell(17, 18, 4, 2.5, C[1]); ell(12, 17, 5, 3, C[1]);
  rect(3, 19, 19, 2, C[0]); rect(5, 21, 15, 1, C[0]);
  for (const [x, y] of [[10, 15], [11, 15], [6, 17], [16, 17], [9, 16]]) put(x, y, C[2]);
  if (bright) { line(12, 17, 10, 19, "#fff4a0"); line(10, 19, 12, 19, "#fff4a0"); line(12, 19, 11, 21, "#fff4a0"); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_sprite_8bit;
},
function(){
const pet_water_fountain_8bit = (() => {
  // ペットの自動給水器　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  ell(12, 17, 9, 4, "#cbd8ec"); rect(3, 15, 19, 3, "#e9f2fc"); rect(19, 15, 3, 3, "#a6b4d0");
  ell(12, 15, 9, 3, "#4ec3b0"); ell(12, 15, 7, 2, "#63c4ea");
  const rx = 2 + Math.floor((t % 12) / 2.5);
  for (const [x, y] of [[12 - rx - 1, 15], [12 + rx + 1, 15], [12 - rx, 16], [12 + rx, 16], [12 - rx + 1, 14], [12 + rx - 1, 14]]) if (x > 4 && x < 20) put(x, y, "#e4fbff");
  rect(11, 9, 3, 7, "#ffffff"); rect(13, 9, 1, 7, "#a6b4d0");
  const jet = [[10, 7], [9, 6], [8, 6], [7, 7], [6, 8], [5, 9], [5, 10], [4, 11], [4, 12], [4, 13]];
  jet.forEach(([x, y], i) => {
    const c = (i - Math.floor(t / 2) + 48) % 3 === 0 ? "#a5e4f8" : "#2f8fc8";
    dot(x, y, c); dot(24 - x, y, c);
  });
  const open = t % 24 < 12 ? 1 : 0;
  rect(10, 6, 5, 3, "#ff94ac"); rect(11, 5, 3, 5, "#ff94ac");
  if (open) { put(9, 7, "#e56a8c"); put(15, 7, "#e56a8c"); put(12, 4, "#e56a8c"); }
  rect(11, 7, 3, 1, "#ffc634"); put(12, 6, "#fff08a");
  dot(12, 3, t % 6 < 3 ? "#63c4ea" : "#1f76b4");
  const glow = Math.floor(t / 6) % 4, P = glow === 1 || glow === 2 ? "#ff4c80" : "#e58aa8";
  rect(11, 19, 3, 2, P); put(10, 18, P); put(12, 18, P); put(14, 18, P);
  if (glow === 2) { spark(6, 19, "#ff6c94", 0); spark(18, 19, "#ff6c94", 0); }
  if (t % 16 < 8) spark(5, 5, "#38b8a0", t % 16 < 4 ? 1 : 0);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pet_water_fountain_8bit;
},
function(){
const locked_diary_8bit = (() => {
  // 鍵付きの秘密日記帳　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const G = "#ffdc5c", G2 = "#c0851c";
  if (t < 20 || t >= 40) {
    const by = Math.round(Math.sin(t * Math.PI / 12) * 0.6);
    const y = 4 + by;
    rect(4, y, 14, 14, "#ee64a0"); rect(4, y, 2, 14, "#9c2c60"); rect(6, y, 1, 14, "#ffb8d6");
    rect(5, y + 14, 13, 2, "#f8f0da"); rect(6, y + 15, 12, 1, "#c9b896"); rect(4, y + 14, 1, 3, "#9c2c60"); rect(5, y + 16, 13, 1, "#c94482");
    for (const [a, b, s, v] of [[7, 0, 1, 1], [17, 0, -1, 1], [7, 13, 1, -1], [17, 13, -1, -1]]) {
      put(a, y + b, G); put(a + s, y + b, G); put(a, y + b + v, G2);
    }
    art([".HH.HH.", "HWHHHHH", "HHHHHHH", ".HHHHH.", "..HHH..", "...H..."], 8, y + 2, { H: "#ffd6e8", W: "#ffffff" });
    const ly = y + 9;
    rect(14, ly - 2, 1, 2, G2); rect(17, ly - 2, 1, 2, G2); rect(15, ly - 3, 2, 1, G2);
    rect(13, ly, 6, 5, G); rect(13, ly + 4, 6, 1, G2); put(15, ly + 1, "#5e1a44"); put(16, ly + 1, "#5e1a44"); put(15, ly + 2, "#5e1a44");
    const turn = t >= 8 && t < 20 && Math.floor((t - 8) / 3) % 2 === 0;
    const kx = t < 8 ? 19 : 18;
    put(kx, ly + 2, G); put(kx + 1, ly + 2, G);
    if (turn) { rect(kx + 2, ly + 1, 1, 3, G); put(kx, ly + 1, G2); }
    else { rect(kx + 2, ly + 1, 2 - (kx === 19 ? 1 : 0), 3, G); put(kx + 2, ly + 2, G2); put(kx, ly + 3, G2); }
    if (t >= 16 && t < 20) spark(20, ly - 3, "#f0a818", 1);
    if (t < 16 && t % 8 < 4) spark(20, 4, "#ff6cb0", 1);
  } else {
    const u = t - 20;
    art([
      "P.................P",
      "PWWWWWWW...WWWWWWWP",
      "PWWWWWWWW.WWWWWWWWP",
      "PWLLLLLWWSWWWHWHWWP",
      "PWWWWWWWWSWWHHHHHWP",
      "PWLLLLLWWSWWHHHHHWP",
      "PWWWWWWWWSWWWHHHWWP",
      "PWLLLLLWWSWWWWHWWWP",
      "PWWWWWWWWSWWWWWWWWP",
      "PPPPPPPPPSPPPPPPPPP",
      "........RRR........",
      "........R.R........"
    ], 3, 10, { P: "#c94482", W: "#fff6e4", L: "#b8a8c8", S: "#d8c4a4", H: "#ee64a0", R: "#d92a55" });
    const rise = Math.min(2, u >> 1);
    rect(11, 7 - rise, 3, 3, G); put(12, 6 - rise, G); put(12, 8 - rise, "#fff6ae");
    for (let k = 0; k < 4; k++) {
      const q = ((u + k * 5) % 20) / 20, a = -Math.PI * [0.08, 0.3, 0.7, 0.92][k];
      const x = Math.round(12 + Math.cos(a) * (4 + q * 4.5)), y = Math.round(9 + Math.sin(a) * (2 + q * 4));
      if (q < 0.85) spark(x, y, k % 2 ? "#f0a818" : "#ff4c9c", q < 0.5 ? 1 : 0);
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return locked_diary_8bit;
},
function(){
const street_piano_8bit = (() => {
  // 自由に弾ける街角ピアノ　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const K = "#251728";
  rect(3, 20, 19, 2, "#a96534"); rect(3, 21, 19, 1, "#5e3320");
  rect(5, 8, 15, 12, "#30b0a4"); rect(4, 8, 17, 1, "#96ead4"); rect(4, 9, 17, 1, "#1f8884"); rect(18, 10, 2, 10, "#1f8884");
  const flower = (x, y, c) => { put(x - 1, y, c); put(x + 1, y, c); put(x, y - 1, c); put(x, y + 1, c); put(x, y, "#ffe25a"); };
  flower(7, 11, "#f0526c"); flower(12, 11, "#ffb428"); flower(17, 11, "#c48cff");
  put(10, 10, "#ffffff"); put(14, 12, "#ffffff");
  rect(3, 13, 19, 4, "#84492a"); rect(3, 13, 19, 1, "#c88447");
  const pressed = [Math.floor(t / 3) * 5 % 9, (Math.floor(t / 4) * 3 + 7) % 9];
  for (let i = 0; i < 9; i++) {
    const x = 4 + i * 2, d = pressed.includes(i);
    rect(x, 14, 2, 3, d ? "#ffe05c" : "#ffffff");
    if (d) put(x, 16, "#e0a830"); else put(x, 16, "#dfe4f0");
  }
  for (const x of [5, 9, 11, 15, 19]) rect(x, 14, 1, 2, K);
  flower(8, 18, "#ffb428"); flower(12, 18, "#ffffff"); flower(16, 18, "#f0526c");
  const notes = ["#e0345c", "#d88408", "#8a40c8"];
  for (let k = 0; k < 3; k++) {
    const q = ((t + k * 16) % 48) / 48;
    const x = [5, 11, 17][k] + Math.round(Math.sin(q * 9 + k)), y = Math.round(6 - q * 2);
    const c = notes[k];
    dot(x, y, c); dot(x + 1, y, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 2, c);
    if (k === 1) dot(x, y - 1, c);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return street_piano_8bit;
},
function(){
const chupacabra_8bit = (() => {
  // 赤目のチュパカブラ　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(t) {
  const u = t % 24;
  let jump = 0, squash = 0;
  if (u >= 6 && u < 18) jump = Math.round(3 * Math.sin(Math.PI * (u - 6) / 12));
  else if (u >= 3 && u < 6) squash = 1;
  else if (u >= 18 && u < 21) squash = 1;
  const y = 6 - jump + squash;
  const glow = u % 8 < 4;
  const P = { G: "#87a283", D: "#4a6350", L: "#c4d4ac", P: "#86549a", K: "#251728", R: glow ? "#ff3038" : "#d81828", W: "#ffffff", Y: glow ? "#ffd040" : "#ff8030", E: "#a85670", C: "#e8dcc0", M: "#7c1434" };
  art([
    ".......PPP.......",
    "GD....PPPPP....DG",
    "GEGD..GGGGG..DGEG",
    "GEEGGGGGGGGGGGEEG",
    ".DGGGGGGGGGGGGGD.",
    "PGKKKKGGGGGKKKKGP",
    ".KWRRRKGGGKRRRWK.",
    "PKRRYRKGGGKRYRRKP",
    ".GKKKKGDGDGKKKKG.",
    "P.GGGKKKKKKKGGG.P",
    ".P.DGWMMMMMWGD.P.",
    "PPDGGGLLLLLGGGDPP",
    "..GGDGLLLLLGDGG.."
  ], 4, y, P);
  if (u >= 18 || u < 2) { put(11, y + 10, "#ff7090"); put(12, y + 10, "#ff7090"); put(13, y + 10, "#ff7090"); }
  const fy = 19 - jump;
  for (const x of [5, 8, 15, 18]) rect(x, fy, 2, 2, "#678268");
  rect(4, fy + 2 - (jump ? 1 : 0), 4, 1, "#e8dcc0"); rect(17, fy + 2 - (jump ? 1 : 0), 4, 1, "#e8dcc0");
  if (u >= 18 && u < 22) { const d = u - 18; dot(3, 20 - d, "#8a70a0"); dot(21, 20 - d, "#8a70a0"); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chupacabra_8bit;
}
]);
