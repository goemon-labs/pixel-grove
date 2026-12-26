window.pixelBatch("5351-8bit",[
function(){
const papel_picado_8bit = (() => {
  // 切り抜き紙の旗飾り　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", s: "#a8703c", a: "#e63b87", b: "#22a7cf", c: "#ffbe18", w: "#ffffff", y: "#fff6a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    for (let x = 3; x <= 21; x++) put(x, 5 + Math.round(2 * Math.sin((x - 3) / 18 * Math.PI)), "s");
    const cuts = [
      ["aaaaa", "aawaa", "awwwa", "aawaa", "aaaaa", "awawa", "aaaaa", "a.a.a"],
      ["bbbbb", "bwbbb", "bwwbw", "bwwwb", "bbwbb", "bbbbb", "bbbbb", "b.b.b"],
      ["ccccc", "cwcwc", "ccwcc", "cwcwc", "ccccc", "ccwcc", "ccccc", "c.c.c"]
    ];
    cuts.forEach((rows, i) => {
      const x = 3 + i * 6, y = i === 1 ? 9 : 7;
      rows.forEach((row, j) => {
        const dx = Math.round(Math.sin(2 * t - i * 1.6 - j * 0.25) * Math.min(1, j / 4));
        for (let k = 0; k < row.length; k++) if (row[k] !== ".") dot(x + k + dx, y + j, row[k]);
      });
      if (i === 1) { dot(x, y - 1, "b"); dot(x + 4, y - 1, "b"); }
    });
    const p = [[6, 11], [18, 13], [12, 15], [8, 14]][Math.floor(f / 6) % 4];
    if (f % 6 < 3) spark(p[0], p[1], 1, "y");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return papel_picado_8bit;
},
function(){
const moai_statue_8bit = (() => {
  // 海を見つめるモアイ像　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", h: "#c3c8d6", m: "#939aae", d: "#626880", D: "#434860", w: "#ffffff", e: "#31405a", g: "#8fd14f", G: "#4d9a3e", c: "#c8f4ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const rows = [
      "...hhhhhhhh.....",
      "..hmmmmmmmmm....",
      "..mmmmmmmmmmh...",
      ".mmmmmhhhhhhhh..",
      ".mhmmDDwwDDmh...",
      ".mhdmDDweDDmh...",
      ".mhdmmmmdmmhh...",
      ".mhdmmmmmmmhmh..",
      ".mhdmmmmmmmhmmh.",
      ".mddmmmmmmmhmmmh",
      "..ddmmmmmmDDDDD.",
      "...mmmmmmhhhhh..",
      "...mmmmmmDDDD...",
      "...mmmmmmhhhh...",
      "...mmmmmmmmm....",
      "..ddmmmmddd.....",
      ".dmmmmmmmmmmd..."
    ];
    const cloud = -6 + f * 0.75;
    const dim = { h: "m", m: "d", d: "D" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const x = 4 + i, y = 2 + j;
        if (dim[c] && Math.abs(x + y * 0.4 - cloud - 4) < 3) c = dim[c];
        put(x, y, c);
      }
    });
    for (let x = 3; x <= 21; x++) {
      put(x, 20, "G");
      if (x % 3 === 0) put(x, 19, "g");
      if (x % 3 === 1) put(x + (Math.sin(f * Math.PI / 12 - x * 0.5) > 0.3 ? 1 : 0), 19, "G");
    }
    if (f % 24 < 6) spark(11, 6, f % 24 < 2 || f % 24 > 3 ? 1 : 2, "c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return moai_statue_8bit;
},
function(){
const terracotta_warrior_8bit = (() => {
  // 兵士の陶像　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", h: "#d4ac8a", m: "#a8785c", d: "#74503f", k: "#251728", a: "#c2967a", b: "#8e644e", w: "#fff2d8", r: "#b0533c", s: "#d8c09a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    art(5, 2, [
      "........hh....",
      ".......hmmd...",
      "....hhhhhhd...",
      "...hmmmmmmmd..",
      "...mhkhhkhmd..",
      "...mmhhdhmmd..",
      "....mddddm....",
      ".....mmmm.....",
      "..rrrrrrrrrr..",
      ".hmbbbbbbbbhd.",
      "hmdbbbbbbbbdmd",
      "hm.bbbbbbbb.md",
      "hm.bbbbbbbb.md",
      "hh.rrrrrrrr.hd",
      "...hmmmmmmm...",
      "..hmmmddmmmm..",
      "....hm..hm....",
      "....hm..hm....",
      "...hmm..hmm..."
    ]);
    const lit = Math.floor(f / 4) % 12;
    for (let i = 0; i < 12; i++) {
      const x = 8 + (i % 4) * 2, y = 11 + Math.floor(i / 4) * 2;
      put(x, y, i === lit ? "w" : (i % 4 < 2 ? "h" : "a"));
      put(x + 1, y, i === lit ? "w" : "m");
    }
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 12) % 24) / 24;
      const side = i % 2 ? 1 : -1;
      dot(12 + side * (6 + (i > 1 ? 1 : 0) + p * 2), 20 - p * 4, "s");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return terracotta_warrior_8bit;
},
function(){
const xmas_stocking_8bit = (() => {
  // 暖炉の贈り物靴下　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", r: "#e12b34", R: "#a4172f", w: "#ffffff", W: "#dcd4ec", g: "#39874e", b: "#c4854a", B: "#8a5430", t: "#fff0d0", k: "#251728", p: "#f0a0a0", y: "#ffe27a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const bob = Math.round(0.6 * Math.sin(2 * t) - 0.1);
    const tilt = Math.round(0.6 * Math.sin(2 * t - 1));
    const cane = [[15, 9], [15, 8], [15, 7], [15, 6], [15, 5], [15, 4], [16, 3], [17, 3], [18, 4], [18, 5]];
    cane.forEach(([x, y], i) => {
      const hi = i % 3 === 1 ? "w" : "r", lo = i % 3 === 1 ? "W" : "R";
      put(x + tilt, y, hi);
      if (i < 6) put(x + tilt - 1, y, hi);
      else put(x + tilt, y - 1, lo);
    });
    art(5, 4 + bob, [
      "bb...bb",
      "bpbbbpb",
      "bbbbbbb",
      "bkbbbkb",
      "pbtttbp",
      ".btktb.",
      "..bBb.."
    ]);
    art(3, 10, [
      "..wwwwwwwwwwwww.",
      "..wwWwwwWwwwWwW.",
      "..WWWWWWWWWWWWW.",
      "....rrrrrrrrrR..",
      "....rrrwrrrrrR..",
      "....rrwwwrrrrR..",
      "....rrrwrrrrRR..",
      ".ggrrrrrrrrrgg..",
      "ggrrrrrrrrrggg..",
      "gggrrrrrrrRgg...",
      ".ggggRRRRRR....."
    ]);
    put(5, 9 + bob, "b"); put(6, 9 + bob, "B");
    put(10, 9 + bob, "b"); put(11, 9 + bob, "B");
    const p = [[4, 4], [20, 14], [4, 13], [20, 8]][Math.floor(f / 6) % 4];
    if (f % 6 < 4) spark(p[0], p[1], 1, "y");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return xmas_stocking_8bit;
},
function(){
const sarangi_8bit = (() => {
  // 弓弾きサーランギ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#dd8c3a", m: "#b8652b", d: "#7a3618", k: "#3a161c", c: "#f7e3b4", C: "#c9a477", w: "#fff8d8", g: "#f0bd3c", s: "#d9d2e6", y: "#ffd44a", n: "#4fb4d4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const bow = Math.round(2 * Math.sin(2 * t));
    rect(9, 2, 6, 9, "m");
    rect(9, 2, 1, 9, "a"); rect(14, 2, 1, 9, "d");
    rect(11, 4, 2, 6, "k");
    for (let y = 3; y <= 7; y += 2) { put(7, y, "c"); put(8, y, "m"); put(15, y, "m"); put(16, y, "c"); }
    rect(7, 10, 10, 4, "m"); rect(7, 10, 1, 4, "a"); rect(16, 10, 1, 4, "d");
    rect(8, 14, 8, 1, "d");
    rect(6, 15, 12, 6, "m"); rect(6, 15, 1, 6, "a"); rect(17, 15, 1, 6, "d");
    rect(8, 15, 8, 5, "c"); rect(8, 19, 8, 1, "C");
    rect(10, 11, 4, 3, "k");
    rect(9, 18, 6, 1, "d");
    const moving = Math.abs(Math.cos(2 * t)) > 0.3;
    [11, 13].forEach((x, i) => {
      for (let y = 3; y <= 17; y++) {
        const shake = moving && y > 11 && y < 17 && (f + i) % 2 ? (i ? 1 : -1) : 0;
        put(x + shake, y, i ? "s" : "w");
      }
    });
    line(5 + bow, 18, 18 + bow, 13, "a");
    line(5 + bow, 19, 18 + bow, 14, "w");
    rect(4 + bow, 18, 2, 2, "g");
    const k = f % 16;
    const note = (x, y, c) => { dot(x, y, c); dot(x + 1, y, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 2, c); };
    note(3, 11 - Math.floor(k / 3), "y");
    note(18, 11 - Math.floor(((k + 8) % 16) / 3), "n");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sarangi_8bit;
},
function(){
const claves_8bit = (() => {
  // 拍子を刻むクラベス　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#e8884a", m: "#b04a24", d: "#6e2418", s: "#f5b488", S: "#c97858", b: "#2d78b8", o: "#e0981c", y: "#ffd93d", p: "#ff6fa8", w: "#fff6c2" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const k = f % 24;
    const lift = [0, 0, 0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 2, 1, 0][k];
    const h = lift > 1 ? 1 : 0;
    const stick = (x0, y0, x1, y1) => {
      line(x0 + 1, y0, x1 + 1, y1, "d");
      line(x0, y0, x1, y1, "m");
      line(x0, y0 - 1, x1, y1 - 1, "a");
    };
    stick(6 - h, 17, 15 - h, 8);
    stick(16 + h, 17 - lift, 7 + h, 8 - lift);
    art(4 - h, 16, [".sss..", "sssss.", "sSsSs.", "bbSS..", "bbb..."]);
    art(14 + h, 16 - lift, ["..sss.", ".sssss", ".sSsSs", "..SSoo", "...ooo"]);
    if (k < 6) {
      const r = 3 + Math.floor(k / 2);
      [[-1, 0, "p"], [-0.75, -0.75, "y"], [0, -1, "p"], [0.75, -0.75, "y"], [1, 0, "p"]].forEach(([dx, dy, c]) => {
        spark(11.5 + dx * (r + 2), 8 + dy * r, k < 4 ? 1 : 0, c);
      });
      if (k < 3) spark(12, 8, 2 - Math.floor(k / 2), "w");
    } else {
      spark(4, 8 - Math.floor((k % 12) / 4), 0, "y");
      spark(19, 9 - Math.floor((k % 12) / 4), 0, "p");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return claves_8bit;
},
function(){
const ocean_drum_8bit = (() => {
  // 波音のオーシャンドラム　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#f6b85c", m: "#dd8c3a", n: "#b8652b", d: "#6e3018", b: "#bfeaf2", c: "#4fb4d4", w: "#ffffff", q: "#3a4468", Q: "#7c88b0", y: "#ffe27a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const sh = x => Math.round(1.2 * Math.sin(t) * (x - 11.5) / 9);
    const inside = (x, y, cy, rx, ry) => Math.hypot((x - 11.5) / rx, (y - cy) / ry) <= 1;
    for (let x = 2; x <= 21; x++) {
      for (let y = 2; y <= 21; y++) {
        const v = y - sh(x);
        let c = "";
        if (inside(x, v, 10, 9, 6.6)) {
          if (!inside(x, v, 10, 7.6, 5.3)) c = x < 9 && v < 10 ? "a" : x > 15 && v > 10 ? "n" : "m";
          else c = v > 11 + Math.round(Math.sin(x / 2 + 2 * t)) ? "c" : "b";
        } else if (inside(x, v, 13, 9, 6.6) || (v >= 10 && v <= 13 && x >= 3 && x <= 20)) {
          c = x % 5 === 0 ? "d" : "n";
        }
        if (c) put(x, y, c);
      }
    }
    const slosh = -Math.sin(t);
    [[-3, -1], [0, -2], [3, -1], [-2, 1], [1, 0], [4, 1], [-4, 1], [0, 2], [2, 2]].forEach(([bx, by], i) => {
      const x = Math.round(11.5 + slosh * 2.5 + bx * 0.9);
      const y = Math.round(10.6 + by + Math.sin(x / 2 - 3 * t) * 0.7 * Math.abs(Math.cos(t))) + sh(x);
      put(x, y, i % 3 ? "q" : "Q");
      if (i % 2 === 0) put(x + 1, y, "Q");
    });
    put(7, 7 + sh(7), "w"); put(8, 6 + sh(8), "w"); put(9, 6 + sh(9), "w");
    for (let x = 6; x <= 18; x += 4) put(x, 17 + sh(x) - (x > 16 || x < 7 ? 1 : 0), "y");
    if (Math.abs(Math.cos(t)) > 0.55) {
      const x = Math.cos(t) > 0 ? 4 : 19;
      dot(x - 1, 3, "c"); dot(x, 2, "c"); dot(x + 1, 3, "c");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ocean_drum_8bit;
},
function(){
const reed_organ_8bit = (() => {
  // 足踏みオルガン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#eea348", m: "#c4702a", n: "#8c4418", d: "#4a2016", w: "#fffaf0", W: "#d8c9a8", k: "#2a1c30", r: "#8c2f3a", g: "#f0bd3c", p: "#ff6fa8", c: "#4fb4d4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const beat = Math.floor(f / 6) % 8;
    const left = beat % 2 === 0;
    rect(9, 3, 6, 1, "a"); rect(7, 4, 10, 1, "m");
    put(11, 3, "g"); put(12, 3, "g");
    rect(5, 5, 14, 4, "m"); rect(5, 5, 14, 1, "a"); rect(18, 5, 1, 4, "n");
    for (let i = 0; i < 4; i++) {
      const x = 6 + i * 3, pulled = (i + beat) % 4 === 0;
      put(x, 6, pulled ? "d" : "w"); put(x + 1, 6, pulled ? "d" : "w");
      put(x, 7, pulled ? "w" : "d"); put(x + 1, 7, pulled ? "w" : "d");
    }
    rect(3, 9, 18, 1, "a");
    const down = [[1, 4], [2, 6], [0, 5], [3, 7], [1, 6], [4, 7], [2, 5], [0, 4]][beat];
    for (let i = 0; i < 8; i++) {
      const hit = down.includes(i);
      rect(4 + i * 2, 10, 2, 4, hit ? "W" : "w");
      put(5 + i * 2, 13, "W");
      if (hit) put(4 + i * 2, 13, "n");
    }
    [5, 7, 11, 13, 15].forEach(x => rect(x, 10, 1, 2, "k"));
    rect(3, 10, 1, 4, "m"); rect(20, 10, 1, 4, "n");
    rect(4, 14, 16, 1, "a");
    rect(5, 15, 14, 5, "m"); rect(18, 15, 1, 5, "n");
    rect(6, 15, 5, 2, "r"); rect(13, 15, 5, 2, "r");
    put(8, 15, "g"); put(15, 15, "g");
    rect(5, 20, 2, 1, "n"); rect(17, 20, 2, 1, "n");
    [[7, left], [13, !left]].forEach(([x, on]) => {
      rect(x, 17, 4, 3, "d");
      rect(x, on ? 19 : 18, 4, 1, "a");
      rect(x, on ? 20 : 19, 4, 1, "n");
    });
    const k = f % 24;
    const note = (x, y, c) => { dot(x, y, c); dot(x + 1, y, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c); dot(x + 2, y - 1, c); };
    note(2, 6 - Math.floor(k / 7), "p");
    note(20, 6 - Math.floor(((k + 12) % 24) / 7), "c");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return reed_organ_8bit;
},
function(){
const transform_robot_8bit = (() => {
  // 変形する車ロボ玩具　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", b: "#2b6fe0", B: "#1d47a8", l: "#4f9cff", c: "#7ffcff", w: "#eef2fa", s: "#8e97b0", g: "#3c4258", r: "#e03a3a", y: "#ffd93d" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    let p = 1;
    if (f >= 18 && f < 26) p = 1 - (f - 17) / 8;
    else if (f >= 26 && f < 38) p = 0;
    else if (f >= 38) p = (f - 37) / 11;
    const pose = f < 18 && f >= 6;
    if (p > 0.66) {
      art(4, 3, [
        "....y......y....",
        ".....ylllly.....",
        ".....bcbbcb.....",
        ".....bwwwwb.....",
        ".gg.llllllll.gg.",
        "gsggbccbbccBggsg",
        "ggggbccyyccBgggg",
        ".bb.bbbyybbB.bB.",
        ".bb.BssssssB.bB.",
        ".ww..rrrrrr..ww.",
        ".ss..rryyrr..ss.",
        ".....lb..lb.....",
        ".....lb..lb.....",
        "....llb..llb....",
        "....lwb..lwb....",
        "....lbB..lbB....",
        "...rrrr..rrrr...",
        "...rrrr..rrrr..."
      ]);
      if (pose) {
        rect(17, 10, 3, 5, "");
        for (let y = 10; y <= 14; y++) for (let x = 17; x <= 19; x++) g[y * S + x] = "";
        rect(18, 4, 2, 4, "b"); rect(18, 2, 2, 2, "w"); put(18, 4, "l");
        if (f % 6 < 3) spark(21, 3, 1, "y");
      }
    } else if (p > 0.25) {
      art(4, 9, [
        "......llll......",
        ".....bccccb.....",
        ".gg.llllllll.gg.",
        "gsggbccbbccBggsg",
        ".gg.bbbyybbB.gg.",
        ".bb.rrrrrrrr.bb.",
        ".ww.lbb..lbb.ww.",
        "....lwb..lwb....",
        "....lbB..lbB....",
        "...rrrr..rrrr...",
        "...rrrr..rrrr..."
      ]);
    } else {
      art(3, 11, [
        ".....llllll.......",
        "....lccwccbB......",
        "...lccwcccccB.....",
        ".llllllllllllllll.",
        "lbbbwwwbbbbbbbbbby",
        "rrrrrrrrrrrrrrrrrr",
        "bbggggbbbbbbggggBB",
        "..gssg......gssg..",
        "..gssg......gssg..",
        "...gg........gg..."
      ]);
      const a = Math.floor(f / 2) % 4;
      for (const x of [6, 16]) put(x + [0, 1, 1, 0][a], 18 + [0, 0, 1, 1][a], "y");
    }
    if (p > 0 && p < 1) {
      spark(4, 6, f % 2 ? 1 : 2, "y");
      spark(19, 8, f % 2 ? 2 : 1, "c");
      spark(12, 4, 1, "w");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return transform_robot_8bit;
},
function(){
const stacking_cups_8bit = (() => {
  // 入れ子の積みコップ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#ef4a48", A: "#a81c30", b: "#ffa02a", B: "#c86010", c: "#ffda2e", C: "#c89408", d: "#52c454", D: "#24803a", e: "#3f9cee", E: "#1f5ca8", w: "#fff6e0", y: "#ffd93d", Y: "#d89a10", o: "#f07818", k: "#251728", p: "#ff8fc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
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
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const W = [16, 14, 12, 10, 8], H = [3, 3, 3, 2, 2];
    const INK = ["aA", "bB", "cC", "dD", "eE"];
    const tower = [18, 15, 12, 10, 8], nest = [18, 17, 16, 15, 14];
    const prog = [0, 1, 2, 3, 4].map(i => {
      if (f >= 16 && f < 32) return Math.min(1, Math.max(0, (f - 16 - (4 - i)) / 7));
      if (f >= 32 && f < 38) return 1;
      if (f >= 38) return 1 - Math.min(1, Math.max(0, (f - 38 - i) / 6));
      return 0;
    });
    const cupY = i => Math.round(tower[i] + (nest[i] - tower[i]) * prog[i] * prog[i]);
    for (let i = 0; i < 5; i++) {
      const y = cupY(i), w = W[i], h = H[i];
      const x = 12 - w / 2 + Math.round(Math.sin(prog[i] * Math.PI) * (i % 2 ? 2 : -2));
      for (let j = 0; j < h; j++) {
        const inset = j === 0 ? 1 : 0;
        rect(x + inset, y + j, w - inset * 2, 1, INK[i][j === h - 1 && h > 2 ? 1 : 0]);
        put(x + w - 1 - inset, y + j, INK[i][1]);
      }
      put(x + 2, y + (h > 2 ? 1 : 0), "w");
      if (w > 9) put(x + w / 2, y + 1, "w");
    }
    const hop = f < 16 && f % 8 < 4 ? 1 : 0;
    let by = cupY(4) - 4 - hop;
    if (f >= 16 && f < 30) by -= Math.round(Math.sin((f - 16) / 14 * Math.PI) * 3);
    art(9, by, [
      "..yyy.",
      ".yyyky",
      "yyyyyoo",
      ".YYYy."
    ]);
    if (f % 4 < 2 && (hop || (f >= 16 && f < 30) || f >= 38)) { put(8, by, "Y"); put(8, by - 1, "y"); }
    else { put(10, by + 2, "Y"); put(11, by + 2, "Y"); }
    if (f >= 30 && f < 36) { spark(4, 11, 1, "y"); spark(19, 10, 1, "p"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return stacking_cups_8bit;
}
]);
