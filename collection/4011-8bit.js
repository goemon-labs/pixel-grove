window.pixelBatch("4011-8bit",[
function(){
const polar_bear_8bit = (() => {
  // ホッキョクグマ　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) px(x, y, c);
      }
    }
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
  const tilt = Math.round(Math.sin(f * Math.PI / 24));
  const breathe = f % 24 < 12 ? 0 : 1;
  art(2, 17, [
    "..IIIIIIIIIIIIII...",
    "IIIIIIIIIIIIIIIIIII",
    "bbiiiiiiiiiiiiiibbb",
    ".bbbbiiiiiiiibbbb.."
  ], { I: "#c4ecfc", i: "#8cd0ec", b: "#3c78b0" });
  ell(10, 14 - breathe * 0.4, 6, 3.6 + breathe * 0.4, "#f4f8ff");
  art(3, 14, [
    ".ss.......ss.",
    "sWWs.....sWWs",
    "sWWWs...sWWWs",
    ".sss.....sss."
  ], { W: "#f4f8ff", s: "#8c9cc8" });
  // 手を振る前足
  const up = Math.round(Math.sin(f * Math.PI / 6));
  art(15, 10 - up, [
    "..ss.",
    ".sWWs",
    ".sppW",
    "sWWWs",
    "WWss.",
    "Ws..."
  ], { W: "#f4f8ff", s: "#8c9cc8", p: "#c4a0b8" });
  art(3 + tilt, 3, [
    ".WW.......WW.",
    "WppW.....WppW",
    "WpWWWWWWWWWpW",
    ".WWWWWWWWWWW.",
    "WWWWWWWWWWWWW",
    "WWWKWWWWWKWWW",
    "WWWKWsssWKWWW",
    "WPPWssKssWPPW",
    ".WWWsssssWWW.",
    "..bbbbbbbbb.."
  ], { W: "#f4f8ff", s: "#dbe5f6", p: "#c4a0b8", K: "#251728", P: "#ffb4bc", b: "#b8c6e6" });
  if (f === 30 || f === 31) { px(6 + tilt, 8, "#f4f8ff"); px(12 + tilt, 8, "#f4f8ff"); }
  const t = (f + 40) % 24;
  if (t < 16) {
    const x = 17 + Math.floor(t / 6), y = 7 - Math.floor(t / 5);
    dot(x, y, "#968db3");
    if (t > 3 && t < 13) { dot(x + 1, y, "#968db3"); dot(x, y - 1, "#968db3"); dot(x + 1, y - 1, "#b8b0d8"); }
  }
  spark((f - 10 + 48) % 48, 5, 19, "#aee8ff");
  spark((f - 34 + 48) % 48, 17, 19, "#aee8ff");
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
return polar_bear_8bit;
},
function(){
const reindeer_animal_8bit = (() => {
  // トナカイ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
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
  const bob = f % 24 < 12 ? 0 : 1;
  const paw = f % 24;
  const lift = paw < 6 ? [0, 1, 2, 2, 2, 1][paw] : 0;
  const drag = paw >= 6 && paw < 12 ? [1, 0, 0, -1, -1, 0][paw - 6] : 0;
  const leg = (x, c) => { rect(x, 16, 2, 3, c); rect(x, 19, 2, 2, "#2c1c1c"); };
  leg(5, "#4c2410");
  leg(10, "#4c2410");
  art(2, 10, [
    "..bbbbbbbbb....",
    "wwBhBBhBBBBBB..",
    "wBBBBBBBBBBCCC.",
    ".BBBhBBhBBBCCCC",
    ".BBBBBBBBBBBCC.",
    "..BBBBBBBBBBC..",
    "...bbbbbbbbb..."
  ], { B: "#94501e", b: "#6e3816", h: "#d89048", w: "#fff4dc", C: "#fff4dc" });
  leg(3, "#94501e");
  rect(13 + drag, 16, 2, 3 - lift, "#b86c2c");
  rect(13 + drag * 2, 19 - lift, 2, 2, "#2c1c1c");
  // 枝分かれした角
  art(8, 2, [
    "a..a...A..A.",
    "a.a..A.A.A..",
    ".aa...AA.A.A",
    "..a....AAAA.",
    "...a....A..."
  ], { a: "#8c6030", A: "#e4bc78" });
  art(11, 7 + bob, [
    "..bBBB...",
    ".BBBBBB..",
    ".BBkBBBB.",
    "BBBBBBwwN",
    "BBBCCwww.",
    "BBCCC....",
    "BCCC....."
  ], { B: "#94501e", b: "#b86c2c", k: "#251728", w: "#fff4dc", N: "#251728", C: "#e8d4b0" });
  if (f === 20 || f === 21) px(14, 9 + bob, "#4c2410");
  const tw = f % 48 >= 36 && f % 48 < 44 && f % 4 < 2 ? 1 : 0;
  px(12, 8 + bob + tw, "#b86c2c"); px(11, 7 + bob + tw * 2, "#b86c2c"); px(11, 8 + bob + tw, "#e0a0a0");
  if (paw >= 7 && paw < 14) {
    const d = paw - 7;
    dot(16 + Math.floor(d / 3), 20 - Math.floor(d / 3), "#a4805c");
    if (d < 5) dot(17 + Math.floor(d / 2), 20, "#c8a87c");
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
return reindeer_animal_8bit;
},
function(){
const ermine_stoat_8bit = (() => {
  // オコジョ　12fps・48コマ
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
  const look = [0, 0, -1, -1, -2, -2, -2, -1, -1, 0, 0, 0, 0, 0, 1, 1, 2, 2, 2, 1, 1, 0, 0, 0][Math.floor(f / 2)];
  const sw = Math.round(Math.sin(f * Math.PI / 12));
  const SN = "#f4f6ff", SH = "#c4c8e0", TIP = "#3c2c44";
  // 尾と黒い尾先
  rect(12, 18, 5, 2, SN);
  rect(15, 16, 3, 3, SN);
  rect(16, 14, 3, 3, SN);
  art(16 + sw, 8, [
    ".kk",
    "kkk",
    "kKk",
    "kkk",
    "kk.",
    "kk."
  ], { k: TIP, K: "#6c587c" });
  art(5, 11, [
    "..WWWWW..",
    ".sWWWWWs.",
    ".sWWWWWs.",
    "sWWWWWWWs",
    "sWWWWWWWs",
    "sWsWWWsWs",
    "sWsWWWsWs",
    ".ssWWWss.",
    "WWWs.sWWW"
  ], { W: SN, s: SH });
  px(7, 14, SH); px(8, 15, SN); px(11, 15, SN); px(12, 14, SH);
  px(8, 15, "#e88c9c"); px(10, 15, "#e88c9c");
  art(4 + look, 3, [
    ".WW.....WW.",
    "WppW...WppW",
    "WpWWWWWWWpW",
    "WWWWWWWWWWW",
    "WWWWWWWWWWW",
    "WWkWWWWWkWW",
    "WPkWWnWWkPW",
    ".WWWWmWWWW.",
    "..sWWWWWs.."
  ], { W: SN, s: SH, p: "#f0a8b8", k: "#251728", P: "#ffc0cc", n: "#e4687c", m: "#8c5c70" });
  if (f === 12 || f === 13) { px(6 + look, 8, SN); px(12 + look, 8, SN); }
  spark((f - 30 + 48) % 48, 4, 17, "#c4d4ff");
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
return ermine_stoat_8bit;
},
function(){
const dormouse_sleep_8bit = (() => {
  // ヤマネ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  const br = Math.sin(f * Math.PI / 12) > 0.3 ? 1 : 0;
  const tw = f >= 32 && f < 38 ? [1, 2, 0, 1, 2, 0][f - 32] : 0;
  const DM = "#cc9048", HI = "#e8b468", STR = "#4c2814";
  ell(11, 13 - br * 0.5, 9, 6.6 + br * 0.5, DM);
  // 背中の黒い筋
  art(9, 7 - br, [
    "..SSSS....",
    "......SS..",
    "........S.",
    ".........S",
    ".........S"
  ], { S: STR });
  px(12, 10 - br, HI); px(15, 12 - br, HI); px(18, 14, HI);
  art(3, 4, [
    ".dd.",
    "dppd",
    "dpPd",
    "dddd"
  ], { d: "#a86c30", p: "#e89890", P: "#c86c68" });
  art(11, 4 + tw, [
    ".dd.",
    "dppd",
    "dpPd",
    "dddd"
  ], { d: "#a86c30", p: "#e89890", P: "#c86c68" });
  ell(8, 12, 5.6, 5, HI);
  // 閉じた目と鼻
  art(3, 11, [
    "k..k...k..k",
    ".kk.....kk."
  ], { k: "#251728" });
  ell(8, 14, 2.4, 1.6, "#fff0d4");
  rect(7, 13, 2, 1, "#e4707c");
  px(3, 14, "#ff9c94"); px(4, 14, "#ff9c94"); px(12, 14, "#ff9c94"); px(13, 14, "#ff9c94");
  // 抱えたふさふさの尾
  part(() => art(4, 15, [
    "............TTT.",
    "...........TtTTT",
    "..TTTTTTTTTTTTtT",
    ".TtTTtTTtTTtTTTe",
    "TTTTTTTTTTTTTTe.",
    "..eeeeeeeeeeee.."
  ], { T: "#a8662a", t: "#f4c480", e: "#7c4a20" }));
  rect(6, 16, 2, 2, "#fcd0bc"); rect(11, 16, 2, 2, "#fcd0bc");
  [0, 1].forEach(i => {
    const t = (f + i * 24) % 48;
    if (t >= 30) return;
    const x = 16 + Math.floor(t / 10), y = 6 - Math.floor(t / 8);
    dot(x, y, "#968db3"); dot(x + 1, y, "#968db3"); dot(x, y + 1, "#968db3");
    if (t >= 8 && t < 22) { dot(x + 2, y - 1, "#968db3"); dot(x + 1, y - 1, "#968db3"); }
  });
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
return dormouse_sleep_8bit;
},
function(){
const manul_cat_8bit = (() => {
  // マヌルネコ　12fps・48コマ
  const S = 24, N = 48;
  const K = "#251728";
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
  const sw = Math.round(Math.sin(f * Math.PI / 24));
  const MG = "#908c98", HI = "#b4b0b8", D = "#4c4858", C = "#f4eee4";
  ell(10, 15, 6.6, 5, MG);
  ell(10, 16.5, 3.4, 3.4, "#d8d0c8");
  px(5, 14, D); px(6, 15, D); px(15, 14, D); px(14, 15, D);
  art(5, 18, [
    ".gggg..gggg.",
    "gggggddggggg",
    "ggDgDddgDgDg"
  ], { g: HI, d: D, D: D });
  // 黒い輪模様の太い尾
  const tail = [[14, 18, 0], [16, 17, 0], [17, 15, sw], [17, 13, sw], [17, 11, sw * 2]];
  part(() => {
    tail.forEach(([x, y, dx], i) => rect(x + Math.max(-1, Math.min(0, dx)), y, 3, 3, i % 2 ? "#3c3448" : HI));
    rect(17 + Math.max(-1, Math.min(0, sw)), 9, 3, 3, "#2c2434");
  });
  part(() => art(2, 3, [
    "..GG.........GG..",
    ".GppG.......GppG.",
    "GGpGGGgGgGgGGGpGG",
    "GGGGGgGGgGGgGGGGG",
    "GGGGGGGGGGGGGGGGG",
    "GGGGGGGGGGGGGGGGG",
    "DGcccccGGGcccccGD",
    "GDcccccGGGcccccDG",
    "DGGccccccccccccGD",
    ".HHHccccccccHHHH.",
    "..HHHcccccccHHH.."
  ], { G: MG, g: D, p: "#c898a0", c: "#d8d0c8", D: D, H: HI }));
  const squint = f >= 24 && f < 36, blink = f === 8 || f === 9;
  for (const x of [5, 12]) {
    rect(x, 8, 3, 1, D);
    if (blink) rect(x, 10, 3, 1, K);
    else {
      rect(x, 9, 3, squint ? 1 : 2, "#f4c434");
      rect(x + 1, 9, 1, squint ? 1 : 2, K);
      if (squint) rect(x, 10, 3, 1, D);
    }
  }
  rect(9, 11, 2, 1, "#a4546c");
  line(8, 13, 9, 12, D); line(10, 12, 11, 13, D);
  px(3, 11, C); px(4, 11, C); px(15, 11, C); px(16, 11, C);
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
return manul_cat_8bit;
},
function(){
const leopard_gecko_8bit = (() => {
  // ヒョウモントカゲモドキ　12fps・48コマ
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
  const sw = Math.round(Math.sin(f * Math.PI / 24));
  const Y = "#f8c020", HI = "#ffe048", SP = "#3c2018", D = "#d89410";
  // 太い尾
  part(() => {
    rect(14, 15, 5, 3, Y);
    rect(17, 10, 4, 7, Y);
    rect(16, 7 + sw, 4, 4, Y);
    rect(14 + sw, 5 + sw, 3, 3, Y);
    px(13 + sw, 5 + sw, D);
    px(18, 11, SP); px(19, 13, SP); px(18, 14, SP); px(17, 8 + sw, SP); px(18, 9 + sw, SP); px(17, 16, SP);
  });
  part(() => {
    ell(11, 15.5, 4.6, 3, Y);
    rect(8, 18, 7, 1, "#fff0dc");
    px(11, 14, SP); px(12, 14, SP); px(14, 16, SP); px(10, 16, SP);
  });
  for (const x of [6, 13]) {
    part(() => {
      rect(x, 17, 2, 3, Y);
      px(x - 1, 20, "#ffe4c4"); px(x, 20, "#f4c498"); px(x + 2, 20, "#ffe4c4");
    });
  }
  part(() => art(2, 4, [
    "...yyyyyy...",
    ".yyHHHHyyyy.",
    "yHHyyyyySSy.",
    "yHyyyyyyySyy",
    "yyyyyyyyyyyy",
    "yyyyyyyyyyyy",
    "yyyyyyyyyySy",
    "yyyyyyyyyyy.",
    "SSSSyyyyyy..",
    ".wwwwwwwy...",
    "..wwwwww...."
  ], { y: Y, H: HI, S: SP, w: "#fff0dc" }));
  if (f === 40 || f === 41) {
    line(5, 9, 6, 10, K); line(7, 10, 9, 10, K); line(10, 10, 11, 9, K);
  } else {
    art(5, 6, [
      ".kkkk.",
      "kWWkkk",
      "kWkekk",
      "kkkekk",
      "kkkkWk",
      ".kkkk."
    ], { k: "#2c1420", W: "#ffffff", e: "#140810" });
  }
  const t = f - 12;
  if (t >= 0 && t < 18) {
    const P = "#f884a4", Q = "#d4547c";
    const k = t < 3 ? 1 : t < 14 ? 2 : 1;
    rect(2, 12, 3, 2, P);
    if (k > 1) {
      rect(2, 9, 2, 4, P);
      const lick = t >= 6 && t < 12 ? Math.floor((t - 6) / 2) : 0;
      rect(3 + lick, 8, 3, 2, P);
      px(5 + lick, 9, Q);
    }
  }
  spark((f - 34 + 48) % 48, 19, 17);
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
return leopard_gecko_8bit;
},
function(){
const poison_dart_frog_8bit = (() => {
  // ヤドクガエル　12fps・48コマ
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
  const puff = [0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0][Math.floor(f / 2) % 12];
  const BL = "#1c5ce8", HI = "#3c90ff", DK = "#1434b8", SP = "#100c2c";
  art(2, 15, [
    "..ggGGGGGGGGGGg...g",
    ".gGGGGGGGGGGGGGGggG",
    "gllllllllllllllllG.",
    ".ggggglggggggglgg..",
    "...gggglllllllgg...",
    "......ggggggg......"
  ], { g: "#1c7428", G: "#54c444", l: "#98e464" });
  art(2, 3, [
    "...BBB.......BBB...",
    "..BHHBB.....BHHBB..",
    "..BBBBB.....BBBBB..",
    "..BBBBBBBBBBBBBBB..",
    "..BBBBBSBBBSBBBBB..",
    "..BBHHBBBSBBBBBBB..",
    "..BBHBBBBBBBBBBBB..",
    "...dddddddddddddd..",
    "..BBBBBBBBBBBBBBB..",
    ".BSSBBBBBBBBBBBSSB.",
    "BBSBBdBBBBBBBdBBSBB",
    "BBBBddBBBBBBBddBBBB",
    "dBBdBBdBBBBBdBBdBBd",
    "HH.HH.HH...HH.HH.HH"
  ], { B: BL, H: HI, d: DK, S: SP });
  // 膨らむ喉
  ell(11, 12.5 + puff * 0.5, 3.4 + puff, 2 + puff, "#90d0ff");
  if (puff) { px(10, 12, "#eafaff"); px(9, 13, "#eafaff"); }
  for (const x of [4, 14]) {
    if (f === 26 || f === 27 || f === 44) { line(x, 5, x + 1, 6, SP); line(x + 2, 6, x + 4, 5, SP); }
    else art(x, 4, [
      ".kkk.",
      "kWWkk",
      "kWkkk",
      ".kkk."
    ], { k: "#100818", W: "#ffffff" });
  }
  line(7, 10, 9, 11, SP); line(9, 11, 13, 11, SP); line(13, 11, 15, 10, SP);
  spark((f - 6 + 48) % 48, 3, 18, "#c4ff9c");
  spark((f - 30 + 48) % 48, 19, 17, "#c4ff9c");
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
return poison_dart_frog_8bit;
},
function(){
const japanese_white_eye_8bit = (() => {
  // メジロ　12fps・48コマ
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
  const peck = f % 24;
  const dip = peck < 10 ? [0, 0, 1, 2, 2, 1, 2, 1, 0, 0][peck] : 0;
  const flick = f % 16 < 8 && f % 8 >= 2 && f % 8 < 6 ? 1 : 0;
  const L = ["#1c782c", "#38a038", "#74c850"];
  art(13, 17, [".ggG...", "gGGGLg.", ".gGGgg.", "..gg..."], { g: L[0], G: L[1], L: L[2] });
  // 枝
  line(2, 20, 6, 18, "#5c3020"); line(6, 18, 14, 18, "#7c482c"); line(14, 18, 18, 15, "#7c482c");
  line(2, 19, 5, 18, "#a06c40"); line(6, 19, 13, 19, "#5c3020");
  art(2, 8 - flick * 2, [
    "ll...",
    "olll.",
    ".oooo",
    "..ooo"
  ], { o: "#748c18", l: "#bcd438" });
  px(8, 16, "#8c6458"); px(8, 17, "#8c6458"); px(11, 16, "#8c6458"); px(11, 17, "#8c6458");
  ell(9, 12.5, 4.8, 3.6, "#98b422");
  ell(10, 14, 3, 1.8, "#f8f4dc");
  art(5, 11, ["dddd..", ".oooo.", "..dddd"], { d: "#506410", o: "#748c18" });
  const hx = dip > 1 ? 1 : 0;
  art(8 + hx, 4 + dip, [
    "..llll..",
    ".lllooo.",
    "looWWWo.",
    "ooWWkWWoo",
    "ooWWWWWoo",
    "oooWWWooo",
    ".ooyyyyo.",
    "...yyyy.."
  ], { l: "#bcd438", o: "#98b422", W: "#ffffff", k: "#1c0c14", y: "#f4cc20" });
  px(12 + hx, 7 + dip, W);
  if (f === 18 || f === 19) rect(11 + hx, 7 + dip, 3, 1, K);
  else rect(12 + hx, 7 + dip, 1, 2, "#1c0c14");
  art(17 + hx, 7 + dip, ["b..", "bbb", "b.."], { b: "#4c3c44" });
  const tsubaki = (x, y) => art(x, y, [
    ".RRR.",
    "RrYrR",
    "RYyYR",
    "RrYrR",
    ".RRR."
  ], { R: "#e4283c", r: "#ff5860", Y: "#ffe458", y: "#c88c0c" });
  tsubaki(16, 11);
  tsubaki(3, 15);
  if (dip > 1) { dot(20, 6, "#ffe458"); dot(19, 5, "#ffe458"); }
  spark((f - 14 + 48) % 48, 19, 16);
  spark((f - 38 + 48) % 48, 4, 16);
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
return japanese_white_eye_8bit;
},
function(){
const crested_ibis_8bit = (() => {
  // トキ　12fps・48コマ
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
  const open = (1 - Math.cos(f * Math.PI / 24)) / 2, bob = f % 24 < 12 ? 0 : 1;
  const flut = f % 12 < 6 ? 0 : 1;
  const TK = "#ffc8c0", HI = "#ffe0d8", SH = "#f4a8ac", DP = "#e8909c", LG = "#d84838";
  // 片足立ち
  line(11, 16, 11, 19, LG); rect(10, 20, 4, 1, LG);
  line(8, 16, 7, 17, LG); line(7, 17, 9, 18, LG);
  part(() => {
    art(2, 14, ["..sss", ".ssp.", "sspp.", "pp..."], { s: SH, p: DP });
    ell(9.5, 13.5, 5, 3, TK);
    rect(12, 10, 3, 3, TK);
    rect(13, 8 + bob, 3, 3, TK);
  });
  // 冠羽と頭
  art(9, 3 + bob, flut ? ["p....", ".pp..", "..ppp", ".pp.."] : [".p...", "..p..", "pppp.", "..pp."], { p: DP });
  art(12, 4 + bob, [
    ".HHHH.",
    "HHHRRR",
    "HHRRyR",
    "HHRRRR",
    ".HHRR."
  ], { H: HI, R: "#e8303c", y: "#ffd428" });
  if (f === 14 || f === 15) rect(16, 6 + bob, 2, 1, K);
  else px(16, 6 + bob, K);
  // 下に曲がった黒いくちばし
  px(18, 6 + bob, "#3c3040"); px(18, 7 + bob, "#3c3040"); px(19, 7 + bob, "#3c3040");
  px(19, 8 + bob, "#3c3040"); px(20, 9 + bob, "#3c3040"); px(20, 10 + bob, "#e0382c");
  // 半分ふわりと広げる翼
  const d = Math.round(open * 3);
  part(() => art(3, 11 - d, d < 2 ? [
    ".........",
    "ppSSHHH..",
    ".pSSHHHH.",
    "..pSSHHH.",
    "....ppS.."
  ] : [
    "p.p......",
    "pSpS.....",
    ".pSHSS...",
    "..pSHHHS.",
    "....SHHH.",
    "......SS."
  ], { p: DP, S: SH, H: HI }));
  spark((f - 24 + 48) % 48, 5, 19, "#ffc8d4");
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
return crested_ibis_8bit;
},
function(){
const silkworm_cocoon_8bit = (() => {
  // カイコと繭　12fps・48コマ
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
  const chew = f % 12 < 6;
  const bite = Math.floor(f / 12);
  art(2, 4, [
    ".......ggg.........",
    "....gggGGGggg......",
    "..ggGGGGlGGGGggg...",
    ".gGGlGGGlGGGGGGGg..",
    ".gGGGlGGlGGGlGGGGg.",
    "gGGGGGlGlGGlGGGGGGg",
    "gGGGGGGGlGlGGGGGGGg",
    "gGGllGGGlGGGGGGGGGg",
    "gGGGGllGlGGGllllGGg",
    "gGGGGGGllGlllGGGGg.",
    ".gGGGGGGllGGGGGGGg.",
    ".ggGGGGGlGGGGGGgg..",
    "...gggGGlGGGggg....",
    "......ggllgg.......",
    "........l.........."
  ], { g: "#22802c", G: "#34a834", l: "#a0e868" });
  // かじり跡
  for (let y = 8; y <= 13; y++) for (let x = 2; x <= 3 + (bite > 1 ? 1 : 0); x++) g[y * S + x] = "";
  part(() => art(12, 3, [
    "..WWW.",
    ".WWWWW",
    "WWWsWW",
    "WWsWWW",
    "WWWWsW",
    "WsWWsW",
    "WWssWW",
    ".WWWW.",
    "..ss.."
  ], { W: "#ffffff", s: "#c4c4dc" }));
  // 体を波打たせる蚕
  [[15, 15], [13, 15], [11, 15], [9, 15]].forEach((p, i) => {
    const w = Math.sin(f * Math.PI / 6 - i * 1.2) > 0.4 ? 1 : 0;
    part(() => {
      art(p[0], p[1] - w, [".W.", "WWW", "WsW", "WsW"], { W: "#f4f4fc", s: "#d8d8e8" });
      px(p[0] + 1, p[1] + 4 - w, "#c4a47c");
    });
  });
  const hy = chew ? 11 : 12;
  part(() => art(4, hy, [
    ".WWWW.",
    "WkWWWW",
    "WkWWPW",
    "mmWWWW",
    ".WWWW."
  ], { W: "#ffffff", k: "#251728", m: "#6c4c40", P: "#ffb4bc" }));
  if (!chew) { dot(2, 16, "#a0e868"); dot(3, 18, "#60c844"); }
  spark((f - 4 + 48) % 48, 16, 8, "#c4d4ff");
  spark((f - 20 + 48) % 48, 13, 13, "#c4d4ff");
  spark((f - 36 + 48) % 48, 18, 12, "#c4d4ff");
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
return silkworm_cocoon_8bit;
}
]);
