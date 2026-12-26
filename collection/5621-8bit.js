window.pixelBatch("5621-8bit",[
function(){
const morris_board_8bit = (() => {
  // 三つ並べのモリス盤　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", K: "#251728", o: "#f5bc32", p: "#ffe57a", s: "#b9a794", t: "#ddccb8", v: "#fffaf2", M: "#8a90a6", k: "#ffc870", x: "#15101c", y: "#2e2838", z: "#4a4256" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, t) {
    // 木の盤と三重の四角
    R(2, 2, 17, 16, "k");
    R(2, 2, 17, 1, "p"); R(18, 2, 1, 16, "5");
    R(2, 18, 17, 1, "3"); R(2, 19, 17, 1, "2");
    for (const a of [4, 6, 8]) {
      const b = 20 - a;
      L(a, a, b, a, "4"); L(a, b, b, b, "4"); L(a, a, a, b, "4"); L(b, a, b, b, "4");
    }
    L(10, 4, 10, 8, "4"); L(10, 12, 10, 16, "4"); L(4, 10, 8, 10, "4"); L(12, 10, 16, 10, "4");
    const mill = f >= 14 && f < 34;
    const glow = mill && Math.floor(f / 3) % 2 === 0;
    const stone = (x, y, white, lit) => {
      A(white ? (lit ? ["ppp", "pvp", "ppo"] : ["vvv", "vvt", "tts"]) : ["zMz", "yzy", "xyx"], Math.round(x) - 1, Math.round(y) - 1);
      for (const [dx, dy] of [[-2, 0], [2, 0], [0, 2], [0, -2]]) P(x + dx, y + dy, "K");
    };
    // 白が上辺の一列を完成させる
    const slide = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : 1;
    const back = f >= 42 ? (f - 42) / 6 : 0;
    stone(14, 16, false);
    stone(6, 10, false);
    stone(16, 10, true);
    stone(6, 16, true);
    stone(10, 14, false);
    stone(4, 4, true, glow);
    stone(16, 4, true, glow);
    stone(10, 7 - 3 * (slide - back), true, glow);
    // 取られる黒石
    if (f < 24) stone(12, 10, false);
    else if (f < 32) {
      const k = (f - 24) / 8;
      stone(12 + k * 5, 10 - Math.sin(k * Math.PI) * 4, false);
    } else if (f >= 42) {
      stone(12, 8 + (f - 42) / 3, false);
    }
    if (mill) {
      P(7, 4, "p"); P(13, 4, "p");
      const r = Math.floor(f / 2) % 2;
      G(2 + r, 2, "v"); G(18 - r, 2, "v"); G(10, 1 + r, "v");
    }
    if (f >= 24 && f < 30) { G(12, 10, "p"); G(11, 9, "o"); G(13, 9, "o"); G(11, 11, "o"); G(13, 11, "o"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return morris_board_8bit;
},
function(){
const director_chair_8bit = (() => {
  // 監督の折りたたみ椅子　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", K: "#251728", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", x: "#15101c", y: "#2e2838", z: "#4a4256" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, t) {
    const sway = Math.round(Math.sin(t));
    // 背の支柱と黒い帆布
    R(3, 3, 2, 10, "4"); R(14, 3, 2, 10, "3");
    A(["55"], 3, 2); A(["55"], 14, 2);
    R(5, 3, 9, 1, "z");
    R(5, 4, 9, 2, "y");
    R(5 + Math.max(0, sway), 6, 9 - Math.abs(sway), 1, "y");
    R(6, 4, 7, 1, "L");
    // 肘掛けと座面
    R(2, 10, 5, 1, "5"); R(12, 10, 6, 1, "5");
    R(3, 11, 2, 2, "3"); R(14, 11, 2, 2, "3");
    R(3, 12, 13, 1, "L"); R(3, 13, 13, 1, "y");
    // 交差した木脚
    L(4, 14, 12, 19, "3"); L(3, 14, 11, 19, "4");
    L(12, 14, 4, 19, "4"); L(13, 14, 5, 19, "5");
    P(8, 17, "o");
    // 拍子板
    R(11, 15, 9, 5, "y");
    for (let x = 11; x <= 19; x++) P(x, 15, (x + 1) % 4 < 2 ? "v" : "x");
    R(12, 17, 7, 1, "N"); R(15, 18, 1, 2, "N");
    const open = f >= 14 && f < 20 ? 3 : (f >= 12 && f < 14) || (f >= 36 && f < 40) ? 1 : 0;
    for (let x = 11; x <= 19; x++) {
      const d = Math.round(open * (x - 11) / 8);
      P(x, 14 - d, (x + 3) % 4 < 2 ? "v" : "x");
    }
    P(11, 14, "M");
    if (f >= 20 && f < 28) {
      G(19, 12, "p"); G(18, 11, "o"); G(20, 11, "o");
      if (f < 24) { G(15, 12, "o"); G(15, 11, "o"); G(19, 9, "p"); G(18, 13, "o"); }
    }
    // 風
    for (let i = 0; i < 2; i++) {
      const x = 16 + Math.floor(((f + i * 24) % 48) / 16);
      for (let j = 0; j < 3; j++) G(x + j, 4 + i * 4 - (j === 2 ? 1 : 0), "N");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return director_chair_8bit;
},
function(){
const sikhye_8bit = (() => {
  // 米粒浮かぶシッケ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", K: "#251728", o: "#f5bc32", p: "#ffe57a", s: "#b9a794", t: "#ddccb8", u: "#f6ead8", v: "#fffaf2", B: "#2c55a8", D: "#6fbdf0", E: "#bfe8ff", G: "#23807e", H: "#43b3a2" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, t) {
    // 敷物
    R(3, 18, 16, 1, "H"); R(4, 19, 14, 1, "G");
    // 白磁の椀
    A([
      "...tvvvvvvvvvvt...",
      ".tvvppppppppppvvt.",
      "vvppppppppppppppvv",
      "uvvoppppppppppovvu",
      "uvvvvvoooooovvvvvu",
      ".uvBvvvBvvBvvvBvu.",
      "..uvvvvvvvvvvvvu..",
      "...uuvvvvvvvvuu...",
      ".....ssssssss....."
    ], 2, 9);
    // 漂う米粒と松の実
    for (let i = 0; i < 5; i++) {
      const a = t + i * Math.PI * 2 / 5;
      P(10.5 + Math.cos(a) * 5.5, 11 + Math.sin(a) * 1.2, "v");
    }
    for (let i = 0; i < 2; i++) {
      const a = -t + i * Math.PI + 0.5;
      P(10.5 + Math.cos(a) * 3.5, 11 + Math.sin(a), "3");
    }
    // 氷
    const bob = Math.round(Math.sin(t * 2));
    A(["vvE", "EED"], 13, 9 + Math.min(0, bob));
    if (bob > 0) P(12, 10, "E");
    // 匙から注ぐ
    A([
      "33....",
      ".44...",
      "..4555",
      "..5oo4",
      "...443"
    ], 2, 2);
    for (let y = 6; y <= 11; y++) {
      P(7, y, (y - Math.floor(f / 2)) % 3 === 0 ? "v" : "o");
    }
    G(5, 10 - (f % 4 < 2 ? 0 : 1), "p"); G(9, 10 - (f % 4 < 2 ? 1 : 0), "p");
    // 香り立つ光
    const r = f % 24 < 12;
    G(17, 4, "p"); G(16, 4, "o"); G(18, 4, "o"); G(17, 3, "o"); G(17, 5, "o");
    if (r) { G(13, 3, "o"); G(19, 6, "p"); } else { G(13, 6, "p"); G(12, 6, "o"); G(14, 6, "o"); G(13, 5, "o"); G(13, 7, "o"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sikhye_8bit;
},
function(){
const chattering_teeth_8bit = (() => {
  // かたかた歯の玩具　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", d: "#f2524a", e: "#ff8a74", m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", s: "#b9a794", v: "#fffaf2", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", M: "#8a90a6", N: "#b6bdd0" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, t) {
    const k = f % 8;
    const open = [0, 1, 2, 3, 3, 2, 1, 0][k];
    const hop = k >= 1 && k <= 5 ? -1 : 0;
    const x = Math.round(Math.sin(t));
    const step = Math.floor(f / 4) % 2;
    // ねじ
    const turn = Math.floor(f / 3) % 2;
    A(turn ? ["oo", "pn", "..", "pn", "oo"] : ["..", "pn", "on", "pn", ".."], 3 + x, 11 + hop);
    R(5 + x, 13 + hop, 2, 1, "n");
    // 足
    [[7, step], [13, 1 - step]].forEach(([fx, up]) => {
      R(fx + x + 1, 16 + hop, 2, 2 - up - hop, "o");
      A([".DCC.", "CCCCB"], fx + x, 18 - up);
    });
    // 口の奥
    if (open) {
      R(7 + x, 12 + hop - open, 11, open, "a");
      if (open > 1) R(10 + x, 11 + hop, 5, 1, "d");
    }
    // 下あご
    A([
      "vvsvvsvvsvvs",
      "cccccccccccc",
      "bbbbbbbbbbbb",
      ".abbbbbbbba."
    ], 6 + x, 12 + hop);
    // 上あご
    A([
      "..eeddddcc..",
      ".eddccccccc.",
      "dccccccccccb",
      "bbbbbbbbbbbb",
      "vvsvvsvvsvvs",
      "vvsvvsvvsvvs"
    ], 6 + x, 6 + hop - open);
    A(["op", "nm"], 6 + x, 11 + hop - Math.floor(open / 2));
    // かちかちの音
    if (k === 7 || k === 0) {
      G(19 + x, 8, "o"); G(20, 7, "o"); G(19 + x, 11, "o"); G(20, 11, "o"); G(19 + x, 14, "o"); G(20, 15, "o");
    }
    if (x < 1) { G(2, 18, "M"); G(3, 18, "M"); if (k < 4) G(2, 16, "N"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return chattering_teeth_8bit;
},
function(){
const bmx_jump_8bit = (() => {
  // BMXの宙返り技　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", K: "#251728", b: "#b01228", c: "#d92a35", d: "#f2524a", n: "#c8861c", o: "#f5bc32", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", L: "#5d6278", M: "#8a90a6", O: "#dde2ee", V: "#f2b58c", x: "#15101c", y: "#2e2838" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や粒
  function G(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, t) {
    const air = Math.sin(t / 2);
    const yo = Math.round(2 - air * 2);
    // 土の坂（自転車の後ろに描く）
    A(["44..", "3344", "2233"], 2, 17);
    R(6, 19, 9, 1, "2");
    A(["..555", "44433"], 15, 18);
    const twist = Math.sin(t) * air;
    const sq = 1 - Math.abs(twist) * 0.22;
    const ang = -0.12 - 0.22 * Math.sin(t);
    // 傾きと横ひねりを掛けて車体と選手を置く
    const X = x => 10 + (x - 10) * sq;
    const Y = (x, y) => y + yo + Math.round((x - 10) * ang * 0.5);
    const dot = (x, y, c) => P(X(x), Y(x, y), c);
    const line = (x0, y0, x1, y1, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) dot(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), c);
    };
    const art = (rows, x, y) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
    // 赤い車体
    line(5, 14, 9, 14, "c"); line(8, 11, 9, 14, "d"); line(6, 12, 8, 11, "c");
    line(8, 11, 13, 11, "d"); line(9, 14, 13, 11, "c"); line(13, 11, 15, 14, "b");
    // 回る車輪
    for (const wx of [3, 13]) {
      art([".LLL.", "LOOOL", "LOyOL", "LOOOL", ".LLL."], wx, 12);
      const k = Math.floor(f / 2) % 4;
      const [dx, dy] = [[1, 0], [1, 1], [0, 1], [-1, 1]][k];
      dot(wx + 2 + dx, 14 + dy, "M"); dot(wx + 2 - dx, 14 - dy, "M");
    }
    line(13, 10, 13, 9, "M"); dot(14, 9, "y"); dot(7, 10, "y"); dot(8, 10, "y");
    line(8, 14, 11, 13, "c"); dot(9, 14, "o");
    // 選手
    line(8, 9, 11, 11, "B"); line(9, 9, 11, 10, "C"); line(11, 11, 10, 13, "A"); dot(11, 13, "v");
    art(["..ooo", ".oooo", "oooo.", "ooo.."], 7, 6);
    line(11, 8, 13, 9, "n"); dot(13, 9, "V");
    art([".dcc.", "dcccc", "ccVxD", ".cVV."], 10, 3);
    // 散る土
    for (let i = 0; i < 6; i++) {
      const age = (f + i * 4) % 12;
      G(6 - age * (0.3 + (i % 3) * 0.1), 17 - age * 0.6 + age * age * 0.04 - (i % 2), i % 2 ? "4" : "3");
    }
    if (air > 0.5) for (let i = 0; i < 2; i++) { G(2 + (f + i) % 2, 7 + i * 3 + yo, "D"); G(3 + (f + i) % 2, 7 + i * 3 + yo, "D"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return bmx_jump_8bit;
},
function(){
const door_stopper_8bit = (() => {
  // 三角のドアストッパー　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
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
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 扉の下へ黄色い楔がすべり込み、受け止めてぷるんと震える
    const slide = t < 12 ? Math.round(2 * Math.pow(1 - t / 12, 2)) : t > 38 ? Math.round(2 * Math.pow((t - 38) / 10, 2)) : 0;
    const push = t < 13 ? 0 : t < 20 ? Math.round((t - 13) * 2 / 6) : t < 36 ? 2 : t < 44 ? Math.round((44 - t) / 4) : 0;
    const hit = t >= 20 && t < 34;
    const wob = hit ? Math.round(1.2 * Math.sin((t - 20) * 1.9) * (1 - (t - 20) / 14)) : 0;
    rect(3, 20, 18, 1, "#d8bca0");
    rect(3, 21, 18, 1, "#8a6a62");
    // 扉
    const x = 3 + push;
    rect(x, 3, 9, 15, "#8c4a2a");
    rect(x, 3, 1, 15, "#b36a3a");
    for (const y of [5, 11]) {
      rect(x + 2, y, 5, 4, "#6b3420");
      rect(x + 3, y + 1, 3, 2, "#a35a30");
    }
    rect(x + 7, 10, 2, 2, "#ffcb3d");
    put(x + 7, 10, "#fff09a");
    // 楔
    const tip = 8 + slide;
    for (let i = 0; i <= 10; i++) {
      let top = 19 - Math.floor(i / 2);
      if (i > 5) top -= wob;
      line(tip + i, top, tip + i, 19, "#ffc62c");
      put(tip + i, top, "#ffe877");
      put(tip + i, 19, "#e59a18");
    }
    put(tip + 7, 18, "#b06a10");
    put(tip + 9, 17, "#b06a10");
    if (hit && t < 30) {
      fx(17 + push, 11, "#ff8a3a"); fx(18 + push, 10, "#ff8a3a");
      fx(19, 13, "#ff8a3a"); fx(20, 13, "#ff8a3a");
      fx(15 + push, 11, "#ff8a3a"); fx(15 + push, 10, "#ff8a3a");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return door_stopper_8bit;
},
function(){
const giant_wave_8bit = (() => {
  // 巨大化の膨張波　12fps・48コマ
  const S = 23;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 橙の輪が外へ何重も広がり、矢じりが伸びて中心の光がふくらむ
    const c = 11;
    const step = Math.floor(t / 4);
    const s = (t % 24) / 24;
    const core = 1.6 + 2.6 * (s < 0.75 ? Math.pow(s / 0.75, 2) : 1 - (s - 0.75) / 0.25);
    const push = Math.round(0.5 - 0.5 * Math.cos(s * Math.PI * 2));
    for (let y = 0; y < 23; y++) {
      for (let x = 0; x < 23; x++) {
        const d = Math.hypot(x - c, y - c);
        if (d > 5.8) continue;
        const k = (((Math.round(d) - step) % 3) + 3) % 3;
        put(x, y, ["#ffc23c", "#ff8a1e", "#a83808"][k]);
        if (d <= core) put(x, y, d < core * 0.45 ? "#ffffff" : d < core * 0.75 ? "#fff29a" : "#ffd23c");
      }
    }
    for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const tip = 7 + push;
      for (let w = 0; w <= 2; w++) {
        const r = tip - w;
        for (let v = -w; v <= w; v++) put(c + ux * r - uy * v, c + uy * r + ux * v, v === 0 ? "#fff2a8" : "#ffb020");
      }
    }
    for (const [ux, uy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const r = 5 + push;
      put(c + ux * r, c + uy * r, "#fff2a8");
      put(c + ux * (r - 1), c + uy * r, "#ffb020");
      put(c + ux * r, c + uy * (r - 1), "#ffb020");
    }
    if (s > 0.55 && s < 0.85) {
      const r = Math.round(core + 1);
      for (const [ux, uy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) fx(c + ux * r, c + uy * r, "#ffffff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return giant_wave_8bit;
},
function(){
const indian_pipe_8bit = (() => {
  // 透き通るギンリョウソウ　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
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
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // うつむく白い花の茎が落ち葉から立ち、淡い光が脈打つ
    const sway = Math.round(Math.sin(t / 48 * Math.PI * 2) * 0.8);
    const lit = Math.sin(t / 24 * Math.PI * 2) > 0;
    const bell = [".www.", "wwwws", "wwwws", "s.s.s"];
    const pal = { w: "#ffffff", s: "#a8c0dc" };
    function stem(x, top, dir, sw) {
      line(x, 18, x, top + 4, "#a4c0dc");
      line(x + 1, 18, x + 1, top + 5, "#647ca4");
      line(x, top + 4, x + sw, top + 1, "#d4e8f0");
      const hx = x + sw + (dir > 0 ? 1 : -4);
      line(x + sw, top + 1, hx + (dir > 0 ? 1 : 3), top, "#e4f2f6");
      art(bell, hx, top + 1, pal);
      put(hx + 2, top + 4, lit ? "#fff0a8" : "#e8b850");
      put(x - dir, 14, "#e4f2f6");
      put(x - dir * 2, 13, "#e4f2f6");
    }
    stem(8, 9, -1, sway);
    stem(15, 10, 1, -sway);
    stem(11, 3, 1, sway);
    rect(4, 19, 16, 2, "#80442a");
    for (const [x, y, c] of [[3, 19, "#948634"], [7, 18, "#d8802c"], [11, 20, "#bcae4c"], [14, 18, "#a3603a"], [18, 19, "#b85a1c"], [5, 20, "#a3603a"], [16, 20, "#d8802c"]]) {
      rect(x, y, 3, 1, c);
    }
    [[3, 6], [20, 5], [4, 15], [20, 17], [7, 3]].forEach(([x, y], i) => {
      const v = Math.sin(t / 24 * Math.PI * 2 + i * 1.7);
      if (v > 0.6) spark(x, y, 1, "#9fe8e0", "#ffffff");
      else if (v > -0.3) fx(x, y, "#7cc8d8");
    });
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return indian_pipe_8bit;
},
function(){
const pozole_8bit = (() => {
  // 大粒コーンの煮込みポソレ　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 赤い汁に白い大粒コーンと肉、赤かぶ・葉・ライム。湯気がゆれる
    const bob = (i) => Math.round(Math.sin(t / 24 * Math.PI * 2 + i * 2.1) * 0.45);
    // 器
    poly([[3, 12], [20, 12], [19, 16], [15, 20], [8, 20], [4, 16]], "#cc622a");
    rect(5, 17, 14, 1, "#f8d8a0");
    for (let x = 7; x < 18; x += 3) put(x, 18, "#2e8a8a");
    rect(8, 21, 8, 1, "#8a4424");
    ell(11.5, 11.5, 9, 4.2, "#ee8a42");
    ell(11.5, 11.5, 8, 3.2, "#c02818");
    const corn = [[5, 10], [9, 8], [7, 12], [13, 13], [16, 10], [13, 8]];
    corn.forEach(([x, y], i) => {
      const yy = y + bob(i);
      rect(x, yy, 3, 2, "#ffffff");
      put(x + 1, yy + 1, "#ffe890");
      put(x + 2, yy + 1, "#f0c060");
    });
    rect(12, 9 + bob(1), 2, 2, "#8a4422");
    put(12, 9 + bob(1), "#d89460");
    rect(6, 13 + bob(5), 2, 1, "#b06838");
    for (const [x, y, i] of [[10, 10, 2], [11, 13, 4]]) {
      rect(x, y + bob(i), 3, 1, "#ff8ca8");
      put(x + 1, y + bob(i), "#fff4f4");
      put(x + 1, y - 1 + bob(i), "#d8285a");
    }
    put(7, 9, "#48b040"); put(8, 10, "#8ce060");
    put(15, 11, "#48b040"); put(14, 11, "#8ce060");
    // ライム
    poly([[16, 7], [20, 9], [19, 11], [17, 10]], "#72c434");
    put(17, 8, "#e4f8a0"); put(18, 9, "#e4f8a0"); put(19, 9, "#e4f8a0");
    for (let k = 0; k < 3; k++) {
      for (let j = 0; j < 5; j++) {
        const rise = (j + Math.floor(t / 4) + k * 2) % 6;
        if (rise > 3) continue;
        const x = 7 + k * 4 + Math.round(Math.sin(j * 1.4 - t / 48 * Math.PI * 4 + k * 2) * 0.8);
        fx(x, 6 - j, j < 3 ? "#eef4ff" : "#c4d0e8");
      }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return pozole_8bit;
},
function(){
const bowerbird_8bit = (() => {
  // 青を集めるニワシドリ　12fps・48コマ
  const S = 24;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      line(a[0], a[1], b[0], b[1], c);
    }
  }
  // 輪郭を付けない光や粒
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    if (r) { fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // あずまやの前で青い小物をくわえて首を振るニワシドリ
    const nod = Math.round(Math.sin(t / 24 * Math.PI * 2));
    const turn = t >= 24 ? Math.round(Math.sin(t / 12 * Math.PI * 2)) : 0;
    line(3, 19, 3, 9, "#9a6030"); line(3, 9, 5, 5, "#9a6030");
    line(5, 19, 5, 11, "#c48a4a"); line(5, 11, 8, 4, "#c48a4a");
      line(20, 19, 20, 8, "#c48a4a"); line(20, 8, 18, 4, "#c48a4a");
    line(18, 19, 18, 13, "#9a6030");
    rect(3, 20, 18, 2, "#8a6030");
    rect(3, 20, 18, 1, "#d8b060");
    // 尾と胴
    poly([[4, 17], [9, 13], [11, 16]], "#22307c");
    line(4, 17, 9, 14, "#4860b8");
    line(10, 18, 10, 19, "#c89048"); line(13, 18, 13, 19, "#c89048");
    ell(11, 14.5, 4.4, 3.2, "#2c48a8");
    put(9, 12, "#7ca4f0"); put(10, 12, "#7ca4f0"); put(11, 12, "#5878d0");
    line(8, 14, 11, 15, "#5878d0");
    line(9, 16, 12, 17, "#161e5c");
    // 頭
    const hx = 13 + turn, hy = 8 + nod;
    line(13, 13, hx, hy + 2, "#3854b4");
    line(12, 13, hx - 1, hy + 2, "#2c48a8");
    ell(hx, hy, 3, 2.8, "#3854b4");
    put(hx - 1, hy - 2, "#a0c4ff"); put(hx - 2, hy - 1, "#7ca4f0");
    put(hx + 1, hy - 1, "#e090ff"); put(hx + 1, hy, "#180c30");
    rect(hx + 3, hy, 2, 1, "#ffffff");
    put(hx + 3, hy + 1, "#b8bcd0");
    // くわえた青いふた
    rect(hx + 3, hy + 2, 3, 2, "#30b4f8");
    put(hx + 4, hy + 2, "#0c5a9c");
    // 地面の青い小物
    rect(3, 19, 2, 2, "#1888d8"); put(3, 19, "#b0f0ff");
    line(6, 20, 8, 19, "#30b4f8");
    rect(11, 20, 2, 1, "#30b4f8"); put(11, 20, "#b0f0ff");
    rect(15, 19, 2, 2, "#30b4f8"); put(16, 20, "#0c5a9c");
    put(19, 20, "#1888d8");
    if (t % 24 < 8) spark(3, 18, 1, "#90e0ff", "#ffffff");
    if ((t + 12) % 24 < 8) spark(19, 19, 1, "#90e0ff", "#ffffff");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return bowerbird_8bit;
}
]);
