window.pixelBatch("4411-8bit",[
function(){
const binturong_8bit = (() => {
  // ビントロング　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", b: "#9a5e2c", B: "#633420", R: "#8a1226", P: "#ffb4bc", o: "#f7901e", y: "#ffd24a", g: "#6cc444", G: "#2c7a34", s: "#a6acbe", S: "#6a6c84", k: "#42384e" };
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
    const yawn = f >= 12 && f < 34 ? 2 : (f >= 8 && f < 38 ? 1 : 0);
    const curl = Math.round(Math.sin(p));
    // 胴
    art(7, 7, [
      "..kkkkk..",
      ".kkSkkkk.",
      "kkSkkkSkk",
      "kkkkSkkkk",
      "kSkkkkkSk",
      "kkkkSkkkk",
      ".kkkkkkk."
    ]);
    // 枝と脚・葉
    art(2, 15, ["bbbbbbbbbbbbbb", "BBBBbBBBBBBbBB"], true);
    art(7, 13, ["kk", "kk", "mm"], true);
    art(12, 13, ["kk", "kk", "mm"], true);
    art(2, 17, ["gg.", "Ggg", ".G."]);
    // くるりと巻き直す長い太い尾
    art(13, 7 + curl, [
      "kk....",
      "kSSk..",
      ".kkSk.",
      "...kSk",
      "...kkk"
    ], true);
    art(12 + curl, 12 + curl, [
      "....kSk",
      "....kSk",
      "kk..kSk",
      "kSk.kSk",
      "kSSkSkk",
      ".kkkkk."
    ], true);
    // 頭
    const hy = yawn === 2 ? 0 : 1;
    art(2, 3 + hy, [
      "s.........s",
      "ks.......sk",
      "kks.....skk",
      ".kkkkkkkkk.",
      "kkkkkkkkkkk",
      "kkkkkkkkkkk",
      "kkSSSSSSSkk",
      ".kSSSPSSSk.",
      "..SSSSSSS.."
    ], true);
    if (yawn) {
      for (const x of [4, 8]) { put(x, 8 + hy, "s"); put(x + 1, 7 + hy, "s"); put(x + 2, 8 + hy, "s"); }
      art(5, 10 + hy, yawn === 2 ? ["WRRRW", "RRRRR", ".PPP."] : [".RRR.", ".PPP."]);
    } else {
      for (const x of [4, 9]) {
        if (f === 44 || f === 45) { put(x, 8 + hy, "o"); put(x + 1, 8 + hy, "o"); }
        else { put(x, 7 + hy, "y"); put(x + 1, 7 + hy, "y"); put(x, 8 + hy, "o"); put(x + 1, 8 + hy, "K"); }
      }
      put(7, 11 + hy, "K");
    }
    dot(1, 10 + hy, "S"); dot(13, 10 + hy, "S"); dot(1, 12 + hy, "S"); dot(13, 12 + hy, "S");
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
return binturong_8bit;
},
function(){
const aardwolf_8bit = (() => {
  // アードウルフ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", p: "#ff7a68", P: "#ffb4bc", s: "#a6acbe", S: "#6a6c84", k: "#42384e" };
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
    const lick = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? (44 - f) / 6 : 0;
    const hy = Math.round(lick * 5);
    const sw = Math.sin(p * 2) > 0 ? 1 : 0;
    // ふさふさの尾
    art(16, 11, ["tt..", "ttt.", ".kt.", ".tt."]);
    art(17 + sw, 15, ["kk", "kk", "k."]);
    // 奥の脚
    for (const x of [10, 15]) art(x, 15, ["bb", "bb", "bb", "bb", "kk"]);
    // 立てたたてがみ
    for (let k = 0; k < 5; k++) {
      const x = 9 + k * 2, h = (k + sw) % 2 ? 3 : 2;
      rect(x, 10 - h, 1, h, "k");
      rect(x + 1, 9, 1, 1, "b");
    }
    // 縦縞の胴
    art(8, 10, [
      "ttttttttt.",
      "tkttkttktt",
      "tkttkttktt",
      "tkttkttktt",
      ".mmmmmmmm."
    ], true);
    // 手前の脚
    for (const x of [8, 13]) art(x, 15, ["tt", "kt", "tt", "kk", "kk"], true);
    // 首
    for (let k = 0; k < 3; k++) line(9 + k, 12, 6 + k, 9 + hy, "t");
    // 頭と耳
    const perk = f % 24 < 3 ? 1 : 0;
    art(2, 5 + hy, [
      ".k....k.",
      ".kt..tk.",
      ".tPt.tPt",
      ".ttttttt",
      "mtKWtttt",
      "kkkttttm",
      "kkkkmmm.",
      ".kk....."
    ], true);
    if (perk) { put(3, 4 + hy, "k"); put(8, 4 + hy, "k"); }
    if (f > 44) { put(4, 9 + hy, "k"); put(5, 9 + hy, "k"); }
    // 長い舌
    if (lick === 1) {
      const out = Math.sin((f - 18) * Math.PI / 5) > 0;
      art(3, 18, out ? [".p", "pp"] : [".p"]);
      if (!out) dot(2, 20, "s");
    }
    dot(6, 20, "S"); dot(12, 20, "s");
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
return aardwolf_8bit;
},
function(){
const douc_langur_8bit = (() => {
  // アカアシドゥクラングール　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", b: "#9a5e2c", B: "#633420", D: "#3f1f1c", r: "#d92a35", R: "#8a1226", o: "#f7901e", g: "#6cc444", G: "#2c7a34", l: "#b4e668", s: "#a6acbe", S: "#6a6c84", k: "#42384e", h: "#d4d9e4", f: "#ffd0a4" };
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
    const chew = f % 8 < 4 ? 0 : 1;
    const bob = f % 16 < 8 ? 0 : 1;
    const sway = Math.round(Math.sin(p));
    // 長い白い尾
    art(16, 10, ["W..", "WW.", ".WW"]);
    art(17 + sway, 13, [".W", ".h", "W.", "W.", ".W", ".h"]);
    // 枝
    art(2, 16, ["bbbbbbbbbbbbbbb", "BBBbBBBBBBBbBBB"]);
    // 胴と白い腕・赤い脚
    art(6, 11, [
      ".ssssssss.",
      "WWssssssWW",
      "WWssssssWW",
      "WWssssssWW",
      ".ssssssss."
    ]);
    art(3, 14, ["..rrr...", ".rrrrr..", "rrrrrr..", "RR.kkk.."], true);
    art(11, 14, ["...rrr..", "..rrrrr.", "..rrrrrr", "..kkk.RR"], true);
    // 頭
    art(5, 3 + bob, [
      "...SSSSSS...",
      "..ssssssss..",
      ".sooooooooS.",
      "ssoDDooDDoss",
      "WsoWKooWKosW",
      "WWofffffffWW",
      "WWWffffffWWW",
      ".WWWmmmmWWW.",
      "..WW....WW.."
    ], true);
    put(10, 9 + bob, "b"); put(12, 9 + bob, "b");
    if (f > 43) { put(8, 7 + bob, "o"); put(13, 7 + bob, "o"); }
    put(10, 10 + bob, "K"); put(11, 10 + bob, chew ? "K" : "b");
    // 葉と手
    art(2, 11 + chew, [
      "gg....",
      "lggg..",
      ".gllgg",
      "..GggG",
      "...GG."
    ], true);
    art(7, 14, ["WW", "kk"], true);
    if (chew) { dot(4, 10, "g"); dot(17, 8 + f % 8, "g"); }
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
return douc_langur_8bit;
},
function(){
const golden_pheasant_8bit = (() => {
  // キンケイ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", r: "#d92a35", R: "#8a1226", o: "#f7901e", y: "#ffd24a", Y: "#fff29c", g: "#6cc444", G: "#2c7a34", c: "#62bdea", C: "#2b6fb8", k: "#42384e" };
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
    const fan = Math.sin(p) > 0.4 ? 1 : 0;
    const turn = Math.round(Math.sin(p * 2) * 0.8);
    const nod = f % 24 < 6 ? 1 : 0;
    const wave = Math.sin(p * 2) > 0 ? 1 : 0;
    // とても長い斑の尾
    line(13, 13, 19, 7 + wave, "r");
    art(13, 12, [
      "ttt....",
      "tbtt...",
      "ttbtt..",
      ".ttbt..",
      "..tbtt.",
      "...ttbt",
      "....rtt",
      ".....rr"
    ], true);
    // 脚
    for (const x of [7, 10]) art(x, 16, [".t", ".t", "ttt"]);
    // 赤い腹・緑の背・金の腰・青い翼
    art(6, 11, [
      "rrrGGg...",
      "rrrGGGyy.",
      "rrrCCCCyy",
      "rrrrCcCCt",
      ".rrrrCCC.",
      "..RRRR..."
    ], true);
    // 縞の襟飾り
    art(8 + turn, 6 + nod, fan ? [
      "ooooo..",
      "kkkkko.",
      "oooooo.",
      "okkkkko",
      "ooooooo",
      ".kkkk.."
    ] : [
      "oooo...",
      "kkkko..",
      "ooooo..",
      ".kkkko.",
      "..ooo.."
    ], true);
    // 金の冠羽と顔
    art(4 + turn, 3 + nod, [
      "..yyyyy...",
      ".yYYYYyy..",
      ".mmmyyyyy.",
      ".mKmm..yyy",
      ".mmmm...yy",
      "..mm....."
    ], true);
    art(3 + turn, 6 + nod, [".t", "tt"]);
    if (f > 44) put(6 + turn, 6 + nod, "t");
    if (f % 24 >= 12 && f % 24 < 18) spark(16, 4, f % 24 < 15, "y");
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
return golden_pheasant_8bit;
},
function(){
const fairy_pitta_8bit = (() => {
  // ヤイロチョウ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#f4ead8", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", r: "#d92a35", p: "#ff7a68", P: "#ffb4bc", g: "#6cc444", G: "#2c7a34", c: "#62bdea", C: "#2b6fb8", a: "#c8ecff", s: "#a6acbe", S: "#6a6c84", k: "#42384e" };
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
    const t = f % 24;
    const h = t < 12 ? Math.round(Math.sin(t / 12 * Math.PI) * 3) : 0;
    const flick = f % 12 < 6 && f % 12 > 0 ? 1 : 0;
    // 地面の草
    art(2, 17, ["g..", "gGg", "GGG"]);
    art(17, 17, ["..g", "gGg", "GGG"]);
    const y = 6 - h;
    // 脚
    for (const x of [7, 11]) art(x, y + 10, h ? [".p", "pp"] : [".p", ".p", "pp."]);
    // 尾
    art(15, y + 5 - flick * 2, [".cC", "CCC", "CC."], true);
    // 丸い体
    art(3, y, [
      "...bttttb.....",
      ".bbtttttttg...",
      "kkkkkkkkkkgg..",
      "mWKkkkkkkggGg.",
      "mKKmmmmmggGGgg",
      "mmmmmmmccccGgg",
      ".mmmmmcccaccg.",
      ".wmmmmmCCCCC..",
      "..mmrrrrrr....",
      "...mrrrrr....."
    ]);
    if (t > 20) { put(4, y + 3, "k"); put(5, y + 4, "k"); put(4, y + 4, "k"); put(5, y + 3, "k"); put(4, y + 4, "m"); }
    // くちばし
    art(2, y + 4, [".k", "kk"]);
    put(2, y + 4, "S");
    put(7, y + 5, "P");
    if (t >= 12 && t < 17) { const d = t - 11; dot(6 - d / 2, 20 - d / 2, "s"); dot(15 + d / 2, 20 - d / 2, "s"); }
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
return fairy_pitta_8bit;
},
function(){
const king_cobra_hood_8bit = (() => {
  // キングコブラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", w: "#f4ead8", m: "#e6c690", t: "#cf9448", b: "#9a5e2c", B: "#633420", r: "#d92a35", Y: "#fff29c" };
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
    const sx = Math.round(Math.sin(p) * 1.4);
    const flick = f % 12 < 6 ? [1, 2, 3, 3, 2, 1][f % 6] : 0;
    // とぐろ
    art(2, 15, [
      "...tttttttttttt...",
      ".ttbtbtbtbtbtbttt.",
      "tttttttttttttttttt",
      ".bbmbbmbbmbbmbbbt.",
      "...bbbbbbbbbbbb..."
    ]);
    art(17, 13, [".t", "tb", "t."]);
    // 持ち上げた胴
    const nx = 9 + Math.round(sx / 2);
    art(nx, 13, ["bwwb", "bmmb", "bwwb"], true);
    // 頭巾
    art(5 + sx, 5, [
      "...tttttt...",
      ".ttbttttbtt.",
      "ttBwBwwBwBtt",
      "ttBBmmmmBBtt",
      "tttbwwwwbttt",
      ".ttbmmmmbtt.",
      "..tbwwwwbt..",
      "...bmmmmb..."
    ], true);
    // 頭
    art(7 + sx, 2, [
      "..tttt..",
      ".tttttt.",
      "tKYttYKt",
      "tttttttt",
      ".tmmmmt.",
      "..bbbb.."
    ], true);
    // 二股の舌
    if (flick) {
      const x = 10 + sx;
      for (let k = 0; k < flick; k++) put(x, 8 + k, "r");
      if (flick === 3) { put(x - 1, 11, "r"); put(x + 1, 11, "r"); }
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
return king_cobra_hood_8bit;
},
function(){
const sea_hare_8bit = (() => {
  // アメフラシ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", P: "#ffb4bc", g: "#6cc444", G: "#2c7a34", c: "#62bdea", a: "#c8ecff", V: "#c884d8", u: "#94506e", U: "#603050", S: "#6a6c84" };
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
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない粒（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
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
    const bump = x => Math.round(Math.sin(p * 2 - x * 0.6) * 0.8);
    const slide = Math.floor(f / 4) % 4;
    const h = bump(1);
    // 海底の小石と海藻
    for (let k = 0; k < 4; k++) {
      const x = 2 + (k * 5 + 20 - slide - Math.floor(f / 8)) % 17;
      rect(x, 19, 2, 1, "S");
    }
    const w = Math.round(Math.sin(p));
    art(18, 12, [".g", "g.", ".g", "g.", ".g", ".G"]);
    if (w > 0) put(19, 11, "g");
    // 体
    art(4, 11, [
      "....uuuuuu....",
      "..uuuUuuuuu...",
      ".uuuuuuPuuuuu.",
      "uuUuuPuuuUuuu.",
      "uuuuuuuuPuuuuu",
      "UUuUUuUUuUUuUU"
    ]);
    rect(3 - (h > 0 ? 1 : 0), 17, 16 + (h > 0 ? 1 : 0), 1, "U");
    // ひらひらの背の膜
    for (let x = 8; x <= 16; x++) {
      const top = 8 + bump(x) + (x % 3 === 0 ? -1 : 0) + (x > 13 ? x - 13 : 0);
      for (let y = top; y <= 12; y++) put(x, y, y === top ? "P" : x % 3 === 2 ? "u" : "V");
    }
    line(8, 13, 15, 13, "U");
    // 頭と二本の角
    art(2, 11 + h, [
      "..uuu..",
      ".uuuuu.",
      "uuuuuuu",
      "uKWuuuu",
      "uKKuuuu",
      "uuPPuu.",
      ".uuuu.."
    ], true);
    if (f > 44) { put(3, 14 + h, "u"); put(4, 14 + h, "u"); put(3, 15 + h, "K"); put(4, 15 + h, "K"); }
    art(2 + (h < 0 ? 1 : 0), 6 + h, ["P.", "uu", ".u", ".u", ".uu"]);
    art(7 - (h < 0 ? 1 : 0), 6 + h, [".P", "uu", "u.", "u.", "u."]);
    for (const [x, y] of [[14, 6], [17, 8]]) {
      const t = (f + (x > 15 ? 12 : 0)) % 24;
      dot(x, y - Math.floor(t / 6), "c");
      if (t > 12) { dot(x + 1, y - Math.floor(t / 6), "a"); dot(x, y - Math.floor(t / 6) - 1, "a"); }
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
return sea_hare_8bit;
},
function(){
const sea_squirt_8bit = (() => {
  // ホヤ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#d92a35", R: "#8a1226", p: "#ff7a68", o: "#f7901e", y: "#ffd24a", c: "#62bdea", a: "#c8ecff", s: "#a6acbe", S: "#6a6c84" };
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
    const open = Math.sin(p * 2) > 0 ? 1 : 0;
    const open2 = Math.sin(p * 2 + 2) > 0 ? 1 : 0;
    // 上の二つの口
    function siphon(x, y, o) {
      art(x, y, o ? [
        "oppppo",
        "pRRRRp",
        ".oooo.",
        ".oooo.",
        "..ooo.",
        "..ooo."
      ] : [
        "..pp..",
        ".pRRp.",
        ".oooo.",
        ".oooo.",
        "..ooo.",
        "..ooo."
      ], true);
    }
    siphon(4, 3, open);
    siphon(12, 5, open2);
    // ごつごつした本体
    const br = Math.sin(p * 2) > 0.5 ? 1 : 0;
    art(4 - br, 8, br ? [
      "...ooooooooo....",
      ".ooyooorooyooo..",
      "ooooorooooooooo.",
      "oyooooooyooorooo",
      "ooorooooooooooyo",
      "rooooyoorooyoooo",
      "orooooooooooooro",
      ".rrooyooorooorr.",
      "..rrrrrrrrrrrr.."
    ] : [
      "..ooooooooo...",
      ".oyooorooyooo.",
      "ooooorooooooo.",
      "oyooooooyooroo",
      "ooorooooooooyo",
      "rooooyoorooyoo",
      "orooooooooooro",
      ".rrooyooorrrr.",
      "..rrrrrrrrrr.."
    ], true);
    for (const [x, y] of [[6, 10], [12, 9], [9, 12], [15, 12], [7, 14], [13, 15]]) { put(x, y, "y"); put(x + 1, y, "o"); put(x, y + 1, "r"); put(x + 1, y + 1, "r"); }
    // 岩
    art(2, 17, ["..sssssssssssss...", "SSsSSSsSSSSSsSSSSS", "SSSSSSSSSSSSSSSSSS"], true);
    // 泡
    for (const [x, y, off] of [[4, 4, 0], [4, 4, 12], [18, 6, 6], [18, 6, 18]]) {
      const t = (f + off) % 24;
      const yy = y - Math.floor(t / 8), xx = x - Math.floor(t / 10) * (x < 10 ? 1 : -1);
      dot(xx, yy, "c");
      if (t > 8 && t < 20) { dot(xx + 1, yy, "a"); dot(xx, yy - 1, "a"); }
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
return sea_squirt_8bit;
},
function(){
const tiger_beetle_8bit = (() => {
  // ハンミョウ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", r: "#d92a35", y: "#ffd24a", g: "#6cc444", G: "#2c7a34", l: "#b4e668", c: "#62bdea", C: "#2b6fb8", a: "#c8ecff", s: "#a6acbe", S: "#6a6c84", k: "#42384e", h: "#d4d9e4" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0))) || 1;
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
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
    // 右へ走る → 止まって振り返る → 左へ走る → 振り返る
    const half = f % 24, mir = f >= 24;
    const moving = half < 10;
    const look = half >= 13 && half < 22;
    const off = moving && half < 5 ? 0 : 1;
    const bob = moving ? half % 2 : 0;
    const X = x => mir ? 21 - (x + off) : x + off;
    const P = (x, y, c) => put(X(x), y + bob, c);
    const L = (x0, y0, x1, y1, c) => line(X(x0), y0, X(x1), y1, c);
    const rows = (x, y, list) => list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
    const gait = i => moving && (half + i * 2) % 4 < 2 ? 1 : 0;
    // 細い脚
    [[[8, 13], [5 - gait(0), 14], [3, 18 - gait(0)]], [[11, 14], [10 + gait(1), 16], [8 + gait(1) * 2, 18]], [[13, 13], [16 + gait(0), 14], [17, 18 - gait(0)]]].forEach(l => {
      L(l[0][0], l[0][1], l[1][0], l[1][1], "g");
      L(l[1][0], l[1][1], l[2][0], l[2][1], "G");
    });
    // 金属光沢の翅
    rows(3, 8, [
      "..cccc...",
      ".caCrrcc.",
      "cCCrrrrGg",
      "CWrrgWrGG",
      "CCggggWGG",
      ".CCGGGGG."
    ]);
    // 胸と頭
    rows(11, 9, ["gg..", "lggg", "rrgg", "Gggg"]);
    rows(13, 7, [
      ".gggg.",
      "gllggg",
      "gggggg",
      "gggggg",
      ".GGGG."
    ]);
    // 複眼・触角・大顎
    const snap = !moving && half % 4 < 2 ? 1 : 0;
    if (look) {
      rows(13, 8, ["kk..kk", "kW..kW"]);
      L(14, 6, 11, 4, "k"); L(17, 6, 17, 4, "k"); P(10, 4, "k"); P(16, 3, "k");
      P(13, 12, "W"); P(13, 13, "W"); P(14 - snap, 14, "W"); P(18, 12, "W"); P(18, 13, "W"); P(17 + snap, 14, "W");
    } else {
      rows(16, 8, ["kkk", "kWk", "kkk"]);
      L(15, 6, 13, 4, "k"); P(12, 4, "k"); L(17, 6, 18, 4, "k"); P(18, 3, "k");
      P(17, 12, "W"); P(18, 12, "W"); P(18, 13 - snap, "W"); P(16, 13, "h"); P(17, 14 + snap, "W");
    }
    if (f % 12 < 6) spark(X(6), 9 + bob, f % 12 < 3, "a");
    if (moving && half > 2) for (const y of [8, 11, 15]) { dot(X(1), y, "s"); dot(X(2), y, "s"); }
    for (const x of [4, 12, 18]) dot(x, 20, "S");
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
return tiger_beetle_8bit;
},
function(){
const allosaurus_8bit = (() => {
  // アロサウルス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#e6c690", R: "#8a1226", y: "#ffd24a", x: "#bc5436", z: "#83301f", s: "#a6acbe" };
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
    const roar = f < 10 ? 0 : f < 14 ? 1 : f < 40 ? 2 : f < 44 ? 1 : 0;
    const shake = roar === 2 && f >= 18 && f < 36 ? f % 2 : 0;
    const tail = Math.round(Math.sin(p)) - (roar === 2 ? 1 : 0);
    // つり合いを取る尾
    art(14, 10, ["xxx..", "xxxx.", "zzxxx", "..zz."]);
    art(16, 7 + tail, ["...x", "..xx", ".xxz", "xxz.", "xz.."]);
    // 奥の脚
    art(9, 15, [".zz", "..zz", ".zz.", ".z..", "zzz."]);
    // 胴と首
    art(7, 9, [
      "xxxxx....",
      "xxxxxzxx.",
      "mmxxxxzxxx",
      "mmmxxxxxxx",
      "mmmmxxxxx.",
      ".mmmmxxx..",
      "...mm....."
    ], true);
    // 手前の脚
    art(10, 13, [
      ".zxxx.",
      "zxxxxx",
      "zxxxxx",
      ".zxxx.",
      "..xx..",
      ".xx...",
      "WxxW.."
    ], true);
    // 頭と大口
    const hy = (roar === 2 ? -1 : 0) + shake;
    const jaw = [0, 1, 3][roar];
    if (roar) {
      rect(3, 9 + hy, 6, jaw, "R");
      for (const x of [3, 5]) put(x, 8 + hy + jaw, "W");
    }
    art(3, 9 + hy + jaw, ["zxxxxxx", ".zzzxx."], true);
    art(2, 3 + hy, [
      ".....z.z..",
      "..xxxxxxx.",
      ".xxxxyKxxx",
      "xKxxxxxxxx",
      "xxxxxxxxxx",
      "xxxxxxxxx.",
      "WzWzWzxx.."
    ], true);
    // 小さな腕
    const a = roar === 2 ? 1 : 0;
    art(5, 14 - a, ["..xx", "xxz.", "W.W."], true);
    // 咆哮
    if (roar === 2) {
      const d = f % 4 > 1 ? 1 : 0;
      dot(2 - d, 15, "s"); dot(3, 17 + d, "s");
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
return allosaurus_8bit;
}
]);
