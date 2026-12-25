window.pixelBatch("4401-8bit",[
function(){
const sarauduon_crispy_8bit = (() => {
  // 皿うどん　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", t: "#cf9448", p: "#ff7a68", P: "#ffb4bc", o: "#f7901e", O: "#c25a12", y: "#ffd24a", Y: "#fff29c", g: "#6cc444", l: "#b4e668", s: "#a6acbe", h: "#d4d9e4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function steam(x, y, f, off) {
    const a = (f + off) % 24;
    if (a >= 20) return;
    const by = y - Math.floor(a / 7), s = Math.floor(a / 4) % 2;
    dot(x + s, by, "s"); dot(x + 1 - s, by - 1, "s");
    if (a > 3 && a < 16) dot(x + s, by - 2, "s");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 白い皿・揚げ細麺・とろみあん・海老と白菜
    art(2, 9, [
      "......lWlpp.......",
      "....OOlWttppOO....",
      "..yOOttglootpOOy..",
      ".yyttgWttottptOyy.",
      "sytyyttttttttyytys",
      "WWhytyytytyytyyhWW",
      "hWWWhyhyhyhyhWWWWh",
      ".shWWWWWWWWWWWWhs.",
      "...ssssssssssss..."
    ]);
    // 流れるあん
    const d = Math.round(Math.sin(p) + 1);
    rect(5, 13, 1, 1 + d, "t");
    rect(15, 13, 1, 3 - d, "t");
    put(10, 11, "o"); put(12, 12, "p"); put(13, 12, "P"); put(7, 11, "p");
    const gl = [[7, 12], [11, 11], [15, 12], [5, 13], [10, 10], [9, 13]][Math.floor(f / 8)];
    spark(gl[0], gl[1], f % 8 < 4, "Y");
    steam(5, 8, f, 0);
    steam(10, 6, f, 8);
    steam(15, 8, f, 16);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sarauduon_crispy_8bit;
},
function(){
const taimeshi_pot_8bit = (() => {
  // 鯛めし　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", B: "#633420", r: "#d92a35", R: "#8a1226", p: "#ff7a68", P: "#ffb4bc", y: "#ffd24a", g: "#6cc444", G: "#2c7a34", s: "#a6acbe" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function steam(x, y, f, off) {
    const a = (f + off) % 24;
    if (a >= 20) return;
    const by = y - Math.floor(a / 7), s = Math.floor(a / 4) % 2;
    dot(x + s, by, "s"); dot(x + 1 - s, by - 1, "s");
    if (a > 3 && a < 16) dot(x + s, by - 2, "s");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 土鍋と尾頭付きの鯛
    art(2, 8, [
      "...............rr.",
      ".....rrrrr....rrr.",
      "...prrrRrRrr.rrr..",
      "..pWKrrRrRrrrrr...",
      "bbrrrpppppppprrrbb",
      "bbwgGgwwwwwwwgGgbb",
      "tbBBBBBBBBBBBBBBbt",
      ".bbbmbbbmbbmbbbmb.",
      "..bbbbbbbbbbbbbb..",
      "....BBBBBBBBBB...."
    ]);
    // 持ち上がる蓋
    const lift = Math.round(Math.sin(p * 2));
    art(5, 3 + lift, [
      "....tttt....",
      "..bttmttbb..",
      "bbmbmbmbmbBB"
    ]);
    steam(3, 9, f, 0);
    steam(18, 8, f, 12);
    steam(6, 9, f, 6);
    if (f % 12 < 6) spark(10, 11, f % 12 < 3, "P");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return taimeshi_pot_8bit;
},
function(){
const chinsuko_8bit = (() => {
  // ちんすこう　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", y: "#ffd24a", Y: "#fff29c", c: "#62bdea", n: "#22305c", N: "#3c4f8e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 紺の布
    art(2, 13, [
      "........nnn.......",
      ".....nnnNNNnnn....",
      "..nnnNNNNcNNNNnnn.",
      "nnNNcNNNNNNNNcNNnn",
      "..nnNNNNNcNNNNnn..",
      ".....nnnNNNnnn....",
      "........nnn......."
    ]);
    const cookie = [
      "m.m.m.m",
      "mYYYYYm",
      "mmymymm",
      "t.t.t.t"
    ];
    art(7, 5, cookie, true);
    art(3, 9, cookie, true);
    art(11, 9, cookie, true);
    // ぱきっと割れる一本
    const t = f < 16 ? 0 : f < 22 ? (f - 16) / 2 : f < 36 ? 3 : (48 - f) / 4;
    const s = Math.round(t / 2);
    const lift = t > 0 && t < 2 ? 1 : 0;
    art(7 - s, 14 - lift, ["m.m.", "mYYY", "mmym", "t.t."], true);
    art(11 + s, 14 - lift, [".m.m", "YYYm", "mymm", ".t.t"], s > 0);
    if (s === 0) { put(10, 15, "t"); put(11, 16, "t"); }
    if (f >= 16 && f < 34) {
      const a = (f - 16) / 18;
      for (let k = 0; k < 7; k++) {
        const an = k * 2.4, r = 2 + a * (3 + k % 3 * 2);
        dot(11 + Math.cos(an) * r, 15 + Math.sin(an) * r * 0.7 - a * 3 + a * a * 4, k % 2 ? "t" : "m");
      }
    }
    if (f >= 2 && f < 14) spark(9, 6, f < 8, "Y");
    if (f >= 38) spark(14, 10, f < 43, "Y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return chinsuko_8bit;
},
function(){
const karinto_8bit = (() => {
  // かりんとう　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", B: "#633420", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 黒糖の節くれた棒菓子の山
    const hot = Math.floor(f / 8) % 6;
    const down = ["bb.....", "tbB....", ".BbB...", "..bbbB.", "...tbB.", "....BbB", ".....BB"];
    const up = [".....bb", "....btB", "...bbB.", ".bbbB..", ".tbB...", "bbB....", "BB....."];
    const sticks = [[6, 4, down], [10, 4, up], [3, 7, up], [12, 7, down], [7, 6, up], [6, 8, down]];
    sticks.forEach((s, i) => {
      art(s[0], s[1], s[2], true);
      if (i === hot) for (let j = 1; j < 6; j += 2) {
        const k = s[2][j].search(/[bt]/);
        put(s[0] + k, s[1] + j, "m");
      }
    });
    // 木の器
    art(2, 13, [
      "mmmmmmmmmmmmmm",
      "bttttttttttttb",
      "tbbbbbbbbbbbbt",
      ".tmmttttttttt.",
      ".bttttttttttb.",
      "..bbbbbbbbbb..",
      "....BBBBBB...."
    ], true);
    // 転がる一本
    const q = (1 - Math.cos(p)) / 2;
    const roll = [["..bB", ".tB.", "bB..", "B..."], [".bB", ".tB", ".bB", ".bB"], ["bB..", ".tB.", "..bB", "...B"]][Math.min(2, Math.floor(q * 3))];
    art(16 - Math.round(q), 15, roll, true);
    const gl = [[7, 5], [15, 5], [15, 9], [5, 9]][Math.floor(f / 12)];
    if (f % 12 < 8) spark(gl[0], gl[1], f % 12 < 4, "m");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return karinto_8bit;
},
function(){
const sweet_chestnut_kinton_8bit = (() => {
  // 栗きんとん　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", B: "#633420", y: "#ffd24a", Y: "#fff29c", S: "#6a6c84", k: "#42384e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 黒漆の皿
    art(2, 15, [
      "...kkkkkkkkkkkk...",
      "kkkSSSSSSSSSSSSkkk",
      "kkkkkkkkkkkkkkkkkk",
      "..tttttttttttttt.."
    ]);
    function kinton(x, y, ph) {
      const t = (f + 48 - ph) % 48;
      const h = t < 10 ? Math.round(Math.sin(t / 10 * Math.PI) * 2) : 0;
      art(x, y - h, [
        "...Y...",
        "..YYy..",
        ".YtYty.",
        "YYtYytt",
        "YYytyyt",
        ".ytttt."
      ], true);
    }
    kinton(7, 5, 0);
    kinton(2, 11, 16);
    kinton(9, 11, 32);
    // 生栗
    art(15, 11, [
      "..m..",
      ".bbB.",
      "btbbB",
      "bbbbB",
      "mmmmt"
    ], true);
    // 金粉
    [[4, 6], [17, 5], [14, 9], [4, 10], [18, 8], [6, 3]].forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) spark(s[0], s[1], t > 2 && t < 6, "y");
      else if (t < 14) dot(s[0], s[1] + Math.floor((t - 8) / 3), "y");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return sweet_chestnut_kinton_8bit;
},
function(){
const jalebi_sweet_8bit = (() => {
  // ジャレビ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", B: "#633420", o: "#f7901e", O: "#c25a12", y: "#ffd24a", Y: "#fff29c", s: "#a6acbe", h: "#d4d9e4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 皿と蜜だまり
    art(2, 14, [
      "..hhhhhhhhhhhhhh..",
      "hhWOOOOOOOOOOOOWhh",
      "WWWWOOOOOOOOOOWWWW",
      "hWWWWWWWWWWWWWWWWh",
      ".sshhhhhhhhhhhhss.",
      "....ssssssssss...."
    ]);
    // 渦巻きの揚げ菓子
    const coil = [
      ".ooooo.",
      "oBBBBBo",
      "oBoooBo",
      "oBoBoBo",
      "oBoBBBo",
      "oBooooo",
      ".oBBBo."
    ];
    const ring = [[1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [5, 6], [4, 5], [3, 5], [2, 5], [2, 4], [2, 3], [2, 2], [3, 2], [4, 2], [4, 3]];
    [[3, 4, 0], [12, 4, 8], [7, 9, 16]].forEach(([x, y, ph]) => {
      art(x, y, coil, true);
      // 渦を巡る艶
      const h = Math.floor(((f + ph) % 24) / 24 * ring.length);
      for (let k = 0; k < 4; k++) {
        const q = ring[(h + k) % ring.length];
        put(x + q[0], y + q[1], k === 1 || k === 2 ? "Y" : "y");
      }
    });
    // 蜜の滴
    for (const [x, y, off] of [[4, 11, 0], [17, 11, 12]]) {
      const t = (f + off) % 24;
      put(x, y, "o");
      if (t >= 6 && t < 14) put(x, y + 1, "o");
      if (t >= 14 && t < 20) dot(x, y + 1 + Math.floor((t - 14) / 2), "y");
    }
    if (f % 16 < 8) {
      const s = [[3, 3], [19, 4], [15, 11]][Math.floor(f / 16)];
      spark(s[0], s[1], f % 16 < 4, "y");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jalebi_sweet_8bit;
},
function(){
const tres_tamales_8bit = (() => {
  // タマル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", m: "#e6c690", b: "#9a5e2c", r: "#d92a35", p: "#ff7a68", P: "#ffb4bc", y: "#ffd24a", Y: "#fff29c", g: "#6cc444", G: "#2c7a34", l: "#b4e668", s: "#a6acbe" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function steam(x, y, f, off) {
    const a = (f + off) % 24;
    if (a >= 20) return;
    const by = y - Math.floor(a / 7), s = Math.floor(a / 4) % 2;
    dot(x + s, by, "s"); dot(x + 1 - s, by - 1, "s");
    if (a > 3 && a < 16) dot(x + s, by - 2, "s");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 敷いた皮
    art(2, 14, [
      "....ggggg.........",
      "..gggllggggggg....",
      "gGGGGGGGGGGGGGGggg",
      "..gggggggggggggg..",
      "......GGGGGGG....."
    ]);
    // 紐で結んだ一個
    art(2, 7, [
      "mm..........mm",
      "mwmwwbwwbwwmwm",
      ".mwwwbwwbwwwm.",
      ".mmmmbmmbmmmm.",
      "mwwwwbwwbwwwwm",
      "mm..........mm"
    ]);
    // 開いた一個
    art(5, 11, [
      ".....mmmmmm...",
      "...mmyyyyyymm.",
      "..myyyrrrryyym",
      ".wyyrrrprrgyym",
      "wwwyyyrrryyym.",
      ".wwwmyyyymmm..",
      "...mmmmmmm...."
    ], true);
    put(9, 14, "Y"); put(10, 13, "Y");
    steam(7, 5, f, 0);
    steam(11, 5, f, 8);
    steam(17, 9, f, 16);
    if (f % 24 < 8) spark(13, 14, f % 24 < 4, "P");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tres_tamales_8bit;
},
function(){
const khachapuri_boat_8bit = (() => {
  // ハチャプリ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", o: "#f7901e", O: "#c25a12", y: "#ffd24a", Y: "#fff29c", s: "#a6acbe" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function steam(x, y, f, off) {
    const a = (f + off) % 24;
    if (a >= 20) return;
    const by = y - Math.floor(a / 7), s = Math.floor(a / 4) % 2;
    dot(x + s, by, "s"); dot(x + 1 - s, by - 1, "s");
    if (a > 3 && a < 16) dot(x + s, by - 2, "s");
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 舟形のパンと溶けたチーズ
    art(2, 7, [
      "......tttttt......",
      "....ttmmmmmmtt....",
      "..ttmmwwwwwwmmtt..",
      "ttmmwwwwwwwwwwmmtt",
      "tmmwwwwwwwwwwwwmmt",
      "btmwwwwwwwwwwwwmtb",
      "bbtmmwwwwwwwwmmtbb",
      "..bttmmwwwwmmttb..",
      "...bbtttmmtttbb...",
      ".....bbttttbb.....",
      ".......bbbb......."
    ]);
    // チーズの泡
    for (const [x, y, off] of [[5, 11, 0], [16, 11, 9], [7, 13, 17], [14, 9, 5], [13, 14, 13]]) {
      const t = (f + off) % 24;
      if (t < 8) put(x, y, "Y");
      else if (t < 16) { put(x, y, "W"); put(x + 1, y, "Y"); put(x, y + 1, "y"); }
    }
    // ぷるんと揺れる卵黄
    const jig = Math.sin(p * 4) > 0.5 ? 1 : 0;
    art(8, 9 + jig, jig ? [
      ".oooo.",
      "oWyyyo",
      "oyyyyo",
      "OooooO"
    ] : [
      "..oo..",
      ".oWyo.",
      "oyyyyo",
      "oyyyyo",
      ".OooO."
    ], true);
    // バター
    art(13, 11 + Math.round(Math.sin(p * 2) * 0.6), ["YYY", "YYy", "yyt"]);
    steam(5, 6, f, 0);
    steam(10, 5, f, 9);
    steam(16, 6, f, 17);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return khachapuri_boat_8bit;
},
function(){
const semla_bun_8bit = (() => {
  // セムラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", y: "#ffd24a", s: "#a6acbe", S: "#6a6c84", h: "#d4d9e4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const lift = Math.round(Math.sin(p));
    const wob = Math.round(Math.sin(p * 2 + 1) * 0.7);
    // 下のパンと木の実餡
    art(3, 13, [
      "mbmmbmmbmmbmmbmm",
      "tmmmmmmmmmmmmmmt",
      "tttttttttttttttt",
      "yttttttttttttttt",
      ".tyytttttttttbt.",
      "..bbbbbbbbbbbb.."
    ]);
    // 白いクリーム
    art(3, 10, [
      "...WWW.WW.WWW...",
      ".WWWWhWWWhWWWW..",
      "WWWhWWWWWWWhWWWW",
      "hhWWWhhWWhhWWWhh"
    ], true);
    art(7 + wob, 9, [".WWWWWW.", "WWWWWWhW"]);
    // 浮いた蓋と粉糖
    art(4, 3 + lift, [
      "....tttttt....",
      "..ttWhWWhWtt..",
      ".tyWtWhWtWttt.",
      "tyttttttttttbt",
      ".bbbbbbbbbbbb."
    ], true);
    for (let k = 0; k < 6; k++) {
      const t = ((f + k * 8) % 24) / 24;
      const x = [2, 18, 3, 19, 2, 18][k];
      dot(x, 5 + lift + t * 8, k % 2 ? "s" : "S");
    }
    if (f % 24 < 8) spark(f < 24 ? 3 : 18, 9, f % 24 < 4, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return semla_bun_8bit;
},
function(){
const halo_halo_8bit = (() => {
  // ハロハロ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", r: "#d92a35", o: "#f7901e", y: "#ffd24a", Y: "#fff29c", g: "#6cc444", l: "#b4e668", c: "#62bdea", a: "#c8ecff", v: "#8e44a8", V: "#c884d8", s: "#a6acbe", h: "#d4d9e4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 文字の並びをそのままドットにする（edge=true は重なり部分に輪郭線を入れる）
  function art(x, y, rows, edge) {
    const cells = [];
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") cells.push([Math.round(x) + i, Math.round(y) + j, row[i]]);
    });
    if (edge) {
      const own = new Set(cells.map(q => q[1] * S + q[0]));
      for (const [cx, cy] of cells) {
        for (const i of [cy * S + cx - 1, cy * S + cx + 1, (cy - 1) * S + cx, (cy + 1) * S + cx]) if (!own.has(i) && g[i]) g[i] = "K";
      }
    }
    for (const [cx, cy, c] of cells) put(cx, cy, c);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, big, c = "y") {
    dot(x, y, "W");
    if (big) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 匙
    art(13, 3, [
      "...hhh",
      "...hWs",
      "...hhs",
      "..ss..",
      ".ss...",
      "ss....",
      "s....."
    ]);
    // 紫の芋アイス
    art(6, 3, [
      "...VVVV...",
      ".VVWVVVVv.",
      ".VWVVVVvv.",
      "VVVVVVVvvv",
      "vVvvVvvVvv"
    ], true);
    art(12, 6, ["Yy", "yy"]);
    // 砕氷と層
    art(5, 8, [
      "haWhWaWhaWhh",
      "WWhWWWhWWhWW",
      "hrryyggrryyh",
      ".VvVVvVVvVV.",
      ".oogglloorr.",
      "..wwvwwvww..",
      "..vvvvvvvv.."
    ], true);
    rect(6, 10, 1, 4, "W");
    // 脚付きの器
    art(7, 15, [
      "cccccccc",
      "...ac...",
      "...ac...",
      ".aaaccc."
    ]);
    // とろける滴
    const d = f < 36 ? Math.floor(f / 12) : 3;
    rect(8, 7, 1, 1 + d, "v");
    rect(14, 7, 1, 1 + Math.floor(d / 2), "v");
    if (f >= 36) dot(8, 11 + Math.floor((f - 36) / 2), "v");
    if (f % 24 < 8) spark(f < 24 ? 4 : 18, f < 24 ? 5 : 13, f % 24 < 4, "c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return halo_halo_8bit;
}
]);
