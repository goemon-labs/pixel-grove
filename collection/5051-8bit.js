window.pixelBatch("5051-8bit",[
function(){
const shachihoko_8bit = (() => {
  // 金の鯱　12fps・24コマ
  const S = 24, N = 24;
  const pal = { K: "#251728", m: "#8a4a0c", n: "#c8701c", o: "#f09820", p: "#ffd24a", q: "#fff2a0", A: "#3a3c52", D: "#9aa2c0", a: "#8a1226", W: "#ffffff" };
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
    const sway = Math.round(Math.sin(f * Math.PI / 12));
    // 天へ反る二股の尾びれ
    part(() => {
      art(["pp.....pp", "opp...ppo", ".opp.ppo."], 11 + sway, 2);
      art([".ooppppo.", "..ooppo..", "...ooo..."], 11, 5);
    });
    // 反り上がる胴と流れる鱗の光
    part(() => {
      for (let k = 0; k <= 24; k++) {
        const t = k / 24, u = 1 - t;
        const r = 1.3 + t * 1.3;
        ell(u * u * 15 + 2 * u * t * 23 + t * t * 12, u * u * 8 + 2 * u * t * 15 + t * t * 16, r, r,
          (nx, ny, x, y) => (x - y + 48 - f) % 12 < 2 ? "q" : (x + y * 2) % 4 === 0 ? "n" : "o");
      }
    });
    // 瓦の台
    part(() => {
      rect(3, 19, 17, 1, "D");
      for (let x = 3; x < 20; x++) put(x, 20, x % 3 === 2 ? "A" : "D");
    });
    // 虎の頭
    part(() => {
      art([
        ".nn....nn.",
        "naan..naan",
        "nppppppppn",
        "pmmppppmmp",
        "pWKppppKWp",
        "pKKpppppKp",
        "ppqqmmqqpp",
        "qqqqqqqqqq",
        "qaWaaaaWaq",
        ".qaWaaWaq.",
        "..qqqqqq.."
      ], 2, 8);
    });
    // ゆれる胸びれ
    part(() => { poly([[12, 14], [15.5, 13 + sway], [14.5, 16], [16, 18 + sway], [12, 18]], "p"); });
    if (f % 12 < 4) { fx(20, 8, "p"); if (f % 12 < 2) { fx(19, 8, "o"); fx(21, 8, "o"); fx(20, 7, "o"); fx(20, 9, "o"); } }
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
return shachihoko_8bit;
},
function(){
const menorah_8bit = (() => {
  // 七枝の燭台　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", m: "#8a4a0c", n: "#c8841a", o: "#f0ac24", p: "#ffd24a", q: "#fff2a0", v: "#fff6e6", t: "#d8c4a8", M: "#e8502a", O: "#ff9420", W: "#ffffff" };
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
    const p = (f + 30) % 48;
    // 腕と中央軸
    for (const r of [9, 6, 3]) {
      for (let k = 0; k <= 40; k++) {
        const a = Math.PI * k / 40;
        put(12 + r * Math.cos(a), 11 + r * 0.82 * Math.sin(a), r === 9 ? "o" : r === 6 ? "p" : "o");
      }
    }
    rect(12, 11, 1, 9, "p");
    rect(10, 20, 5, 1, "o");
    rect(8, 21, 9, 1, "n");
    put(12, 20, "q"); put(12, 16, "q");
    // 七つのろうそくと炎
    const xs = [12, 9, 15, 6, 18, 3, 21];
    const starts = [2, 8, 8, 14, 14, 20, 20];
    for (let i = 0; i < 7; i++) {
      const x = xs[i];
      rect(x, 8, 1, 2, "v");
      put(x, 10, "n");
      const age = p - starts[i];
      if (age >= 0 && p < 46) {
        const tall = age >= 2 && (f + i * 2) % 6 < 3;
        put(x, 7, "q");
        put(x, 6, "O");
        if (age >= 2) put(x, 5, tall ? "O" : "M");
        if (tall) put(x, 4, "M");
        if (age < 2) { fx(x - 1, 5, "p"); fx(x + 1, 5, "p"); fx(x, 4, "p"); }
      } else put(x, 7, "K");
    }
    if (f % 24 < 4) fx(10, 21, "q");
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
return menorah_8bit;
},
function(){
const himmeli_8bit = (() => {
  // 麦わらのヒンメリ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", s: "#7a4a12", t: "#b8761a", u: "#e8a828", q: "#fff2a0", r: "#c8243a", c: "#8a6a58" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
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
  // 縁取りしない光や粒
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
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
    const a = f * Math.PI / 48 + 0.35;
    const s = Math.round(Math.sin(f * Math.PI / 24));
    line(12, 2, 12, 3, "c");
    const octa = (cx, top, mid, bot, r, turn, bold) => {
      const q = [];
      for (let k = 0; k < 4; k++) {
        const t = turn + k * Math.PI / 2;
        q.push([cx + r * Math.cos(t), mid + r * 0.28 * Math.sin(t), Math.sin(t)]);
      }
      const edges = [];
      for (let k = 0; k < 4; k++) {
        const u = q[k], w = q[(k + 1) % 4];
        edges.push([[cx, top], u, u[2]], [u, [cx, bot], u[2]], [u, w, (u[2] + w[2]) / 2]);
      }
      edges.sort((m, n) => m[2] - n[2]);
      edges.forEach(([u, w, z], i) => {
        const front = z > -0.05;
        line(u[0], u[1], w[0], w[1], front ? (bold ? "t" : "u") : "s");
        if (front && bold) {
          const t = ((f + i * 7) % 16) / 16;
          put(u[0] + (w[0] - u[0]) * t, u[1] + (w[1] - u[1]) * t, "q");
        }
      });
      if (bold) for (const u of [[cx, top], [cx, bot], q[0], q[2]]) put(u[0], u[1], "r");
    };
    octa(12, 7, 10, 13, 3, -a * 2, false);
    octa(12, 3, 10, 16, 8, a, true);
    // 下がる飾り
    for (const k of [0, 2]) {
      const t = a + k * Math.PI / 2;
      const x = Math.round(12 + 8 * Math.cos(t)), y = Math.round(10 + 2.2 * Math.sin(t));
      put(x, y + 1, "c");
      art([".t.", "u.t", ".u."], x - 1 + (x < 4 || x > 20 ? 0 : s), y + 2);
    }
    art(["..t..", ".utt.", "u.r.t", ".utt.", "..r.."], 10 + s, 17);
    if (f % 16 < 4) { fx(12, 7, "q"); fx(11, 8, "q"); fx(13, 8, "q"); }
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
return himmeli_8bit;
},
function(){
const vibraphone_8bit = (() => {
  // ヴィブラフォン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", E: "#cfd8ea", D: "#99a6c4", C: "#68749a", B: "#454e70", j: "#fff2a0", y: "#ffd24a", n: "#c8841a", q: "#f8d060", r: "#d92a35", b: "#2c6ad8" };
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
    const order = [1, 4, 2, 5, 0, 3, 2, 4];
    const step = Math.floor(f / 6), t = f % 6;
    const hit = order[step % 8];
    // 脚と共鳴管と枠
    rect(3, 16, 1, 6, "C"); rect(20, 16, 1, 6, "C");
    rect(4, 21, 16, 1, "B");
    for (let i = 0; i < 6; i++) rect(4 + i * 3, 17, 2, 3 - Math.floor(i / 3), "n"), put(4 + i * 3, 17, "q");
    rect(3, 16, 18, 1, "D");
    // 音板
    for (let i = 0; i < 6; i++) {
      const x = 4 + i * 3, top = 10 + Math.floor(i / 2), glow = i === hit && t < 4;
      rect(x, top, 1, 16 - top, glow ? "j" : "W");
      rect(x + 1, top, 1, 16 - top, glow ? "y" : "D");
      put(x + 1, top + 1, glow ? "W" : "C");
    }
    // 撥
    for (let side = 0; side < 2; side++) {
      const mine = step % 2 === side;
      const now = order[(mine ? step : step + 1) % 8];
      const prev = order[(mine ? step + 6 : step + 7) % 8];
      const m = mine ? 1 : t / 5;
      const x = Math.round(4 + (prev + (now - prev) * m) * 3);
      const y = Math.round(10 + Math.floor((prev + (now - prev) * m) / 2) - 2 - (mine ? [0, 1, 2, 3, 3, 3][t] : [3, 4, 4, 3, 2, 1][t]));
      const hx = side ? 20 : 3, c = side ? "b" : "r";
      line(hx, 3, x + side, y, "n");
      rect(x, y, 2, 2, c);
      put(x, y, "W");
    }
    if (t < 2) {
      const x = 4 + hit * 3, y = 9 + Math.floor(hit / 2);
      fx(x - 1 - t, y - t, "y"); fx(x + 1 + t, y - t, "y");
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
return vibraphone_8bit;
},
function(){
const kora_harp_8bit = (() => {
  // 西アフリカのコラ　12fps・32コマ
  const S = 24, N = 32;
  const pal = { K: "#251728", a: "#4a2410", b: "#7a3c16", c: "#a85c22", d: "#d0893a", s: "#fff2c8", t: "#c08440", p: "#ffd24a", q: "#c8841a", v: "#8a7a78", r: "#c8243a" };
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
    const step = Math.floor(f / 4) % 8, t = f % 4;
    const order = [0, 3, 1, 4, 2, 5, 1, 3];
    // 持ち手
    part(() => { rect(5, 9, 1, 7, "c"); rect(5, 8, 2, 1, "d"); });
    part(() => { rect(18, 9, 1, 7, "b"); rect(17, 8, 2, 1, "c"); });
    // 瓢箪の胴
    part(() => {
      ell(11.5, 16, 7.3, 4.3, (nx, ny) => nx + ny > 0.6 ? "a" : nx + ny < -0.6 ? "d" : "c");
      ell(11.5, 15.4, 5.2, 2.8, "t");
      for (const x of [6, 8, 15, 17]) put(x, x === 8 || x === 15 ? 19 : 18, "p");
    });
    // 棹と駒
    part(() => {
      rect(11, 3, 2, 12, "b");
      rect(10, 2, 4, 2, "d");
      for (const y of [5, 8]) rect(11, y, 2, 1, "r");
    });
    part(() => { rect(11, 14, 2, 5, "a"); put(11, 14, "d"); });
    // 二列の弦（胴の外は灰、胴の上は生成り）
    const strings = [[10, 4, 7, 15], [10, 10, 9, 17], [13, 4, 16, 15], [13, 10, 14, 17]];
    strings.forEach(([x0, y0, x1, y1], i) => {
      const on = i === [0, 2, 1, 3][step % 4];
      const wob = on && t % 2 ? (i < 2 ? -1 : 1) : 0;
      const plot = (x, y) => fx(x, y, on ? "p" : g[y][x] && g[y][x] !== "K" ? "s" : "v");
      const mx = Math.round((x0 + x1) / 2) + wob, my = Math.round((y0 + y1) / 2);
      line(x0, y0, mx, my, "s", plot);
      line(mx, my, x1, y1, "s", plot);
    });
    // こぼれる金色の音の粒
    for (let k = 0; k < 4; k++) {
      const s = (step + 8 - k) % 8, age = k * 4 + t;
      const i = order[s], side = i < 3 ? -1 : 1;
      const x = 12 + side * Math.round(6 + age * 0.25), y = Math.round(3 + (i % 3) * 2 + age * 0.4);
      fx(x, y, "q");
      if (age < 9) { fx(x, y - 1, "p"); fx(x + side, y - 1, "q"); }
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
return kora_harp_8bit;
},
function(){
const duduk_8bit = (() => {
  // 杏の木笛ドゥドゥク　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#5a1c10", b: "#8e3418", c: "#c25a24", d: "#e8884a", m: "#8a5a10", p: "#ffd24a", s: "#f8e0a0", t: "#d8ac58", u: "#a87428", F: "#ffc8a8", G: "#e8906c", i: "#4a8ce8", h: "#8cc4ff", y: "#ff86a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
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
    // 管
    part(() => {
      for (let k = 0; k <= 12; k++) {
        put(6 + k, 6 + k, "c"); put(7 + k, 6 + k, "d"); put(6 + k, 7 + k, "b"); put(7 + k, 7 + k, k % 4 === 2 ? "b" : "c");
      }
      line(9, 7, 7, 9, "p"); line(18, 16, 16, 18, "p"); line(19, 17, 17, 19, "m");
      put(19, 20, "b"); put(20, 19, "c"); put(20, 20, "a");
    });
    // 葦の太い吹き口
    part(() => {
      poly([[2, 4], [4, 2], [8, 5], [8, 8], [5, 8]], (x, y) => x > y ? "s" : x < y ? "u" : "t");
      line(6, 8, 8, 6, "a");
    });
    // 順に塞がる指穴
    const step = Math.floor(f / 3) % 16;
    const closed = step <= 7 ? step : 15 - step;
    for (let k = 0; k < 4; k++) {
      const x = 9 + k * 2 + (k > 1 ? 1 : 0), y = x;
      if (k * 2 < closed) {
        part(() => { put(x, y, "F"); put(x - 1, y + 1, "F"); put(x - 2, y + 2, "G"); put(x - 1, y + 2, "G"); });
      } else put(x, y, "K");
    }
    // やわらかな音の波
    for (let w = 0; w < 2; w++) {
      const r = 3 + ((f + w * 12) % 24) * 0.3;
      const col = w ? "y" : "i";
      for (let k = -6; k <= 6; k++) {
        const an = -Math.PI / 4 + k * 0.1;
        const rr = r + ((k + Math.floor(f / 2)) % 4 === 0 ? 0.7 : 0);
        fx(12 + rr * Math.cos(an), 11 + rr * Math.sin(an), r > 7.5 ? "h" : col);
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
return duduk_8bit;
},
function(){
const slide_whistle_8bit = (() => {
  // スライドホイッスル　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#7a0e22", b: "#b01228", c: "#d92a35", e: "#ff8a74", W: "#ffffff", E: "#cfd8ea", D: "#99a6c4", C: "#68749a", p: "#ffd24a", n: "#c8841a", i: "#2c4ea8", j: "#5a86e8", r: "#c8243a", s: "#ff6a70", g: "#1e7a3c", h: "#52c46a" };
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
    const pull = (1 - Math.cos(f / 48 * Math.PI * 4)) / 2;
    const end = 17 + Math.round(pull * 3);
    // 引き棒と輪
    part(() => {
      rect(14, 16, end - 13, 1, "W");
      rect(14, 17, end - 13, 1, "D");
      art([".E.", "E.D", "E.D", "E.D", ".C."], end - 1, 14);
    });
    // 赤い筒
    part(() => {
      rect(5, 14, 10, 1, "e"); rect(5, 15, 10, 2, "c"); rect(5, 17, 10, 1, "b"); rect(5, 18, 10, 1, "a");
    });
    part(() => { rect(14, 13, 2, 7, "E"); rect(14, 13, 2, 1, "W"); rect(15, 14, 1, 6, "D"); });
    part(() => { rect(9, 14, 1, 5, "p"); rect(10, 14, 1, 5, "n"); });
    // 歌口
    part(() => { art([".E", "EE", "DD", "DD", "CD", ".C"], 3, 14); });
    put(7, 14, "K"); put(8, 14, "K");
    // 引くと下がり押すと上がる音符
    const ny = 3 + Math.round(pull * 4);
    const note = (x, y, lo, hi) => part(() => {
      art([".##", ".#+", ".#.", "+#.", "##."].map((r) => r.replace(/#/g, lo).replace(/\+/g, hi)), x, y);
    });
    note(4, ny, "i", "j");
    note(10, ny - 1 + Math.round(Math.sin(f * Math.PI / 6)), "r", "s");
    note(17, ny, "g", "h");
    if (f % 12 < 4) fx(6, 15, "W");
    const d = f % 12;
    if (d < 8) fx(3 + Math.floor(d / 4), 12 - Math.floor(d / 2), "j");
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
return slide_whistle_8bit;
},
function(){
const tippe_top_8bit = (() => {
  // 逆立ちゴマ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#8a0e26", b: "#c81830", c: "#f04040", d: "#ff8a7a", s: "#8890b0", t: "#c4cce0", W: "#ffffff", n: "#c8841a", o: "#f0ac24", p: "#ffe070", i: "#5a86e8", B: "#5a5672" };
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
    const ease = (x) => x * x * (3 - 2 * x);
    let k;
    if (f < 12) k = 0;
    else if (f < 22) k = ease((f - 12) / 10);
    else if (f < 36) k = 1;
    else if (f < 46) k = 1 - ease((f - 36) / 10);
    else k = 0;
    const th = k * Math.PI;
    const wob = (k === 0 || k === 1) ? Math.sin(f * Math.PI / 3) * 0.09 : 0;
    const ax = Math.sin(th + wob), ay = -Math.cos(th + wob);
    const cx = 12, cy = Math.round(14 - 3 * k - Math.sin(th));
    // 影
    rect(k > 0.5 ? 10 : 8, 21, k > 0.5 ? 5 : 9, 1, "B");
    // 軸
    part(() => {
      for (let d = 3; d <= 9; d++) {
        const x = cx + ax * d, y = cy + ay * d;
        put(x, y, "o"); put(x - Math.abs(ay), y - Math.abs(ax), "p"); put(x + Math.abs(ay), y + Math.abs(ax), "n");
      }
    });
    // 赤白の丸い胴
    part(() => {
      ell(cx, cy, 6.6, 6.4, (nx, ny, x, y) => {
        const dx = x - cx, dy = y - cy;
        const u = dx * ax + dy * ay, v = dx * -ay + dy * ax;
        if (u > 4.2) return "";
        const red = u > 2.6 ? true : u > 0.6 ? false : u > -2.4 ? true : u > -4.4 ? (((Math.floor((v + 12 + f * 0.75) / 3)) % 2) === 0) : false;
        const light = nx + ny;
        if (red) return light < -0.75 ? "d" : light > 0.85 ? "a" : light > 0.25 ? "b" : "c";
        return light > 0.85 ? "s" : light > 0.25 ? "t" : "W";
      });
      put(cx - 3, cy - 3, "W"); put(cx - 4, cy - 2, "W");
    });
    // 回転の筋
    const spin = f * Math.PI / 8;
    for (let s = 0; s < 2; s++) {
      for (let j = 0; j < 5; j++) {
        const a = spin + s * Math.PI + j * 0.16;
        const x = cx + 9.6 * Math.cos(a), y = cy + 2 + 3.5 * Math.sin(a);
        if (Math.hypot(x - cx, y - cy) > 7.6) fx(x, y, "i");
      }
    }
    if (f >= 24 && f < 30) { fx(19, 5, "p"); fx(18, 5, "o"); fx(20, 5, "o"); fx(19, 4, "o"); fx(19, 6, "o"); }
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
return tippe_top_8bit;
},
function(){
const karakuri_tea_doll_8bit = (() => {
  // 茶運びからくり人形　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", A: "#2a2440", C: "#655a88", S: "#ffdcc0", s: "#e8a888", y: "#ff9a9a", b: "#a81430", c: "#e03440", d: "#ff7060", p: "#ffd24a", h: "#3a62c0", i: "#6a9ae8", g: "#284488", W: "#ffffff", E: "#c4cce0", H: "#2e9a4c", J: "#8ade7a", w: "#7a3c16", x: "#b86c28" };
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
    const half = f % 24;
    mirror = f >= 24;
    const walking = half < 16;
    const x = walking && half < 8 ? 0 : 1;
    const bow = walking ? 0 : [0, 1, 2, 2, 2, 2, 1, 0][half - 16];
    const stp = walking ? [0, 1, 0, -1][Math.floor(half / 2) % 4] : 0;
    const bob = walking && half % 4 >= 2 ? 1 : 0;
    const ox = 7 + x;
    // 足
    part(() => { rect(ox - 3 - stp, 21, 3, 1, "W"); rect(ox + 2 + stp, 21, 3, 1, "W"); });
    // 袴
    part(() => {
      poly([[ox - 3, 16], [ox + 4, 16], [ox + 6, 21], [ox - 4, 21]], (px) => (px - ox + 20) % 3 === 0 ? "g" : px < ox ? "i" : "h");
    });
    const by = Math.floor(bow / 2);
    // 着物と帯
    part(() => {
      rect(ox - 3 + by, 12 + bob + by, 7, 4, "c");
      rect(ox - 3 + by, 12 + bob + by, 2, 4, "d");
      put(ox + by, 12 + bob + by, "W");
      rect(ox - 3 + by, 16, 7, 1, "p");
    });
    // 頭
    const hx = ox - 4 + bow, hy = 3 + bob + Math.min(1, bow);
    part(() => {
      art([
        "...AA....",
        "..AccA...",
        ".AAAAAAA.",
        "AACAAAAAA",
        "AAAASSSAS",
        "AASSSSSSS",
        "AASSKSSKS",
        "AASSKSSKS",
        "AASySSSyS",
        ".AsSSccS."
      ], hx, hy);
      if (!walking && bow >= 2) { put(hx + 4, hy + 6, "S"); put(hx + 7, hy + 6, "S"); }
    });
    // 腕と盆と茶碗
    const ty = 15 + bob + by;
    part(() => { rect(ox + 1 + by, ty - 2, 4, 2, "c"); put(ox + 5 + by, ty - 1, "S"); });
    part(() => { rect(ox + 4 + by, ty, 8, 1, "x"); rect(ox + 4 + by, ty + 1, 8, 1, "w"); });
    part(() => { rect(ox + 7 + by, ty - 4, 5, 1, "J"); rect(ox + 7 + by, ty - 3, 5, 2, "H"); rect(ox + 8 + by, ty - 1, 3, 1, "H"); put(ox + 7 + by, ty - 3, "J"); });
    // 湯気
    for (let k = 0; k < 3; k++) {
      if ((k + Math.floor(f / 2)) % 4 < 3) fx(ox + 9 + by + ((k + Math.floor(f / 3)) % 2), ty - 6 - k, "E");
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
return karakuri_tea_doll_8bit;
},
function(){
const sarubobo_8bit = (() => {
  // さるぼぼ人形　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#7a0e22", b: "#b01228", c: "#e02c34", d: "#ff6a58", A: "#3a3050", C: "#72609a", p: "#ffd24a", n: "#c8841a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [], mirror = false;
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y][x] = c;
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
    const yaw = f * Math.PI * 2 / 48;
    const c = Math.cos(yaw), s = Math.sin(yaw);
    const front = c > -0.05;
    const wd = 0.65 + 0.35 * Math.abs(c);
    const ox = 12 + Math.round(Math.sin(f * Math.PI / 12));
    // 横幅を縮めながら描いて回転を表す
    const turn = (rows, y, k, dx = 0) => {
      const half = (rows[0].length - 1) / 2;
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(Math.round(ox + dx + (i - half) * k), y + j, row[i]);
      });
    };
    // 紐
    line(12, 2, ox, 4, "n");
    put(12, 2, "p");
    // 手足と胴
    part(() => {
      turn([
        "dd...........cc",
        "dddc.......cccc",
        ".ddccc...ccccc.",
        "...dccccccccb..",
        "....dcccccbb...",
        "....dcccccbb...",
        "....dcccccbb...",
        "...dccc.cccbb..",
        "..dccc...cbbb..",
        "..ddc.....bbb.."
      ], 10, wd);
    });
    // 腹掛け／背中の結び
    if (front) part(() => turn(["AAAAAAA", "CAApAAA", ".CApAA.", "..AAA..", "...A..."], 12, wd, Math.round(s * 2)));
    else {
      line(Math.round(ox - 3 * wd), 13, Math.round(ox + 3 * wd), 13, "A");
      part(() => turn(["CA.AA", ".ACA.", ".A.A.", "A...A"], 13, 1, -Math.round(s * 2)));
    }
    // 顔のない頭と黒い頭巾
    part(() => {
      turn(front ? [
        "..AAAAA..",
        ".ACCAAAA.",
        "ACdddccAA",
        "AdddccccA",
        "AdcccccbA",
        ".AcccccA.",
        "..AbbbA.."
      ] : [
        "..AAAAA..",
        ".ACCAAAA.",
        "ACCAAAAAA",
        "ACAAAAAAA",
        "AAAAAAAAA",
        ".AAAAAAA.",
        "..cbbbc.."
      ], 4, 0.8 + 0.2 * Math.abs(c));
    });
    if (f % 24 < 5) { fx(4, 5, "p"); if (f % 24 < 3) { fx(3, 5, "n"); fx(5, 5, "n"); fx(4, 4, "n"); fx(4, 6, "n"); } }
    if ((f + 12) % 24 < 5) { fx(19, 6, "p"); fx(18, 6, "n"); fx(20, 6, "n"); fx(19, 5, "n"); fx(19, 7, "n"); }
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
return sarubobo_8bit;
}
]);
