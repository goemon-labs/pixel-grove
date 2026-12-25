window.pixelBatch("4321-8bit",[
function(){
const fireworks_artisan_8bit = (() => {
  // 花火職人　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4", K: "#251728", u: "#f3e6d2", v: "#fff6e6",
    a: "#6e0f1e", b: "#a3162a", d: "#ec3d3c", e: "#ff6a58", h: "#ea7424", i: "#ff9c32", j: "#ffc25a",
    o: "#ffcb3d", p: "#ffe870", q: "#fff8c0", A: "#3a1c1e", C: "#8a4a2a", D: "#b86e38", E: "#e09c5a",
    H: "#3a9a3e", I: "#6cc24a", L: "#1b2458", M: "#27408c", N: "#3468c8", O: "#52a0ea", X: "#e0608c",
    Y: "#ff96b4"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    // 背後の小花火
    for (const [x, y, off, c, c2] of [[4, 5, 0, "d", "i"], [19, 4, 16, "N", "O"], [19, 14, 32, "X", "Y"], [4, 13, 40, "H", "I"]]) {
      const t = (f + off) % 48;
      if (t < 6) star(x, y, c, c2);
      else if (t < 14) for (const [a, b] of [[-2, 0], [2, 0], [0, -2], [0, 2], [-1, -1], [1, 1], [1, -1], [-1, 1]]) dot(x + a, y + b, c);
      else if (t < 24) for (const [a, b] of [[-2, -1], [2, -1], [-2, 2], [2, 2], [0, -3], [0, 3]]) dot(x + a, y + b, c2);
    }
    const b = Math.round(wob(f, 2) * 0.6 + 0.4);
    // 脚
    for (const x of [8, 13]) part(() => { rect(x, 19, 3, 1, "1"); rect(x, 20, 3, 1, "u"); });
    // 紺の半纏
    part(() => map(4, 12, [
      "...LMvNNvML...",
      "..LMMvNNvMML..",
      ".LMMMvNNvMMML.",
      "LMMMMvNNvMMMML",
      "LMMMMMNNMMMMML",
      "LMMMMMMMMMMMML",
      ".LvLvLMMLvLvL."
    ]));
    // 顔と手拭い鉢巻き
    part(() => map(6, 3 + b, [
      "..111111...",
      ".11111111..",
      "vvvNvvNvvv.",
      "1vvvvvvvv1v",
      "18K8888K81.v",
      "78K9999K87",
      ".e9aaaa9e.",
      "..788887.."
    ]));
    // 大きな花火玉
    part(() => {
      ell(11.5, 15.5, 4.6, 4.4, "CDEjv");
      line(8, 16, 10, 17, "d"); line(10, 17, 13, 17, "d"); line(13, 17, 15, 16, "d");
      line(9, 18, 14, 18, "b");
    });
    // 腕と手
    part(() => map(4, 15, ["MM..", "M899", ".789"]));
    part(() => map(15, 15, ["..MM", "998M", "987."]));
    // 導火線
    line(13, 11, 15, 10, "A"); line(15, 10, 17, 11, "A");
    star(18, 12, f % 6 < 3 ? "i" : "o", "q");
    if (f % 4 < 2) { dot(19, 10, "h"); dot(20, 13, "p"); }
    else { dot(17, 10, "p"); dot(19, 14, "h"); }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return fireworks_artisan_8bit;
},
function(){
const lighthouse_keeper_8bit = (() => {
  // 灯台守　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4", K: "#251728", W: "#ffffff",
    s: "#b9a5a8", t: "#d9c9bf", v: "#fff6e6", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870",
    q: "#fff8c0", L: "#1b2458", M: "#27408c", N: "#3468c8"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const turn = wob(f, 1);
    const sway = Math.round(wob(f, 3));
    // 回る灯の光
    for (const side of [-1, 1]) {
      const power = side * turn + 0.45;
      if (power <= 0) continue;
      const x = side > 0 ? 21 : 15;
      for (const b of [-3, 0, 3]) dot(x, 11 + b, "o");
      if (side < 0) dot(x - 1, 11, "o");
      if (power > 0.9) { dot(x, 6, "n"); dot(x, 16, "n"); }
    }
    // 長靴
    for (const x of [5, 11]) part(() => map(x, 19, ["111.", "2111"]));
    // 紺の厚手の上着
    part(() => map(3, 12, [
      "..LMMMMMMML..",
      ".LMMMNLNMMML.",
      "LLMMMoLoMMMLL",
      "LLMMMNLNMMMLL",
      "LLMMMoLoMMMLL",
      ".LMMMNLNMMML.",
      "LLMMMNLNMMMLL"
    ]));
    part(() => map(2, 16, ["89", "78"]));
    // 顔
    part(() => map(5, 7, [
      "t8888888t",
      "t8vv8vv8t",
      "t98K9K89t",
      "79K979K97"
    ]));
    // 白ひげ（潮風で揺れる）
    part(() => {
      map(5, 11, ["vv.....vv", "vvvv8vvvv", "vvvvvvvvv", "svvvvvvvs"]);
      map(6 + sway, 15, ["tvvvvvt", ".t.v.t."]);
    });
    put(9, 12, "7"); put(10, 12, "7");
    // 帽子
    part(() => map(4, 2, [
      "...LMMMML...",
      "..MNNMMMML..",
      "..MMMopMMML.",
      "..111111111.",
      ".KKKKKKKKKKK"
    ]));
    // 真鍮の手提げ灯を掲げる腕
    part(() => { line(14, 14, 17, 13, "M"); line(14, 15, 17, 14, "M"); line(17, 13, 18, 9, "M"); });
    part(() => map(16, 7, [
      ".nnn.",
      "n...n",
      "nppon",
      ".oqo.",
      ".qWq.",
      ".oqo.",
      "noonm",
      ".mmm."
    ]));
    part(() => map(17, 6, ["899", "78."]));
    if (Math.abs(turn) > 0.85) star(18 + Math.round(turn), 11, "p", "W");
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return lighthouse_keeper_8bit;
},
function(){
const nursery_teacher_8bit = (() => {
  // 保育士　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    8: "#f7ba8c", 9: "#ffdcb4", K: "#251728", v: "#fff6e6", a: "#6e0f1e", n: "#cf8d1e", o: "#ffcb3d",
    p: "#ffe870", B: "#5e2f22", C: "#8a4a2a", D: "#b86e38", H: "#3a9a3e", N: "#3468c8", O: "#52a0ea",
    X: "#e0608c", Y: "#ff96b4", Z: "#ffd0dc"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, c, c2) {
    dot(x, y, c2);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const t = f % 24;
    const bow = t < 6 ? 0 : t < 18 ? Math.sin((t - 6) / 12 * Math.PI) : 0;
    const b = Math.round(wob(f, 2) * 0.5 + 0.5);
    // 脚
    for (const x of [5, 10]) part(() => { rect(x, 19, 2, 1, "N"); rect(x - 1, 20, 3, 1, "X"); });
    // 服と腕
    part(() => map(3, 12, [
      "..noppppon..",
      ".opoppppopo.",
      "opooppppoopo",
      "o.ooooooooo.",
      "9.oooooooo..",
      "..nooooooon.",
      ".nnoooooonn."
    ]));
    // 花のついた桃色の前掛け
    part(() => map(4, 13, [
      ".X.....X.",
      ".YZZZZZY.",
      ".YYYvYYY.",
      "XYYvovYYX",
      "XYYYvYYYX",
      "XYHYYYHYX",
      "ZZZZZZZZZ"
    ]));
    // 顔と髪
    part(() => map(2, 2 + b, [
      "....CCCCC....",
      "..CCDDDCCCC..",
      ".CDDCCCCCCCC.",
      ".CCC999C99CC.",
      "CCC9999999CC.",
      "CC99K999K9CC.",
      "CC9K9K9K9KCC.",
      "CBY999999YBC.",
      "BB899aaa998B.",
      "....88888....",
      ""
    ]));
    part(() => map(11, 3 + b, [".Y.", "YpY", ".Y."]));
    // 指人形をはめた腕
    part(() => { line(14, 14, 16, 16, "o"); line(16, 16, 18, 15, "o"); line(14, 15, 16, 17, "o"); });
    part(() => map(17, 13, ["99.", "899"]));
    // うさぎの指人形がおじぎ
    const dx = -Math.round(bow * 2), dy = Math.round(bow * 2);
    part(() => map(16, 11, ["OOOO", "NOON"]));
    part(() => {
      const x = 15 + dx, y = 7 + dy;
      if (bow > 0.5) {
        map(x - 3, y - 2, ["vv.....", ".vYv...", "...vYv.", "....vv."]);
      } else {
        map(x, y - 5, ["v..v", "vY.Yv", "vY.Yv", "vY.Yv", "v..v."]);
      }
      map(x, y, bow > 0.5 ? [
        ".vvvv.",
        "vvvvvv",
        "vKKvKK",
        "YvXXvY",
        ".vaav."
      ] : [
        ".vvvv.",
        "vKvvKv",
        "vKvvKv",
        "YvXXvY",
        ".vaav."
      ]);
    });
    if (bow > 0.4) { star(19, 4, "X", "Z"); dot(14, 3, "o"); }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return nursery_teacher_8bit;
},
function(){
const manga_artist_8bit = (() => {
  // 漫画家　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 3: "#85809a", 4: "#b4b0c4", 5: "#dcdae6", 7: "#d98c68", 8: "#f7ba8c", 9: "#ffdcb4",
    K: "#251728", W: "#ffffff", v: "#fff6e6", a: "#6e0f1e", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    j: "#ffc25a", B: "#5e2f22", C: "#8a4a2a", E: "#e09c5a", G: "#236b38", H: "#3a9a3e", I: "#6cc24a",
    N: "#3468c8", O: "#52a0ea", P: "#a4daff"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const b = Math.round(Math.abs(wob(f, 8)));
    // 緑の上着
    part(() => map(5, 12, [
      "..GHIHHIHG..",
      ".GHHHIIHHHG.",
      "GHHHHHHHHHHG",
      "GHHHHHHHHHHG",
      "GGHHHHHHHHGG"
    ]));
    // 顔・鉢巻き・眼鏡
    part(() => map(4, 1 + b, [
      "..1.11.1.1...",
      ".11111111111.",
      "1113111111111",
      "cdddddddddddc",
      "11999999999cc",
      "1KKKK999KKKKc",
      "1KPWKKKKKPWK.",
      "1KPKKe9eKPKK.",
      "1KKKK9a9KKKK.",
      "..788888887.."
    ]));
    const g2 = f % 24;
    if (g2 >= 2 && g2 < 6) { put(6, 8 + b, "W"); put(14, 8 + b, "W"); }
    // 机
    part(() => map(2, 16, [
      "EEEEEEEEEEEEEEEEEEE",
      "EjjjjjjjjjjjjjjjjjE",
      "CCCCCCCCCCCCCCCCCCC",
      "BB...............BB",
      "BB...............BB"
    ]));
    // 原稿
    part(() => map(5, 16, [
      "vvvvvvvvv",
      "v11v111vv",
      "vvvvvvvvv"
    ]));
    part(() => map(16, 16, ["vvvv", "v33v", "5555"]));
    // めくれる原稿
    const t = f % 24;
    if (t < 14) {
      const a = t / 14 * Math.PI;
      part(() => {
        const ex = 16 + Math.cos(a) * 2, ey = 16 - Math.sin(a) * 7;
        for (let k = 0; k < 3; k++) line(16 + k * 0.5, 16 + k * 0.5, ex + k, ey + k, k === 1 ? "4" : "W");
      });
    }
    // ペンを走らせる手
    const hx = 11 + Math.round(wob(f, 8) * 1.5), hy = 15 + Math.round(wob(f, 16) * 0.6);
    part(() => { line(15, 13, hx + 3, hy, "H"); line(15, 14, hx + 3, hy + 1, "I"); });
    part(() => { line(hx - 1, hy + 2, hx + 2, hy - 2, "N"); put(hx - 1, hy + 2, "K"); });
    part(() => map(hx, hy, ["999", "789"]));
    part(() => map(4, 15, ["H..", "H99", ".78"]));
    // 汗のしずく
    for (const off of [0, 12]) {
      const s = (f + off) % 24;
      if (s < 14) {
        const d = off ? 1 : -1;
        const x = 11 + d * (8 + Math.floor(s / 7)), y = 6 - Math.round(Math.sin(s / 14 * Math.PI) * 2) + Math.floor(s / 6);
        dot(x, y - 1, "N"); dot(x, y, "O"); dot(x, y + 1, "N");
      }
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return manga_artist_8bit;
},
function(){
const zashiki_warashi_8bit = (() => {
  // 座敷童子　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    1: "#38323f", 2: "#5a5468", 3: "#85809a", 4: "#b4b0c4", 8: "#f7ba8c", 9: "#ffdcb4", K: "#251728",
    W: "#ffffff", v: "#fff6e6", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    n: "#cf8d1e", o: "#ffcb3d", p: "#ffe870", q: "#fff8c0", H: "#3a9a3e", M: "#27408c", O: "#52a0ea",
    P: "#a4daff", R: "#14808a", S: "#22b8b4", T: "#6ce4d4", Y: "#ff96b4"
  };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 色を複数渡すと左上から光が当たる球の陰影（暗→明）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, q = nx * nx + ny * ny;
        if (q > 1) continue;
        const l = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - q);
        put(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(l * c.length)))]);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const under = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = under;
    for (let k = 0; k < S * S; k++) {
      if (top[k]) g[k] = top[k];
      else if (g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = "K";
    }
  }
  // 輪郭を付けない光・湯気など
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const wob = (f, k, ph) => Math.sin(f * k * Math.PI * 2 / N + (ph || 0));

  function scene(f) {
    const t = f % 24;
    const pale = t >= 14 && t < 22;
    const y0 = wob(f, 2) > 0.4 ? 1 : 0;
    const bounce = Math.round(Math.sin(t / 24 * Math.PI) * 4);
    // ほのかな人魂
    for (const [x, y, ph] of [[2, 6, 0], [21, 9, 3]]) {
      const by = y + Math.round(wob(f, 2, ph));
      dot(x, by - 2, "T"); dot(x, by - 1, "S"); dot(x, by, "T"); dot(x, by + 1, "R");
      dot(x + (x < 10 ? 1 : -1), by, "S"); dot(x + (x < 10 ? 1 : -1), by + 1, "R");
    }
    // 素足
    for (const x of [8, 13]) part(() => map(x, 19, pale ? ["vv.", "9vv"] : ["99.", "899"]));
    // 赤いちゃんちゃんこ
    part(() => map(5, 12 + y0, pale ? [
      "..eeveevee..",
      ".eeevPPveee.",
      "eeeevPPveeee",
      "epeevPPveepe",
      "eeeevPPveeee",
      "..OOOOOOOO..",
      ".OvOOvvOOvO."
    ] : [
      "..ccvccvcc..",
      ".dccvMMvccb.",
      "ddccvMMvccbb",
      "dpccvMMvcpbb",
      "ccccvMMvccbb",
      "..MMMMMMMM..",
      ".MvMMvvMMvM."
    ]));
    // おかっぱ頭
    part(() => map(5, 2 + y0, pale ? [
      "...333333...",
      ".3344333333.",
      ".3333333333.",
      "333999999333",
      "33vK9999Kv33",
      "33vK9999Kv33",
      "33Y99aa99Y33",
      "33399999933.",
      "333.8888.333"
    ] : [
      "...111111...",
      ".1122111111.",
      ".1111111111.",
      "111999999111",
      "119K9999K911",
      "119K9999K911",
      "11Y99aa99Y11",
      "11199999911.",
      "111.8888.111"
    ]));
    part(() => map(14, 2 + y0, [".d.", "ddc", ".c."]));
    // 毬
    const squash = t < 2 || t > 22 ? 1 : 0;
    const my = 16 + y0 - bounce + squash;
    part(() => {
      ell(11.5, my, 3.5 + squash * 0.5, 3.5 - squash * 0.5, "nopq");
      line(9, my, 14, my, "d");
      line(11, my - 3, 11, my + 3, "H");
      put(11, my, "v"); put(10, my - 2, "W");
    });
    // 腕と手
    const hy = 16 + y0 - Math.round(bounce * 0.4);
    part(() => map(5, hy - 1, pale ? ["ee.", "e99", ".89"] : ["cc.", "c99", ".89"]));
    part(() => map(16, hy - 1, pale ? [".ee", "99e", "98."] : [".cc", "99c", "98."]));
  }

  function paint(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || ((g[k - 1] || g[k + 1] || g[k - S] || g[k + S]) ? "K" : "");
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
    return canvas;
  };
})();
return zashiki_warashi_8bit;
},
function(){
const genbu_tortoise_8bit = (() => {
  // 玄武　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", "4": "#ffd070", K: "#251728", d: "#ec3d3c", h: "#ffcb3d",
    l: "#f2b48c", o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", s: "#a4e06a", w: "#6cc4ee",
    I: "#17121f", R: "#0f4a52", S: "#17807a", T: "#2fb8a0", U: "#8af0d0", X: "#f4e4c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const w = R(sin(ph * 2));
    // 蛇の首と胴
    l(18, 13, 19, 8, 'T'); l(17, 13, 18, 8, 'S');
    l(18, 7, 15 + w, 5, 'T'); l(18, 8, 15 + w, 6, 'S');
    l(15 + w, 5, 11, 5, 'T'); l(15 + w, 6, 11, 6, 'S');
    m(6 + w, 2, ['.TTTT.', 'TTTTTT', 'TUUTTT', '.SSSTT']);
    p(8 + w, 3, 'h');
    if (t % 12 < 6) { q(5 + w, 4, 'd'); q(4 + w, 4, 'd'); q(3 + w, 3, 'd'); q(3 + w, 5, 'd'); }
    // 甲羅
    layer(() => m(6, 9, [
      '....qqqq....',
      '..qqrrqoqq..',
      '.qrrqoqqqqq.',
      'qqqoqqqoqqqp',
      'qqoqqqqqoqpp',
      'qoqqqqqqqopp',
      'ssssssssssss',
      'rrrrrrrrrrrr'
    ]));
    // 甲羅に巻き付く蛇
    layer(() => {
      l(19, 12, 14, 14 + w, 'T'); l(14, 14 + w, 9, 12, 'T');
      p(17, 13, 'h'); p(11, 12 + R(w / 2), 'h');
      l(18, 16, 19 + w, 19, 'S');
    });
    // 脚
    r(7, 17, 3, 3, 'q'); r(14, 17, 3, 3, 'q');
    p(7, 19, 'X'); p(9, 19, 'X'); p(14, 19, 'X'); p(16, 19, 'X');
    // 亀の頭
    layer(() => m(2, 11, ['.rrrr', 'rrrrr', 'qrrrr', 'qqqqq', '.pppp']));
    if (t % 24 > 20) l(3, 13, 4, 13, 'I');
    else { p(3, 13, 'h'); p(4, 13, 'I'); }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return genbu_tortoise_8bit;
},
function(){
const quetzalcoatl_8bit = (() => {
  // ケツァルコアトル　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "3": "#ffa030", "4": "#ffd070", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a62", h: "#ffcb3d", o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e",
    s: "#a4e06a", x: "#c6f0ff", y: "#4a2418", W: "#ffffff", I: "#17121f"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const bob = R(sin(ph) * 0.8), flap = R(sin(ph * 2));
    // 翼
    const wing = flap > 0
      ? ['s.....', 'ss....', 'qss...', 'qqqs..', '.qqqq.', '.cqqqq', '..c.qq']
      : flap < 0
        ? ['......', '......', '......', 'ssss..', 'qqqqqs', 'cqqqqq', '.c.cqq']
        : ['......', 'sss...', 'qqqs..', 'qqqqs.', '.qqqqq', '.cqqqq', '..c.qq'];
    m(2, 4 + bob, wing); m(15, 4 + bob, wing, true);
    // とぐろ
    layer(() => m(4, 14 + bob, [
      '..rrrrrrrrr....',
      '.rrhqqhqqhrr...',
      'qqrrrrrrrrqqq..',
      '.qqqqqqqqqqqq..',
      '...pphpphpp....'
    ]));
    layer(() => m(2, 14 + bob, ['dd', 'hr', '.r']));
    // 首
    layer(() => r(10, 11 + bob, 3, 4, 'q'));
    l(11, 11 + bob, 11, 15 + bob, 'h');
    // 羽飾りと頭
    layer(() => m(6, 3 + bob, [
      '.d..h..d...',
      '.dd.d.dd...',
      'h.ddddd.h..',
      '.ddrrrdd...',
      'ddrrrrrdd..',
      '.hrrrrrh...',
      'd.qqqqq.d..',
      '...qqq.....'
    ]));
    const ex = 9, ey = 7 + bob;
    p(ex, ey, 'h'); p(ex + 4, ey, 'h'); p(ex, ey + 1, 'I'); p(ex + 4, ey + 1, 'I');
    if (t % 24 < 8) { r(9, 10 + bob, 5, 1, 'a'); p(9, 10 + bob, 'W'); p(13, 10 + bob, 'W'); }
    else l(10, 10 + bob, 12, 10 + bob, 'p');
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return quetzalcoatl_8bit;
},
function(){
const gnome_fairy_8bit = (() => {
  // 大地の小人ノーム　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", g: "#cf8d1e", h: "#ffcb3d", j: "#a85f4a", k: "#d58a66", l: "#f2b48c", m: "#ffd5b0",
    o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", t: "#1c2c5e", y: "#4a2418", z: "#733828",
    B: "#cc7c3e", E: "#68678a", F: "#9a9fbc", G: "#cdd4e8", W: "#ffffff", I: "#17121f", X: "#f4e4c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t) {
    const hop = t % 24 >= 2 && t % 24 < 10 ? 1 : 0;
    const y = -hop;
    // つるはし
    l(6, 16 + y, 17, 7 + y, 'B');
    m(12, 4 + y, ['.GGGG...', 'G...GG..', '.....GF.', '......F.', '......FE', '.......E']);
    // 体と足
    r(7, 14 + y, 9, 4, 'q'); l(7, 16 + y, 15, 16 + y, 'z'); p(11, 16 + y, 'h');
    r(7, 18, 3, 2, 'z'); r(13, 18, 3, 2, 'z');
    // 顔とひげ
    layer(() => m(7, 9 + y, [
      'lmmmmmmml',
      'lmImmmImk',
      'WWmlllmWG',
      'WWWWkWWWG',
      '.WWWWWWG.',
      '..WWWGG..',
      '....G....'
    ]));
    if (t % 24 > 20) { p(9, 10 + y, 'j'); p(13, 10 + y, 'j'); }
    // 帽子
    const tip = R(sin(t * PI / 12));
    layer(() => m(6, 4 + y, [
      '.....dc....',
      '....ddcc...',
      '...ddcccc..',
      '..ddcccccb.',
      'aaaaaaaaaaa'
    ]));
    r(10 + tip, 3 + y, 3, 1, 'c');
    l(5, 15 + y, 6, 15 + y, 'm');
    // きのこ
    const g = sin(t * PI / 24) > 0 ? 1 : 0;
    layer(() => m(2, 17 - g, ['.dd.', 'dWdd', '.XX.'].concat(g ? ['.XX.'] : [])));
    layer(() => m(17, 16 + g, ['.dd.', 'ddWd', '.XX.'].concat(g ? [] : ['.XX.'])));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t);
    flush();
    return canvas;
  };
})();
return gnome_fairy_8bit;
},
function(){
const greenhouse_vinyl_8bit = (() => {
  // ビニールハウス　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "4": "#ffd070", K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    l: "#f2b48c", o: "#12382e", p: "#1f5e3e", q: "#2f8a4a", r: "#55b84e", t: "#1c2c5e", w: "#6cc4ee",
    x: "#c6f0ff", y: "#4a2418", z: "#733828", A: "#a0542c", F: "#9a9fbc", G: "#cdd4e8", H: "#eef1fc",
    W: "#ffffff", R: "#0f4a52"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    const fl = sin(ph * 2) > 0.3 ? 1 : 0;
    // 長い側面の膜
    for (let x = 9; x <= 20; x++) {
      const top = 6 - R((x - 9) * 0.25) + ((x + fl * 2) % 4 === 0 ? 1 : 0);
      const bot = 18 - R((x - 9) * 0.3);
      for (let y = top; y <= bot; y++) p(x, y, y < top + 2 ? 'W' : y < top + 4 ? 'H' : (x + y) % 2 ? 'G' : 'x');
      p(x, bot + 1, 'A');
      if (x % 3 === 1) {
        p(x, bot - 2, 'q'); p(x + 1, bot - 2, 'r'); p(x, bot - 1, 'd'); p(x + 1, bot - 1, 'c');
        p(x, bot - 5, 'r'); p(x, bot - 4, 'd');
      }
    }
    l(13, 6, 13, 16, 'F'); l(17, 5, 17, 15, 'F');
    // 正面の入口
    layer(() => m(2, 7, [
      '...WWWW...',
      '.WWRRRRWW.',
      '.WRRRRRRW.',
      'WRRRFRRRRW',
      'WRrrFRrrRW',
      'WRqdFRdqRW',
      'WRRRFRRRRW',
      'WRrrFRrrRW',
      'WRdqFRqdRW',
      'WRRRFRRRRW',
      'WzzzzzzzzW',
      'AAAAAAAAAA'
    ]));
    // 朝露
    const dew = [[5, 8], [13, 6], [18, 6], [3, 10]];
    const n = Math.floor(t / 12), k = t % 12;
    const d = dew[n];
    q(d[0], d[1], 'W');
    if (k >= 3 && k < 9) { q(d[0] - 1, d[1], 'w'); q(d[0] + 1, d[1], 'w'); q(d[0], d[1] - 1, 'w'); q(d[0], d[1] + 1, 'w'); }
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return greenhouse_vinyl_8bit;
},
function(){
const thatched_tea_stall_8bit = (() => {
  // 峠の茶屋　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#b03a14", "2": "#ee6a1a", "3": "#ffa030", K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    e: "#ff7a62", f: "#8a5412", g: "#cf8d1e", h: "#ffcb3d", i: "#fff09a", l: "#f2b48c", p: "#1f5e3e",
    q: "#2f8a4a", r: "#55b84e", u: "#2a52a0", x: "#c6f0ff", y: "#4a2418", z: "#733828", A: "#a0542c",
    B: "#cc7c3e", G: "#cdd4e8", H: "#eef1fc", W: "#ffffff", X: "#f4e4c0"
  };
  const R = Math.round, sin = Math.sin, PI = Math.PI;
  let g = [], post = [];

  function p(x, y, c) {
    x = R(x); y = R(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（flip は左右反転）
  function m(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") p(x + i, y + j, c);
      }
    });
  }
  function r(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c);
  }
  function l(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(R(x1) - R(x0)), Math.abs(R(y1) - R(y0))) || 1;
    for (let k = 0; k <= n; k++) p(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品の境目に輪郭線を入れる
  function layer(fn, edge = "K") {
    const base = g;
    const top = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  // 輪郭をつけない光や粒
  function q(x, y, c) { post.push([R(x), R(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const dot = (x, y, c) => {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) dot(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) dot(x, y, c);
  }

  function scene(t, ph) {
    // 店の奥と柱
    r(5, 9, 8, 9, 'z'); r(6, 11, 6, 3, 'y'); p(7, 13, 'X'); p(10, 13, 'X');
    l(5, 9, 5, 19, 'A'); l(12, 9, 12, 19, 'A');
    // 茅葺き屋根
    layer(() => m(2, 3, [
      '...AAAAAA...',
      '..hhihhihh..',
      '.hihhghhihg.',
      'hhhghhhghhhg',
      'ghghghghghgf',
      'f.f.f.f.f.f.'
    ]));
    // 旗布
    l(2, 9, 2, 19, 'B');
    for (let x = 3; x <= 5; x++) {
      const d = R(sin(ph * 2 - x * 0.9) * (x - 2) / 3);
      r(x, 10 + d, 1, 6, 'u'); p(x, 10 + d, 'H'); p(x, 15 + d, 'H');
    }
    p(4, 13, 'H');
    // 毛氈の腰掛けと急須
    layer(() => m(6, 15, ['eeeeeeeeee', 'cbcccbcccb', '.z......z.', '.z......z.', '.z......z.']));
    layer(() => m(7, 12, ['.rr.', 'rqqr', '.qq.']));
    for (let k = 0; k < 2; k++) {
      const u = (t + k * 12) % 24;
      const y = 11 - Math.floor(u / 6);
      q(12 + (u % 12 < 6 ? 0 : 1), y, 'W'); q(12 + (u % 12 < 6 ? 0 : 1), y - 1, 'G');
    }
    // 野点傘
    l(16, 9, 16, 19, 'A');
    layer(() => m(11, 6, [
      '....hh....',
      '...dddc...',
      '.cddcddcb.',
      'cddcddcdcb',
      'bbbbbbbbbb',
      'h.h.h.h.h.'
    ]));
  }

  return function(frame = 0) {
    const t = ((frame % 48) + 48) % 48;
    g = new Array(S * S).fill("");
    post = [];
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return thatched_tea_stall_8bit;
}
]);
