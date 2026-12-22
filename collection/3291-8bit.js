window.pixelBatch("3291-8bit",[
function(){
const bishop_8bit = (() => {
  // 高位の司教　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    OY = 1;
    const B = bob(f), h = 4 + B, gold = "#f0b429", wh = "#f7f3e8", gl = (f % 12) < 6, sk = "#f7c9a0";
    person(f, { eyes: [9, 13], blink: [18, 29], top: "#b3223a", topD: "#7a1626", leg: "#b3223a", boot: "#6e3f1c" });
    rect(8, 15, 7, 4, "#b3223a"); rect(8, 18, 7, 1, gold); put(11, 16, "#7a1626"); put(11, 17, "#7a1626");
    rect(9, 11 + B, 5, 2, wh); rect(9, 14, 5, 1, wh); rect(10, 13, 1, 5, gold); rect(13, 13, 1, 5, gold);
    put(11, 12 + B, gold);
    // 白いミトラと髭
    rect(8, h + 1, 1, 4, wh); rect(14, h + 1, 1, 4, wh); rect(10, h + 5, 3, 2, wh);
    spr(8, h - 3, ["..www..", ".wwwww.", "wwwwwww", "GGGGGGG"], { w: wh, G: gold });
    rect(11, h - 3, 1, 3, gold); put(10, h - 2, "#cdd2e0"); put(12, h - 2, "#cdd2e0");
    // 黄金の牧杖
    for (let y = 7; y <= 20; y++) top(16, y, y % 2 ? gold : "#b8801a");
    top(16, 6, gold); top(17, 5, gold); top(18, 5, gold); top(18, 6, gl ? "#fff1a0" : gold);
    put(15, 14, "#b3223a"); put(15, 13, "#b3223a"); put(15, 15, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return bishop_8bit;
},
function(){
const vampirehunter_8bit = (() => {
  // 魔物ハンター　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), bk = "#1d1a26", sk = "#f7d5c0";
    for (let y = 13; y <= 19; y++) { const x0 = 8 - ((y - 12) >> 1); rect(x0, y, 10 - x0, 1, y % 2 ? "#b3223a" : "#7a1626"); }
    shear(14, 19, (y) => w * (y - 13) * 0.4);
    person(f, { skin: sk, top: bk, topD: "#0c0a12", leg: bk, boot: "#0c0a12" });
    rect(8, 15, 7, 4, bk); rect(8, 18, 7, 1, "#7a1626"); put(11, 12 + B, "#b3223a"); put(11, 13, "#b3223a"); put(11, 14, "#7a1626");
    put(9, 15, "#e6ecf5"); put(9, 16, "#e6ecf5"); put(13, 15, "#9ccaff"); put(13, 16, "#cfe8ff");
    // 黒い広つば帽
    rect(8, h - 2, 7, 2, bk); rect(8, h - 1, 7, 1, "#b3223a"); rect(5, h, 13, 1, bk); put(6, h, "#34303f"); put(10, h - 2, "#34303f");
    if (f % 24 < 3) put(13, h + 3, "#ffffff");
    // 銀の十字弩
    line(15, 13, 20, 13, "#c98160"); line(18, 10, 18, 16, "#d2dae8"); put(15, 14, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return vampirehunter_8bit;
},
function(){
const geomancer_8bit = (() => {
  // 大地の風水士　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, st = (f >> 2) % 4, bell = Math.round(wave(f, 12, 0)), gold = "#f0b429", sk = "#f7c9a0";
    person(f, { top: "#2f9a5c", topD: "#1f6b45", leg: "#2f9a5c", boot: "#6e3f1c" });
    rect(8, 15, 7, 4, "#2f9a5c"); rect(8, 18, 7, 1, gold); put(11, 16, "#1f6b45"); put(11, 17, "#1f6b45"); put(13, 17, "#1f6b45");
    rect(9, 11 + B, 5, 1, gold); put(8, 17, "#ffd95a"); put(14, 17, "#ffd95a");
    // 緑のフード
    rect(9, h - 2, 5, 1, "#2f9a5c"); rect(8, h - 1, 7, 3, "#2f9a5c"); rect(8, h + 2, 2, 5, "#1f6b45"); put(10, h - 1, "#58c77a");
    for (let y = h + 2; y <= h + 5; y++) put(10, y, gold);
    // 鈴杖と回る緑の結晶石
    const cs = [[".l.", "lgg", "ggg", ".g."], [".l.", ".lg", ".gg", ".g."], [".l.", ".l.", ".g.", ".g."], [".l.", "lg.", "gg.", ".g."]];
    spr(15, 2, cs[st], { g: "#58c77a", l: "#b8f5a0" });
    for (let y = 6; y <= 20; y++) top(16, y, y % 2 ? "#92582a" : "#6e3f1c");
    top(17, 8, "#ffd95a"); top(17 + (bell > 0 ? 1 : 0), 9, "#ffd95a");
    put(15, 14, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return geomancer_8bit;
},
function(){
const phantomthief_8bit = (() => {
  // シルクハットの怪盗　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    OY = 1;
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), bk = "#1d1a26", wiggle = (f % 12) < 6;
    for (let y = 11; y <= 19; y++) { const x0 = 8 - ((y - 10) >> 2) - 1; rect(x0, y, 10 - x0, 1, bk); rect(x0, y, 2, 1, "#b3223a"); }
    shear(12, 19, (y) => w * (y - 11) * 0.3);
    person(f, { top: bk, topD: "#0c0a12", leg: bk, boot: "#0c0a12", hand: "#ffffff" });
    rect(11, 11 + B, 2, 3, "#ffffff"); put(11, 12 + B, "#de3a45"); put(12, 12 + B, "#de3a45");
    // シルクハットと白い仮面
    rect(9, h - 3, 5, 2, bk); rect(9, h - 1, 5, 1, "#b3223a"); rect(8, h, 7, 1, bk); put(10, h - 3, "#55506a");
    rect(10, h + 2, 5, 3, "#ffffff");
    put(11, h + 3, INK); put(11, h + 4, INK); put(13, h + 3, INK); put(13, h + 4, INK);
    // 赤い薔薇
    spr(15, 10, [".r.", "rRr", ".r."], { r: "#de3a45", R: "#ff6a62" });
    if (wiggle) put(17, 10, "#de3a45"); else put(15, 10, "#de3a45");
    topLine(16, 13, 16, 15, "#2f9a5c"); put(15, 14, "#ffffff");
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return phantomthief_8bit;
},
function(){
const astrologer_8bit = (() => {
  // 宮廷の占星術師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, gold = "#f0b429", tw = (f % 12) < 6, sk = "#f7c9a0";
    person(f, { top: "#1f3a8a", topD: "#17285a", leg: "#17285a", boot: "#34303f" });
    rect(8, 15, 7, 4, "#1f3a8a"); rect(8, 18, 7, 1, gold); put(11, 16, "#17285a"); put(11, 17, "#17285a");
    put(10, 12 + B, "#ffd95a"); put(12, 16, tw ? "#ffd95a" : "#17285a"); put(10, 17, "#ffd95a"); put(13, 13, tw ? "#17285a" : "#ffd95a");
    // 白髪・白ひげと金の冠
    rect(8, h, 7, 2, "#f4f7fc"); rect(8, h + 2, 2, 3, "#f4f7fc"); rect(10, h + 5, 3, 2, "#f4f7fc"); put(11, h + 7, "#f4f7fc");
    rect(9, h - 1, 5, 1, gold); put(9, h - 2, gold); put(11, h - 2, gold); put(13, h - 2, gold); put(11, h - 1, "#de3a45");
    // くるくる回る黄金の天球儀
    const cx = 18, cy = 9, rx = Math.round(Math.abs(Math.cos(f * Math.PI / 12)) * 2);
    for (const p of [[0, -2], [1, -2], [2, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 2], [-2, 1], [-2, 0], [-2, -1], [-1, -2]]) top(cx + p[0], cy + p[1], gold);
    for (let y = -2; y <= 2; y++) {
      const x = Math.round(rx * Math.sqrt(1 - (y / 2.4) * (y / 2.4)));
      top(cx - x, cy + y, "#ffd95a"); top(cx + x, cy + y, "#ffd95a");
    }
    top(cx, cy, "#de3a45");
    put(15, 13, sk); put(15, 12, "#1f3a8a");
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return astrologer_8bit;
},
function(){
const cardgambler_8bit = (() => {
  // トランプの勝負師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, k = ((f / 6) | 0) % 3, bk = "#1d1a26", wh = "#f7f3e8", sk = "#f7c9a0";
    person(f, { top: "#2f9a5c", topD: "#1f6b45", leg: "#34303f", boot: bk, arm: wh });
    rect(11, 11 + B, 2, 3, wh); put(11, 12 + B, "#de3a45"); put(11, 13, "#de3a45"); put(12, 13, "#de3a45");
    // 山高帽（ときどき傾く）
    rect(9, h - 2, 5, 2, bk); rect(9, h - 1, 5, 1, "#b3223a"); rect(8, h, 7, 1, bk); put(10, h - 2, "#55506a");
    if ((f % 48) >= 24 && (f % 48) < 30) put(15, h + 1, bk);
    // 扇状の三枚のトランプ
    const c = ["#de3a45", INK, "#de3a45"];
    rect(15, 11, 3, 4, wh); rect(18, 11, 3, 4, wh); rect(16, 9, 3, 4, wh);
    rect(18, 11, 1, 4, INK); rect(16, 9, 1, 3, INK); rect(16, 12, 1, 1, wh);
    put(16, 13, c[k % 3]); put(20, 13, c[(k + 1) % 3]); put(18, 10, c[(k + 2) % 3]);
    if (f % 12 < 2) { top(21, 8, "#ffffff"); top(21, 7, "#ffffff"); top(21, 9, "#ffffff"); top(20, 8, "#ffffff"); top(22, 8, "#ffffff"); }
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return cardgambler_8bit;
},
function(){
const exorcist_8bit = (() => {
  // 退魔のエクソシスト　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, t = f % 24, bk = "#1d1a26", sv = "#a9b4cb", sk = "#f7d5c0";
    person(f, { skin: sk, top: bk, topD: "#0c0a12", leg: bk, boot: "#0c0a12" });
    rect(8, 15, 7, 4, bk); rect(8, 18, 7, 1, sv); put(11, 16, "#0c0a12"); put(11, 17, "#0c0a12");
    shear(17, 18, () => wave(f, 24, 0));
    rect(9, 11 + B, 5, 1, sv); put(11, 12 + B, sv); put(11, 14, sv);
    rect(8, h, 7, 2, "#0c0a12"); rect(8, h + 2, 2, 3, "#0c0a12"); put(10, h, "#34303f");
    // 開いた聖書
    spr(12, 14, ["wwBww", "wwBww", "bbbbb"], { w: "#f7f3e8", B: "#92582a", b: "#6e3f1c" });
    put(12, 15, "#c9c1b0"); put(14, 14, "#c9c1b0");
    // 掲げた銀の十字架
    put(15, 11, bk); put(16, 10, bk); put(17, 10, sk);
    rect(18, 4, 1, 6, "#c9d2e6"); rect(17, 6, 3, 1, "#c9d2e6"); put(18, 5, "#ffffff");
    if (t >= 2 && t < 12) {
      const r = 3 + (t - 2) * 0.2;
      for (let a = 0; a < 16; a++) top(18 + Math.cos(a * Math.PI / 8) * r, 7 + Math.sin(a * Math.PI / 8) * r, "#9ccaff");
    }
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return exorcist_8bit;
},
function(){
const royalguard_8bit = (() => {
  // 王宮の近衛兵　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    OY = 1;
    const h = 4, sv = "#d2dae8", svD = "#9aa6b8", gold = "#f0b429", rd = "#de3a45";
    person(f, { B: 0, top: "#e6ecf5", topD: "#a9b4cb", leg: "#f7f3e8", boot: "#1d1a26", blink: [30, 32] });
    for (let i = 0; i < 4; i++) put(9 + i, 11 + i, rd);
    rect(9, 14, 5, 1, gold); put(8, 11, gold); put(14, 11, gold); put(12, 12, gold); put(11, 15, rd); put(12, 15, rd);
    rect(8, 15, 7, 1, "#a9b4cb"); put(10, 16, "#a9b4cb");
    // 長い赤羽根飾りの白銀兜
    rect(9, h - 2, 5, 1, sv); rect(8, h - 1, 7, 3, sv); rect(8, h + 2, 1, 4, svD); put(10, h - 1, "#ffffff"); put(14, h + 1, svD);
    rect(9, h - 3, 4, 1, rd);
    for (let x = 8; x >= 4; x--) {
      const y = h - 2 + Math.round((8 - x) * 0.35 + wave(f, 24, -(8 - x) * 0.8) * 0.9);
      put(x, y, x % 2 ? rd : "#b3223a");
    }
    // 立てた長いハルバード
    for (let y = 4; y <= 19; y++) top(16, y, y % 2 ? "#6e3f1c" : "#92582a");
    top(16, 3, "#e6ecf5"); top(16, 2, "#ffffff");
    spr(17, 5, ["AA.", "AAA", "AAa", "AA."], { A: "#e6ecf5", a: svD });
    put(15, 13, "#f7c9a0");
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return royalguard_8bit;
},
function(){
const herbalist_8bit = (() => {
  // 森の薬草師　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, t = f % 24, sk = "#f7c9a0";
    person(f, { top: "#1f6b45", topD: "#134a30", leg: "#6e3f1c", boot: "#4a2a14" });
    rect(8, 15, 7, 3, "#1f6b45"); rect(8, 17, 7, 1, "#134a30"); rect(9, 14, 5, 1, "#6e3f1c");
    put(13, 15, "#58c77a"); put(13, 16, "#a5ec9a");
    // 緑のフード
    rect(9, h - 2, 5, 1, "#2f9a5c"); rect(8, h - 1, 7, 3, "#2f9a5c"); rect(8, h + 2, 2, 5, "#1f6b45"); put(10, h - 1, "#58c77a");
    // 背の編みかご
    rect(4, 11, 4, 5, "#b87a3c"); put(5, 12, "#92582a"); put(7, 12, "#92582a"); put(6, 13, "#92582a"); put(5, 14, "#92582a"); put(7, 14, "#92582a"); put(6, 15, "#92582a");
    put(5, 10, "#58c77a"); put(6, 9 + (t < 12 ? 0 : 1), "#a5ec9a"); put(7, 10, "#58c77a"); put(4, 10 + (t < 12 ? 1 : 0), "#2f9a5c");
    // 光る薬草の束
    spr(15, 10, [".l.", "lgl", "ggg"], { g: "#58c77a", l: "#b8f5a0" }); put(16, 13, "#2f9a5c"); put(15, 13, sk);
    for (let k = 0; k < 2; k++) {
      const tt = (f + k * 12) % 24;
      top(17 + Math.round(wave(f, 24, k * Math.PI)), 10 - tt * 0.35, "#b8f5a0");
    }
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return herbalist_8bit;
},
function(){
const skycaptain_8bit = (() => {
  // 飛空艇の船長　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const INK = "#251728";
  let g = [], post = [], OY = 0;

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字グリッドを描く（"." は透明）
  function spr(x, y, rows, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  // 輪郭の外に載せる細い線・光点（黒縁なし）
  function top(x, y, c) {
    x = Math.round(x); y = Math.round(y) + OY;
    post.push([x, y, c]);
  }
  function topLine(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      top(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 行ごとの横ずらし（布のたなびき）
  function shear(ya, yb, fn) {
    for (let y = ya + OY; y <= yb + OY; y++) {
      if (y < 0 || y >= S) continue;
      const d = Math.round(fn(y - OY));
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function bob(f) { return f % N < 24 ? 0 : 1; }
  function wave(f, per, ph) { return Math.sin((f % per) * Math.PI * 2 / per + (ph || 0)); }

  // 共通の人物（頭7x7・胴5x5・脚）。o: skin skinD top topD arm leg boot hand eyes blink B
  function person(f, o) {
    const B = o.B === undefined ? bob(f) : o.B;
    const sk = o.skin || "#f7c9a0", sd = o.skinD || "#d99a72";
    rect(9, 16, 2, 3, o.leg); rect(12, 16, 2, 3, o.leg);
    rect(9, 19, 2, 1, o.boot); rect(12, 19, 3, 1, o.boot);
    rect(9, 11 + B, 5, 5 - B, o.top);
    rect(9, 15, 5, 1, o.topD); rect(9, 11 + B, 1, 4 - B, o.topD);
    const ar = o.arm || o.top;
    rect(8, 12 + B, 1, 3 - B, ar); rect(14, 12 + B, 1, 3 - B, ar);
    put(8, 15, o.hand || sk); put(14, 15, o.hand || sk);
    rect(8, 4 + B, 7, 7, sk); rect(8, 10 + B, 7, 1, sd);
    const ex = o.eyes || [11, 13], bl = o.blink || [38, 40];
    const closed = f % N >= bl[0] && f % N <= bl[1];
    for (const x of ex) {
      put(x, 8 + B, INK);
      if (!closed) put(x, 7 + B, INK);
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = INK;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const B = bob(f), h = 4 + B, gold = "#f0b429", sk = "#f7c9a0", s = (f % 12) < 6;
    person(f, { top: "#92582a", topD: "#6e3f1c", leg: "#6e3f1c", boot: "#1d1a26" });
    rect(8, 15, 7, 4, "#92582a"); rect(8, 18, 7, 1, "#6e3f1c"); put(11, 16, "#6e3f1c"); put(11, 17, "#6e3f1c"); put(10, 12 + B, "#b87a3c"); put(12, 12 + B, "#b87a3c");
    rect(9, 11 + B, 5, 1, "#de3a45");
    for (let k = 0; k <= 5; k++) put(8 - k, 12 + B + Math.round(k * 0.2 + wave(f, 12, -k * 0.8)), k % 2 ? "#b3223a" : "#de3a45");
    // ゴーグルを載せた革帽
    rect(9, h - 2, 5, 1, "#92582a"); rect(8, h - 1, 7, 3, "#92582a"); rect(8, h + 2, 2, 3, "#6e3f1c"); put(10, h - 2, "#b87a3c");
    put(10, h, "#9ccaff"); put(11, h, "#9ccaff"); put(12, h, gold); put(13, h, "#9ccaff"); put(14, h, "#9ccaff");
    rect(10, h - 1, 5, 1, gold);
    if (f % 24 < 3) put(11, h, "#ffffff");
    // 羅針盤
    spr(16, 11, [".GG.", s ? "GrwG" : "GwrG", s ? "GwrG" : "GrwG", ".GG."], { G: gold, r: "#de3a45", w: "#ffffff" });
    put(15, 13, sk); put(15, 14, sk);
    
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    OY = 0;
    scene(f);
    flush();
    return canvas;
  };
})();
return skycaptain_8bit;
}
]);
