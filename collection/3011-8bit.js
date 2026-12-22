window.pixelBatch("3011-8bit",[
function(){
const chozuya_basin_8bit = (() => {
  // 手水舎の水鉢　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#586072", "b": "#7a8497", "c": "#a0abbb", "d": "#c8d1de", "e": "#e8edf4", "p": "#256fa6", "q": "#3f9fd0", "r": "#7fd6ea", "s": "#d8faff", "g": "#2a5a2a", "h": "#3d8a36", "i": "#66b846", "t": "#2d7430", "u": "#4ba043", "v": "#7fcb58", "w": "#b9ee82", "G": "#1d4a22", "l": "#5c3016", "m": "#8f4f22", "n": "#c28040", "o": "#eab36c" };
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
    // 竹の支柱（石の奥）
    rect(15, 3, 3, 10, (x) => (x === 15 ? "w" : x === 16 ? "v" : "u"));
    rect(15, 7, 3, 1, "t"); rect(15, 11, 3, 1, "t");
    // 横竹の水落とし
    rect(8, 4, 8, 1, "w"); rect(8, 5, 8, 1, "u");
    put(8, 5, "G");
    // 石の胴と縁
    const bhw = [7, 7, 7, 7, 6, 6, 5];
    for (let r = 0; r < bhw.length; r++) {
      const y = 13 + r, x0 = 10 - bhw[r], x1 = 10 + bhw[r];
      for (let x = x0; x <= x1; x++) {
        const t = (x - x0) / (x1 - x0);
        put(x, y, t < 0.2 ? "d" : t < 0.45 ? "c" : t < 0.75 ? "b" : "a");
      }
    }
    for (let x = 4; x <= 15; x += 1) if ((x * 5) % 4 === 0) put(x, 17, "a");
    ell(10, 12, 8, 3, (nx, ny) => (nx + ny < -0.2 ? "e" : nx + ny < 0.7 ? "d" : "c"));
    // 水面
    ell(10, 12, 6, 2, (nx, ny) => (ny < -0.4 ? "p" : ny < 0.3 ? "q" : "r"));
    // 苔
    for (const q of [[3, 15, "h"], [4, 16, "i"], [5, 17, "h"], [4, 17, "g"], [3, 14, "g"], [6, 18, "i"], [15, 18, "g"], [16, 16, "h"], [14, 19, "g"], [8, 19, "h"]]) {
      if (get(q[0], q[1])) put(q[0], q[1], q[2]);
    }
    // 流れ落ちる水
    for (let y = 6; y <= 11; y++) put(8, y, y % 3 === 0 ? "r" : "q");
    for (let k = 0; k < 2; k++) put(8, 6 + ((f >> 1) + k * 3) % 6, "s");
    // 波紋
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 1 + t * 5, ry = 0.5 + t * 1.5;
      for (let y = 10; y <= 14; y++) {
        for (let x = 4; x <= 16; x++) {
          const c = get(x, y);
          if (c !== "p" && c !== "q" && c !== "r") continue;
          const d = ((x - 8) / rx) ** 2 + ((y - 12) / ry) ** 2;
          if (d > 0.55 && d <= 1.2 && t < 0.9) put(x, y, "s");
        }
      }
    }
    // 木のひしゃく
    line(3, 12, 2, 6, "n");
    put(2, 6, "o");
    ell(4, 13, 1.6, 1, "mn");
    put(3, 13, "l");
    // 竹口のきらり
    if (f % 24 > 18) star(18, 3, 1, "s", "w");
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
return chozuya_basin_8bit;
},
function(){
const hamaya_arrow_8bit = (() => {
  // 破魔矢　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#7a4a10", "b": "#c98a1c", "c": "#ffd23f", "d": "#fff3a0", "e": "#a8742f", "f": "#d09a4a", "g": "#efc271", "h": "#fbe3a0", "i": "#6e0f1e", "j": "#b01c2c", "k": "#e03a3a", "l": "#ff7a66", "m": "#9aa6c4", "n": "#c9d3e8", "o": "#eef2fb", "p": "#ffffff", "q": "#fff6b8" };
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
    const P = (k) => [4 + k, 16 - k];
    // 矢柄
    for (let k = 6; k <= 14; k++) { const p = P(k); put(p[0], p[1], "h"); put(p[0] + 1, p[1], "f"); }
    // 白い矢羽根
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = ((x - 4) + (16 - y)) / 2, j = ((x - 4) - (16 - y)) / 2;
        if (k < -0.01 || k > 6.01) continue;
        const w = 2.5 - 0.35 * k;
        if (Math.abs(j) > w) continue;
        put(x, y, j < -0.6 ? "p" : j < 0.6 ? "o" : j > w - 0.6 ? "m" : "n");
      }
    }
    // 矢じり
    for (const q of [[16, 4, "n"], [15, 3, "m"], [17, 5, "m"], [17, 3, "p"], [16, 2, "n"], [18, 4, "m"], [18, 2, "n"]]) put(q[0], q[1], q[2]);
    // 赤い結び
    put(10, 10, "k"); put(11, 10, "j");
    // 金の鈴
    art(11, 7, ["dcc", "ccb", "bab"]);
    if (f % 24 >= 8 && f % 24 < 12) put(11, 7, "p");
    // 赤い房（小さく揺れる）
    const s = Math.round(Math.sin(ph * 2));
    put(12, 10, "j");
    art(11, 11, ["lkj", "kkj"]);
    art(11 + s, 13, ["kkj", "kjj"]);
    put(11 + s, 15, "k"); put(13 + s, 15, "j");
    // 羽根に沿って走る淡い光
    const ks = Math.floor(f * 18 / 48) - 2;
    for (let d = 0; d < 2; d++) {
      const kk = ks + d;
      if (kk >= 0 && kk <= 14) { const p = P(kk); if (get(p[0], p[1]) !== "c" && get(p[0], p[1]) !== "d") put(p[0], p[1], "q"); }
    }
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
return hamaya_arrow_8bit;
},
function(){
const bonsho_bell_8bit = (() => {
  // 梵鐘　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#10302f", "b": "#1c5256", "c": "#2c7a74", "d": "#49a08e", "e": "#82caae", "g": "#5a3a14", "h": "#8a5a20", "i": "#c08a30", "j": "#f0c860", "w": "#5a3016", "x": "#8a5028", "y": "#bd7c40", "z": "#e5a868", "t": "#c9a96a", "u": "#8a6a38", "q": "#fff2a8", "r": "#ffd75a" };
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
    // 撞木の位置（x方向の引き）
    let off;
    if (f < 8) off = 3;
    else if (f < 20) off = Math.round(3 * (1 - (f - 8) / 12) ** 2);
    else if (f < 24) off = Math.round((f - 20) / 4);
    else if (f < 40) off = 1 + Math.round(2 * (f - 24) / 16);
    else off = 3;
    const L = 13 + off;
    // 鐘本体
    const hw = [1, 2, 3, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 5];
    for (let r = 0; r < hw.length; r++) {
      const y = 4 + r, x0 = 8 - hw[r], x1 = 8 + hw[r];
      for (let x = x0; x <= x1; x++) {
        const t = (x - x0) / Math.max(1, x1 - x0);
        let c = t < 0.15 ? "d" : t < 0.45 ? "c" : t < 0.75 ? "b" : "a";
        if (t < 0.08 && r > 2) c = "e";
        if (y === 8 || y === 16 || y === 18) c = t < 0.5 ? "i" : "h";
        if (y === 19) c = t < 0.5 ? "h" : "g";
        put(x, y, c);
      }
    }
    for (const q of [[6, 10], [8, 10], [10, 10], [7, 12], [9, 12]]) put(q[0], q[1], "i");
    // 吊り手
    put(7, 2, "i"); put(8, 2, "i"); put(6, 3, "h"); put(9, 3, "h");
    // 撞木を吊る縄
    line(17, 2, L, 11, "t");
    line(17, 2, L + 3, 11, "u");
    // 撞木
    rect(L, 12, 4, 3, (x, y) => (y === 12 ? "z" : y === 13 ? "y" : "x"));
    put(L, 13, "w"); put(L + 3, 13, "w"); put(L + 3, 14, "w");
    // 響きの輪
    if (f >= 20 && f <= 36) {
      const r = 1 + (f - 20) * 0.5;
      for (let y = 1; y <= 20; y++) {
        for (let x = 1; x <= 20; x++) {
          const d = Math.hypot(x - 12, y - 13);
          if (Math.abs(d - r) > 0.55) continue;
          if (r > 5 && (x + y + f) % 2) continue;
          const c = get(x, y);
          if (c && "abcdeghij".includes(c)) put(x, y, "r");
          else if (!c) glint(x, y, "q");
        }
      }
    }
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
return bonsho_bell_8bit;
},
function(){
const mokugyo_drum_8bit = (() => {
  // 木魚　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#3d1410", "b": "#6e2318", "c": "#a13a22", "d": "#c95a2e", "e": "#e8864a", "f": "#ffc08a", "g": "#2e1646", "h": "#52307c", "i": "#7d52ad", "j": "#ad84d9", "k": "#b8761a", "l": "#ffd84a", "m": "#8f5a2a", "n": "#c58a4a", "o": "#f0c382", "p": "#fff0c0", "s": "#1a0a0a" };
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
    let off;
    if (f < 8) off = 3;
    else if (f < 14) off = Math.round(3 * (14 - f) / 6);
    else if (f < 16) off = 0;
    else if (f < 24) off = Math.round(3 * (f - 16) / 8);
    else off = 3;
    const sink = f >= 14 && f <= 16 ? 1 : 0;
    // 座布団
    ell(8, 17, 6.4, 2.4, "ghij");
    for (const x of [4, 6, 8, 10, 12]) put(x, 17, "j");
    // 木魚
    const y0 = sink;
    ell(8, 10 + y0, 6.4, 6.4, "abcde");
    // 鱗の彫り模様
    for (const row of [[6, [4, 7, 10]], [8, [5, 8, 11]], [10, [4, 7, 10]]]) {
      for (const x of row[1]) { put(x, row[0] + y0, "b"); put(x + 2, row[0] + y0, "b"); put(x + 1, row[0] + 1 + y0, "b"); }
    }
    // 横長の口
    for (let x = 4; x <= 12; x++) put(x, 12 + y0, "s");
    put(3, 11 + y0, "s"); put(13, 11 + y0, "s");
    for (let x = 5; x <= 11; x++) put(x, 13 + y0, "e");
    // 尾の持ち手
    put(3, 4 + y0, "c"); put(2, 5 + y0, "b"); put(2, 6 + y0, "b");
    // ばち
    const cx = 14 + off;
    line(19, 2, cx, 6, "m");
    ell(cx, 6, 2, 2, "nop");
    // 打った瞬間のきらめき
    if (f >= 14 && f <= 16) star(12, 3, 1, "p", "l");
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
return mokugyo_drum_8bit;
},
function(){
const orin_bell_8bit = (() => {
  // おりん　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#6e4410", "b": "#a8691a", "c": "#e0a030", "d": "#ffd24a", "e": "#ffee90", "f": "#fffbd0", "g": "#7a0f1e", "h": "#b81c30", "i": "#e63a46", "j": "#ff7a74", "n": "#ece6f2", "o": "#ffffff", "p": "#fff7c8", "t": "#6b3a18", "u": "#9b5e2c", "v": "#c98a48", "w": "#f0c07a" };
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
    let off;
    if (f < 12) off = 2;
    else if (f < 16) off = Math.round(2 * (16 - f) / 4);
    else if (f < 24) off = Math.round(2 * (f - 16) / 8);
    else off = 2;
    // 紅白の座布団
    const cr = [[3, 11], [2, 12], [2, 12], [3, 11]];
    for (let r = 0; r < 4; r++) {
      for (let x = 2; x <= 12; x++) {
        if (x < cr[r][0] || x > cr[r][1]) continue;
        const c = r === 0 ? "i" : r === 3 ? "g" : ((x + r) % 2 ? "o" : "h");
        put(x, 16 + r, c);
      }
    }
    // おりん本体
    const hw = [5, 5, 5, 5, 4, 4, 3, 2];
    for (let r = 0; r < hw.length; r++) {
      const y = 9 + r, x0 = 7 - hw[r], x1 = 7 + hw[r];
      for (let x = x0; x <= x1; x++) {
        const t = (x - x0) / Math.max(1, x1 - x0);
        put(x, y, t < 0.18 ? "e" : t < 0.4 ? "d" : t < 0.65 ? "c" : t < 0.85 ? "b" : "a");
      }
    }
    put(4, 11, "f"); put(4, 12, "f");
    ell(7, 8, 5.6, 2.6, (nx, ny) => (nx + ny < 0 ? "e" : "d"));
    ell(7, 8, 4.2, 1.5, (nx) => (nx < 0 ? "b" : "a"));
    // りん棒
    const tx = 13 + off;
    line(19, 3, tx, 8, "u");
    put(19, 3, "w");
    put(tx, 8, "v"); put(tx, 7, "v");
    // 立ち昇る音の輪
    if (f >= 16 && f <= 44) {
      const t = (f - 16) / 28;
      const cy = 5 - 3 * t, rx = 3 + 3 * t;
      for (let x = Math.ceil(7 - rx); x <= Math.floor(7 + rx); x++) {
        const u = (x - 7) / rx;
        const dy = Math.sqrt(Math.max(0, 1 - u * u)) * 1.2;
        if (t > 0.6 && x % 2) continue;
        glint(x, cy - dy, "e");
        glint(x, cy + dy, "d");
      }
    }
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
return orin_bell_8bit;
},
function(){
const koro_censer_8bit = (() => {
  // 常香炉　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#14262b", "b": "#244249", "c": "#38646a", "d": "#5a8e8c", "e": "#8fbfb0", "f": "#cdeee0", "g": "#6e4a14", "h": "#a8741f", "i": "#e0a838", "j": "#ffe27a", "p": "#6a6670", "q": "#8e8a96", "r": "#b4b0be", "s": "#dcd8e4", "t": "#e8d6b0", "u": "#c9a678", "v": "#ff7a2a", "w": "#ffd24a", "y": "#f4f8ff", "z": "#b8c6e0" };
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
    // 三本脚
    rect(6, 17, 2, 3, (x) => (x === 6 ? "c" : "b"));
    rect(13, 17, 2, 3, (x) => (x === 13 ? "b" : "a"));
    rect(9, 18, 3, 2, (x) => (x === 9 ? "d" : x === 10 ? "c" : "b"));
    // 炉の胴
    ell(10, 13, 7, 4, "abcdef");
    for (let x = 5; x <= 15; x += 2) put(x, 14, "h");
    put(6, 11, "f"); put(5, 12, "e");
    // 金の縁と灰
    ell(10, 9, 7, 2, (nx, ny) => (nx + ny < -0.3 ? "j" : nx + ny < 0.6 ? "i" : "h"));
    ell(10, 9, 5, 1, (nx) => (nx < -0.3 ? "r" : nx < 0.4 ? "q" : "p"));
    // 縁を走る光
    const th = Math.PI * (f % 24) / 24;
    const gx = 10 + 7 * Math.cos(th), gy = 9 + 2 * Math.sin(th);
    put(gx, gy, "j"); put(gx + 1, gy, "s");
    // 線香
    for (const x of [8, 10, 12]) {
      put(x, 8, "u"); put(x, 7, "t"); put(x, 6, "t");
      put(x, 5, (f + x) % 6 < 3 ? "v" : "w");
    }
    // 立ち昇る煙
    [8, 10, 12].forEach((bx, k) => {
      for (let y = 1; y <= 4; y++) {
        if (y === 1 && (f + k * 5) % 3 === 0) continue;
        const x = bx + Math.round(1.4 * Math.sin(y * 1.1 + ph * 2 + k * 2.1));
        glint(x, y, (y + k) % 2 ? "y" : "z");
      }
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
return koro_censer_8bit;
},
function(){
const shinto_gohei_8bit = (() => {
  // 御幣　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#b8a88a", "b": "#dccdb0", "c": "#f4ead2", "d": "#fffaf0", "m": "#8e9bbc", "n": "#b9c4dc", "o": "#e2e8f5", "p": "#ffffff", "q": "#7080a4", "g": "#8a5a20", "h": "#e0a838", "i": "#ffe27a" };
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
    const th = 0.16 * Math.sin(ph) + 0.03 * Math.sin(3 * ph);
    // 白木の棒
    rect(10, 2, 2, 18, (x) => (x === 10 ? "d" : "b"));
    put(10, 3, "c"); put(11, 3, "a");
    // 段々に折られた和紙（下ほど広がる）
    const ww = [5, 4, 4, 3, 2, 1];
    for (const y0 of [4, 10]) {
      for (let i = 0; i < 6; i++) {
        const fl = i > 0 ? Math.round(0.8 * Math.sin(ph * 2 - i * 0.8 + y0)) : 0;
        const wl = ww[i] + fl, wr = ww[i] - fl;
        const y = y0 + i, last = i === 5;
        for (let k = 0; k < wl; k++) put(9 - k, y, last ? "n" : k === wl - 1 ? "o" : k === 0 ? "n" : "p");
        for (let k = 0; k < wr; k++) put(12 + k, y, last ? "n" : k === wr - 1 ? "m" : k === 0 ? "o" : "n");
      }
    }
    // 金の結び
    rect(10, 3, 2, 1, "i");
    rect(10, 16, 2, 1, "h");
    shear(0, 19, (y) => Math.round(th * (18 - y)));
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
return shinto_gohei_8bit;
},
function(){
const lucky_mallet_8bit = (() => {
  // 打ち出の小槌　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "a": "#5e0a14", "b": "#8e1222", "c": "#c01c2c", "d": "#e8303a", "e": "#ff6a5a", "f": "#ffb09a", "g": "#8a5412", "h": "#cf8d1e", "i": "#ffcb3d", "j": "#fff09a", "m": "#5c3016", "n": "#8a5028", "o": "#bd7c40", "p": "#e5a868", "r": "#d02432", "s": "#ff9a8a", "w": "#fffbd0" };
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
    // 振り上げ→ぽんと振り下ろし→戻る
    let deg;
    if (f < 6) deg = 52;
    else if (f < 11) deg = 52 + 14 * (f - 6) / 5;
    else if (f < 15) deg = 66 - 26 * (f - 11) / 4;
    else if (f < 20) deg = 40;
    else if (f < 30) deg = 40 + 12 * (f - 20) / 10;
    else deg = 52;
    const b = deg * Math.PI / 180;
    const wx = Math.cos(b), wy = -Math.sin(b), ux = -wy, uy = wx;
    const E = [3.5, 18], Ln = 11;
    const cxm = E[0] + Ln * wx, cym = E[1] + Ln * wy;
    const HL = 5, HR = 3.5;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const rx = x - cxm, ry = y - cym;
        const s = rx * wx + ry * wy, t = rx * ux + ry * uy;
        if (Math.abs(t) <= HL && Math.abs(s) <= HR && !(Math.abs(t) > HL - 0.9 && Math.abs(s) > HR - 0.9)) {
          const sh = s / HR;
          let c;
          if (Math.abs(t) > HL - 1.6) c = sh > 0.3 ? "j" : sh > -0.4 ? "i" : "h";
          else {
            const v = 0.5 + 0.5 * sh * 0.9;
            c = "bcdef"[Math.max(0, Math.min(4, Math.floor(v * 5)))];
          }
          if (Math.abs(t) > HL - 0.6) c = sh > 0 ? "i" : "g";
          if (Math.hypot(rx, ry) <= 1.7) c = Math.hypot(rx + 0.6, ry + 0.6) <= 0.9 ? "j" : "i";
          put(x, y, c);
        } else if (Math.abs(t) <= 0.95 && s < -HR + 0.4 && s >= -Ln - 0.4) {
          put(x, y, s < -Ln + 0.6 ? "n" : t < 0 ? "p" : "o");
        }
      }
    }
    // 赤い房ひも
    const kx = cxm + (-HR - 2.6) * wx, ky = cym + (-HR - 2.6) * wy;
    put(kx, ky, "r"); put(kx + 1, ky, "d");
    const sw = Math.round(Math.sin(ph * 2));
    put(kx + 1, ky + 1, "r"); put(kx + 1 + sw, ky + 2, "r"); put(kx + 2 + sw, ky + 2, "c");
    put(kx + sw, ky + 3, "r"); put(kx + 1 + sw, ky + 3, "d"); put(kx + 2 + sw, ky + 3, "c");
    // 金の星粒
    if (f >= 14 && f < 30) {
      const t = f - 14;
      if (t % 6 < 4) glint(cxm + 5.5, cym - 4, "j");
      if ((t + 2) % 6 < 4) glint(cxm + 6.5, cym + 1, "w");
      if ((t + 4) % 6 < 4) glint(cxm + 1, cym + 6.5, "j");
    }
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
return lucky_mallet_8bit;
},
function(){
const kadomatsu_8bit = (() => {
  // 門松　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "e": "#1e5a2a", "f": "#2f8a3e", "g": "#58bb55", "h": "#a6e87a", "G": "#123a1c", "I": "#e8f8c8", "i": "#123a24", "j": "#1e6a34", "k": "#3a9a44", "l": "#76cf5c", "a": "#7a5416", "b": "#a87a22", "c": "#d4a640", "d": "#f2d278", "s": "#8a6a30", "t": "#6a3a1c", "u": "#8a5230", "v": "#d02a3a", "w": "#ff6a78", "W": "#ffffff" };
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
    // 梅の枝（右奥）
    line(14, 7, 19, 3, "a");
    const fl = Math.round(Math.sin(ph * 2));
    for (const q of [[16, 3 + fl], [18, 5 - fl], [13, 5]]) {
      put(q[0], q[1], "w"); put(q[0] + 1, q[1], "v"); put(q[0], q[1] + 1, "v"); put(q[0] + 1, q[1] + 1, "v");
    }
    // 三本の青竹（斜めに切った口）
    const stalks = [[4, 8, [12]], [8, 3, [7, 11]], [12, 6, [10]]];
    for (const st of stalks) {
      const x0 = st[0], y0 = st[1];
      art(x0, y0, ["..Ii", "Iiij"]);
      for (let y = y0 + 2; y <= 14; y++) art(x0, y, ["lkkj"]);
      for (const ny of st[2]) rect(x0, ny, 4, 1, "i");
    }
    // 松葉（手前の根元）
    const rays = [[-3, -1], [-3, -3], [-1, -5], [1, -5], [3, -3], [3, -1]];
    [[6, 14], [14, 14]].forEach((bs, n) => {
      rays.forEach((r, i) => {
        if (n === 0 && r[0] > 1) return;
        if (n === 1 && r[0] < -1) return;
        const sw = Math.round(0.8 * Math.sin(ph + i * 0.9 + n * 2));
        line(bs[0], bs[1], bs[0] + r[0] + sw, bs[1] + r[1], i % 2 ? "e" : "f");
        put(bs[0] + r[0] + sw, bs[1] + r[1], "h");
      });
    });
    // わら菰
    for (let y = 14; y <= 19; y++) {
      const x0 = y === 14 || y === 19 ? 4 : 3, x1 = y === 14 || y === 19 ? 17 : 18;
      for (let x = x0; x <= x1; x++) {
        let c = (x * 7) % 5 === 0 ? "b" : (x * 3) % 7 === 1 ? "d" : "c";
        if (y === 15 || y === 18) c = (x % 2) ? "u" : "t";
        put(x, y, c);
      }
    }
    // 竹の切り口のきらり
    if (f % 24 >= 16 && f % 24 < 21) star(11, 2, 1, "W");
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
return kadomatsu_8bit;
},
function(){
const kagamimochi_8bit = (() => {
  // 鏡餅　12fps・48コマ
  const S = 22, N = 48;
  const pal = { "K": "#251728", "s": "#9fa9c8", "t": "#c8d1e8", "u": "#e8eef9", "v": "#fbfdff", "W": "#ffffff", "m": "#a8783a", "n": "#d4a468", "o": "#efcb90", "p": "#fbe6bd", "q": "#7a5224", "a": "#b84a08", "b": "#ee7a14", "c": "#ffa82e", "d": "#ffd982", "e": "#1e5a2a", "f": "#2f8a3e", "g": "#58bb55", "h": "#a6e87a" };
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
    // 三方
    rect(3, 16, 16, 1, "p"); rect(3, 17, 16, 1, "o");
    rect(6, 18, 10, 1, "n"); rect(5, 19, 12, 1, "m");
    put(10, 18, "q"); put(11, 18, "q");
    // 白い紙
    rect(3, 15, 16, 1, "v");
    put(2, 16, "t"); put(19, 16, "t");
    // 二段の餅（もちっと弾む）
    const sn = Math.sin(ph);
    const ryb = 2.7 + 0.4 * sn, rxb = 7 - 0.4 * sn;
    const cyb = 15 - ryb, topb = cyb - ryb;
    ell(10, cyb, rxb, ryb, "stuvv");
    const rys = 2.2 - 0.1 * sn, cys = topb - 0.8;
    ell(10, cys, 5, rys, "stuvv");
    // 葉付きの橙
    const cyo = cys - 2.7;
    ell(10, cyo, 2.8, 2.2, "abcd");
    put(10, cyo - 3, "f"); put(11, cyo - 3, "g"); put(12, cyo - 2, "f");
    if (f % 24 >= 10 && f % 24 < 14) put(9, cyo - 1, "W");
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
return kagamimochi_8bit;
}
]);
