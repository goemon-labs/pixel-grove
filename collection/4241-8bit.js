window.pixelBatch("4241-8bit",[
function(){
const dentures_model_8bit = (() => {
  // 入れ歯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8e2a4c", b: "#c24468", c: "#e86888", d: "#ff94a8", e: "#ffc0cc", s: "#a8a4bc", u: "#f6f2ec", W: "#ffffff", y: "#ffd848", i: "#8ad4ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const c = f % 16;
    const open = f >= 34 ? 7 : c < 6 ? Math.round(7 * Math.sin((c / 6) * Math.PI / 2)) : c < 10 ? 7 : c < 12 ? 4 : 0;
    const d = Math.round(open / 3.5);
    const top = 5 - d, bot = 12 + d;
    // 奥の歯ぐき
    if (d) {
      part(() => {
        rect(4, top + 5, 2, bot - top - 2, "a"); rect(18, top + 5, 2, bot - top - 2, "a");
        for (let x = 7; x <= 15; x += 3) { put(x, top + 7, "s"); put(x + 1, top + 7, "s"); }
      });
    }
    // 下の義歯
    part(() => {
      paint([
        "cddddddddddddddddc",
        "bccdccdccdccdccccb",
        ".bbccccccccccccbb.",
        "...aabbbbbbbbaa..."
      ], 3, bot + 3);
      paint(["cuuWsuuWsuuWsuuWuc", ".uuusuuusuuusuuus.", ".ddcddcddcddcddcd."], 3, bot);
    });
    // 上の義歯
    part(() => {
      paint([
        "...eeeeeeeeeeee...",
        ".eeWWWddddddddddd.",
        "edddddddddddddddcc",
        "ddcddcddcddcddcddc",
        "cuuusuuusuuusuuusc",
        ".uWusuWusuWusuWus.",
        ".uuusuuusuuusuuus."
      ], 3, top);
    });
    if (!open && f < 34) {
      for (const [x, s] of [[2, -1], [21, 1]]) { glint(x, 11, "y"); glint(x, 8 - (s > 0 ? 0 : 1), "y"); glint(x, 15, "y"); }
    }
    [[7, 0], [15, 11], [11, 17]].forEach(([x, off]) => {
      const p = (f + off) % 24;
      if (p < 8) spark(x, top + 5, p < 2 || p > 5 ? 0 : 1, "W", "i");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return dentures_model_8bit;
},
function(){
const medicine_grinder_yagen_8bit = (() => {
  // 薬研　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#15131f", b: "#2b2a3c", c: "#45465e", d: "#666a86", e: "#9aa0bc", W: "#ffffff", g: "#47681c", h: "#749a28", i: "#a6c63c", j: "#d6e878", w: "#5a2e18", x: "#8e5028", y: "#c07c3c", z: "#eab068" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const wx = 11.5 + Math.round(Math.sin(t * 2) * 2.6);
    const wy = Math.abs(wx - 11.5) > 2 ? 9 : 10;
    const roll = (wx - 11.5) / 3;
    // 受け皿の奥
    part(() => { rect(3, 13, 3, 2, "d"); rect(18, 13, 3, 2, "c"); rect(5, 14, 14, 2, "a"); });
    // 円盤の車輪
    part(() => {
      ell(wx, wy, 5.4, 5.4, "d");
      ell(wx, wy, 4.2, 4.2, "a");
      ell(wx, wy, 3.4, 3.4, "c");
    });
    for (let k = 0; k < 4; k++) {
      const a = roll + k * Math.PI / 2 + 0.4;
      put(wx + Math.cos(a) * 2.6, wy + Math.sin(a) * 2.6, "e");
    }
    // 受け皿の手前
    part(() => {
      paint([
        "ee..............ee",
        "ddee..........eedd",
        ".dddeeeeeeeeeeddd.",
        "..cccccccccccccc..",
        "...bbbbbbbbbbbb..."
      ], 3, 13);
    });
    put(7, 16, "e"); put(8, 16, "e");
    for (const x of [6, 15]) part(() => { rect(x, 18, 3, 1, "c"); rect(x, 19, 3, 1, "a"); });
    // 車輪を通る木の軸
    part(() => {
      line(wx - 5, wy, wx + 5, wy, "y");
      for (const s of [-1, 1]) { const x = wx + s * 5.5 - 0.5; rect(x, wy - 1, 2, 1, "z"); rect(x, wy, 2, 1, "y"); rect(x, wy + 1, 2, 1, "x"); }
    });
    part(() => { ell(wx, wy, 1.6, 1.6, "e"); });
    // こぼれた薬草の粉
    part(() => { paint([".j.", "ihg"], 3, 19); paint([".j.", "ihg"], 18, 19); });
    const dir = Math.cos(t * 2) >= 0 ? -1 : 1;
    if (Math.abs(Math.cos(t * 2)) > 0.3) {
      for (let k = 0; k < 4; k++) {
        const u = ((f * 2 + k * 5) % 16) / 16;
        glint(Math.max(3, Math.min(20, wx + dir * (5 + u * 4))), 13 - Math.sin(u * Math.PI) * (2 + k), k % 2 ? "i" : "h");
      }
    }
    if (f % 24 < 6) spark(wx - 2, wy - 3, f % 24 < 2 || f % 24 > 3 ? 0 : 1, "W", "e");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return medicine_grinder_yagen_8bit;
},
function(){
const skin_cross_section_8bit = (() => {
  // 皮膚の断面　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#a84a56", b: "#d0706c", c: "#ee9686", d: "#ffb8a0", e: "#ffd8c0", f: "#fff0e0", m: "#c87c14", n: "#eaa41c", y: "#ffcc34", Y: "#ffe87a", W: "#ffffff", h: "#3a2018", i: "#6e4028", s: "#3c9cd8", t: "#a8e4ff", r: "#c82c3c", u: "#3c64c8", p: "#8c3a5c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    // 立方体の正面: 表皮・真皮・脂肪
    part(() => {
      rect(3, 10, 14, 1, "c"); rect(3, 11, 14, 1, "b");
      rect(3, 12, 14, 4, "d");
      for (let y = 16; y <= 20; y++) {
        for (let x = 3; x <= 16; x++) {
          const k = (x + (Math.floor((y - 16) / 2) % 2) * 1) % 3;
          put(x, y, k === 0 || y === 16 ? "m" : (y % 2 ? "Y" : "y"));
        }
      }
    });
    // 側面と上面
    part(() => {
      for (let x = 17; x <= 20; x++) {
        const up = x - 16;
        for (let y = 10 - up; y <= 20 - up; y++) put(x, y, y + up < 12 ? "a" : y + up < 16 ? "c" : (x + y) % 3 ? "n" : "m");
      }
    });
    part(() => { rect(6, 7, 14, 1, "f"); rect(5, 8, 14, 1, "e"); rect(4, 9, 14, 1, "e"); });
    // 血管・汗腺・毛根
    line(4, 15, 10, 14, "r"); line(10, 14, 16, 15, "r"); put(8, 15, "u"); put(9, 15, "u"); put(15, 14, "u");
    put(12, 10, "p"); put(13, 11, "p"); put(12, 12, "p"); rect(12, 13, 2, 2, "p");
    line(6, 9, 7, 13, "h"); put(8, 13, "p"); put(7, 14, "p");
    // そよぐ毛
    [[6, 9, 6, 0], [10, 8, 5, 1.6], [17, 8, 5, 2.8]].forEach(([x, y, len, off]) => {
      const s = Math.round(Math.sin(t * 2 + off));
      line(x, y, x, y - len + 3, "i");
      line(x, y - len + 3, x + s, y - len + 1, "h");
      put(x + s + 1, y - len + 1, "h");
    });
    // ぷくりと出る汗
    for (const [x, y, off] of [[13, 8, 0], [19, 6, 22]]) {
      const c = (f + off) % 48;
      if (c < 12) put(x, y, "t");
      else if (c < 36) {
        part(() => { rect(x, y - 1, 2, 2, "t"); put(x, y, "s"); put(x + 1, y, "s"); if (c > 23) put(x, y - 2, "t"); });
        put(x, y - 1, "W");
      } else if (c < 44) spark(x, y - 1, c < 40 ? 1 : 2, "t", "s");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return skin_cross_section_8bit;
},
function(){
const ahoge_hair_8bit = (() => {
  // ぴょこんとアホ毛　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#3e1e14", b: "#62301c", c: "#8a4826", d: "#b56a32", e: "#dc9648", y: "#ffd488", s: "#d88c6c", t: "#f4b48c", g: "#1c6a72", h: "#2a94a0", i: "#56c0c4", l: "#ffcc34" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    // ばねのように弾む
    const c = f % 24;
    const spring = Math.cos(c * Math.PI / 4) * Math.exp(-c / 9);
    const head = c < 3 ? 1 : 0;
    part(() => { rect(10, 18, 4, 2, "t"); rect(10, 18, 4, 1, "s"); });
    part(() => { rect(7, 19, 10, 1, "i"); rect(5, 20, 14, 1, "h"); rect(15, 20, 4, 1, "g"); });
    for (const x of [3, 19]) part(() => { rect(x, 13 + head, 2, 3, "t"); put(x === 3 ? 4 : 19, 14 + head, "s"); });
    // 後ろ頭
    part(() => {
      const rows = [[8, 15], [6, 17], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [5, 18], [6, 17]];
      rows.forEach(([l, r], j) => {
        for (let x = l; x <= r; x++) put(x, 8 + j + head, x < l + 3 ? "c" : x > r - 3 ? "a" : "b");
      });
      for (const x of [6, 9, 12, 15, 17]) put(x, 17 + head, x < 9 ? "c" : x > 13 ? "a" : "b");
    });
    // つむじと毛流れ、天使の輪
    line(12, 9 + head, 8, 14 + head, "d"); line(12, 9 + head, 11, 16 + head, "a"); line(13, 9 + head, 16, 14 + head, "c");
    for (const [x, y] of [[6, 12], [7, 11], [8, 11], [10, 11], [11, 11], [14, 11]]) put(x, y + head, "e");
    put(8, 10 + head, "y"); put(10, 10 + head, "y");
    // 一本のアホ毛
    const p0 = [11.5, 8 + head], p1 = [10 - spring, 2 - spring], p2 = [16 + spring * 2.6, 4.6 - spring * 2 + Math.abs(spring)];
    part(() => {
      for (let k = 0; k <= 20; k++) {
        const u = k / 20, v = 1 - u;
        const x = v * v * p0[0] + 2 * v * u * p1[0] + u * u * p2[0], y = v * v * p0[1] + 2 * v * u * p1[1] + u * u * p2[1];
        put(x, y, u < 0.6 ? "d" : "e");
        if (u < 0.5) put(x + 1, y, "c");
      }
    });
    // 弾む動きの線
    if (c < 10) {
      const r = c < 5 ? 0 : 1;
      for (const [x, y, dy] of [[19, 3, -1], [20, 6, 0], [19, 9, 1]]) { glint(x + r, y + r * dy, "l"); glint(x + r + 1, y + (r + 1) * dy, "l"); }
      glint(5 - r, 4 - r, "l"); glint(6 - r, 5 - r, "l"); glint(4 - r, 8, "l"); glint(5 - r, 8, "l");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ahoge_hair_8bit;
},
function(){
const third_eye_8bit = (() => {
  // 額の第三の目　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#2a1848", b: "#44286e", c: "#643c98", d: "#8e5cc4", t: "#e8a47c", v: "#ffe0c0", W: "#ffffff", m: "#a86408", y: "#f4b01c", Y: "#ffe450", p: "#b44cf0", q: "#e0a0ff", r: "#e87884", l: "#7a3048" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const ease = u => u * u * (3 - 2 * u);
    const open = f < 8 ? 0 : f < 22 ? ease((f - 8) / 14) : f < 38 ? 1 : f < 46 ? 1 - ease((f - 38) / 8) : 0;
    // 後ろ髪
    part(() => {
      const rows = [[8, 15], [6, 17], [5, 18], [4, 19]];
      rows.forEach(([l, r], j) => rect(l, 3 + j, r - l + 1, 1, "b"));
      rect(3, 7, 18, 13, "b"); rect(14, 7, 7, 13, "a");
    });
    // 顔の上半分
    part(() => { rect(6, 8, 12, 10, "v"); rect(7, 18, 10, 1, "v"); rect(8, 19, 8, 1, "t"); rect(17, 8, 1, 10, "t"); });
    // 伏せた両目と頬
    line(7, 15, 9, 15, "l"); line(14, 15, 16, 15, "l"); put(6, 14, "l"); put(17, 14, "l");
    put(7, 17, "r"); put(8, 17, "r"); put(15, 17, "r"); put(16, 17, "r");
    put(11, 18, "l"); put(12, 18, "l");
    // 中央を分けた前髪
    part(() => {
      paint([
        "....ddcccc....",
        "..ddcccccccc..",
        ".dccccc.ccccb.",
        "dcccc....ccccb",
        "dcc........ccb",
        "dc..........cb",
        "dc..........cb"
      ], 5, 4);
      rect(4, 8, 2, 11, "c"); rect(18, 8, 2, 11, "b");
    });
    // 第三の目
    if (open > 0.7) {
      part(() => { paint([".mm.", "yYYy", "yaWy", "yaay", "yYYy", ".mm."], 10, 7); });
    } else if (open > 0.05) {
      part(() => { paint([".m.", "yYy", "yay", "yay", "yYy", ".m."], 10, 7); rect(12, 8, 1, 4, "y"); });
    } else {
      part(() => { paint(["mm", "tm", "ym", "ym", "tm", "mm"], 11, 7); });
    }
    // 紫の光
    if (open > 0.6) {
      const pulse = (f % 8) < 4 ? 0 : 1;
      for (let k = 0; k < 8; k++) {
        const a = k * Math.PI / 4 + Math.PI / 8;
        for (let i = 0; i < 2; i++) {
          const r = 5 + i + pulse + (k % 2);
          glint(11.5 + Math.cos(a) * r, 9.5 + Math.sin(a) * r, i ? "p" : "q");
        }
      }
      if (f % 12 < 6) { spark(3, 4, 1, "q", "p"); spark(20, 5, 1, "q", "p"); }
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return third_eye_8bit;
},
function(){
const electromagnet_coil_8bit = (() => {
  // 電磁石の実験　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4c5470", b: "#7a86a4", c: "#aebbd4", d: "#dce6f8", W: "#ffffff", r: "#8e1c1c", q: "#cc3420", p: "#f4642c", o: "#ffa458", y: "#ffd830", Y: "#fff6a0", g: "#1c6a3c", h: "#2ea04c", i: "#6cd064", m: "#2a2a3e", n: "#4a4a66" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    glint(x, y, c);
    for (let k = 1; k <= r; k++) {
      const q = c2 || c;
      glint(x - k, y, q); glint(x + k, y, q); glint(x, y - k, q); glint(x, y + k, q);
    }
  }

  function scene(f, t) {
    const on = f < 30;
    // 導線
    const wires = [[[5, 9], [3, 12], [3, 17]], [[14, 9], [14, 13], [13, 17]]];
    part(() => {
      for (const w of wires) for (let i = 0; i < w.length - 1; i++) line(w[i][0], w[i][1], w[i + 1][0], w[i + 1][1], "q");
    });
    // 鉄釘
    part(() => { rect(4, 6, 15, 1, "d"); rect(4, 7, 15, 1, "b"); put(19, 6, "c"); put(20, 6, "c"); put(19, 7, "a"); });
    part(() => { rect(3, 4, 1, 6, "c"); put(3, 4, "d"); });
    // 銅線コイル
    const glow = on ? Math.floor(f / 2) % 5 : -1;
    part(() => {
      for (let k = 0; k < 5; k++) {
        const x = 6 + k * 2;
        line(x, 4, x + 1, 9, k === glow ? "Y" : "p");
        line(x + 1, 4, x + 2, 9, k === glow ? "y" : "r");
      }
    });
    // 乾電池
    part(() => {
      rect(4, 16, 6, 1, "i"); rect(4, 17, 6, 2, "h"); rect(4, 19, 6, 1, "g");
      rect(10, 16, 3, 1, "c"); rect(10, 17, 3, 2, "n"); rect(10, 19, 3, 1, "m");
      rect(13, 17, 1, 2, "c");
    });
    put(6, 17, "Y"); put(5, 18, "Y"); put(6, 18, "Y"); put(7, 18, "Y"); put(6, 19, "Y");
    // 通電の光
    if (on) {
      wires.forEach(w => {
        let s = 0;
        for (let i = 0; i < w.length - 1; i++) {
          for (let k = 0; k < 4; k++, s++) {
            const u = k / 4;
            if ((s - f + 96) % 6 < 2) put(w[i][0] + (w[i + 1][0] - w[i][0]) * u, w[i][1] + (w[i + 1][1] - w[i][1]) * u, "Y");
          }
        }
      });
      if (f % 8 < 4) for (const [x, y] of [[6, 2], [7, 3], [11, 1], [11, 2], [16, 2], [15, 3], [21, 4], [21, 9]]) glint(x, y, "y");
    }
    // クリップ (吸い付いて落ちる)
    const lift = (start, end) => {
      if (f < start) return 0;
      if (f < start + 6) return ((f - start) / 6) ** 2;
      if (f < end) return 1;
      if (f < end + 6) return 1 - ((f - end) / 6) ** 2;
      return 0;
    };
    const a = lift(3, 30), b = lift(8, 31);
    const sway = a === 1 && Math.sin(t * 4) > 0.5 ? -1 : 0;
    part(() => paint([".dd.", "d..c", "d.cc", "d.cc", "d..c", ".cc."], 17 + sway, Math.round(14 - a * 5)));
    part(() => paint([".dddd.", "d.cc.c", ".cccc."], Math.round(14 - b), Math.round(18 - b * 6)));
    if (f >= 9 && f < 14) spark(20, 11, 1, "Y", "y");
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return electromagnet_coil_8bit;
},
function(){
const pet_bottle_rocket_8bit = (() => {
  // ペットボトルロケット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6c9cc4", b: "#9cccea", c: "#c8e8fa", d: "#eaf8ff", W: "#ffffff", w: "#1c6cc8", x: "#30a0ec", z: "#8cdcff", r: "#a41c2a", q: "#e43434", p: "#ff7c5c", n: "#62647e", o: "#8e92aa", y: "#ffd030", g: "#b06c24", h: "#da9a40" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    let up = 0;
    if (f >= 10 && f < 18) up = 2 * Math.sin(((f - 10) / 8) * Math.PI / 2);
    else if (f >= 18 && f < 28) up = 2;
    else if (f >= 28 && f < 40) up = 2 * (1 - ((f - 28) / 12) ** 2);
    up = Math.round(up);
    const shake = f >= 4 && f < 10 ? f % 2 : 0;
    const x = 9 + shake, y = 4 - up;
    // 発射台
    part(() => { line(7, 16, 7, 18, "n"); line(16, 16, 16, 18, "n"); });
    part(() => { rect(5, 19, 14, 1, "y"); rect(5, 20, 14, 1, "g"); rect(8, 19, 8, 1, "h"); });
    // 噴き出す水
    if (f >= 10 && f < 34) {
      const nozzle = y + 14;
      for (let qy = nozzle; qy <= 19; qy++) {
        const hw = f < 26 ? Math.min(3, Math.floor((qy - nozzle) / 2)) : 0;
        for (let qx = 11 - hw; qx <= 12 + hw; qx++) glint(qx, qy, ((qy * 2 - f + qx) % 5 + 5) % 5 < 2 ? "z" : "x");
      }
      for (let k = 0; k < 8; k++) {
        const u = ((f * 3 + k * 5) % 16) / 16;
        const s = k % 2 ? 1 : -1;
        glint(11.5 + s * (3 + u * (3 + k % 4)), 19 - Math.sin(u * Math.PI) * (1 + k % 4), k % 3 ? "x" : "z");
      }
    }
    // 羽根
    for (const [fx, s] of [[x - 3, -1], [x + 7, 1]]) {
      part(() => {
        const inner = s < 0 ? fx + 2 : fx;
        rect(inner, y + 8, 1, 5, "q");
        rect(inner + s, y + 10, 1, 4, "q");
        rect(inner + s * 2, y + 12, 1, 3, s < 0 ? "p" : "r");
      });
    }
    // 透明な胴と水
    const water = y + (f < 10 ? 8 : f < 26 ? 8 + Math.round((f - 10) / 6) : f < 40 ? 11 : 8);
    part(() => {
      for (let j = 3; j <= 11; j++) {
        const inset = j === 11 ? 1 : 0;
        for (let i = inset; i < 6 - inset; i++) {
          const wet = y + j >= water;
          put(x + i, y + j, wet ? (i < 1 ? "z" : i < 4 ? "x" : "w") : (i < 1 ? "b" : i < 2 ? "W" : i < 4 ? "c" : "a"));
        }
      }
      rect(x, y + 6, 6, 2, "y"); rect(x + 4, y + 6, 2, 2, "g");
      rect(x + 1, y + 12, 4, 1, "c"); rect(x + 1, y + 13, 4, 1, "n");
    });
    // 先端の丸帽
    part(() => { paint([".pqqr.", "ppqqrr", "qqqqrr"], x, y); put(x + 2, y, "p"); });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pet_bottle_rocket_8bit;
},
function(){
const anemometer_8bit = (() => {
  // 風速計　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#48526e", b: "#737f9c", c: "#a6b2ca", d: "#d8e2f2", W: "#ffffff", r: "#a81c2a", q: "#e43a34", p: "#ff8058", h: "#3c8cd8", i: "#8ccaff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const th = t * 2 + 0.75 * Math.sin(t);
    const va = Math.sin(t) * 0.55 + Math.sin(t * 3) * 0.18;
    // 柱と台座
    part(() => { rect(9, 19, 6, 1, "d"); rect(8, 20, 8, 1, "b"); });
    part(() => { rect(11, 7, 1, 12, "d"); rect(12, 7, 1, 12, "a"); });
    // 矢羽根
    const V = (u, v) => [11.5 + Math.cos(va) * u, 14.5 + Math.sin(va) * u * 0.5 + v];
    part(() => { const a = V(-7, 0), b = V(7, 0); line(a[0], a[1], b[0], b[1], "c"); });
    part(() => {
      for (const [u, h] of [[-8, 0], [-7, 1], [-6, 2]]) { const a = V(u, -h), b = V(u, h); line(a[0], a[1], b[0], b[1], u < -7 ? "p" : "q"); }
    });
    part(() => {
      for (const [u, h] of [[5, 1], [6, 2], [7, 2]]) { const a = V(u, -h), b = V(u, h); line(a[0], a[1], b[0], b[1], u > 6 ? "r" : "q"); }
    });
    // 回る三つの椀
    const cups = [0, 1, 2].map(k => {
      const a = th + k * Math.PI * 2 / 3;
      return { a, x: Math.round(11.5 + Math.cos(a) * 6.5), y: Math.round(5.5 + Math.sin(a) * 2), z: Math.sin(a) };
    }).sort((m, n) => m.z - n.z);
    const cup = c => {
      part(() => line(11.5, 6, c.x, c.y, "c"));
      part(() => {
        paint([".pp.", "pqqq", "qqqr", ".rr."], c.x - 2, c.y - 2);
        if (Math.cos(c.a) > 0.2) rect(c.x - 1, c.y - 1, 2, 2, "r");
        put(c.x - 1, c.y - 1, "W");
      });
    };
    cups.filter(c => c.z < 0).forEach(cup);
    part(() => { rect(10, 5, 4, 2, "c"); rect(10, 5, 2, 1, "W"); rect(12, 6, 2, 1, "a"); });
    cups.filter(c => c.z >= 0).forEach(cup);
    // 風の線
    [[2, 11, 0], [16, 11, 9], [3, 18, 5], [17, 17, 13]].forEach(([x, y, off]) => {
      const u = Math.floor(((f * 2 + off) % 16) / 5);
      glint(x + u, y, "i"); glint(x + u + 1, y, "h");
    });
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return anemometer_8bit;
},
function(){
const paramecium_8bit = (() => {
  // ゾウリムシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#2e7a4c", b: "#48a45c", c: "#74cc6c", d: "#a4e884", e: "#d0f8ac", W: "#f4ffe4", n: "#5c8c3c", r: "#c02c40", q: "#f0545c", s: "#3cb4b0", t: "#a8ece0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const ang = -0.62 + Math.sin(t) * 0.22;
    const cx = 11.5 + Math.sin(t) * 0.6, cy = 11.5 + Math.cos(t * 2) * 0.6;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const P = (u, v) => [cx + u * ca - v * sa, cy + u * sa + v * ca];
    // 草履形の体
    part(() => {
      for (let y = 2; y <= 21; y++) {
        for (let x = 2; x <= 21; x++) {
          const dx = x - cx, dy = y - cy;
          const u = dx * ca + dy * sa, v = -dx * sa + dy * ca;
          if (Math.abs(u) >= 8.4) continue;
          const half = Math.pow(1 - (u / 8.4) ** 2, 0.5) * (4.6 - u * 0.05);
          const low = half - 0.9 * Math.exp(-(((u - 1) / 3) ** 2));
          if (v < -half || v > low) continue;
          const rim = Math.min(v + half, low - v);
          put(x, y, rim < 1.2 ? (v < 0 ? "c" : "b") : v < -1 ? "e" : "d");
        }
      }
    });
    // 核・収縮胞・赤い粒
    const at = (u, v, c) => { const p = P(u, v); put(p[0], p[1], c); };
    const n0 = P(-1, -1);
    ell(n0[0], n0[1], 1.6, 1.4, "n");
    for (const [u, off] of [[-5, 0], [5, 24]]) {
      const q = P(u, -0.5);
      const big = (f + off) % 48 < 36 && (f + off) % 48 > 14;
      ell(q[0], q[1], big ? 1.3 : 0.8, big ? 1.3 : 0.8, "s"); put(q[0], q[1], "t");
    }
    [[2.4, -2.4], [-3, 1.6], [2, 2], [-7, 0], [7, -1.4]].forEach(([u, v], k) => {
      at(u + Math.sin(t + k) * 0.5, v + Math.cos(t * 2 + k) * 0.3, k % 2 ? "r" : "q");
    });
    at(-4, -2.6, "W"); at(-3, -2.8, "W");
    // 波打つ繊毛
    for (let k = 0; k < 22; k++) {
      const a = k * Math.PI / 11;
      const w = Math.sin(t * 6 - k * 0.8);
      const p = P(Math.cos(a) * 9.8 + Math.sin(a) * w * 0.7, Math.sin(a) * 6.2 - Math.cos(a) * w * 0.7);
      const x = Math.round(p[0]), y = Math.round(p[1]);
      if (x > 0 && y > 0 && x < 23 && y < 23 && !g[y][x] && !g[y][x - 1] && !g[y][x + 1] && !g[y - 1][x] && !g[y + 1][x]) glint(x, y, w > 0 ? "b" : "a");
    }
    // 泳ぐ泡
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const p = P(-9 - u * 3, (k % 2 ? 1 : -1) * (4 + u * 3));
      glint(p[0], p[1], "s");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return paramecium_8bit;
},
function(){
const vietnam_aodai_8bit = (() => {
  // アオザイ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#3c82b4", b: "#66b0d8", c: "#96d4ee", d: "#c4ecfa", e: "#eafaff", u: "#e4e2f0", s: "#a8a4c0", W: "#ffffff", h: "#1e1830", v: "#ffd4b0", r: "#f08890", m: "#8a5a1c", n: "#c0903c", o: "#e8c468", p: "#fce8a4", q: "#e85a78" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]);
    });
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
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
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t) {
    const w = Math.sin(t), w2 = Math.sin(t * 2 - 1.2);
    // 後ろになびく裾と髪
    part(() => {
      const tip = 19 + Math.round(w), ty = 19 + Math.round(w2 * 0.6);
      line(14, 15, 16, 16, "b"); line(13, 16, 17, 17, "b"); line(13, 17, tip, ty - 1, "b");
      line(13, 18, tip, ty, "a");
    });
    part(() => { rect(14, 7, 3, 5, "h"); line(16, 11, 18 + Math.round(w), 13, "h"); });
    // 白い下衣と靴
    part(() => { rect(8, 16, 3, 4, "u"); rect(12, 16, 3, 4, "s"); rect(12, 16, 1, 4, "u"); });
    part(() => { rect(7, 20, 3, 1, "n"); rect(13, 20, 3, 1, "n"); });
    // 長衣
    const hem = Math.round(w);
    part(() => {
      rect(9, 11, 6, 4, "d"); rect(13, 11, 2, 4, "c");
      rect(9, 15, 6, 1, "c"); rect(10, 16, 5, 1, "d");
      rect(10 + (hem < 0 ? -1 : 0), 17, 5, 1, "d"); rect(10 + hem, 18, 5, 1, "d"); rect(10 + hem, 19, 5, 1, "c");
      line(12, 11, 14, 13, "a");
    });
    put(11, 15, "q"); put(12 + (hem > 0 ? 1 : 0), 17, "q"); put(11 + hem, 19, "q");
    // 腕
    part(() => { line(9, 12, 6, 15, "c"); line(8, 12, 6, 14, "d"); });
    put(5, 16, "v"); put(6, 16, "v");
    part(() => { line(14, 12, 17, 14 + Math.round(w2 * 0.5), "b"); line(15, 12, 17, 13 + Math.round(w2 * 0.5), "c"); });
    put(18, 15 + Math.round(w2 * 0.5), "v");
    // 顔
    part(() => {
      rect(7, 7, 10, 2, "h"); rect(8, 7, 8, 4, "v");
      rect(7, 7, 1, 5, "h"); rect(16, 7, 1, 5, "h");
      rect(9, 7, 3, 1, "h");
    });
    if (f % 48 > 40 && f % 48 < 43) { put(9, 9, "h"); put(10, 9, "h"); put(13, 9, "h"); put(14, 9, "h"); }
    else { rect(9, 8, 1, 2, "h"); rect(14, 8, 1, 2, "h"); }
    put(8, 10, "r"); put(15, 10, "r"); put(11, 10, "q"); put(12, 10, "q");
    // 三角の笠
    part(() => {
      paint([
        "......pp......",
        "....ppppoo....",
        "..ooppppoooo..",
        "ooooppppoooonn",
        "nnnnnnnnnnnnmm"
      ], 5, 2);
    });
    // 風
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      const x = 2 + u * 2, y = 10 + k * 8;
      glint(x, y, "c"); glint(x + 1, y, "b"); glint(x + 2, y - 1, "b");
    }
  }

  // 外周に濃色の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return vietnam_aodai_8bit;
}
]);
