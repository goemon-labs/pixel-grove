window.pixelBatch("4021-8bit",[
function(){
const sushi_chef_8bit = (() => {
  // 寿司職人　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && under[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) under[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) under[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(t, x, y, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, W);
    if (t > 1 && t < 6) {
      const a = c || "#ffe66d";
      dot(x - 1, y, a); dot(x + 1, y, a); dot(x, y - 1, a); dot(x, y + 1, a);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const press = t < 12 && t % 6 < 3 ? 1 : 0;
  const pop = t >= 12 ? [1, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 0][t - 12] : 0;
  const SK = "#ffcca0", SL = "#c87c54", WH = "#eef2fc", WS = "#a8b0cc", NV = "#2c3c88";
  rect(8, 19, 2, 1, NV); rect(13, 19, 2, 1, NV);
  rect(7, 20, 3, 1, "#54384c"); rect(13, 20, 3, 1, "#54384c");
  art(5, 11 + press, [
    "..WWWkkWWW...",
    ".WWWWWWWWWWW.",
    "WWwWWWWWWWwWW",
    "WWwWWWWWWWwWW",
    "WWwBBBBBBBwWW",
    "..wNNwwwNNw..",
    "...NNNNNNN...",
    "...NNNNNNN..."
  ], { W: WH, w: WS, k: SL, B: "#4860b4", N: NV });
  art(5, 2 + press, [
    "...hhhhhhh...",
    ".hhhhhhhhhhh.",
    "WRWWRWWRWWRWW",
    "RWWRWWRWWRWWR",
    "hhSSSSSSSSShh",
    "sSSkSSSSSkSSs",
    "sSSkSSSSSkSSs",
    ".SPPSmmmSPPS.",
    "..SSSSSSSSS.."
  ], { h: "#34202c", W: "#ffffff", R: "#d0303c", S: SK, s: SL, k: "#251728", P: "#ff8c84", m: "#8c3430" });
  art(17, 2 + press, ["W.W", "WW.", "W.W"], { W: "#ffffff" });
  if (f === 34 || f === 35) { px(8 + 0, 7 + press, SK); px(14, 7 + press, SK); }
  const nigiri = (x, y) => part(() => art(x, y, [
    ".TtTtT.",
    "TTTTTTT",
    "cCCCCCc"
  ], { T: "#e4383c", t: "#ffb4a0", C: "#fffcf4", c: "#cfc6b4" }));
  const hand = x => art(x, 16 + press, ["SS.", "SSS", "sss"], { S: SK, s: SL });
  if (pop) {
    nigiri(8, 15 - pop);
    hand(6); hand(14);
    if (t >= 14 && t < 21) { spark(t - 14, 4, 12); spark(t - 14, 19, 11); }
  } else {
    nigiri(8, 14 + press);
    hand(6 + press); hand(14 - press);
    if (press) { dot(3, 15, "#968db3"); dot(19, 15, "#968db3"); }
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
return sushi_chef_8bit;
},
function(){
const carpenter_daiku_8bit = (() => {
  // 大工の棟梁　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(t, x, y, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, W);
    if (t > 1 && t < 6) {
      const a = c || "#ffe66d";
      dot(x - 1, y, a); dot(x + 1, y, a); dot(x, y - 1, a); dot(x, y + 1, a);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 16;
  const pose = [1, 0, 0, 0, 0, 0, 1, 2, 2, 2, 2, 2, 1, 1, 1, 1][t];
  const bob = t >= 7 && t < 10 ? 1 : 0;
  const SK = "#ffcca0", SL = "#c87c54", NV = "#2c3c88";
  rect(7, 18, 3, 2, NV); rect(12, 18, 3, 2, NV);
  rect(6, 20, 4, 1, "#54384c"); rect(12, 20, 4, 1, "#54384c");
  art(6, 12 + bob, [
    ".SSSSSSSS.",
    "SSNSSSSNSS",
    "SSNNNNNNSS",
    ".NNBBBBNN.",
    ".RRRRRRRR.",
    ".NNNNNNNN."
  ], { S: SK, N: NV, B: "#4860b4", R: "#c4343c" });
  art(5, 3 + bob, [
    "..hhhhhhh..",
    ".hhhhhhhhh.",
    "WbbWbbWbbWW",
    "hSSSSSSSSSh",
    "sSkSSSSSkSs",
    "sSkSSSSSkSs",
    ".PPSmmmSPP.",
    "..SSSSSSS.."
  ], { h: "#34202c", W: "#ffffff", b: "#2c3c88", S: SK, s: SL, k: "#251728", P: "#ff8c84", m: "#8c3430" });
  if (t >= 6 && t < 11) rect(10, 10 + bob, 1, 1, "#d4545c");
  if (f === 34 || f === 35) { px(7, 7 + bob, SK); px(13, 7 + bob, SK); }
  // 肩に担ぐ角材
  art(2, 10 + bob, [
    "eLLLLL.",
    "eeTTTTT",
    ".ettttt"
  ], { L: "#ffe4a4", T: "#dca050", t: "#b87830", e: "#8c5420" });
  art(3, 13 + bob, ["SS.", "SSS", ".NN"], { S: SK, N: NV });
  // 金槌を振る腕
  const head = (x, y) => art(x, y, ["iII", "iIi"], { I: "#9494ac", i: "#606078" });
  if (pose === 0) {
    line(17, 11 + bob, 17, 8 + bob, "#dca050");
    head(16, 6 + bob);
    line(16, 14, 17, 12 + bob, SL);
    rect(16, 11 + bob, 2, 2, SK);
  } else if (pose === 1) {
    line(17, 13 + bob, 19, 11 + bob, "#dca050");
    head(18, 9 + bob);
    line(16, 14 + bob, 16, 14 + bob, SL);
    rect(16, 13 + bob, 2, 2, SK);
  } else {
    line(18, 14, 19, 16, "#dca050");
    head(17, 17);
    line(15, 13 + bob, 16, 14, SL);
    rect(17, 13, 2, 2, SK);
  }
  if (t >= 7 && t < 14) {
    const d = t - 7;
    if (d < 3) spark(3, 19, 19, "#ffb020");
    [[-0.2, -1, "#f4c878"], [0.3, -1.2, "#ffb020"], [-1, -0.4, "#dca050"]].forEach(([vx, vy, c]) => {
      dot(Math.min(21, 19 + Math.round(vx * d)), Math.min(21, 18 + Math.round(vy * d + d * d * 0.2)), c);
    });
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
return carpenter_daiku_8bit;
},
function(){
const ama_diver_8bit = (() => {
  // 海女　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(t, x, y, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, W);
    if (t > 1 && t < 6) {
      const a = c || "#ffe66d";
      dot(x - 1, y, a); dot(x + 1, y, a); dot(x, y - 1, a); dot(x, y + 1, a);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const lift = Math.round(Math.sin(f * Math.PI / 12)), bob = f % 24 < 12 ? 0 : 1;
  const SK = "#ffcca0", SL = "#c87c54", WH = "#eef2fc", WS = "#ced6ea";
  rect(8, 19, 2, 2, SK); rect(13, 19, 2, 2, SK);
  art(6, 11 + bob, [
    ".WWRWWRWW.",
    "WWWWRRWWWW",
    "WWWWWWWWWW",
    ".wWWWWWWw.",
    ".wWWWWWWw.",
    ".wWWWWWWw.",
    ".WWWWWWWW.",
    ".wwwwwwww."
  ], { W: WH, w: WS, R: "#d42c3c" });
  art(5, 2 + bob, [
    "...hhhhhhh...",
    ".hhhhhhhhhhh.",
    "hgggghhhgggg.",
    "hgBBghhhgBBgh",
    "hggggSSSggggh",
    "hhSSSSSSSSShh",
    "hSSkSSSSSkSSh",
    "hSPkSmmmSkPSh",
    "h.SSSSSSSSS.h"
  ], { h: "#2c1c28", g: "#d4dcec", B: "#5cb4f0", S: SK, k: "#251728", P: "#ff8c84", m: "#8c3430" });
  px(8, 5 + bob, "#ffffff"); px(14, 5 + bob, "#ffffff");
  if (f === 34 || f === 35) { px(8, 8 + bob, SK); px(14, 8 + bob, SK); px(8, 9 + bob, K); px(14, 9 + bob, K); }
  // 丸桶
  art(2, 14, [
    ".LLLLLLLL.",
    "LoOOoooooL",
    "tttttttttt",
    "GGGGGGGGGG",
    "tTtttTtttT",
    "GGGGGGGGGG",
    ".TtttTttT."
  ], { L: "#f4c474", O: "#e8faff", o: "#3c9cec", t: "#dc9c4c", T: "#8c501c", G: "#d0a030" });
  rect(2, 17 + bob, 2, 2, SK); rect(10, 17 + bob, 2, 2, SK);
  // アワビを掲げる手
  line(15, 13 + bob, 18, 13 + lift, WH);
  line(15, 14 + bob, 18, 14 + lift, WS);
  rect(18, 11 + lift, 2, 2, SK);
  art(15, 7 + lift, [
    ".aaaa.",
    "aoppoa",
    "aopqaa",
    ".aaaa."
  ], { a: "#a46c40", o: "#8cd4cc", p: "#fff4fc", q: "#f4b4e4" });
  spark((f - 4 + 48) % 48, 17, 8 + lift);
  spark((f - 22 + 48) % 48, 20, 7 + lift, "#aef0ff");
  spark((f - 38 + 48) % 48, 16, 9 + lift, "#ffc4f0");
  const drop = (x, y, vx, vy, at) => {
    const t = (f - at + 48) % 24;
    if (t >= 10) return;
    const a = x + Math.round(vx * t), b = y + Math.round(vy * t + t * t * 0.1);
    dot(Math.max(1, Math.min(21, a)), Math.min(21, b), "#3c9cec");
    dot(Math.max(1, Math.min(21, a)), Math.min(21, b) - 1, "#8cd4ff");
  };
  drop(3, 12, -0.2, -0.9, 0);
  drop(5, 12, -0.1, -0.7, 8);
  drop(12, 14, 0.4, -0.3, 15);
  drop(17, 19, 0.4, -0.8, 4);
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
return ama_diver_8bit;
},
function(){
const maiko_dancer_8bit = (() => {
  // 舞妓　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(t, x, y, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, W);
    if (t > 1 && t < 6) {
      const a = c || "#ffe66d";
      dot(x - 1, y, a); dot(x + 1, y, a); dot(x, y - 1, a); dot(x, y + 1, a);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const ph = f * Math.PI / 24;
  const tilt = Math.round(Math.sin(ph)), fan = Math.round(Math.sin(ph + 0.8));
  const PK = "#ff7ca8", PD = "#dc4c84", GD = "#f0c43c", GL = "#ffec94", INK = "#241820";
  art(4, 11, [
    "....PWRRWP.....",
    "..PPPPRRPPPP...",
    ".PPPPPPPPPPPP..",
    "PPWPggggggPPPP.",
    "PWwWGGrrGGpPWP.",
    "PPWPggggggppPPP",
    "Pp.pPPGGPPPp.pp",
    "...pPPGrPWPp...",
    "..pPWPGGPPPPp..",
    "..pPPPGrPPPPp.."
  ], { P: PK, p: PD, R: "#d42c48", r: "#d43c48", W: "#ffffff", w: "#ffd428", g: GL, G: GD });
  art(5 + tilt, 2, [
    "....kkkk.....",
    "...kRRRRk....",
    "..kkkkkkkkk..",
    ".kkkkkkkkkkk.",
    "kkkkSSSSSkkkk",
    "kkSSSSSSSSSkk",
    "kSrrSSSSSrrSk",
    "kSSkSSSSSkSSk",
    ".PPSSSrSSSPP.",
    "..SSSSSSSSS.."
  ], { k: INK, R: "#d42c48", S: "#fff0e4", r: "#d41c38", P: "#ff9ca4" });
  if (f === 30 || f === 31) { px(8 + tilt, 9, "#fff0e4"); px(14 + tilt, 9, "#fff0e4"); line(7 + tilt, 9, 8 + tilt, 9, K); line(14 + tilt, 9, 15 + tilt, 9, K); }
  // かんざしと花
  art(4 + tilt, 4, [".F.", "FyF", ".F."], { F: "#ff5c6c", y: "#ffe458" });
  art(14 + tilt, 3, [".F.", "FyF", ".F."], { F: "#ffa8c4", y: "#ffe458" });
  line(3 + tilt, 3, 6 + tilt, 3, GD); px(3 + tilt, 3, GL);
  const sway = Math.round(Math.sin(f * Math.PI / 8));
  for (const [x, y, n] of [[17, 6, 5], [4, 7, 4]]) {
    for (let k = 0; k < n; k++) px(x + tilt + (k > n / 2 ? sway : 0), y + k, k % 2 ? GL : "#e86c94");
  }
  // 掲げる扇
  art(15, 10 + fan, [
    ".rrrr.",
    "rGgGgr",
    "rGRRGr",
    ".GRRG.",
    "..dd.."
  ], { r: "#d42c48", G: GD, g: GL, R: "#e4384c", d: "#5c2c10" });
  rect(16, 15 + fan, 2, 2, "#ffcca0");
  spark((f - 6 + 48) % 48, 10, 15);
  spark((f - 22 + 48) % 48, 19, 10 + fan);
  spark((f - 40 + 48) % 48, 4, 3);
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
return maiko_dancer_8bit;
},
function(){
const kappa_yokai_8bit = (() => {
  // 河童　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728", W = "#ffffff";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
  }
  function part(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = under;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && under[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) under[i] = K;
    }
    for (let i = 0; i < S * S; i++) if (top[i]) under[i] = top[i];
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(t, x, y, c) {
    if (t < 0 || t > 7) return;
    dot(x, y, W);
    if (t > 1 && t < 6) {
      const a = c || "#ffe66d";
      dot(x - 1, y, a); dot(x + 1, y, a); dot(x, y - 1, a); dot(x, y + 1, a);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    const out = g.slice();
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        if (!g[i] && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) out[i] = K;
      }
    }
    for (const [x, y, c] of post) if (x >= 0 && y >= 0 && x < S && y < S) out[y * S + x] = c;
    for (let i = 0; i < S * S; i++) {
      if (!out[i]) continue;
      ctx.fillStyle = out[i];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const lift = t < 12 ? [0, 1, 2, 2, 3, 3, 3, 3, 2, 1, 1, 0][t] : 0;
  const chomp = (t >= 5 && t < 9 && t % 2) || (t >= 12 && t < 20 && t % 4 < 2) ? 1 : 0;
  const bitten = f >= 7 && f < 40;
  const G = "#4cac44", HI = "#7cd05c", DG = "#2c8438", Y = "#ffd83c", YD = "#c47c0c";
  // 甲羅
  ell(11, 14.5, 7.4, 5, "#8c7424");
  px(5, 13, "#3c2c10"); px(5, 16, "#3c2c10"); px(17, 13, "#3c2c10"); px(17, 16, "#3c2c10");
  rect(7, 18, 2, 2, G); rect(14, 18, 2, 2, G);
  rect(6, 20, 4, 1, Y); rect(13, 20, 4, 1, Y);
  ell(11, 15, 4.4, 3.6, G);
  rect(9, 14, 5, 4, "#fcf49c");
  rect(9, 15, 5, 1, "#c4b444"); rect(9, 17, 5, 1, "#c4b444");
  ell(11, 8, 6.4, 4.8, G);
  // 髪と水の皿
  art(4, 3, [
    "..hhhhhhhhhhh..",
    ".hhhhhhhhhhhhh.",
    "hh.h.h.h.h.h.hh",
    "h.............h",
    "h.............h"
  ], { h: "#24444c" });
  rect(8, 2, 7, 2, "#eef2fc");
  rect(9, 2, 5, 1, "#40a4ec");
  const wv = Math.floor(f / 4) % 4;
  px(9 + wv, 2, "#e8faff"); px(13 - wv, 2, "#c4ecff");
  for (const x of [7, 13]) {
    if (f === 22 || f === 23) { rect(x, 8, 3, 1, K); }
    else { rect(x, 7, 3, 3, "#ffffff"); rect(x + (x < 11 ? 1 : 0), 8, 2, 2, "#180c14"); px(x + (x < 11 ? 1 : 0), 8, "#ffffff"); }
  }
  px(6, 10, "#ff9c74"); px(16, 10, "#ff9c74");
  rect(9, 10, 5, 1, "#fff090"); rect(8, 11, 7, 1, Y);
  if (chomp) rect(9, 12, 5, 1, "#8c2430");
  rect(9, 12 + chomp, 5, 1, YD);
  // きゅうりを抱えてかじる
  const y = 16 - lift;
  const ex = bitten ? 13 : 17;
  const ey = y - (bitten ? 1 : 3);
  part(() => {
    line(4, y, ex, ey - 1, "#68bc44");
    line(4, y + 1, ex, ey, "#1c6c24");
    line(4, y + 2, ex, ey + 1, "#0c4418");
    if (bitten) { px(ex, ey, "#f8ffd8"); px(ex, ey + 1, "#d4f49c"); px(ex, ey - 1, "#d4f49c"); }
    else px(ex + 1, ey, "#ffd83c");
  });
  for (const x of [5, 11]) {
    const hy = y + (x > 8 ? 0 : 1);
    rect(x, hy, 3, 2, HI);
    px(x + 1, hy, DG);
  }
  if (t >= 7 && t < 13) {
    const d = t - 7;
    for (const [vx, vy] of [[1, -0.7], [1.2, 0.3], [0.6, 0.9]]) {
      dot(14 + Math.round(vx * d), 13 + Math.round(vy * d + d * d * 0.15), d % 2 ? "#d4f49c" : "#68bc44");
    }
  }
  spark((f - 2 + 48) % 48, 9, 2);
  spark((f - 26 + 48) % 48, 14, 2);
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
return kappa_yokai_8bit;
},
function(){
const kyubi_fox_8bit = (() => {
  // 九尾の狐　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", a: "#a9713c", b: "#dba85c", c: "#f3d794", d: "#fff0c4", e: "#fffbee", r: "#d8323a", y: "#ffd23c", i: "#2b4fd0", j: "#3f9cff", k: "#8fe3ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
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
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 扇状の九尾（外側から内側へ、波のように順に揺れる）
    [0, 180, 23, 157, 45, 135, 68, 112, 90].forEach(deg => {
      const idx = Math.round(deg / 22.5);
      const a = (deg + 6 * Math.sin(T * 2 - idx * 0.75)) * Math.PI / 180;
      const len = 7 + 3 * Math.sin(deg * Math.PI / 180);
      const at = q => [11 + Math.cos(a) * len * q, 15 - Math.sin(a) * len * q];
      for (const q of [0.45, 0.6, 0.75, 0.88]) ell(...at(q), 1.2, 1.2, idx % 2 ? "b" : "d");
      ell(...at(1), 1, 1, "e");
    });
    // 胴と前足
    part(() => {
      art([
        "..ceeec..",
        ".cceeecc.",
        ".ccceccb.",
        "cccbcbccb",
        "ccdbcbdcb",
        ".ee...ee."
      ], 7, 14);
    });
    // 顔
    const br = f % 24 < 12 ? 0 : 1;
    part(() => {
      art([
        "c.......b",
        "cr.....rb",
        "ccc.r.ccb",
        "cccccccbb",
        "ccccccccb",
        "crccccrcb",
        ".eeeKeee.",
        "...eee..."
      ], 7, 7 - br);
      if (f === 30 || f === 31) { put(9, 11 - br, "K"); put(10, 11 - br, "K"); put(12, 11 - br, "K"); put(13, 11 - br, "K"); }
      else { put(9, 11 - br, "y"); put(10, 11 - br, "K"); put(12, 11 - br, "K"); put(13, 11 - br, "y"); }
    });
    // 青い狐火
    [[3, 18, 0], [19, 18, Math.PI]].forEach(([x, y, ph]) => {
      const yy = y + Math.round(0.8 * Math.sin(T * 2 + ph));
      const w = Math.round(Math.sin(T * 6 + ph));
      part(() => { rect(x - 1, yy, 3, 2, "j"); put(x, yy + 2, "i"); put(x, yy - 1, "j"); put(x + w, yy - 2, "j"); put(x, yy, "k"); put(x, yy + 1, "k"); });
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return kyubi_fox_8bit;
},
function(){
const akaoni_club_8bit = (() => {
  // 赤鬼　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", a: "#7a1626", b: "#ad2430", c: "#e8443a", e: "#ff9070", y: "#ffd030", o: "#e08a1c", h: "#2c2340", i: "#5a4a7c", g: "#4a4860", j: "#706e90", k: "#c4c2dc", W: "#fffaf0", s: "#9fb4d8", t: "#c9a070" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 担ぐ→振る→どすん の三姿勢
    let pose = 0, hit = 0;
    if (f === 22 || f === 37) pose = 1;
    else if (f >= 23 && f <= 36) { pose = 2; hit = f - 22; }
    const dy = (hit >= 1 && hit <= 3) ? 1 : (pose === 0 && f % 16 >= 8 ? 1 : 0);
    if (pose === 0) part(() => {
      line(16, 15 + dy, 18, 11 + dy, "j");
      line(18, 10 + dy, 19, 5 + dy, "g"); line(19, 10 + dy, 20, 5 + dy, "g");
      rect(18, 4 + dy, 4, 5, "g"); put(19, 4 + dy, "j"); put(19, 6 + dy, "k"); put(21, 5 + dy, "k"); put(20, 8 + dy, "k");
    });
    // 足
    part(() => { rect(6, 19, 3, 2, "c"); rect(5, 21, 4, 1, "b"); });
    part(() => { rect(12, 19, 3, 2, "c"); rect(12, 21, 4, 1, "b"); });
    // 胴と虎柄の腰布
    part(() => { rect(6, 14 + dy, 9, 3, "c"); });
    part(() => { art(["yhyyhyhyyhy", "yhhyhyhyhhy", "y.yy.y.yy.y"], 5, 17 + dy); });
    // 腰に当てた左腕
    part(() => { put(5, 14 + dy, "c"); put(4, 15 + dy, "c"); put(4, 16 + dy, "c"); put(5, 17 + dy, "e"); });
    // 角・髪・顔
    part(() => {
      art([
        "..y.......o..",
        "..yy.....oo..",
        "..iyiiiiioi..",
        ".iiiiiiiiiii.",
        "iicciiiiiccii",
        "iichhcccchhci",
        "icWWKcccKWWci",
        "icWKKcccKKWci",
        ".ceccbbbccec.",
        "..caWaaaWac..",
        "..ccWcccWcc..",
        "...ccccccc..."
      ], 4, 3 + dy);
    });
    // 金棒と右腕
    if (pose === 0) {
      part(() => { rect(15, 14 + dy, 3, 2, "c"); put(16, 14 + dy, "e"); });
    } else if (pose === 1) {
      part(() => { rect(17, 14, 2, 2, "j"); rect(19, 13, 3, 4, "g"); put(20, 13, "k"); put(21, 16, "k"); });
      part(() => { rect(15, 14, 3, 2, "c"); });
    } else {
      part(() => { rect(18, 14 + dy, 1, 3, "j"); rect(17, 17 + dy, 4, 4, "g"); put(18, 16 + dy, "g"); put(17, 18 + dy, "k"); put(20, 19 + dy, "k"); put(18, 18 + dy, "j"); });
      part(() => { rect(15, 14 + dy, 5, 2, "c"); put(18, 14 + dy, "e"); });
    }
    // 鼻息と土煙
    if (hit >= 2 && hit <= 11) {
      const d = Math.min(3, hit >> 1);
      for (const s of [-1, 1]) {
        const x = 10 + s * (4 + d), y = 12 + dy + (d >> 1);
        dot(x, y, "W"); dot(x + s, y, "s"); dot(x, y - 1, "s");
        if (hit < 9) dot(x + s, y - 1, "W");
      }
    }
    if (hit >= 1 && hit <= 6) {
      const d = hit >> 1;
      dot(16 - d, 21 - (d >> 1), "t"); dot(21, 20 - d, "t"); dot(15 - d, 21, "t"); dot(21, 21 - (d >> 1), "t");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return akaoni_club_8bit;
},
function(){
const lamp_djinn_8bit = (() => {
  // ランプの精ジン　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", m: "#8a4a14", n: "#c57c1c", o: "#f0ac2c", p: "#ffd95c", q: "#fff6b8", a: "#1f3f9c", b: "#2f6cd0", c: "#48a0ee", d: "#7cd0fc", e: "#c8f2ff", W: "#ffffff", h: "#2a1c4c", r: "#e0405c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const b = Math.round(0.8 * Math.sin(T * 2));
    // うねる煙の尾
    part(() => {
      const w = Math.round(Math.sin(T * 3));
      line(9, 12 + b, 12 + w, 13 + b, "c"); line(9, 13 + b, 12 + w, 14, "c");
      line(12 + w, 13 + b, 17, 13, "c"); line(12 + w, 14, 17, 14, "b");
      line(17, 13, 18, 15, "b"); put(13 + w, 13 + b, "d"); put(15, 13, "d");
    });
    // 上半身
    part(() => {
      art([
        "....hh.....",
        ".....h.....",
        "...cppcc...",
        ".c.ddddd.b.",
        "..cdddddc..",
        "...ddddd...",
        "....dhd....",
        ".ccccccbbb.",
        "pceeddddcpb",
        "pdcccccccpb",
        "...ooroo..."
      ], 4, 2 + b);
      const wink = f >= 30 && f <= 35;
      put(8, 6 + b, "h");
      if (wink) { put(10, 6 + b, "a"); put(11, 6 + b, "a"); }
      else put(10, 6 + b, "h");
      put(8, 7 + b, "W"); put(9, 7 + b, "W"); put(10, 7 + b, "W");
    });
    // ランプ
    part(() => {
      art([
        ".....qp..........",
        "....oppo.......p.",
        ".nnoqqoooo....pp.",
        "n..ooooooooooppo.",
        "n.ooooooooooooo..",
        ".nnmmmmrmmmmm....",
        "....nppppppn....."
      ], 2, 13);
    });
    // 火花と光
    const k = f % 16;
    if (k < 8) spark(f % 48 < 24 ? 6 : 12, 17, k < 2 || k > 5 ? 0 : 1, "W");
    spark(3, 6 + b, f % 24 < 12 ? 0 : 1, "p");
    spark(17, 5 - b, f % 24 < 12 ? 1 : 0, "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return lamp_djinn_8bit;
},
function(){
const gassho_house_8bit = (() => {
  // 合掌造りの家　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#4a2a24", b: "#70442c", c: "#966034", d: "#bc8444", e: "#dcae66", m: "#3c2430", n: "#6a3e30", o: "#8c5838", y: "#ffc23c", z: "#fff29a", r: "#e8761c", s: "#a9c4e8", t: "#d8e8fa", W: "#ffffff", g: "#8c8a9c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 急勾配の茅葺き屋根
    for (let y = 3; y <= 16; y++) {
      const h = Math.min(8, Math.floor((y - 1) * 0.55));
      for (let x = 10 - h; x <= 11 + h; x++) {
        const left = x < 11;
        let c = left ? ((x * 3 + y * 5) % 7 < 2 ? "c" : "d") : ((x * 3 + y * 5) % 7 < 2 ? "b" : "c");
        if (Math.abs(x - 10.5) < h - 1.6) c = "o";
        put(x, y, c);
      }
    }
    put(2, 16, "b"); put(19, 16, "a");
    rect(5, 11, 12, 1, "m"); rect(8, 8, 6, 1, "m");
    // 一階と石積み
    part(() => { rect(4, 16, 14, 3, "n"); rect(4, 16, 14, 1, "m"); rect(10, 17, 2, 2, "a"); });
    // 段々の障子窓
    const pane = (x, y, h, i) => {
      const fl = (f + i * 7) % 24;
      rect(x, y, 2, h, fl < 3 ? "r" : "y");
      if (fl > 12) put(x, y, "z");
    };
    pane(10, 6, 2, 0);
    pane(7, 9, 2, 1); pane(10, 9, 2, 2); pane(13, 9, 2, 3);
    pane(5, 13, 2, 4); pane(8, 13, 2, 5); pane(12, 13, 2, 6); pane(15, 13, 2, 7);
    pane(6, 17, 1, 8); pane(14, 17, 1, 9);
    // 屋根の雪
    part(() => { art(["..WW..", "..WWt.", ".WWWtt.", "WW.Wt.t"], 8, 2); });
    put(7, 7, "W"); put(6, 9, "W"); put(4, 12, "s"); put(14, 6, "t"); put(16, 10, "t");
    part(() => { rect(2, 19, 7, 1, "W"); rect(13, 19, 7, 1, "t"); put(3, 18, "W"); put(18, 18, "t"); });
    // きらめきと舞う雪
    [[10, 3], [14, 7], [6, 8], [12, 2]].forEach(([x, y], i) => {
      const p = (f + i * 12) % 48;
      if (p < 9) spark(x, y, p < 3 || p > 5 ? 0 : 1, "W");
    });
    [[3, 2, 0], [18, 3, 20], [3, 9, 30], [18, 8, 8]].forEach(([x, y, o]) => {
      const p = (f + o) % 48;
      dot(x + Math.round(Math.sin(p * Math.PI / 12) * 0.8), y + p / 12, "s");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return gassho_house_8bit;
},
function(){
const mushroom_cottage_8bit = (() => {
  // キノコの家　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#7c1430", b: "#b31e34", c: "#de3238", d: "#f7554a", e: "#ff8c78", s: "#b8a48c", t: "#dccbb0", u: "#f6ead2", W: "#fffcf2", m: "#5a3020", n: "#8c5030", o: "#b97840", y: "#ffcf3c", z: "#fff6a8", g: "#2f7c38", h: "#5cb842", k: "#9a96a8", l: "#d8d6e4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 煙突
    part(() => { rect(15, 4, 2, 5, "n"); rect(15, 4, 2, 1, "o"); });
    // 丸い白壁
    part(() => { art(["tuuuuuuuts", "tuuuuuuuts", "tuuuuuuuts", "tuuuuuuuts", "tuuuuuuuts", "tuuuuuuuts", ".tuuuuuts."], 6, 12); });
    // 傘
    part(() => {
      art([
        "......dddd......",
        "....eeddccc.....",
        "...eWWdccWWc....",
        "..edWWccccWWcb..",
        ".edddcccccccccb.",
        ".dWccccWWWcccbb.",
        "dWWccccWWWccWWbb",
        "dccccccccccbWbbb",
        "aaaaaaaaaaaaaaaa"
      ], 3, 4);
      rect(5, 13, 12, 1, "s");
    });
    // 木の扉
    part(() => { put(9, 14, "n"); rect(8, 15, 3, 4, "n"); put(8, 15, "o"); put(9, 15, "o"); put(10, 17, "y"); });
    // 丸窓の灯り
    const lit = f % 24;
    part(() => { art([".yy.", "yzyy", "yyyy", ".yy."], 12, 14); if (lit >= 12) { put(13, 15, "z"); put(14, 15, "z"); put(13, 16, "z"); } });
    if (lit >= 8 && lit < 20) { dot(17, 14, "y"); dot(17, 17, "y"); }
    // 草
    const sw = Math.round(Math.sin(T * 2));
    [[4, 0], [18, 1]].forEach(([x]) => {
      part(() => { rect(x - 2, 19, 5, 1, "g"); put(x - 1 + sw, 17, "h"); put(x - 1, 18, "h"); put(x + 1, 18, "h"); put(x + 1 + sw, 17, "g"); });
    });
    // 煙
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 16 + p * 3.4, y = 3 - p * 1.2;
      if (p < 0.85) { dot(x, y, "l"); if (p > 0.25 && p < 0.65) { dot(x - 1, y, "W"); dot(x, y - 1, "W"); dot(x - 1, y - 1, "k"); } }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mushroom_cottage_8bit;
}
]);
