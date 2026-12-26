window.pixelBatch("5601-8bit",[
function(){
const mole_poblano_8bit = (() => {
  // 濃厚モレソースの鶏　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#3d2018", "2": "#65351f", "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", "8": "#4ea455", K: "#251728", c: "#d92a35", s: "#b9a794", u: "#f6ead8", v: "#fffaf2", B: "#2c55a8", M: "#8a90a6", N: "#b6bdd0", i: "#ee7422" };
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
    // 彩色皿
    A([
      "...uuuuuuuuuuuu...",
      ".uuBBvvvvvvvvBBuu.",
      "uuBvvvvvvvvvvvvBuu",
      "uuBvvvvvvvvvvvvBuu",
      "uuBBvvvvvvvvvvBBuu",
      ".suuBBiBBBBiBBuus.",
      "...sssuuuuuusss..."
    ], 2, 11);
    // 骨付き鶏とモレソース
    A([
      "uu..........",
      "uu..3333....",
      ".u23344332..",
      "..233v33v33.",
      ".12233333321",
      ".112v222v21.",
      "..11111111.."
    ], 3, 9);
    A(["88.", "8c8", ".cc"], 16, 12);
    // 匙
    const bob = f % 24 < 12 ? 0 : 1;
    A([
      ".......55",
      "......54.",
      ".....54..",
      ".5555....",
      "522224...",
      ".3333...."
    ], 11, 2 + bob);
    // 垂れるソース
    const k = f % 24;
    if (k >= 4) G(13, 8 + bob, "2");
    if (k >= 8 && k < 18) G(13, 9 + bob, "2");
    if (k >= 14 && k < 20) G(13, 10 + bob, "3");
    if (k >= 20) { G(11, 9, "3"); G(15, 10, "3"); }
    // 湯気
    for (let s = 0; s < 2; s++) {
      for (let j = 0; j < 5; j++) {
        if ((j + Math.floor(f / 3) + s * 2) % 6 > 3) continue;
        G(5 + s * 3 + Math.round(Math.sin(j * 1.3 - t * 2 + s * 2) * 0.6), 7 - j - s, j > 2 ? "N" : "M");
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
return mole_poblano_8bit;
},
function(){
const hot_rollers_8bit = (() => {
  // 温めるヘアカーラー台　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", d: "#f2524a", e: "#ff8a74", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", J: "#3a3d50", M: "#8a90a6", N: "#b6bdd0", Q: "#d04b80", R: "#f47ca4", S: "#ffb4cc" };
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
    const hot = Math.floor(f / 12);
    // 台座
    R(2, 15, 18, 4, "R");
    R(2, 15, 18, 1, "v");
    R(2, 18, 18, 1, "Q");
    R(4, 19, 2, 1, "J"); R(16, 19, 2, 1, "J");
    for (let i = 0; i < 4; i++) P(4 + i * 2, 17, i === hot ? "p" : "J");
    P(15, 17, f % 12 < 6 ? "d" : "a"); P(17, 17, "o");
    // 金芯に立つカーラー
    [[2, 8], [6, 6], [10, 8], [14, 6]].forEach(([x, y], i) => {
      const on = i === hot;
      A(on ? [".p.", "eed", "cvc", "ccc", "vcv", "ccc", "cvc", "bbb"] : [".p.", "SSR", "RvR", "RRR", "vRv", "RRR", "RvR", "QQQ"], x, y - 1);
      R(x, y + 7, 3, 15 - y - 7, "n");
    });
    A(["p.", "on", "on", "on", "on"], 18, 10);
    // 湯気
    const x = 2 + hot * 4, top = hot % 2 ? 3 : 5, k = Math.floor(f / 2) % 4;
    for (let j = 0; j < 3; j++) {
      if (j + 1 < top) {
        G(x + ((j + k) % 4 < 2 ? 0 : 1), top - j - 1, j < 1 ? "M" : "N");
        if ((j + k) % 3) G(x + 2 + ((j + k) % 4 < 2 ? 0 : 1), top - j - 1, "N");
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
return hot_rollers_8bit;
},
function(){
const brush_rest_8bit = (() => {
  // 陶器の筆置き　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "3": "#8f5230", "4": "#b97a45", K: "#251728", c: "#d92a35", s: "#b9a794", v: "#fffaf2", D: "#6fbdf0", q: "#7fb89e", r: "#aedcc2", w: "#dcf5e4", l: "#4f8a74", x: "#15101c", y: "#2e2838", z: "#4a4256" };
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
    const k = f % 24;
    const flip = k >= 16 ? -Math.round(Math.sin((k - 16) * Math.PI / 8) * 2) : 0;
    // 敷板
    R(4, 17, 14, 1, "4"); R(4, 18, 14, 1, "3");
    P(5, 19, "2"); P(16, 19, "2");
    // 尾びれ
    A(["q..", "qq.", ".qq", ".qq", "qq.", "l.."], 2, 11 + flip);
    // 青磁の小魚
    A([
      "...rrrrrrr...",
      ".rrwwrrrrrrq.",
      "qqqqlqqqqqxqq",
      "qqqqqlqqqqqqq",
      ".qqqlqqqqqll.",
      "...llllllll.."
    ], 5, 11);
    // 細筆
    L(3, 4, 12, 10, "4");
    L(3, 5, 11, 10, "3");
    A(["cc", "c."], 2, 2);
    A(["vv.", ".vs"], 12, 10);
    A(["yy...", "yyyy.", ".yyyy"], 14, 11);
    // 墨の滴
    if (k < 8) G(18, 14, "y");
    else if (k < 15) { G(18, 14, "y"); G(18, 15, "y"); G(19, 15, "z"); }
    else if (k < 20) { const y = 15 + (k - 15) / 2; G(18, y, "y"); G(18, y + 1, "y"); }
    else { G(17, 18, "y"); G(18, 17, "y"); G(19, 18, "y"); G(16, 16, "z"); G(20, 16, "z"); }
    if (k >= 17) { G(2, 9 + flip, "D"); G(3, 8 + flip, "D"); }
    if (f % 48 < 8) G(8, 12, "v");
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
return brush_rest_8bit;
},
function(){
const kilometer_post_8bit = (() => {
  // 街道の距離標　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "6": "#1e4a34", "7": "#2f7448", "8": "#4ea455", "9": "#8fd06a", K: "#251728", b: "#b01228", c: "#d92a35", o: "#f5bc32", p: "#ffe57a", t: "#ddccb8", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", i: "#ee7422", x: "#15101c" };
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
    const sw = Math.round(Math.sin(t * 2));
    // 白い角柱と赤帯・矢印
    A([
      ".vvvvvv",
      "vvvvvvt",
      "ccccccb",
      "ccccccb",
      "vvvvvvt",
      "vvvccvt",
      "vccccct",
      "vvvccvt",
      "vvvcvvt",
      "vvvvvvt"
    ], 7, 9);
    // 草
    R(3, 18, 16, 1, "7"); R(5, 19, 12, 1, "6");
    [[3, 3], [5, 2], [15, 3], [17, 2]].forEach(([x, h], i) => {
      L(x, 18, x + sw * (i % 2 ? 1 : 0), 18 - h, i % 2 ? "9" : "8");
      P(x + 1, 17, "8");
    });
    P(6, 17, "9"); P(14, 17, "9");
    P(18, 15 - (sw > 0 ? 1 : 0), "p");
    // 小鳥
    const flap = f >= 30 && f < 46;
    const hop = flap ? -1 : 0;
    const tilt = f >= 8 && f < 22 ? 1 : 0;
    A(["B...", "BB..", ".BCC", ".CCv"], 6, 4 + hop);
    R(9, 6 + hop, 3, 2, "v");
    A([".CCC.", "CCxCC", "CCCvv", ".Cvv."], 9 + tilt, 3 + hop + tilt);
    A(["oo", "o."], 14 + tilt, 4 + hop + tilt);
    if (flap) {
      if (Math.floor(f / 2) % 2) A(["B..", "BB.", ".BB"], 7, 2);
      else A([".BB", "BB.", "B.."], 7, 6 + hop);
    } else {
      A(["AAB", ".BB"], 8, 6);
    }
    P(10, 8 + hop, "i"); P(12, 8 + hop, "i");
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
return kilometer_post_8bit;
},
function(){
const nurarihyon_8bit = (() => {
  // 妖怪の総大将ぬらりひょん　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#3d2018", "7": "#2f7448", K: "#251728", o: "#f5bc32", u: "#f6ead8", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", N: "#b6bdd0", O: "#dde2ee", Q: "#d04b80", R: "#f47ca4", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4", g: "#caa0e0", f: "#9c68bd", q: "#7fb89e", r: "#aedcc2", l: "#4f8a74", x: "#15101c" };
  let g = [], post = [];
  let fade = 0;
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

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
        if (BAYER[(y & 3) * 4 + (x & 3)] < fade * 16) c = "";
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
    const sip = f >= 6 && f < 20;
    const br = Math.sin(t) > 0.3 ? 1 : 0;
    // 座布団
    R(3, 18, 16, 2, "Q"); R(4, 18, 14, 1, "R");
    P(3, 18, "o"); P(18, 18, "o");
    // 羽織と着物
    A([
      "...BBvuvBB....",
      "..BBBovoBBB...",
      ".BBBBouoBBBB..",
      ".BABBouoBBAB..",
      "BBABBooBBBABB.",
      "BAABBBBBBBAAB.",
      "AAAAAAAAAAAAA."
    ], 5, 11);
    // 後ろに長く突き出た頭
    A([
      "..XXXXX......",
      ".XvvXXXXX....",
      "XvXXXXXXXVVV.",
      "XXXXXXVVVVVVV",
      "VVVVVVVVOOVOO",
      ".VVVVVVVVxVxV",
      "..UUUUUVVVVUV",
      "......UVV11VV",
      ".......OVVVV.",
      "........OO..."
    ], 3, 2 + br);
    if (sip) { P(14, 9 + br, "V"); P(13, 8 + br, "1"); }
    // 湯呑みをすする
    const up = f >= 4 && f < 6 || f >= 20 && f < 22 ? 1 : sip ? 3 : 0;
    const y = 14 - up;
    A(["vvvv", "rqqr", "AAAA", "lqql"], 12, y);
    P(13, y, "7"); P(14, y, "7");
    A(["X", "V"], 11, y + 2); A(["X", "V"], 16, y + 2);
    R(17, y + 3, 1, 2, "B");
    if (!sip) for (let j = 0; j < 4; j++) {
      if ((j + Math.floor(f / 3)) % 4 === 3) continue;
      G(17 + (j % 2), y - 1 - j, "N");
    }
    // 姿が薄れる
    if (f >= 30 && f < 46) {
      fade = Math.sin((f - 30) * Math.PI / 16) * 0.6;
      G(19, 4, "g"); G(19, 3 + f % 3, "f"); G(2, 14 - f % 3, "g");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    fade = 0;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nurarihyon_8bit;
},
function(){
const engine_driver_8bit = (() => {
  // 蒸気機関士　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", K: "#251728", a: "#7a0e22", c: "#d92a35", d: "#f2524a", m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", u: "#f6ead8", v: "#fffaf2", A: "#1b2f6b", B: "#2c55a8", C: "#3f86d4", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", U: "#d68a64", V: "#f2b58c", X: "#ffd8b4", x: "#15101c", z: "#4a4256" };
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
    const pull = f % 24 >= 8 && f % 24 < 19;
    const d = pull ? 2 : 0;
    const lean = Math.round(Math.sin(t));
    // 運転台と窓
    R(2, 5, 13, 1, "c"); R(2, 6, 13, 1, "a");
    R(2, 7, 12, 13, "z");
    R(4, 8, 9, 8, "x");
    R(2, 17, 12, 1, "o");
    P(3, 19, "M"); P(12, 19, "M");
    // 汽笛と紐
    A([".p.", "ppn", "ovn", "ovn", "mmm"], 16, 5);
    R(17, 10, 1, 9, "M");
    L(16, 10, 16, 12 + d, "u");
    // 身を乗り出す機関士
    A([
      "..vBvBv..",
      ".BvBvBvB.",
      ".AAAAAAKK",
      ".2VVVxVV.",
      ".UVVVxVVV",
      ".V222222.",
      "..cccccc.",
      ".Bccdcc..",
      "BCCCcCC..",
      "BCoCCoC..",
      "BCCCCCC.."
    ], 5 + lean, 7);
    if (pull) P(11 + lean, 13, "a");
    // 紐を引く腕
    L(11 + lean, 16, 15, 14 + d, "C");
    A(["XV", "VU"], 15, 13 + d);
    // 白い蒸気
    if (pull) {
      const k = f % 24 - 8;
      const y = k > 4 ? 0 : 1;
      A([".OvO.", "OvvvO", ".NOO."], 14, y + 2);
      if (k > 2) A([".vO", "OvN"], 11, 2);
      if (k > 5) A(["ON"], 8, 3);
    } else {
      const k = (f + 5) % 24;
      if (k < 12) { G(17 - k / 3, 3 - k / 8, "O"); G(18 - k / 3, 3 - k / 8, "v"); G(17 - k / 3, 4 - k / 8, "N"); }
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
return engine_driver_8bit;
},
function(){
const shepherd_crook_8bit = (() => {
  // 羊飼いの曲がり杖　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#8f5230", "4": "#b97a45", "5": "#dfa868", "7": "#2f7448", "8": "#4ea455", "9": "#8fd06a", K: "#251728", b: "#b01228", c: "#d92a35", m: "#7a4a12", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2" };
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
    const tilt = Math.round(Math.sin(t * 2));
    const sw = Math.round(Math.sin(t * 2 - 1.2) * 1.4);
    // 先が下向きに開いた鉤
    A([
      "..44444..",
      ".4555553.",
      "455...353",
      "45.....43",
      "43.....43",
      "43.....33"
    ], 5 + tilt, 2);
    // 柄と革紐
    for (let y = 8; y <= 17; y++) A(["43"], 5 + (y < 13 ? tilt : 0), y);
    A(["oo"], 5 + tilt, 9);
    A(["cc", "bc", "cb"], 5 + tilt, 10);
    // 小鈴
    L(7 + tilt, 11, 13 + tilt + sw, 11, "c");
    A([
      "..c..",
      ".ppo.",
      ".pon.",
      "ppoon",
      "ooonn",
      "..m.."
    ], 11 + tilt + sw, 12);
    P(7 + tilt, 13, "b"); P(7 + tilt, 14, "b");
    // ちりんの波紋
    if (Math.abs(sw) === 1) {
      const x = sw > 0 ? 17 + tilt : 9 + tilt;
      G(x, 14, "o"); G(x + sw, 15, "o"); G(x, 16, "o");
    }
    if (f % 24 < 6) G(13 + tilt + sw, 14, "v");
    // 足元の草
    R(2, 19, 11, 1, "7");
    A(["9...8..9..8", "89.88.988.9"], 2, 17);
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
return shepherd_crook_8bit;
},
function(){
const manakin_8bit = (() => {
  // 月面歩行のマイコドリ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#65351f", "4": "#b97a45", "7": "#2f7448", "8": "#4ea455", "9": "#8fd06a", K: "#251728", b: "#b01228", c: "#d92a35", d: "#f2524a", e: "#ff8a74", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", j: "#ff9f3a", x: "#15101c", y: "#2e2838", z: "#4a4256" };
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
    const slide = f < 36;
    const x = slide ? Math.round(1 - f * 4 / 35) : Math.round(-3 + (f - 35) * 4 / 13);
    const hop = slide ? 0 : -Math.round(Math.sin((f - 35) * Math.PI / 13) * 2);
    const step = slide ? Math.floor(f / 4) % 2 : 0;
    const snap = (f >= 14 && f < 18) || (f >= 30 && f < 34);
    // 枝と葉
    R(2, 17, 18, 1, "4"); R(3, 18, 16, 1, "2");
    P(4, 19, "2");
    A(["99", "87"], 2, 15); A(["9.", "88"], 18, 15);
    // 足
    P(9 + x, 14 + hop, "j"); A(["j", "jj"], 8 + x - step, 15 + hop - step);
    P(12 + x, 14 + hop, "j"); A(["j", "jj"], 12 + x - (1 - step), 15 + hop - (1 - step));
    // 胴と尾
    A([
      "yy........",
      "LLyzzzzyy.",
      "yyzzzzzyyy",
      ".yyyyyyyyy",
      "...yyyyyyy",
      ".....yyyy."
    ], 5 + x, 8 + hop);
    // 赤い頭
    A([
      "..ccc..",
      ".cdecc.",
      "cdccvxc",
      "ccccxxc",
      "bccccc.",
      ".bbbb.."
    ], 10 + x, 4 + hop);
    A(["ooo", "nn."], 17 + x - 1, 8 + hop);
    // 翼
    if (snap) {
      A(["M....", "MM...", "zMM..", "zzMz.", ".zzzz", "..zzz"], 6 + x, 4);
      G(8 + x, 2, "p"); G(9 + x, 3, "o"); G(6 + x, 3, "o");
      if (f % 2) { G(8 + x, 1, "o"); G(11 + x, 2, "p"); G(4 + x, 3, "p"); }
    } else {
      A(["MMMMz.", ".zzzzz", "...zzz"], 7 + x, 10 + hop);
    }
    if (slide && x < 0) {
      for (let k = 0; k < 2; k++) { G(19, 11 + k * 3, "M"); if ((f + k * 2) % 4 < 2) G(20, 11 + k * 3, "N"); }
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
return manakin_8bit;
},
function(){
const punch_card_reader_8bit = (() => {
  // 穴あきカード読取機　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#8f5230", "7": "#2f7448", "9": "#8fd06a", K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", d: "#f2524a", n: "#c8861c", p: "#ffe57a", s: "#b9a794", u: "#f6ead8", v: "#fffaf2", B: "#2c55a8", D: "#6fbdf0", J: "#3a3d50", L: "#5d6278", M: "#8a90a6", N: "#b6bdd0", O: "#dde2ee", k: "#ffc870", x: "#15101c", y: "#2e2838" };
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
    const k = f % 16;
    // 灰色の本体
    R(3, 11, 16, 1, "O");
    R(2, 12, 18, 7, "M");
    R(2, 12, 18, 1, "N");
    R(3, 19, 2, 1, "J"); R(17, 19, 2, 1, "J");
    R(4, 11, 10, 1, "x");
    // 吸い込まれるカード
    const top = 2 + Math.round(k * 5 / 15);
    for (let y = top; y <= 10; y++) {
      R(5, y, 8, 1, y === top ? "v" : "u");
      const r = y - top;
      if (r % 2) for (let i = 0; i < 3; i++) if ((i * 3 + r + Math.floor(f / 16)) % 4) P(6 + i * 2 + (r % 4 === 3 ? 1 : 0), y, "3");
    }
    P(12, top, "s");
    // 給紙のカード束
    A(["uuuu", "pppp", "kkkk", "pppp", "kkkk", "nnnn"], 15, 5);
    P(16, 5, "3"); P(18, 5, "3");
    // 点滅する豆球
    R(3, 14, 11, 3, "y");
    const lit = Math.floor(f / 4) % 4;
    [["b", "d"], ["n", "p"], ["7", "9"], ["B", "D"]].forEach(([off, on], i) => {
      P(4 + i * 3, 15, i === lit ? on : off);
      if (i === lit) { P(4 + i * 3, 14, off); P(5 + i * 3, 15, off); }
    });
    A([".OO.", "OLxO", "OxLO", ".NN."], 15, 14);
    P(16 + (f % 16 < 8 ? 0 : 1), 15, "v");
    R(3, 18, 8, 1, "J");
    R(13, 18, 3, 1, k < 8 ? "c" : "a");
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
return punch_card_reader_8bit;
},
function(){
const barn_loft_8bit = (() => {
  // 干し草の納屋の中　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#3d2018", "3": "#8f5230", "4": "#b97a45", K: "#251728", n: "#c8861c", o: "#f5bc32", p: "#ffe57a", v: "#fffaf2", D: "#6fbdf0", E: "#bfe8ff", R: "#f47ca4", h: "#b9471c", j: "#ff9f3a", x: "#15101c" };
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
    // 三角屋根の板壁
    for (let y = 2; y <= 19; y++) {
      const w = y < 8 ? 3 + (y - 2) * 1.2 : 9;
      const x0 = Math.round(10.5 - w), x1 = Math.round(10.5 + w - 0.1);
      for (let x = x0; x <= x1; x++) P(x, y, x % 3 ? "1" : "x");
    }
    L(2, 8, 9, 2, "4"); L(19, 8, 12, 2, "4");
    R(9, 2, 4, 1, "4");
    R(10, 3, 2, 3, "3");
    // 窓と光の帯
    A(["33333", "3EvE3", "33333", "3DED3", "33333"], 13, 7);
    for (let y = 12; y <= 17; y++) for (let x = 15 - (y - 12); x <= 17 - (y - 12); x++) if ((x + y) % 2) P(x, y, "n");
    // 梁と柱
    R(2, 12, 18, 1, "4"); R(2, 13, 18, 1, "3");
    R(2, 9, 1, 11, "3"); R(19, 9, 1, 11, "3");
    // 黄金の干し草
    A([
      "....ppp.....pp....",
      "..ppoopp..ppoopp..",
      ".poonoooppoonooop.",
      "pooooonoooooooonoo",
      "nonnoooonnonooonnn"
    ], 2, 15);
    // 猫と揺れる尾
    for (let i = 0; i < 5; i++) {
      const x = 4 + Math.round(Math.sin(t - i * 0.5) * i * 0.35);
      P(x, 12 + i, i === 4 ? "v" : i === 2 ? "h" : "j");
    }
    const cat = [
      ".....j..j",
      ".....jjjj",
      "..hjhjxjx",
      ".jjjjjjRj",
      "jjjjjjvv."
    ];
    cat.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1]]) P(3 + i + dx, 7 + j + dy, "K");
      }
    });
    A(cat, 3, 7);
    if (f > 38 && f < 42) { P(9, 9, "h"); P(11, 9, "h"); }
    // 舞う藁くず
    for (let i = 0; i < 5; i++) {
      const p = ((f + i * 48 / 5) % 48) / 48;
      G(16 - p * 8 + Math.sin(t * 2 + i * 2) * 1.5 + (i % 2), 10 + p * 8, i % 2 ? "p" : "v");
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
return barn_loft_8bit;
}
]);
