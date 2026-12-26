window.pixelBatch("5021-8bit",[
function(){
const mochi_maker_8bit = (() => {
  // 自動もちつき機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", w: "#ffffff", g: "#dce2f2", G: "#a4aecc", m: "#fffaf0", n: "#e4d4bc", c: "#bfe6ff", C: "#78b8e8", d: "#34405c", e: "#48e080", r: "#e8323c", s: "#c8d4e8" };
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
    const spin = ph * 3;
    const h = Math.round(Math.max(0, Math.sin(ph * 2)) * 3);
    ell(11.5, 12, 7, 8, "c");
    rect(0, 13, S, 9, "");
    rect(10, 3, 4, 2, "G");
    const sx = Math.round(Math.cos(spin) * 1.4);
    ell(11.5, 11.4, 5.4 - h * 0.3, 1.8, "m");
    ell(11.5 + sx, 9.6, 3.2 - h * 0.2, 1.8, "m");
    if (h > 0) { line(11.5 + sx, 9, 12 - sx, 10 - h, "m"); line(12.5 + sx, 9, 13 - sx, 10 - h, "m"); ell(12 - sx, 9 - h, 1.4, 1, "m"); }
    line(9, 12, 14, 12, "n"); put(14 + sx, 11, "n"); put(10 + sx, 9, "w");
    line(6, 11, 6, 8, "w"); put(7, 7, "w"); put(8, 6, "w"); put(17, 9, "C"); put(16, 7, "C");
    rect(4, 13, 16, 1, "s");
    poly([[4, 14], [20, 14], [18.6, 20], [5, 20]], "w");
    rect(17, 14, 2, 6, "g"); rect(6, 19, 12, 1, "g");
    rect(7, 15, 7, 4, "g"); rect(8, 16, 4, 2, "d");
    for (let k = 0; k <= Math.floor(f / 12); k++) put(8 + k, 17, "e");
    rect(15, 16, 2, 2, "r");
    rect(5, 21, 3, 1, "G"); rect(16, 21, 3, 1, "G");
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 24) % 48;
      const x = k ? 19 : 3, y = 11 - t * 0.12;
      for (let j = 0; j < 4; j++) if (t < 36 || j % 2) fx(x + Math.round(Math.sin((j + t) / 2)), y - j, t < 24 ? "G" : "s");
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
return mochi_maker_8bit;
},
function(){
const soft_serve_machine_8bit = (() => {
  // ソフトクリーム製造機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", s: "#c8d0e4", S: "#8c96b4", D: "#586080", w: "#ffffff", m: "#fff6e4", n: "#dcc8b0", c: "#e8a848", C: "#a86824", r: "#e8323c", y: "#ffd83a", e: "#48d070", b: "#62b8f8" };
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
    const u = (f + 34) % N;
    const grow = u < 36 ? u / 36 : 1;
    const down = u < 36;
    rect(12, 4, 8, 16, "s"); rect(18, 4, 2, 16, "S");
    rect(11, 3, 10, 1, "S"); rect(11, 20, 10, 1, "D");
    rect(13, 6, 5, 5, "b"); rect(14, 7, 3, 2, "w"); put(15, 6, "w"); put(15, 9, "c"); put(14, 9, "c"); put(16, 9, "c"); put(15, 10, "c");
    put(13, 13, "r"); put(15, 13, "y"); put(17, 13, "e");
    rect(13, 15, 5, 4, "D"); rect(13, 16, 5, 1, "S"); rect(13, 18, 5, 1, "S");
    rect(5, 7, 7, 2, "s"); rect(6, 9, 3, 1, "S");
    const lx = down ? 8 : 10, ly = down ? 4 : 3;
    line(10, 7, lx, ly + 1, "S"); rect(lx - 1, ly - 1, 2, 2, "r");
    poly([[3.5, 17], [11.5, 17], [8, 21], [7, 21]], "c");
    put(6, 18, "C"); put(8, 18, "C"); put(7, 19, "C"); put(9, 17, "C"); put(5, 17, "C");
    rect(4, 16, 7, 1, "C");
    if (grow > 0.1) { rect(4, 15, 7, 1, "m"); rect(5, 14, 5, 1, "m"); put(10, 15, "n"); }
    if (grow > 0.4) { rect(5, 13, 5, 1, "n"); rect(6, 12, 3, 1, "m"); }
    if (grow > 0.7) { rect(6, 12, 3, 1, "n"); rect(6, 11, 3, 1, "m"); }
    if (down) {
      const tip = grow < 0.4 ? 15 : grow < 0.7 ? 13 : 11;
      line(7, 10, 7, tip, "m");
    } else {
      put(7, 10, "m"); put(8, 10, "m");
      const k = f % 12 < 6;
      fx(11, 11, "y"); fx(3, 12, "y");
      if (k) { fx(10, 11, "y"); fx(11, 10, "y"); fx(11, 12, "y"); }
      else { fx(3, 11, "y"); fx(3, 13, "y"); fx(2, 12, "y"); }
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
return soft_serve_machine_8bit;
},
function(){
const hand_dryer_8bit = (() => {
  // ハンドドライヤー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", w: "#ffffff", g: "#dce2f2", G: "#a4aecc", D: "#4a5474", e: "#38e070", E: "#1c7c44", b: "#38a0f8", c: "#9cdcff", s: "#ffcc9c", t: "#ffe4c8", q: "#d8885c", n: "#2f68c8" };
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
    const flip = Math.floor(f / 12) % 2;
    const sway = Math.round(Math.sin(f / N * TAU * 4));
    rect(6, 2, 12, 1, "w"); rect(5, 3, 14, 5, "w"); rect(17, 3, 2, 5, "g"); rect(6, 8, 12, 1, "G");
    rect(8, 9, 8, 1, "D");
    rect(8, 4, 5, 2, "g"); line(9, 5, 11, 5, "D");
    const green = f % 24 >= 8;
    rect(15, 5, 2, 2, green ? "e" : "E");
    for (let k = 0; k < 4; k++) {
      for (let y = 11; y < 15; y++) {
        const u = (y - f + k * 2 + 960) % 4;
        if (u < 2) fx(8 + k * 2.4 + (k - 1.5) * (y - 11) * 0.4, y, u ? "b" : "c");
      }
    }
    const hand = [
      "...ttttttt......",
      "......ssssss....",
      ".tttttssssssnn..",
      "......qsssssnnn.",
      "..tttttssssssnnn",
      ".......sssssqnnn",
      "....ssssqqq....."
    ];
    art(hand, (flip ? 3 : 4) + sway, 14, flip);
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 2) % 12, d = k % 2 ? 1 : -1;
      const x = 11.5 + d * (5 + (k % 3) * 0.5 + t * 0.25), y = 13 - (k % 3) + t * t * 0.03 - t * 0.3;
      fx(x, y, "b"); if (t < 7) fx(x, y + 1, "c");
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
return hand_dryer_8bit;
},
function(){
const butsudan_8bit = (() => {
  // 金箔の仏壇　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", d: "#2c1c34", D: "#4c3458", y: "#ffd24a", Y: "#c8861c", o: "#fff0a0", r: "#d8303c", w: "#ffffff", p: "#ff7aa8", g: "#38a848", m: "#c8c4d8" };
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
    const fl = [0, 1, 1, 0, -1, -1, 0, 0][f % 8];
    rect(8, 2, 8, 1, "d"); rect(6, 3, 12, 2, "d"); line(7, 4, 16, 4, "y");
    rect(6, 5, 12, 16, "d");
    rect(7, 5, 10, 11, "Y");
    ell(11.5, 9, 3, 3.4, "y");
    rect(11, 7, 2, 2, "o"); rect(10, 9, 4, 2, "Y"); rect(9, 11, 6, 1, "o");
    put(11, 8, "Y");
    rect(7, 15, 10, 1, "r"); rect(7, 17, 10, 1, "r");
    for (const x of [8, 15]) {
      put(x, 13, "w"); put(x, 14, "w");
      put(x, 12, "r"); put(x + (x < 12 ? 0 : 0), 11 - (fl > 0 ? 1 : 0), "o");
    }
    rect(10, 14, 4, 2, "y"); rect(11, 14, 2, 1, "m");
    put(8, 16, "g"); put(9, 16, "p"); put(15, 16, "g"); put(14, 16, "p");
    rect(8, 19, 8, 1, "D"); rect(11, 19, 2, 1, "y");
    for (let j = 0; j < 9; j++) {
      if ((j + f) % 4 !== 0) fx(11.5 + Math.sin(j / 1.6 - f / N * TAU * 3) * (0.3 + j * 0.12), 13 - j, j < 5 ? "w" : "m");
    }
    for (const side of [0, 1]) {
      const x = side ? 18 : 3;
      rect(x, 4, 3, 16, "d"); rect(x + 1, 6, 1, 12, "D");
      put(x, 5, "y"); put(x + 2, 5, "y"); put(x, 18, "y"); put(x + 2, 18, "y");
      put(side ? x : x + 2, 11, "y"); put(side ? x : x + 2, 12, "Y");
    }
    const sx = f % 24 < 12 ? 14 : 9, sy = f % 24 < 12 ? 7 : 9;
    fx(sx, sy, "w"); if (f % 6 < 3) { fx(sx - 1, sy, "o"); fx(sx + 1, sy, "o"); fx(sx, sy - 1, "o"); fx(sx, sy + 1, "o"); }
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
return butsudan_8bit;
},
function(){
const wingback_chair_8bit = (() => {
  // 耳付きの安楽椅子　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", L: "#12482c", M: "#1e6e40", N: "#2f9456", O: "#5cc078", T: "#a0602c", Q: "#6c3a1a", y: "#ffd24a", w: "#ffffff", g: "#cdd4e8", r: "#c8283c" };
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

  function scene(f) {
    // 脚
    for (const x of [5, 16]) { rect(x, 19, 2, 2, "T"); put(x + 1, 20, "Q"); }
    // 背もたれと耳
    rect(8, 3, 8, 1, "N"); rect(7, 4, 10, 10, "M");
    rect(4, 4, 3, 7, "N"); rect(5, 3, 2, 1, "N"); rect(5, 11, 2, 2, "M");
    rect(17, 4, 3, 7, "N"); rect(17, 3, 2, 1, "N"); rect(17, 11, 2, 2, "M");
    line(7, 4, 7, 12, "L"); line(16, 4, 16, 12, "L"); line(8, 3, 15, 3, "O"); put(4, 5, "O"); put(19, 5, "O");
    for (const [x, y] of [[10, 6], [13, 6], [9, 9], [12, 9], [14, 9]]) { put(x, y, "L"); put(x, y - 1, "O"); }
    // 座面
    rect(6, 13, 12, 2, "N"); rect(7, 13, 10, 1, "O"); rect(6, 15, 12, 4, "M"); rect(6, 18, 12, 1, "L");
    for (const x of [9, 12, 15]) put(x, 17, "y");
    // 肘掛け
    for (const x of [3, 16]) {
      rect(x + 1, 12, 3, 1, "O"); rect(x, 13, 5, 2, "N"); rect(x + 1, 15, 3, 4, "M");
      put(x + 2, 14, "y"); put(x + 2, 16, "L"); put(x + 2, 18, "L");
    }
    // 肘掛けの本
    rect(14, 11, 7, 1, "r"); rect(14, 10, 3, 1, "w"); rect(18, 10, 3, 1, "g");
    rect(15, 9, 2, 1, "w"); rect(18, 9, 2, 1, "g"); put(17, 10, "Q"); put(17, 11, "r");
    const t = f % 24;
    if (t >= 6 && t < 18) {
      const a = (t - 6) / 11 * Math.PI;
      const ex = 17 + Math.cos(a) * 3.4, ey = 10 - Math.sin(a) * 4;
      line(17, 9, ex, ey, "w"); line(17, 10, ex, ey + 1, "g");
    }
    if (f % 48 < 8) { fx(3, 3, "y"); if (f % 4 < 2) { fx(2, 3, "y"); fx(4, 3, "y"); fx(3, 2, "y"); fx(3, 4, "y"); } }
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
return wingback_chair_8bit;
},
function(){
const spiral_stair_8bit = (() => {
  // 鉄の螺旋階段　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#2f2c3d", c: "#4e4b62", d: "#8a87a2", f: "#8a4a24", h: "#dc9a4c", i: "#f4c47a", o: "#c9861c", y: "#ffd23e", z: "#fff3a0", w: "#ffffff" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const lit = Math.floor(((f + 12) % 48) / 5) - 1;
    const steps = [[1, 8], [1, 5], [-1, 6], [-1, 8], [-1, 5], [1, 6], [1, 7]];
    rect(11, 3, 1, 18, "d"); rect(12, 3, 1, 18, "b");
    rect(8, 20, 8, 1, "c");
    for (let i = 0; i < steps.length; i++) {
      const dir = steps[i][0], len = steps[i][1], on = i === lit;
      const y = 18 - Math.round(i * 2.4);
      const x0 = dir > 0 ? 12 : 12 - len, ex = dir > 0 ? 11 + len : 12 - len;
      rect(x0, y, len, 1, on ? "y" : "i");
      rect(x0, y + 1, len, 1, on ? "o" : "f");
      put(ex, y - 1, on ? "z" : "d"); put(ex, y - 2, on ? "z" : "d");
    }
    rect(11, 2, 2, 2, "d"); put(11, 2, "w");
    if (lit >= 0 && lit < steps.length) {
      const x = 11 + steps[lit][0] * 4, y = 17 - Math.round(lit * 2.4);
      dot(x, y, "w"); dot(x - 1, y, "z"); dot(x + 1, y, "z"); dot(x, y - 1, "z");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return spiral_stair_8bit;
},
function(){
const lectern_stand_8bit = (() => {
  // 革表紙を開く書見台　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#63301c", c: "#8c4a25", d: "#b56c31", e: "#da9a50", m: "#8e2230", p: "#c8a577", q: "#e8d0a0", r: "#fbeac4", s: "#fffaea", R: "#e23c4a", y: "#ffd04a" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }

  function scene(f) {
    rect(6, 19, 12, 1, "e"); rect(5, 20, 14, 1, "b");
    rect(10, 15, 4, 4, "c"); rect(11, 15, 1, 4, "e"); rect(9, 17, 6, 1, "d");
    rect(3, 14, 18, 1, "e"); rect(3, 15, 18, 1, "b");
    poly([[4, 4], [19, 4], [20, 13], [3, 13]], "m");
    put(3, 12, "y"); put(20, 12, "y"); put(2, 12, ""); put(21, 12, "");
    rect(4, 4, 7, 8, "r"); rect(13, 4, 7, 8, "r");
    rect(11, 5, 2, 8, "q");
    rect(4, 12, 7, 1, "p"); rect(13, 12, 7, 1, "p");
    for (let k = 0; k < 3; k++) { rect(5, 6 + k * 2, 5, 1, "p"); rect(14, 6 + k * 2, 5, 1, "p"); }
    const t = (f + 40) % 48;
    if (t < 30) {
      const a = t / 30 * Math.PI, c = Math.cos(a), h = Math.sin(a);
      const ex = 11.5 + 7.5 * c, lift = 2.2 * h;
      poly([[12, 5], [ex, 4 - lift], [ex, 12 - lift], [12, 12]], c > 0.2 ? "s" : "q");
      line(12, 5, ex, 4 - lift, "s");
      line(ex, 4 - lift, ex, 12 - lift, "p");
    }
    const sw = Math.round(Math.sin(f * Math.PI / 12) * 1.3);
    rect(11, 11, 2, 4, "R");
    line(11, 15, 11 + sw, 18, "R"); line(12, 15, 12 + sw, 18, "R");
    put(11 + sw, 19, "R");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lectern_stand_8bit;
},
function(){
const french_curve_8bit = (() => {
  // 雲形定規　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8a4508", c: "#e8920f", d: "#ffb327", e: "#ffd05a", w: "#ffffff", u: "#1f48b8", v: "#3d86f0", y: "#ffd23a", o: "#e08a1c", t: "#eec79a", g: "#4a4a5c", p: "#ff7d94" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    art(3, 2, [
      ".eeeee..........",
      "edddddee........",
      "ed....de........",
      "ed....dde..eee..",
      "ed....dddeeddde.",
      "eddddddddd...dd.",
      ".ccccd...ddddcc.",
      "....cdd..cccc...",
      ".....cdddc......",
      "......ccc......."
    ]);
    put(5, 3, "w"); put(6, 3, "w"); put(16, 5, "w");
    const route = [[3, 10], [3, 11], [3, 12], [3, 13], [4, 14], [4, 15], [5, 16], [6, 17], [7, 18], [8, 19], [9, 19], [10, 20], [11, 20], [12, 20], [13, 19], [14, 19], [15, 18], [15, 17]];
    const t = Math.min(1, ((f + 22) % 48) / 40);
    const n = Math.max(1, Math.round(t * (route.length - 1)));
    for (let i = 0; i <= n; i++) put(route[i][0], route[i][1], "v");
    const x = route[n][0], y = route[n][1];
    const pen = [[0, 0, "g"], [1, -1, "t"], [2, -1, "t"], [1, -2, "t"], [2, -2, "y"], [3, -2, "o"], [2, -3, "y"], [3, -3, "y"], [4, -3, "o"], [3, -4, "y"], [4, -4, "y"], [4, -5, "p"], [5, -4, "p"], [5, -5, "p"]];
    for (const q of pen) for (const d of [[-1, 0], [0, 1], [1, 0], [0, -1]]) if (y + q[1] + d[1] > 1 && x + q[0] + d[0] > 2) put(x + q[0] + d[0], y + q[1] + d[1], "K");
    for (const q of pen) put(x + q[0], y + q[1], q[2]);
    if (t >= 1) { const r = 2 - (f % 2); dot(19, 19, "w"); dot(19 - r, 19, "v"); dot(19 + r, 19, "v"); dot(19, 19 - r, "v"); dot(19, 19 + r, "v"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return french_curve_8bit;
},
function(){
const braille_slate_8bit = (() => {
  // 点字盤と点筆　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#3f4458", b: "#6b728c", c: "#99a2bc", e: "#eef2fc", p: "#b79a64", r: "#fdf2cc", s: "#fffcee", h: "#63301c", j: "#cd8038", k: "#f2b462", w: "#ffffff", y: "#ffd84a" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    rect(3, 7, 17, 14, "r");
    rect(3, 7, 17, 1, "s");
    for (const x of [4, 7, 12, 17]) { put(x, 9, "p"); put(x, 8, "w"); }
    rect(2, 11, 19, 8, "c");
    rect(2, 11, 19, 1, "e"); rect(2, 18, 19, 1, "b");
    const win = (i) => [3 + (i % 4) * 4 + (i % 4 > 1 ? 1 : 0), 12 + Math.floor(i / 4) * 3];
    for (let i = 0; i < 8; i++) { const q = win(i); rect(q[0], q[1], 3, 2, "r"); rect(q[0], q[1] - 1, 3, 1, "a"); }
    const seq = [[4, 0, 0], [4, 2, 1], [5, 0, 1], [5, 2, 0], [0, 0, 0], [0, 2, 1], [1, 0, 1], [6, 0, 0], [6, 2, 1], [2, 2, 0], [7, 0, 1], [3, 0, 0]];
    const spot = (s) => { const q = win(s[0]); return [q[0] + s[1], q[1] + s[2]]; };
    const step = Math.floor(f / 4), phase = f % 4;
    const count = step + (phase >= 1 ? 1 : 0);
    for (let k = 0; k < count; k++) { const q = spot(seq[k]); put(q[0], q[1], "a"); }
    const target = spot(seq[step]);
    const lift = [2, 0, 1, 2][phase];
    const x = target[0], y = target[1] - lift;
    put(x, y, "a");
    line(x, y - 1, x + 1, y - 4, "e");
    put(x + 1, y - 2, "b"); put(x + 2, y - 4, "b");
    rect(x - 1, y - 9, 6, 6, "K");
    art(x, y - 8, [".jj.", "jwkj", "jkjh", ".hh."]);
    if (phase === 1) { dot(x - 1, y - 1, "y"); dot(x + 2, y, "y"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return braille_slate_8bit;
},
function(){
const slide_rule_8bit = (() => {
  // 計算尺　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8c6c42", b: "#c3a46c", d: "#f6e5b4", e: "#fff6d8", k: "#3a2a28", n: "#7c86a0", o: "#b4bed4", p: "#e8eefa", r: "#e8323c", g: "#7ec4dc", h: "#bfe8f4", w: "#ffffff", y: "#ffe060" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const off = Math.round(1.4 * Math.sin(ph));
    const ticks = (x0, x1, y, o) => { for (let x = x0; x <= x1; x++) if ((x - o) % 2 === 0) put(x, y, "k"); };
    rect(4, 6, 15, 4, "d"); rect(4, 6, 15, 1, "e"); ticks(5, 17, 9, 0); ticks(5, 17, 8, 2);
    for (let x = 5; x < 18; x++) if (x % 4 === 1) put(x, 8, "k"); else if (x % 4 === 3) put(x, 8, "d");
    rect(3 + off, 10, 17, 5, "e");
    rect(3 + off, 10, 17, 1, "a"); rect(3 + off, 14, 17, 1, "a");
    ticks(4 + off, 18 + off, 11, off + 4); ticks(4 + off, 18 + off, 13, off + 4);
    for (let x = 6; x < 18; x += 5) put(x + off, 12, "r");
    rect(4, 15, 15, 4, "d"); rect(4, 18, 15, 1, "b"); ticks(5, 17, 15, 0);
    for (let x = 6; x < 18; x += 4) put(x, 17, "a");
    for (const x of [2, 19]) {
      for (const y of [6, 15]) { rect(x, y, 2, 4, "o"); rect(x, y, 1, 4, "p"); put(x + 1, y + 2, "n"); }
    }
    const cx = 12 + Math.round(4.5 * Math.sin(ph + 1.7));
    for (let y = 5; y <= 19; y++) {
      for (let x = cx - 2; x <= cx + 2; x++) {
        const c = g[y * S + x];
        put(x, y, c === "k" || c === "r" || c === "a" ? "g" : Math.abs(x - cx) === 2 ? "g" : "h");
      }
      put(cx, y, "r");
    }
    rect(cx - 3, 4, 7, 2, "o"); rect(cx - 3, 4, 7, 1, "p");
    rect(cx - 3, 19, 7, 2, "o"); rect(cx - 3, 20, 7, 1, "n");
    const gy = 7 + (f % 12);
    put(cx - 1, gy, "w");
    if (f % 24 < 6) { dot(cx + 3, 3, "w"); dot(cx + 2, 3, "y"); dot(cx + 4, 3, "y"); dot(cx + 3, 2, "y"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return slide_rule_8bit;
}
]);
