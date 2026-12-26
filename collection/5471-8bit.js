window.pixelBatch("5471-8bit",[
function(){
const hakutaku_8bit = (() => {
  // 万物を知る聖獣白沢　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", n: "#6e3a24", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", T: "#2bb0a0", U: "#a8f0dc", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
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
    const br = Math.round(Math.sin(ph * 2));
    // 尾
    const tx = 17 + Math.round(Math.sin(ph));
    line(16, 12, 18, 10, "S");
    part(() => art([".c.", "cCb", "cbb", ".b."], tx, 5));
    // 体
    part(() => {
      ell(13, 13, 5.4, 3.6, (nx, ny) => (ny > 0.55 ? "S" : "W"));
      rect(9, 15, 2, 3, "S"); rect(15, 15, 2, 3, "S");
      rect(12, 15, 2, 3, "W");
    });
    // 順に開く胴の目
    const lit = Math.floor(f / 8);
    [[12, 12], [15, 11], [16, 14]].forEach(([x, y], n) => {
      const open = f < 36 ? lit > n : f < 44 ? n <= 2 - (f - 36) / 3 : false;
      if (open) { put(x - 1, y, "R"); put(x, y, "K"); put(x + 1, y, "R"); put(x, y - 1, "R"); put(x, y + 1, "R"); }
      else { put(x - 1, y, "s"); put(x, y, "d"); put(x + 1, y, "s"); }
    });
    // たてがみと顔
    part(() => ell(7, 10 + br, 5, 5, (nx, ny, x, y) => ((x + y) % 4 === 0 ? "c" : "b")));
    line(5, 5 + br, 3, 2 + br + (br < 0 ? 1 : 0), "y");
    line(9, 5 + br, 11, 2 + br + (br < 0 ? 1 : 0), "y");
    part(() => {
      rect(5, 6 + br, 5, 8, "W");
      rect(4, 7 + br, 7, 6, "W");
      put(3, 6 + br, "W"); put(11, 6 + br, "W");
      put(7, 7 + br, "R"); put(7, 8 + br, f < 40 && lit >= 1 ? "y" : "r");
      const blink = f > 30 && f < 34;
      for (const x of [5, 9]) {
        if (!blink) put(x, 9 + br, "K");
        put(x, 10 + br, "K");
      }
      put(4, 11 + br, "P"); put(10, 11 + br, "P");
      put(7, 11 + br, "p");
      put(6, 12 + br, "s"); put(8, 12 + br, "s"); put(7, 13 + br, "b");
    });
    // 流れる瑞雲
    const d = Math.round(Math.sin(ph));
    part(() => {
      for (const x of [3 + d, 9 - d, 15 + d]) art([".WW..", "UWWWU", ".TUT."], x, 17);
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
return hakutaku_8bit;
},
function(){
const selkie_8bit = (() => {
  // 海豹の皮を脱ぐセルキー　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", T: "#2bb0a0", U: "#a8f0dc", v: "#5e2880", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0", H: "#e0946c" };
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
    const seal = f >= 24;
    const br = f % 12 < 6 ? 0 : 1;
    // 岩
    trap(14, 17, 6, 15, 3, 19, "d");
    rect(6, 14, 9, 1, "s");
    rect(5, 15, 3, 1, "s");
    // 波
    const wv = Math.round(Math.sin(ph * 2));
    for (let x = 2; x <= 19; x++) {
      const crest = (x + wv + 20) % 5 < 2;
      put(x, 18, crest ? "c" : "b");
      put(x, 19, "B");
      if (crest) put(x, 17, "C");
    }
    if (!seal) {
      const up = f < 14 ? 0 : (f - 14) / 10;
      // 黒髪の海の精
      part(() => {
        rect(6, 4 + br, 8, 9, "K");
        rect(7, 3 + br, 6, 1, "K");
        rect(5, 8 + br, 2, 7, "K"); rect(13, 8 + br, 2, 7, "K");
        rect(8, 3 + br, 3, 1, "v");
      });
      part(() => {
        rect(8, 12, 5, 3, "T");
        rect(9, 15, 8, 2, "T");
        rect(16, 14, 2, 3, "U");
      });
      part(() => {
        rect(7, 6 + br, 6, 5, "h");
        rect(8, 11 + br, 4, 1, "h");
        rect(7, 6 + br, 3, 1, "K"); put(12, 6 + br, "K");
        const blink = f % 24 > 14 && f % 24 < 17;
        for (const x of [8, 11]) { if (!blink) put(x, 8 + br, "K"); put(x, 9 + br, blink ? "H" : "K"); }
        put(7, 10 + br, "q"); put(12, 10 + br, "q");
      });
      put(13, 4 + br, "C"); put(12, 4 + br, "W");
      // 肩の海豹の皮がせり上がる
      part(() => {
        const y = Math.round(12 - up * 7);
        rect(4, y, 4, 3, "s"); rect(13, y, 4, 3, "s");
        rect(5, y, 2, 1, "S"); rect(14, y, 2, 1, "S");
        rect(3, y + 2, 2, 2, "d"); rect(16, y + 2, 2, 2, "d");
        if (up > 0.6) rect(7, y - 2, 7, 2, "s");
      });
      part(() => { rect(8, 13 + br, 2, 2, "h"); rect(11, 13 + br, 2, 2, "h"); });
    } else {
      const pop = f < 27 ? 1 : 0;
      part(() => {
        art(["...ss", ".sss.", "ss.ss", "s...."], 15, 8 - br);
        ell(12, 14, 5.6, 3, "s");
        put(13, 13, "d"); put(15, 14, "d"); put(12, 12, "d");
      });
      part(() => {
        ell(9, 9.5 + br, 5.4 + pop, 4.8, (nx, ny) => (ny > 0.35 ? "S" : nx + ny < -0.9 ? "W" : "S"));
        const blink = f > 36 && f < 40;
        for (const x of [6, 11]) {
          rect(x, 8 + br + (blink ? 1 : 0), 2, blink ? 1 : 2, "K");
          if (!blink) put(x, 8 + br, "W");
        }
        rect(8, 11 + br, 2, 1, "K");
        put(5, 11 + br, "P"); put(12, 11 + br, "P");
        put(7, 12 + br, "s"); put(10, 12 + br, "s");
      });
      const flip = f % 16 < 8 ? 0 : -1;
      part(() => { line(6, 14, 3, 16 + flip, "s"); line(13, 15, 15, 16, "d"); });
    }
    const tr = f >= 20 && f < 30 ? f - 20 : f >= 44 ? f - 44 : f < 4 ? f + 4 : -1;
    if (tr >= 0) {
      for (let n = 0; n < 8; n++) {
        const a = n * TAU / 8 + tr * 0.2, rr = 4 + tr * 0.7;
        dot(10 + Math.cos(a) * rr, 10 + Math.sin(a) * rr, n % 2 ? "U" : "W");
      }
    }
    art([".y.", "yWy", ".y."], 17, 2 + (f % 24 < 12 ? 0 : 1), dot);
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
return selkie_8bit;
},
function(){
const jack_frost_8bit = (() => {
  // 霜降らしのジャックフロスト　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", w: "#fff0d0", o: "#d8861a", y: "#ffc432", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", T: "#2bb0a0", U: "#a8f0dc", p: "#f070ac", P: "#ffc0da", d: "#4a4668", s: "#8b92a8", W: "#ffffff", h: "#ffcfa0" };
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
    const p = f < 32 ? Math.min(1, f / 28) : f < 40 ? 1 : 1 - (f - 40) / 8;
    // 窓
    rect(12, 2, 8, 17, "m");
    rect(13, 3, 6, 14, "B");
    rect(13, 10, 6, 7, "d");
    line(18, 4, 13, 12, "b");
    rect(16, 3, 1, 14, "n");
    rect(11, 17, 9, 2, "t");
    rect(11, 19, 9, 1, "n");
    put(13, 3, "C"); put(13, 4, "C"); put(15, 3, "C"); put(18, 3, "C"); put(18, 4, "c");
    // 扇に広がる霜
    const ox = 13, oy = 11;
    for (let n = 0; n < 5; n++) {
      const a = -1.45 + n * 0.62, len = 6.5 * p;
      if (len < 1) continue;
      line(ox, oy, ox + Math.cos(a) * len, oy + Math.sin(a) * len, "c");
      if (len > 3) {
        const bx = ox + Math.cos(a) * 3, by = oy + Math.sin(a) * 3;
        put(bx + Math.cos(a + 1) * 1.4, by + Math.sin(a + 1) * 1.4, "C");
        put(bx + Math.cos(a - 1) * 1.4, by + Math.sin(a - 1) * 1.4, "C");
      }
      if (p > 0.6) put(ox + Math.cos(a) * len, oy + Math.sin(a) * len, "W");
    }
    // 霜の妖精
    const bob = Math.round(Math.sin(ph * 2) * 0.8);
    part(() => {
      line(5, 15 + bob, 4, 17 + bob, "b");
      line(7, 15 + bob, 8, 17 + bob, "b");
      rect(2, 18 + bob, 3, 1, "B"); rect(8, 18 + bob, 3, 1, "B");
      trap(12 + bob, 15 + bob, 5, 8, 3, 9, "b");
      rect(6, 12 + bob, 2, 1, "W");
      put(5, 14 + bob, "c"); put(4, 15 + bob, "c"); put(2, 14 + bob, "h"); line(4, 13 + bob, 3, 14 + bob, "b");
    });
    // つらら髪と顔
    part(() => {
      art([
        "...C...",
        "C..C..C",
        ".cCCCc.",
        "cCCCCCc",
        "cCwwwCc",
        ".wKwKw.",
        ".PwwwP.",
        "..wrw.."
      ], 3, 4 + bob);
    });
    part(() => { line(8, 13 + bob, 11, 11, "c"); put(12, 11, "C"); });
    if (p > 0.05) spark(13, 11, f % 8 < 4 ? "c" : "b", "W");
    for (let n = 0; n < 4; n++) {
      const q = (t * 2 + n / 4) % 1;
      const x = [2, 10, 2, 10][n] + Math.sin(q * TAU + n) * 0.8, y = [2, 2, 8, 6][n] + q * 4;
      dot(x, y, n % 2 ? "c" : "b");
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
return jack_frost_8bit;
},
function(){
const garden_snow_scoop_8bit = (() => {
  // 雪かきスノーダンプ　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", R: "#e83a3a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", c: "#8fd8ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", W: "#ffffff", h: "#ffcfa0" };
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
    const k = f % 48;
    let dx = 0, tip = 0, load = 0;
    if (k < 18) { const q = k / 18; dx = -1 + q * 2; load = q; }
    else if (k < 24) { dx = 1; tip = Math.round((k - 17) / 3); load = 1; }
    else if (k < 34) { dx = 1; tip = 2; }
    else { const q = (k - 34) / 14; dx = 1 - 2 * q; tip = Math.round(2 * Math.max(0, 1 - q * 1.6)); }
    dx = Math.round(dx);
    // 雪面
    rect(2, 18, 18, 2, "S");
    rect(2, 18, 18, 1, "W");
    if (k < 20 || k > 40) {
      const s = k < 20 ? 1 - load * 0.7 : Math.min(1, (k - 40) / 8);
      part(() => ell(17, 17, 1.2 + s * 1.6, 1 + s * 1.8, "W"));
    }
    // 柄と丸い持ち手
    part(() => {
      line(8 + dx, 14 - tip, 5 + dx, 8, "R");
      line(9 + dx, 14 - tip, 6 + dx, 8, "r");
      art([".RRR.", "RqqRR", "Rq.rR", "Rr.rr", ".rrr."], 2 + dx, 4);
    });
    // 赤い四角い皿
    for (let x = 0; x < 11; x++) {
      const up = Math.round(tip * x / 10);
      const px = 7 + dx + x;
      for (let j = 0; j < 5; j++) {
        const y = 13 + j - up;
        if (j === 0 && x < 2) continue;
        put(px, y, j === 0 ? "q" : j === 1 ? "r" : j === 4 ? "r" : "R");
      }
    }
    if (load > 0.05) part(() => {
      ell(13 + dx, 13 - load * 1.5 - tip * 0.5, 1.5 + load * 2.2, 0.5 + load * 2, "W");
      put(13 + dx, 13 - tip * 0.5, "S");
    });
    // 放り出されて崩れる雪
    if (k >= 22 && k < 46) {
      const a = k - 22;
      for (let n = 0; n < 4; n++) {
        const x = Math.min(18, 13 + n + a * (0.18 + (n % 3) * 0.08));
        const y = Math.min(17, 9 + (n % 3) - (1.1 - (n % 2) * 0.3) * a + 0.085 * a * a);
        if (a < 10) part(() => ell(x, y, 1.6 - (n % 2) * 0.5, 1.4 - (n % 2) * 0.4, "W"));
        else if (a < 20) { dot(x + (n % 2), y, "W"); dot(x - 1, y - (n % 2), "S"); }
      }
    }
    for (let n = 0; n < 4; n++) {
      const q = (t * 2 + n / 4) % 1;
      dot([3, 10, 15, 19][n], 2 + q * 7 + (n % 2) * 2, "c");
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
return garden_snow_scoop_8bit;
},
function(){
const potato_masher_8bit = (() => {
  // ポテトマッシャー　12fps・48コマ
  const S = 22, W = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#a3142a", q: "#ff8a74", n: "#6e3a24", m: "#a9642e", t: "#dc9c4e", u: "#f7d08a", o: "#d8861a", y: "#ffc432", Y: "#fff08a", B: "#2b4c9c", b: "#3b8fe0", c: "#8fd8ff", C: "#d4f4ff", p: "#f070ac", d: "#4a4668", s: "#8b92a8", S: "#c4cbdc", h: "#ffcfa0" };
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
    const press = k < 8 ? (k / 8) * (k / 8) : k < 15 ? 1 : 1 - (k - 15) / 9;
    const dy = Math.round(press * 3);
    // 青い皿
    ell(10.5, 17, 8.4, 2.4, "B");
    ell(10.5, 16.5, 8, 1.8, "b");
    ell(10.5, 16, 6.6, 1.2, "C");
    // ふかし芋
    const spread = press > 0.6 ? 1 : 0;
    const potato = (x, y) => part(() => art([".YYy.", "Yyyyo", ".yoo."], x, y));
    if (press < 0.6) {
      const y = 12 + Math.round(press * 2);
      potato(5, y); potato(12, y);
    }
    potato(2 - spread + (spread ? 1 : 0), 15);
    potato(15 + spread - 1, 15);
    potato(8, 15);
    // 柄と波形の金網
    const hy = 9 + dy;
    part(() => {
      line(8, hy - 1, 10, 6 + dy, "s");
      line(13, hy - 1, 11, 6 + dy, "s");
      rect(4, hy, 14, 1, "S");
      for (let x = 4; x <= 17; x++) put(x, hy + 1 + ((x - 4) % 4 === 2 ? 1 : 0), "s");
    });
    part(() => {
      rect(9, 3 + dy, 4, 4, "m");
      rect(10, 2 + dy, 2, 1, "t");
      rect(9, 3 + dy, 1, 4, "t");
      rect(12, 3 + dy, 1, 4, "n");
      rect(9, 7 + dy, 4, 1, "S");
    });
    // 格子からはみ出る芋
    if (press > 0.45) {
      const s = press > 0.8 ? 1 : 0;
      for (const x of [5, 9, 12, 16]) {
        put(x, hy + 2, "y");
        if (s) { put(x, hy - 1, "Y"); put(x, hy + 3, "y"); }
      }
    }
    if (k >= 8 && k < 14) {
      const a = k - 8;
      for (const s of [-1, 1]) {
        const x = 10.5 + s * (7 + a * 0.4);
        dot(x, 9 - a * 0.5, "y"); dot(x + s, 11 - a * 0.4, "Y");
      }
    }
    for (let n = 0; n < 2; n++) {
      const q = (t * 2 + n / 2) % 1;
      const x = n ? 18 : 3;
      if (q < 0.85) { dot(x + (q > 0.4 ? 1 : 0), 11 - q * 7, "S"); dot(x, 12 - q * 7, "S"); }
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
return potato_masher_8bit;
},
function(){
const netting_needle_8bit = (() => {
  // 漁網を繕う網針　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#4a2418", b: "#7a3e1e", d: "#d9973e", e: "#f0c070", y: "#ffd63c", u: "#2a7ad8", i: "#7cd0ff" };
  let g = [], back = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function bg(x, y, c) { back.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of back) paint(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    // 菱目の網。中央の破れが順にふさがる
    const done = Math.floor(((f + 12) % 48) / 8);
    const holes = [];
    for (let y = 8; y <= 19; y++) {
      for (let x = 3; x <= 19; x++) {
        if ((x + y) % 4 !== 2 && (x - y + 24) % 4 !== 2) continue;
        if (Math.abs(x - 10) + Math.abs(y - 14) < 5) holes.push([x, y]);
        else bg(x, y, "b");
      }
    }
    const n = Math.min(holes.length, Math.round(done * holes.length / 5));
    for (let k = 0; k < n; k++) bg(holes[k][0], holes[k][1], "u");
    for (let x = 2; x <= 20; x++) { bg(x, 7, "d"); bg(x, 20, "d"); bg(x, 8, "a"); bg(x, 21, "a"); }
    // 青い糸を巻いた舟形の針
    const dip = Math.round(Math.sin(ph * 6));
    art([
      "........dd",
      "......dddd",
      ".....uide.",
      "....iuue..",
      "...duiu...",
      "..dddi....",
      ".dad......",
      "dd........"
    ], 10 - dip, 3 + dip);
    const e = holes[Math.min(n, holes.length - 1)];
    line(10 - dip, 10 + dip, e[0], e[1], "u");
    star(18, 13, f % 24 < 8 ? 1 : 0, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    back = [];
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return netting_needle_8bit;
},
function(){
const surveyor_8bit = (() => {
  // 測量士　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", h: "#ffd0a8", x: "#ff8a8a", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", r: "#d92a35", o: "#f47a24", y: "#ffd63c", Y: "#c8901a", u: "#2a7ad8", i: "#7cd0ff", n: "#c8d0e0", N: "#8890a8", q: "#525a74" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    // 紅白の標尺
    for (let y = 2; y <= 20; y++) rect(19, y, 2, 1, Math.floor((y - 2) / 3) % 2 ? "W" : "r");
    // 三脚
    line(14, 11, 11, 20, "c");
    line(15, 11, 17, 20, "c");
    line(14, 12, 14, 19, "b");
    // 望遠器械
    art([
      "..qq..",
      "yyyyyN",
      "Yyyyyi",
      ".YYY.."
    ], 11, 7);
    // 技師
    const bob = f % 24 < 12 ? 0 : 1;
    art([
      "..yyy..",
      ".yyyyy.",
      "YYYYYYY",
      ".bhhKh.",
      ".bhhhh.",
      "..hxh.."
    ], 4, 3 + bob);
    art([
      "ooooo",
      "onnno",
      "ooooo",
      "onnno"
    ], 5, 9 + bob);
    art([
      "uuuuu",
      "uu.uu",
      "uu.uu",
      "uu..uu",
      "aaa.aaa"
    ], 4, 13 + bob);
    rect(4, 18 + bob, 3, 2 - bob, "a");
    line(9, 11 + bob, 11, 9, "o");
    put(11, 9, "h");
    // 合図する手
    const w = Math.round(Math.sin(ph * 4));
    line(4, 10 + bob, 4, 9, "o");
    put(3 + w, 8, "h");
    put(4 + w, 8, "h");
    put(3 + w, 7, "h");
    const gy = 3 + Math.floor(f % 24 * 0.7);
    star(20, gy, f % 8 < 4 ? 1 : 0, "y");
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
return surveyor_8bit;
},
function(){
const ventriloquist_8bit = (() => {
  // 腹話術師と相棒人形　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", h: "#ffd0a8", x: "#ff8a8a", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", r: "#d92a35", R: "#8e1830", p: "#ff8a9a", o: "#f47a24", y: "#ffd63c", g: "#3fae4a", u: "#2a7ad8", i: "#7cd0ff", m: "#8a48b8", M: "#56287a", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const look = f >= 16 && f < 32;
    const talk = !(f >= 22 && f < 28);
    const jaw = talk && Math.floor(f / 3) % 2 ? 1 : 0;
    const tilt = Math.round(Math.sin(ph * 2) * 0.8);
    // 芸人
    art([
      "..bbbbb..",
      ".bbbbbbb.",
      "bbbhhhhh.",
      "bbhhhhhh.",
      "bhhhhhhh.",
      ".hhhhhhh.",
      "..hhhhh.."
    ], 2, 2);
    put(look ? 7 : 6, 5, "K");
    put(look ? 10 : 9, 5, "K");
    put(5, 7, "x");
    put(8, 7, "R");
    art([
      ".mmWWWmm.",
      "mmmrRrmm.",
      "mmmmWmmmm",
      "mmmmMmmmm",
      "mmmmMmmm."
    ], 2, 9);
    rect(3, 14, 6, 2, "M");
    // 膝と脚
    rect(5, 16, 12, 2, "Q");
    rect(14, 18, 3, 2, "Q");
    rect(14, 20, 4, 1, "a");
    rect(3, 18, 2, 3, "c");
    // 人形
    const x = 11 + tilt;
    art([
      "..ooooo..",
      ".oooooyo.",
      "ooovvvooo",
      "ovvvvvvvo",
      "ovWKvWKvo",
      ".pvvcvvp.",
      ".vvRRRvv."
    ], x, 6);
    if (look) { put(x + 2, 10, "K"); put(x + 3, 10, "W"); put(x + 5, 10, "K"); put(x + 6, 10, "W"); }
    if (jaw) rect(x + 3, 13, 3, 1, "a");
    rect(x + 2, 13 + jaw, 1, 1, "v");
    rect(x + 3, 13 + jaw, 3, 1, "v");
    rect(x + 2, 14 + jaw, 5, 2 - jaw, "g");
    put(x + 4, 14 + jaw, "y");
    line(x + 7, 14, x + 8, 16, "g");
    put(x + 8, 16, "h");
    rect(x + 7, 17, 2, 2, "u");
    rect(x + 7, 19, 2, 1, "r");
    // 支える手
    line(9, 11, 11, 14, "m");
    put(12, 15, "h");
    if (talk && f % 8 < 5) { dot(20, 5, "i"); dot(21, 4, "i"); dot(21, 7, "i"); }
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
return ventriloquist_8bit;
},
function(){
const samba_dancer_8bit = (() => {
  // 祝祭のサンバダンサー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", h: "#ffd0a8", H: "#e0905f", x: "#ff8a8a", b: "#7a3e1e", r: "#d92a35", P: "#e85aa0", o: "#f47a24", y: "#ffd63c", Y: "#c8901a", g: "#3fae4a", u: "#2a7ad8", i: "#7cd0ff", m: "#8a48b8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const hip = Math.round(Math.sin(ph * 3));
    const hop = Math.abs(Math.cos(ph * 3)) > 0.7 ? 1 : 0;
    const cols = ["r", "o", "y", "g", "i", "u", "m", "P", "r"];
    for (let i = 0; i < 9; i++) {
      const a = Math.PI + i * Math.PI / 8 + 0.07 * Math.sin(ph * 3 + i);
      const x = 11 + Math.cos(a) * 7.6, y = 9 + Math.sin(a) * 6.6;
      line(11 + Math.cos(a) * 4, 9 + Math.sin(a) * 4, x, y, cols[i]);
      ell(x, y, 1, 1, cols[i]);
    }
    // 腕
    const arm = Math.round(Math.sin(ph * 3 + 1));
    line(9, 12 + hop, 6, 13, "h");
    line(6, 13, 4, 11 + arm, "h");
    line(13, 12 + hop, 16, 13, "h");
    line(16, 13, 18, 11 - arm, "h");
    put(5, 12, "y");
    put(17, 12, "y");
    // 顔と衣装
    art([
      ".yyryy.",
      "bbbbbbb",
      "bhKhKhb",
      "bxhhhxb",
      ".hhrhh."
    ], 8, 6 + hop);
    art([
      ".hhh.",
      "PyhyP",
      ".hhh."
    ], 9, 11 + hop);
    rect(8 + hip, 14, 7, 2, "y");
    put(11 + hip, 14, "r");
    for (let i = 0; i < 4; i++) put(8 + i * 2 + hip, 16, i % 2 ? "P" : "Y");
    // 足
    const l = hip > 0 ? 1 : 0, rr = hip < 0 ? 1 : 0;
    line(10 + hip, 16, 9, 19 - l, "H");
    line(12 + hip, 16, 13, 19 - rr, "H");
    rect(7, 20 - l, 3, 1, "y");
    rect(13, 20 - rr, 3, 1, "y");
    const conf = ["P", "i", "y", "g"];
    for (let k = 0; k < 6; k++) {
      const y = 9 + (k * 5 + Math.floor(f / 4)) % 12;
      dot([2, 4, 19, 20, 3, 18][k] + ((f + k) % 8 < 4 ? 0 : 1), y, conf[k % 4]);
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
return samba_dancer_8bit;
},
function(){
const voice_actor_8bit = (() => {
  // 収録中の声優　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", v: "#fff2d8", h: "#ffd0a8", x: "#ff8a8a", b: "#7a3e1e", r: "#d92a35", R: "#8e1830", p: "#ff8a9a", i: "#7cd0ff", t: "#1fa090", n: "#c8d0e0", N: "#8890a8", q: "#525a74", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const mouth = [0, 1, 2, 1][Math.floor(f / 3) % 4];
    // 収録中の赤い灯
    const lit = f % 16 < 11;
    rect(2, 3, 3, 2, lit ? "r" : "R");
    rect(2, 5, 3, 1, "N");
    if (lit) { put(2, 3, "p"); dot(3, 1, "r"); dot(6, 2, "r"); }
    // 吊りマイク
    line(20, 2, 18, 4, "n");
    line(18, 4, 18, 7, "N");
    // 体
    art([
      "..ttttt..",
      ".ttttttt.",
      "ttttttttt",
      "ttttttttt"
    ], 4, 14 + bob);
    // 頭とヘッドホン
    art([
      "...NNNNN...",
      "..NbbbbbN..",
      ".NbbbbbbbN.",
      ".Nbbhhhbbb.",
      "rrrhKhhKhh.",
      "rRrhKhhKhh.",
      "rRrhhhhhxh.",
      "rrrhhhhhhh.",
      "..hhhhhhh.."
    ], 3, 5 + bob);
    rect(9, 12 + bob - (mouth > 1 ? 1 : 0), 2, 1 + (mouth ? 1 : 0), "R");
    // マイクと丸い風防
    rect(17, 8, 4, 5, "N");
    rect(18, 8, 1, 4, "n");
    rect(18, 13, 2, 3, "q");
    ell(15, 11, 1.6, 2.6, "Q");
    put(15, 10, "q");
    put(14, 12, "q");
    // 台本と手
    const t = f % 24 < 12 ? 0 : 1;
    art([
      "vvvvvvvv",
      "vrrvvvvv",
      "vvvvvvvv",
      "vNNNNNvv",
      "vvvvvvvv"
    ], 6, 16 + t - 1);
    rect(4, 17 + t, 2, 2, "h");
    rect(14, 17 + t, 2, 2, "h");
    for (let k = 0; k <= Math.floor(f / 4) % 3; k++) { dot(17 + k * 2, 17 - k, "i"); dot(17 + k * 2, 18, "i"); dot(17 + k * 2, 19 + (k > 1 ? 1 : 0), "i"); }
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
return voice_actor_8bit;
}
]);
