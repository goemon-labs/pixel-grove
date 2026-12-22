window.pixelBatch("3021-8bit",[
function(){
const otoshidama_pouch_8bit = (() => {
  // ポチ袋　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#4a0810", "b": "#8e1222", "c": "#c01c2c", "d": "#e8303a", "e": "#ff6a5a", "f": "#ffb09a", "g": "#7a0f1e", "h": "#cf8d1e", "i": "#ffcb3d", "j": "#fff09a", "w": "#c9cfe0", "x": "#eef2fb", "y": "#ffffff", "z": "#9aa4c0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円（c は 1文字=ベタ / 複数文字=暗→明の球状陰影 / 関数=(nx,ny,x,y)で色決定）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "function") put(x, y, c(nx, ny, x, y));
        else if (c.length === 1) put(x, y, c);
        else {
          const n = c.length;
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          put(x, y, c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]);
        }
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
  function art(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 点(px,py)を中心に画面全体を回転
  function rot(a, px, py) {
    const n = Array.from({ length: S }, () => new Array(S).fill(""));
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) n[y][x] = g[sy][sx];
      }
    }
    g = n;
  }
  // 行ごとに横ずらし（傾き・しなりの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const scene = function(f, ph) {
    let o = 0;
    if (f >= 16 && f < 22) o = (f - 15) / 6;
    else if (f >= 22 && f < 30) o = 1;
    else if (f >= 30 && f < 36) o = (36 - f) / 6;
    const D = 6 * (1 - 0.4 * o), D0 = 6;
    // 袋の本体
    rect(6, 3, 10, 17, (x, y) => (y === 19 ? "b" : x === 6 ? "d" : x === 15 ? "b" : "c"));
    for (const q of [[8, 17], [13, 16], [9, 6], [12, 8]]) put(q[0], q[1], "d");
    // 三角のふた
    for (let x = 6; x <= 15; x++) {
      const k = 1 - Math.abs(x - 10.5) / 5.5;
      const ye = Math.round(3 + D * k), ye0 = Math.round(3 + D0 * k);
      for (let y = 3; y <= ye; y++) put(x, y, y === 3 ? "e" : "d");
      if (o > 0.4) for (let y = ye + 1; y <= ye0 + 1; y++) put(x, y, "a");
      else put(x, ye + 1, "g");
    }
    // 紅白の水引（蝶結び）
    art(7, 10, [".yy", "yxx", "xxw", ".ww"]);
    art(12, 10, ["ff.", "eef", "dee", "dd."]);
    art(10, 11, ["ji", "hh"]);
    put(9, 14, "x"); put(8, 15, "w"); put(8, 16, "w");
    put(12, 14, "e"); put(13, 15, "d"); put(13, 16, "d");
    for (let y = 10; y <= 17; y++) {
      for (let x = 6; x <= 15; x++) {
        const c = get(x, y);
        if (c !== "c" && c !== "d" && c !== "b") continue;
        const nb = [get(x - 1, y), get(x + 1, y), get(x, y - 1), get(x, y + 1)];
        if (nb.some((q) => "yxwefjih".includes(q) && q)) put(x, y, "a");
      }
    }
    if (f % 24 >= 8 && f % 24 < 12) put(10, 11, "y");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return otoshidama_pouch_8bit;
},
function(){
const hagoita_paddle_8bit = (() => {
  // 羽子板　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#5e0a14", "b": "#8e1222", "c": "#c01c2c", "d": "#e8303a", "e": "#ff6a5a", "f": "#ffb09a", "h": "#8a5412", "i": "#cf8d1e", "j": "#ffcb3d", "k": "#fff09a", "l": "#c43a7a", "m": "#ee6aa4", "n": "#ffa2c8", "o": "#ffe0ee", "q": "#2f8a3e", "s": "#5c3016", "t": "#8a5028", "u": "#bd7c40", "v": "#e5a868", "W": "#fffbd0", "Z": "#fbc0d4", "B": "#2a1a2e", "C": "#4a3a52" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円（c は 1文字=ベタ / 複数文字=暗→明の球状陰影 / 関数=(nx,ny,x,y)で色決定）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "function") put(x, y, c(nx, ny, x, y));
        else if (c.length === 1) put(x, y, c);
        else {
          const n = c.length;
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          put(x, y, c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]);
        }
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
  function art(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 点(px,py)を中心に画面全体を回転
  function rot(a, px, py) {
    const n = Array.from({ length: S }, () => new Array(S).fill(""));
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) n[y][x] = g[sy][sx];
      }
    }
    g = n;
  }
  // 行ごとに横ずらし（傾き・しなりの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const scene = function(f, ph) {
    // 板の上下動
    const pyt = { 10: 0, 11: -1, 12: -2, 13: -1, 14: 0 };
    const py = 4 + (pyt[f] || 0);
    // 羽根の高さ
    let h = 0;
    if (f >= 12 && f < 20) { const t = (f - 12) / 8; h = 8 * (1 - (1 - t) * (1 - t)); }
    else if (f >= 20 && f < 44) { const t = (f - 20) / 24; h = 8 * (1 - t * Math.sqrt(t)); }
    h = Math.round(h);
    const sx = f >= 20 && f < 44 ? Math.round(Math.sin((f - 20) * 0.5)) : 0;
    // 柄
    rect(6, py + 12, 3, 4, (x, y) => (y === py + 12 ? "i" : x === 6 ? "v" : x === 7 ? "u" : "t"));
    // 板の縁
    rect(2, py, 11, 12, (x, y) => (y === py || x === 2 ? "j" : y === py + 11 || x === 12 ? "h" : "i"));
    rect(3, py + 1, 9, 10, "c");
    art(3, py + 1, [
      "..BBBBB..",
      ".BBCBCBB.",
      ".BWWWWWB.",
      ".BWBWBWB.",
      ".BWZlZWB.",
      "..BWWWB..",
      ".mmWWWmm.",
      "mmmmWmmmm",
      "jjjjjjjjj",
      "mmqmmmqmm"
    ]);
    // 追い羽根
    const bx = 14 + sx, by = 15 - h;
    art(bx, by - 5, ["m.n.m", "mZnZm", ".mnm.", ".ZnZ.", "..n.."]);
    art(bx + 1, by, ["BCB", "BBB"]);
    if (f >= 12 && f <= 13) star(13, py - 1, 1, "k", "W");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hagoita_paddle_8bit;
},
function(){
const setsubun_masu_8bit = (() => {
  // 節分の豆升　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#7a5018", "b": "#a87a2e", "c": "#d6a95a", "d": "#efca84", "e": "#fbe6b8", "f": "#8a5e22", "g": "#5a3a12", "h": "#6a3d0e", "i": "#a8691a", "j": "#d99a30", "k": "#f4c860", "l": "#fff0a8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円（c は 1文字=ベタ / 複数文字=暗→明の球状陰影 / 関数=(nx,ny,x,y)で色決定）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "function") put(x, y, c(nx, ny, x, y));
        else if (c.length === 1) put(x, y, c);
        else {
          const n = c.length;
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          put(x, y, c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]);
        }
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
  function art(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 点(px,py)を中心に画面全体を回転
  function rot(a, px, py) {
    const n = Array.from({ length: S }, () => new Array(S).fill(""));
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) n[y][x] = g[sy][sx];
      }
    }
    g = n;
  }
  // 行ごとに横ずらし（傾き・しなりの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const scene = function(f, ph) {
    // 山盛りの大豆（一粒ずつ見える）
    ell(10, 13, 6.5, 6, (nx, ny, x, y) => {
      const u = (x + 2 * (Math.floor(y / 3) % 2)) % 4;
      if (u === 0 || y % 3 === 0) return "h";
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (u === 1 && y % 3 === 1) return "l";
      return v > 0.55 ? "k" : v > 0.3 ? "j" : "i";
    });
    // 白木の升
    rect(3, 13, 16, 1, "e");
    rect(4, 14, 14, 6, (x, y) => {
      if (y === 14) return "d";
      if (y === 19) return "a";
      if (x === 4 || x === 17) return "b";
      return (x * 3 + y * 5) % 9 < 2 ? "b" : "c";
    });
    // 跳ねる豆
    [[8, 4], [11, 16], [14, 28]].forEach((b) => {
      const t = (f - b[1]) / 12;
      if (t < 0 || t > 1) return;
      const hh = Math.round(4 * Math.sin(Math.PI * t));
      if (hh < 1) return;
      const y = 6 - hh;
      art(b[0], y, ["lk", "kj"]);
    });
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return setsubun_masu_8bit;
},
function(){
const hina_doll_pair_8bit = (() => {
  // 雛人形　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#5e0a14", "b": "#8e1222", "c": "#c01c2c", "d": "#e8303a", "e": "#ff6a5a", "h": "#8a5412", "i": "#cf8d1e", "j": "#ffcb3d", "k": "#fff09a", "t": "#ecd2b8", "u": "#fff0de", "v": "#fffaf2", "x": "#ff9a8a", "B": "#14101c", "C": "#2c2440", "D": "#4a3e66", "E": "#6e6290", "w": "#ffffff", "y": "#e8e4f2", "z": "#b8b0d0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円（c は 1文字=ベタ / 複数文字=暗→明の球状陰影 / 関数=(nx,ny,x,y)で色決定）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "function") put(x, y, c(nx, ny, x, y));
        else if (c.length === 1) put(x, y, c);
        else {
          const n = c.length;
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          put(x, y, c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]);
        }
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
  function art(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 点(px,py)を中心に画面全体を回転
  function rot(a, px, py) {
    const n = Array.from({ length: S }, () => new Array(S).fill(""));
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) n[y][x] = g[sy][sx];
      }
    }
    g = n;
  }
  // 行ごとに横ずらし（傾き・しなりの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const scene = function(f, ph) {
    // お内裏様
    art(3, 2, [
      "...B...",
      "..BBB..",
      "..BCB..",
      ".BBBBB.",
      ".uuuuu.",
      ".uBuBu.",
      ".uuxuu.",
      "BBBwBBB",
      "BDBwBDB",
      "BBBBBBB",
      "BDBBBDB",
      "BBBBBBB",
      "BBBBBBB",
      "yBDBDBy",
      "DDDDDDD"
    ]);
    // 笏
    const fa = f % 24 < 12 ? 0 : 1;
    put(8, 10 + fa, "k"); put(8, 11 + fa, "j");
    // お雛様
    art(12, 2, [
      "..jkj..",
      ".BBBBB.",
      "BuuuuuB",
      "BuBuBuB",
      "BuuxuuB",
      "BBuuuBB",
      "BBvvvBB",
      "BcdvdcB",
      "BdeeedB",
      "BcdddcB",
      "BcdddcB",
      "BdccccB",
      "cdeeedc",
      "ddddddd",
      "eeeeeee"
    ]);
    // 冠の飾りと扇
    const sw = Math.round(Math.sin(ph * 2));
    put(15 + sw, 3, "k");
    const fb = f % 24 < 12 ? 0 : -1;
    art(14, 10 + fb, ["yky", "zyz"]);
    // 赤い毛氈と金の縁
    rect(2, 17, 18, 3, (x, y) => (y === 17 ? "d" : y === 18 ? "c" : "i"));
    const gx = 2 + Math.floor((f % 24) * 17 / 24);
    put(gx, 19, "k"); put(gx + 1, 19, "j");
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hina_doll_pair_8bit;
},
function(){
const hina_bonbori_8bit = (() => {
  // ぼんぼり　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#3a1a10", "b": "#c8481c", "c": "#f27a22", "d": "#ffa83a", "e": "#ffd466", "f": "#fff0a8", "g": "#fffbe6", "l": "#5a1a10", "m": "#a8281c", "n": "#e03a34", "o": "#ff7a66", "p": "#1c1620", "q": "#3a3040", "r": "#5c4e70", "y": "#fff6c8", "z": "#ffc860", "Y": "#e8c890", "W": "#f6ead2" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && c !== "." && c !== " " && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function get(x, y) { return x >= 0 && y >= 0 && x < S && y < S ? g[y][x] : ""; }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  // 楕円（c は 1文字=ベタ / 複数文字=暗→明の球状陰影 / 関数=(nx,ny,x,y)で色決定）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1) continue;
        if (typeof c === "function") put(x, y, c(nx, ny, x, y));
        else if (c.length === 1) put(x, y, c);
        else {
          const n = c.length;
          const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
          put(x, y, c[Math.max(0, Math.min(n - 1, Math.floor(v * n)))]);
        }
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
  function art(x, y, rows) {
    rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) put(x + i, y + j, row[i]); });
  }
  // 点(px,py)を中心に画面全体を回転
  function rot(a, px, py) {
    const n = Array.from({ length: S }, () => new Array(S).fill(""));
    const cs = Math.cos(a), sn = Math.sin(a);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - px, dy = y - py;
        const sx = Math.round(px + dx * cs + dy * sn), sy = Math.round(py - dx * sn + dy * cs);
        if (sx >= 0 && sy >= 0 && sx < S && sy < S) n[y][x] = g[sy][sx];
      }
    }
    g = n;
  }
  // 行ごとに横ずらし（傾き・しなりの表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c, c2) {
    glint(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      glint(x - k, y, cc); glint(x + k, y, cc); glint(x, y - k, cc); glint(x, y + k, cc);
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
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  const scene = function(f, ph) {
    // 黒い脚の台座
    put(10, 16, "r"); put(10, 17, "q"); put(10, 18, "q");
    art(9, 18, ["r"]); art(11, 18, ["q"]);
    art(7, 19, ["rrqqqqq"]);
    // 赤い縁取り
    rect(5, 14, 11, 2, (x, y) => (y === 14 ? "n" : "m"));
    for (let x = 6; x <= 14; x += 3) put(x, 14, "o");
    // 六角の火袋（内側の灯りがぽわんと強まる）
    const p = 0.5 - 0.5 * Math.cos(ph);
    const L = 2 + Math.round(2 * p);
    const col = "bcdefg";
    for (let y = 5; y <= 13; y++) {
      const edge = y === 5 || y === 13 ? 1 : 0;
      put(5, y, "Y"); put(6, y, col[Math.max(0, L - 2 - edge)]);
      put(7, y, "W");
      for (let x = 8; x <= 12; x++) {
        const c = Math.max(0, L - (Math.abs(x - 10) > 1 ? 1 : 0) - edge - (y > 11 || y < 7 ? 1 : 0));
        put(x, y, col[Math.min(5, c)]);
      }
      put(13, y, "W"); put(14, y, col[Math.max(0, L - 2 - edge)]); put(15, y, "Y");
    }
    for (let x = 6; x <= 14; x++) if (get(x, 9) === "W" || x === 6 || x === 14) put(x, 9, x === 7 || x === 13 ? "Y" : get(x, 9));
    // 赤い笠
    art(4, 3, ["mnnnnnnnnnnnm", "lmmmmmmmmmmml"]);
    art(7, 3, ["oo"]);
  };

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hina_bonbori_8bit;
},
function(){
const koinobori_8bit = (() => {
  // 鯉のぼり　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 銀の竿
    rect(4, 4, 1, 16, "M");
    // 矢車（くるくる回る）
    for (let k = 0; k < 4; k++) {
      const a = ph * 2 + k * Math.PI / 2;
      const ex = 4 + Math.cos(a) * 2.2, ey = 4 + Math.sin(a) * 2.2;
      line(4, 4, ex, ey, k % 2 ? "o" : "d");
      put(ex, ey, k % 2 ? "p" : "e");
    }
    put(4, 4, "o");
    // 三匹の鯉（頭から尾びれへ波打つ）
    const carp = (cy, hi, mid, lo) => {
      for (let i = 0; i < 15; i++) {
        const w = Math.round(Math.sin(ph - i * 0.5) * i * 0.09);
        const rows = i <= 8 ? [-1, 0, 1] : i <= 10 ? [0, 1] : i === 11 ? [0] : i <= 13 ? [-1, 0, 1] : [-1, 1];
        for (const r of rows) {
          let c = r < 0 ? hi : r > 0 ? lo : (i % 2 ? hi : mid);
          if (i >= 12) c = r < 0 ? mid : lo;
          put(5 + i, cy + r + w, c);
        }
        if (i === 0) put(5, cy + w, "K");
        if (i === 2) put(7, cy - 1 + w, "W");
        if (i === 3) put(8, cy - 1 + w, "K");
      }
    };
    carp(7, "J", "I", "H");
    carp(12, "e", "c", "a");
    carp(17, "j", "i", "h");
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
return koinobori_8bit;
},
function(){
const origami_kabuto_8bit = (() => {
  // 折り紙のかぶと　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 紺の三角（左は明るい面、右は暗い面、縁は金）
    poly([[10, 2], [11, 2], [17, 13], [4, 13]], (x, y) => x < 10 ? "h" : x > 11 ? "k" : x === 10 ? "i" : "f");
    line(9, 5, 6, 12, "i");
    line(12, 5, 15, 12, "f");
    // 左右に鋭く立つ金の角
    poly([[3, 8], [7, 13], [3, 13]], (x, y) => x === 3 ? "p" : "o");
    poly([[18, 8], [14, 13], [18, 13]], (x, y) => x === 18 ? "o" : "n");
    // 金の帯
    rect(3, 13, 16, 3, (x, y) => y === 13 ? "p" : y === 15 ? "n" : "o");
    put(10, 14, "k"); put(11, 14, "k");
    // 中央の折り目に沿って走る白い光
    if (f >= 6 && f <= 30) {
      const y = 2 + Math.round((f - 6) * 12 / 24);
      put(10, y, "W"); put(11, y, "W");
      if (y > 3) put(10, y - 1, "p");
    }
    shear(2, 15, (y) => Math.round(Math.sin(ph) * (15 - y) / 12));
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
return origami_kabuto_8bit;
},
function(){
const teruteru_bozu_8bit = (() => {
  // てるてる坊主　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const th = Math.sin(ph);
    // 吊りひも
    rect(11, 2, 1, 3, "M");
    // 丸い頭
    ell(11, 8, 4, 4, ball(["s", "t", "v", "W"]));
    // 白い裾（ひらひら）
    for (let x = 5; x <= 17; x++) {
      const yb = 18 + Math.round(Math.sin(ph * 2 + x * 0.8));
      for (let y = 13; y <= yb; y++) {
        const hw = 3 + (y - 13) * 0.7;
        const d = (x - 11) / hw;
        if (Math.abs(x - 11) > hw) continue;
        let c = d < -0.45 ? "W" : d > 0.5 ? "t" : "v";
        if (y >= 15 && (x === 8 || x === 11 || x === 14)) c = "u";
        if (y === yb && c === "v") c = "u";
        put(x, y, c);
      }
    }
    // 首の赤いリボン
    rect(8, 12, 7, 1, "c");
    put(11, 13, "d"); put(10, 14, "b"); put(12, 14, "b");
    // 顔
    put(9, 8, "K"); put(13, 8, "K");
    put(10, 10, "K"); put(11, 10, "K"); put(12, 10, "K");
    put(8, 9, "x"); put(14, 9, "x");
    shear(2, 20, (y) => Math.round(th * 2 * (y - 2) / 17));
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
return teruteru_bozu_8bit;
},
function(){
const tanabata_bamboo_8bit = (() => {
  // 七夕の笹飾り　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 笹竹の幹
    rect(3, 2, 2, 18, (x) => x === 3 ? "y" : "r");
    for (const ny of [7, 13, 18]) rect(3, ny, 2, 1, "q");
    // 横に伸びる枝
    line(5, 5, 18, 5, "q");
    // 笹の葉（先がそよぐ）
    const sw = (k) => Math.round(Math.sin(ph + k * 1.3));
    [6, 9, 12, 15].forEach((bx, k) => {
      line(bx, 4, bx + 2 + sw(k), 2, "r");
      put(bx + 2 + sw(k), 2, "z");
    });
    line(4, 2, 7 + sw(5), 2, "r");
    // 四色の短冊（交互になびく）
    const tz = [[7, 8, "e", "c"], [10, 6, "p", "o"], [13, 9, "3", "2"], [16, 7, "X", "V"]];
    tz.forEach(([x, len, c1, c2], k) => {
      put(x, 6, "M");
      for (let j = 0; j < len; j++) {
        const dx = Math.round(Math.sin(ph + k * 1.6) * 1.2 * (j + 1) / len);
        put(x + dx, 7 + j, c1);
        put(x + 1 + dx, 7 + j, c2);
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
return tanabata_bamboo_8bit;
},
function(){
const kayaributa_8bit = (() => {
  // 蚊遣り豚　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 白い豚の胴
    ell(10.5, 13.2, 7.4, 5.2, ball(["L", "M", "9", "v", "W"]));
    rect(6, 19, 2, 1, "L"); rect(13, 19, 2, 1, "L");
    put(2, 11, "M"); put(2, 12, "M"); put(3, 10, "M");
    // 耳（先がきらり）
    poly([[11, 7], [15, 7.5], [15, 11]], "v");
    put(14, 9, "X"); put(14, 10, "X");
    put(14, 8, f % 24 < 4 ? "W" : "9");
    // 丸い口（鼻）
    ell(17.5, 13.5, 2.3, 2.4, ball(["V", "X", "Y"]));
    put(18, 13, "K"); put(18, 14, "K");
    put(17, 11, "r");
    // 目とほっぺ
    rect(14, 11, 2, 2, "K"); put(14, 11, "W");
    put(13, 15, "x");
    // 口から昇る白い煙
    for (let k = 1; k <= 9; k++) {
      const y = 10 - k + (k > 8 ? 1 : 0);
      const x = 17 + Math.round(1.2 * Math.sin(k * 0.75 - ph * 2));
      const c = k < 4 ? "W" : k < 7 ? "9" : "M";
      put(x, y, c); put(x + 1, y, c);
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
return kayaributa_8bit;
}
]);
