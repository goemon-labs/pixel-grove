window.pixelBatch("3151-8bit",[
function(){
const diploma_tube_8bit = (() => {
  // 卒業証書筒　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#100e18", "b":"#1b1926", "c":"#2a2737", "d":"#3c394e", "e":"#58546f", "o":"#e0a62c", "p":"#fff0a0", "n":"#9a6a16", "r":"#7a1020", "s":"#b81e30", "t":"#e8454e" };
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
    const L = Math.round(2 * bump(t, 0.1, 0.7));
    // 本体
    for (let y = 9; y <= 19; y++) for (let x = 7; x <= 14; x++) {
      if (y === 19 && (x === 7 || x === 14)) continue;
      put(x, y, "cdedcbba"[x - 7]);
    }
    rect(7, 17, 8, 1, "n");
    for (const [x, y] of [[8, 11], [11, 13], [13, 12], [7, 14], [10, 15], [9, 18], [12, 18], [13, 15]]) put(x, y, (x + y) % 3 === 0 ? "p" : "o");
    // ふたの内側の赤い縁
    rect(8, 8, 6, 1, "t"); rect(7, 9, 8, 1, "s");
    // ふた
    const lt = 5 - L;
    for (let y = lt; y <= lt + 4; y++) for (let x = 6; x <= 15; x++) {
      if (y === lt && (x === 6 || x === 15)) continue;
      put(x, y, y === lt + 4 ? "n" : "cdeddcbbaa"[x - 6]);
    }
    for (const [x, y] of [[8, 1], [11, 2], [13, 1], [7, 3], [12, 3]]) put(x, lt + y, (x + y) % 3 === 0 ? "p" : "o");
    // きらめき
    const gp = bump((t * 4) % 1, 0, 1);
    const sp = [[9, 12], [12, 15], [9, 16], [13, 11]][Math.floor(t * 4) % 4];
    if (gp > 0.4) star(sp[0], sp[1], 1, "p", "o");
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
return diploma_tube_8bit;
},
function(){
const school_desk_8bit = (() => {
  // 学習机　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#7a4a1e", "b":"#a8702e", "c":"#cc9444", "d":"#e8b862", "e":"#f8d88a", "p":"#fff4c8", "m":"#5e6672", "n":"#8e98a6", "o":"#c4ccd8", "q":"#eef2f8", "h":"#3a3f4a" };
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
    // 奥の脚
    rect(19, 5, 1, 13, "m");
    // 物入れ棚
    rect(4, 13, 9, 3, "b"); rect(4, 13, 9, 1, "d"); rect(4, 15, 9, 1, "a");
    // 手前の脚
    rect(3, 12, 1, 7, "o"); rect(13, 12, 1, 7, "n");
    rect(2, 19, 3, 1, "h"); rect(12, 19, 3, 1, "h");
    // 天板
    const pos = 6 + 18 * t;
    for (let y = 4; y <= 9; y++) {
      const l = Math.round(7 - (y - 4) * 0.8), r = 18 - (y - 4);
      for (let x = l; x <= r; x++) {
        let c = ((x * 2 + y * 5) % 9 === 0) ? "b" : (y < 6 && x < 12 ? "d" : "c");
        const dl = x + y * 0.6 - pos;
        if (Math.abs(dl) < 0.9) c = "p"; else if (Math.abs(dl) < 1.8 && c !== "b") c = "e";
        put(x, y, c);
      }
      put(r + 1, y, "a");
    }
    rect(3, 10, 11, 1, "b"); rect(3, 11, 11, 1, "a");
    // 荷物掛けフック
    const s1 = Math.sin(ph), d = Math.round(1.4 * s1), m = Math.round(0.6 * s1);
    put(17, 10, "q"); put(17 + m, 11, "q"); put(17 + d, 12, "o"); put(17 + d, 13, "o"); put(16 + d, 14, "o");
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
return school_desk_8bit;
},
function(){
const school_chair_8bit = (() => {
  // 学習椅子　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#8a5a26", "b":"#b88040", "c":"#dca458", "d":"#f3c87a", "e":"#fff0b4", "m":"#5e6672", "n":"#8e98a6", "o":"#c4ccd8", "h":"#3a3f4a" };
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
    const tl = bump(t, 0.1, 0.6);
    // 奥の脚
    rect(8, 11, 1, 8, "n"); rect(17, 11, 1, 8, "m");
    rect(8, 17, 10, 1, "m");
    // 背もたれ
    for (let y = 4; y <= 9; y++) for (let x = 8; x <= 17; x++) {
      if ((y === 4 || y === 9) && (x === 8 || x === 17)) continue;
      put(x, y, y === 4 ? "d" : y >= 8 ? "b" : x >= 16 ? "b" : "c");
    }
    rect(10, 5, 5, 1, "e");
    // 手前の脚
    rect(3, 14, 1, 5, "o"); rect(12, 14, 1, 5, "n");
    rect(3, 17, 10, 1, "n");
    rect(2, 19, 3, 1, "h"); rect(11, 19, 3, 1, "h");
    // 座面
    for (let y = 10; y <= 13; y++) {
      const l = Math.round(6 - (y - 10) * 4 / 3), r = Math.round(18 - (y - 10) * 5 / 3);
      for (let x = l; x <= r; x++) put(x, y, y === 10 ? "c" : y === 11 && x > l && x < r - 2 ? "e" : y === 13 ? "c" : "d");
      put(r + 1, y, "a");
    }
    rect(2, 14, 12, 1, "b"); put(14, 14, "a");
    // 少し前へ傾いて後ろ側が浮く
    shearCols(13, 19, (x) => (x >= 16 ? -Math.round(tl * 1.7) : -Math.round(tl * 0.8)));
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
return school_chair_8bit;
},
function(){
const teacher_lectern_8bit = (() => {
  // 教卓　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#3a2010", "b":"#5e3818", "c":"#7e4e24", "d":"#9c6a34", "e":"#bc8a4c", "p":"#fff6e0", "q":"#ffffff", "s":"#2a1608" };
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
    // 本体
    for (let y = 10; y <= 19; y++) for (let x = 4; x <= 19; x++) put(x, y, x < 6 ? "c" : x > 17 ? "a" : "b");
    rect(4, 19, 16, 1, "s");
    // 上段パネル
    rect(6, 12, 12, 3, "c"); rect(6, 12, 12, 1, "e"); rect(6, 14, 12, 1, "b");
    // 奥の小さな収納棚
    rect(6, 16, 12, 3, "s"); rect(6, 17, 12, 1, "a"); rect(6, 18, 12, 1, "d");
    // 傾いた天板
    const rows = [[6, 17], [5, 18], [4, 18], [4, 19], [3, 19]];
    const pos = 8 + 24 * t;
    rows.forEach(([l, r], i) => {
      const y = 4 + i;
      for (let x = l; x <= r; x++) {
        const dl = x * 0.9 + y * 1.4 - pos;
        let c = i < 2 ? "e" : "d";
        if (Math.abs(dl) < 1.2) c = "q"; else if (Math.abs(dl) < 3) c = "p";
        put(x, y, c);
      }
    });
    rect(3, 9, 17, 1, "e"); rect(4, 10, 16, 1, "d");
    put(3, 9, "p"); put(4, 9, "p");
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
return teacher_lectern_8bit;
},
function(){
const school_shoe_locker_8bit = (() => {
  // 下駄箱　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6a4020", "b":"#946030", "c":"#bc8848", "d":"#dcaa66", "e":"#f4cc88", "p":"#fff0c4", "i":"#1e1410", "j":"#33241a", "k":"#4a3624", "w":"#f6f8ff", "x":"#c4cde0", "z":"#3a6ec8" };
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
    // 枠
    rect(2, 2, 18, 18, (x) => (x === 2 ? "d" : x === 3 ? "c" : x === 18 ? "b" : x === 19 ? "a" : "c"));
    rect(2, 2, 18, 1, "e");
    // 仕切りの中身
    const cols = [4, 9, 14], rowsY = [3, 7, 11, 15];
    for (const cx of cols) for (const cy of rowsY) { rect(cx, cy, 4, 1, "k"); rect(cx, cy + 1, 4, 1, "j"); rect(cx, cy + 2, 4, 1, "i"); }
    for (const sy of [6, 10, 14]) rect(4, sy, 14, 1, "d");
    rect(8, 3, 1, 15, "c"); rect(13, 3, 1, 15, "b");
    rect(2, 18, 18, 1, "c"); rect(2, 19, 18, 1, "a");
    // 白い上履き
    const sh = Math.round(bump(t, 0.2, 0.7));
    art(9, 15 + sh, [".ww.", "wzzw", "xxxx"]);
    // 朝の光
    const gp = bump((t * 3) % 1, 0, 1), gx = [5, 10, 15][Math.floor(t * 3) % 3];
    if (gp > 0.4) { dot(gx, 2, "p"); dot(gx + 1, 2, "e"); dot(gx, 1, "p"); }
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
return school_shoe_locker_8bit;
},
function(){
const eraser_cleaner_8bit = (() => {
  // 黒板消しクリーナー　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#8a94aa", "b":"#b4bdd0", "c":"#d8deea", "d":"#eef2f8", "e":"#ffffff", "r":"#1c4fa8", "s":"#2f78d8", "t":"#5aa4f4", "u":"#a4d4ff", "m":"#2a2630", "n":"#4a4654", "o":"#6c6878", "h":"#c8cfdc", "y":"#ffd24a", "z":"#e84a3a" };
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
    const jx = Math.round(0.7 * Math.sin(ph * 4));
    // 巻き取った電源コード
    rect(14, 11, 6, 8, "n"); rect(14, 11, 6, 1, "o"); rect(15, 11, 1, 8, "o");
    for (const y of [13, 15, 17]) rect(14, y, 6, 1, "m");
    rect(19, 11, 1, 8, "m");
    // 本体の前面
    for (let y = 9; y <= 19; y++) for (let x = 2; x <= 13; x++) put(x, y, x < 4 ? "d" : y > 17 ? "a" : x > 11 ? "b" : "c");
    put(2, 9, "e"); put(3, 9, "e");
    // 天面
    for (let y = 5; y <= 8; y++) {
      const l = Math.round(6 - (y - 5) * 4 / 3), r = Math.round(17 - (y - 5) * 4 / 3);
      for (let x = l; x <= r; x++) put(x, y, y === 5 ? "u" : y === 8 ? "r" : y === 6 ? "t" : "s");
    }
    // 吸引口（黒いブラシ口）
    rect(7, 6, 7, 1, "m"); rect(5, 7, 7, 1, "m");
    for (let k = 0; k < 4; k++) { put(7 + k * 2 + jx, 6, "o"); put(5 + k * 2 + jx, 7, "o"); }
    // 前面の飾り
    ell(5, 12, 1.5, 1.5, "a"); put(4, 11, "e");
    for (const y of [11, 13, 15]) rect(8, y, 4, 1, "b");
    put(4, 17, "y"); put(5, 17, "y"); put(8, 17, "z"); put(9, 17, "z");
    // 吸い込まれる粉煙
    for (let k = 0; k < 3; k++) {
      const u = (t * 2 + k / 3) % 1;
      const x = 6 + k * 3 + Math.round(1.2 * Math.sin(u * 6 + k));
      const y = 1 + Math.round(u * 4);
      if (u < 0.85) { dot(x, y, "e"); dot(x + 1, y, "e"); if (u < 0.6) { dot(x, y + 1, "e"); dot(x + 1, y + 1, "h"); } }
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
return eraser_cleaner_8bit;
},
function(){
const school_speaker_8bit = (() => {
  // 校内放送スピーカー　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#b8a47a", "b":"#d8c898", "c":"#ecdcb0", "d":"#f8ecc8", "e":"#fffbe8", "m":"#4a2a14", "n":"#6e4220", "o":"#92602e", "p":"#b48444", "x":"#8fd4f0", "y":"#d4f4ff", "z":"#6ab0d8", "g":"#7a7e88", "h":"#b4b8c4" };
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
    const pulse = bump(t, 0, 0.45) + bump(t, 0.5, 0.95);
    const jx = pulse > 0.3 ? (f >> 1) & 1 : 0;
    // 壁掛け金具
    rect(9, 2, 4, 2, "g"); put(9, 2, "h"); put(10, 2, "h");
    // 本体
    for (let y = 4; y <= 18; y++) for (let x = 4; x <= 17; x++) put(x + jx, y, y === 4 || x === 4 ? "e" : y === 18 || x === 17 ? "a" : x === 5 ? "d" : "c");
    // 格子布
    for (let y = 6; y <= 16; y++) for (let x = 6; x <= 15; x++) {
      let k = (x + y) & 1 ? 2 : 1;
      if (x < 8 && y < 9) k += 1;
      if (x > 13 || y > 14) k -= 1;
      put(x + jx, y, "mnop"[Math.max(0, Math.min(3, k))]);
    }
    for (const [x, y] of [[5, 5], [16, 5], [5, 17], [16, 17]]) put(x + jx, y, "g");
    // 音の輪
    for (const off of [0, 0.5]) {
      const u = (t + off) % 1, r = 8 + u * 1.7;
      const col = u < 0.65 ? "x" : "z";
      for (let a = -40; a <= 40; a += 6) {
        if (u > 0.55 && (Math.round(a / 6) & 1)) continue;
        const ar = a * Math.PI / 180;
        for (const sx of [1, -1]) dot(Math.round(10.5 + sx * r * Math.cos(ar) + (sx > 0 ? 0.5 : -0.5)), Math.round(11 + r * Math.sin(ar)), u < 0.4 && Math.abs(a) < 13 ? "y" : col);
      }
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
return school_speaker_8bit;
},
function(){
const school_gate_8bit = (() => {
  // 校門　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6a2418", "b":"#92382a", "c":"#b8503c", "d":"#d86e50", "m":"#d8b8a0", "n":"#8a8e98", "o":"#b4b8c4", "p":"#dcdfe8", "q":"#f4f6fa", "i":"#1a1c28", "j":"#32364a", "k":"#505670", "s":"#2e6a34", "t":"#46903e", "u":"#6cb84e", "v":"#a8dc78", "y":"#ffb8cc", "z":"#ff8aac", "x":"#d4bf90" };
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
    // 奥の並木
    rect(7, 4, 8, 15, "x");
    ell(9, 7, 3.2, 3, (nx, ny) => (nx + ny > 0.3 ? "s" : nx + ny < -0.4 ? "v" : "t"));
    ell(13, 6, 3.2, 3, (nx, ny) => (nx + ny > 0.3 ? "s" : nx + ny < -0.4 ? "v" : "u"));
    ell(11, 9, 3.5, 2.5, (nx, ny) => (ny > 0.2 ? "s" : "t"));
    rect(9, 10, 1, 3, "a"); rect(13, 9, 1, 4, "a");
    // 鉄柵扉
    rect(7, 13, 8, 1, "j"); rect(7, 18, 8, 1, "j");
    for (const x of [7, 9, 12, 14]) { rect(x, 13, 1, 6, "k"); put(x, 12, "j"); }
    // 門柱
    for (const x0 of [3, 15]) {
      for (let y = 6; y <= 19; y++) for (let x = x0; x <= x0 + 3; x++) {
        let c = x === x0 ? "d" : x === x0 + 3 ? "a" : "c";
        if (y % 3 === 0) c = "m"; else if ((x + (y % 6 < 3 ? 0 : 2)) % 4 === 0 && x > x0 && x < x0 + 3) c = "m";
        put(x, y, c);
      }
      rect(x0 - 1, 4, 6, 2, "p"); rect(x0 - 1, 4, 6, 1, "q"); rect(x0 - 1, 5, 6, 1, "o");
      rect(x0 + 1, 3, 2, 1, "o");
    }
    // 花びら
    for (const off of [0, 0.5]) {
      const u = (t + off) % 1;
      if (u < 0.08 || u > 0.92) continue;
      const x = 2 + Math.round(u * 17), y = 8 + Math.round(off * 8 + u * 4 + 2 * Math.sin(u * 9));
      dot(x, y, "z"); dot(x + 1, y, "y"); dot(x, y + 1, "y");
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
return school_gate_8bit;
},
function(){
const school_gym_8bit = (() => {
  // 体育館　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#6a7280", "b":"#8e97a6", "c":"#b0b9c8", "d":"#cfd6e2", "e":"#eceff6", "m":"#a4acbc", "n":"#c8cfdc", "o":"#e8ecf4", "p":"#ffffff", "s":"#2c5e92", "t":"#4c8ac8", "u":"#82bcec", "v":"#bfe4ff", "w":"#315a46", "x":"#3e7a5e", "y":"#5ea080", "z":"#9a9fa8" };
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
    // かまぼこ屋根
    for (let y = 4; y <= 10; y++) for (let x = 2; x <= 19; x++) {
      const nx = (x - 10.5) / 9, ny = (y - 10.5) / 6.5;
      if (nx * nx + ny * ny > 1) continue;
      const v = 0.9 - (y - 4) * 0.13 - (nx > 0.35 ? 0.3 : 0) + (nx < -0.3 ? 0.12 : 0);
      put(x, y, "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))]);
    }
    for (const x of [5, 8, 11, 14, 17]) for (let y = 4; y <= 10; y++) if (g[y][x]) g[y][x] = x > 11 ? "a" : "c";
    rect(2, 10, 18, 2, (x, y) => (y === 10 ? "z" : "b"));
    // 外壁
    rect(2, 12, 18, 7, (x, y) => (x > 17 ? "m" : "n"));
    rect(2, 12, 18, 1, "o");
    // 窓の帯
    const pos = 14 + 20 * t;
    for (const x0 of [3, 7, 11, 15]) for (let y = 13; y <= 14; y++) for (let x = x0; x <= x0 + 2; x++) {
      const dl = x + y - pos;
      put(x, y, Math.abs(dl) < 1 ? "p" : Math.abs(dl) < 2.2 ? "v" : y === 14 ? "s" : "t");
    }
    // 入口
    rect(9, 15, 4, 4, "w"); rect(10, 16, 1, 3, "y"); rect(12, 16, 1, 3, "y"); rect(11, 15, 1, 4, "x");
    rect(2, 19, 18, 1, "a");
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
return school_gym_8bit;
},
function(){
const school_pool_8bit = (() => {
  // 学校のプール　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#1a62b8", "b":"#2884d8", "c":"#46a8f0", "d":"#7cc8ff", "e":"#c0eaff", "m":"#9ca4b0", "n":"#c0c6d0", "o":"#e0e4ea", "q":"#f6f8fa", "r":"#e0384a", "w":"#ffffff", "l":"#1a4a98" };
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
    // プールサイド
    rect(2, 3, 18, 17, "o"); rect(2, 3, 18, 1, "q");
    rect(2, 17, 18, 3, "n"); rect(2, 19, 18, 1, "m");
    for (const x of [5, 10, 15]) rect(x, 18, 1, 1, "m");
    rect(3, 4, 16, 13, "q");
    // 水面
    for (let y = 5; y <= 16; y++) for (let x = 4; x <= 17; x++) {
      const v = 0.5 + 0.5 * Math.sin(y * 1.3 + x * 0.35 - ph);
      const sp = Math.sin(x * 1.7 + ph) + Math.sin(y * 2.1 - ph);
      put(x, y, sp > 1.8 ? "e" : v > 0.7 ? "d" : v > 0.3 ? "c" : "b");
    }
    // コースロープ
    [7, 11, 14].forEach((bx, k) => {
      const dy = Math.round(1.5 * Math.sin(ph + k * 1.7));
      for (let y = 5; y <= 16; y++) {
        put(bx, y, ((y + dy + 4) >> 1) & 1 ? "r" : "w");
        put(bx + 1, y, "l");
      }
    });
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
return school_pool_8bit;
}
]);
