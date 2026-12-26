window.pixelBatch("5061-8bit",[
function(){
const finger_puppets_8bit = (() => {
  // 動物の指人形　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", t: "#c4cce0", y: "#ff9ab0", b: "#8a4a18", c: "#d08838", d: "#f0b468", s: "#ffe0b0", g: "#2e8a3c", h: "#58c452", j: "#a8ec80", F: "#ffd0b0", G: "#e89878", r: "#d92a35", p: "#ffd24a", i: "#3a78d0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const xs = [5, 12, 19];
    part(() => { rect(5, 21, 15, 1, "F"); });
    for (let i = 0; i < 3; i++) {
      const t = (f - i * 12 + 48) % 48;
      const bow = t < 12 ? Math.round(Math.sin(t / 12 * Math.PI) * 2) : 0;
      const hop = t >= 12 && t < 18 ? [1, 2, 2, 2, 2, 1][t - 12] : 0;
      const x = xs[i], top = 10 - hop + bow;
      const body = ["W", "c", "h"][i];
      // 指
      part(() => { rect(x - 1, 17 - hop, 3, 5 + hop, "F"); rect(x + 1, 17 - hop, 1, 5 + hop, "G"); });
      // 衣
      part(() => {
        rect(x - 2, top + 5, 5, 17 - hop - top - 5 + 1, body);
        rect(x + 2, top + 5, 1, 17 - hop - top - 5 + 1, ["t", "b", "g"][i]);
        put(x, 16 - hop, ["r", "p", "i"][i]);
      });
      // 顔
      part(() => {
        if (i === 0) {
          const e = bow > 1 ? 1 : 0;
          art(["W...W", "y...y", "y...y", "W...W"].slice(e), x - 2, top - 4 + e);
          art([".WWW.", "WWWWW", "WKWKW", "yWyWy", ".WWt."], x - 2, top);
        } else if (i === 1) {
          art(["cc.cc", "cscsc", "ccccc", "cKcKc", "ysKsy", ".sss."], x - 2, top - 1);
        } else {
          art([".h.h.", "hWhWh", "hKhKh", "hhhhh", "yKKKy", ".jjj."], x - 2, top - 1);
        }
        if (bow > 1) {
          const ey = i === 0 ? top + 2 : top + 2;
          put(x - 1, ey, "K"); put(x + 1, ey, "K");
        }
      });
      if (hop >= 2) { fx(x + 2, top - 5, "p"); fx(x - 2, top - 5, "p"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return finger_puppets_8bit;
},
function(){
const yabusame_8bit = (() => {
  // 流鏑馬の駆け射ち　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#4a2008", b: "#8a4416", c: "#c06c24", d: "#eaa850", H: "#1c6a3a", G: "#38b058", r: "#d92a35", p: "#ffd24a", n: "#8a5a20", s: "#f8dc90", t: "#c89c48", S: "#ffdcc0", W: "#ffffff", E: "#8a94b4", q: "#fff2a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      plot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const gph = f * Math.PI * 2 / 12;
    const bob = Math.round(Math.sin(gph) * 0.6);
    const shot = f >= 20 && f < 44;
    const broke = f >= 24 && f < 42;
    // 的
    rect(19, 9, 1, 12, "b");
    if (!broke) {
      part(() => { art(["..W..", ".WWW.", "WWrWW", ".WWW.", "..W.."], 17, 4); });
    } else {
      const k = f - 24, dy = Math.min(10, Math.floor(k * k * 0.12));
      part(() => { art([".W", "WW", "rW", ".W"], 17 - Math.min(1, k), 4 + dy); });
      part(() => { art(["W.", "WW", "Wr", "W."], 20, 4 + dy); });
      if (k < 4) { fx(19, 6, "q"); fx(19 - k, 6 - k, "p"); fx(19 + Math.min(2, k), 6 - Math.min(3, k), "p"); fx(19, 7 + k, "p"); }
    }
    const hy = 14 + bob;
    // 駆ける脚
    const leg = (x, ph, col) => {
      const sw = Math.round(Math.sin(ph) * 2), lift = Math.cos(ph) > 0.3 ? 1 : 0;
      line(x, hy + 2, x + sw, hy + 4, col);
      line(x + sw, hy + 4, x + sw, 20 - lift, col);
      put(x + sw, 20 - lift, "a");
    };
    leg(6, gph + 3.1, "b");
    leg(13, gph + 4.7, "b");
    // 尾・胴・首と頭
    part(() => { line(5, hy - 1, 3, hy + 1, "a"); line(3, hy + 1, 3, hy + 3 + Math.round(Math.sin(gph)), "a"); });
    part(() => {
      rect(5, hy - 1, 9, 4, "c"); rect(6, hy - 2, 7, 1, "d"); rect(4, hy, 1, 2, "c"); rect(6, hy + 2, 7, 1, "b");
    });
    part(() => {
      art(["..a.a.", "..cccc", ".acKcc", ".accddd", "acc..dd", "acc....", "cc....."], 11, hy - 5);
    });
    leg(7, gph, "c");
    leg(12, gph + 1.6, "c");
    // 鞍と射手の脚
    rect(7, hy - 1, 4, 1, "r");
    line(9, hy - 1, 10, hy + 1, "t"); put(11, hy + 1, "a");
    // 射手の胴と矢筒
    put(5, hy - 8, "W"); line(5, hy - 7, 6, hy - 5, "n");
    part(() => { rect(7, hy - 7, 4, 5, "G"); rect(7, hy - 7, 1, 5, "H"); rect(7, hy - 3, 4, 1, "p"); });
    // 頭と笠
    part(() => { rect(8, hy - 10, 3, 3, "S"); put(10, hy - 9, "K"); });
    part(() => { rect(8, hy - 12, 3, 1, "s"); rect(6, hy - 11, 7, 1, "t"); put(9, hy - 11, "r"); });
    // 弓と弦
    const ay = hy - 6;
    part(() => { art(["r..", ".r.", "..r", "..r", "..p", "..r", "..r", ".r.", "r.."], 13, ay - 4); });
    const nock = shot ? 13 : 9;
    line(13, ay - 4, nock, ay, "E", fx);
    line(nock, ay, 13, ay + 4, "E", fx);
    // 腕と矢
    part(() => { rect(10, ay, 4, 2, "G"); put(14, ay + 1, "S"); });
    if (!shot) { line(9, ay, 16, ay, "n"); put(17, ay, "E"); put(9, ay - 1, "W"); }
    else if (f < 24) {
      const k = (f - 19) / 5;
      const x = Math.round(10 + 7 * k), y = Math.round(ay + (6 - ay) * k);
      line(x, y, x + 3, y, "n"); put(x + 4, y, "E");
      for (let j = 1; j < 4; j++) fx(x - j, y, "p");
    }
    // 土煙
    const d = f % 6;
    fx(4 - Math.floor(d / 3), 20 - Math.floor(d / 3), "t");
    if (d < 2) fx(4 - d, 19, "s");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return yabusame_8bit;
},
function(){
const kemari_8bit = (() => {
  // 蹴鞠の鹿革鞠　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#8a0e26", c: "#d92a35", d: "#ff6a58", p: "#ffd24a", n: "#c8841a", g: "#186a3a", h: "#32a050", i: "#2858b8", j: "#4a86e8", k: "#8cc0ff", W: "#ffffff", t: "#d4d8e8", s: "#9aa0bc", B: "#3a3050", C: "#72609a", E: "#8a94b4", q: "#fff2a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f / 48;
    const hgt = 4 * t * (1 - t);
    const bx = Math.round(15.6 + Math.sin(t * Math.PI * 2) * 1.2);
    const by = Math.round(11 - hgt * 5);
    const ease = (x) => x * x * (3 - 2 * x);
    const kick = f >= 40 ? ease((f - 40) / 8) : f < 12 ? 1 - ease(Math.max(0, f - 2) / 10) : 0;
    // 軸足と沓
    part(() => { rect(4, 13, 3, 6, "h"); rect(4, 13, 1, 6, "g"); rect(4, 18, 3, 1, "W"); });
    part(() => { rect(3, 19, 5, 2, "B"); put(4, 19, "C"); });
    // 蹴り上げる足（裾をしぼった袴）
    const ax = 12 + Math.round(kick * 2), ay = 18 - Math.round(kick * 2);
    part(() => {
      poly([[4, 8], [9, 8], [11, 12], [ax + 1, ay - 2], [ax - 2, ay + 1], [6, 15], [4, 12]], (x, y) => y < 11 ? "k" : x + y > ax + ay - 3 ? "i" : "j");
      put(8, 11, "p"); put(9, 13, "p"); put(7, 13, "p");
    });
    part(() => { rect(ax, ay - 1, 2, 2, "W"); });
    part(() => { rect(ax + 1, ay + 1, 4, 2, "B"); rect(ax + 3, ay, 2, 1, "B"); put(ax + 5, ay - 1, "B"); put(ax + 5, ay, "B"); put(ax + 2, ay + 1, "C"); });
    // 装束の裾と帯
    part(() => {
      poly([[4, 3], [8, 3], [10.5, 8], [2.5, 9]], (x) => x < 5 ? "d" : x < 8 ? "c" : "a");
      put(5, 5, "p"); put(7, 7, "p");
    });
    part(() => { rect(4, 8, 6, 1, "p"); put(4, 8, "n"); });
    // 白い鹿革の鞠
    const squash = f < 3 || f > 46 ? 1 : 0;
    part(() => {
      ell(bx, by, 3.8 + squash * 0.4, 3.8 - squash, (nx, ny) => nx + ny > 0.8 ? "s" : nx + ny > 0.2 ? "t" : "W");
      for (let x = -3; x <= 3; x++) put(bx + x, Math.abs(x) < 3 ? by + 1 : by, (x + Math.floor(f / 3) + 16) % 3 === 0 ? "s" : "E");
    });
    if (f > 3 && f < 16) for (const d of [-2, 2]) { fx(bx + d, by + 6, "E"); fx(bx + d, by + 7, "E"); }
    if (f >= 30 && f < 42) for (const d of [-2, 2]) fx(bx + d, by - 5, "E");
    if (f < 5) { fx(19, 14, "p"); fx(20, 13, "n"); fx(20, 16, "p"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return kemari_8bit;
},
function(){
const dragon_boat_8bit = (() => {
  // 龍舟競漕　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", a: "#8a0e26", c: "#d92a35", d: "#ff6a58", p: "#ffd24a", n: "#c8841a", G: "#186a3a", H: "#2ea04c", J: "#80e070", S: "#ffdcc0", i: "#2c6ad8", j: "#8cc8ff", W: "#ffffff", u: "#7a3c16", x: "#c07830", h: "#1c4a9a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      plot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const a = (f % 12) / 12 * Math.PI * 2;
    const bob = Math.round(Math.sin(a - 1) * 0.6);
    const y = 15 + bob;
    const lean = Math.round(Math.cos(a) * 0.7);
    // 尾
    part(() => { line(3, y, 2, y - 3, "H"); line(4, y, 3, y - 3, "H"); art([".p.p", "pcpc", ".cc."], 2, y - 6); });
    // 漕ぎ手
    for (let i = 0; i < 3; i++) {
      const x = 5 + i * 4;
      part(() => {
        rect(x, y - 3, 3, 3, i % 2 ? "i" : "c");
        rect(x + lean, y - 6, 3, 3, "S");
        rect(x + lean, y - 7, 3, 1, "W");
        rect(x + lean, y - 6, 2, 1, "c");
        put(x + lean + 2, y - 5, "K");
      });
    }
    // 舟体
    part(() => {
      rect(3, y, 16, 1, "p");
      for (let x = 3; x < 19; x++) { put(x, y + 1, x % 4 < 2 ? "c" : "d"); put(x, y + 2, x % 4 < 2 ? "a" : "c"); }
      rect(5, y + 3, 12, 1, "G");
    });
    // 龍の頭
    part(() => {
      art([
        ".p.p..",
        ".n.n..",
        ".HHHH.",
        "HJWKHH",
        "HJHHHHK",
        "HHHccc.",
        "HHHWaW.",
        "HHp...."
      ], 14, y - 8);
      rect(16, y, 3, 1, "H");
    });
    fx(20, y - 6 + Math.round(Math.sin(a)), "p");
    // 水面
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const top = 20 + ((x + Math.floor(f / 2)) % 4 < 2 ? 0 : 1);
        for (let yy = top; yy <= 21; yy++) put(x, yy, yy === top ? "j" : "i");
      }
    });
    // 櫂
    const reach = Math.round(Math.cos(a) * 1.6), lift = Math.round(Math.max(0, -Math.sin(a)) * 2);
    for (let i = 0; i < 3; i++) {
      const x = 6 + i * 4;
      line(x + lean, y - 1, x + reach, y + 4 - lift, "x");
      put(x + reach, y + 4 - lift, "u"); put(x + reach, y + 5 - lift, "u");
      put(x + lean, y - 1, "S");
      if (lift === 0) { const s = f % 3; fx(x + reach - 1 - s, 19 - s, "W"); fx(x + reach + 1 + s, 19 - s, "j"); }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return dragon_boat_8bit;
},
function(){
const high_jump_8bit = (() => {
  // 走り高跳びの背面跳び　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", c: "#d92a35", D: "#8a94b4", E: "#d4dcee", C: "#525c80", i: "#4a86e8", j: "#8cc0ff", h: "#2858b8", f: "#1c3a80", S: "#ffd0a8", s: "#e0a078", A: "#3a2438", m: "#ffd24a", n: "#e89018", q: "#e8503c", B: "#44506c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const p = (f + 20) % 48;
    let sink = 0;
    if (p >= 35 && p < 44) sink = p < 39 ? 1 : p < 41 ? 1 : 0;
    const wob = p >= 30 && p < 40 ? (p % 4 < 2 ? 1 : 0) : 0;
    // 青いマット
    part(() => {
      for (let x = 4; x <= 19; x++) {
        const top = 16 + (x > 8 && x < 18 ? sink : 0);
        for (let y = top; y <= 20; y++) put(x, y, y === top ? "j" : y === top + 1 ? "i" : y === top + 2 ? "f" : "h");
      }
      rect(6, 20, 5, 1, "E");
    });
    // 支柱
    for (const x of [3, 20]) {
      part(() => { rect(x, 9, 1, 12, x === 3 ? "E" : "D"); put(x, 12, "c"); put(x, 20, "C"); });
    }
    // 横棒
    for (let x = 4; x < 20; x++) {
      const mid = x > 7 && x < 16 ? wob : 0;
      put(x, 12 + mid, Math.floor((x - 4) / 3) % 2 === 0 ? "c" : "W");
    }
    // 選手（助走→踏み切り→背面で越える→着地）
    const man = (rows, x, y) => part(() => art(rows, x, y));
    const run = [
      "..AAA.",
      "..ASSK",
      "...SS.",
      ".Smmm.",
      "S.mmnS",
      "..qqq.",
      ".SS.S.",
      "S...S.",
      "B...BB"
    ];
    const rise = [
      ".....AAA",
      "....ASSK",
      "..mmmSS.",
      ".qmmm...",
      "SSq.S...",
      "S...S...",
      "B.......",
      "........"
    ];
    const arch = [
      "....mmmm....",
      "..qqmmmmAA..",
      ".SSq..nSSSA.",
      ".S......SSA.",
      "SS.......S..",
      "B..........."
    ];
    const fall = [
      "B..........",
      ".S.........",
      ".SS........",
      "..Sqq......",
      "...qmmm....",
      ".....mmmSS.",
      "......nSSSA",
      "........AA."
    ];
    const lie = [
      "B........AA.",
      "BSSS....SSSA",
      "...SqqmmmSSA",
      "....qqmmmn.."
    ];
    if (p < 12) {
      const t = p / 12;
      man(run.slice(0, 6).concat(p % 4 < 2 ? run.slice(6) : [".SSS..", ".S.S..", ".B.BB."]), Math.round(4 + t * 2), 7);
    } else if (p < 18) {
      const t = (p - 12) / 6;
      man(rise, Math.round(4 + t * 2), Math.round(7 - t * 4));
    } else if (p < 30) {
      const t = (p - 18) / 12;
      man(arch, Math.round(4 + t * 7), Math.round(5 - Math.sin(t * Math.PI) * 3));
    } else if (p < 35) {
      const t = (p - 30) / 5;
      man(fall, Math.round(10 + t), Math.round(5 + t * t * 6));
    } else if (p < 44) {
      man(lie, 8, 13 + sink);
    }
    if (p >= 18 && p < 24) for (let k = 0; k < 3; k++) fx(5 + k, 12 - k - 3, "D");
    if (p >= 35 && p < 39) { fx(7 - (p - 35) / 2, 14, "E"); fx(19 + (p - 35) / 3, 13, "E"); fx(8, 13, "D"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return high_jump_8bit;
},
function(){
const molten_glass_8bit = (() => {
  // 吹き竿の溶けガラス　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", A: "#3a4058", B: "#626c8c", C: "#98a2bc", D: "#dce2f0", u: "#6a3410", v: "#b06824", L: "#c83808", M: "#f05c10", N: "#ff9418", O: "#ffc030", q: "#fff2a0", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      plot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI * 2 / 24;
    const stretch = (1 - Math.cos(f * Math.PI * 2 / 48)) / 2;
    // 鉄の竿と木の握り
    part(() => {
      for (let k = 3; k <= 11; k++) { put(k + 1, k, "C"); put(k, k, "B"); put(k, k + 1, "A"); }
      for (let k = 3; k <= 6; k++) { put(k + 1, k, "v"); put(k, k, k % 2 ? "u" : "v"); put(k, k + 1, "u"); }
      line(9, 8, 8, 9, "D");
    });
    // とろりとしたガラス玉と雫
    const len = Math.round(stretch * 2);
    const dx = 15 + Math.round(Math.sin(a) * 0.6);
    part(() => {
      const wob = Math.sin(a) * 0.4;
      ell(13.5, 13, 4.8 + wob, 4.4 - wob, (nx, ny) => nx + ny > 0.8 ? "M" : nx + ny > 0.1 ? "N" : "O");
      rect(dx - 1, 16, 3, len + 1, "N");
      rect(dx - 1, 17 + len, 3, 2, "O");
      put(dx + 1, 18 + len, "M");
      put(dx, 19 + len, "M");
      // 回転で流れる筋
      const ph = f % 12;
      for (let y = 10; y <= 16; y++) {
        const x = 10 + ((ph + Math.abs(y - 13) * -1 + 12) % 12) * 0.7;
        put(x, y, y < 13 ? "q" : y < 15 ? "O" : "L");
      }
      put(11, 11, "W"); put(12, 10, "W"); put(11, 12, "q"); put(dx - 1, 17 + len, "W");
    });
    // 熱の粒
    for (let k = 0; k < 5; k++) {
      const t = (f + k * 5) % 24;
      if (t < 14) fx([5, 20, 14, 19, 7][k], [16, 15, 8, 10, 20][k] - Math.floor(t / 3), t < 7 ? "N" : "M");
    }
    if (f % 16 < 6) { fx(17, 9, "q"); if (f % 16 < 3) { fx(16, 9, "O"); fx(18, 9, "O"); fx(17, 8, "O"); fx(17, 10, "O"); } }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return molten_glass_8bit;
},
function(){
const indigo_balls_8bit = (() => {
  // 藍玉の染料　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", u: "#6a3c14", v: "#a86c28", w: "#d8a050", x: "#f0c880", A: "#16204c", f: "#26388a", g: "#3458bc", h: "#4c80e0", i: "#8cb8ff", j: "#c8e0ff", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      plot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    // 竹ざる
    part(() => {
      ell(11, 17.5, 9, 3.8, (nx, ny, x, y) => ny > 0.3 ? (x % 2 ? "v" : "u") : "w");
      ell(11, 16.8, 7.4, 2.4, (nx, ny, x, y) => (x + y) % 3 === 0 ? "v" : "w");
      rect(4, 19, 3, 1, "x");
    });
    const ball = (x, y, big) => part(() => {
      art(big ? [".ggg.", "gihgf", "ghggf", "gggff", ".ffA."] : [".gg.", "gihf", "gggf", ".fA."], x, y);
    });
    ball(9, 7, false);
    ball(6, 10, false);
    ball(11, 10, false);
    ball(3, 14, false);
    ball(8, 13, true);
    const t = (f + 40) % 48;
    if (t < 14 || t >= 46) {
      ball(13, 13, true);
      if (t >= 8 && t < 14) { line(15, 13, 15, 15, "K"); put(16, 16, "K"); put(15, 17, "K"); }
    } else {
      const k = Math.min(2, Math.floor((t - 13) / 2));
      part(() => { art(["gh.", "ggf", ".ff"], 12 - k, 14 + Math.floor(k / 2)); });
      part(() => { art([".hg", "hgf", "gf."], 17 + Math.floor(k / 2), 14 + k); });
      part(() => { art(["ih", "gg"], 15, 12 + k * 2); });
      // 青い粉
      const w = 1 + k;
      for (let x = 16 - w; x <= 17 + w; x++) {
        put(x, 20, (x + t) % 3 === 0 ? "i" : "h");
        if (Math.abs(x - 16.5) < w) put(x, 19, x % 2 ? "h" : "g");
      }
    }
    if (t >= 14 && t < 28) {
      const s = t - 14;
      for (let k = 0; k < 5; k++) {
        const x = 16 + (k - 2) * (0.6 + s * 0.12), y = 13 + s * (0.3 + (k % 3) * 0.15) - (k % 2);
        if (y < 20) fx(x, y, k % 2 ? "h" : "i");
      }
    }
    // 藍に染まる水滴
    const d = (f + 4) % 24;
    if (d < 12) {
      const y = Math.round(3 + d * d * 0.07);
      const c = d < 8 ? "i" : "h";
      part(() => { art([".#.", ".#.", "W##", "###", ".#."].map((r) => r.replace(/#/g, c)), 2, y); });
    } else if (d < 18) {
      const s = Math.floor((d - 12) / 2);
      fx(3 - 1 - s, 14 - s, "h"); fx(3 + 1 + s, 14 - s, "i"); fx(3, 13 - s, "i");
      rect(2, 15, 3, 1, "g");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return indigo_balls_8bit;
},
function(){
const binchotan_8bit = (() => {
  // 備長炭　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", A: "#2a2838", B: "#45425c", C: "#6c6a88", D: "#a4a4bc", E: "#e8eaf4", W: "#ffffff", c: "#c8281c", M: "#f4581c", N: "#ff9a28", q: "#ffe890" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const glow = (Math.sin(f * Math.PI / 12) + 1) / 2;
    const core = glow > 0.66 ? "N" : glow > 0.33 ? "M" : "c";
    // 白い灰をまとった黒炭を三本組む
    const log = (x, y, seed) => {
      part(() => {
        for (let i = 0; i < 11; i++) {
          put(x + i, y, (i + seed) % 4 < 2 ? "D" : "C");
          put(x + i, y + 1, (i * 3 + seed) % 7 === 0 ? "E" : "C");
          put(x + i, y + 2, (i + seed) % 5 === 0 ? "D" : "B");
          put(x + i, y + 3, (i * 2 + seed) % 7 === 0 ? "C" : "A");
          put(x + i, y + 4, "A");
        }
      });
      // 銀に光る断面と赤い芯
      part(() => {
        art([".EE.", "EBBD", "EBBD", "DBBC", ".CC."], x + 10, y);
        rect(x + 11, y + 1, 2, 3, core);
        if (glow > 0.8) put(x + 11, y + 2, "q");
      });
    };
    log(6, 4, 1);
    log(3, 10, 3);
    log(7, 16, 6);
    // ひびの赤熱
    put(9, 7, core); put(10, 6, core); put(8, 13, core); put(9, 12, core); put(12, 19, core); put(13, 18, core);
    // 火の粉
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 6) % 24;
      const x = [4, 20, 18, 4][k] + (Math.floor(t / 4) % 2), y = [9, 10, 5, 19][k] - Math.floor(t / 3);
      if (t < 14) fx(x, y, t < 5 ? "N" : t < 10 ? "M" : "c");
    }
    // 断面のきらめき
    const s = (f + 8) % 24;
    if (s < 4) { fx(16, 11, "W"); if (s < 2) { fx(15, 11, "E"); fx(17, 11, "E"); fx(16, 10, "E"); fx(16, 12, "E"); } }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return binchotan_8bit;
},
function(){
const earplugs_8bit = (() => {
  // 耳栓とケース　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", L: "#a8400c", M: "#e06814", N: "#ff9420", O: "#ffb838", q: "#ffe080", f: "#1c2c60", g: "#2c4a98", h: "#4a86e0", i: "#80b8f8", j: "#c0e0ff", W: "#ffffff", t: "#dce4f4", A: "#8a7a98", p: "#ffd24a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const sq = f < 16 ? Math.sin(f / 16 * Math.PI) : 0;
    const bounce = f >= 16 && f < 22 ? [-1, -1, 0, 0, -1, 0][f - 16] : 0;
    let close = 0;
    if (f >= 22 && f < 30) close = (f - 22) / 8;
    else if (f >= 30 && f < 40) close = 1;
    else if (f >= 40) close = 1 - (f - 40) / 8;
    // 奥に立つふた
    if (close < 0.5) {
      const y = 10 + Math.round(close * 6);
      part(() => {
        ell(15.5, y, 5.4, 3.4 - close * 2, "i");
        ell(15.5, y, 3.8, 2 - close * 2, "t");
        put(13, y - 1, "W");
      });
    }
    // 丸い小箱
    part(() => {
      ell(15.5, 17.5, 5.6, 2.8, "h");
      rect(10, 15, 12, 3, "h");
      ell(15.5, 15.5, 5.6, 2, "j");
      ell(15.5, 15.8, 4, 1.1, "f");
      put(11, 18, "j"); put(12, 19, "j");
    });
    if (close >= 0.5) {
      const y = 12 + Math.round((close - 0.5) * 4);
      part(() => {
        ell(15.5, y + 1, 5.6, 2, "h");
        ell(15.5, y, 5.6, 2, "i");
        rect(12, y - 1, 4, 1, "W");
      });
    }
    // ぎゅっと縮んで戻るスポンジ耳栓
    const thin = sq > 0.75 ? 2 : sq > 0.35 ? 1 : 0;
    const up = [
      ["..qq.", ".qOON", ".qONN", "qOONM", "qONMM", "OONM.", "ONMM.", ".ML.."],
      ["...q.", "..qO.", "..qON", "..qN.", ".qON.", ".ONM.", ".ONM.", ".OM..", ".L..."],
      ["...q.", "...O.", "..qO.", "..qN.", "..ON.", ".ON..", ".ON..", ".NM..", ".M...", ".L..."]
    ][thin];
    part(() => art(up, 3, 5 + bounce - thin));
    const low = [
      ["....qqq.", "..qqOONN", ".qOOONNM", "qONNNMM.", "ONMMM...", ".ML....."],
      [".....qq.", "...qOON.", ".qOONNM.", "qONMM...", "OMM....."],
      ["......qq", "....qOOM", "..qONM..", "qONM....", "OM......"]
    ][thin];
    part(() => art(low, 3, 15 + bounce + Math.floor(thin / 2) - (thin === 0 ? 1 : 0)));
    if (sq > 0.35) { fx(2, 6, "A"); fx(3, 7, "A"); fx(10, 6, "A"); fx(9, 7, "A"); }
    if (f >= 18 && f < 24) { fx(9, 4, "p"); fx(8, 4, "p"); fx(10, 4, "p"); fx(9, 3, "p"); fx(9, 5, "p"); }
    if (f >= 30 && f < 36) { fx(20, 9, "p"); fx(19, 9, "p"); fx(21, 9, "p"); fx(20, 8, "p"); fx(20, 10, "p"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return earplugs_8bit;
},
function(){
const fly_swatter_8bit = (() => {
  // はえ叩き　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", F: "#14582c", G: "#228a3c", H: "#38b850", I: "#84e470", A: "#22202e", B: "#46445c", C: "#8a90a8", E: "#d8dcea", t: "#bcd4f4", W: "#ffffff", r: "#e03440", q: "#fff2a0", p: "#ffb020" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      plot(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const px = x + 0.01, py = y + 0.02;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は縁取りしてから手前に置く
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (x === 0 || y === 0 || x === S - 1 || y === S - 1) c = "";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(mirror ? S - 1 - x : x, y, 1, 1);
    }
  }

  function scene(f) {
    const up = -1.95, down = -3.1;
    const ease = (x) => x * x * (3 - 2 * x);
    let a;
    if (f < 14) a = up + Math.sin(f / 14 * Math.PI) * 0.12;
    else if (f < 20) a = up + 0.25 * ease((f - 14) / 6);
    else if (f < 24) a = up + 0.25 + (down - up - 0.25) * [0.25, 0.6, 1, 1][f - 20];
    else if (f < 32) a = down;
    else if (f < 46) a = down + (up - down) * ease((f - 32) / 14);
    else a = up;
    const px = 17, py = 18;
    const ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
    const P = (d, s) => [px + ux * d + vx * s, py + uy * d + vy * s];
    // 長い柄
    part(() => {
      const m = P(8, 0), e = P(-2, 0);
      line(px, py, m[0], m[1], "C");
      line(px, py, e[0], e[1], "H");
      line(px + 1, py, e[0] + 1, e[1], "G");
    });
    // 網の平板
    part(() => {
      poly([P(7, -3.2), P(15.6, -3.6), P(15.6, 3.6), P(7, 3.2)], (x, y) => {
        const d = (x - px) * ux + (y - py) * uy, s = (x - px) * vx + (y - py) * vy;
        if (d < 8.5 || d > 14.2 || Math.abs(s) > 2.3) return s < -1 ? "I" : "H";
        return (x + y) % 2 ? "F" : "H";
      });
    });
    // ひらりとかわす蠅
    let x = 5, y = 17;
    if (f >= 18 && f < 24) { const t = ease((f - 18) / 5); x = 5 - t * 1; y = 17 - t * 12; }
    else if (f >= 24 && f < 34) { x = 4 + Math.sin(f * 0.9); y = 5 + Math.cos(f * 1.3) * 0.8; }
    else if (f >= 34) { const t = ease((f - 34) / 14); x = 4 + t + Math.sin(t * Math.PI * 3) * 2; y = 5 + t * 12; }
    else { x = 5 + Math.round(Math.sin(f * Math.PI / 7)); y = 17 + Math.round(Math.sin(f * Math.PI / 3.5) * 0.7); }
    x = Math.round(x); y = Math.round(y);
    part(() => {
      const w = f % 2;
      put(x - 1, y - 2 + w, "t"); put(x - 2, y - 2 + w, "W"); put(x + 1, y - 2 + w, "t"); put(x + 2, y - 2 + w, "W");
      rect(x - 1, y - 1, 3, 3, "B"); put(x + 1, y + 1, "A"); put(x - 1, y - 1, "r"); put(x, y - 1, "C");
    });
    // 逃げ跡と衝撃
    if (f >= 20 && f < 28) for (let k = 0; k < 4; k++) if (y + 3 + k * 2 < 21) fx(x + 1, y + 3 + k * 2, "C");
    if (f >= 22 && f < 28) {
      const r = Math.min(1, Math.floor((f - 22) / 2));
      fx(2 - r, 20 + r, "p"); fx(8 + r, 20 + r, "p"); fx(3, 21, "q"); fx(6, 21, "q"); fx(1, 14 - r, "p"); fx(8 + r, 14 - r, "p");
    }
    if (f >= 21 && f < 24) for (let k = 0; k < 8; k++) {
      const q = a + 0.15 + k * 0.09;
      fx(px + Math.cos(q) * 14.5, py + Math.sin(q) * 14.5, "I");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = blank();
    post = [];
    mirror = false;
    scene(f);
    flush();
    return canvas;
  };
})();
return fly_swatter_8bit;
}
]);
