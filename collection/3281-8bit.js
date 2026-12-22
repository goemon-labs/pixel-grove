window.pixelBatch("3281-8bit",[
function(){
const elfspiritist_8bit = (() => {
  // エルフの精霊術師　12fps・48コマ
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
    const B = bob(f), h = 4 + B, sw = Math.round(wave(f, 24, 0)), gl = (f % 12) < 6;
    const gr = "#2f9a5c", grD = "#1f6b45", gold = "#f0b429", si = "#d2dae8", siD = "#a9b4cb", sk = "#f7c9a0";
    person(f, { top: gr, topD: grD, leg: gr, boot: "#a38559" });
    rect(8, 15, 7, 4, gr); rect(8, 18, 7, 1, gold); put(11, 16, grD); put(11, 17, grD); put(13, 17, grD);
    rect(9, 14, 5, 1, gold); rect(9, 11 + B, 5, 1, gold);
    // 銀髪と尖り耳と額飾り
    rect(8, h - 1, 7, 2, si); rect(8, h + 1, 7, 1, gold); rect(8, h + 2, 2, 2, si);
    rect(7, h + 4, 1, 6, si); rect(6, h + 5, 1, 5, siD); put(6 - (sw > 0 ? 1 : 0), h + 10, siD); put(7, h + 10, si);
    put(7, h + 3, sk); put(6, h + 2, sk);
    // 掌に浮かぶ精霊光
    put(15, 13 + B, sk);
    const oy = Math.round(wave(f, 24, 0));
    rect(16, 9 + oy, 2, 2, "#b8f5a0"); put(16, 9 + oy, "#ffffff");
    if (gl) { top(15, 8 + oy, "#58c77a"); top(18, 11 + oy, "#58c77a"); top(18, 8 + oy, "#b8f5a0"); }
    else { top(17, 8 + oy, "#58c77a"); top(15, 11 + oy, "#b8f5a0"); }
    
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
return elfspiritist_8bit;
},
function(){
const dwarfwarrior_8bit = (() => {
  // ドワーフの戦斧使い　12fps・48コマ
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
    const B = bob(f), h = 4 + B, gl = (f % 24) < 4, sk = "#e8a878";
    const st = "#4b5470", stD = "#34303f", gold = "#f0b429", or = "#ee8a2a", orD = "#c25a14", orL = "#ffb35a";
    person(f, { skin: sk, skinD: "#c98160", top: st, topD: stD, leg: "#6e3f1c", boot: "#34303f" });
    rect(8, 11 + B, 7, 5 - B, st); rect(7, 12 + B, 1, 3 - B, st); rect(15, 12 + B, 1, 3 - B, st);
    put(7, 15, sk); put(15, 15, sk); rect(8, 15, 7, 1, "#6e3f1c"); put(11, 15, gold);
    // 鉄兜
    rect(9, h - 2, 5, 1, "#9aa6b8"); rect(8, h - 1, 7, 2, "#9aa6b8"); rect(8, h + 1, 7, 1, "#6b7690");
    put(10, h - 2, "#e6ecf5"); put(10, h - 1, "#e6ecf5"); put(12, h + 2, "#6b7690");
    put(14, h + 4, "#d98060"); put(11, h + 2, orD); put(13, h + 2, orD);
    // 編み込んだ長い赤ひげ
    const by = 9 + B;
    rect(9, by, 6, 4, or); rect(10, by + 4, 4, 1, or); rect(11, by + 5, 2, 1, or);
    rect(13, by, 2, 4, orD); put(12, by + 4, orD); put(12, by + 5, orD);
    put(10, by + 1, orL); put(10, by + 2, orL); put(11, by + 4, orL);
    // 肩の両手斧
    for (let y = 3; y <= 19; y++) top(16, y, y % 2 ? "#6e3f1c" : "#92582a");
    spr(17, 3, ["AAa..", "AAAaa", "AAAAa", "AAAAa", "AAAaa", "AAa.."], { A: "#e6ecf5", a: "#9aa6b8" });
    if (gl) { top(20, 5, "#ffffff"); top(19, 4, "#ffffff"); }
    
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
return dwarfwarrior_8bit;
},
function(){
const beastkin_8bit = (() => {
  // 狼耳の獣人戦士　12fps・48コマ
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
    const B = (f % 12) < 6 ? 0 : 1, h = 4 + B, wg = Math.round(wave(f, 24, 0));
    const gy = "#a9b4cb", gyD = "#7a86a3", wh = "#f4f7fc", sk = "#e8a878";
    spr(5 + wg, 14, [".gg.", "gwgg", "gwgg", ".gww"], { g: gy, w: wh });
    person(f, { B: B, skin: sk, skinD: "#c98160", top: "#b87a3c", topD: "#92582a", arm: sk, leg: "#6e3f1c", boot: "#4a2a14" });
    rect(9, 14, 5, 1, "#6e3f1c"); put(11, 13, "#92582a");
    // 包帯の拳
    rect(15, 12 + B, 2, 2, wh); put(15, 13 + B, "#cdd2e0"); rect(6, 13 + B, 2, 2, wh);
    // 灰色の髪と狼耳
    rect(8, h, 7, 2, gy); rect(8, h + 2, 2, 3, gyD); put(10, h, wh);
    put(9, h - 2, gy); put(9, h - 1, gy); put(10, h - 1, "#ffb3a6");
    put(13, h - 2, gy); put(13, h - 1, gy); put(12, h - 1, "#ffb3a6");
    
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
return beastkin_8bit;
},
function(){
const dragonknight_8bit = (() => {
  // 深紅の竜騎士　12fps・48コマ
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
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0);
    const rd = "#b3223a", rdD = "#7a1626", rdL = "#de3a45", gold = "#f0b429", bk = "#1d1a26";
    for (let y = 12; y <= 19; y++) { const x0 = 8 - ((y - 12) >> 1); rect(x0, y, 10 - x0, 1, y % 3 ? bk : "#34303f"); }
    shear(13, 19, (y) => w * (y - 12) * 0.35);
    person(f, { top: rd, topD: rdD, leg: rdD, boot: "#34303f" });
    rect(9, 14, 5, 1, gold); put(10, 12 + B, rdL); put(12, 12 + B, rdL); put(11, 13, rdL); put(8, 11 + B, rdL);
    // 竜翼飾りの深紅兜
    rect(8, h - 1, 7, 8, rd); rect(8, h - 1, 1, 8, rdD); rect(8, h + 6, 7, 1, rdD);
    put(10, h - 1, rdL); put(11, h - 1, rdL);
    rect(10, h + 3, 5, 2, "#17141f"); put(11, h + 3, "#ffd95a"); put(13, h + 3, "#ffd95a");
    const fl = (f % 24) < 12 ? 0 : 1;
    put(7, h - 1, "#ee8a2a"); put(6, h - 2 + fl, "#ee8a2a"); put(7, h, "#ee8a2a");
    put(15, h - 1, "#ee8a2a"); put(16, h - 2 + fl, "#ee8a2a");
    // 竜槍
    for (let y = 4; y <= 20; y++) top(17, y, y % 2 ? "#6e3f1c" : "#92582a");
    top(17, 3, "#ffffff"); top(17, 2, "#d2dae8");
    if (f % 24 < 3) { top(18, 3, "#ffffff"); top(16, 3, "#ffffff"); }
    put(15, 14, rd); put(15, 13, rd); put(16, 14, "#f0b080");
    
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
return dragonknight_8bit;
},
function(){
const darkknight_8bit = (() => {
  // 漆黒の暗黒騎士　12fps・48コマ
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
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0);
    const bk = "#2a2635", bkD = "#17141f", bkL = "#55506a", pu = "#8a62d0", puL = "#b898f0";
    for (let y = 12; y <= 19; y++) { const x0 = 8 - ((y - 12) >> 1); rect(x0, y, 10 - x0, 1, y % 3 ? bkD : bk); }
    shear(13, 19, (y) => w * (y - 12) * 0.3);
    person(f, { top: bk, topD: bkD, leg: bkD, boot: "#0c0a12" });
    rect(9, 14, 5, 1, pu); put(11, 12 + B, pu); put(11, 13, pu);
    put(7, 10 + B, bkL); put(7, 11 + B, bk); put(8, 11 + B, bk); put(15, 10 + B, bkL); put(15, 11 + B, bk);
    // 尖った漆黒のフルヘルム
    rect(8, h - 1, 7, 8, bk); rect(8, h + 6, 7, 1, bkD); rect(8, h - 1, 1, 7, bkD);
    put(9, h - 2, bk); put(11, h - 2, bk); put(11, h - 3, bkL); put(13, h - 2, bk); put(9, h - 3, bkL); put(13, h - 3, bkL);
    put(10, h, bkL); put(11, h, bkL);
    rect(10, h + 3, 5, 2, "#0c0a12"); put(12, h + 3, puL); put(13, h + 3, pu); put(14, h + 3, puL);
    // 紫の魔気をまとった大剣
    line(15, 13, 20, 4, "#8a8aa0"); line(16, 13, 21, 4, "#55506a");
    rect(14, 13, 3, 1, "#f0b429"); put(14, 14 + 0, "#6e3f1c");
    for (let k = 0; k < 2; k++) {
      const x = 17 + Math.round(wave(f, 24, k * Math.PI) * 2), y = 12 - ((f + k * 12) % 24) * 0.4;
      top(x, y, k ? pu : puL);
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
return darkknight_8bit;
},
function(){
const valkyrie_8bit = (() => {
  // 戦乙女ヴァルキリー　12fps・48コマ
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
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), fl = (f % 24) < 12 ? 0 : 1, sk = "#f7c9a0";
    const hair = "#ffd95a", hairD = "#f0b429", sv = "#e6ecf5", svD = "#a9b4cb";
    for (let y = 12; y <= 19; y++) { const x0 = 8 - ((y - 12) >> 1); rect(x0, y, 10 - x0, 1, y % 3 ? "#f7f3e8" : svD); }
    shear(13, 19, (y) => w * (y - 12) * 0.35);
    person(f, { top: "#86a2e6", topD: "#476cc0", leg: "#cdd9f0", boot: "#86a2e6" });
    rect(9, 14, 5, 1, "#f0b429"); put(8, 11 + B, sv); put(14, 11 + B, sv); put(11, 12 + B, sv); put(11, 13, "#cdd9f0");
    // 金髪と翼飾りの銀兜
    rect(7, h + 3, 1, 8, hair); rect(6, h + 5, 1, 5, hairD); put(6 + (w > 0 ? 1 : 0), h + 10, hairD);
    rect(8, h + 2, 2, 3, hair);
    rect(9, h - 2, 5, 1, sv); rect(8, h - 1, 7, 2, sv); rect(8, h + 1, 1, 2, svD); put(10, h - 1, "#ffffff");
    spr(5, h - 2 + fl, [".ww", "www", "ww."], { w: "#ffffff" }); put(5, h + 1 + fl, "#cdd9f0");
    spr(15, h - 1, [".w", "ww"], { w: "#ffffff" });
    // 丸盾
    spr(8, 13 + B, [".ss.", "sGGs", "sGGs", ".ss."], { s: sv, G: "#476cc0" }); put(9, 14 + B, "#f0b429"); put(10, 15 + B, "#f0b429");
    // 光る長槍
    for (let y = 4; y <= 20; y++) top(16, y, y % 2 ? "#8a96b0" : "#cdd9f0");
    top(16, 3, "#ffffff"); top(16, 2, "#ffffff");
    if (f % 12 < 6) { top(15, 3, "#fff1a0"); top(17, 3, "#fff1a0"); }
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
return valkyrie_8bit;
},
function(){
const spellblade_8bit = (() => {
  // 蒼の魔法剣士　12fps・48コマ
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
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), sk = "#f7c9a0", navy = "#2a4690", navyD = "#17285a";
    for (let y = 11; y <= 19; y++) { const x0 = 8 - ((y - 11) >> 1); rect(x0, y, 10 - x0, 1, y % 3 ? navy : navyD); }
    shear(12, 19, (y) => w * (y - 11) * 0.3);
    person(f, { top: "#e6ecf5", topD: "#a9b4cb", leg: navy, boot: navyD });
    rect(9, 14, 5, 1, "#476cc0"); put(11, 12 + B, "#476cc0"); put(8, 11 + B, navy);
    // 青い髪
    rect(8, h, 7, 2, navy); rect(8, h + 2, 2, 3, navy); put(10, h, "#476cc0"); put(11, h, "#476cc0");
    put(11, h - 1, navy); put(12, h - 2, "#476cc0"); put(10, h - 1, navy);
    rect(8, h - 1, 3, 1, navy);
    // 突き出した細剣と魔力の光粒
    put(15, 13, sk); rect(15, 11, 1, 1, "#f0b429"); rect(15, 14, 1, 1, "#f0b429"); put(15, 12, "#f0b429");
    line(16, 13, 20, 13, "#e6ecf5");
    const px = 16 + ((f % 12) >> 1) * 0.8;
    top(px, 13, "#9ccaff"); top(px - 1, 13, "#5a9cf0"); top(20 - ((f % 12) >> 1) * 0.8, 12, "#9ccaff");
    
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
return spellblade_8bit;
},
function(){
const chronomancer_8bit = (() => {
  // 時空の魔導士　12fps・48コマ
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
    const B = bob(f), h = 4 + B, w = wave(f, 24, 0), dy = Math.round(wave(f, 24, 0)), t = f % N;
    const nv = "#1f3a8a", nvD = "#17285a", gold = "#f0b429", sk = "#f7c9a0";
    person(f, { top: nv, topD: nvD, leg: nv, boot: "#34303f" });
    rect(8, 15, 7, 4, nv); rect(8, 18, 7, 1, gold); put(11, 16, nvD); put(11, 17, nvD); put(13, 17, nvD);
    rect(9, 14, 5, 1, gold);
    shear(17, 18, () => w);
    put(10, 12 + B, "#ffd95a"); put(12, 16, (f % 12) < 6 ? "#ffd95a" : nvD); put(10, 17, "#ffd95a"); put(13, 12 + B, (f % 12) < 6 ? nvD : "#ffd95a");
    // 銀髪と金の片眼鏡
    rect(8, h - 1, 7, 2, "#c9d0e0"); rect(8, h + 1, 2, 3, "#c9d0e0"); put(10, h - 1, "#ffffff");
    put(12, h + 2, gold); put(13, h + 2, gold); put(14, h + 2, gold); put(12, h + 5, gold); put(13, h + 5, gold); put(14, h + 5, gold);
    put(12, h + 3, gold); put(12, h + 4, gold); put(14, h + 3, gold); put(14, h + 4, gold);
    // 宙に浮かぶ黄金の砂時計
    const y0 = 6 + dy, m = { G: gold, g: "#cfe8ff", T: "#ffd95a", f: "#ffb35a" };
    spr(16, y0, ["GGGG", t < 40 ? "gTTg" : "g..g", t < 24 ? ".TT." : "....", "..f.", ".gg.", t >= 24 ? ".TT." : "....", "gTTg", "GGGG"], m);
    put(15, 15, sk);
    if (f % 4 < 2) top(17, y0 + 3, "#ffd95a");
    if (f % 12 < 4) top(20, y0 + 3, "#fff1a0");
    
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
return chronomancer_8bit;
},
function(){
const beasttamer_8bit = (() => {
  // 幼竜連れの魔獣使い　12fps・48コマ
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
    const B = bob(f), h = 4 + B, fl = (f % 6) < 3, gold = "#f0b429", sk = "#f7c9a0";
    person(f, { top: "#2f9a5c", topD: "#1f6b45", leg: "#92582a", boot: "#4a2a14" });
    rect(9, 14, 5, 1, "#6e3f1c"); put(11, 14, gold); rect(13, 15, 2, 2, "#c98160"); put(14, 16, "#92582a");
    rect(9, 11 + B, 5, 1, "#de3a45"); put(8, 11 + B, "#de3a45"); put(7, 12 + B + (fl ? 0 : 1), "#b3223a");
    // 緑の探検帽
    rect(9, h - 2, 5, 1, "#2f9a5c"); rect(8, h - 1, 7, 2, "#2f9a5c"); rect(12, h + 1, 4, 1, "#1f6b45"); put(10, h - 1, "#58c77a");
    rect(8, h + 1, 2, 3, "#6e3f1c");
    // 肩の幼竜
    rect(5, 11, 3, 2, "#5a9cf0"); put(7, 12, "#9ccaff"); rect(7, 9, 2, 2, "#5a9cf0"); put(8, 9, "#ffffff"); put(7, 8, "#ffd95a");
    put(4, 12, "#2f6bd0"); put(3, 13, "#2f6bd0");
    if (fl) { put(5, 10, "#9ccaff"); put(4, 9, "#9ccaff"); put(5, 9, "#9ccaff"); }
    else { put(4, 11, "#9ccaff"); put(4, 10, "#2f6bd0"); put(3, 12, "#9ccaff"); }
    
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
return beasttamer_8bit;
},
function(){
const artificer_8bit = (() => {
  // 魔導具の技師　12fps・48コマ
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
    const B = bob(f), h = 4 + B, p = (f % 12) < 6, gold = "#f0b429", sk = "#f7c9a0";
    person(f, { top: "#92582a", topD: "#6e3f1c", leg: "#4a2a14", boot: "#1d1a26" });
    rect(10, 12 + B, 3, 4 - B, "#b87a3c"); put(10, 14, "#92582a"); put(12, 13, "#9aa6b8"); rect(9, 14, 5, 1, "#6e3f1c");
    // ゴーグル付き革帽
    rect(9, h - 2, 5, 1, "#92582a"); rect(8, h - 1, 7, 3, "#92582a"); rect(8, h + 2, 2, 2, "#6e3f1c"); put(10, h - 2, "#b87a3c");
    rect(10, h - 1, 5, 1, gold); put(10, h, "#9ccaff"); put(11, h, "#9ccaff"); put(12, h, gold); put(13, h, "#9ccaff"); put(14, h, "#9ccaff");
    if (f % 24 < 4) put(11, h, "#ffffff");
    // 青い魔石の大きなスパナ
    line(17, 6, 15, 12, "#9aa6b8");
    spr(16, 3, ["S..S", "SGGS", ".SS."], { S: "#9aa6b8", G: p ? "#9ccaff" : "#2f6bd0" });
    put(15, 13, sk);
    if (p) { top(15, 4, "#9ccaff"); top(20, 4, "#9ccaff"); } else top(18, 2, "#9ccaff");
    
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
return artificer_8bit;
}
]);
