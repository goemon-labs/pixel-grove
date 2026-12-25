window.pixelBatch("4001-8bit",[
function(){
const unaju_box_8bit = (() => {
  // うな重　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#968db3");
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
  art(2, 8, [
    "..LLLLLLLLLLLLLLL..",
    ".LRRRRRRRRRRRRRRRL.",
    ".LRwwwwwwwwwwwwwRL.",
    ".LRwHHHHEwHHHHEwRL.",
    ".LRweeEEEweeEEEwRL.",
    "LRRwEEEeewEEEeewRRL",
    "LRRweeEEEweeEEEwRRL",
    "LRRwEEEEEwEEEEEwRRL",
    "LRRRwwwwwwwwwwwRRRL",
    "LLLLLLLLLLLLLLLLLLL",
    "LrrrrrrrrrrrrrrrrrL",
    "LLLLggLLLggLLLggLLL",
    ".LLLLLLLLLLLLLLLLL."
  ], { L: "#3a2233", R: "#d0302f", r: "#a81a28", w: "#fffaf0", E: "#b85a12", e: "#6a2a0c", H: "#f7b443", g: "#e8b84a" });
  // 蒲焼きの照りが流れる
  const sh = f % 24;
  for (let j = 0; j < 5; j++) {
    const x = 5 + sh - j;
    if ((x >= 6 && x <= 10) || (x >= 12 && x <= 16)) px(x, 11 + j, "#fff0b0");
  }
  steam(6, 6, 5, f, 0);
  steam(11, 6, 5, f, 1);
  steam(16, 6, 5, f, 2);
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
return unaju_box_8bit;
},
function(){
const tendon_bowl_8bit = (() => {
  // 天丼　12fps・48コマ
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#968db3");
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
  art(2, 2, [
    "....TT.......TT....",
    "....TTT.....TTT....",
    ".....TT.....TT.....",
    "......BH...HB......",
    ".....HBBb.bBBH.....",
    ".G...BBHb.bHBB..OO.",
    ".GG..bBBBbBBBb.OOOn",
    "..GG.BHBBbBBHB.OnOn",
    "..GGgbBBBbBBBbOOOnn"
  ], { T: "#ee4a2c", B: "#e9a62c", H: "#ffe892", b: "#a86010", G: "#58b83a", g: "#2f8a2c", O: "#ff9420", n: "#3c9a3a" });
  art(2, 11, [
    ".iiiiiiiiiiiiiiiii.",
    "iwwwwwwwwwwwwwwwwwi",
    "IIwwwwwwwwwwwwwwwII",
    "IIIIIIIIIIIIIIIIIII",
    "IIWIIIIWIIIIWIIIIWI",
    ".WIWIIWIWIIWIWIIWI.",
    ".IIIIIIIIIIIIIIIII.",
    "...IIIIIIIIIIIII...",
    ".....ddddddddd.....",
    ".....ddddddddd....."
  ], { I: "#2e469c", i: "#7896e4", d: "#1f2e6e", w: "#fffaf0", W: "#e8efff" });
  spark((f - 4 + 48) % 48, 8, 7);
  spark((f - 20 + 48) % 48, 14, 8);
  spark((f - 34 + 48) % 48, 4, 9);
  steam(11, 6, 5, f, 0);
  steam(20, 6, 4, f, 2);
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
return tendon_bowl_8bit;
},
function(){
const chirashi_sushi_8bit = (() => {
  // ちらし寿司　12fps・48コマ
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
  art(2, 4, [
    "......RRRRRRR......",
    "...RRRyYyyYyyRRR...",
    "..RyYPPyyGGyyyyYR..",
    ".RyyPqqPyyGGyPPyyR.",
    ".RYyyPPyLLLyPqqPYR.",
    "RyGGyyyLlLlLyPPyyyR",
    "RyyGGyyLLlLLyyyGGyR",
    "RYyyyPPyLLLyyGGyyYR",
    ".RyyPqqPyyyyyPPyyR.",
    ".rRyyPPyGGyYPqqPRr.",
    ".rrRRyyyyGGyyPPRrr.",
    ".rrrrRRRRRRRRRrrrr.",
    ".ggggggggggggggggg.",
    ".rrrrrrrrrrrrrrrrr.",
    "..ggggggggggggggg..",
    "...rrrrrrrrrrrrr..."
  ], { R: "#ee4c38", r: "#9c1422", y: "#ffd92e", Y: "#fff080", P: "#ff8c78", q: "#ffe0d6", G: "#35983a", L: "#fff8e6", l: "#a88a68", g: "#f4c440" });
  [[7, 7], [12, 5], [18, 9], [16, 14], [11, 12], [5, 13]].forEach((p, i) => spark((f - i * 8 + 48) % 48, p[0], p[1], "#fff8c4"));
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
return chirashi_sushi_8bit;
},
function(){
const hiyashi_chuka_8bit = (() => {
  // 冷やし中華　12fps・48コマ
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
  art(2, 4, [
    "........vvv........",
    "......TTvvvTT......",
    "......THHTTTT......",
    "......THTTTTT......",
    "....GGnTTTTTnYY....",
    "...nGGGnTTTnYYYn...",
    "..nnnGGGnnnYYYnnn..",
    ".BYYynnGGnnYnnPPPB.",
    "BWnYYYnnGgGnnPPPnWB",
    "BWnnnmnnGgGnnmnnnWB",
    "bBWWnnnnGgGnnnnWWBb",
    ".bBBWWWWWWWWWWWBBb.",
    "..bbBBBBBBBBBBBbb..",
    "....bbbbbbbbbbb....",
    "......bbbbbbb......"
  ], { v: "#54ac34", T: "#ea3424", H: "#ffd8c8", G: "#3c9c30", g: "#a8e070", n: "#ffd23c", m: "#b87c10", Y: "#ffa810", y: "#fff298", P: "#ff8a98", B: "#3a86e8", b: "#1f5cc0", W: "#f4f8ff" });
  // 水滴がつるりと滑る
  const slide = (x, y, at, len) => {
    const t = (f - at + 48) % 48;
    if (t >= 20) return;
    const d = Math.floor(t * len / 20);
    dot(x, y + d, "#ffffff"); dot(x, y + d + 1, "#7cc4f4");
  };
  slide(12, 6, 0, 3);
  slide(5, 11, 16, 4);
  slide(18, 11, 30, 4);
  spark((f - 8 + 48) % 48, 10, 7);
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
return hiyashi_chuka_8bit;
},
function(){
const tantanmen_bowl_8bit = (() => {
  // 担々麺　12fps・48コマ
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
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) px(x + i, y + j, pal[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#968db3");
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
  art(2, 7, [
    "......RRRRRRR......",
    "...RRRggoooooRRR...",
    "..RggGGgooooooooR..",
    ".RoGGGGwoMMMMooooR.",
    ".RooyyGwMMmMMMoyoR.",
    ".RoyyoooMMMMmMyyoR.",
    "..RooyyyooMMyyyoR..",
    ".kRRRoooooooooRRRk.",
    ".kkkRRRRRRRRRRRkkk.",
    ".kkrkkkrkkkrkkkrkk.",
    "..krkrkrkrkrkrkrk..",
    "...kkkkkkkkkkkkk...",
    "......ddddddd......"
  ], { R: "#d03428", o: "#e85a0c", y: "#ffd23c", M: "#96481c", m: "#e09448", G: "#34a83c", g: "#64cc4c", w: "#e0f8d0", k: "#4a3650", d: "#2c1c30", r: "#d8403c" });
  [[5, 12], [9, 14], [15, 14], [17, 9], [14, 16]].forEach((p, i) => {
    px(p[0], p[1], "#ff5010");
    if ((f + i * 8) % 24 < 6) dot(p[0], p[1], "#ffe060");
  });
  steam(6, 6, 5, f, 0);
  steam(11, 5, 4, f, 1);
  steam(16, 6, 5, f, 3);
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
return tantanmen_bowl_8bit;
},
function(){
const ebi_fry_plate_8bit = (() => {
  // エビフライ定食皿　12fps・48コマ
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
  ell(11, 13.5, 9.4, 6.6, "#b4c0dc");
  ell(11, 13, 8.2, 5.4, "#f8fbff");
  art(3, 6, [
    "..gGg....",
    ".GgLgGg..",
    "gLGgGLgG.",
    "GgGLgGgG.",
    ".GgGgG..."
  ], { g: "#88c44c", G: "#5c9c34", L: "#e4fcac" });
  const fry = (x, y) => {
    for (let i = 0; i <= 5; i++) rect(x + i, y - i, 3, 3, "#e49a1e");
    for (let i = 0; i <= 5; i++) {
      px(x + i, y - i, "#ffe47c");
      px(x + i + 2, y - i + 2, "#bc7012");
      if (i % 2) px(x + i + 1, y - i + 1, "#fcc23c");
    }
    art(x + 6, y - 8, ["..t", "t.T", "tTT", "TT."], { T: "#d42c1c", t: "#ff5c34" });
    line(x - 1, y, x - 1, y + 2, "#8c4a0c");
    line(x, y + 3, x + 2, y + 3, "#8c4a0c");
    line(x + 3, y + 2, x + 7, y - 2, "#8c4a0c");
  };
  fry(6, 12);
  fry(11, 15);
  art(3, 14, [
    "..ww..",
    ".wwgw.",
    "wgwwww",
    "ywwgwy",
    ".yyyy."
  ], { w: "#fff6d8", g: "#5ca434", y: "#e4c878" });
  const t = (f % 24) / 24;
  if (t < 0.75) {
    spark(3, 7 + Math.round(t * 9), 12 - Math.round(t * 9));
    dot(12 + Math.round(t * 7), 15 - Math.round(t * 7), "#ffffff");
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
return ebi_fry_plate_8bit;
},
function(){
const roll_cabbage_8bit = (() => {
  // ロールキャベツ　12fps・48コマ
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#968db3");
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
  ell(11, 13.5, 9.4, 5.6, "#f4f8ff");
  rect(4, 17, 15, 2, "#c4cce4");
  rect(7, 19, 9, 2, "#9ca4c4");
  rect(3, 17, 17, 1, "#3c68c4");
  ell(11, 13, 8, 4.2, "#d02c1c");
  const bob = Math.round(Math.sin(f * Math.PI / 12) * 0.7);
  const roll = (x, y) => {
    art(x, y, [
      ".aaaaaa.",
      "aHHCCCCa",
      "CCCHCCCc",
      "CCCCHCcc",
      "cCCCCHcc",
      ".dccccd."
    ], { a: "#c8e880", H: "#ecfcb4", C: "#9cca58", c: "#70a43c", d: "#4c7c2c" });
    line(x + 4, y, x + 5, y - 2, "#e8c078");
    px(x + 5, y - 3, "#fff0b4");
  };
  roll(3, 9 + bob);
  line(11, 10, 11, 14, "#780c10");
  roll(12, 10 - bob);
  for (let x = 4; x <= 18; x++) {
    const wave = Math.round(Math.sin(x * 0.9 + f * Math.PI / 12) * 0.6);
    rect(x, 15 + wave, 1, 2 - wave, "#d02c1c");
    px(x, 15 + wave, "#ff7844");
  }
  [[3, 13, 0], [11, 15, 7], [19, 13, 13], [8, 16, 18], [15, 16, 3]].forEach(([x, y, p]) => {
    const t = (f + p) % 24;
    if (t < 6) px(x, y, "#ffd0a8");
    else if (t < 10) { px(x, y - 1, "#ffe8cc"); px(x, y, "#ff8450"); }
  });
  steam(5, 6, 5, f, 0);
  steam(10, 7, 6, f, 2);
  steam(20, 7, 5, f, 1);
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
return roll_cabbage_8bit;
},
function(){
const zunda_mochi_8bit = (() => {
  // ずんだ餅　12fps・48コマ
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
  ell(11, 17, 9.4, 3.8, "#6c5474");
  ell(11, 16.5, 8, 2.6, "#382840");
  const mochi = (x, y, at) => {
    const t = (f - at + 48) % 48;
    const lift = t < 12 ? [0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0][t] : 0;
    const squash = t < 3 || (t > 7 && t < 10);
    const rows = squash ? [
      "..ZZZZ..",
      "ZHHZZZZZ",
      "ZZZzZZZZ",
      "wZZwwZZw",
      "wwwwwwww",
      ".ssssss."
    ] : [
      "..ZZZZ..",
      ".ZHHZZZ.",
      "ZHZZZzZZ",
      "ZZzZZZZZ",
      "wZZwwZZw",
      "wwwwwwww",
      ".ssssss."
    ];
    part(() => art(x, y - rows.length - lift, rows, { Z: "#9cd028", z: "#4c8c14", H: "#e8fc7c", w: "#ffffff", s: "#c4bcd0" }));
    if (t >= 12 && t < 20) spark(t - 12, x + 2, y - 5);
  };
  mochi(8, 13, 8);
  mochi(3, 18, 0);
  mochi(12, 18, 16);
  px(11, 18, "#9cd028"); px(11, 17, "#e8fc7c"); px(4, 18, "#9cd028");
  spark((f - 26 + 48) % 48, 12, 5);
  spark((f - 38 + 48) % 48, 5, 13);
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
return zunda_mochi_8bit;
},
function(){
const ningyoyaki_8bit = (() => {
  // 人形焼き　12fps・48コマ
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
  function steam(x, y, h, f, seed) {
    for (let k = 0; k < h; k++) {
      if ((k - Math.floor(f / 2) + seed * 3 + 48) % 6 >= 4) continue;
      dot(x + Math.round(Math.sin(k * 1.2 - f * Math.PI / 12 + seed * 2) * 0.8), y - k, "#968db3");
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
  rect(3, 18, 17, 1, "#d8a864");
  rect(2, 19, 19, 2, "#8c5c30");
  const hop = at => {
    const t = (f - at + 48) % 48;
    return t < 10 ? [-1, 1, 2, 3, 3, 3, 2, 1, -1, 0][t] : 0;
  };
  const pal = { B: "#e89828", b: "#9c4c10", h: "#ffdc80", k: "#5c2808", y: "#fcc050" };
  // 鳩・提灯・五重塔
  const a = Math.max(0, hop(0)), b = Math.max(0, hop(8)), c = Math.max(0, hop(16));
  part(() => art(2, 11 - a, [
    "..hhB.",
    "..BkByy",
    "b.BBB.",
    "bbBBBB",
    "bhhkBB",
    "bBkkBb",
    ".bbbb."
  ], pal));
  part(() => art(9, 8 - b, [
    "..h..",
    ".bbb.",
    "hhBBb",
    "bbbbb",
    "hBBBB",
    "bbbbb",
    "hBBBB",
    "bbbbb",
    "hBBBb",
    ".bbb."
  ], pal));
  part(() => art(14, 7 - c, [
    "...h...",
    "...B...",
    "..hBB..",
    ".bbbbb.",
    "..hBB..",
    ".bbbbb.",
    "..hBB..",
    "bbbbbbb",
    ".hBkBB.",
    ".hBkBB.",
    ".bbkbb."
  ], pal));
  steam(4, 7, 5, f, 0);
  steam(11, 4, 3, f, 1);
  steam(20, 6, 4, f, 2);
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
return ningyoyaki_8bit;
},
function(){
const kohakuto_candy_8bit = (() => {
  // 琥珀糖　12fps・48コマ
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
  ell(11, 17, 9.4, 3.8, "#a890b4");
  ell(11, 16.5, 8.2, 2.8, "#ece4f2");
  const gem = (x, y, r) => art(x, y, [
    "..ooo..",
    ".oLLLo.",
    "oLhhMdo",
    "oLhMMdo",
    "oMMMMdo",
    ".odddo.",
    "..ooo.."
  ], { o: r[0], d: r[1], M: r[2], L: r[3], h: r[4] });
  const B = ["#1c4ca8", "#3c84e0", "#70bcfc", "#b8e8ff", "#eafaff"];
  const V = ["#4c2490", "#7c48c8", "#ac7cec", "#d8b8ff", "#f4e8ff"];
  const P = ["#b4386c", "#e86c98", "#ff9cbc", "#ffd0e0", "#fff0f6"];
  const M = ["#14848c", "#30b4b0", "#6cdccc", "#b4f8e4", "#e8fff8"];
  gem(8, 3, B);
  gem(4, 6, V);
  gem(12, 6, M);
  gem(2, 11, P);
  gem(14, 11, B);
  gem(8, 9, P);
  gem(5, 13, M);
  gem(11, 13, V);
  [[11, 4], [4, 9], [7, 13], [15, 8], [19, 13], [16, 18], [11, 11], [3, 16]].forEach((p, i) => spark((f - i * 6 + 48) % 48, p[0], p[1], i % 2 ? "#ffe66d" : "#aef0ff"));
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
return kohakuto_candy_8bit;
}
]);
