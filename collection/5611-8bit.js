window.pixelBatch("5611-8bit",[
function(){
const cirque_bowl_8bit = (() => {
  // 氷河が削ったすり鉢谷　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "8": "#4ea455", K: "#251728", v: "#fffaf2", F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8", J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", y: "#2e2838" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
    // 鋭い岩壁と残雪と碧い池
    A([
      "........vv........",
      "...v...vvOM...v...",
      "..vvO..vNLL..vvO..",
      "..vNM.MvMLLL.vNJ..",
      ".vNMLMMMLMLLLNMLJ.",
      "MMMLLMMLLMJLMLLJJJ",
      "MMLLLLMLLJLLLLJJJJ",
      "NMLLJJJJJJJJJJLJJJ",
      "NNLvvvJJJJJJvvLJJJ",
      "NNLvvJFGGGGFJvvLJJ",
      "NNLLJGHHIIHHGJLLJJ",
      "NNLLJGHHHHHHGJLLJJ",
      ".NLLJFGGHHGGFJLLJ.",
      "..NLLJJFFFFJJLLJ..",
      "..MNLLMNMMNMLLML..",
      "....LLLJLLJJLJ...."
    ], 2, 3);
    P(4, 16, "8"); P(17, 16, "8");
    // 波のきらめき
    const r = Math.floor(f / 6) % 4;
    P(8 + r, 13, "v"); P(13 - r, 14, "I");
    // 横切る雲の影
    const DARK = { v: "N", O: "N", N: "L", M: "L", L: "J", J: "y", I: "H", H: "G", G: "F" };
    const cx = -5 + f * 32 / 48;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const nx = (x - cx) / 4.5, ny = (y - 9) / 5;
        if (nx * nx + ny * ny < 1 && DARK[g[y][x]]) g[y][x] = DARK[g[y][x]];
      }
    }
    // 雲
    const wx = Math.round(cx) + 1;
    for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [3, 0], [1, -1], [2, -1]]) G(wx + dx, 3 + dy, dy ? "v" : "O");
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
return cirque_bowl_8bit;
},
function(){
const hamsa_charm_8bit = (() => {
  // 手のひら形の護符ハムサ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", o: "#f5bc32", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", x: "#15101c" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
    // 吊り輪と銀の手
    A([".NN.", "N..M"], 9, 2);
    A([
      ".......vO.......",
      "....vO.vO.vO....",
      "....vO.vO.vO....",
      "....vO.vO.vO....",
      ".vO.vO.vO.vO.vO.",
      ".vOOvOOOOOOOOON.",
      "..vOOOOOOOOOOM..",
      "..vOOOOOOOOOOM..",
      "...vOOOOOOOOM...",
      "....NNNNNNNM...."
    ], 3, 4);
    // 指先の青い象嵌
    P(7, 6, "C"); P(10, 5, "C"); P(11, 5, "B"); P(13, 6, "B");
    // 中央の目
    const blink = f >= 36 && f < 40;
    if (!blink) {
      A(["..BBBB..", ".BvCCvB.", "BvCxxCvB", ".BvCCvB.", "..BBBB.."], 7, 8);
    } else {
      A(["B......B", ".BBBBBB.", "..A..A.."], 7, 9);
    }
    // 小鈴の房
    [6, 10, 14].forEach((x, i) => {
      const s = Math.round(Math.sin(t * 2 + i * 1.1) * 0.9);
      P(x, 14, "D"); P(x + 1, 14, "B");
      P(x + (i === 1 ? 1 : 0), 15, "M");
      P(x + s, 16, "B");
      A(["ON", "NM"], x + s, 17);
      G(x + s, 19, "o");
    });
    // またたき
    const k = f % 24;
    if (k < 8) { G(12, 9, "v"); if (k >= 3 && k < 6) { G(13, 9, "E"); G(12, 8, "E"); } }
    if (k >= 12 && k < 20) { G(4, 4, "v"); G(3, 4, "D"); G(5, 4, "D"); G(4, 3, "D"); G(4, 5, "D"); }
    if (k >= 6 && k < 14) { G(17, 5, "v"); G(16, 5, "D"); G(18, 5, "D"); G(17, 4, "D"); G(17, 6, "D"); }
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
return hamsa_charm_8bit;
},
function(){
const khaen_pipes_8bit = (() => {
  // 竹を束ねた笙ケーン　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#3d2018", "2": "#65351f", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", "9": "#8fd06a", K: "#251728", m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", D: "#6fbdf0", R: "#f47ca4", j: "#ff9f3a", g: "#caa0e0" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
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
    const lit = Math.floor(f / 4) % 6;
    const tops = [8, 6, 4, 5, 7, 9];
    // 長さの違う二列の竹管
    tops.forEach((top, i) => {
      const x = 2 + i * 3;
      R(x, top, 1, 20 - top - (i % 2), "p");
      R(x + 1, top, 1, 20 - top - (i % 2), "n");
      R(x, top, 2, 1, "5");
      P(x, top + 3, "3"); P(x + 1, top + 3, "m");
    });
    // 中央の丸い木の吹き口
    R(3, 11, 15, 1, "3");
    R(2, 12, 17, 1, "2");
    R(3, 13, 15, 1, "1");
    P(19, 12, "4");
    P(4, 11, "4"); P(5, 11, "4");
    // 指穴の光
    for (let i = 0; i < 6; i++) {
      const x = 2 + i * 3;
      P(x, 15, i === lit ? "v" : "1");
      if (i === lit) { G(x + 1, 15, "D"); G(x, 16, "D"); }
    }
    // 音の粒
    for (let i = 0; i < 6; i++) {
      const age = (f - i * 4 + 24) % 24;
      if (age > 11) continue;
      const x = 2 + i * 3 + (age % 4 < 2 ? 0 : 1);
      const y = tops[i] - 2 - age / 3;
      const c = ["D", "R", "o", "9", "g", "j"][i];
      G(x, y, c); G(x + 1, y, c); G(x + 1, y - 1, c);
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
return khaen_pipes_8bit;
},
function(){
const radiation_apron_8bit = (() => {
  // 放射線防護エプロン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "4": "#b97a45", "5": "#dfa868", K: "#251728", v: "#fffaf2", F: "#14505a", G: "#23807e", H: "#43b3a2", I: "#93e0c8", J: "#3a3d50", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", w: "#dcf5e4" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
    const s = Math.sin(t);
    const d = s > 0.6 ? 1 : s < -0.6 ? -1 : 0;
    // フックと木のハンガー
    A(["NN.", "..N", ".NM", ".N."], 9, 2);
    A([
      "......5544......",
      "...555....444...",
      "555..........444"
    ], 3 , 5);
    // ずっしり揺れる青緑のエプロン
    const rows = [
      "..HIHHH..HHHGG..",
      "..HIHIIHHIIHGG..",
      "...HIHIIIIHGG...",
      "...HIHHIIHHGG...",
      "..FIHHHHHHHGGF..",
      "..FFFFFNOFFFFF..",
      "..HIHHHNJHHGGG..",
      "..HIHHHHHHHGGG..",
      "..HIFFFHHHHGGG..",
      "..HIHHHHHHHGGG..",
      "..HIHHHHHHGGGG..",
      "..GGGGGGGGGGFF.."
    ];
    rows.forEach((row, j) => A([row], 3 + (j > 5 ? d : 0), 8 + j));
    // 鈍く光る縫い目
    for (let y = 13; y <= 18; y += 2) {
      const lit = Math.floor(f / 6) % 6 === (y - 13);
      const glow = Math.abs((f % 24) / 2 - (y - 10)) < 2;
      P(15 + (y > 13 ? d : 0), y, glow || lit ? "v" : "I");
    }
    if (f % 24 < 8) { G(7, 9, "v"); G(7, 10, "w"); }
    if (Math.abs(s) > 0.8) {
      const x = s > 0 ? 20 : 2;
      G(x, 13, "M"); G(x, 14, "M"); G(x, 15, "N");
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
return radiation_apron_8bit;
},
function(){
const parchment_roll_8bit = (() => {
  // 生成りの羊皮紙の巻き　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", K: "#251728", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", k: "#ffc870" };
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
    let u = 0;
    if (f >= 8 && f < 20) u = (f - 8) / 12;
    else if (f >= 20 && f < 32) u = 1;
    else if (f >= 32 && f < 44) u = 1 - (f - 32) / 12;
    const h = Math.round(u * 6);
    // 広がる紙端
    if (h > 0) {
      for (let x = 4; x <= 13; x++) {
        const wave = h > 2 && Math.sin(x * 1.1 + t) > 0.3 ? 1 : 0;
        R(x, 12, 1, h - wave, x === 4 || x === 13 ? "5" : "p");
      }
      if (h > 3) { R(6, 14, 6, 1, "k"); }
      if (h > 5) { R(6, 16, 5, 1, "k"); }
      R(3, 12 + h, 12, 1, "k"); R(3, 13 + h, 12, 1, "4");
      P(3, 12 + h, "v");
    }
    // 巻きの本体
    A([
      "55555555555555",
      "vvvvvvvvvvvvvv",
      "pppppppppppppp",
      "kkkkkkkkkkkkkk",
      "kkkkkkkkkkkkkk",
      "55555555555555",
      "44444444444444"
    ], 2, 6);
    P(5, 9, "5"); P(14, 10, "4"); P(4, 11, "3");
    // 右端の渦
    A([
      ".kkk.",
      "k555k",
      "k522k",
      "55k25",
      "52225",
      "4555k",
      ".444."
    ], 15, 6);
    // 革紐
    if (u < 0.15) {
      R(9, 5, 2, 9, "3"); R(9, 5, 1, 9, "4");
      A(["2..2", ".33.", ".33.", "2..2"], 8, 8);
      A([".2..3.", ".2..3.", "2....3"], 7, 14);
    } else {
      L(9, 5, 5 - Math.round(u), 3, "3");
      L(5 - Math.round(u), 3, 2, 3 + Math.round(u * 1), "3");
      L(10, 5, 14 + Math.round(u), 3, "2");
      L(14 + Math.round(u), 3, 19, 2 + Math.round(u * 2), "2");
    }
    if (f < 8) { G(5, 7, "v"); if (f < 4) { G(5, 6, "v"); G(4, 7, "v"); G(6, 7, "v"); } }
    if (f >= 22 && f < 30) { G(17, 16, "v"); G(16, 16, "o"); G(18, 16, "o"); G(17, 15, "o"); G(17, 17, "o"); }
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
return parchment_roll_8bit;
},
function(){
const ice_resurfacer_8bit = (() => {
  // 氷を整える製氷車　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", b: "#b01228", c: "#d92a35", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff", J: "#3a3d50", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", V: "#f2b58c", x: "#15101c" };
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
    const x = Math.round(Math.sin(t));
    const bob = f % 12 < 6 ? 0 : 1;
    // 氷面と濡れた帯
    R(2, 17, 18, 1, "v"); R(2, 18, 18, 1, "E"); R(2, 19, 18, 1, "O");
    R(2, 17, 5 + x, 2, "C"); R(2, 18, 6 + x, 1, "D");
    P(2 + ((48 - f) % 12) / 3, 17, "v");
    // 運転手と車体
    A([
      "..BBB..........",
      "..ABBB.........",
      "..VxV..........",
      "..VVV..........",
      ".cccc..vvvvvvv.",
      ".bcccccvOOOOOv.",
      "vvvvvvvvvNNNOvv",
      "vvvvvvvvvvvvvvv",
      "BBBBBBBBBBBBBBB",
      "CCCCCCCCCCCCCCC",
      "oooooooooooooOo"
    ], 4 + x, 4 + bob);
    R(4 + x, 14 + bob, 15, 2 - bob, "M");
    // 車輪
    for (const wx of [6, 14]) {
      A([".xx.", "xNNx", "xNNx", ".xx."], wx + x, 13 + 1);
      const k = Math.floor(f / 3) % 4;
      P(wx + x + [1, 2, 2, 1][k], 15 + [0, 0, 1, 1][k], "J");
    }
    // 回る黄色い灯
    const k = Math.floor(f / 3) % 4;
    A(["ooo", "nnn", "JJJ"], 13 + x, 5 + bob);
    A(["ooo"], 13 + x, 4 + bob);
    P(13 + x + [0, 1, 2, 1][k], 4 + bob, "v");
    P(13 + x + [0, 1, 2, 1][k], 5 + bob, "p");
    if (k === 0) { G(11 + x, 4 + bob, "o"); G(10 + x, 4 + bob, "o"); }
    if (k === 2) { G(17 + x, 4 + bob, "o"); G(18 + x, 4 + bob, "o"); }
    if (k % 2) { G(14 + x, 2 + bob, "o"); G(12 + x, 2 + bob, "p"); G(16 + x, 2 + bob, "p"); }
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
return ice_resurfacer_8bit;
},
function(){
const hanging_temple_8bit = (() => {
  // 断崖に浮かぶ懸空の寺　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#3d2018", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", "8": "#4ea455", "9": "#8fd06a", K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", e: "#ff8a74", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", F: "#14505a", G: "#23807e", O: "#dde2ee" };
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
    // 切り立つ岩壁
    A([
      "8899.89",
      "4448844",
      "445443.",
      "434443.",
      "43443..",
      "444344.",
      "344344.",
      "43444..",
      "43443..",
      "344434.",
      "43443..",
      "443444.",
      "34344..",
      "43443..",
      "443444.",
      "344344.",
      "434434.",
      "443443."
    ], 2, 2);
    // 朱の楼閣
    A(["..pp..", "..oo.."], 11, 2);
    A([".oGGGGGGo.", "GFGFGFGFGF"], 9, 4);
    A(["cocccoc", "c1c1c1c", "ccccccc", "eeeeeee"], 10, 6);
    A([".oGGGGGGGGGo.", "GFGFGFGFGFGFG"], 7, 10);
    A(["cccccccccc", "c1oc1oc1oc", "cccccccccc", "4444444444", "aaaaaaaaaa"], 9, 12);
    // 細い柱
    R(10, 17, 1, 3, "b"); R(14, 17, 1, 3, "b"); R(17, 17, 1, 2, "b");
    L(8, 19, 10, 17, "a");
    // 軒の鈴
    [[8, 6], [18, 6], [7, 12], [19, 12]].forEach(([x, y], i) => {
      const s = Math.round(Math.sin(t * 2 + i * 1.6) * 0.8);
      G(x, y, "n"); G(x + s, y + 1, "p"); G(x + s, y + 2, "o");
    });
    // 下を流れる雲
    for (let i = 0; i < 2; i++) {
      const cx = Math.round((f * 24 / 48 + i * 12) % 24) - 2;
      const y = 17 + i;
      for (const [dx, dy] of [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [1, -1], [2, -1], [3, 0]]) {
        const px = cx + dx;
        if (px >= 2 && px <= 19) P(px, y + dy, dy ? "v" : "O");
      }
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
return hanging_temple_8bit;
},
function(){
const water_displacement_8bit = (() => {
  // 水上置換の気体集め　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "3": "#8f5230", K: "#251728", v: "#fffaf2", A: "#1b2f6b", C: "#3f86d4", D: "#6fbdf0", E: "#bfe8ff", N: "#b6bdd0", O: "#dde2ee", j: "#ff9f3a", k: "#ffc870" };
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
    const u = f < 40 ? f / 40 : 1 - (f - 40) / 8;
    const level = 4 + Math.round(u * 7);
    // 水槽
    R(5, 11, 15, 1, "O");
    R(5, 12, 15, 7, "E");
    R(6, 13, 13, 5, "D");
    R(5, 18, 15, 1, "N");
    R(4, 19, 16, 1, "3");
    for (let x = 6; x <= 18; x += 3) P(x + Math.floor(f / 4) % 3 - 1, 12, "v");
    // 伏せた瓶
    A([".AAAAA.", "A.....A"], 9, 2);
    R(9, 3, 1, 13, "A"); R(15, 3, 1, 13, "A");
    for (let y = 3; y <= 15; y++) R(10, y, 5, 1, y < level ? "E" : "C");
    R(10, level, 5, 1, "v");
    R(10, 4, 1, Math.max(1, level - 5), "v");
    A(["A...A", ".AAA."], 10, 16);
    R(11, 16, 3, 1, "C");
    // ゴム管
    A(["33", "22"], 2, 3);
    L(2, 5, 3, 16, "j"); L(3, 17, 12, 17, "j"); P(12, 16, "j");
    P(2, 7, "k"); P(2, 10, "k");
    // 泡
    if (f < 42) {
      for (let i = 0; i < 3; i++) {
        const age = (f + i * 4) % 12;
        const y = 15 - age * (15 - level) / 12;
        const x = 12 + Math.round(Math.sin(age * 0.9 + i * 2) * 1.5);
        G(x, y, "v");
        if (i === 0 && y > level + 1) { G(x + 1, y, "E"); G(x, y - 1, "E"); }
      }
    }
    P(17, 14, "v"); P(17, 15, "E"); P(7, 15, "v");
    if (level > 7 && f % 16 < 4) { G(13, 5, "v"); G(13, 4, "v"); G(12, 5, "v"); G(14, 5, "v"); }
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
return water_displacement_8bit;
},
function(){
const bingata_dress_8bit = (() => {
  // 紅型の琉球衣装　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", b: "#b01228", c: "#d92a35", d: "#f2524a", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", B: "#2c55a8", C: "#3f86d4", D: "#6fbdf0", R: "#f47ca4", S: "#ffb4cc" };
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
    const up = Math.round(Math.sin(t));
    const hb = Math.sin(t * 2) > 0.5 ? 1 : 0;
    // 身頃
    A([
      "oooooooo",
      "ooocoooo",
      "oocpcooo",
      "ooocoooo",
      "BBBBBBBB",
      "ooooooBo",
      "oBBooooo",
      "BooBocoo",
      "ooooccpc",
      "ooooocoo"
    ], 7, 10);
    // 広い袖
    const sleeve = ["..ooo", "ocooo", "cpcoo", "ocooo", "BBooo", "ooBo.", "cccc."];
    A(sleeve, 2, 10 - up);
    A(sleeve.map(r => [...r].reverse().join("")), 15, 10 + up);
    for (let y = 12; y <= 16; y++) { P(6, y - up, "n"); P(15, y + up, "n"); }
    // 襟と帯
    A(["cvvd", ".cd.", "..c."], 9, 10);
    R(7, 14, 8, 1, "B"); R(7, 14, 1, 1, "C"); P(10, 14, "o"); P(11, 14, "o");
    // 花笠
    A([
      ".....dccd.....",
      "...ddcpRcdd...",
      ".cdcRcppcRcdc.",
      "cccccbbbbccccc",
      "...pDDpDDpDp.."
    ], 4, 3 + hb);
    P(5, 8 + hb, "c"); P(5, 9, "c"); P(16, 8 + hb, "c"); P(16, 9, "c");
    // 舞い散る花びら
    for (let i = 0; i < 4; i++) {
      const p = (f + i * 12) % 48;
      const x = [2, 19, 3, 18][i] + Math.round(Math.sin(p * 0.3 + i) * 0.6);
      const y = [2, 1, 17, 17][i] + p / 24;
      G(x, y, "R"); G(x + 1, y, "S");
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
return bingata_dress_8bit;
},
function(){
const achilles_tendon_8bit = (() => {
  // アキレス腱　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", b: "#b01228", c: "#d92a35", o: "#f5bc32", p: "#ffe57a", s: "#b9a794", t: "#ddccb8", v: "#fffaf2", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4" };
  let g = [], post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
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
    const u = (1 - Math.cos(t * 2)) / 2;
    const lift = u * 2.4;
    const tense = u > 0.6;
    // 足の横顔（かかとが左、つま先が右）
    const art = [
      "..ccXXXVVV......",
      ".cccXXXVVV......",
      ".ccbXXXVVV......",
      "..bttXXVVV......",
      "...ttXXXVV......",
      "...ttXXXVV......",
      "...ttXXVVV......",
      "..ttXXXVVV......",
      "..ttXXXXXXV.....",
      ".VtXXXXXXXXVV...",
      ".VVXXXXXXXXXXXV.",
      ".UVVVVXXXXVVXXXv",
      "..UUUUUUUUUUUUU."
    ];
    // かかと側の列ほど高く持ち上げてつま先立ち
    for (let i = 0; i < 16; i++) {
      const d = Math.round(lift * Math.max(0, Math.min(1, (14 - i) / 9)));
      art.forEach((row, j) => {
        let c = row[i];
        if (c === ".") return;
        if (c === "t" && tense) c = "v";
        P(3 + i, 5 + j - d, c);
      });
    }
    // 腱の陰影
    const d = Math.round(lift);
    for (let y = 8; y <= 14; y++) P(y < 12 ? 8 : 7, y - d, tense ? "O" : "s");
    // 床
    R(3, 18, 17, 1, "N"); R(3, 19, 17, 1, "M");
    if (tense) {
      const k = Math.floor(f / 2) % 2;
      for (const [x, y] of [[3, 8], [2, 11], [3, 14]]) { G(x - k + 1, y, "o"); G(x - k, y, "p"); }
    }
    if (u > 0.85) { G(3, 17, "p"); G(5, 17, "p"); }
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
return achilles_tendon_8bit;
}
]);
