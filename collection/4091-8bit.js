window.pixelBatch("4091-8bit",[
function(){
const handpan_drum_8bit = (() => {
  // ハンドパン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#2a3a3a", g: "#4a5c4e", h: "#6f7f5c", i: "#9a9a62", j: "#c8b874", k: "#efe2a0", q: "#63d8d0", r: "#b6fff0", o: "#ffcb3d", p: "#fff09a", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    ell(10.5, 13.5, 8.6, 5.7, "f");
    ell(10.5, 12.5, 8.6, 5.7, "g");
    ell(10.5, 11.5, 8.6, 5.4, "j");
    ell(10.5, 11.7, 7.7, 4.6, (x, y) => x + y < 20 ? "i" : "h");
    const notes = [[10, 14], [6, 13], [4, 10], [7, 8], [13, 8], [15, 10], [14, 13]];
    const step = Math.floor(f / 6) % 8;
    const order = [0, 3, 5, 1, 6, 2, 4];
    const lit = step === 7 ? -1 : order[step];
    notes.forEach(([x, y], k) => {
      const on = k === lit;
      put(x, y, on ? "p" : "f"); put(x + 1, y, on ? "w" : "f");
      put(x, y + 1, on ? "o" : "k"); put(x + 1, y + 1, on ? "o" : "k");
    });
    paint(step === 7 ? [".pp.", "pwpo", ".oo."] : [".kk.", "kjih", ".hg."], 9, 10);
    // 同心円の響き
    const u = (f % 6) / 6;
    const [sx, sy] = lit < 0 ? [10, 11] : notes[lit];
    const rx = u < 0.5 ? 2.2 : 3.4, ry = u < 0.5 ? 1.5 : 2.4;
    for (let a = 0.3; a < 6.5; a += 0.52) fx(sx + 0.5 + Math.cos(a) * rx, sy + Math.sin(a) * ry, u < 0.5 ? "r" : "q");
    // 上へ広がる音
    for (let k = 0; k < 2; k++) {
      const v = (f / 24 + k / 2) % 1;
      const w = Math.round(2 + v * 5), y = Math.round(4 - v * 2);
      const c = v < 0.5 ? "r" : "q";
      for (let x = 11 - w; x <= 10 + w; x++) if (v < 0.6 || x % 2) fx(x, y + (x < 11 - w + 2 || x > 10 + w - 2 ? 1 : 0), c);
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return handpan_drum_8bit;
},
function(){
const hurdy_gurdy_8bit = (() => {
  // ハーディ・ガーディ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#5a2a10", g: "#8a4514", h: "#b9661c", i: "#e08f2c", j: "#ffbe58", q: "#3c2a30", r: "#6b4c48", v: "#fff3dc", V: "#e3cbb0", s: "#8a93a8", t: "#c9d0de", o: "#ffcb3d", p: "#fff09a", n: "#cf8d1e", c: "#d02432", d: "#ec3d3c", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    // 糸倉の渦巻き
    paint([".ij.", "igfj", "hfig", ".hgg"], 2, 8);
    put(5, 8, "v"); put(4, 15, "v");
    box(4, 12, 3, 2, "g");
    // くびれた胴
    ell(8, 13.5, 3.2, 4, "h");
    ell(13, 13.5, 4.6, 5.6, "h");
    box(7, 11, 5, 6, "h");
    ell(8, 13, 2.3, 3, "i");
    ell(13, 13, 3.6, 4.6, "i");
    box(8, 12, 5, 4, "i");
    put(9, 17, "f"); put(10, 18, "f"); put(14, 17, "f"); put(13, 18, "f");
    // 弦と緒止め
    box(5, 13, 12, 1, "V");
    box(15, 12, 2, 3, "q");
    // 鍵の箱と順に押される鍵
    const press = Math.floor(f / 4) % 6;
    const seq = [0, 2, 4, 1, 3, 1];
    box(6, 9, 9, 1, "j");
    box(6, 10, 9, 2, "g");
    box(7, 10, 7, 1, "f");
    for (let k = 0; k < 4; k++) {
      const d = k === seq[press] % 4 ? 1 : 0;
      put(7 + k * 2, 12 - d, d ? "o" : "r");
      put(7 + k * 2, 13 - d, d ? "p" : "v");
    }
    // 回るハンドル
    const a = ph * 2;
    const ex = Math.round(18 + Math.cos(a) * 0.9), ey = Math.round(13 + Math.sin(a) * 4);
    put(17, 13, "t");
    line(17, 13, ex, ey, "t");
    paint(["wd", "cc"], ex - 1, ey - (Math.sin(a) > 0 ? 0 : 1));
    // 漂う音符
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      const x = Math.round(5 + k * 5 + u * 2), y = Math.round(6 - u * 4);
      const c = k === 1 ? "d" : "o";
      if (u > 0.9) { fx(x, y, "p"); continue; }
      fx(x, y + 2, c); fx(x - 1, y + 2, c); fx(x, y + 1, c); fx(x, y, c); fx(x + 1, y, c);
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return hurdy_gurdy_8bit;
},
function(){
const instant_camera_8bit = (() => {
  // インスタントカメラ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#5f88a0", h: "#86b0c4", i: "#b0d2de", f: "#3f6078", s: "#d5d8e4", t: "#eef0f6", q: "#1c2a48", r: "#2f4a78", u: "#6fb0e8", x: "#44b868", y: "#8a5ad0", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", o: "#ffcb3d", p: "#fff09a", v: "#fff3dc", V: "#e3cbb0", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = (f / N + 0.55) % 1;
    const out = t < 0.14 ? 0 : t < 0.52 ? (t - 0.14) / 0.38 : t < 0.8 ? 1 : 1 - (t - 0.8) / 0.2;
    const flash = t < 0.1;
    const down = t > 0.02 && t < 0.14 ? 1 : 0;
    box(13, 2 + down, 3, 1, "e");
    box(13, 3, 3, 1, "c");
    box(3, 4, 16, 10, (x, y) => (y === 4 || y === 13) && (x === 3 || x === 18) ? "" : y === 4 ? "w" : y < 9 ? (x > 16 ? "s" : "t") : x > 16 || y > 12 ? "g" : "h");
    // 閃光窓とファインダー
    box(4, 5, 3, 2, flash ? "w" : "p");
    box(15, 5, 3, 2, "q"); put(15, 5, "u");
    // 虹色の帯
    ["d", "o", "x", "u"].forEach((c, k) => box(9 + k, 11, 1, 3, c));
    // レンズ
    ell(10.5, 8.5, 4.1, 4.1, "t");
    ell(10.5, 8.5, 3.1, 3.1, "f");
    ell(10.5, 8.5, 2.2, 2.2, "q");
    put(9, 7, "w"); put(12, 10, "u"); put(11, 9, "K");
    // 排出口と写真
    box(5, 14, 12, 1, "q");
    const hh = Math.round(out * 5);
    const photo = ["vvvvvvvvvV", "vuuuuupuvV", "vuuruuuuvV", "vxrrrxxxvV", "vvvvvvvvvV"];
    for (let j = 0; j < hh; j++) paint([photo[5 - hh + j]], 6, 15 + j);
    if (flash) {
      spark(4, 4, "w", "p");
      fx(2, 2, "p"); fx(6, 2, "p"); fx(2, 6, "p");
    } else if (t > 0.6 && t < 0.72) spark(17, 16, "w", t < 0.63 || t > 0.69 ? "" : "p");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return instant_camera_8bit;
},
function(){
const floppy_disk_8bit = (() => {
  // フロッピーディスク　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#14286e", g: "#2142a8", h: "#3367d6", i: "#5c95f0", j: "#9cc4ff", s: "#6b7288", t: "#a7aec2", u: "#d3d8e6", q: "#2a2438", v: "#fff3dc", V: "#e3cbb0", d: "#ec3d3c", e: "#ff7a5c", o: "#ffcb3d", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = f / N;
    const bob = Math.round(Math.sin(t * Math.PI * 4));
    const open = t < 0.15 ? 0 : t < 0.38 ? (t - 0.15) / 0.23 : t < 0.65 ? 1 : t < 0.88 ? 1 - (t - 0.65) / 0.23 : 0;
    const slide = Math.round(open * open * (3 - 2 * open) * 4);
    const Y = 3 + bob;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (x + (2 - y) > 14) continue;
      put(3 + x, Y + y, y === 0 ? "j" : x === 0 ? "i" : x >= 14 || y === 15 ? "g" : "h");
    }
    box(6, Y + 1, 11, 6, "g");
    box(7, Y + 2, 4, 4, "q");
    // 横にすべる銀の金具
    const x0 = 6 + slide;
    box(x0, Y + 1, 7, 6, (x, y) => y === Y + 1 ? "u" : x === x0 + 6 ? "s" : "t");
    box(x0 + 4, Y + 2, 2, 4, "q");
    put(x0 + 1, Y + 3, "u"); put(x0 + 1, Y + 4, "u");
    // 白いラベル
    box(5, Y + 9, 12, 7, (x, y) => y === Y + 9 ? "e" : y === Y + 10 ? "d" : x > 15 ? "V" : "v");
    box(6, Y + 12, 10, 1, "j");
    box(6, Y + 14, 10, 1, "j");
    // 走る光沢
    const gl = (t * 2 % 1) * 40 - 8;
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      const d = x + y * 0.7 - gl;
      if (d < 0 || d >= 2 || x + (2 - y) > 14) continue;
      put(3 + x, Y + y, y >= 9 && x >= 2 && x < 14 ? "w" : y < 7 && 3 + x >= x0 && 3 + x < x0 + 7 ? "w" : "j");
    }
    if (t > 0.38 && t < 0.56) spark(x0 + 1, Y + 1, "w", t < 0.42 || t > 0.52 ? "" : "o");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return floppy_disk_8bit;
},
function(){
const jade_rough_8bit = (() => {
  // 翡翠の原石　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#0b4a36", g: "#127550", h: "#20a26c", i: "#52cc8c", j: "#a4ecc0", q: "#4e4a5c", r: "#76727e", s: "#9e9aa2", t: "#c6c2c4", u: "#e6e2de", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N;
    paint([
      "......uutt........",
      "....uuuttttt......",
      "...uuuqiiiiuts....",
      "..uuuqjjiiihqss...",
      ".uutqjjiiihhhqss..",
      ".utqhjiihhhhggqs..",
      "uttqhhhhhhhggggrr.",
      "ttsqhhhhhhggggfqr.",
      "ttsqgghhhgggffqrrr",
      "tsssqgggggfffqsrrr",
      "sssssqffffffqsrrr.",
      "rsrsssqqqqqqssrr..",
      ".rrssssssssssrqq..",
      "..rrrrsssssqqq....",
      "....rrrrqqqq......"
    ], 2, 3);
    // 緑の面を横切る柔らかな光
    const g0 = T * 32 - 4;
    for (let y = 5; y <= 13; y++) for (let x = 6; x <= 15; x++) {
      const d = x + y * 0.55 - g0;
      const c = g[y][x];
      if (d < 0 || d >= 3 || "fghij".indexOf(c) < 0 || !c) continue;
      put(x, y, d >= 1 && d < 2 ? "j" : "i");
    }
    put(9, 7, "w"); put(10, 6, "w");
    // 欠け片
    paint(["ji.", "hhg", ".gg"], 16, 16);
    paint([".uu", "sss"], 3, 18);
    for (const [x, y, o] of [[8, 6, 0], [14, 10, 0.33], [8, 12, 0.66]]) {
      const u = (T * 2 + o) % 1;
      if (u < 0.3) spark(x, y, "w", u < 0.08 || u > 0.22 ? "" : "j");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return jade_rough_8bit;
},
function(){
const marble_block_8bit = (() => {
  // 大理石ブロック　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#6c7088", g: "#9296ac", h: "#b9bccb", i: "#d8dae4", j: "#eef0f5", p: "#fff09a", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N;
    const g0 = T * 44 - 8;
    const lift = (x, y, c, up) => { const d = x + y - g0; return d >= 0 && d < 3 ? up : c; };
    // 上面・左面・右面
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const dx = x < 11 ? 10.5 - x : x - 10.5;
        const topEdge = 2 + Math.floor(dx / 2);
        const mid = 11 - Math.floor(dx / 2);
        const bot = 19 - Math.floor(dx / 2);
        if (y < topEdge || y > bot) continue;
        if (y <= mid) put(x, y, lift(x, y, y === mid ? "w" : "j", "w"));
        else if (x < 11) put(x, y, lift(x, y, "h", "j"));
        else put(x, y, lift(x, y, "g", "i"));
      }
    }
    // 流れ模様
    for (const [x, y] of [[6, 6], [7, 6], [8, 7], [9, 7], [10, 6], [11, 5], [12, 5], [12, 8], [13, 8], [14, 9]]) put(x, y, "h");
    for (const [x, y] of [[3, 10], [4, 11], [4, 12], [5, 13], [6, 13], [7, 14], [7, 15], [8, 16], [6, 14]]) put(x, y, "g");
    for (const [x, y] of [[12, 16], [13, 15], [14, 15], [15, 13], [16, 12], [17, 12], [18, 9], [15, 14]]) put(x, y, "f");
    box(10, 12, 1, 8, "i");
    // 欠けた角
    g[7][19] = ""; g[6][19] = ""; put(18, 7, "g"); put(17, 7, "h"); put(18, 8, "h");
    g[15][2] = ""; put(3, 14, "f"); put(3, 15, "f");
    paint(["jh"], 16, 19);
    for (const [x, y, o] of [[10, 11, 0], [4, 7, 0.4], [14, 5, 0.68]]) {
      const u = (T - o + 1 - 0.34) % 1;
      if (u < 0.22) spark(x, y, "w", u < 0.05 || u > 0.15 ? "" : "p");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return marble_block_8bit;
},
function(){
const login_bonus_calendar_8bit = (() => {
  // ログインボーナス表　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#2a3060", v: "#fff3dc", V: "#e3cbb0", i: "#46c8f0", j: "#b6f0ff", q: "#1c8ab8", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = (f / N + 0.62) % 1;
    box(2, 4, 18, 16, (x, y) => x === 2 || y === 4 ? "p" : x === 19 || y === 19 ? "m" : "n");
    box(3, 6, 16, 13, "f");
    // 赤い見出し帯
    box(4, 2, 14, 1, "e"); box(4, 3, 14, 2, "d"); box(4, 5, 14, 1, "b");
    for (const x of [7, 10, 11, 14]) put(x, 3, "p");
    put(10, 4, "p"); put(11, 4, "p");
    const stamped = t > 0.42;
    const hop = t > 0.42 && t < 0.66 ? Math.round(Math.sin((t - 0.42) / 0.24 * Math.PI) * 2) : 0;
    const icons = {
      coin: ["op", "no"],
      gem: ["ji", "iq"],
      box: ["od", "oc"]
    };
    const order = ["coin", "gem", "box", "coin", "coin", "box", "gem", "coin", "gem", "coin", "coin", "box"];
    const today = 6;
    const cell = (k, lift) => {
      const x = 3 + (k % 4) * 4, y = 7 + Math.floor(k / 4) * 4 - lift;
      const gold = k === today && stamped;
      box(x, y, 4, 4, (lx, ly) => lx === x + 3 || ly === y + 3 ? "f" : gold ? "p" : k === today ? "w" : "v");
      paint(icons[order[k]], x, y + 1);
      if (k < today) { put(x + 2, y + 2, "d"); put(x + 1, y + 2, "c"); put(x + 2, y + 1, "d"); }
      if (gold) { box(x, y, 3, 3, "p"); put(x + 1, y, "d"); put(x, y + 1, "d"); put(x + 2, y + 1, "c"); put(x + 1, y + 2, "c"); }
    };
    for (let k = 0; k < 12; k++) if (k !== today) cell(k, 0);
    cell(today, hop);
    // 振り下ろされる赤い判子
    if (t > 0.14 && t < 0.42) {
      const u = Math.min(1, (t - 0.14) / 0.26);
      const y = Math.round(12 - 6 * (1 - u * u));
      const x = Math.round(11 + 3 * (1 - u));
      paint([".hh.", ".gg.", "eddc", "aaaa"].map((r) => r.replace(/h/g, "d").replace(/g/g, "b")), x, y - 3);
    }
    if (t > 0.42 && t < 0.72) {
      const r = 3 + (t - 0.42) * 12;
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.4;
        fx(12 + Math.cos(a) * r, 12 - hop + Math.sin(a) * r, k % 2 ? "w" : "o");
      }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return login_bonus_calendar_8bit;
},
function(){
const idea_lightbulb_burst_8bit = (() => {
  // ひらめきエフェクト　12fps・36コマ
  const S = 22, N = 36;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", m: "#8a5412", n: "#cf8d1e", f: "#f2a216", o: "#ffcb3d", p: "#fff09a", s: "#6b7288", t: "#a7aec2", u: "#d9deea", q: "#4cd0f0", r: "#ff6fa8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = (f / N + 0.36) % 1;
    let sc = 1, hop = 0;
    if (t < 0.14) { sc = 0.55 + t / 0.14 * 0.45; hop = Math.round((1 - t / 0.14) * 3); }
    else if (t < 0.24) hop = -1;
    else if (t > 0.86) { sc = 1 - (t - 0.86) / 0.14 * 0.45; hop = Math.round((t - 0.86) / 0.14 * 3); }
    const bright = t > 0.28 && t < 0.72;
    const flash = t > 0.3 && t < 0.4;
    const cy = 9 + hop;
    // 放射線
    if (t > 0.2 && t < 0.82) {
      const len = t < 0.28 ? 1 : t < 0.68 ? 2 : 1;
      for (const [dx, dy, x, y] of [[0, -1, 10, 3], [0, -1, 11, 3], [-1, 0, 4, 9], [1, 0, 17, 9], [-1, -1, 5, 4], [1, -1, 16, 4], [-1, 1, 5, 14], [1, 1, 16, 14]]) {
        for (let k = 0; k < len; k++) fx(x + dx * k, y + dy * k + (dy < 0 ? 0 : hop), k ? "o" : "p");
      }
    }
    // 電球と口金
    const body = flash ? "w" : bright ? "p" : "o";
    ell(10.5, cy, 5 * sc, 5 * sc, (x, y) => x + y - cy > 13 ? (flash ? "p" : bright ? "o" : "f") : body);
    const by = Math.round(cy + 4.5 * sc);
    box(9, by, 4, 2, flash ? "p" : "o");
    box(9, by + 2, 4, 1, "u"); box(9, by + 3, 4, 1, "s"); box(9, by + 4, 4, 1, "t"); box(10, by + 5, 2, 1, "s");
    const fil = flash ? "f" : "n";
    for (const [x, y] of [[9, 0], [10, 1], [11, 0], [12, 1]]) put(x, cy + y, fil);
    for (let y = 2; y <= 4; y++) { put(9, cy + y, fil); put(12, cy + y, fil); }
    if (sc > 0.8) { put(8, cy - 3, "w"); put(7, cy - 2, "w"); }
    // 星と粒
    for (const [x, y, c, o] of [[3, 3, "q", 0], [18, 3, "r", 0.1], [3, 15, "r", 0.18], [18, 14, "q", 0.06], [5, 18, "o", 0.14], [16, 18, "o", 0.22]]) {
      const u = (t - 0.28 - o * 0.5) / 0.5;
      if (u < 0 || u > 1) continue;
      spark(x, y, "w", u < 0.12 || u > 0.8 ? "" : c);
    }
    if (t > 0.72) {
      const d = (t - 0.72) * 10;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + 0.3;
        fx(10.5 + Math.cos(a) * (7 + d), 10 + Math.sin(a) * (7 + d), k % 2 ? "o" : "p");
      }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return idea_lightbulb_burst_8bit;
},
function(){
const oni_kanabo_8bit = (() => {
  // 鬼の金棒　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#302e46", h: "#4a4a66", i: "#70728e", j: "#a4a8c0", q: "#d8dcea", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const t = f / N;
    const sw = Math.round(Math.sin(ph * 2));
    // 行ごとに少し傾けて、ずしりと振る
    const ox = (y) => y < 7 ? sw : y < 11 ? Math.round(sw * 0.5) : 0;
    const head = [
      "..........ijj..",
      ".........ijhhh.",
      "........ijhhhhg",
      ".......ijhhhhhg",
      "......ijhhhhhg.",
      ".....ijhhhhhg..",
      "....ijhhhhhg...",
      "....ihhhhhg....",
      "....ihhhhg.....",
      "....opnn.......",
      "...dopn........",
      "..dcba.........",
      ".dcab..........",
      "dcbb..........."
    ];
    head.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(3 + i + ox(2 + j), 2 + j, row[i]);
    });
    paint(["opn", "nnm"], 2, 15);
    // 銀の鋲が順に光る
    const studs = [[15, 3], [13, 5], [16, 5], [11, 7], [14, 7], [9, 9], [12, 9]];
    const lit = Math.floor(t * 14) % 7;
    studs.forEach(([x, y], k) => put(x + ox(y), y, k === 6 - lit ? "w" : "q"));
    // 房紐が揺れる
    const sway = Math.round(Math.sin(ph * 2 - 1.2));
    line(4, 17, 7 + sway, 16, "d");
    paint(["po", "on"], 7 + sway, 15);
    paint(["ecb"], 7 + sway, 17);
    put(7 + sway * 2, 18, "d"); put(9 + sway * 2, 18, "b"); put(8 + sway * 2, 19, "c");
    // 振りの軌跡
    if (Math.abs(Math.sin(ph * 2)) > 0.6) {
      if (Math.sin(ph * 2) > 0) { fx(8, 3, "j"); fx(9, 2, "i"); fx(7, 4, "i"); fx(5, 6, "i"); fx(6, 5, "j"); }
      else { fx(18, 10, "j"); fx(17, 11, "i"); fx(19, 9, "i"); fx(16, 13, "i"); fx(15, 14, "j"); }
    }
    const s = studs[6 - lit];
    spark(s[0] + ox(s[1]), s[1], "w", "p");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return oni_kanabo_8bit;
},
function(){
const alarm_bell_clock_8bit = (() => {
  // ベル目覚まし時計　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#5a6078", g: "#868ea6", h: "#b4bbcd", i: "#dde1ec", v: "#fff3dc", V: "#e3cbb0", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const ringing = f < 18;
    const jump = ringing ? [0, -1, -1, -1, 0, 0][f % 6] : 0;
    const hit = ringing ? (Math.floor(f / 2) % 2 ? 1 : -1) : 0;
    const Y = jump;
    // 脚
    for (const [x, s] of [[5, 0], [14, 1]]) paint(s ? ["cb.", ".hg"] : [".dc", "ih."], x, 18 + Y);
    // ベル
    for (const s of [-1, 1]) {
      const x = (s < 0 ? 3 : 13) + (hit === s ? s : 0);
      paint([".oo...", ".wiih.", "wiihhg", "hhhggf"], x, 3 + Y);
    }
    // 叩き棒
    line(10, 7 + Y, 10 + hit, 4 + Y, "g");
    paint(["ih", "hg"], 10 + hit * 2, 2 + Y + (Y < 0 ? 1 : 0));
    // 本体と文字盤
    ell(10.5, 12.5 + Y, 6.8, 6.6, (x, y) => x + y - Y < 19 ? "d" : x + y - Y > 28 ? "b" : "c");
    ell(10.5, 12.5 + Y, 4.9, 4.8, "v");
    put(7, 9 + Y, "e"); put(6, 10 + Y, "e");
    for (const [x, y] of [[10, 8], [11, 8], [15, 12], [10, 16], [11, 16], [6, 12]]) put(x, y + Y, "V");
    line(10, 12 + Y, 8, 11 + Y, "K");
    line(11, 12 + Y, 13, 10 + Y, "K");
    line(10, 12 + Y, 10 + Math.round(Math.cos(ph) * 3), 12 + Y + Math.round(Math.sin(ph) * 3), "d");
    put(10, 12 + Y, "n"); put(11, 12 + Y, "o");
    // 振動の線
    if (ringing) {
      const u = f % 3 === 0 ? 0 : 1;
      for (const s of [-1, 1]) {
        const x = s < 0 ? 2 - u : 19 + u;
        fx(x, 10, "n"); fx(x, 11, "o"); fx(x, 12, "o"); fx(x, 13, "n");
        fx(x, 16, "n"); fx(x - s, 15, "n");
      }
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return alarm_bell_clock_8bit;
}
]);
