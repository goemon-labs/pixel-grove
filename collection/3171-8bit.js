window.pixelBatch("3171-8bit",[
function(){
const spork_utensil_8bit = (() => {
  // 先割れスプーン　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#5a6680", "b":"#8492ac", "c":"#aebccf", "d":"#d0dcea", "e":"#eef4fb", "p":"#ffffff" };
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
    const ang = -0.72 - 0.14 * bump(t, 0.12, 0.62);
    const px = 3, py = 19, ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - px, dy = y - py;
      const xl = dx * ca + dy * sa, yl = -dx * sa + dy * ca;
      let c = "";
      if (xl >= -0.4 && xl <= 9.8 && Math.abs(yl) <= 0.85 + xl * 0.06) c = yl < -0.5 ? "e" : yl < 0.2 ? "d" : yl < 0.7 ? "c" : "b";
      const bx = (xl - 12.4) / 3.9, by = yl / 3.5;
      if (bx * bx + by * by <= 1) {
        const ix = (xl - 12.2) / 2.5, iy = yl / 2.1;
        c = ix * ix + iy * iy <= 1 ? (ix + iy < -0.2 ? "e" : ix + iy > 0.7 ? "b" : "d") : (bx + by > 0.4 ? "a" : "c");
      }
      if (xl > 15.3 && xl <= 19.3) for (const ty of [-2.6, -0.9, 0.9, 2.6]) if (Math.abs(yl - ty) <= 0.55) c = ty < 0 ? "d" : "c";
      if (c) put(x, y, c);
    }
    if (bump(t, 0.3, 0.75) > 0.5) star(17, 5, 1, "p", "e");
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
return spork_utensil_8bit;
},
function(){
const kyushoku_can_8bit = (() => {
  // 給食の食缶　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#566178", "b":"#7a88a2", "c":"#a2b0c6", "d":"#c6d2e2", "e":"#e8eff8", "m":"#2c3448", "n":"#48526c", "o":"#6a7692", "w":"#f2f8ff", "x":"#bcdcf4" };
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
    const sweep = 5 + 12 * t;
    // 取っ手
    for (const sd of [-1, 1]) {
      const x0 = sd < 0 ? 2 : 17;
      rect(sd < 0 ? 2 : 19, 11, 1, 5, "n"); rect(x0, 11, 3, 1, "o"); rect(x0, 15, 3, 1, "n");
    }
    // 本体
    for (let y = 9; y <= 18; y++) for (let x = 5; x <= 16; x++) {
      let v = 1 - Math.abs((x - 5) / 11 - 0.28) * 1.55;
      if (Math.abs(x - sweep) < 1) v += 0.45;
      if (y === 12 || y === 16) v -= 0.4;
      if (y === 13 || y === 17) v += 0.15;
      if (y === 18) v -= 0.3;
      put(x, y, "abcde"[Math.max(0, Math.min(4, Math.floor(Math.max(0, Math.min(0.999, v)) * 5)))]);
    }
    // 留め具
    for (const x of [6, 14]) { rect(x, 8, 2, 5, "n"); rect(x, 8, 2, 1, "o"); put(x, 11, "d"); }
    // ふた
    for (let y = 5; y <= 8; y++) for (let x = 4; x <= 17; x++) {
      const nx = (x - 10.5) / 6.8, ny = (y - 8.5) / 3.8;
      if (y < 8 && nx * nx + ny * ny > 1) continue;
      let v = 0.8 - 0.4 * nx - 0.45 * (y - 5) / 4;
      if (Math.abs(x - sweep) < 1) v += 0.4;
      put(x, y, y === 8 ? (x === sweep || x === sweep + 1 ? "e" : "c") : "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))]);
    }
    rect(9, 3, 3, 2, "d"); put(9, 3, "e"); put(11, 4, "b");
    put(4, 8, ""); put(17, 8, "");
    // 湯気
    for (const [a0, b0, x0] of [[0.02, 0.42, 7], [0.5, 0.9, 14]]) {
      const u = (t - a0) / (b0 - a0);
      if (u < 0 || u > 1) continue;
      const y = 5 - Math.round(u * 3.5), x = x0 + Math.round(1.2 * Math.sin(u * 5));
      puff(x, y, 1, "x"); dot(x, y, "w");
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
return kyushoku_can_8bit;
},
function(){
const soft_men_8bit = (() => {
  // ソフト麺　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#9ea8be", "b":"#c4cce0", "c":"#e4eaf6", "d":"#f8faff", "e":"#ffffff", "i":"#2c62c0", "j":"#5a8ee8", "f":"#e8d8b0", "g":"#f6ecc8", "h":"#fffbe8", "k":"#b8a070", "r":"#8a1408", "s":"#b8240e", "u":"#ff7a3c", "v":"#5a1c0c", "o":"#ff9a28", "y":"#58b04a", "w":"#f4f8ff", "x":"#d0e2f8" };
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
    // 左の器（ソフト麺）
    for (let y = 12; y <= 18; y++) for (let x = 2; x <= 11; x++) {
      const nx = (x - 6.5) / 5, ny = (y - 12) / 6.5;
      if (nx * nx + ny * ny > 1) continue;
      put(x, y, y === 14 ? (x % 2 ? "i" : "j") : x < 5 ? "e" : x > 8 ? "a" : "c");
    }
    rect(4, 18, 5, 1, "a");
    // 麺の山
    ell(6.5, 11, 4.6, 3.6, (nx, ny, x, y) => (y > 11 ? "" : ny < -0.4 && nx < 0.2 ? "h" : (y + Math.floor(x / 2)) % 3 === 0 ? "k" : (nx > 0.4 ? "f" : "g")));
    for (let x = 3; x <= 10; x++) put(x, 12, x % 2 ? "d" : "b");
    // 右の器（ミートソース）
    for (let y = 14; y <= 18; y++) for (let x = 11; x <= 19; x++) {
      const nx = (x - 15) / 4.5, ny = (y - 14) / 4.6;
      if (nx * nx + ny * ny > 1) continue;
      put(x, y, y === 16 ? "i" : x < 13 ? "e" : x > 17 ? "a" : "c");
    }
    rect(13, 18, 4, 1, "a");
    ell(15, 14, 4.5, 1.7, "d"); ell(15, 14.2, 3.6, 1.1, "s");
    for (const [x, y, c] of [[13, 14, "v"], [15, 14, "u"], [16, 13, "o"], [17, 14, "y"], [14, 13, "u"]]) put(x, y, c);
    // 湯気
    [[5, 0], [8, 0.5], [14, 0.25], [17, 0.75]].forEach(([bx, off]) => {
      const u = (t + off) % 1;
      const baseY = bx > 11 ? 11 : 7;
      const y = baseY - Math.round(u * 6), x = bx + Math.round(1.3 * Math.sin(u * 6.5 + bx));
      if (u < 0.9) { dot(x, y, "e"); dot(x - 1, y, "w"); dot(x + 1, y, "w"); dot(x, y - 1, "w"); dot(x, y + 1, u < 0.7 ? "e" : "x"); }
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
return soft_men_8bit;
},
function(){
const frozen_mikan_8bit = (() => {
  // 冷凍みかん　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#b8480a", "b":"#e0680f", "c":"#fc8a20", "d":"#ffa83c", "e":"#ffc668", "p":"#ffffff", "q":"#e4f4ff", "r":"#bcdcf4", "s":"#8ec0ea", "m":"#6a4a1c", "n":"#8a6a2c", "y":"#3e8a3a", "z":"#68b850" };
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
    const hs = (x, y) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) % 1000 / 1000; };
    ell(10.5, 12, 7.5, 7, (nx, ny, x, y) => {
      const d = nx * nx + ny * ny;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
      let c = "abcde"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
      const lit = -0.5 * nx - 0.5 * ny, dens = 0.12 + 0.35 * Math.max(0, lit + 0.3) + 0.3 * d * d;
      const h = hs(x, y);
      if (h < dens * 0.5) c = "p"; else if (h < dens * 0.8) c = "q"; else if (h < dens) c = "r";
      return c;
    });
    // ヘタ
    rect(10, 3, 2, 2, "n"); put(10, 3, "m"); put(12, 3, "z"); put(13, 2, "z"); put(12, 2, "y");
    // 冷気の粒
    [[0, 3], [0.5, 18]].forEach(([off, bx]) => {
      const u = (t + off) % 1;
      const y = 8 - Math.round(u * 5), x = bx + Math.round(1.2 * Math.sin(u * 6.28));
      if (u < 0.92) { if (u > 0.2 && u < 0.8) { puff(x, y, 1, "r"); } dot(x, y, "q"); }
    });
    const gp = bump((t * 3) % 1, 0, 1), sp = [[7, 9], [14, 11], [10, 16]][Math.floor(t * 3) % 3];
    if (gp > 0.4) star(sp[0], sp[1], 1, "p", "q");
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
return frozen_mikan_8bit;
},
function(){
const chopstick_case_8bit = (() => {
  // お箸ケース　12fps・24コマ
  const S = 22, N = 24;
  const OL = "K";
  const pal = { "K":"#251728", "W":"#ffffff", "a":"#3e6ea4", "b":"#6a9ccc", "c":"#94c2e8", "d":"#bcdcf6", "e":"#e6f4ff", "p":"#ffffff", "m":"#1e3a62", "n":"#30568a", "o":"#b8782a", "q":"#d89c48", "r":"#f2c270", "s":"#fae0a0", "k":"#6a3c10" };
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
    const open = bump(t, 0.12, 0.7);
    const L = 6 - Math.round(4 * open);
    // ケース本体
    rect(5, 9, 15, 10, "m");
    rect(5, 13, 15, 6, (x, y) => (y === 13 ? "d" : y < 16 ? "c" : y < 18 ? "b" : "a"));
    rect(5, 13, 15, 1, "e");
    // お箸
    rect(6, 10, 14, 1, "r"); rect(6, 12, 14, 1, "q");
    put(19, 10, "s"); put(19, 12, "r");
    // スライドぶた
    rect(L, 8, 11, 5, (x, y) => (y === 8 ? "e" : y < 11 ? "d" : y === 11 ? "c" : "b"));
    rect(L, 12, 11, 1, "a");
    for (let k = 0; k < 3; k++) rect(L + 2 + k * 3, 9, 1, 2, "c");
    if (open > 0.5) star(18, 6, 1, "p", "e");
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
return chopstick_case_8bit;
},
function(){
const skeleton_model_8bit = (() => {
  // 人体骨格模型　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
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
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", W: "#ffffff", P: "#e2e6f4", O: "#bcc2dc", N: "#8e94b8", T: "#aeb9d8", S: "#6e6985", R: "#2e2a3a" };
  function scene() {
    const env = bump(0.02, 0.45) + 0.7 * bump(0.52, 0.95);
    const sk = Math.round(env * Math.sin(TAU * 6 * T + 1) * 1.1);
    const ax = Math.round(env * Math.sin(TAU * 6 * T + 2) * 1.2);
    // 支柱と台
    rect(10, 9, 2, 10, "T");
    rect(11, 9, 1, 10, "S");
    rect(4, 18, 14, 1, "T");
    rect(4, 19, 14, 1, "S");
    dot(4, 19, "R"); dot(10, 19, "R"); dot(17, 19, "R");
    // 脚と骨盤
    rect(8, 16, 2, 2, "P"); rect(12, 16, 2, 2, "P");
    rect(7, 17, 2, 1, "O"); rect(13, 17, 2, 1, "O");
    ell(10.5, 15.5, 3.4, 1.4, "OPPW");
    dot(9, 15, "R"); dot(12, 15, "R");
    // 鎖骨と肋骨
    rect(6, 10, 10, 1, "P");
    const sx = 6 + 10 * ramp01(0.15, 0.7);
    [[11, 3], [13, 3]].forEach(([y, w]) => {
      rect(11 - w, y, 2 * w, 1, "P");
      dot(11 - w, y, "O"); dot(10 + w, y, "O");
      dot(11 - w, y + 1, "O"); dot(10 + w, y + 1, "O");
      if (T > 0.1 && T < 0.78) for (let x = 11 - w; x < 11 + w; x++) if (Math.abs(x - sx) < 1.2) dot(x, y, "W");
    });
    rect(10, 10, 2, 5, "W");
    dot(10, 12, "O"); dot(10, 14, "O");
    // 腕
    for (const [bx, dir] of [[5, 1], [16, -1]]) {
      line(bx, 10, bx, 13, "P");
      line(bx, 14, bx + ax * dir, 16, "O");
      dot(bx + ax * dir, 17, "W");
      dot(bx, 10, "W");
    }
    // 頭蓋骨
    const x0 = sk;
    ell(10.5 + x0, 4.5, 3.7, 2.8, "OPPW");
    rect(8 + x0, 7, 6, 2, "P");
    rect(8 + x0, 4, 2, 2, "R"); rect(12 + x0, 4, 2, 2, "R");
    dot(10 + x0, 6, "R"); dot(11 + x0, 6, "R");
    dot(8 + x0, 8, "W"); dot(10 + x0, 8, "W"); dot(12 + x0, 8, "W");
    dot(9 + x0, 8, "N"); dot(11 + x0, 8, "N"); dot(13 + x0, 8, "N");
    dot(8 + x0, 3, "W"); dot(9 + x0, 2, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return skeleton_model_8bit;
},
function(){
const torso_model_8bit = (() => {
  // 人体模型　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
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
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", L: "#f6c9a0", M: "#e3a273", D: "#b8724a", a: "#6e0f1e", b: "#a3162a", c: "#ec3d3c", e: "#ff8a78", f: "#2c5fb8", h: "#3f86e0", i: "#9fd0ff", H: "#8a4a22", J: "#d99552", F: "#5a2f14", V: "#f27a22", X: "#ffa94a", Z: "#ff8fb5", Y: "#d94f8a", W: "#ffffff" };
  function scene() {
    const pf = Math.round(bump(0.1, 0.55) * 1.2);
    const pf2 = Math.round(bump(0.25, 0.7) * 1.2);
    // 台座
    rect(5, 18, 12, 2, "H"); rect(5, 18, 12, 1, "J");
    rect(9, 16, 4, 2, "F");
    // 頭と首
    ell(10.5, 4.5, 3, 2.8, "DMLL");
    rect(9, 7, 3, 2, "M");
    // 胴体と腕
    rect(3, 9, 16, 1, "L");
    poly([[4, 9], [18, 9], [17, 17], [5, 17]], "M");
    ell(3.5, 11, 1.5, 2.5, "DML"); ell(18, 11, 1.5, 2.5, "DML");
    rect(4, 9, 14, 1, "L");
    // 断面（開口部）
    rect(6, 10, 10, 7, "a");
    rect(6, 10, 10, 1, "b");
    // 臓器
    ell(8, 12 - pf, 2.2, 2.4, "fhhi");
    ell(14, 12 - pf, 2.2, 2.4, "fhhi");
    ell(11, 13 - pf2, 1.8, 2, "bcce");
    rect(12, 15, 3, 1, "H"); rect(13, 14, 2, 1, "J");
    ell(8, 15.5, 1.6, 1.1, "ZZYZ");
    rect(10, 16, 4, 1, "V"); dot(11, 16, "X");
    glint(8, 11 - pf, "W");
    glint(11, 12 - pf2, "W");
  }

  return function(frame = 0) { return render(frame); };

})();
return torso_model_8bit;
},
function(){
const lab_tripod_8bit = (() => {
  // 実験用三脚と金網　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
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
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#6e6985", a: "#8fa0c8", b: "#c8d4ee", c: "#eef4ff", W: "#ffffff", p: "#ffe9d0", o: "#ffb066", V: "#f27a22", X: "#ffa94a" };
  function scene() {
    const heat = bump(0.08, 0.92);
    // 脚
    line(5, 11, 3, 19, "S"); line(17, 11, 19, 19, "S"); line(11, 12, 11, 19, "S");
    line(4, 11, 2, 19, "T");
    // 輪
    ell(11, 11, 8, 3, "S");
    ell(11, 11, 6, 1.6, "R");
    // 金網
    poly([[11, 2], [19, 7], [11, 12], [3, 7]], (x, y) => ((x + y) % 4 === 0 || (x - y + 20) % 4 === 0) ? "a" : (y < 7 ? "c" : "b"));
    line(3, 7, 11, 12, "T"); line(11, 12, 19, 7, "a");
    // 耐熱円
    ell(11, 7, 3.6, 2, (x, y, nx, ny) => {
      const hi = nx + ny < -0.3;
      if (heat < 0.34) return hi ? "W" : "c";
      if (heat < 0.68) return hi ? "p" : "o";
      return hi ? "X" : "V";
    });
    if (heat > 0.6) { glint(5, 7, "X"); glint(17, 7, "X"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return lab_tripod_8bit;
},
function(){
const litmus_paper_8bit = (() => {
  // リトマス試験紙　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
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
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", g: "#2c5fb8", h: "#3f86e0", i: "#6fb0ff", j: "#b5dcff", Y: "#d94f8a", Z: "#ff8fb5", x: "#ff9a8a", z: "#4fb0ee", w: "#8fd8ff", y: "#d4f4ff", W: "#ffffff" };
  function scene() {
    const rise = bump(0.1, 0.9);
    const ph = Math.round(9 * Math.min(1, rise * 1.1));
    const edge = 14 - ph;
    rect(8, 2, 6, 13, (x, y) => {
      const wavy = edge + (x % 2 ? 0 : 1);
      if (ph > 0 && y >= wavy) return y === wavy || y === wavy + 1 && x % 2 ? "Y" : (x < 10 ? "Z" : x < 12 ? "x" : "Y");
      return x < 10 ? "j" : x < 13 ? "i" : "g";
    });
    rect(8, 2, 6, 1, "j");
    // しずく
    ell(11, 17, 2.6, 2.4, "zwyy");
    poly([[10, 16], [12, 16], [11, 14]], "w");
    dot(10, 17, "W"); dot(10, 18, "W");
    if (rise > 0.3) { glint(6, 12 - Math.round(rise * 3), "W"); }
  }

  return function(frame = 0) { return render(frame); };

})();
return litmus_paper_8bit;
},
function(){
const bulb_circuit_8bit = (() => {
  // 豆電球の回路　12fps・24コマ
  const S = 22;
  const N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];
  const TAU = Math.PI * 2;
  let T = 0;

  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円。c が2文字以上なら暗→明の陰影（左上から光）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "string" && c.length > 1) {
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          dot(x, y, c[Math.max(0, Math.min(c.length - 1, Math.floor(v * c.length)))]);
        } else dot(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      dot(x0, y0, c);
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
        if (inside) dot(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 文字パターンを置く（"." は透明）
  function pat(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") dot(x + i, y + j, row[i]);
    });
  }
  // 輪郭より上に重ねる点
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sn(k, p) { return Math.sin(TAU * (k * T + (p || 0))); }
  // 区間[a,b]で0→1→0の山
  function bump(a, b) {
    if (T < a || T > b) return 0;
    const s = Math.sin(Math.PI * (T - a) / (b - a));
    return s * s;
  }
  function ramp01(a, b) {
    if (T <= a) return 0;
    if (T >= b) return 1;
    const u = (T - a) / (b - a);
    return u * u * (3 - 2 * u);
  }
  function flush() {
    const out = [];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        out.push(c);
      }
    }
    for (const q of post) if (q[0] > 0 && q[1] > 0 && q[0] < S - 1 && q[1] < S - 1) out[q[1] * S + q[0]] = q[2];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = out[y * S + x];
        if (!c) continue;
        ctx.fillStyle = pal[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  function render(frame) {
    ctx.clearRect(0, 0, S, S);
    g.fill("");
    post.length = 0;
    T = (((frame % N) + N) % N) / N;
    scene();
    flush();
    return canvas;
  }


  const pal = { K: "#251728", R: "#2e2a3a", S: "#4a4558", T: "#8e94b8", g: "#2c5fb8", i: "#6fb0ff", b: "#a3162a", c: "#d02432", e: "#ff6a58", o: "#ffcb3d", n: "#cf8d1e", p: "#fff09a", X: "#ffa94a", w: "#8fd8ff", y: "#d4f4ff", W: "#ffffff", Q: "#f8f9fd" };
  function scene() {
    const lit = bump(0.1, 0.8);
    const glow = lit > 0.25;
    // 青い導線
    line(19, 16, 19, 12, "g"); line(19, 12, 12, 12, "g"); line(12, 12, 12, 14, "g");
    // 赤い導線
    line(5, 16, 5, 19, "c"); line(5, 19, 8, 19, "c");
    // 電池ホルダー
    rect(8, 16, 11, 4, "S");
    rect(9, 17, 9, 2, "R");
    rect(10, 17, 5, 2, "c"); rect(10, 17, 5, 1, "e"); rect(15, 17, 2, 2, "n"); rect(15, 17, 2, 1, "o");
    // ソケット
    rect(4, 14, 8, 2, "S"); rect(4, 14, 8, 1, "T");
    rect(5, 11, 5, 3, "T"); rect(5, 12, 5, 1, "S");
    // 豆電球
    ell(7, 6.5, 4.5, 4.5, glow ? "XopW" : "wyyW");
    if (glow) ell(7, 6.5, 2.8, 2.8, "opWW");
    else dot(5, 4, "W");
    const fc = glow ? "W" : "T";
    line(6, 11, 6, 8, "T"); line(8, 11, 8, 8, "T");
    line(6, 8, 7, 6, fc); line(7, 6, 8, 8, fc);
    if (glow) {
      glint(7, 1, "X"); glint(2, 3, "X"); glint(12, 3, "X"); glint(1, 7, "p");
      if (lit > 0.6) { glint(13, 7, "p"); glint(3, 1, "o"); glint(11, 1, "o"); }
    }
  }

  return function(frame = 0) { return render(frame); };

})();
return bulb_circuit_8bit;
}
]);
