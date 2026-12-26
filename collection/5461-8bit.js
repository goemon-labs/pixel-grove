window.pixelBatch("5461-8bit",[
function(){
const human_powered_plane_8bit = (() => {
  // 人力飛行機　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const bob = Math.round(Math.sin(ph));
    const flex = Math.round(Math.sin(ph - 0.8));
    // 尾翼と細い胴
    part(() => {
      line(9, 14 + bob, 3, 13 + bob, "S");
      art(["RR..", "WWW.", ".WW.", ".SWW", "..SS"], 2, 9 + bob);
    });
    rect(10, 8 + bob, 1, 4, "s");
    // 長い白翼
    part(() => {
      line(3, 9 - flex + bob, 10, 7 + bob, "W");
      line(10, 7 + bob, 19, 4 - flex + bob, "W");
      line(3, 10 - flex + bob, 10, 8 + bob, "S");
      line(10, 8 + bob, 19, 5 - flex + bob, "S");
      put(2, 9 - flex + bob, "R"); put(3, 9 - flex + bob, "R"); put(2, 10 - flex + bob, "R");
      put(19, 4 - flex + bob, "R"); put(18, 4 - flex + bob, "R");
    });
    // 透明風の操縦席と足こぎ
    part(() => {
      ell(10.5, 13.5 + bob, 4.6, 3.2, (nx, ny) => (ny < -0.4 || nx < -0.6 ? "C" : ny > 0.6 ? "b" : "c"));
      art([".nn.", ".hK.", ".RR.", ".RRh"], 8, 11 + bob);
      const a = Math.floor(f / 4) % 4;
      const px = [1, 0, -1, 0][a], py = [0, 1, 0, -1][a];
      line(10, 15 + bob, 12 + px, 15 + py + bob, "B");
    });
    rect(10, 17 + bob, 1, 1, "s");
    rect(9, 18 + bob, 3, 1, "d");
    // 回る大きな羽
    const sp = ph * 2;
    const tx = Math.cos(sp) * 2, ty = Math.sin(sp) * 4;
    part(() => {
      line(17 - tx, 13 + bob - ty, 17 + tx, 13 + bob + ty, "t");
      put(17 - tx, 13 + bob - ty, "R"); put(17 + tx, 13 + bob + ty, "R");
      put(17, 13 + bob, "s");
    });
    line(14, 13 + bob, 15, 13 + bob, "S");
    for (let n = 0; n < 2; n++) {
      const x = 6 - (f + n * 12) % 6, y = 17 + n * 2;
      dot(x, y, "c"); dot(x + 1, y, "c"); dot(x + 2, y, "b");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return human_powered_plane_8bit;
},
function(){
const encumbered_mark_8bit = (() => {
  // 持ち物の重量超過印　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", G: "#4cab3c", L: "#a8e060", b: "#3b8fe0", c: "#8fd8ff", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const k = f % 24;
    const press = k < 10 ? (k / 10) * (k / 10) : k < 16 ? 1 : 1 - (k - 16) / 8;
    const dy = Math.round(press * 2);
    // 膨れた背負い袋
    part(() => {
      rect(5, 2 + dy, 12, 3, "G");
      rect(5, 2 + dy, 12, 1, "L");
      rect(5, 2 + dy, 2, 3, "g");
      rect(8, 2 + dy, 1, 3, "w"); rect(13, 2 + dy, 1, 3, "w");
    });
    part(() => {
      ell(10.5, 8 + dy, 7 + (press > 0.7 ? 1 : 0), 3.6, (nx, ny) => (nx + ny > 0.6 ? "n" : "m"));
      rect(5, 6 + dy, 12, 2, "t");
      rect(10, 7 + dy, 2, 3, "y");
      put(10, 8 + dy, "o");
    });
    // 天秤の針
    part(() => {
      ell(6, 16.5, 4, 3.4, "y");
      ell(6, 16.5, 3, 2.4, "w");
      put(4, 16, "G"); put(5, 15, "G"); put(7, 15, "R"); put(8, 16, "R");
      const a = Math.PI * (1.15 + press * 0.7);
      line(6, 17, 6 + Math.cos(a) * 3, 17 + Math.sin(a) * 2.6, "K");
      put(6, 17, "d");
    });
    // 赤い下向き矢印
    const ay = Math.round(press);
    part(() => {
      rect(14, 13 + ay, 3, 3, "R");
      rect(14, 13 + ay, 1, 3, "q");
      art(["RRRRRRr", ".RRRRr.", "..RRr..", "...r..."], 12, 15 + ay);
    });
    for (let n = 0; n < 2; n++) {
      const q = ((f + n * 12) % 24) / 24;
      if (q > 0.3 && q < 0.9) {
        const s = n ? 1 : -1;
        const x = 10.5 + s * (7.5 + q * 2), y = 8 - Math.sin((q - 0.3) * 4) * 4;
        dot(x, y - 1, "c"); dot(x, y, "b"); dot(x - s, y, "c");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return encumbered_mark_8bit;
},
function(){
const loot_mailbox_8bit = (() => {
  // 報酬の届く郵便受け　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", G: "#4cab3c", L: "#a8e060", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", U: "#a8f0dc", V: "#a446ae", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const flagU = f < 6 ? 0 : f < 12 ? (f - 6) / 6 : f < 42 ? 1 : 1 - (f - 42) / 6;
    const openU = f < 12 ? 0 : f < 18 ? (f - 12) / 6 : f < 38 ? 1 : f < 44 ? 1 - (f - 38) / 6 : 0;
    const giftU = f < 16 ? 0 : f < 24 ? (f - 16) / 8 : f < 33 ? 1 : f < 39 ? 1 - (f - 33) / 6 : 0;
    // 柱と草
    rect(7, 14, 3, 5, "t");
    rect(9, 14, 1, 5, "m");
    rect(3, 19, 12, 1, "G");
    put(4, 18, "G"); put(12, 18, "L"); put(6, 19, "L");
    // 丸い箱
    part(() => {
      rect(3, 9, 11, 6, "b");
      rect(4, 7, 9, 2, "b");
      rect(5, 6, 5, 1, "c");
      rect(4, 7, 4, 1, "c");
      rect(3, 13, 11, 2, "B");
    });
    part(() => {
      art([".bbb.", "bKKKb", "bKKKb", "bKKKb", "bKKKb", "bKKKb", "bKKKb", "bbbbb"], 11, 7);
      if (openU < 0.4) {
        rect(12, 8, 3, 6, "b");
        rect(12, 8, 3, 1, "c");
        put(13, 10, "y");
      } else {
        rect(12, 9, 3, 5, "y");
        rect(12, 11, 2, 3, "Y");
        put(12, 12, "W");
      }
    });
    if (openU >= 0.4) part(() => { rect(14, 15, 5, 2, "b"); rect(14, 15, 5, 1, "c"); });
    // ぴょこんと上がる旗
    part(() => {
      if (flagU > 0.66) {
        rect(3, 3, 1, 8, "S");
        rect(4, 3, 4, 3, "R");
        rect(4, 5, 4, 1, "r");
      } else if (flagU > 0.33) {
        line(3, 11, 7, 5, "S");
        rect(7, 4, 3, 3, "R");
      } else {
        rect(3, 11, 7, 1, "S");
        rect(8, 9, 3, 3, "R");
      }
      put(3, 11, "y");
    });
    if (giftU > 0) {
      const x = Math.round(12 + giftU * 3), y = Math.round(10 - giftU * 6);
      part(() => {
        art(["y.y.", ".yy.", "PyPp", "pypV", "pypV"], x, y - 1);
      });
    }
    if (openU > 0.4) {
      const k = Math.floor(f / 3) % 2;
      dot(18 + k, 9, "y"); dot(19, 12 - k, "Y"); dot(18, 13 + k, "o");
    }
    if (f % 24 < 8) spark(17, 3, "y", "W");
    else if (f % 24 > 14 && f % 24 < 20) dot(11, 3, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return loot_mailbox_8bit;
},
function(){
const yagura_turret_8bit = (() => {
  // 城の隅櫓　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", G: "#4cab3c", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", T: "#2bb0a0", U: "#a8f0dc", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const sway = Math.round(Math.sin(ph * 2));
    // 石垣
    trap(15, 19, 6, 17, 4, 19, "s");
    for (let y = 16; y <= 19; y++) for (let x = 4; x <= 19; x++) if (g[y][x] && (x + y * 2) % 4 === 0) g[y][x] = "d";
    // 下層の白壁と黒瓦
    rect(7, 12, 10, 3, "W");
    rect(16, 12, 1, 3, "S");
    rect(9, 13, 1, 2, "K"); rect(12, 13, 1, 1, "K"); rect(14, 13, 1, 2, "K");
    trap(10, 11, 8, 15, 5, 18, "d");
    rect(8, 10, 8, 1, "s");
    put(4, 11, "d"); put(19, 11, "d");
    // 上層の白壁と屋根
    rect(9, 7, 6, 3, "W");
    put(10, 8, "K"); put(13, 8, "K");
    trap(4, 6, 10, 13, 7, 16, "d");
    rect(10, 4, 4, 1, "s");
    put(6, 6, "d"); put(17, 6, "d");
    put(9, 3, "y"); put(14, 3, "y"); put(9, 4, "o"); put(14, 4, "o");
    // 松の枝
    part(() => {
      line(2, 18, 3, 10, "n");
      line(3, 14, 4 + sway, 14, "n");
      rect(2 + sway, 7, 3, 1, "G");
      rect(2 + (sway > 0 ? 1 : 0), 8, 4, 2, "g");
      put(3 + sway, 8, "G");
      rect(2 + (sway < 0 ? 0 : 1), 13, 3, 2, "g");
      put(3, 13, "G");
    });
    // 鳥
    let bx = 12, by = 2, fly = false, dir = -1;
    if (f >= 20) {
      const q = (f - 20) / 28;
      bx = Math.round(12 + Math.sin(q * TAU) * 5);
      fly = true;
      dir = q < 0.25 || q > 0.75 ? 1 : -1;
    }
    const peck = !fly && f > 6 && f < 12 ? 1 : 0;
    part(() => {
      put(bx, by, "b"); put(bx + 1, by, "b");
      put(bx + (dir > 0 ? 2 : -1), by + peck, "c");
      put(bx + (dir > 0 ? 3 : -2), by + peck, "y");
      if (fly && f % 4 < 2) { put(bx, by + 1, "c"); put(bx + 1, by + 1, "c"); }
      else put(bx + (dir > 0 ? -1 : 2), by, "B");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return yagura_turret_8bit;
},
function(){
const salt_boiling_hut_8bit = (() => {
  // 藻塩焼きの製塩小屋　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", v: "#5e2880", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0", H: "#e0946c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    // 砂地と波
    rect(2, 18, 18, 2, "u");
    const wv = Math.round(Math.sin(ph * 2));
    rect(2, 18, 3 + wv, 2, "b");
    rect(2, 18, 2 + wv, 1, "C");
    // 小屋の中と柱
    rect(4, 8, 12, 10, "n");
    rect(3, 8, 2, 10, "m");
    rect(15, 8, 2, 10, "m");
    // 茅葺き屋根
    part(() => {
      trap(3, 8, 8, 12, 2, 18, "y");
      for (let y = 4; y <= 8; y++) for (let x = 2; x <= 18; x++) if (g[y][x] === "y" && (x * 2 + y) % 5 === 0) g[y][x] = "o";
      rect(8, 2, 5, 1, "m");
      for (let x = 2; x <= 18; x += 2) put(x, 9, "o");
    });
    // かまどと炎
    part(() => {
      rect(5, 14, 10, 4, "H");
      rect(5, 14, 10, 1, "h");
      rect(8, 15, 4, 3, "K");
      const fl = Math.floor(f / 3) % 3;
      rect(8, 17, 4, 1, "R");
      put(8 + fl, 16, "y"); put(9 + fl, 16, "o"); put(9 + fl % 2, 15, "o");
    });
    part(() => {
      rect(4, 12, 12, 2, "d");
      rect(5, 12, 10, 1, "C");
      put(6 + Math.floor(f / 6) % 7, 12, "W");
    });
    // 立ちのぼる湯気
    for (let n = 0; n < 4; n++) {
      const q = (t * 2 + n / 4) % 1;
      const x = Math.round(6 + (n * 5) % 8 + Math.sin(q * 5 + n)), y = Math.round(10 - q * 8);
      if (q < 0.85) part(() => {
        if (q > 0.15 && q < 0.65) ell(x + 0.5, y + 0.5, 1.6, 1.3, "W");
        else rect(x, y, 2, 1, "S");
      });
    }
    // 塩の山
    part(() => {
      art(["...W...", "..WWS..", "..WWWS.", ".WWWWS.", ".WWWWSS", "WWWWSSS"], 13, 13);
    });
    const sp = Math.floor(f / 8) % 3;
    if (f % 8 > 1 && f % 8 < 6) spark([16, 18, 15][sp], [14, 17, 17][sp], "c", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return salt_boiling_hut_8bit;
},
function(){
const fuchsia_flower_8bit = (() => {
  // 吊り咲きのフクシア　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", g: "#1f6b3a", G: "#4cab3c", L: "#a8e060", b: "#3b8fe0", c: "#8fd8ff", v: "#5e2880", V: "#a446ae", p: "#f070ac", d: "#4a4668", s: "#8b92a8", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    // 枝と葉
    line(2, 6, 6, 3, "m");
    line(6, 3, 13, 3, "m");
    line(13, 3, 19, 6, "m");
    art(["GL..", "gGGL", ".gg."], 2, 6);
    art(["..LG.", "LGGg.", ".gg.."], 7, 2);
    art([".LGG.", "LGGGg", "..gg."], 15, 2);
    const flower = (x, sw, len) => {
      rect(x + 2, 4, 1, len, "g");
      part(() => {
        const y = 4 + len;
        art([".RR.", "RqRr"], x + 1 + Math.round(sw * 0.3), y);
        art(["R.RR.r", "R.RR.r", ".RRRr."], x + Math.round(sw * 0.6), y + 2);
        art([".VVvv.", "VVVVvv", "V.Vv.v"], x + sw, y + 4);
        const s = x + sw;
        put(s + 1, y + 7, "p"); put(s + 3, y + 7, "p"); put(s + 3, y + 8, "p"); put(s + 3, y + 9, "y");
      });
    };
    flower(2, Math.round(Math.sin(ph * 2)), 4);
    flower(11, Math.round(Math.sin(ph * 2 - 1.6)), 3);
    const bx = 18 + Math.round(Math.sin(ph * 2 - 2.8) * 0.8);
    line(18, 6, bx, 8, "g");
    part(() => art(["G.", "Rr", "Rr", "rr"], bx - 1, 8));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return fuchsia_flower_8bit;
},
function(){
const cordyceps_fungus_8bit = (() => {
  // 冬虫夏草　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 上辺 a0〜a1、下辺 b0〜b1 の台形
  function trap(y0, y1, a0, a1, b0, b1, c) {
    for (let y = y0; y <= y1; y++) {
      const k = y1 === y0 ? 0 : (y - y0) / (y1 - y0);
      for (let x = Math.round(a0 + (b0 - a0) * k); x <= Math.round(a1 + (b1 - a1) * k); x++) put(x, y, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    // 土の盛り上がり
    trap(16, 17, 5, 16, 2, 19, "n");
    rect(2, 18, 18, 2, "n");
    for (let n = 0; n < 9; n++) put(3 + (n * 11) % 16, 18 + (n % 2), "m");
    // 虫の抜け殻(節のある体と頭)
    part(() => {
      ell(9.5, 16.5, 5.5, 1.6, (nx, ny, x) => (x % 2 ? "u" : "t"));
      rect(15, 15, 3, 3, "t"); put(16, 16, "K"); put(15, 15, "u");
      for (let x = 5; x <= 13; x += 2) put(x, 18, "m");
    });
    // 橙のこん棒状きのこ
    const gr = (1 - Math.cos(ph)) / 2;
    const tx = 9 + Math.round(Math.sin(ph)), ty = 6 - Math.round(gr * 3);
    part(() => {
      line(14, 14, 10, 12, "o");
      line(10, 12, tx, ty + 4, "o");
      rect(tx - 1, ty, 3, 4, "y");
      rect(tx, ty - 1, 1, 6, "y");
      put(tx + 1, ty + 2, "o"); put(tx + 1, ty + 3, "o"); put(tx - 1, ty + 1, "Y");
    });
    part(() => {
      line(16, 14, 17, 11, "o");
      rect(16, 8, 2, 3, "y");
      put(16, 8, "Y");
    });
    part(() => {
      const y = 11 - Math.round(gr);
      line(8, 14, 5, 13, "o");
      line(5, 13, 4, y, "o");
      rect(3, y - 3, 2, 3, "y");
      put(3, y - 3, "Y");
    });
    for (let n = 0; n < 6; n++) {
      const q = (t + n / 6) % 1;
      const s = n % 2 ? 1 : -1;
      dot(tx + s * (3 + q * 5), ty + 1 - Math.sin(q * 2.6) * 4 + q * q * 5, q < 0.5 ? "y" : "o");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return cordyceps_fungus_8bit;
},
function(){
const jinbaori_8bit = (() => {
  // 戦装束の陣羽織　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", b: "#3b8fe0", c: "#8fd8ff", v: "#5e2880", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const wv = i => Math.sin(ph * 2 - i * 0.9);
    // 衣桁の棒
    rect(6, 3, 10, 1, "y");
    rect(10, 2, 2, 1, "m");
    // 裾がはためく赤い胴
    for (let x = 4; x <= 17; x++) {
      const e = 18 + Math.round(wv((x - 4) / 2.2) * 0.8);
      for (let y = 4; y <= e; y++) {
        const half = 4.5 + Math.max(0, y - 9) * 0.3;
        if (Math.abs(x - 10.5) > half) continue;
        let c = wv((x - 4) / 2.2 + 0.5) < -0.45 ? "r" : "R";
        if (y === e) c = "r";
        else if (y === e - 1) c = "y";
        else if (y === e - 2) c = "K";
        put(x, y, c);
      }
    }
    // 肩の張り出し
    for (const s of [-1, 1]) {
      const lift = Math.round(wv(s * 2) * 0.6);
      part(() => {
        const x = s < 0 ? 2 : 16;
        rect(x, 4 + lift, 4, 3, s < 0 ? "R" : "r");
        rect(s < 0 ? 3 : 16, 7 + lift, 3, 2, s < 0 ? "R" : "r");
        rect(s < 0 ? 2 : 19, 4 + lift, 1, 3, "y");
      });
    }
    // 白い毛の襟
    part(() => {
      art(["WWWWWWWWWW", "SWW.KK.WWS", ".WWKKKKWW.", "..WW.KWW..", "...S..S..."], 6, 4);
      put(9, 5, "y"); put(12, 5, "y"); put(10, 7, "y");
    });
    // 金の日の丸紋
    part(() => {
      ell(10.5, 12, 2.6, 2.6, (nx, ny) => (nx + ny > 0.5 ? "o" : "y"));
      const gl = Math.floor((f % 24) / 3) - 1;
      for (let j = -2; j <= 2; j++) {
        const x = 8 + gl - Math.round(j * 0.5), y = 12 + j;
        if (g[y][x]) g[y][x] = "Y";
      }
    });
    if (f % 24 > 14 && f % 24 < 22) spark(13, 10, "Y", "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jinbaori_8bit;
},
function(){
const rattan_shield_8bit = (() => {
  // 藤編みの円盾　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", c: "#8fd8ff", T: "#2bb0a0", U: "#a8f0dc", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  // 輪郭なしの粒子・光
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, c2) {
    dot(x, y, c2 || c);
    dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const k = f % 24;
    const impact = k >= 10 && k < 16;
    const push = k >= 10 && k < 14 ? 1 : 0;
    const cx = 11 + push, cy = 11;
    // 渦巻き編みの丸盾
    ell(cx, cy, 7.2, 8, (nx, ny, x, y) => {
      const r = Math.sqrt(nx * nx + ny * ny);
      if (r > 0.84) return (x + y) % 3 ? "m" : "n";
      return Math.floor(r * 9 + Math.atan2(ny, nx) / TAU * 2 + 4) % 2 ? "t" : "m";
    });
    // 虎の顔
    part(() => {
      art([
        "oo.....oo",
        "oPoyyyoPo",
        ".oyyKyyo.",
        "yKyyKyyKy",
        "yyyyyyyyy",
        "KKyyyyyKK",
        "yWWWKWWWy",
        ".WWrrrWW.",
        "..WWWWW.."
      ], cx - 4, cy - 4);
      for (const ex of [cx - 2, cx + 2]) {
        if (impact) { put(ex - 1, cy, "K"); put(ex, cy, "K"); put(ex + 1, cy, "K"); }
        else { put(ex, cy, "K"); put(ex, cy + 1, "K"); put(ex + (ex < cx ? -1 : 1), cy, "W"); }
      }
      put(cx - 1, cy + 3, "W"); put(cx + 1, cy + 3, "W");
    });
    let sx, sy;
    if (k < 10) { sx = 2 + Math.round(k * 0.2); sy = 3 + Math.round(k * 0.45); }
    else { const q = (k - 10) / 14; sx = Math.round(3 - q * 1.5); sy = Math.round(7 - Math.sin(q * 2.6) * 5 + q * q * 11); }
    part(() => art([".SS.", "Sssd", "sddd", ".dd."], sx, Math.min(16, sy)));
    if (k < 10) { dot(sx - 1, sy - 2, "s"); dot(sx + 1, sy - 2, "S"); }
    if (impact) {
      const r = k - 9;
      spark(4, 8, "y", "W");
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(4 + dx * Math.min(3, r), 8 + dy * Math.min(3, r), "y");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return rattan_shield_8bit;
},
function(){
const jabberwock_8bit = (() => {
  // 鏡の国の怪物ジャバウォック　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", Y: "#fff08a", g: "#1f6b3a", G: "#4cab3c", L: "#a8e060", c: "#8fd8ff", v: "#5e2880", V: "#a446ae", p: "#f070ac", d: "#4a4668", s: "#8b92a8", W: "#ffffff", h: "#ffcfa0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = W;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, set = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y, set = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") set(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) g[y][x] = "K";
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, W, W);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1); }
  }

  function scene(f, t, ph) {
    const sw = Math.round(Math.sin(ph));
    const flap = Math.round(Math.sin(ph * 2));
    // 蝙蝠の翼
    art([
      "....v",
      "..vVv",
      ".vVVv",
      "vVvVv",
      "VVvVv",
      "Vv.vv",
      "v...v"
    ], 15, 4 + flap);
    // 尾
    line(14, 18, 18, 17, "g");
    line(18, 17, 19, 14 + sw, "g");
    put(19, 13 + sw, "V"); put(18, 14 + sw, "V");
    // 胴と脚
    part(() => {
      ell(12, 15.5, 3.2, 2.4, "G");
      rect(10, 15, 2, 3, "L");
      rect(8, 17, 3, 2, "G"); rect(13, 17, 3, 2, "g");
      put(7, 19, "w"); put(9, 19, "w"); put(14, 19, "w"); put(16, 19, "w");
    });
    // くねる長い首
    const hx = 4 + Math.round(Math.sin(ph * 2)), hy = 4 + Math.round(Math.cos(ph));
    const mx = 13 + sw;
    part(() => {
      for (let d = 0; d < 2; d++) {
        line(11 + d, 14, mx + d, 10, "G");
        line(mx + d, 10, mx - 3 + d, hy + 2, "G");
        line(mx - 3 + d, hy + 2, hx + 3, hy + 1 + d, "G");
      }
      put(mx + 2, 10, "V"); put(mx - 1, hy + 1, "V");
    });
    // 触角と頭
    line(hx + 3, hy - 1, hx + 6, hy - 2, "w");
    put(hx + 1, hy - 2, "w");
    const jaw = f % 8 < 4 ? 0 : 1;
    part(() => {
      rect(hx - 1, hy - 1, 6, 4, "G");
      rect(hx - 2, hy + 1, 3, 2, "G");
      for (const x of [hx - 1, hx + 2]) {
        put(x, hy - 1, "R"); put(x + 1, hy - 1, "R");
        put(x, hy, f % 12 < 6 ? "Y" : "y"); put(x + 1, hy, "K");
      }
      put(hx - 2, hy + 3, "W"); put(hx - 1, hy + 3, "W");
      put(hx - 2, hy + 4, "W");
      if (jaw) rect(hx, hy + 3, 3, 1, "r");
      rect(hx, hy + 3 + jaw, 3, 1, "g");
    });
    // 胸の下のひげと爪
    put(hx + 3, hy + 4 + jaw, "V");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N, f / N * TAU);
    flush();
    return canvas;
  };
})();
return jabberwock_8bit;
}
]);
