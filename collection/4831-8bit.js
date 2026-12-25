window.pixelBatch("4831-8bit",[
function(){
const tip_jar_button_8bit = (() => {
  // 投げ銭を送る　12fps・24コマ
  const S = 22, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#3a1830", p: "#ff7aa8", P: "#c8406c", h: "#ffb0cc", w: "#ffffff", g: "#cfeeff", G: "#80bce8", m: "#8a92ac", y: "#ffd24a", n: "#d89018", d: "#4a5070" };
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

  function scene(f) {
    const press = f < 4 ? 1 : 0;
    const sq = f >= 16 && f < 22 ? [1, 1, -1, -1, 0, 0][f - 16] : 0;
    // 瓶
    const x = 11 - (sq > 0 ? 1 : 0), w = 9 + (sq > 0 ? 1 : 0), top = 9 + sq;
    rect(x + 1, top, w - 2, 1, "g");
    rect(x, top + 1, w, 19 - top, "g");
    rect(x + w - 1, top + 2, 1, 17 - top, "G");
    rect(x + 1, top - 2, w - 2, 2, "m");
    rect(x + 3, top - 2, w - 6, 1, "d");
    for (const [cx, cy] of [[13, 18], [17, 18], [15, 17], [12, 15], [16, 15], [14, 13]]) { rect(cx - 1, cy, 3, 1, "y"); rect(cx - 1, cy + 1, 3, 1, "n"); }
    rect(12, 19, 8, 1, "n");
    rect(x + 1, top + 2, 1, 4, "w");
    // ボタン
    const y = 15 + press;
    rect(3, y, 5, 4, "p");
    rect(2, y + 1, 7, 2, "p");
    rect(2, y + 3, 7, 1, "P");
    rect(3, y, 5, 1, "h");
    paint(["w.w", "www", ".w."], 4, y + 1);
    if (press) { spark(2, 13, 1, "p"); spark(9, 13, 0, "p"); }
    // ハート
    for (let n = 0; n < 2; n++) {
      const u = ((f + 6 + n * 12) % 24) / 24;
      if (u >= 0.85) continue;
      const hx = (n ? 17 : 11) + Math.round(Math.sin(u * 7)), hy = 4 - Math.round(u * 3);
      [".h.h.", "hhhhh", ".hhh.", "..h.."].forEach((row, j) => {
        for (let i = 0; i < 5; i++) if (row[i] === "h") dot(hx - 2 + i, hy + j, n ? "p" : "P");
      });
    }
    // 飛ぶ硬貨
    if (f >= 2 && f < 18) {
      const u = (f - 2) / 15;
      const cx = 5 + 10 * u, cy = (1 - u) * (1 - u) * 13 + 2 * u * (1 - u) * -1 + u * u * 8;
      const wide = f % 4 === 2 ? 0 : 1;
      rect(cx - wide, cy - 1, wide * 2 + 1, 3, "y");
      put(cx, cy, "n");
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
return tip_jar_button_8bit;
},
function(){
const bouillabaisse_8bit = (() => {
  // ブイヤベース　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2c1420", r: "#d8303c", R: "#8c1828", h: "#ff7060", o: "#ffb040", O: "#e87420", s: "#b8c0d4", w: "#fff8ec", g: "#c8ccd8", k: "#2a2c48", b: "#4a5078", y: "#ffd24a", e: "#ff8450", G: "#58b848" };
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
    // 持ち手と鍋
    rect(2, 12, 2, 3, "s"); rect(18, 12, 2, 3, "s");
    rect(4, 11, 14, 7, "r");
    rect(5, 18, 12, 1, "R");
    rect(15, 12, 3, 6, "R");
    rect(5, 16, 12, 1, "y");
    rect(5, 12, 1, 3, "h");
    ell(10.5, 11, 7.6, 2.6, "s");
    ell(10.5, 11, 6.6, 1.7, "O");
    rect(7, 11, 8, 1, "o");
    // 白身魚の頭
    paint([
      "...g..",
      "..ggw.",
      ".wwwww",
      "wyKwwg",
      "wwwwwg",
      ".swwg."
    ], 4, 5);
    // 海老
    paint([
      "..eee.",
      ".ehhee",
      "eee.ee",
      ".e..ee",
      "....ee",
      "...eh."
    ], 11, 6);
    put(16, 9, "K");
    const tw = Math.round(Math.sin(ph * 2));
    line(16, 7, 18 + tw, 4, "r");
    // 黒い二枚貝
    [[7, 12, 0], [11, 11, 2.2], [15, 13, 4.3]].forEach(([x, y, o]) => {
      const open = Math.sin(ph + o) > 0;
      if (open) {
        rect(x - 1, y - 2, 3, 1, "k");
        rect(x - 1, y - 1, 3, 1, "y");
      }
      rect(x - 1, y, 3, 1, "k");
      rect(x, y + 1, 2, 1, "k");
      put(x - 1, y, "b");
    });
    put(9, 13, "G"); put(13, 10, "G"); put(5, 12, "G");
    // 湯気
    [[7, 4, 0], [11, 5, 0.45], [14, 3, 0.7]].forEach(([x, y, o]) => {
      const u = (f / 24 + o) % 1;
      if (u < 0.8) for (let k = 0; k < 3; k++) {
        const yy = y - Math.round(u * 2) - k + 1;
        dot(x + ((k + (f >> 3)) % 2), yy, "g");
      }
    });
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
return bouillabaisse_8bit;
},
function(){
const matamata_turtle_8bit = (() => {
  // マタマタ亀　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241410", b: "#a8682c", B: "#6c3c1c", d: "#4c2814", t: "#d89448", T: "#f0bc6c", g: "#5c8c38", w: "#ffffff", y: "#ffd24a", u: "#48a0e8", U: "#90d0ff" };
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
    const reach = Math.max(0, Math.sin(ph - 0.6));
    const hx = 6 - Math.round(reach * 2);
    const suck = f >= 8 && f < 30;
    const leg = Math.sin(ph * 2) > 0 ? 1 : 0;
    // 尾と奥脚
    line(18, 14, 20, 15 + leg, "B");
    rect(10 - leg, 16, 2, 2, "d");
    rect(16 + leg, 16, 2, 2, "d");
    // 細くくびれた首
    rect(hx + 2, 13, 10 - hx, 2, "B");
    for (let x = hx + 4; x < 9; x += 2) put(x, 15, "t");
    // 甲羅（三つの山）
    paint([
      "........t..",
      "...t...tB..",
      "..tbB..tbB.",
      "..tbB.tbbB.",
      ".tbbbBtbbbB",
      ".bbgbbbbgbB",
      "tbbbbbbbbbB",
      "bBtBtBtBtBd",
      ".dddddddd.."
    ], 8, 6);
    // 手前脚
    rect(9 + leg, 15, 2, 4, "t");
    rect(16 - leg, 15, 2, 4, "t");
    put(8 + leg, 18, "T"); put(15 - leg, 18, "T");
    // 枯れ葉の頭と筒の鼻
    paint([
      "....t",
      "..TTt",
      ".TTTT",
      "TTTTt",
      ".tttt",
      "..tb."
    ], hx, 8);
    rect(hx - 2, 11, 2, 1, "T");
    put(hx + 2, 11, "K"); put(hx + 2, 10, "w");
    line(hx, 12, hx + 3, 12, "d");
    if (suck && f % 6 < 4) rect(hx, 13, 3, 1, "K");
    // 小魚
    let fx = null, fy = 17;
    if (f < 30) { const u = f / 30; fx = 2 + u * u * Math.max(0, hx - 2); fy = 17 - u * u * 4; }
    else if (f > 34) { fx = 3; fy = 17 + (f % 12 < 6 ? 0 : 1); }
    if (fx !== null) {
      rect(fx, fy, 2, 2, "u");
      put(fx + 2, fy, "U"); put(fx - 1, fy - 1, "u"); put(fx - 1, fy + 2, "u");
      put(fx + 1, fy, "K");
    }
    for (let k = 0; k < 3; k++) {
      const u = (f / 24 + k / 3) % 1;
      dot(3 + k * 2, 7 - u * 4, "U");
      if (suck) dot(Math.max(1, hx - 2 - ((k * 3 - f + 96) % 5)), 9 + k * 3, "u");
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
return matamata_turtle_8bit;
},
function(){
const barong_8bit = (() => {
  // 聖獣バロン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2c1418", w: "#ffffff", W: "#d4dcec", r: "#e0303c", R: "#98182c", h: "#ff6c58", y: "#ffd24a", n: "#d08818", d: "#3c0c18", g: "#2ca87c", u: "#60c0f8" };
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
    const clack = f % 24 < 16 ? [0, 0, 1, 2, 2, 1, 0, 0][f % 8] : 0;
    const sw = Math.round(Math.sin(ph * 2));
    // 白いふさ毛
    [[4, 11], [17, 11], [4, 14], [17, 14], [6, 16], [15, 16], [10.5, 17]].forEach(([x, y], k) => {
      const d = Math.round(Math.sin(ph * 2 + k) * 0.6);
      ell(x, y, 2.6, 2.2, "w");
      put(x + d, y + 2, "W");
      put(x, y + 1, "W");
    });
    // 耳飾り
    for (const [x, s] of [[3, 1], [18, -1]]) {
      paint(["y..", "yy.", "ynn", "yy."].map(r => s < 0 ? r.split("").reverse().join("") : r), x - (s < 0 ? 2 : 0) - (s > 0 ? 1 : -1), 5);
      put(x, 9 + Math.max(0, sw * s), "g");
    }
    // 冠
    paint([
      ".....yy.....",
      "..y..yn..y..",
      ".yny.gg.yny.",
      ".yuyyyyyyuy.",
      "yyyyyyyyyyyy",
      "nrnnrnnrnnrn"
    ], 5, 2);
    // 顔（濃赤の縁でふさ毛と分ける）
    rect(5, 8, 12, 7, "R");
    rect(6, 8, 10, 6, "r");
    // 下あごと口
    rect(7, 13, 8, 2 + clack, "d");
    rect(9, 14 + clack, 4, 1, "h");
    rect(6, 15 + clack, 10, 2, "r");
    rect(7, 16 + clack, 8, 1, "R");
    for (let x = 7; x <= 14; x += 2) { put(x, 13, "w"); put(x + 1, 14 + clack, "w"); }
    put(6, 13, "w"); put(15, 13, "w");
    // 鼻と飛び出た目
    rect(9, 11, 4, 2, "h");
    put(9, 12, "d"); put(12, 12, "d");
    for (const x of [6, 13]) {
      rect(x, 8, 3, 1, "K");
      rect(x, 9, 3, 3, "w");
      rect(x + 1 + (x < 10 ? Math.max(0, sw) : Math.min(0, sw)), 10, 1, 2, "K");
    }
    rect(10, 8, 2, 2, "u");
    // 鏡のきらめき
    const sp = [[10, 8], [6, 5], [15, 5], [2, 4], [19, 4], [10, 2]][(f >> 3) % 6];
    spark(sp[0], sp[1], f % 8 > 1 && f % 8 < 6 ? 1 : 0, "w");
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
return barong_8bit;
},
function(){
const fur_anorak_8bit = (() => {
  // 毛皮縁のアノラック　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#2c1420", r: "#e03440", R: "#a01c30", h: "#ff7060", w: "#ffffff", W: "#e8d8c4", t: "#b89c80", d: "#1c0c18", a: "#6c1020", u: "#4880e0", U: "#a8d8ff", g: "#6c4434", y: "#ffd24a" };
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
    // 袖と手袋
    for (const s of [-1, 1]) {
      const m = x => s < 0 ? x : 21 - x;
      line(m(6), 12, m(3), 15, "r"); line(m(6), 13, m(3), 16, s < 0 ? "h" : "R"); line(m(5), 12, m(3), 14, "r");
      rect(Math.min(m(2), m(4)), 16, 3, 1, "w");
      rect(Math.min(m(2), m(4)), 17, 3, 2, "g");
    }
    // 胴と裾の刺繍帯
    rect(7, 11, 8, 9, "r");
    rect(6, 15, 10, 5, "r");
    rect(7, 12, 1, 5, "h");
    rect(14, 12, 1, 5, "R");
    rect(6, 17, 10, 2, "w");
    for (let x = 6; x < 16; x += 2) { put(x, 17, "u"); put(x + 1, 18, "r"); }
    rect(10, 13, 2, 4, "R");
    put(10, 14, "y");
    // フードと毛皮
    ell(10.5, 7.5, 6.6, 6, "r");
    for (let k = 0; k < 12; k++) {
      const a = k / 12 * Math.PI * 2;
      const wv = Math.sin(ph * 2 + k * 1.3);
      const x = 10.5 + Math.cos(a) * 4.4, y = 7.8 + Math.sin(a) * 4.2;
      ell(x, y, 1.6, 1.5, Math.sin(a) > 0.3 ? "W" : "w");
      if (wv > 0.5) put(10.5 + Math.cos(a) * 6, 7.8 + Math.sin(a) * 5.6, "W");
    }
    for (const q of [[6, 6], [15, 9], [8, 11], [13, 4], [6, 10]]) put(q[0], q[1], "t");
    ell(10.5, 8, 3.2, 3.2, "d");
    rect(9, 10, 4, 1, "a");
    // ひも
    const sw = Math.round(Math.sin(ph * 2) * 0.8);
    for (const x of [8, 13]) { put(x, 12, "w"); put(x + sw, 13, "w"); put(x + sw, 14, "W"); }
    // 雪
    [[2, 0], [19, 0.37], [3, 0.55], [18, 0.82], [5, 0.2], [16, 0.68]].forEach(([x, o]) => {
      const u = (f / 48 + o) % 1;
      const X = x + Math.round(Math.sin(u * 9 + x)), Y = 1 + Math.floor(u * 19);
      dot(X, Y, "u");
      if (x === 2 || x === 19) { dot(X - 1, Y, "U"); dot(X + 1, Y, "U"); dot(X, Y - 1, "U"); dot(X, Y + 1, "U"); }
    });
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
return fur_anorak_8bit;
},
function(){
const khao_man_gai_8bit = (() => {
  // カオマンガイ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#382420", W: "#ffffff", p: "#d4dcec", P: "#a8b0c8", c: "#fff2d4", C: "#e8cc98", t: "#b87c40", y: "#f0b848", s: "#8c4418", S: "#c07028", g: "#3c9c3c", G: "#b8e878", m: "#8890a8", a: "#9aa0b4" };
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
    // 皿
    ell(10.5, 15, 8.8, 4.4, "P");
    ell(10.5, 14.5, 8.8, 3.9, "p");
    ell(10.5, 14, 7.4, 3, "W");
    // ご飯の山
    ell(7, 12.5, 4.4, 3.6, "c");
    rect(3, 13, 9, 2, "c");
    for (const q of [[5, 11], [8, 10], [6, 13], [9, 12], [4, 13], [8, 14]]) put(q[0], q[1], "C");
    // 蒸し鶏の切り身
    paint([
      "yyy......",
      "cCtyyy...",
      "cCtcCtyy.",
      "cCtcCtcCy",
      "tCtcCtcCt",
      "...tCtcCt"
    ], 10, 9);
    // たれ
    const run = Math.sin(ph) > 0 ? 1 : 0;
    paint(["sSs....", ".sssSs.", "...sssS"], 11, 10);
    rect(12, 12, 1, 1 + run, "s");
    rect(15, 13, 1, 1 + run, "s");
    // きゅうり
    for (const [x, y] of [[4, 15], [7, 16], [10, 16]]) {
      paint([".gg.", "gGGg", ".gg."], x - 1, y);
    }
    // 香菜
    put(7, 8, "g"); put(8, 9, "g"); put(6, 9, "g"); put(7, 9, "G");
    // 小さじとしずく
    line(16, 5, 19, 2, "m");
    rect(11, 4, 6, 1, "s");
    rect(11, 5, 6, 1, "m");
    rect(12, 6, 4, 1, "P");
    const d = f % 12;
    put(13, 7, "s");
    if (d > 3) put(13, 7 + Math.floor((d - 3) / 3), "S");
    // 湯気
    [[3, 6, 0], [8, 4, 0.45], [19, 8, 0.7]].forEach(([x, y, o]) => {
      const u = (f / 24 + o) % 1;
      if (u < 0.8) for (let k = 0; k < 3; k++) dot(x + ((k + (f >> 3)) % 2), y - Math.round(u * 2) - k + 1, "a");
    });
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
return khao_man_gai_8bit;
},
function(){
const ekiben_vendor_8bit = (() => {
  // 駅弁の立ち売り　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#241828", u: "#2c58b8", U: "#60a0f0", d: "#1c2c60", s: "#ffd0a8", S: "#e8a078", h: "#3c2420", w: "#ffffff", r: "#e0303c", y: "#ffd24a", b: "#b06c30", B: "#784018", t: "#e0a860", g: "#38a058", o: "#ff8c30" };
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
    const bob = Math.sin(ph * 4) > 0.5 ? 1 : 0;
    const up = Math.round(Math.sin(ph * 2));
    // 脚
    rect(6, 17, 2, 2, "d"); rect(11, 17, 2, 2, "d");
    rect(5, 19, 3, 1, "B"); rect(11, 19, 3, 1, "B");
    // 法被
    rect(5, 10 + bob, 9, 7 - bob, "u");
    paint(["wsw", ".w."], 8, 10 + bob);
    put(6, 11 + bob, "U"); put(12, 11 + bob, "d");
    // 挙げた腕と弁当
    line(13, 11 + bob, 17, 9 + up, "u"); line(13, 12 + bob, 17, 10 + up, "U");
    rect(17, 8 + up, 2, 2, "s");
    rect(15, 4 + up, 5, 4, "w");
    rect(17, 4 + up, 1, 4, "r");
    rect(15, 6 + up, 5, 1, "r");
    // 頭と帽子
    rect(6, 6 + bob, 7, 5, "s");
    rect(5, 6 + bob, 1, 3, "h"); rect(13, 6 + bob, 1, 3, "h");
    rect(6, 5 + bob, 7, 1, "h");
    rect(6, 2 + bob, 7, 2, "u");
    rect(5, 3 + bob, 9, 2, "u");
    rect(7, 2 + bob, 3, 1, "U");
    put(9, 3 + bob, "y");
    rect(5, 5 + bob, 9, 1, "d");
    const blink = f % 24 === 20 || f % 24 === 21;
    for (const x of [7, 11]) {
      put(x, 8 + bob, "K");
      put(x, 7 + bob, blink ? "s" : "K");
    }
    put(6, 9 + bob, "S"); put(12, 9 + bob, "S");
    const shout = f % 12 < 7;
    put(9, 9 + bob, "r");
    if (shout) { put(9, 10 + bob, "r"); put(8, 9 + bob, "r"); }
    // 木箱と弁当の山
    rect(5, 12 + bob, 4, 2, "w"); rect(10, 12 + bob, 4, 2, "t");
    put(6, 12 + bob, "g"); put(6, 13 + bob, "g"); put(12, 12 + bob, "r"); put(12, 13 + bob, "r");
    rect(3, 14 + bob, 13, 3, "b");
    rect(3, 16 + bob, 13, 1, "B");
    rect(4, 14 + bob, 1, 2, "t"); rect(14, 14 + bob, 1, 2, "t");
    rect(8, 14 + bob, 3, 2, "w"); put(9, 14 + bob, "r");
    put(3, 13 + bob, "s"); put(15, 13 + bob, "s");
    // 呼び声の線
    if (shout) {
      const d = f % 12 < 3 ? 0 : 1;
      dot(3 - d, 5 - d, "o"); dot(4 - d, 6 - d, "o");
      dot(3 - d, 8, "o"); dot(2 - d, 8, "o");
      dot(3 - d, 11 + d, "o"); dot(4 - d, 10 + d, "o");
    }
    if (f % 24 < 12) spark(19, 1 + Math.max(0, up), f % 6 < 3 ? 1 : 0, "y");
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
return ekiben_vendor_8bit;
},
function(){
const magdeburg_hemispheres_8bit = (() => {
  // マグデブルクの半球　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#341c10", o: "#ffd24a", y: "#e8a820", n: "#b47414", N: "#7c4c10", w: "#fff8d0", b: "#a85c2c", B: "#6c3414", t: "#e8c088", r: "#e0303c", m: "#c0c8d8" };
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
    const tug = Math.max(0, Math.sin(ph * 2));
    const sh = tug > 0.6 ? f % 2 : 0;
    const pull = tug > 0.45 ? 1 : 0;
    const cy = 10 + sh;
    // 輪と綱と握り
    for (const s of [-1, 1]) {
      const m = x => s < 0 ? x : 21 - x;
      const hx = m(3 - pull);
      put(m(6), cy - 1, "m"); put(m(6), cy + 1, "m"); put(m(5), cy, "m");
      line(m(5), cy - 1, hx, cy - (pull ? 1 : 3), "t");
      line(m(5), cy + 1, hx, cy + (pull ? 1 : 3), "t");
      line(hx, cy - 4, hx, cy + 4, "b");
      put(hx, cy - 2, "o"); put(hx, cy + 2, "o");
    }
    // 半球
    ell(10.5, cy, 3.8, 6.4, "y");
    rect(13, cy - 3, 1, 7, "n");
    put(8, cy - 3, "w"); put(8, cy - 2, "w");
    rect(9, cy - 6, 1, 13, "o");
    rect(10, cy - 6, 2, 13, "N");
    rect(12, cy - 6, 1, 13, "o");
    // 排気弁と台座
    rect(10, cy + 7, 2, 2, "n");
    rect(9, 18, 4, 1, "y");
    rect(7, 19, 8, 1, "b");
    const gl = f % 24;
    if (gl < 8) spark(7 + gl / 2, cy + 3 - gl / 2, gl > 2 && gl < 6 ? 1 : 0, "w");
    // 引っ張りの矢印
    if (tug > 0.2) {
      for (const s of [-1, 1]) {
        const m = x => s < 0 ? x : 21 - x;
        dot(m(2), 3, "r"); dot(m(3), 3, "r"); dot(m(4), 3, "r");
        dot(m(3), 2, "r"); dot(m(3), 4, "r"); dot(m(1), 3, "r");
      }
    }
    if (tug > 0.7) { dot(7, 2, "n"); dot(8, 3, "n"); dot(10, 1, "n"); dot(11, 1, "n"); dot(14, 2, "n"); dot(13, 3, "n"); }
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
return magdeburg_hemispheres_8bit;
},
function(){
const portable_oxygen_cart_8bit = (() => {
  // 携帯酸素ボンベの台車　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#1c2034", g: "#58c850", G: "#2c8c3c", l: "#b0f080", w: "#ffffff", m: "#a8b0c4", M: "#687090", d: "#343850", u: "#3c8ce8", U: "#90ccff", r: "#e0303c" };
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
    const sw = Math.round(Math.sin(ph * 2) * 0.8);
    // 手引きの支柱
    line(3, 3, 5, 18, "m");
    rect(2, 2, 5, 1, "d");
    line(7, 3, 8, 8, "M");
    rect(5, 17, 9, 1, "M");
    // ボンベ
    rect(7, 8, 6, 10, "g");
    rect(8, 7, 4, 1, "g");
    rect(7, 9, 1, 8, "l");
    rect(12, 9, 1, 9, "G");
    rect(7, 11, 6, 4, "w");
    paint([".u.", "u.u", ".u."], 8, 11);
    rect(12, 11, 1, 4, "m");
    rect(7, 16, 6, 1, "d");
    // 調整器と圧力計
    rect(9, 5, 2, 2, "m");
    rect(8, 4, 4, 2, "M");
    ell(13.5, 4, 1.6, 1.6, "w");
    put(14, 4 - Math.max(0, Math.round(Math.sin(ph))), "r");
    put(13, 4, "r");
    // 車輪
    for (const x of [5, 13]) {
      ell(x, 18, 2.2, 2.2, "d");
      put(x, 18, "m");
      const a = ph * 2;
      put(x + Math.round(Math.cos(a)), 18 + Math.round(Math.sin(a)), "M");
    }
    // 細い管と鼻用の管先
    for (const q of [[11, 6], [12, 7], [13, 8], [14, 9], [14, 10], [14, 11], [15, 12], [15, 13], [16, 14], [17, 14], [18, 13], [19, 12], [19, 11], [18, 10 + sw]]) dot(q[0], q[1], "u");
    for (let x = 15; x < 20; x++) dot(x, 9 + sw, "u");
    dot(16, 8 + sw, "u"); dot(18, 8 + sw, "u"); dot(15, 10 + sw, "u");
    // 空気の粒
    for (let k = 0; k < 4; k++) {
      const u = (f / 16 + k / 4) % 1;
      const x = (k % 2 ? 18 : 16) + (k % 2 ? u * 2 : -u), y = 6 + sw - u * 5;
      dot(x, y, u < 0.5 ? "u" : "U");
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
return portable_oxygen_cart_8bit;
},
function(){
const knee_joint_8bit = (() => {
  // 膝関節　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#3c2030", w: "#fff4dc", W: "#ffffff", t: "#e0c098", c: "#60c0f8", C: "#3080d0", p: "#ff7aa8", P: "#c84070", y: "#ffd24a" };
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
    const bend = (1 - Math.cos(ph)) / 2;
    const a = bend * 0.95;
    const R = (x, y) => [9 + (x - 9) * Math.cos(a) - (y - 11) * Math.sin(a), 11 + (x - 9) * Math.sin(a) + (y - 11) * Math.cos(a)];
    // 大腿骨
    rect(7, 3, 4, 6, "w");
    ell(8.5, 3, 3, 1.4, "w");
    ell(7.5, 8.5, 2.8, 2.2, "w");
    ell(10.8, 8.8, 2.6, 2, "w");
    rect(10, 4, 1, 4, "t");
    put(7, 4, "W"); put(7, 5, "W");
    rect(6, 11, 7, 1, "c");
    // 脛の骨（曲げると奥へ）
    for (let y = 2; y <= 19; y++) {
      for (let x = 1; x <= 20; x++) {
        const dx = x - 9, dy = y - 11;
        const u = 9 + dx * Math.cos(a) + dy * Math.sin(a), v = 11 - dx * Math.sin(a) + dy * Math.cos(a);
        const head = v >= 12.5 && v < 14.8 && Math.abs(u - 9) <= 4;
        const shaft = v >= 14.5 && v < 18.6 && Math.abs(u - 9) <= 1.9;
        const foot = v >= 17.5 && v < 19.3 && Math.abs(u - 9) <= 2.6;
        if (head || shaft || foot) put(x, y, head && v < 13.5 ? "c" : u > 10 ? "t" : "w");
      }
    }
    // 十字の靱帯と内側の靱帯
    const c2 = R(11, 13), d2 = R(7, 13), m2 = R(5, 15);
    line(7, 10, c2[0], c2[1], "p");
    line(11, 10, d2[0], d2[1], "P");
    line(5, 8, 4.5 + bend, 11.5, "p");
    line(4.5 + bend, 11.5, m2[0], m2[1], "p");
    // 膝のお皿と腱
    const kx = 15, ky = 9 + Math.round(bend);
    const low = R(12, 15);
    line(12, 4, kx, ky - 2, "P");
    line(kx, ky + 2, low[0], low[1], "P");
    rect(kx - 1, ky - 1, 3, 4, "w");
    rect(kx + 1, ky, 1, 2, "t");
    // 動きの弧
    for (let n = 0; n < 5; n++) {
      const b = 1.15 - n * 0.14;
      dot(9 + 10 * Math.cos(b), 9.5 + 10 * Math.sin(b), n < 3 ? "c" : "C");
    }
    if (bend > 0.85) spark(18, 12, f % 4 < 2 ? 1 : 0, "y");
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
return knee_joint_8bit;
}
]);
