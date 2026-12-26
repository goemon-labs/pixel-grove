window.pixelBatch("5071-8bit",[
function(){
const arrow_rain_8bit = (() => {
  // 降り注ぐ矢の雨　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#4a2008", b: "#8a4a18", c: "#c07830", d: "#e8b060", E: "#8a94b4", W: "#ffffff", r: "#e03440", i: "#3a78d0", p: "#ffd24a", t: "#c8a878", s: "#f0d8a8", q: "#fff2a0" };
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
    // 地面
    part(() => {
      ell(11.5, 18.5, 8.6, 1.8, (nx, ny) => ny < -0.3 ? "c" : ny > 0.4 ? "a" : "b");
      put(5, 19, "d"); put(12, 18, "d"); put(17, 19, "d");
    });
    // 矢（先端から後方へ描く。斜め上から落ちる）
    const arrow = (tx, ty, buried, shake, col) => {
      const start = buried ? 1 : 0;
      const dot = (x, y, c) => { if (x > 2) put(x, y, c); };
      for (let k = start; k <= 9; k++) {
        const x = tx - Math.floor(k / 2) - (k > 5 ? shake : 0), y = ty - k;
        if (k < 2) { dot(x, y, "E"); if (k === 1) { dot(x - 1, y, "E"); dot(x + 1, y, "E"); } }
        else if (k >= 7) { dot(x, y, "d"); dot(x - 1, y, col); dot(x + 1, y, col); }
        else dot(x, y, "d");
      }
    };
    const list = [[8, 18, 0, "r"], [12, 19, 24, "i"], [17, 18, 8, "r"], [10, 17, 32, "i"], [18, 17, 40, "r"], [15, 17, 16, "i"]];
    for (const [x, y, o, col] of list) {
      const t = (f - o + 60) % 48;
      if (t >= 8 && t < 28) {
        const s = t < 14 ? [1, -1, 1, 0, 0, 0][t - 8] : 0;
        part(() => arrow(x, y, true, s, col));
        rect(x - 1, y, 3, 1, "a");
      }
    }
    for (const [x, y, o, col] of list) {
      const t = (f - o + 60) % 48;
      if (t < 8) {
        const d = (8 - t) * 2;
        part(() => arrow(x - Math.round(d / 2), y - d, false, 0, col));
        const tx = x - Math.round(d / 2);
        if (tx > 8) { fx(tx - 6, y - d - 11, "E"); fx(tx - 7, y - d - 13, "E"); }
      }
    }
    // 土煙
    for (const [x, y, o] of list) {
      const t = (f - o + 60) % 48 - 8;
      if (t >= 0 && t < 6) {
        const r = Math.floor(t / 2);
        part(() => {
          rect(x - 3 - r, y - 1 - Math.floor(r / 2), 2, t < 4 ? 2 : 1, "s");
          rect(x + 1 + Math.floor(r / 2), y - 1 - Math.floor(r / 2), 2, t < 4 ? 2 : 1, "t");
        });
        if (t < 3) { fx(x, y - 2 - t, "q"); fx(x - 2, y - 3 - t, "p"); fx(x + 2, y - 3 - t, "p"); }
      }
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
return arrow_rain_8bit;
},
function(){
const orbiting_rocks_8bit = (() => {
  // 周回する岩の盾　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#4a2408", b: "#8a4a18", c: "#c07830", d: "#e8a858", o: "#f0ac24", p: "#ffd24a", q: "#fff2a0", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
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
    const rotA = f * Math.PI * 2 / 48;
    const orbit = (a) => {
      const x = 7.4 * Math.cos(a), y = 4.6 * Math.sin(a);
      return [12 + x * 0.985 + y * 0.17, 12 - x * 0.17 + y * 0.985];
    };
    const ring = (front) => {
      for (let k = 0; k < 80; k++) {
        const a = k * Math.PI * 2 / 80;
        if ((Math.sin(a) >= 0) !== front) continue;
        const [x, y] = orbit(a);
        put(x, y, (k - f * 2 + 160) % 20 < 4 ? "W" : front ? "p" : "o");
      }
    };
    const rocks = [];
    for (let k = 0; k < 4; k++) {
      const a = rotA + k * Math.PI / 2 + 0.35;
      rocks.push({ k, z: Math.sin(a), q: orbit(a) });
    }
    rocks.sort((m, n) => m.z - n.z);
    const rock = (o) => {
      const x = Math.round(o.q[0]), y = Math.round(o.q[1]);
      const far = [".dc", "dcb", "cb."];
      const mid = [".dd.", "dccb", "ccbb", ".ba."];
      const near = ["..dd.", ".dddc", "ddcbb", "ccbba", ".baa."];
      const rows = o.z < -0.4 ? far : o.z < 0.5 ? mid : near;
      part(() => art(o.k % 2 ? rows.map((r) => r.split("").reverse().join("").replace(/d/g, "x").replace(/b/g, "d").replace(/x/g, "d")) : rows, x - (rows.length >> 1), y - (rows.length >> 1)));
      const t = (f + o.k * 5) % 12;
      if (t < 9) fx(x + (o.k % 2), y + (rows.length >> 1) + 2 + Math.floor(t / 3), t < 5 ? "c" : "b");
    };
    ring(false);
    for (const o of rocks) if (o.z < 0) rock(o);
    // 中心の光
    const pl = Math.sin(f * Math.PI / 6);
    part(() => {
      ell(12, 12, 2.4 + pl * 0.4, 2.4 + pl * 0.4, "p");
      ell(12, 12, 1.4, 1.4, "q");
      put(12, 12, "W"); put(11, 11, "W");
    });
    ring(true);
    for (const o of rocks) if (o.z >= 0) rock(o);
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 12) % 48;
      if (t < 8) { const x = [4, 19, 6, 17][k], y = [4, 5, 20, 19][k]; fx(x, y, "p"); if (t < 4) { fx(x - 1, y, "o"); fx(x + 1, y, "o"); fx(x, y - 1, "o"); fx(x, y + 1, "o"); } }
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
return orbiting_rocks_8bit;
},
function(){
const kei_truck_8bit = (() => {
  // 白い軽トラック　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", W: "#ffffff", v: "#e8ecf6", u: "#c4cce0", t: "#98a0ba", A: "#22202e", B: "#46445c", D: "#8a90a8", E: "#d8dcea", i: "#3a78d0", j: "#90ccff", p: "#ffb020", c: "#d92a35", G: "#1e7a30", H: "#3cae40", J: "#8ade58" };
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
    const b = [0, 0, 1, 1, 0, 0, 0, 0][f % 8];
    const hop = [0, -1, -2, -2, -2, -1, 0, 0, 0, 0, 0, 0][f % 12];
    // 大根
    const daikon = (x, y) => part(() => {
      art(["....JH.", ".vWWWJH", "vWWWvHG", ".uuu..."], x, y);
    });
    daikon(12, 7 + b + hop);
    daikon(13, 10 + b + Math.round(hop / 2));
    daikon(10, 11 + b);
    // 車台と荷台
    part(() => { rect(3, 18 + b, 17, 1, "B"); });
    part(() => {
      rect(10, 14 + b, 11, 1, "W"); rect(10, 15 + b, 11, 2, "v"); rect(10, 17 + b, 11, 1, "u");
      rect(12, 16 + b, 7, 1, "u"); put(20, 16 + b, "c");
    });
    // 運転台
    part(() => {
      poly([[2, 12 + b], [4, 6 + b], [10, 6 + b], [10, 18 + b], [2, 18 + b]], (x, y) => y < 8 + b ? "W" : y < 14 + b ? "v" : "u");
    });
    part(() => { poly([[3.5, 12 + b], [5, 8 + b], [9, 8 + b], [9, 12 + b]], "j"); put(8, 11 + b, "i"); put(7, 11 + b, "i"); });
    put(6, 9 + b, "W"); put(5, 10 + b, "W");
    put(7, 14 + b, "B"); put(8, 14 + b, "B");
    put(2, 14 + b, "p"); rect(2, 17 + b, 2, 1, "D");
    // 車輪
    for (const x of [6, 17]) {
      part(() => {
        art([".AAA.", "ABDBA", "ADEDA", "ABDBA", ".AAA."], x - 2, 17);
        const s = Math.floor(f / 2) % 4;
        put(x + [0, 1, 0, -1][s], 19 + [-1, 0, 1, 0][s], "A");
      });
    }
    const t = f % 12;
    if (t < 8) { fx(21, 21 - Math.floor(t / 2), "t"); fx(20 + Math.floor(t / 4), 20, "u"); }
    for (let k = 0; k < 2; k++) { const w = (f + k * 6) % 12; line(13 + Math.floor(w / 2), 3 + k * 2, 15 + Math.floor(w / 2), 3 + k * 2, "D", fx); }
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
return kei_truck_8bit;
},
function(){
const rice_transplanter_8bit = (() => {
  // 田植え機　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", a: "#8a0e26", c: "#d92a35", e: "#ff7060", p: "#ffd24a", A: "#22202e", B: "#565470", D: "#a4a8c0", E: "#e8eaf4", G: "#1e7a30", H: "#3cae40", J: "#9aec60", S: "#ffdcc0", i: "#3a78d0", j: "#90ccff", h: "#2858a8", s: "#f8dc90", t: "#c89c48", u: "#8a5a20", W: "#ffffff" };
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
    const b = f % 8 < 4 ? 0 : 1;
    const scroll = Math.floor(f / 3) % 4;
    // 水田
    for (let x = 3; x <= 20; x++) {
      put(x, 20, (x + scroll * 2) % 8 < 3 ? "j" : "i");
      put(x, 21, "h");
    }
    // 一列に植わる苗
    for (const x of [7 - scroll, 11 - scroll]) if (x >= 3) art(["J.J", ".H.", ".G."], x - 1, 17);
    // 苗の束と斜めの苗台
    part(() => { poly([[2.5, 9 + b], [5, 8 + b], [10, 14 + b], [8, 15.5 + b]], "D"); });
    const wig = f % 6 < 3 ? 0 : 1;
    part(() => { art(["J.J.J.", "HJHJH.", ".HGHGH", "..GuGu"], 3, 6 + b + wig); });
    // 交互に動く植え付け爪
    for (let k = 0; k < 2; k++) {
      const a = f * Math.PI / 6 + k * Math.PI;
      const x = Math.round(8 + Math.cos(a) * 2), y = Math.round(17 + Math.sin(a));
      line(9, 15 + b, x, y, "B");
      put(x, y, "E");
      if (Math.sin(a) > 0.8) { fx(x - 1, 19, "W"); fx(x + 1, 19, "W"); }
    }
    // 赤い車体
    part(() => {
      art([
        "......eeee.",
        "cccccccccce",
        "ccccccaacpp",
        "aaaaaaaaaaa"
      ], 9, 13 + b);
    });
    // 運転手とハンドル
    part(() => { rect(11, 9 + b, 3, 4, "i"); put(11, 12 + b, "h"); put(14, 10 + b, "i"); put(15, 10 + b, "S"); });
    part(() => { rect(11, 6 + b, 3, 3, "S"); put(13, 7 + b, "K"); });
    part(() => { rect(11, 4 + b, 3, 1, "s"); rect(9, 5 + b, 7, 1, "t"); put(12, 5 + b, "c"); });
    line(16, 10 + b, 17, 12 + b, "B");
    // 車輪
    for (const x of [11, 18]) {
      part(() => {
        art([".BB.", "BppB", "BppB", ".BB."], x - 1, 17);
        const s = Math.floor(f / 3) % 4;
        put(x + [0, 1, 1, 0][s], 18 + [0, 0, 1, 1][s], "W");
      });
    }
    const t = f % 6;
    fx(15 - Math.floor(t / 2), 19 - (t < 3 ? t : 5 - t), "j");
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
return rice_transplanter_8bit;
},
function(){
const junk_ship_8bit = (() => {
  // 扇帆のジャンク船　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", u: "#4a1808", v: "#8a4416", w: "#b86822", x: "#e0a050", a: "#8a0e26", b: "#a82028", c: "#d8402c", d: "#f87848", p: "#ffd24a", W: "#ffffff", j: "#90ccff", i: "#3a78d0", h: "#2858a8" };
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
    const a = f * Math.PI * 2 / 48;
    const bob = Math.round(Math.sin(a * 2) * 0.7);
    const puff = Math.sin(a * 2 + 0.6) > 0 ? 1 : 0;
    // 帆柱
    rect(10, 4 + bob, 1, 11, "v");
    rect(18, 6 + bob, 1, 9, "v");
    // 横桟の入った扇形の帆（風で後ろ側がふくらむ）
    const sail = (rows, x, y) => part(() => {
      rows.forEach((row, j) => {
        const first = row.search(/[^.]/);
        if (puff && first > 0 && row[first] !== "u") put(x + first - 1, y + j, "d");
        art([row], x, y + j);
      });
    });
    sail([
      "........dd",
      ".....ddddc",
      "..ddddddcb",
      ".uuuuuuuuu",
      ".dcccccccb",
      "uuuuuuuuuu",
      "dccccccccb",
      "uuuuuuuuuu",
      ".c.cc.cc.b"
    ], 3, 4 + bob);
    sail([
      "...dd",
      ".dddc",
      "uuuuu",
      "dcccb",
      "uuuuu",
      ".c.cb"
    ], 15, 7 + bob);
    // 旗
    part(() => { art(Math.floor(f / 6) % 2 ? ["ppp", ".pp"] : [".pp", "ppp"], 17, 4 + bob); });
    // 反り上がった船尾の船体
    part(() => {
      art([
        "xx................",
        "wxx...............",
        "vwwxxxxxxxxxxxxxxx",
        "vvpppppppppppppp..",
        ".vvwwwwwwwwwwww...",
        "...uvvvvvvvvvv...."
      ], 3, 14 + bob);
      put(4, 17 + bob, "u");
    });
    part(() => { put(17, 17 + bob, "W"); put(18, 17 + bob, "K"); });
    // 波
    part(() => {
      for (let x = 3; x <= 20; x++) {
        const top = 19 + ((x + Math.floor(f / 2)) % 6 < 3 ? 0 : 1);
        for (let y = top; y <= 21; y++) put(x, y, y === top ? (x + Math.floor(f / 2)) % 6 === 1 ? "W" : "j" : y < 21 ? "i" : "h");
      }
    });
    const t = f % 12;
    if (t < 6) { fx(20 + Math.floor(t / 3), 18 - Math.floor(t / 2), "W"); fx(3, 19 - Math.floor(t / 3), "j"); }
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
return junk_ship_8bit;
},
function(){
const loot_beam_8bit = (() => {
  // 希少品の光柱　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", v: "#6a3ea8", w: "#9a68dc", l: "#fff09a", k: "#ffcb3d", W: "#ffffff", h: "#d89452", g: "#ab6434", f: "#7a4028", x: "#cfa6ff" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function back(fn) { const prev = g; g = under; fn(); g = prev; }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    back(() => {
      for (let y = 4; y <= 17; y++) {
        const flow = (y + f) % 6 < 2;
        px(8, y, (y + f) % 4 < 2 ? "v" : ""); px(15, y, (y + f) % 4 > 1 ? "v" : "");
        px(9, y, "w"); px(14, y, "w");
        px(10, y, flow ? "l" : "k"); px(13, y, flow ? "l" : "k");
        px(11, y, flow ? "W" : "l"); px(12, y, flow ? "W" : "l");
      }
    });
    ell(11.5, 19, 8, 1.6, "w");
    rect(7, 19, 10, 1, "k");
    part(() => {
      map(7, 12, [
        "..hh..hh..",
        "...hhhh...",
        "...kkkk...",
        "..hhgggf..",
        ".hhggvgff.",
        ".hggvxvff.",
        ".gggfvfff.",
        "..ffffff.."
      ]);
    });
    for (let i = 0; i < 5; i++) {
      const s = (f / 48 + i / 5) % 1;
      const a = s * 4 * PI + i * 1.9;
      const x = 11.5 + cos(a) * (8 - s * 4), y = 17 - s * 12;
      const col = i % 2 ? "k" : "x";
      if (sin(a) > 0) front(() => px(x, y, col));
      else back(() => px(x, y, col));
    }
    spark(11, 5, [1, 2, 2, 3, 2, 2][Math.floor(f / 4) % 6], "k");
    if (f % 24 < 12) spark(4, 8, f % 24 < 6 ? 1 : 0, "x");
    else spark(19, 11, f % 24 < 18 ? 1 : 0, "k");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return loot_beam_8bit;
},
function(){
const ammo_magazine_8bit = (() => {
  // 残弾カウンター　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", y: "#3d3a52", q: "#23386e", r: "#2f64b4", A: "#a7a8c0", z: "#6c6a86", j: "#e0961f", l: "#fff09a", i: "#a5600f", H: "#f6b88a", X: "#f2a81d", G: "#d58a62", c: "#dc3a36", a: "#6e1423", o: "#62ac45", R: "#4a3a50", d: "#ff7058", p: "#aedb5c", W: "#ffffff" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    part(() => {
      rect(3, 4, 13, 16, "y");
      rect(4, 4, 11, 15, "q");
      rect(4, 5, 1, 14, "r");
    });
    rect(3, 3, 3, 2, "A"); rect(13, 3, 3, 2, "z");
    const gone = f < 48 ? Math.min(5, Math.floor(f / 8)) : 0;
    const lift = f >= 48 ? rd(15 * Math.pow(1 - (f - 47) / 13, 2)) : 0;
    for (let n = gone; n < 5; n++) {
      const y = 4 + n * 3 + lift, x = n % 2 ? 1 : 0;
      if (y > 16) continue;
      map(3 + x, y, [
        "jlllllliHH.",
        "jXXXXXXiGGG"
      ]);
    }
    if (f >= 40 && f < 48) rect(4, 17, 11, 2, f % 4 < 2 ? "c" : "a");
    part(() => { rect(2, 20, 15, 1, "A"); });
    part(() => { rect(17, 4, 4, 16, "y"); });
    const left = f >= 48 ? (f >= 54 ? 5 : 0) : 5 - gone;
    for (let n = 0; n < 5; n++) {
      const y = 5 + n * 3, on = n >= 5 - left;
      const low = left <= 1;
      rect(18, y, 2, 2, on ? (low ? "c" : "o") : "R");
      if (on) rect(18, y, 2, 1, low ? "d" : "p");
    }
    if (f >= 54) spark(12, 6, 2 - Math.floor((f - 54) / 3), "l");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ammo_magazine_8bit;
},
function(){
const stave_church_8bit = (() => {
  // 北欧の木造樽板教会　12fps・64コマ
  const S = 24, N = 64;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", k: "#ffcb3d", Y: "#ffe94a", V: "#7c4c34", f: "#7a4028", W: "#ffffff", U: "#553228", h: "#d89452", g: "#ab6434", e: "#4a2420", x: "#cfa6ff", T: "#34201e", B: "#d9dce8", t: "#a6dcff" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    const warm = f % 16 < 8 ? "k" : "Y";
    map(3, 2, [
      "........kk........",
      "........VV........",
      "........ff........",
      "......WWWWWW......",
      ".....VUUUUUUV.....",
      ".h....ffffff....h.",
      ".gg.WWWWWWWWWW.gg.",
      "..gVUeUUeUUeUUVg..",
      ".....fxxffxxf.....",
      "h..WWWWWWWWWWWW..h",
      "ggVUeUUeUUeUUeUVgg",
      ".VUUUUUUUUUUUUUUV.",
      "...ffffUggUffff...",
      "...fxxfggggfxxf...",
      "...fxxffTTffxxf...",
      "...ffffTffTffff...",
      "...UUUUTfkTUUUU...",
      ".BWWWWWWWWWWWWWWB.",
      "...BBBBBBBBBBBB..."
    ].map(row => row.split("x").join(warm)));
    for (let i = 0; i < 9; i++) {
      const x = [3, 5, 19, 17, 4, 20, 7, 18, 14][i] + rd(0.8 * sin(t * 2 + i));
      const y = 2 + ((i * 9) % 20 + Math.floor(f * 20 / 64)) % 20;
      front(() => px(x, y, i % 3 ? "W" : "t"));
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return stave_church_8bit;
},
function(){
const noborigama_8bit = (() => {
  // 登り窯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", g: "#ab6434", f: "#7a4028", y: "#3d3a52", z: "#6c6a86", V: "#7c4c34", A: "#a7a8c0", B: "#d9dce8", L: "#ecd09a", h: "#d89452", e: "#4a2420", a: "#6e1423", c: "#dc3a36", Z: "#ff8a2a", l: "#fff09a" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, cos = Math.cos, PI = Math.PI, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
      for (let x = Math.floor(cx - rx); x <= cx + rx + 1; x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) px(x, y, c);
      }
    }
  }
  function poly(pts, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
          const a = pts[i], b = pts[j];
          if ((a[1] > ly) !== (b[1] > ly) && lx < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) px(x, y, c);
      }
    }
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }

  function scene(f, t) {
    poly([[3, 21], [3, 18], [21, 10], [21, 21]], "g");
    for (const [x, y] of [[17, 15], [19, 18], [14, 18], [10, 19], [18, 13]]) px(x, y, "f");
    for (let x = 3; x < 21; x++) px(x, 20, x % 3 === 0 ? "y" : "z");
    part(() => {
      rect(17, 6, 3, 8, "f");
      rect(17, 6, 1, 8, "g");
      rect(16, 5, 5, 2, "V");
    });
    for (let i = 0; i < 3; i++) {
      const s = (f / 48 + i / 3) % 1;
      const x = 17 - s * 9, y = 3 - s * 0.6, r = 1 + sin(s * PI) * 0.9;
      part(() => { ell(x, y, r, r * 0.8, i ? "A" : "B"); });
    }
    const domes = [[12, 8, 2], [8, 11, 1], [3, 14, 0]];
    for (const [x, y, order] of domes) {
      const lv = 1 + cos(t - order * 1.6);
      const hot = lv > 1.4 ? 2 : lv > 0.6 ? 1 : 0;
      part(() => {
        map(x, y, [
          "..LL..",
          ".Lhhg.",
          "LheegV",
          "hgeegV",
          "hgeeVV",
          "ffeeff"
        ]);
      });
      const inner = ["a", "c", "Z"][hot], core = ["c", "Z", "l"][hot];
      rect(x + 2, y + 2, 2, 4, inner);
      rect(x + 2, y + 4, 2, 2, core);
      px(x + 2 + (Math.floor(f / 3) + order) % 2, y + 3, core);
      if (hot === 2) front(() => px(x + 2, y - 1 - Math.floor(f / 3) % 2, "Z"));
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return noborigama_8bit;
},
function(){
const roadside_market_8bit = (() => {
  // 道の駅の直売所　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#7a4028", e: "#4a2420", d: "#ff7058", c: "#dc3a36", b: "#a8202c", M: "#fff2cc", o: "#62ac45", W: "#ffffff", n: "#34793f", B: "#d9dce8", p: "#aedb5c", Z: "#ff8a2a", w: "#9a68dc", J: "#c9a46e", g: "#ab6434", h: "#d89452", A: "#a7a8c0", l: "#fff09a" };
  const under = new Array(S * S), base = new Array(S * S), over = new Array(S * S), tmp = new Array(S * S);
  const sin = Math.sin, rd = Math.round;
  let g = base;

  function px(x, y, c) {
    x = rd(x); y = rd(y);
    const m = g === base ? 2 : 1;
    if (x < m || y < m || x >= S - m || y >= S - m) return;
    g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function part(fn, edge) {
    const prev = g;
    tmp.fill("");
    g = tmp; fn(); g = prev;
    for (let i = S; i < S * S - S; i++) {
      if (!tmp[i] && prev[i] && (tmp[i - 1] || tmp[i + 1] || tmp[i - S] || tmp[i + S])) prev[i] = edge || "K";
    }
    for (let i = 0; i < S * S; i++) if (tmp[i]) prev[i] = tmp[i];
  }
  function front(fn) { const prev = g; g = over; fn(); g = prev; }
  function spark(x, y, r, c) {
    front(() => {
      for (let k = 1; k <= r; k++) {
        px(x - k, y, c); px(x + k, y, c); px(x, y - k, c); px(x, y + k, c);
      }
      px(x, y, "W");
    });
  }

  function scene(f, t) {
    part(() => {
      rect(9, 12, 11, 7, "f");
      rect(10, 12, 9, 4, "e");
    });
    part(() => {
      map(8, 3, [
        "......d......",
        ".....dcb.....",
        "....dcMcb....",
        "...dcMoMcb...",
        "..dcMMoMMcb..",
        ".dcMMMMMMMcb.",
        "dcccccccccccb"
      ]);
    });
    part(() => {
      for (let x = 8; x <= 20; x++) {
        const green = Math.floor((x - 8) / 2) % 2 === 0;
        rect(x, 10, 1, 2, green ? "o" : "W");
        if (x % 2 === 0) px(x, 12, green ? "n" : "B");
      }
    });
    map(10, 14, [
      "cp.Zp.wpc",
      "ccpZZpwwc"
    ]);
    rect(9, 16, 11, 2, "J");
    for (let x = 10; x < 20; x += 3) rect(x, 16, 1, 2, "g");
    rect(8, 18, 13, 1, "h");
    rect(9, 19, 1, 2, "f"); rect(19, 19, 1, 2, "f");
    part(() => {
      rect(3, 3, 1, 18, "A");
      for (let y = 4; y <= 16; y++) {
        const d = rd(sin(y * 0.6 - t * 2) * Math.min(1, (y - 3) / 5) * 0.6);
        for (let x = 4; x <= 6; x++) {
          let c = y === 5 || y === 15 ? "W" : "c";
          if (x >= 4 && x <= 5 && y >= 9 && y <= 11) c = y === 9 ? "n" : "M";
          px(x + (x > 4 ? d : 0), y, c);
        }
      }
    });
    const gl = [[11, 14], [14, 15], [16, 14], [18, 15]][Math.floor(f / 12)];
    if (f % 12 < 8) spark(gl[0], gl[1], f % 12 < 2 || f % 12 > 5 ? 0 : 1, "l");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = over[i] || base[i];
        if (!c && x > 0 && y > 0 && x < S - 1 && y < S - 1 && (base[i - 1] || base[i + 1] || base[i - S] || base[i + S])) c = "K";
        if (!c) c = under[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    under.fill(""); base.fill(""); over.fill("");
    g = base;
    const f = ((Math.floor(frame) % N) + N) % N;
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return roadside_market_8bit;
}
]);
