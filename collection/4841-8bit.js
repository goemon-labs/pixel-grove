window.pixelBatch("4841-8bit",[
function(){
const mirror_house_8bit = (() => {
  // 鏡の館ミラーハウス　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#24143c", p: "#7c44b8", P: "#4c2480", w: "#fff4e4", y: "#ffd24a", r: "#e0303c", m: "#3860b8", M: "#24408c", l: "#80b8f0", s: "#d8f0ff", d: "#24104c", g: "#a8a0c0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    // 屋根と旗
    put(10, 1, "y");
    rect(11, 1, Math.sin(ph * 3) > 0 ? 4 : 3, 2, "r");
    for (let y = 3; y <= 6; y++) {
      const half = (y - 2) * 2;
      for (let x = 11 - half; x < 11 + half; x++) {
        const k = Math.floor((x - 10.5) / (y - 2) * 1.6 + 20);
        put(x, y, k % 2 ? "p" : "w");
      }
    }
    for (let x = 2; x < 20; x++) put(x, 7, ((x - 2) >> 1) % 2 ? "y" : "p");
    // 壁と三枚の鏡
    rect(3, 8, 16, 11, "p");
    rect(3, 19, 16, 1, "g");
    for (const x of [4, 9, 14]) {
      rect(x, 9, 4, 10, "m");
      rect(x, 9, 4, 3, "M");
    }
    // 重なる影が伸び縮みする
    [[4, 0], [9, 2.1], [14, 4.2]].forEach(([x, o]) => {
      const s = Math.sin(ph * 2 - o);
      const top = s > 0.3 ? 10 : s < -0.3 ? 14 : 12;
      rect(x + 1, top, 2, 2, "d");
      rect(x, top + 2, 4, 1, "d");
      rect(x + 1, top + 3, 2, Math.max(1, 16 - top), "d");
      put(x + 1, top + 1, "s");
    });
    for (const x of [8, 13]) rect(x, 9, 1, 10, "g");
    // 鏡面を走る光
    const sweep = f % 24;
    for (let y = 9; y < 19; y++) {
      for (let x = 4; x < 18; x++) {
        const d = x + (y - 9) * 0.5 - 1 - sweep;
        const i = y * S + x;
        if (d >= 0 && d < 1.5 && (g[i] === "m" || g[i] === "M")) g[i] = "l";
      }
    }
    // 柱の電球
    for (let k = 0; k < 3; k++) for (const x of [3, 18]) put(x, 10 + k * 3, (k + (f >> 2)) % 3 === 0 ? "y" : "w");
    if (f % 24 < 12) spark(5, 10, f % 12 < 6 ? 1 : 0, "s");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mirror_house_8bit;
},
function(){
const lint_remover_8bit = (() => {
  // 毛玉取り機　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#14283c", t: "#28a8a0", T: "#14746c", l: "#78dcc8", w: "#ffffff", m: "#c0c8d8", M: "#78809c", g: "#d4f0ff", G: "#90c8ec", r: "#e8404c", R: "#a01c30", h: "#ff8070", p: "#ff78b0", u: "#4890e8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const mv = Math.round(Math.sin(ph) * 2);
    // 毛糸の布
    rect(3, 16, 16, 4, "t");
    rect(2, 17, 18, 2, "t");
    for (let y = 16; y <= 19; y++) {
      for (let x = 3; x <= 18; x++) {
        if (x % 3 === 0) put(x, y, "T");
        else if ((x + y) % 3 === 0) put(x, y, "l");
      }
    }
    for (const x of [3, 5, 16, 18]) if (Math.abs(x - 9 - mv) > 5) put(x, 15, "l");
    const X = mv;
    // 刃網のある丸い頭
    ell(8.5 + X, 14.5, 4.6, 2.6, "M");
    ell(8.5 + X, 14, 3.8, 1.8, "m");
    for (let x = 5; x <= 12; x++) for (let y = 13; y <= 15; y++) if ((x + y + (f >> 1)) % 3 === 0) put(x + X, y, "w");
    // 透明な室と舞う毛玉
    rect(6 + X, 8, 6, 5, "g");
    rect(11 + X, 9, 1, 4, "G");
    [[0, "p"], [2.1, "u"], [4.2, "t"]].forEach(([o, c]) => {
      const a = o + ph * 4;
      put(8.5 + X + Math.cos(a) * 1.8, 10.5 + Math.sin(a) * 1.6, c);
    });
    put(6 + X, 9, "w"); put(6 + X, 10, "w");
    // 本体と持ち手
    line(7 + X, 6, 12 + X, 5, "r"); line(6 + X, 7, 12 + X, 6, "r");
    rect(11 + X, 4, 4, 4, "r");
    line(13 + X, 4, 16 + X, 2, "r"); line(14 + X, 5, 17 + X, 3, "r"); line(14 + X, 6, 17 + X, 4, "R");
    line(9 + X, 5, 15 + X, 2, "h");
    put(12 + X, 5, "w"); put(12 + X, 6, "u");
    // 吸い込まれる毛玉
    for (let k = 0; k < 3; k++) {
      const u = (f / 12 + k / 3) % 1;
      if (u < 0.8) dot(9 + mv + (k - 1) * 6 * (1 - u), 17 - u * 4, "l");
    }
    for (let k = 0; k < 2; k++) if ((f + k * 6) % 12 < 8) { dot(17 + Math.round(mv / 2), 9 + k * 3, "M"); dot(18 + Math.round(mv / 2), 9 + k * 3, "M"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return lint_remover_8bit;
},
function(){
const hiyashi_ame_8bit = (() => {
  // 冷やし飴　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#3c2010", g: "#d8f0ff", G: "#88c4ec", w: "#ffffff", a: "#f8a820", A: "#d87010", l: "#ffd050", i: "#fff0b0", t: "#e0b878", T: "#a87840", y: "#ffd24a", u: "#48a0e8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const bob = Math.sin(ph * 2) > 0.3 ? 1 : 0;
    // 持ち手
    rect(14, 9, 3, 2, "g"); rect(16, 10, 2, 7, "G"); rect(14, 16, 3, 2, "g");
    // ジョッキと飴色の液
    rect(4, 6, 11, 14, "g");
    rect(14, 7, 1, 12, "G");
    rect(5, 9, 9, 9, "a");
    rect(11, 10, 3, 8, "A");
    for (let x = 5; x < 14; x++) put(x, 9 - (Math.sin(x * 0.9 + ph * 2) > 0.7 ? 1 : 0), "l");
    // 大きな氷
    const ice = (x, y) => {
      rect(x, y, 4, 4, "l");
      rect(x, y, 3, 1, "i"); rect(x, y, 1, 3, "i");
      put(x + 1, y + 1, "w");
      put(x + 3, y + 3, "a");
    };
    ice(9, 12 - bob);
    ice(5, 8 + bob);
    for (let k = 0; k < 3; k++) {
      const u = (f / 24 + k / 3) % 1;
      put(6 + k * 3, 17 - u * 7, "l");
    }
    // 飲み口と反射
    rect(4, 6, 11, 1, "w");
    rect(5, 7, 9, 1, "l");
    rect(5, 10, 1, 6, "i");
    // 水滴
    for (const [x, o, y0] of [[7, 0.1, 10], [13, 0.55, 9], [4, 0.8, 11]]) {
      const u = (f / 48 + o) % 1;
      const y = y0 + Math.round(u * u * (18 - y0));
      put(x, y, "w"); put(x, y + 1, "u");
    }
    // 生姜
    paint([".tt..", "tttt.", "tTtttt", ".ttTt"], 14, 16);
    // 氷の鳴る光
    if (f % 24 < 8) spark(3, 3, f % 4 < 2 ? 1 : 0, "y");
    if (f % 24 > 10 && f % 24 < 18) spark(16, 4, 1, "u");
    dot(7, 2, "T"); dot(8, 3, "T"); dot(10, 1, "T"); dot(10, 2, "T"); dot(13, 2, "T"); dot(12, 3, "T");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hiyashi_ame_8bit;
},
function(){
const fairy_light_jar_8bit = (() => {
  // 電飾の光る瓶　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2a1c30", g: "#b8e4fc", w: "#ffffff", d: "#1c2458", D: "#34184c", c: "#a86030", C: "#6c3818", t: "#e0a060", n: "#b4641c", y: "#ffd24a", l: "#fff6a8", s: "#c8a040" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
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
    ell(10.5, 12.5, 8, 7.4, "g");
    rect(7, 4, 8, 3, "g");
    ell(10.5, 12.5, 6.9, 6.4, "d");
    ell(11.5, 14.5, 5, 4, "D");
    rect(8, 5, 6, 2, "d");
    // 銅線
    const wire = [[10, 6], [9, 8], [6, 10], [13, 9], [15, 12], [11, 12], [6, 13], [9, 15], [14, 15], [12, 18], [7, 16]];
    for (let k = 0; k < wire.length - 1; k++) line(wire[k][0], wire[k][1], wire[k + 1][0], wire[k + 1][1], "n");
    // 順に点滅する灯り
    [[9, 8], [6, 10], [13, 9], [15, 12], [11, 12], [6, 13], [9, 15], [14, 15], [12, 18], [8, 17]].forEach(([x, y], k) => {
      const v = (f - k * 5 + 96) % 24;
      if (v < 9) {
        put(x, y, "l");
        for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) put(x + a, y + b, "y");
      } else put(x, y, v < 13 ? "y" : "s");
    });
    put(4, 10, "w"); put(4, 11, "w"); put(5, 9, "w"); put(4, 12, "g");
    // 首と木の蓋
    rect(6, 5, 10, 1, "g");
    rect(7, 2, 8, 3, "c");
    rect(7, 2, 8, 1, "t");
    rect(7, 4, 8, 1, "C");
    put(5, 5, "C"); put(4, 4, "C"); put(3, 4, "y"); put(3, 5, "s");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return fairy_light_jar_8bit;
},
function(){
const discus_throw_8bit = (() => {
  // 円盤投げの円盤　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241c2c", m: "#c4ccdc", M: "#848ca8", d: "#545a74", b: "#b06c34", B: "#7c4420", t: "#dc9c58", r: "#e0303c", u: "#4888e0", y: "#ffd24a", w: "#ffffff", s: "#98a4c0", a: "#68b8f0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const x = 11 + Math.round(2 * Math.sin(ph)), y = 10 - Math.round(3 * Math.cos(ph));
    // 側面と金属の輪
    ell(x - 0.5, y + 1.5, 7.2, 4.2, "d");
    ell(x - 0.5, y, 7.2, 4.2, "m");
    ell(x - 0.5, y, 5.6, 3, "b");
    // 回る木目
    const rot = f / 24 * Math.PI * 2;
    for (let k = 0; k < 6; k++) {
      const a = rot + k * Math.PI / 3;
      put(x - 0.5 + Math.cos(a) * 4, y + Math.sin(a) * 2.2, k % 2 ? "B" : "t");
    }
    put(x - 0.5 + Math.cos(rot) * 4.4, y + Math.sin(rot) * 2.4, "r");
    put(x - 0.5 - Math.cos(rot) * 4.4, y - Math.sin(rot) * 2.4, "u");
    // 中心の金具
    rect(x - 2, y - 1, 4, 3, "m");
    rect(x - 1, y, 2, 1, "y");
    put(x - 2, y - 1, "w");
    rect(x + 1, y + 1, 1, 1, "M");
    // 弧の風の線
    for (let n = 1; n < 12; n++) {
      const p = ph - n * 0.17;
      const X = 11 + 2 * Math.sin(p), Y = 10 - 3 * Math.cos(p);
      const c = n < 4 ? "a" : n < 8 ? "s" : "M";
      if (n % 4 !== 0) dot(X - 6, Y + 6, c);
      if (n % 4 !== 2) dot(X + 1, Y + 7, c);
    }
    if (f % 16 < 8) spark(x - 6, y - 3, f % 8 < 4 ? 1 : 0, "w");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return discus_throw_8bit;
},
function(){
const sifaka_8bit = (() => {
  // 横跳びシファカ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241418", w: "#ffffff", W: "#f4e4c8", t: "#d4b890", b: "#8c4820", B: "#5c2c14", f: "#3c3038", y: "#ffd24a", d: "#b89870" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const hop = Math.abs(Math.sin(ph * 2));
    const X = Math.round(2 * Math.sin(ph));
    const lift = Math.round(hop * 2);
    const dir = Math.cos(ph) >= 0 ? 1 : -1;
    const x = 10 + X, y = 3 - lift;
    const sq = hop < 0.3 ? 1 : 0;
    // 尾
    const m = dx => (dir > 0 ? x + dx : x + 1 - dx);
    const lag = Math.round(Math.sin(ph * 4 - 1));
    line(m(-2), y + 13, m(-5), y + 15, "W");
    line(m(-5), y + 15, m(-7), y + 13, "w");
    line(m(-7), y + 13, m(-7), y + 11 - lag, "w");
    // 曲げた脚
    for (const [s, ox] of [[-1, x], [1, x + 1]]) {
      const fy = 19 - (s === dir && hop > 0.5 ? 1 : 0) - (hop > 0.8 ? 1 : 0);
      line(ox + s, y + 13, ox + s * 4, y + 14 + sq, "w");
      line(ox + s, y + 14, ox + s * 3, y + 15, "W");
      line(ox + s * 4, y + 14 + sq, ox + s * 2, fy, "W");
      rect(ox + (s < 0 ? -4 : 2), fy, 3, 1, "f");
    }
    // 斜めに上げた両腕
    const wave = Math.round(Math.sin(ph * 4));
    for (const [s, ox] of [[-1, x], [1, x + 1]]) {
      const hy = y + 4 + sq + s * wave;
      line(ox + s * 2, y + 10, ox + s * 5, y + 9, "w");
      line(ox + s * 2, y + 11, ox + s * 4, y + 10, "W");
      line(ox + s * 5, y + 9, ox + s * 6, hy + 1, "w");
      rect(ox + s * 6 - (s < 0 ? 1 : 0), hy - 1, 2, 2, "f");
    }
    // 胴
    rect(x - 1, y + 9 + sq, 4, 6 - sq, "w");
    rect(x - 2, y + 11, 6, 3, "w");
    rect(x - 1, y + 14, 4, 1, "W");
    rect(x, y + 11, 2, 2, "W");
    // 頭
    put(x - 3, y + 2 + sq, "w"); put(x + 4, y + 2 + sq, "w");
    put(x - 3, y + 3 + sq, "f"); put(x + 4, y + 3 + sq, "f");
    rect(x - 2, y + 3 + sq, 6, 6, "w");
    rect(x - 1, y + 2 + sq, 4, 1, "w");
    rect(x - 1, y + 1 + sq, 4, 2, "b");
    rect(x - 2, y + 3 + sq, 6, 1, "b");
    rect(x - 1, y + 4 + sq, 4, 5, "f");
    put(x - 2, y + 5 + sq, "f"); put(x + 3, y + 5 + sq, "f");
    put(x + (dir > 0 ? 1 : 0), y + 4 + sq, "b");
    for (const ex of [x - 1, x + 2]) { put(ex, y + 5 + sq, "y"); put(ex, y + 6 + sq, "y"); }
    rect(x, y + 7 + sq, 2, 1, "B");
    rect(x, y + 8 + sq, 2, 1, "K");
    // 舞う毛と土ぼこり
    for (let k = 0; k < 3; k++) {
      const u = (f / 12 + k / 3) % 1;
      if (u < 0.7) dot(x - dir * (6 + u * 3), y + 4 + k * 3 - u * 2, "d");
    }
    if (hop < 0.35) for (const s of [-1, 1]) { dot(x + s * 7, 20, "d"); dot(x + s * 8, 19, "t"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sifaka_8bit;
},
function(){
const nagamochi_chest_8bit = (() => {
  // 長持　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241418", b: "#a8602c", B: "#784018", d: "#4c2410", k: "#3c4058", m: "#848ca8", y: "#ffd24a", n: "#c8881c", r: "#e0303c", p: "#8c48c0", g: "#20988c", w: "#fff4b0", x: "#1c0c10" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, c);
    if (r > 0) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const u = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    const open = Math.round(u * u * (3 - 2 * u) * 4);
    const creak = f > 6 && f < 18 ? f % 2 : 0;
    // 中の錦
    if (open > 0) {
      rect(3, 11 - open, 16, open + 1, "x");
      const h = Math.min(open, 3);
      for (let y = 11 - h; y <= 11; y++) {
        for (let x = 4; x <= 17; x++) {
          put(x, y, (x + y) % 3 === 0 && x % 2 === 0 ? "w" : x < 9 ? "r" : x < 14 ? "p" : "g");
        }
      }
    }
    // 蓋
    const ly = 8 - open + creak;
    rect(3, ly, 16, 1, "b");
    rect(2, ly + 1, 18, 2, "b");
    rect(2, ly + 3, 18, 1, "d");
    for (const x of [4, 10, 16]) { rect(x, ly, 2, 3, "k"); put(x, ly + 1, "m"); }
    // 箱
    rect(3, 12, 16, 6, "B");
    rect(3, 14, 16, 1, "b");
    for (const x of [3, 17]) rect(x, 12, 2, 6, "k");
    for (const x of [6, 15]) rect(x, 12, 1, 6, "k");
    rect(9, 12, 4, 4, "m");
    rect(10, 13, 2, 2, "y");
    rect(10, 14, 2, 2, "x");
    for (const q of [[4, 13], [17, 13], [4, 16], [17, 16]]) put(q[0], q[1], "m");
    // 担ぎ棒
    rect(3, 19, 16, 1, "b");
    put(2, 19, "y"); put(19, 19, "y");
    rect(4, 18, 2, 1, "k"); rect(16, 18, 2, 1, "k");
    if (open > 1) {
      for (let k = 0; k < 3; k++) {
        const v = (f + k * 4) % 12;
        spark(5 + k * 6, Math.max(2, ly - 1 - (v >> 2)), v < 6 ? 1 : 0, "y");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return nagamochi_chest_8bit;
},
function(){
const led_bulletin_8bit = (() => {
  // 電光掲示板　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#14162c", m: "#a8b0c4", M: "#687090", d: "#383c58", x: "#0c0c1c", q: "#282844", o: "#ffb020", y: "#ffe060", g: "#48d058", G: "#1c7c38", u: "#3870d0", r: "#ff7020", R: "#8c3c14" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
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
    // 太陽電池
    rect(6, 2, 10, 1, "u");
    rect(5, 3, 12, 1, "u");
    for (let x = 7; x < 16; x += 3) rect(x, 2, 1, 2, "d");
    rect(10, 4, 2, 2, "M");
    // 支柱
    rect(10, 16, 2, 4, "m");
    rect(11, 16, 1, 4, "M");
    rect(7, 19, 8, 1, "M");
    // 筐体と表示面
    rect(2, 6, 18, 11, "M");
    rect(2, 6, 18, 1, "m");
    rect(3, 7, 16, 9, "x");
    // 左へ流れる矢印と雨雲
    const art = [
      "....o..............",
      "....oo.......gg....",
      "oooooyo....ggggg...",
      "oooooyyo..ggggggg..",
      "oooooyo..ggggggggg.",
      "....oo....ggggggg..",
      "....o..............",
      "...........G..G..G.",
      "..........G..G..G.."
    ];
    const scroll = Math.round(f / 48 * 20);
    for (let y = 0; y < 9; y++) {
      for (let x = 0; x < 16; x++) {
        const c = art[y][(x + scroll) % 20] || ".";
        put(3 + x, 7 + y, c === "." ? ((x + y) % 2 ? "x" : "q") : c);
      }
    }
    // 両端の注意灯
    const on = f % 12 < 6;
    rect(2, 3, 2, 2, on ? "r" : "R");
    rect(18, 3, 2, 2, on ? "R" : "r");
    put(2, 5, "d"); put(19, 5, "d");
    if (on) put(2, 3, "y"); else put(19, 3, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return led_bulletin_8bit;
},
function(){
const throne_hall_carpet_8bit = (() => {
  // 赤絨毯の王座の間　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#1c1428", g: "#8890ac", G: "#6c7490", f: "#545a78", F: "#787c94", w: "#f4f4fc", s: "#b8c0d8", r: "#d02434", R: "#8c1028", h: "#f85860", y: "#ffd24a", n: "#c08018", u: "#70b8f8", U: "#c8e8ff", o: "#ff8c20" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    // 壁と床
    rect(2, 2, 18, 12, "G");
    for (let y = 4; y < 14; y += 3) rect(2, y, 18, 1, "f");
    for (let y = 14; y <= 19; y++) for (let x = 2; x <= 19; x++) put(x, y, (x + y) % 2 ? "g" : "F");
    rect(2, 2, 18, 1, "n");
    // 中央の窓と差す光
    rect(9, 3, 4, 6, "u");
    rect(8, 4, 6, 5, "u");
    rect(10, 3, 1, 6, "f");
    put(9, 4, "U"); put(9, 5, "U");
    const wide = Math.sin(ph) > 0 ? 1 : 0;
    for (let y = 10; y <= 17; y++) {
      for (const x of [9 - (y - 9) * 0.6 - wide, 13 + (y - 9) * 0.6 + wide]) if ((y + wide) % 2 === 0) put(x, y, "s");
    }
    // 垂れ幕
    for (const x of [5, 15]) {
      for (let y = 3; y <= 10; y++) {
        const d = y > 6 && Math.sin(y * 0.7 - ph * 2 + x) > 0.6 ? 1 : 0;
        rect(x + d, y, 2, 1, "r");
        put(x + d + (x < 10 ? 0 : 1), y, "R");
      }
      put(x, 5, "y"); put(x + 1, 5, "y");
    }
    // 柱
    for (const x of [2, 18]) {
      rect(x, 3, 2, 14, "w");
      rect(x + 1, 3, 1, 14, "s");
      rect(x, 3, 2, 1, "y"); rect(x, 17, 2, 1, "n");
    }
    // 金の王座
    rect(8, 9, 6, 5, "y");
    rect(10, 8, 2, 1, "y");
    rect(9, 10, 4, 3, "r");
    put(9, 10, "h"); put(10, 8, "h"); put(11, 8, "h");
    rect(7, 11, 1, 3, "n"); rect(14, 11, 1, 3, "n");
    rect(9, 13, 4, 1, "R");
    // 段と深紅の絨毯
    rect(7, 14, 8, 1, "w");
    for (let y = 14; y <= 19; y++) {
      const half = 2 + Math.floor((y - 14) * 0.8);
      rect(11 - half, y, half * 2, 1, "r");
      put(11 - half, y, "y"); put(10 + half, y, "n");
      if (y > 14) rect(10, y, 2, 1, "h");
    }
    // 燭台
    for (const [x, y] of [[4, 15], [17, 15], [7, 10], [14, 10]]) {
      const fl = (f + x) % 6;
      put(x, y, "w"); put(x, y + 1, "n");
      if (y > 12) { put(x, y + 2, "n"); put(x, y - 1, "o"); put(x + (fl < 2 ? 0 : fl < 4 ? -1 : 1), y - 2, "y"); }
      else put(x, y - 1, fl < 3 ? "y" : "o");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return throne_hall_carpet_8bit;
},
function(){
const sea_stack_8bit = (() => {
  // 海に立つ奇岩　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#1c1420", b: "#6c3c24", B: "#482418", t: "#94582c", d: "#2c1410", g: "#2c8c3c", G: "#58c048", l: "#a0e868", u: "#2860c0", U: "#4898e8", c: "#90d0ff", w: "#ffffff", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const has = (x, y) => x >= 0 && y >= 0 && x < S && y < S && g[y * S + x];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y * S + x];
        if (!c && (has(x - 1, y) || has(x + 1, y) || has(x, y - 1) || has(x, y + 1))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    // 岩
    paint([
      "...tbbbB..",
      "..tbbbBB..",
      "..ttbbBd..",
      ".tbbdbBB..",
      ".ttbbdBBB.",
      "..tbbbdBB.",
      ".tbbbbBBd.",
      "ttbdbbBBBd",
      "tbbbdbBdBB",
      "tbbbbdBBBB"
    ], 6, 7);
    // 頂の緑
    ell(8.5, 6, 2.6, 2, "g");
    ell(13, 6, 2.6, 2, "g");
    ell(11, 4, 3, 2.4, "g");
    ell(10, 3.5, 2, 1.3, "G");
    put(9, 3, "l"); put(12, 3, "l"); put(8, 5, "G"); put(13, 5, "G");
    put(8, 8, "g"); put(14, 8, "g"); put(14, 9, "g");
    // 荒波
    for (let x = 2; x <= 19; x++) {
      const top = Math.round(16.4 + Math.sin(x * 0.7 - ph * 3) * 0.9);
      for (let y = top; y <= 19; y++) {
        put(x, y, y === top ? "c" : (x + y * 3 + (f >> 2)) % 7 < 2 ? "U" : "u");
      }
    }
    // 根元で砕ける白波
    const surge = (Math.sin(ph * 3) + 1) / 2;
    for (const [x, d] of [[6, -1], [15, 1]]) {
      ell(x, 16.5, 1.4 + surge, 0.8 + surge, "w");
      for (let k = 0; k < 2; k++) {
        const u = (f / 16 + k / 2 + (d > 0 ? 0.3 : 0)) % 1;
        dot(x + d * (k + u * 2), 15 - Math.sin(u * Math.PI) * (2 + k), u < 0.5 ? "w" : "c");
      }
    }
    rect(9, 17, 3, 1, "w");
    // 周回する海鳥
    for (let k = 0; k < 2; k++) {
      const a = ph + k * Math.PI;
      const x = Math.round(10.5 + Math.cos(a) * 7), y = Math.round(7 + Math.sin(a) * 3.5 + k);
      const up = (f + k * 3) % 12 < 6 ? -1 : 1;
      dot(x, y, "w");
      for (const s of [-1, 1]) { dot(x + s, y, "w"); dot(x + s * 2, y + up, "w"); }
      dot(x, y + 1, "y");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sea_stack_8bit;
}
]);
