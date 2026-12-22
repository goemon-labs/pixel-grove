window.pixelBatch("3161-8bit",[
function(){
const school_rooftop_8bit = (() => {
  // 学校の屋上　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#2c7ad8", "b":"#4a9af0", "c":"#78baf8", "d":"#a8d8ff", "e":"#d4eeff", "p":"#ffffff", "q":"#e8f0fa", "r":"#c4d4ea", "s":"#9fb4d4", "m":"#6a7488", "n":"#8a94a8", "o":"#aab4c4", "h":"#c8d0dc", "l":"#5a6478", "v":"#7a8aa8", "w":"#98a8c4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 空
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) put(x, y, "edcbba"[Math.min(5, Math.floor((y - 2) / 3))]);
    // 遠くの街
    for (const [x, y, w] of [[3, 13, 3], [6, 11, 3], [9, 14, 3], [12, 12, 3], [15, 13, 3], [18, 12, 2]]) {
      rect(x, y, w, 6, "w"); rect(x + w - 1, y, 1, 6, "v");
      for (let yy = y + 1; yy < 17; yy += 2) put(x, yy, "r");
    }
    // 入道雲
    const cloud = (cx, cy) => {
      for (const [dx, dy, rx, ry] of [[0, 0, 4.2, 3], [-3, 2, 3, 2.2], [3.5, 2, 3.2, 2.2], [-1, -3, 3, 2.4], [2, -2, 2.6, 2], [0, 3, 6, 1.6]]) {
        ell(cx + dx, cy + dy, rx, ry, (nx, ny, x, y) => { const v = -0.4 * (x - cx) - 0.6 * (y - cy); return v > 1.2 ? "p" : v > -1 ? "q" : v > -2.4 ? "r" : "s"; });
      }
    };
    const cx = Math.round(22 * t);
    cloud(cx + 4, 8); cloud(cx + 4 - 22, 8); cloud(cx + 4 + 22, 8);
    // 屋上の床
    rect(2, 17, 18, 3, (x, y) => (y === 17 ? "h" : y === 18 ? "n" : "m"));
    // 丸い枠の外を消す
    for (const [x, y] of [[2, 2], [19, 2], [2, 19], [19, 19]]) clr(x, y);
    for (let y = 2; y <= 19; y++) { for (let x = 0; x < 2; x++) clr(x, y); for (let x = 20; x < S; x++) clr(x, y); }
    // 金網フェンス
    const pos = -4 + 30 * t;
    for (let y = 4; y <= 17; y++) for (let x = 3; x <= 18; x++) {
      const u = (x + y) % 7, w = ((x - y) % 7 + 7) % 7;
      if (u !== 0 && w !== 0) continue;
      const dl = x + y * 0.8 - pos;
      put(x, y, Math.abs(dl) < 1.4 ? "p" : Math.abs(dl) < 3 ? "o" : "m");
    }
    rect(2, 2, 18, 2, "n"); rect(2, 2, 18, 1, "h"); put(2, 2, ""); put(19, 2, "");
    rect(2, 17, 18, 2, "n"); rect(2, 17, 18, 1, "o");
    rect(2, 4, 2, 13, "o"); rect(18, 4, 2, 13, "n"); rect(2, 4, 1, 13, "h");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return school_rooftop_8bit;
},
function(){
const classroom_window_8bit = (() => {
  // 教室の窓辺　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#8a5a26", "b":"#b88040", "c":"#dca458", "d":"#f3c87a", "e":"#fff0b4", "s":"#3a96e8", "t":"#6ab4f4", "u":"#a4d6ff", "v":"#d4ecff", "p":"#ffffff", "q":"#eef4ff", "r":"#cfdcf0", "i":"#a8b8d8", "j":"#8090b8", "m":"#7a828e", "n":"#b4bcc8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 窓枠
    rect(2, 2, 18, 18, (x, y) => (x === 2 || y === 2 ? "d" : x === 19 || y === 19 ? "a" : "c"));
    // 空
    for (let y = 4; y <= 16; y++) for (let x = 4; x <= 17; x++) put(x, y, y < 7 ? "u" : y < 12 ? "t" : "s");
    for (const [x, y] of [[9, 6], [10, 6], [11, 6], [10, 5], [9, 7], [10, 7], [11, 7], [12, 7], [8, 7], [14, 13], [15, 13], [13, 14], [14, 14]]) put(x, y, y < 8 ? "p" : "q");
    // 桟
    rect(10, 4, 2, 13, "d"); rect(11, 4, 1, 13, "c"); rect(4, 11, 14, 1, "d");
    // カーテンレール
    rect(3, 3, 16, 1, "n"); rect(3, 3, 16, 1, (x) => (x % 3 === 0 ? "m" : "n"));
    // カーテン
    const curtain = (side, amp, p2) => {
      for (let y = 4; y <= 16; y++) {
        const u = (y - 4) / 12;
        const wid = Math.max(2, Math.round(2 + 2 * u + amp * Math.sin(Math.PI * Math.pow(u, 0.9)) * (0.35 + 0.65 * u)));
        for (let d = 0; d < wid; d++) {
          const v = 0.5 + 0.5 * Math.sin(d * 1.5 + 1.6 * Math.sin(p2 + y * 0.35));
          let c = v > 0.62 ? "p" : v > 0.3 ? "q" : "r";
          if (d === wid - 1) c = "i";
          put(side < 0 ? 4 + d : 17 - d, y, c);
        }
      }
    };
    curtain(-1, 2.2 + 1.8 * Math.sin(ph), ph);
    curtain(1, 1.2 + 1.0 * Math.sin(ph + 2), ph + 2);
    // 窓台
    rect(2, 17, 18, 3, (x, y) => (y === 17 ? "e" : y === 18 ? "d" : "b"));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return classroom_window_8bit;
},
function(){
const student_bag_8bit = (() => {
  // 学生鞄　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#101c3c", "b":"#1a2c5c", "c":"#2a4486", "d":"#3e62b0", "e":"#6e92d8", "m":"#5e6672", "n":"#8a94a2", "o":"#b4bcc8", "q":"#dce2ea", "y":"#ffc82c", "z":"#fff08a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 長い持ち手
    [6, 13].forEach((cx, k) => {
      const x0 = cx + Math.round(0.9 * Math.sin(ph + k * 0.8));
      for (let y = 1; y <= 11; y++) for (let x = x0 - 4; x <= x0 + 4; x++) {
        const o = ((x - x0) / 3) ** 2 + ((y - 6.5) / 5) ** 2, n = ((x - x0) / 1.7) ** 2 + ((y - 6.5) / 3.6) ** 2;
        if (o <= 1 && n > 1) put(x, y, x < x0 ? "o" : x > x0 ? "m" : "n");
      }
    });
    // 本体
    for (let y = 8; y <= 18; y++) for (let x = 2; x <= 17; x++) {
      if ((y === 8 || y === 18) && (x === 2 || x === 17)) continue;
      put(x, y, y <= 9 ? (x < 5 ? "e" : "d") : y >= 17 ? "a" : x < 4 ? "d" : x > 14 ? "b" : "c");
    }
    rect(3, 10, 14, 1, "n"); rect(3, 11, 14, 1, "a");
    // 前ポケット
    rect(4, 12, 11, 5, "b"); rect(4, 12, 11, 1, "d"); rect(4, 16, 11, 1, "a");
    rect(8, 13, 3, 1, "q"); rect(9, 14, 1, 2, "n");
    // 黄色い星チャーム
    const a = 0.4 * Math.sin(ph);
    const tx = 17 + Math.round(3.4 * Math.sin(a)), ty = 11 + Math.round(3.4 * Math.cos(a));
    put(17, 10, "n"); put(17, 11, "n");
    art(tx - 1, ty, [".y.", "yzy", ".y."]);
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return student_bag_8bit;
},
function(){
const indoor_shoes_8bit = (() => {
  // 上履き　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#8a96b4", "b":"#b4bfd6", "c":"#d8e0ee", "d":"#f0f4fa", "e":"#ffffff", "m":"#1c4aa8", "n":"#2e72d8", "o":"#5aa0f4" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const shoe = (x0, y0, lift) => {
      const rows = [
        "..cdd........",
        ".cdeedd......",
        ".cdenod......",
        "cdeenoeedd...",
        "cdeenoeeeedd.",
        "deeenoeeeeeed",
        "cccccccccccca",
        ".bbbbbbbbbba."
      ];
      rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x0 + i, y0 + j - (i > 5 ? Math.round(lift * (i - 5) / 7) : 0), r[i]); });
    };
    shoe(6, 3, 0);
    shoe(2, 11, 2 * bump(t, 0.12, 0.55));
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return indoor_shoes_8bit;
},
function(){
const gakuran_uniform_8bit = (() => {
  // 学ラン　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#0a0a12", "b":"#16161f", "c":"#252532", "d":"#3a3a4c", "e":"#56566e", "m":"#a47810", "n":"#d8a424", "o":"#ffd24a", "p":"#fff2a0", "w":"#f4f6fa", "x":"#c8d0e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sw = 1.4 * Math.sin(ph), sa = 0.9 * Math.sin(ph + 0.6);
    // 袖
    for (const sd of [-1, 1]) {
      for (let y = 6; y <= 17; y++) {
        const off = Math.round(sa * sd * (y - 6) / 11);
        for (let d = 0; d < 3; d++) put((sd < 0 ? 3 + d : 18 - d) + off, y, d === 0 ? (sd < 0 ? "e" : "b") : d === 1 ? "d" : "c");
      }
      const o2 = Math.round(sa * sd);
      put((sd < 0 ? 3 : 16) + o2, 17, "n"); put((sd < 0 ? 4 : 17) + o2, 17, "n"); put((sd < 0 ? 5 : 18) + o2, 17, "n");
    }
    // 身頃
    for (let y = 4; y <= 19; y++) {
      const off = y >= 14 ? Math.round(sw * (y - 13) / 6) : 0;
      for (let x = 6; x <= 15; x++) {
        if (y === 4 && (x < 7 || x > 14)) continue;
        put(x + off, y, x < 7 ? "d" : x < 9 ? "c" : x > 13 ? "a" : "b");
      }
    }
    // 詰襟
    rect(8, 2, 6, 3, "x"); rect(8, 2, 6, 1, "w"); rect(8, 4, 6, 1, "e"); put(10, 4, "a"); put(11, 4, "a");
    // 金ボタン
    for (let k = 0; k < 5; k++) {
      const by = 6 + k * 3 - (k === 4 ? 1 : 0);
      const act = bump(t, 0.05 + k * 0.15, 0.3 + k * 0.15);
      const off = by >= 14 ? Math.round(sw * (by - 13) / 6) : 0;
      put(10 + off, by, act > 0.5 ? "p" : "o"); put(11 + off, by, act > 0.5 ? "o" : "n");
      put(10 + off, by + 1, act > 0.5 ? "o" : "n"); put(11 + off, by + 1, "m");
      if (act > 0.75) { dot(13 + off, by - 1, "p"); dot(8 + off, by + 2, "p"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return gakuran_uniform_8bit;
},
function(){
const gym_uniform_8bit = (() => {
  // 体操服　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#8a94b4", "b":"#b4bfd8", "c":"#d6def0", "d":"#eef2fa", "e":"#ffffff", "m":"#0c1236", "n":"#16225a", "o":"#22368a", "p":"#3a56b8", "q":"#a8b4e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sw = Math.round(1.1 * Math.sin(ph)), sw2 = Math.round(1.1 * Math.sin(ph + 1.3));
    const pos = 4 + 24 * t;
    // 半ズボン
    for (let y = 13; y <= 18; y++) {
      const off = y >= 16 ? sw2 : 0;
      for (let x = 6; x <= 15; x++) {
        if (y >= 16 && (x === 10 || x === 11)) continue;
        put(x + off, y, y === 13 ? "p" : x < 8 ? "p" : x > 13 ? "m" : "o");
      }
    }
    rect(10, 13, 2, 3, "m");
    // 白いシャツ
    for (let y = 4; y <= 12; y++) {
      const off = y >= 11 ? sw : 0;
      for (let x = 6; x <= 15; x++) {
        const dl = x + y * 0.7 - pos;
        put(x + off, y, Math.abs(dl) < 1.2 ? "e" : x < 8 ? "d" : x > 13 ? "b" : "c");
      }
    }
    // 袖と紺のライン
    for (const sd of [-1, 1]) for (let y = 4; y <= 8; y++) for (let d = 0; d < 3; d++) {
      const x = sd < 0 ? 3 + d : 18 - d;
      const dl = x + y * 0.7 - pos;
      put(x, y, y >= 7 ? "n" : Math.abs(dl) < 1.2 ? "e" : d === 0 ? (sd < 0 ? "d" : "a") : "c");
    }
    // 紺の丸首
    rect(8, 2, 6, 1, "n"); rect(7, 3, 8, 1, "o"); rect(9, 4, 4, 1, "n"); put(10, 5, "o"); put(11, 5, "o");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return gym_uniform_8bit;
},
function(){
const red_white_cap_8bit = (() => {
  // 紅白帽　12fps・36コマ
  const S = 22, N = 36;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6e0e1c", "b":"#a41428", "c":"#d42438", "d":"#f04456", "e":"#ff8a90", "m":"#98a0b8", "n":"#c4cadc", "o":"#e4e8f4", "p":"#f8faff", "q":"#ffffff", "s":"#6a7290" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // 帽子の元絵（左が後ろ、右がつば）
    const W = 18, H = 13, bl = 7;
    const base = Array.from({ length: H }, () => new Array(W).fill(""));
    const set = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) base[y][x] = c; };
    for (let y = 6; y <= 10; y++) for (let x = 6; x <= 17; x++) {
      const nx = (x - 12) / 5.8, ny = (y - 8.3) / 1.7;
      if (nx * nx + ny * ny <= 1) set(x, y, ny > 0.2 ? "a" : "b");
    }
    for (let y = 1; y <= 7; y++) for (let x = 1; x <= 14; x++) {
      const nx = (x - 7.5) / 7, ny = (y - 7.5) / 6.2;
      if (nx * nx + ny * ny > 1) continue;
      const v = -0.5 * nx - 0.6 * ny + 0.55 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      set(x, y, "abcde"[Math.max(0, Math.min(4, Math.floor(v * 4.4)))]);
    }
    set(7, 1, "d"); set(8, 1, "d");
    for (let k = 0; k < 4; k++) { set(1, 8 + k, "p"); set(14, 8 + k, "p"); }
    const u = t < 0.1 ? 0 : t > 0.82 ? 1 : (t - 0.1) / 0.72;
    const s = u * u * (3 - 2 * u);
    let sy = Math.cos(s * Math.PI * 2);
    const lift = Math.round(3 * Math.sin(Math.PI * s));
    const yc = 10 - lift;
    const white = sy < 0;
    if (Math.abs(sy) < 0.2) sy = sy < 0 ? -0.2 : 0.2;
    const map = { a: "m", b: "s", c: "n", d: "o", e: "q" };
    for (let y = 0; y < S; y++) for (let x = 2; x < 2 + W; x++) {
      const ys = Math.round(bl + (y - yc) / sy);
      if (ys < 0 || ys >= H) continue;
      const c = base[ys][x - 2];
      if (c) put(x, y, white && map[c] ? map[c] : c);
    }
    if (Math.abs(Math.cos(s * Math.PI * 2)) > 0.6) dot(6, yc - 4 * (sy > 0 ? 1 : -1), "q");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return red_white_cap_8bit;
},
function(){
const school_teacher_8bit = (() => {
  // 学校の先生　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#101a48", "b":"#1c2c6c", "c":"#2c448e", "d":"#4468b8", "h":"#4a2e18", "i":"#6a4426", "j":"#8e6236", "s":"#e6a888", "t":"#f6c8a8", "u":"#ffe0c8", "x":"#ff9a8a", "w":"#f6f8ff", "y":"#c8d0e4", "g":"#6a6e7e", "r":"#3a68c8", "m":"#2a2a3a", "n":"#7a4a1a", "v":"#b8803a", "o":"#d4a050" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const tap = bump(t, 0.1, 0.3) + bump(t, 0.36, 0.56);
    const blink = f === 18;
    // 体（紺のジャケット）
    for (let y = 12; y <= 19; y++) for (let x = 5; x <= 15; x++) put(x, y, x < 7 ? "d" : x > 13 ? "a" : x < 9 ? "c" : "b");
    for (const [x, y] of [[9, 12], [10, 12], [11, 12], [9, 13], [10, 13], [11, 13], [10, 14], [10, 15]]) put(x, y, "w");
    put(10, 13, "r"); put(10, 14, "r"); put(10, 15, "r");
    put(8, 12, "a"); put(9, 14, "a"); put(9, 15, "a"); put(12, 12, "a"); put(11, 14, "a"); put(11, 15, "a");
    // 左腕
    rect(3, 13, 2, 5, "c"); put(3, 13, "d"); put(3, 18, "u"); put(4, 18, "u");
    // 右腕と手
    rect(15, 13, 2, 3, "c"); rect(15, 11, 2, 2, "u");
    // 首
    rect(9, 10, 3, 2, "s");
    // 頭（髪→顔）
    ell(10, 6.5, 5.6, 5, (nx, ny) => (ny < -0.4 ? "j" : ny < 0.2 ? "i" : "h"));
    ell(10, 8.4, 4.4, 3.6, (nx, ny) => (nx > 0.55 ? "s" : "t"));
    for (const x of [5, 15]) put(x, 8, "s");
    for (const x of [8, 9, 10, 11]) put(x, 4, "i");
    put(9, 3, "j"); put(8, 3, "j");
    // 眼鏡と目
    for (const ex of [8, 12]) {
      if (blink) { rect(ex - 1, 8, 3, 1, "m"); continue; }
      for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) put(ex + dx, 8 + dy, "g");
      put(ex, 8, "m");
    }
    put(10, 8, "g");
    put(6, 10, "x"); put(14, 10, "x");
    put(9, 10, "n"); put(10, 11, "n"); put(11, 10, "n");
    // 指示棒
    const th = (12 + 20 * tap) * Math.PI / 180;
    line(16, 11, 16 + 6 * Math.sin(th), 11 - 6 * Math.cos(th), "o");
    put(16, 11, "v");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return school_teacher_8bit;
},
function(){
const kyushoku_tray_8bit = (() => {
  // 給食のトレイ　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6a7284", "b":"#9aa2b4", "c":"#c4cad8", "d":"#e4e8f2", "e":"#ffffff", "m":"#7a4410", "n":"#a86a1c", "o":"#d49436", "p":"#f4c25a", "q":"#ffe8a0", "w":"#e8ecf6", "x":"#cdd4e4", "z":"#fff0c8", "y":"#fff8e8", "r":"#e87a20", "t":"#58b04a", "i":"#3a6ec8", "j":"#78a8f0", "k":"#f6f8ff", "l":"#b8c4e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    // トレイ
    rect(2, 10, 18, 9, "d");
    rect(4, 12, 14, 5, "b"); rect(4, 12, 14, 1, "a");
    rect(2, 17, 18, 1, "c"); rect(2, 18, 18, 1, "a");
    // 牛乳パック
    rect(15, 7, 4, 7, "k"); rect(17, 7, 2, 7, "l");
    rect(16, 5, 2, 2, "w"); rect(15, 6, 4, 1, "w");
    rect(15, 9, 4, 2, "j"); rect(17, 10, 2, 1, "i"); put(16, 9, "k");
    // コッペパン
    ell(6, 13.5, 3.9, 2.7, (nx, ny) => "mnopq"[Math.max(0, Math.min(4, Math.floor((0.55 - 0.45 * nx - 0.6 * ny) * 4.5)))]);
    for (let x = 3; x <= 9; x++) put(x, 13, "n");
    // シチューの器
    ell(11.5, 14.5, 4.4, 3.3, "a"); ell(11.5, 13, 4.5, 1.9, "a");
    for (let y = 13; y <= 16; y++) for (let x = 8; x <= 15; x++) {
      const nx = (x - 11.5) / 3.7, ny = (y - 13) / 3.4;
      if (nx * nx + ny * ny <= 1) put(x, y, x < 10 ? "e" : x > 13 ? "c" : y > 15 ? "x" : "d");
    }
    ell(11.5, 13, 3.8, 1.4, "e"); ell(11.5, 13.2, 2.9, 0.9, "z");
    put(10, 13, "r"); put(12, 13, "t"); put(11, 12, "r");
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = (t + k / 3) % 1;
      const x = 9 + k * 2 + Math.round(1.2 * Math.sin(u * 6.28 + k * 2)), y = 11 - Math.round(u * 9);
      if (u < 0.92) { dot(x, y, u < 0.6 ? "e" : "w"); dot(x - 1, y, "w"); dot(x + 1, y, "w"); dot(x, y - 1, "w"); dot(x, y + 1, "w"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return kyushoku_tray_8bit;
},
function(){
const agepan_bread_8bit = (() => {
  // きなこ揚げパン　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6a3a10", "b":"#94581c", "c":"#bc7e2c", "d":"#dca448", "e":"#f4c870", "p":"#fff0b4", "q":"#ffffff", "m":"#4a2808", "n":"#e8c288" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function clr(x, y) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = "";
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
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
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字で描くドット絵（. は透明）
  function art(x, y, rows) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, r[i]); });
  }
  function bump(t, a, b) {
    if (t <= a || t >= b) return 0;
    const s = Math.sin(Math.PI * (t - a) / (b - a));
    return s * s;
  }
  // 行ごとに横ずらし
  function shearRows(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  // 列ごとに縦ずらし
  function shearCols(xa, xb, fn) {
    for (let x = xa; x <= xb; x++) {
      const d = fn(x);
      if (!d) continue;
      const col = new Array(S).fill("");
      for (let y = 0; y < S; y++) if (g[y][x] && y + d >= 0 && y + d < S) col[y + d] = g[y][x];
      for (let y = 0; y < S; y++) g[y][x] = col[y];
    }
  }
  // 輪郭の外に載せる点（湯気・きらめきなど）
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      dot(x - k, y, cc); dot(x + k, y, cc); dot(x, y - k, cc); dot(x, y + k, cc);
    }
  }
  function puff(cx, cy, r, c) {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + 0.5) dot(cx + x, cy + y, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = OL;
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = f / N, ph = t * Math.PI * 2;
    const sq = Math.sin(ph);
    const rx = 9.2 + 0.5 * sq, ry = 4.4 - 0.4 * sq, by = -Math.round(0.5 + 0.5 * sq);
    const ang = -0.32, ca = Math.cos(ang), sa = Math.sin(ang);
    const cx = 10.5, cy = 11 + by;
    const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000; };
    for (let y = 2; y < 20; y++) for (let x = 2; x < 20; x++) {
      const dx = x - cx, dy = y - cy;
      const xl = dx * ca + dy * sa, yl = -dx * sa + dy * ca;
      const nx = xl / rx, ny = yl / ry;
      if (nx * nx + ny * ny > 1) continue;
      const v = 0.55 - 0.5 * ny - 0.15 * nx;
      let c = "abcdee"[Math.max(0, Math.min(5, Math.floor(v * 6)))];
      if (Math.abs(yl + 0.4) < 0.55 && Math.abs(nx) < 0.78) c = "b";
      else { const h = hs(x, y); if (h < 0.1) c = "p"; else if (h < 0.2) c = "e"; else if (h > 0.93) c = "b"; }
      put(x, y, c);
    }
    // こぼれたきなこ
    for (const [x, y] of [[4, 18], [7, 19], [14, 19], [17, 18]]) put(x, y, "n");
    // きなこのきらめき
    const gp = bump((t * 3) % 1, 0, 1), sp = [[6, 10], [11, 7], [15, 11]][Math.floor(t * 3) % 3];
    if (gp > 0.35) star(sp[0], sp[1] + by, gp > 0.7 ? 2 : 1, "q", "p");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return agepan_bread_8bit;
}
]);
