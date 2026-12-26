window.pixelBatch("5191-8bit",[
function(){
const gerenuk_8bit = (() => {
  // 首長ガゼルのジェレヌク　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#7a3418", b: "#b05a24", c: "#da8434", d: "#f4ac58", w: "#fff0d4", h: "#3a2018", i: "#8a5a38", l: "#1e6030", m: "#36903c", n: "#68c046", p: "#5a3420", q: "#8a5c34" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const chew = Math.floor(f / 4) % 2;
    // 幹と枝
    rect(18, 6, 3, 15, "q"); rect(20, 6, 1, 15, "p");
    line(18, 10, 16, 7, "p");
    const leaf = (x, y, k) => {
      const dx = Math.round(Math.sin(ph * 2 + k) * 0.6);
      part(() => art(x + dx, y, [".nn.", "nmmm", ".ml."]));
    };
    leaf(16, 2, 0); leaf(16, 6, 2); leaf(16, 13, 4);
    // しっぽ
    const tail = Math.round(Math.sin(ph * 3));
    line(5, 14, 3, 16, "c"); put(3 + tail, 17, "h");
    // 立ち上がった体
    art(2, 7, [
      "..........ccb",
      "..........cwb",
      ".........ccw...h",
      "........accwcccc",
      ".......accwwb",
      "......acccwbbb",
      ".....acccwb..bb",
      "....accccwb...bh",
      "...accccww",
      "...cccccw",
      "....cc..aa",
      "...cc....aa",
      "....cc...a",
      ".....hh..hh"
    ]);
    // 耳と角
    const ear = [0, 0, 1, 1, 0, 0, 0, 0][Math.floor(f / 3) % 8];
    put(11, 2, "i"); put(12, 3, "i"); put(12, 2, "i");
    line(11, 4, 9, 3 + ear * 2, "d"); put(10, 4 + ear, "c");
    // 頭
    part(() => art(11, 3, [".ddd", "ddKdd", "ccwwwh", ".cc"]));
    put(16, 6 + chew, "n"); put(15, 6 + chew, "m");
    const p = f / N;
    glint(14 + Math.sin(p * 10), 12 + p * 8, "n");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gerenuk_8bit;
},
function(){
const red_eyed_frog_8bit = (() => {
  // アカメアマガエル　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#1c5a2a", g: "#2c7a34", h: "#3c9838", a: "#1e6a1c", b: "#3cb428", c: "#72d830", d: "#aef040", o: "#f27818", p: "#ffa830", r: "#b8101c", s: "#f02c24", w: "#ffffff", y: "#fff8d8", x: "#e8d8a0", u: "#2a58c8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function inside(p, x, y) {
    let hit = false;
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
      const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
    }
    return hit;
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (inside(p, x, y)) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 葉と茎
    line(3, 20, 7, 16, "g");
    poly([[4, 17], [3, 11], [7, 5], [14, 3], [21, 2], [20, 9], [17, 16], [11, 19], [6, 19]], "g");
    line(5, 17, 20, 3, "h");
    const breathe = (Math.sin(ph * 3) + 1) / 2;
    // 後ろ脚
    art(3, 14, [".cb", "cbu", "cbu", ".bb"]);
    art(17, 14, ["ba.", "uba", "uba", "ba."]);
    // 胴と頭
    part(() => {
      ell(11.5, 14, 5.6, 4.6, "b");
      ell(11.5, 10, 7, 3.6, "c");
      rect(7, 8, 10, 1, "d");
    });
    // 白い腹と喉
    ell(11.5, 16.5, 2.8, 2.4, "y");
    const th = breathe > 0.55 ? 1 : 0;
    art(9 - th, 13, th ? ["xyyyyyyx", "xyyyyyyx", ".xyyyyx."] : ["xyyyyx", ".xxxx."]);
    put(8, 12, "a"); rect(9, 12 + 0, 6, 1, "a"); put(15, 12, "a");
    put(10, 10, "a"); put(13, 10, "a");
    // 赤い目とまぶた
    const d = f % 24;
    const lid = d === 18 || d === 22 ? 1 : d >= 19 && d <= 21 ? 2 : 0;
    const lx = Math.round(Math.sin(ph) * 0.6);
    for (const x of [4, 14]) {
      part(() => art(x, 5, [".ccc.", "cssrc", "cssrc", "cssrc", ".ccc."]));
      put(x + 2 + lx, 6, "K"); put(x + 2 + lx, 7, "K"); put(x + 2 + lx, 8, "K");
      put(x + 1, 6, "w");
      if (lid === 1) rect(x + 1, 6, 3, 1, "c");
      if (lid === 2) { rect(x + 1, 6, 3, 3, "c"); rect(x + 1, 8, 3, 1, "a"); }
    }
    // 前脚と橙の指
    part(() => {
      line(7, 14, 6, 18, "c"); line(8, 14, 7, 18, "b");
      art(3, 19, ["p.pp.p", "o.oo.o"]);
    });
    part(() => {
      line(16, 14, 17, 18, "b"); line(15, 14, 16, 18, "c");
      art(14, 19, ["p.pp.p", "o.oo.o"]);
    });
    glint(19, 4 + (Math.sin(ph) > 0 ? 1 : 0), "w");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_eyed_frog_8bit;
},
function(){
const pistol_shrimp_8bit = (() => {
  // テッポウエビ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#8a2010", b: "#c83a18", c: "#f26428", d: "#ff9450", x: "#ffe8d0", s: "#d8b070", t: "#f4d8a0", v: "#7ad4ff", z: "#d8f6ff", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const phase = f % 24;
    const open = phase < 12 ? Math.min(1, phase / 8) : 0;
    const snap = phase >= 12 ? (phase - 12) / 12 : -1;
    const bob = Math.sin(ph * 2) > 0.5 ? -1 : 0;
    // 砂地
    rect(3, 20, 14, 1, "s"); rect(5, 19, 10, 1, "t");
    // 触角
    const w = Math.round(Math.sin(ph));
    line(9, 9 + bob, 6, 4, "b"); line(6, 4, 2, 4 + w, "b");
    line(11, 9 + bob, 14, 4, "c"); line(14, 4, 19, 3 - w, "c");
    // 脚
    for (let k = 0; k < 3; k++) {
      const x = 7 + k * 2, s = Math.round(Math.sin(ph * 4 + k * 1.3) * 0.6);
      line(x, 16, x + s, 18, "a");
    }
    // 尾扇
    art(2, 15, [".dc.", "xcb.", "dxcb", "c.bb"]);
    // 縞の胴
    part(() => ell(5.5, 13.5 + bob, 2.4, 2.8, "c"));
    part(() => ell(8, 12.5 + bob, 2.8, 3.4, "c"));
    part(() => {
      ell(11, 12.5 + bob, 3.2, 3.6, "c");
      put(14, 10 + bob, "b");
    });
    for (let y = 8; y <= 17; y++) for (let x = 3; x <= 13; x++) {
      if (g[y][x] === "c") {
        const k = (x + Math.floor((y - bob) / 3)) % 3;
        if (k === 0) g[y][x] = "x";
        else if (y - bob < 12 && k === 1) g[y][x] = "d";
      }
    }
    // 目
    art(11, 9 + bob, ["wK", "KK"]);
    // 小さいはさみ
    part(() => { line(10, 16, 12, 18, "b"); line(12, 18, 15, 18, "c"); put(15, 19, "b"); });
    // 大きいはさみ
    const gap = Math.round(open * 2);
    part(() => art(12, 14, ["cccccccc", "bbbbbba", ".aaaa"]));
    part(() => art(12, 11 - gap, ["..ddddd.", ".dccccccd", "bccccccbd", "bbccccb.d", ".bbbb"]));
    // 衝撃の泡
    if (snap >= 0) {
      if (snap < 0.25) { glint(21, 14, "w"); glint(20, 13, "z"); glint(21, 12, "w"); glint(20, 15, "z"); glint(21, 16, "v"); }
      else {
        const r = 1 + snap * 2;
        for (let k = -2; k <= 2; k++) {
          if (snap < 0.75) glint(18 + Math.cos(k * 0.5) * r, 13 + Math.sin(k * 0.5) * r * 1.8, "v");
        }
        part(() => ell(19, 9 - snap * 4, 1.6 - snap * 0.6, 1.6 - snap * 0.6, "z"));
        put(19, Math.round(9 - snap * 4), "w");
      }
    } else {
      const p = f / 24 % 1;
      glint(19 + Math.sin(p * 7), 10 - p * 5, "v");
      glint(17 + Math.sin(p * 9 + 2), 7 - p * 3, "z");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pistol_shrimp_8bit;
},
function(){
const lantern_bug_8bit = (() => {
  // 長鼻のビワハゴロモ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#4a2c1c", b: "#6e4428", c: "#8e5e38", d: "#ae7a48", m: "#7a9a80", r: "#b0141c", s: "#ee3428", t: "#ff7a58", g: "#186a48", h: "#2a9a60", i: "#60c878", q: "#ffd020", u: "#ff9018", x: "#ffffff", o: "#f8f0c8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = Math.max(0, Math.min(1, 0.5 - Math.cos(ph) * 0.85));
    // 幹
    rect(8, 2, 7, 19, "b");
    rect(8, 2, 1, 19, "c"); rect(14, 2, 1, 19, "a");
    for (const [x, y] of [[10, 3], [13, 6], [9, 15], [12, 18], [10, 19], [13, 14]]) { put(x, y, "a"); put(x, y + 1, "a"); }
    put(9, 4, "m"); put(13, 19, "m");
    // 脚
    for (const s of [-1, 1]) {
      const x = 11 + s * 2;
      line(x, 10, x + s * 3, 8, "K"); line(x, 13, x + s * 3, 14, "K"); line(x, 15, x + s * 2, 19, "K");
    }
    // 翅（開くと黄の目玉模様）
    const k = open > 0.66 ? 2 : open > 0.25 ? 1 : 0;
    const wings = [
      ["ih", "ihh", "ihqg", "ihhg", "ihqg", "ihhg", ".hqg", "..oo"],
      ["ih", "ihhh", "hhhhhh", "hqhhhhg", "hhKKhhg", ".hKqhg.", "..hhgg", "...oo."],
      ["hh", "ihhhh", "ihhhhhhg", "ihqqqhhg", "hqqKKqhg", ".hqKxqhhg", "..hqqqhg.", "...hhhgg.", "....ooo.."]
    ][k];
    part(() => art(11, 10, wings));
    part(() => art(12 - wings.reduce((m, r) => Math.max(m, r.length), 0), 10, (() => {
      const w = wings.reduce((m, r) => Math.max(m, r.length), 0);
      return wings.map(r => r.padEnd(w, ".").split("").reverse().join(""));
    })()));
    // 胸と頭
    part(() => art(10, 8, ["qhq", "hih", "qhq", ".g."]));
    part(() => art(9, 6, ["K...K", "KsssK", ".rsr."]));
    // 長く反り上がる鼻
    const nod = Math.sin(ph * 2) > 0.4 ? 1 : 0;
    part(() => {
      line(11, 6, 11, 4, "s"); line(12, 6, 12, 4, "r");
      line(11, 4, 13 + nod, 2, "s"); line(12, 4, 14 + nod, 2, "s");
      put(15 + nod, 2, "t");
    });
    put(11, 5, "t");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lantern_bug_8bit;
},
function(){
const bun_cha_8bit = (() => {
  // 炭火焼き肉のブンチャー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#1c3a7a", b: "#2f62b4", c: "#66a0e0", d: "#c8e0fc", w: "#ffffff", x: "#e4e8f0", g: "#22702c", h: "#3ca038", i: "#7ad04c", j: "#8a5128", k: "#d49a50", m: "#5a2410", n: "#9a4418", o: "#d8782c", s: "#b86a20", t: "#e8a040" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 麺と香草の皿
    art(2, 17, ["cddddddddc", "bccccccccb", ".bbbbbbbb."]);
    art(2, 11, ["..ih....", ".ihhi...", "ihhghi..", "hghhgh..", ".g......"]);
    art(4, 14, ["..wwwww.", ".wwxwwww", "wxwwwxww", "xwwxwwwx"]);
    // 甘酢だれの鉢
    part(() => art(11, 13, [
      ".ddddddddd.",
      "dsttsssssd.",
      "dddddddddd.",
      "cbbbbbbbba.",
      "cbdbdbdbba.",
      ".cbbbbbaa..",
      "..cbbbaa...",
      "...aaaa...."
    ]));
    // 焼き肉
    part(() => art(14, 13, [".oo.oo", "onnoonm", ".mm..m."]));
    // 箸で麺を運ぶ
    const c = (1 - Math.cos(ph)) / 2;
    const tx = Math.round(6 + c * 8), ty = Math.round(9 - Math.sin(c * Math.PI) * 4 + Math.max(0, c - 0.6) * 6);
    const bottom = c < 0.3 ? 15 : Math.min(14, ty + 6);
    const s = Math.round(Math.sin(ph * 3));
    part(() => {
      for (let k = -1; k <= 1; k++) {
        line(tx + k, ty, tx + k + s, Math.round((ty + bottom) / 2), k ? "x" : "w");
        line(tx + k + s, Math.round((ty + bottom) / 2), tx + k, bottom, k ? "x" : "w");
      }
    });
    part(() => {
      line(tx - 1, ty, tx + 4, ty - 5, "k");
      line(tx + 1, ty + 1, tx + 6, ty - 3, "j");
    });
    // 湯気
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k * 0.5) % 1;
      const x = 17 + k * 3, y = 11 - p * 6;
      if (p > 0.85) continue;
      for (let j = 0; j < 3; j++) glint(x + Math.round(Math.sin((j + p * 8) * 1.4) * 0.6), y - j, "c");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bun_cha_8bit;
},
function(){
const feijoada_8bit = (() => {
  // 黒豆煮込みフェイジョアーダ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#5a2414", b: "#8a3a1c", c: "#b85a2c", d: "#e0844a", n: "#2a1220", o: "#56283a", p: "#8a5264", r: "#8a1c14", s: "#d0482c", t: "#ff8450", g: "#f08010", j: "#ffc030", h: "#ffe890", w: "#ffffff", x: "#c4cce0", y: "#e8ecf6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    // 素焼き鍋
    art(2, 10, ["..dddddddddd..", ".dnnnnnnnnnnd.", "cnnnnnnnnnnnnc", "cdnnnnnnnnnndb", "bccddddddddccb"]);
    art(2, 15, [".bccccccccccb", "aadccccccccbaa", "..bcccccccbb", "...aabbbbaa"]);
    for (const x of [5, 8, 11]) put(x, 17, "d");
    // 黒豆と腸詰め
    for (const [x, y] of [[4, 12], [7, 11], [9, 13], [12, 12], [13, 11], [6, 13], [11, 11]]) put(x, y, "o");
    part(() => art(5, 11, ["tts", "ssr"]));
    part(() => art(10, 12, ["tts", "ssr"]));
    part(() => art(8, 9, ["ts", "sr"]));
    // ぐつぐつ弾ける泡
    for (const [x, y, k] of [[4, 11, 0], [13, 13, 9], [8, 13, 17]]) {
      const p = (f + k) % 24;
      if (p < 6) put(x, y, "p");
      else if (p < 12) { put(x, y, "w"); put(x + 1, y, "p"); put(x, y - 1, "p"); }
      else if (p < 15) { glint(x - 1, y - 2, "t"); glint(x + 2, y - 2, "t"); glint(x, y - 3, "t"); }
    }
    // 橙の輪切り
    part(() => art(14, 6, [".ggg.", "gjhjg", "ghghg", "gjhjg", ".ggg."]));
    part(() => art(17, 10, [".gg.", "ghjg", "gjhg", ".gg."]));
    // 白飯の小皿
    part(() => art(13, 15, ["..wwww..", ".wywwyw.", "wwwwywww", "xyyyyyyx", ".xxxxxx."]));
    // 湯気
    for (let k = 0; k < 2; k++) {
      const p = (f / 24 + k / 2) % 1;
      const x = 5 + k * 5, y = 8 - p * 4;
      if (p > 0.85) continue;
      for (let j = 0; j < 3; j++) glint(x + Math.round(Math.sin((j + p * 9) * 1.3 + k) * 0.8), y - j, "x");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return feijoada_8bit;
},
function(){
const alfajor_8bit = (() => {
  // アルファホール　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#8a4a18", b: "#c07828", c: "#e8a840", d: "#ffd478", e: "#fff0bc", m: "#4a1c0c", n: "#7a3410", o: "#b05a18", p: "#d8842c", s: "#4a78b4", t: "#8ab4e4", u: "#c8e0fc", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    // 皿
    art(2, 18, ["uuuuuuuuuuuuuuuuuuu", ".stttttttttttttttts", "...sssssssssssss"]);
    // 割れた一個（奥・上）
    const gap = Math.round(pull * 3);
    const lx = 6 - Math.ceil(gap / 2), rx = 13 + Math.floor(gap / 2);
    const half = (x, side) => {
      const rows = [".wwwwe", "wewwwde", "cdddddd", "npppppn", "nooooon", "cdddddc", ".bbbbb"];
      part(() => art(x, 2, side < 0 ? rows : rows.map(r => r.padEnd(7, ".").split("").reverse().join(""))));
    };
    half(lx - 1, -1);
    half(rx, 1);
    // 伸びるキャラメル
    const a = lx + 5, b = rx;
    const sag = Math.round((1 - pull) * 2);
    for (let x = a; x <= b; x++) {
      const u = (x - a) / Math.max(1, b - a);
      put(x, 6 + Math.round(Math.sin(u * Math.PI) * sag), "p");
      if (gap > 1) put(x, 7 + Math.round(Math.sin(u * Math.PI) * sag), "o");
    }
    // 丸ごとの一個（手前）
    part(() => art(3, 16, [".cdddddddddc.", "bccccccccccbb", ".abbbbbbbbba."]));
    part(() => art(3, 13, ["npppppppppoon", "onooooooooonm", ".mnnnnnnnnnm."]));
    part(() => art(3, 9, ["...wwwwwww...", ".wewwwewwwwe.", "wwwewwwwwewdc", "cddddddddddcb", ".bbbbbbbbbbb."]));
    // たれるキャラメル
    put(5, 16, "p"); put(5, 17, "o");
    if (pull > 0.4) put(5, 18, "o");
    // こぼれる欠片と粉糖
    for (let k = 0; k < 3; k++) {
      const p = (f / 24 + k / 3) % 1;
      glint(17 + k + Math.sin(p * 3 + k), 10 + p * 7, "b");
    }
    if (f % 16 < 6) { glint(3, 9, "w"); if (f % 16 < 3) { glint(2, 9, "e"); glint(4, 9, "e"); glint(3, 8, "e"); glint(3, 10, "e"); } }
    if ((f + 8) % 16 < 6) { glint(19, 15, "w"); glint(19, 14, "e"); glint(20, 15, "e"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return alfajor_8bit;
},
function(){
const shingen_mochi_8bit = (() => {
  // きな粉の信玄風もち　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#1d0a10", b: "#3e140c", c: "#70300e", d: "#b4642a", g: "#5a6488", h: "#9aa8cc", i: "#c42c2c", j: "#f4e4c0", m: "#a86a1c", n: "#d49a30", o: "#f0c050", p: "#ffe088", r: "#8a1420", s: "#c42830", t: "#ee5848", w: "#ffffff", x: "#e8c080" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 四角い器の奥
    art(2, 12, ["...ssssssssss", ".ssrrrrrrrrrrss"]);
    // きな粉餅
    const cube = (x, y) => part(() => art(x, y, [".ppppp", "pppppn", "ooooon", "ooooon", "onooon", ".nnnn."]));
    cube(8, 8);
    cube(3, 11);
    cube(13, 11);
    // 器の手前
    part(() => art(2, 15, ["tttttttttttttttt", "ssssssssssssssrr", "sspsssssspssssr.", ".spopsssspopsr..", ".sspsssssspssr..", "..rrrrrrrrrrr..."]));
    // 爪楊枝
    part(() => { line(6, 12, 3, 6, "j"); art(2, 4, ["xj", "jj"]); });
    // 傾く黒蜜の瓶
    const tilt = Math.sin(ph) > 0.4 ? 1 : 0;
    part(() => art(11, 2 + tilt, [
      "....ghhg..",
      "...gbwbbg.",
      "..gbjjjbbg",
      ".gbbjijbg.",
      ".hbbjjbg..",
      "ihbbbg....",
      "ii.gg....."
    ]));
    // とろりと落ちる蜜と渦
    const wob = Math.round(Math.sin(ph * 4) * 0.6);
    line(11, 8 + tilt, 11 + wob, 9, "c");
    const path_ = [[11, 10], [12, 10], [12, 11], [11, 11], [10, 11], [9, 10], [10, 9], [12, 9], [13, 10], [13, 11]];
    const n = 5 + Math.round((1 - Math.cos(ph)) / 2 * 5);
    for (let k = 0; k < n; k++) {
      const [x, y] = path_[k];
      put(x, y, k % 5 < 2 ? "c" : "b");
    }
    const glide = path_[Math.floor(f / 2) % n];
    put(glide[0], glide[1], "d");
    const drip = Math.round(Math.sin(ph) + 1);
    line(13, 11, 13, 12 + drip, "b");
    if (f % 24 < 6) { glint(11, 8, "w"); if (f % 24 < 3) { glint(10, 8, "p"); glint(11, 7, "p"); } }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return shingen_mochi_8bit;
},
function(){
const couscous_plate_8bit = (() => {
  // 野菜のクスクス　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#1c3a7a", b: "#3466b8", c: "#66a0e0", e: "#fff2a8", g: "#22702c", h: "#44a838", i: "#8ad850", j: "#a86a1c", k: "#d89830", l: "#f4c040", m: "#ffdc68", r: "#c84808", s: "#f07010", t: "#ffa028", n: "#5a6488", o: "#9aa8cc", p: "#d8e0f4", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 皿
    art(2, 16, ["ccccccccccccccccccc", "cbbbbbbbbbbbbbbbbbc", ".abbbwbbbwbbbwbbba", "...aaaaaaaaaaaaa"]);
    // 黄色い粒の山
    for (let y = 9; y <= 17; y++) {
      const hw = Math.min(8, Math.floor((y - 8) * 1.3));
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        const v = (x * 7 + y * 11 + x * y) % 5;
        put(x, y, v === 0 ? "e" : v === 1 ? "k" : x > 15 ? "l" : "m");
      }
    }
    // かぼちゃと人参とひよこ豆
    part(() => art(3, 11, ["..hg", ".ttsg", "tttsg", "sssr."]));
    part(() => art(9, 11, ["ttt......", "sssstt...", ".ssssst..", "...rrssr."]));
    part(() => art(8, 10, ["ih", "hg"]));
    for (const [x, y] of [[7, 15], [11, 16], [16, 15], [14, 16]]) part(() => art(x, y, ["mk", "kj"]));
    part(() => art(5, 16, ["ih", "gg"]));
    // お玉と回しかける汁
    const sway = Math.round(Math.sin(ph));
    const x0 = 12 + sway;
    part(() => {
      line(x0 + 5, 4, 20, 2, "o");
      art(x0, 3, [".ttsst", "opppppn", ".onnnn", "..nnn"]);
    });
    const flow = Math.sin(ph * 4) > 0 ? 1 : 0;
    line(x0, 4, x0 - 2 + flow, 7, "s");
    line(x0 - 2 + flow, 7, x0 - 2, 10, "t");
    for (let k = 0; k < 3; k++) {
      const p = (f / 12 + k / 3) % 1;
      const s = k % 2 ? 1 : -1;
      glint(x0 - 2 + s * p * 3, 10 - Math.sin(p * Math.PI) * 2, "t");
    }
    // 粒のつや
    [[7, 13], [15, 12], [12, 15], [4, 16]].forEach(([x, y], k) => {
      const p = (f + k * 8) % 24;
      if (p < 6) { glint(x, y, "w"); if (p === 2 || p === 3) { glint(x - 1, y, "e"); glint(x + 1, y, "e"); glint(x, y - 1, "e"); glint(x, y + 1, "e"); } }
    });
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return couscous_plate_8bit;
},
function(){
const holter_monitor_8bit = (() => {
  // ホルター心電計　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#2a2c48", b: "#4e567c", c: "#7c86ac", d: "#aab4d4", e: "#e0e8fc", g: "#20e45a", h: "#b8ffcc", m: "#0e3428", r: "#e8303c", y: "#ffd020", u: "#2a78e0", v: "#8a50d0", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c, fn = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      fn(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 手前の部品：重なる所に濃い縁を入れて分離する
  function part(fn) {
    const under = g;
    g = blank();
    fn();
    const top = g;
    g = under;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && ((x > 0 && top[y][x - 1]) || (x < S - 1 && top[y][x + 1]) || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = "K";
      }
    }
  }
  // 輪郭を付けない光・湯気などの画素
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function dot(x, y, c) {
    if (x < 1 || y < 1 || x > S - 2 || y > S - 2) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (const q of post) if (q[3]) dot(q[0], q[1], q[2]);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) if (!q[3]) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const beat = f % 16;
    const on = beat < 4;
    // 腰のベルト
    rect(2, 17, 19, 3, "a");
    for (const x of [3, 5, 17, 19]) put(x, 18, "c");
    // 導線
    const sw = Math.sin(f * TAU / 24);
    const s1 = sw > 0.4 ? 1 : 0, s2 = sw < -0.4 ? 1 : 0;
    const leads = [
      [[8, 12], [5 - s1, 14], [3, 11], "r"],
      [[9, 10], [7 + s2, 8], [5, 6], "y"],
      [[11, 10], [11 + s1, 7], [11, 4], "g"],
      [[13, 10], [15 - s2, 8], [17, 6], "u"],
      [[14, 12], [17 + s1, 14], [19, 11], "v"]
    ];
    for (const [o, c, e, col] of leads) {
      line(o[0], o[1], c[0], c[1], col);
      line(c[0], c[1], e[0], e[1], col);
    }
    // 丸い電極
    for (const [, , [x, y], col] of leads) {
      part(() => art(x - 1, y - 1, ["ede", "d" + col + "c", "ccb"]));
    }
    // 記録器
    part(() => art(6, 10, [
      ".eddddddc.",
      "edcccccccb",
      "dmmmmmmmmb",
      "dmmmmmmmmb",
      "dmmmmmmmmb",
      "dmmmmmmmmb",
      "dmmmmmmmmb",
      "dcccccccbb",
      "dcaccccccb",
      "dccccccccb",
      ".bbbbbbbb."
    ]));
    // 心電図の波形
    const wave = [0, 0, -1, 0, 0, 1, -3, 2, 0, 0, -1, -1, 0, 0, 0, 0];
    let prev = null;
    for (let x = 7; x <= 14; x++) {
      const y = 15 + wave[(x + f) % 16];
      if (prev !== null) line(x, prev, x, y, "g");
      put(x, y, x > 12 ? "h" : "g");
      prev = y;
    }
    // ボタンと緑の灯
    rect(7, 18, 2, 2, "a");
    art(12, 18, on ? ["hg", "gg"] : ["mm", "mm"]);
    if (on) { glint(15, 18, "g"); glint(15, 19, "g"); glint(12, 21, "g"); glint(13, 21, "g"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return holter_monitor_8bit;
}
]);
