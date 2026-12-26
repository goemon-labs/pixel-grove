window.pixelBatch("5001-8bit",[
function(){
const suzaku_bird_8bit = (() => {
  // 朱雀　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", a: "#8a1030", b: "#d4262c", c: "#ff5a36", o: "#ff9a2e", y: "#ffd24a", w: "#fff4c0", n: "#2a4a9a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const up = Math.round(Math.sin(ph * 2) * 1.6);
    const bob = Math.round(Math.sin(ph * 2 + 1.2) * 0.7);
    const lit = Math.floor(f / 8) % 3;
    // 三条の尾羽と目玉模様
    [[5, 18], [11.5, 19], [18, 18]].forEach(([x, y], k) => {
      const sw = Math.round(Math.sin(ph * 2 - k * 1.4) * 0.7);
      line(11 + (k > 1 ? 1 : 0), 14 + bob, x + sw, y - 1, k === 1 ? "c" : "b");
      rect(Math.floor(x) - 1 + sw, y - 1, k === 1 ? 4 : 3, 3, lit === k ? "y" : "o");
      put(Math.floor(x) + sw, y, lit === k ? "w" : "n");
      if (k === 1) put(12 + sw, y, lit === k ? "w" : "n");
      if (lit === k) fx(x + 3 + sw, y - 2, "y");
    });
    for (const s of [-1, 1]) {
      const X = v => 11.5 + s * v;
      poly([[X(1), 9 + bob], [X(5), 6 - up * 0.5], [X(8.6), 3.6 - up], [X(7.5), 7 - up], [X(8.6), 8 - up], [X(7), 10 - up * 0.5], [X(8), 12 - up * 0.5], [X(1), 14 + bob]], "b");
      line(X(2), 9 + bob, X(8), 5 - up, "o");
      line(X(2), 11 + bob, X(6), 9 - up * 0.5, "y");
    }
    ell(11.5, 12 + bob, 2, 3, "c");
    rect(11, 11 + bob, 2, 4, "y");
    rect(10, 6 + bob, 4, 4, "c"); line(9, 7 + bob, 9, 9 + bob, "K"); line(14, 6 + bob, 14, 7 + bob, "K");
    put(10, 5 + bob, "o"); put(9, 4 + bob, "y"); put(12, 5 + bob, "o"); put(12, 4 + bob, "y");
    put(12, 7 + bob, "K"); put(14, 8 + bob, "y"); put(15, 8 + bob, "y"); put(14, 9 + bob, "o");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 11) % 24;
      if (t < 14) fx([4, 19, 8, 16][k], 16 - t * 0.5 - (k % 2) * 2, t < 7 ? "y" : "c");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suzaku_bird_8bit;
},
function(){
const mothman_8bit = (() => {
  // モスマン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", A: "#7a7898", B: "#a9a7c6", C: "#dcdaf0", d: "#33244a", e: "#52396c", r: "#e81c3a", R: "#8c0c2a", p: "#ff8a80", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const open = 0.5 - 0.5 * Math.cos(f / N * TAU);
    const w = 0.68 + 0.32 * open;
    const lift = Math.round((open - 0.5) * 2);
    for (const s of [-1, 1]) {
      const X = v => 11.5 + s * v * w;
      poly([[X(1), 12], [X(6), 13], [X(8.6), 15], [X(7), 18.6], [X(5), 17], [X(3), 18], [X(1), 16]], "A");
      poly([[X(1), 9], [X(5), 5 - lift], [X(9), 3.6 - lift], [X(8), 7 - lift], [X(9), 9 - lift], [X(7), 10], [X(8), 13], [X(1), 14]], "B");
      line(X(2), 9, X(8), 4 - lift, "C");
      line(X(3), 11, X(7), 9 - lift, "A");
      put(X(6), 7 - lift, "A");
    }
    poly([[8, 10], [15.5, 10], [14, 17], [9.5, 17]], "d");
    line(10, 17, 9, 20, "d"); line(13, 17, 14, 20, "d");
    line(8, 11, 7, 15, "K"); line(15, 11, 16, 15, "K");
    put(11, 12, "e"); put(12, 12, "e"); put(11, 13, "e"); put(12, 15, "e");
    rect(9, 5, 6, 6, "d"); rect(8, 6, 8, 4, "d");
    put(9, 4, "d"); put(8, 3, "d"); put(14, 4, "d"); put(15, 3, "d");
    const glow = open > 0.72;
    for (const x of [9, 13]) {
      rect(x, 7, 2, 2, glow ? "r" : "R");
      put(x, 7, glow ? "w" : "p");
    }
    if (glow) {
      fx(7, 7, "r"); fx(16, 7, "r"); fx(7, 8, "r"); fx(16, 8, "r");
      fx(9, 9, "R"); fx(14, 9, "R");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mothman_8bit;
},
function(){
const tofu_kozou_8bit = (() => {
  // 豆腐小僧　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", h: "#e8b050", H: "#b87a2a", T: "#7a4a20", s: "#ffd4a8", q: "#e8a878", p: "#ff8a80", b: "#3c7ad8", B: "#1f4a94", w: "#ffffff", g: "#c8d4e8", r: "#a01830" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    const duck = f >= 26 && f < 40;
    const d = duck ? (f < 29 || f >= 37 ? 1 : 2) : 0;
    const wob = Math.round(Math.sin(f / N * TAU * 6) * (f >= 20 && f < 40 ? 1.2 : 0.8));
    const step = Math.floor(f / 6) % 2;
    rect(8, 19 + 1 - step, 3, 1, "T"); rect(13, 19 + step, 3, 1, "T");
    poly([[8, 13], [15.5, 13], [18.4, 19], [4.6, 19]], "b");
    put(7, 17, "B"); put(16, 17, "B"); put(11, 18, "B"); put(9, 16, "B"); put(14, 16, "B");
    rect(8, 9 + d, 8, 5, "s"); rect(7, 10 + d, 10, 3, "s");
    if (duck) {
      put(8, 10 + d, "K"); put(9, 11 + d, "K"); put(15, 10 + d, "K"); put(14, 11 + d, "K");
      put(11, 12 + d, "r"); put(12, 12 + d, "r");
    } else {
      rect(9, 10 + d, 1, 2, "K"); rect(14, 10 + d, 1, 2, "K");
      put(11, 12 + d, "r"); put(12, 12 + d, "r");
    }
    put(8, 12 + d, "p"); put(15, 12 + d, "p");
    art([
      "......hhhh......",
      "....hhHhhHhh....",
      "..hhHhhHHhhHhh..",
      "hhHhhhHhhHhhhHhh",
      ".TTTTTTTTTTTTTT."
    ], 4, 4 + d);
    put(11, 3 + d, "r"); put(12, 3 + d, "r");
    // 盆と豆腐
    rect(6, 18, 12, 1, "r"); rect(7, 19, 10, 1, "T");
    rect(9 + wob, 15, 5, 1, "w"); rect(9, 16, 6, 2, "w");
    rect(14, 16, 1, 2, "g"); put(14 + wob, 15, "g");
    rect(5, 17, 2, 2, "s"); rect(17, 17, 2, 2, "s");
    if (duck) {
      fx(3, 12, "b"); fx(3, 13, "b"); fx(20, 12, "b"); fx(20, 13, "b");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tofu_kozou_8bit;
},
function(){
const suture_holder_8bit = (() => {
  // 持針器と縫合糸　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", s: "#b4c0d8", S: "#7886a8", w: "#ffffff", n: "#dce6f8", b: "#2f86f0", B: "#1650b0", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    const ph = f / N * TAU;
    const turn = Math.sin(ph * 2);
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const ring = [".sss.", "s...s", "s...s", "s...S", ".SSS."];
    art(ring, 3, 11); art(ring, 7, 16);
    line(7, 12, 10, 11, "s"); line(8, 13, 10, 12, "S");
    line(9, 16, 10, 13, "S"); line(10, 16, 11, 13, "s");
    line(10, 11, 15, 8, "s"); line(12, 12, 15, 9, "S");
    rect(10, 11, 2, 2, "w"); put(11, 12, "S");
    // 弧を描く針
    const a0 = 2.55 + turn * 0.3;
    for (let i = 0; i <= 20; i++) {
      const a = a0 + i * 0.175;
      put(16 + Math.cos(a) * 4.3, 7.5 + Math.sin(a) * 4.3, i < 14 ? "n" : "s");
    }
    // 青い糸の輪
    const r = 3.6 - pull * 1.8;
    const tx = 16 + Math.cos(a0 + 3.5) * 4.3, ty = 7.5 + Math.sin(a0 + 3.5) * 4.3;
    line(tx, ty, 20, 11, "b", fx);
    line(20, 11, 15.5 + r * 0.5, 16 - r, "b", fx);
    for (let i = 0; i < 28; i++) {
      const a = i / 28 * TAU;
      fx(15.5 + Math.cos(a) * r, 16 + Math.sin(a) * r * 0.9, Math.sin(a) < 0 ? "b" : "B");
    }
    line(15.5 + r, 16, 19, 20, "b", fx);
    line(19, 20, 13 + pull * 2, 21, "B", fx);
    if (pull > 0.85) { fx(15, 16, "y"); fx(16, 16, "y"); fx(15, 15, "y"); fx(15, 17, "y"); fx(14, 16, "y"); }
    else if (turn > 0) { fx(10, 6, "y"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suture_holder_8bit;
},
function(){
const eeg_cap_8bit = (() => {
  // 脳波の電極キャップ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", w: "#f4f6ff", g: "#c4cce4", b: "#3c9cf0", c: "#ff4a58", o: "#ffc02e", p: "#a24ad8", e: "#2fbf62", D: "#182040", G: "#58f080", L: "#2a5a50", Y: "#fff6a0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    ell(11.5, 11, 8, 7.4, "w");
    rect(0, 12, S, 8, "");
    for (const x of [7, 12, 17]) { line(11.5 + (x - 12) * 0.4, 4, x, 11, "g"); }
    line(5, 8, 18, 8, "g");
    rect(4, 12, 16, 1, "b");
    const nodes = [[10, 4, "c"], [6, 6, "o"], [14, 6, "p"], [4, 9, "e"], [10, 8, "b"], [17, 9, "c"]];
    const on = Math.floor(f / 4) % nodes.length;
    nodes.forEach(([x, y, c], k) => {
      rect(x, y, 2, 2, k === on ? "Y" : c);
      if (k === on) { put(x, y + 1, c); fx(x - 1, y, "o"); fx(x + 2, y + 1, "o"); fx(x, y - 1, "o"); }
    });
    line(19, 11, 20, 13, "c");
    // 波形モニター
    rect(3, 15, 18, 6, "D");
    let py = 0;
    for (let x = 4; x <= 19; x++) {
      const u = (x + f) % 12;
      let y = 18 + Math.round(Math.sin((x + f) * TAU / 8) * 0.8);
      if (u === 5) y = 16; else if (u === 6) y = 19;
      if (x > 4) line(x - 1, py, x, y, "G");
      put(x, y, "G");
      py = y;
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return eeg_cap_8bit;
},
function(){
const acupuncture_set_8bit = (() => {
  // 鍼と鍼管　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#2a58b0", N: "#1c3c80", J: "#5a94e0", y: "#ffd24a", Y: "#c88a18", s: "#e8eefc", S: "#98a6c8", k: "#ffd4a8", q: "#e09a70", w: "#ffffff", o: "#fff4a0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    poly([[5, 11], [20, 11], [21, 19], [2.6, 19]], "n");
    rect(3, 19, 18, 1, "N");
    for (let x = 6; x < 19; x += 3) put(x, 11, "J");
    for (let k = 0; k < 3; k++) {
      const y = 13 + k * 2, x = 5 - (k > 1 ? 1 : 0);
      put(x, y, "y"); put(x + 1, y, "Y"); put(x + 2, y, "y");
      line(x + 3, y, x + 7, y, "s");
      if (Math.floor(f / 4) % 6 === k * 2) { fx(x + 5, y - 1, "w"); fx(x + 5, y, "w"); }
    }
    const rise = f < 12 ? f / 12 : f < 40 ? 1 : 1 - (f - 40) / 8;
    const up = Math.round(rise * 3);
    const active = f >= 12 && f < 40;
    const hit = (f >= 18 && f < 21) || (f >= 28 && f < 31);
    const top = 8 - up + (hit ? 1 : 0);
    line(16, top, 16, 17, "S");
    rect(15, top, 3, 3, "y"); rect(15, top + 1, 3, 1, "Y");
    const tube = 12 - up;
    rect(15, tube, 3, 18 - tube, "s"); rect(17, tube, 1, 18 - tube, "S"); put(16, tube, "N");
    const fy = active ? top - 2 - (hit ? 0 : 1) : 3;
    const y = Math.max(2, fy);
    rect(10, y, 6, 2, "k"); put(15, y + 1, "q"); put(14, y + 1, "q");
    rect(7, y, 3, 2, "J");
    for (const start of [19, 29]) {
      const t = f - start;
      if (t < 0 || t > 8) continue;
      const rx = 2 + t * 0.35, ry = 1 + t * 0.2;
      for (let a = 0; a < TAU; a += 0.5) fx(16 + Math.cos(a) * rx, 18 + Math.sin(a) * ry, t < 4 ? "w" : "o");
    }
    if (!active) { fx(20, 8, "y"); if (f % 8 < 4) { fx(19, 8, "y"); fx(20, 7, "y"); fx(20, 9, "y"); fx(21, 8, "y"); } }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return acupuncture_set_8bit;
},
function(){
const cupping_glass_8bit = (() => {
  // 吸い玉カッピング　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", s: "#ffc8a0", t: "#ffe0c4", q: "#d88a70", c: "#bfe8ff", C: "#6ab4e8", w: "#ffffff", p: "#ff8a98", r: "#e05068" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    poly([[4, 14], [19.6, 14], [21, 16], [21, 20], [2.4, 20], [2.4, 16]], "s");
    rect(4, 14, 16, 1, "t");
    rect(3, 19, 18, 1, "q");
    [5, 11, 17].forEach((cx, k) => {
      const t = (f - 12 - k * 8 + N) % N;
      const lift = t < 16 ? [1, 2, 3, 3, 4, 4, 4, 4, 4, 3, 3, 2, 2, 1, 1, 0][t] : 0;
      const by = 14 - lift - (k === 1 ? 1 : 0);
      if (lift) { rect(cx - 1, 15, 3, 1, "r"); put(cx, 16, "p"); }
      art([
        "..c..",
        ".ccc.",
        "cwccc",
        "cwccC",
        "ccccC",
        "CCCCC"
      ], cx - 2, by - 6);
      if (!lift) {
        const swell = Math.sin(f / N * TAU * 3 + k * 2) > 0 ? 1 : 0;
        rect(cx - 1, by - 2, 3, 2, "p");
        if (swell) put(cx, by - 3, "p");
        rect(cx - 1, by, 3, 1, "r");
      } else if (t < 6) {
        fx(cx - 2, 13 - Math.floor(t / 2), "w"); fx(cx + 2, 13 - Math.floor(t / 2), "w");
      }
    });
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cupping_glass_8bit;
},
function(){
const spleen_organ_8bit = (() => {
  // 脾臓　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", v: "#4a0e34", a: "#7c1838", b: "#a8284a", y: "#d4567a", r: "#e8323c", R: "#9c1224", h: "#3c8cf0", H: "#1c50b0", p: "#ffb0b8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const p = 0.5 - 0.5 * Math.cos(f / N * TAU * 2);
    const s = 1 + p * 0.09;
    const P = list => list.map(([x, y]) => [9 + (x - 9) * s, 11.5 + (y - 11.5) * s]);
    poly(P([[10, 3], [14, 4.5], [15, 8], [13, 11], [13.6, 14], [14, 17], [10, 20], [6, 19], [3, 15], [3.4, 10], [6, 5]]), "a");
    poly(P([[10, 4], [13, 6], [12.5, 9], [10, 12], [11, 15], [9, 17], [5, 15], [4.6, 10], [7, 6]]), "b");
    line(5, 13, 6, 8, "y"); line(6, 8, 9, 5, "y"); put(5, 15, "y");
    line(7, 18, 11, 18, "v"); line(11, 18, 12, 16, "v");
    rect(12, 8, 8, 2, "r"); line(9, 7, 12, 9, "R"); line(9, 13, 13, 9, "R");
    rect(12, 14, 8, 2, "h"); line(9, 11, 13, 14, "H"); line(9, 17, 13, 15, "H");
    rect(19, 7, 2, 4, "r"); rect(20, 8, 1, 2, "R");
    rect(19, 13, 2, 4, "h"); rect(20, 14, 1, 2, "H");
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 12) % 24;
      const x = 19 - t * 0.4;
      put(x, x > 11.5 ? 8 : 9, "p"); put(x + 1, x > 11.5 ? 8 : 9, "p");
      fx(18 - t * 0.25, 5 + (t > 12 ? 1 : 0), "r");
    }
    if (p > 0.8) { fx(3, 4, "w"); fx(4, 4, "p"); fx(2, 4, "p"); fx(3, 3, "p"); fx(3, 5, "p"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spleen_organ_8bit;
},
function(){
const chonmage_8bit = (() => {
  // ちょんまげ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", s: "#ffd0a0", q: "#d8906c", B: "#86b0c8", C: "#aacddc", h: "#2a2450", H: "#564c8c", w: "#ffffff", b: "#2f78e0", n: "#1c3c80", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const hop = [0, 0, 0, 0, 0, 0, 0, 0, 1, -1, -1, -1, -1, -1, 0, 1, 0, -1, 0, 0, 0, 0, 0, 0][f % 24];
    rect(9, 15, 6, 4, "s");
    poly([[5, 18], [9, 17], [12, 20], [15, 17], [19, 18], [21, 21], [3, 21]], "b");
    line(9, 17, 11, 20, "w"); line(15, 17, 13, 20, "w");
    ell(12, 11.5, 5.8, 5.4, "s");
    rect(6, 10, 3, 7, "s"); rect(8, 16, 4, 1, "s");
    put(5, 12, "s"); put(5, 13, "s"); put(4, 13, "s");
    // 月代と後ろ髪
    rect(9, 6, 6, 1, "B"); rect(7, 7, 10, 2, "B");
    put(9, 7, "C"); put(10, 8, "C"); put(11, 7, "C"); put(12, 8, "C");
    poly([[13, 8], [17.4, 8], [19, 11], [18.6, 15], [16, 17], [14, 15], [15, 12], [12, 10]], "h");
    line(14, 9, 17, 11, "H"); line(17, 11, 17, 14, "H");
    rect(13, 12, 2, 2, "q"); put(13, 12, "s");
    line(7, 10, 10, 10, "K"); put(8, 12, "K"); put(9, 12, "K"); put(9, 11, "w");
    put(7, 15, "q"); put(8, 15, "q"); put(10, 13, "q");
    // 髷
    const y = 4 + hop;
    rect(16, y, 2, 9 - y, "h");
    rect(8, y - 1, 8, 2, "h"); rect(7, y, 2, 2, "h"); rect(14, y, 3, 1, "h");
    line(9, y - 1, 13, y - 1, "H");
    rect(15, y - 1, 1, 3, "w");
    const gl = Math.floor(f * 0.5) % 12;
    if (gl < 8) fx(8 + gl, y - 1, "w");
    if (hop < 0) { fx(3, 4, "y"); fx(4, 4, "w"); fx(5, 4, "y"); fx(4, 3, "y"); fx(4, 5, "y"); fx(20, 4, "y"); fx(20, 6, "y"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chonmage_8bit;
},
function(){
const finger_gun_8bit = (() => {
  // 指鉄砲　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", s: "#ffcc9c", t: "#ffe4c8", q: "#d8885c", p: "#ffa0a8", w: "#ffffff", b: "#2f78e0", B: "#1c4898", g: "#e8eefc", y: "#ffd24a", o: "#ff9a2e" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const t = f % 24;
    const kick = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -1, -2, -3, -2, -1, -1, 0, 0, 1, 0, 0, 0][t];
    const k2 = Math.round(kick * 0.4);
    poly([[14, 19], [19, 14], [21, 18], [17, 21]], "b");
    line(14, 17, 18, 14, "g"); line(17, 20, 20, 18, "B");
    rect(13, 4 + k2, 3, 8, "s"); put(14, 3 + k2, "s"); rect(13, 4 + k2, 1, 2, "p");
    ell(14, 13 + k2, 4, 4, "s");
    for (let i = 0; i < 3; i++) {
      const x = 9 + i, y = 14 + i * 2 + k2;
      rect(x, y, 6, 2, "s"); rect(x, y + 1, 5, 1, "q"); put(x, y, "t");
    }
    line(14, 11 + k2, 7, 11 + kick, "t"); line(14, 12 + k2, 7, 12 + kick, "s"); line(14, 13 + k2, 7, 13 + kick, "q");
    ell(6, 12 + kick, 2.6, 2.6, "s");
    rect(5, 11 + kick, 3, 2, "p"); put(5, 11 + kick, "w");
    line(10, 10 + Math.round(kick * 0.6), 10, 13 + Math.round(kick * 0.6), "q");
    if (t >= 13 && t < 21) {
      const y = 5 - (t > 16 ? 1 : 0), r = t < 18 ? 2 : 1;
      fx(6, y, "w");
      for (let k = 1; k <= r; k++) { fx(6 - k, y, "y"); fx(6 + k, y, "y"); fx(6, y - k, "y"); fx(6, y + k, "y"); }
      if (t < 18) { fx(3, y - 2, "o"); fx(9, y - 2, "o"); fx(3, y + 2, "o"); fx(9, y + 2, "o"); }
    } else {
      fx(3, 8, "y"); fx(4, 9, "y"); if (t % 8 < 4) { fx(7, 7, "y"); fx(7, 8, "y"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_gun_8bit;
}
]);
