window.pixelBatch("4881-8bit",[
function(){
const toy_cash_register_8bit = (() => {
  // おもちゃのレジスター　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", R: "#c4487c", Q: "#8c2a5c", S: "#ee6e98", T: "#ff9cb8", U: "#ffd0dc", D: "#62a4f4", B: "#2a47a8", E: "#a8dcff", J: "#b0e468", c: "#d02432", H: "#38953f", C: "#3c72d8", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const open = f < 13 ? 1 : f < 16 ? [0.8, 0.5, 0.2][f - 13] : f < 40 ? 0 : (f - 39) / 9;
    const o = Math.round(open * 2);
    rect(11, 3, 9, 6, "D"); rect(18, 3, 2, 6, "B"); rect(11, 3, 9, 1, "E");
    rect(12, 4, 6, 3, "B");
    if (o > 0) { rect(13, 4, 1, 3, "J"); rect(15, 4, 1, 3, "J"); rect(17, 4, 1, 3, "J"); }
    else { put(13, 6, "J"); put(15, 6, "J"); put(17, 6, "J"); }
    ell(6, 4.5, 1.8, 1.8, "o"); put(5, 4, "p"); rect(6, 6, 1, 3, "n");
    part(() => {
      poly([[5, 9], [19, 9], [21, 16], [3, 16]], "T");
      rect(5, 9, 14, 1, "U");
      rect(19, 14, 2, 2, "R");
    });
    const down = f >= 34 && f < 40 ? 1 : 0;
    ["c", "o", "H", "C"].forEach((c, k) => {
      rect(6 + k * 3, 10, 2, 2, c); put(6 + k * 3, 10, "W");
      const c2 = ["o", "H", "C", "c"][k];
      rect(6 + k * 3, 13 + (k === 2 ? down : 0), 2, 2 - (k === 2 ? down : 0), c2);
    });
    if (o > 0) {
      rect(4, 16, 16, o, "Q");
      for (let k = 0; k < 4; k++) rect(5 + k * 4, 15 + o, 2, 1, k === 2 ? "W" : "o");
    }
    part(() => {
      rect(3, 16 + o, 18, 4, "S");
      rect(3, 16 + o, 18, 1, "U");
      rect(3, 19 + o, 18, 1, "R");
      rect(9, 17 + o, 6, 2, "D"); rect(9, 17 + o, 6, 1, "E");
    });
    if (f < 14) spark(f % 6 < 3 ? 6 : 17, 15, f % 6 < 3 ? 2 : 1);
    if (f < 12) {
      const k = f % 4 < 2 ? 0 : 1;
      dot(3 - k, 2, "o"); dot(9 + k, 2, "o"); dot(6, 2, "o");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toy_cash_register_8bit;
},
function(){
const pedal_car_8bit = (() => {
  // 足こぎ豆自動車　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", T: "#ff9cb8", h: "#9c5430", j: "#e4a468", u: "#f0e8e0", o: "#ffcb3d" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const bob = f % 12 < 6 ? 0 : 1;
    const q = Math.floor(f / 3) % 4;
    const cx = [2, 0, -2, 0][q], cy = [0, 1, 0, -1][q];
    line(11.5, 17, 11.5 + cx, 17.5 + cy, "3");
    rect(11 + cx, 18 + cy, 3, 1, "4");
    part(() => { rect(8, 6 + bob, 2, 5, "h"); rect(8, 6 + bob, 1, 5, "j"); });
    part(() => {
      line(14, 10 + bob, 13, 8 + bob, "3");
      ell(12.5, 6.5 + bob, 1.6, 2.6, "1");
      put(12.5, 6.5 + bob, "K");
    });
    part(() => {
      poly([[3, 11], [5, 9], [8, 9], [9, 11], [13, 11], [15, 9], [19, 9], [21, 12], [21, 16], [3, 16]].map(p => [p[0], p[1] + bob]), "c");
      rect(5, 9 + bob, 3, 1, "e"); rect(15, 9 + bob, 4, 1, "e");
      rect(4, 10 + bob, 2, 1, "T");
      rect(3, 15 + bob, 18, 1, "b");
      rect(3, 13 + bob, 18, 1, "u");
      put(17, 11 + bob, "a"); put(19, 11 + bob, "a");
    });
    put(21, 12 + bob, "o");
    rect(11, 12 + bob, 2, 2, "W"); put(12, 13 + bob, "c");
    for (const wx of [6.5, 17]) {
      part(() => ell(wx, 17.5, 3.4, 3.4, "1"));
      ell(wx, 17.5, 2.3, 2.3, "u");
      ell(wx, 17.5, 1.3, 1.3, "c");
      const s = [[1, 0], [1, 1], [0, 1], [-1, 1]][Math.floor(f / 2) % 4];
      put(wx + s[0] * 1.6, 17.5 + s[1] * 1.6, "3");
      put(wx - s[0] * 1.6, 17.5 - s[1] * 1.6, "3");
      put(wx, 17.5, "W");
    }
    for (let k = 0; k < 2; k++) {
      const u = (f + k * 12) % 24;
      if (u < 12) dot(2, 19 - k * 2 - Math.floor(u / 4), "3");
    }
    if (f % 24 < 8) spark(5, 11 + bob, f % 24 < 4 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pedal_car_8bit;
},
function(){
const gas_station_bldg_8bit = (() => {
  // ガソリンスタンド　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", D: "#62a4f4", E: "#a8dcff", J: "#b0e468", F: "#14442e", o: "#ffcb3d", p: "#fff09a", u: "#f0e8e0" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(3, 19, 18, 1, "4"); rect(3, 20, 18, 1, "2");
    rect(13, 12, 8, 7, "u");
    rect(13, 11, 8, 1, "c");
    rect(14, 13, 3, 3, "D"); put(14, 13, "E"); put(15, 13, "E");
    rect(18, 14, 2, 5, "c"); put(19, 15, "E");
    rect(4, 9, 1, 10, "5"); rect(11, 9, 1, 10, "3");
    part(() => {
      rect(3, 3, 18, 2, "d"); rect(3, 3, 18, 1, "e");
      rect(3, 5, 18, 1, "u");
      rect(3, 6, 18, 2, "c");
      rect(19, 3, 2, 5, "b");
    });
    ell(11.5, 5, 2.4, 2.4, "o");
    put(11, 4, "p"); put(12, 5, "c"); put(11, 6, "c"); put(12, 6, "c");
    const lit = Math.floor(f / 6) % 8;
    [6, 9, 15, 18].forEach((x, k) => {
      put(x, 8, lit > k ? "p" : "2");
      if (lit > k) dot(x, 9, "o");
    });
    part(() => {
      rect(6, 13, 4, 6, "c"); rect(6, 13, 1, 6, "e"); rect(9, 13, 1, 6, "b");
      rect(6, 12, 4, 1, "u");
      rect(7, 14, 2, 2, "F"); put(7, 14, "J");
      rect(7, 17, 2, 1, "u");
    });
    const d = Math.round(2 - 2 * Math.cos(f / 48 * Math.PI * 2));
    line(10, 8, 11, 10 + d, "K");
    part(() => { rect(11, 10 + d, 2, 2, "3"); put(10, 11 + d, "o"); });
    if (f % 6 < 4 && lit > 0 && lit <= 4) spark([6, 9, 15, 18][lit - 1], 8, 1, "p");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gas_station_bldg_8bit;
},
function(){
const gentian_rindo_8bit = (() => {
  // リンドウ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", G: "#21693a", H: "#38953f", I: "#68bf48", L: "#35206a", M: "#53339c", N: "#7650c8", O: "#a27ce4", P: "#d2b4fa", p: "#fff09a", D: "#62a4f4", E: "#a8dcff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const sw = Math.round(Math.sin(ph) * 0.7);
    const sw2 = Math.round(Math.sin(ph + 1.2) * 0.7);
    line(12, 21, 12 + sw, 9, "H"); line(11, 21, 11, 16, "G");
    line(11, 17, 6 + sw2, 12, "G"); line(12, 15, 17 + sw, 11, "G");
    const leaf = (p, c, vx, vy) => part(() => { poly(p, c); line(11.5, 19, vx, vy, "I"); });
    leaf([[12, 20], [7, 16], [3, 17], [6, 20]], "H", 5, 17.5);
    leaf([[12, 20], [17, 16], [21, 17], [18, 20]], "G", 18, 17.5);
    part(() => { poly([[12, 16], [8, 13], [5, 14], [9, 17]], "H"); });
    part(() => { poly([[12, 14], [16, 13], [20, 14], [15, 17]], "H"); });
    const cup = (x, y) => part(() => {
      art([
        "P..O..P",
        "NO.N.ON",
        ".NLLLM.",
        ".ONNMM.",
        "..ONM..",
        "..HHG.."
      ], x - 3, y);
    });
    cup(7 + sw2, 7);
    const bloom = f < 8 ? 0 : f < 22 ? (f - 8) / 14 : f < 40 ? 1 : (47 - f) / 8;
    if (bloom > 0.7) cup(17 + sw, 6);
    else if (bloom > 0.3) part(() => art(["..O..", ".NNM.", ".ONM.", ".ONM.", ".ONM.", ".HHG."], 15 + sw, 6));
    else part(() => art(["..O..", "..N..", ".ONM.", ".OMM.", "..M..", ".HHG."], 15 + sw, 6));
    cup(12 + sw, 3);
    const dy = f % 24;
    part(() => { rect(4, 16 + (dy > 16 ? Math.floor((dy - 16) / 3) : 0), 2, 2, "D"); put(4, 16 + (dy > 16 ? Math.floor((dy - 16) / 3) : 0), "W"); });
    if (dy < 10) spark(4, 15, 1, "E");
    if (bloom === 1) spark(19, 5, f % 8 < 4 ? 2 : 1, "p");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gentian_rindo_8bit;
},
function(){
const tern_bird_8bit = (() => {
  // アジサシ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", K: "#251728", W: "#ffffff", k: "#453049", u: "#f0e8e0", c: "#d02432", e: "#ff6a58", D: "#62a4f4", "<": "#c9d4e6" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const dive = f < 24 ? 0 : Math.sin((f - 24) / 24 * Math.PI);
    const x = Math.round(dive), y = Math.round(dive * 3 + Math.sin(ph * 2) * 0.4);
    const flap = dive > 0.4 ? 0.5 : [1, 1, 0.8, 0.6, 0.3, -0.5, -0.8, -0.5, 0.3, 0.6, 0.8, 1][f % 12];
    const w = flap > 0 ? flap : flap * 0.5;
    const P = p => [p[0] + x, p[1] + y];
    part(() => { poly([[10, 11], [13, 11 - 6 * w], [12, 11 - 8 * w], [16, 11 - 4 * w], [16, 11]].map(P), "3"); });
    part(() => {
      line(8 + x, 12 + y, 3 + x, 9 + y, "u"); line(8 + x, 13 + y, 4 + x, 11 + y, "<");
      line(8 + x, 13 + y, 3 + x, 16 + y, "u"); line(8 + x, 14 + y, 5 + x, 15 + y, "<");
      ell(11 + x, 12.5 + y, 5, 2.6, "u");
      ell(15 + x, 11 + y, 2.8, 2.6, "W");
      rect(8 + x, 14 + y, 7, 1, "<");
    });
    rect(13 + x, 8 + y, 4, 2, "k"); put(17 + x, 9 + y, "k"); put(14 + x, 7 + y, "k"); put(15 + x, 7 + y, "k");
    put(16 + x, 10 + y, "K");
    line(18 + x, 11 + y, 20 + x, 12 + y, "c"); put(18 + x, 10 + y, "e"); put(19 + x, 11 + y, "e");
    const wig = f % 8 < 4 ? 0 : 1;
    part(() => {
      rect(18 + x, 13 + y, 2, 3, "4"); put(18 + x, 13 + y, "K"); put(19 + x, 14 + y, "D");
      put(17 + x + wig, 16 + y, "3"); put(19 + x + wig, 16 + y, "3");
    });
    put(11 + x, 15 + y, "c"); put(13 + x, 15 + y, "c"); put(11 + x, 16 + y, "e"); put(13 + x, 16 + y, "e");
    part(() => {
      poly([[14, 12.5], [11, 12 - 6 * w], [4, 11.5 - 9 * w], [7, 12 - 4 * w], [9, 13.5]].map(P), (a, b) => (a - x < 7 ? "1" : a - x < 10 ? "3" : "5"));
      line(13 + x, 12 + y, 9 + x, 12 - 4 * w + y, "W");
    });
    if (dive > 0.6) { dot(3, 5, "D"); dot(4, 6, "D"); dot(6, 3, "D"); dot(7, 4, "D"); }
    if (f % 16 < 6) { dot(20 + x, 20, "D"); dot(18 + x, 21, "D"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tern_bird_8bit;
},
function(){
const goulash_bowl_8bit = (() => {
  // グヤーシュ煮込み　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "3": "#9396aa", "4": "#bcc0ce", "6": "#a8461a", "7": "#dc6c1e", "8": "#ff9a2e", K: "#251728", W: "#ffffff", k: "#453049", a: "#6e0f1e", b: "#a3162a", c: "#d02432", e: "#ff6a58", g: "#733828", h: "#9c5430", i: "#c47a44", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", J: "#b0e468" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    line(5, 21, 18, 19, "h"); line(5, 19, 18, 21, "g");
    const flame = (x, k) => {
      const h = Math.round(Math.sin(ph * 4 + k * 2));
      poly([[x - 2, 20], [x - 2, 18], [x + 0.5, 15 - h], [x + 2.5, 18], [x + 2, 20]], "7");
      rect(x, 18, 1, 2, "o"); put(x, 17 - h, "8");
    };
    flame(7, 0); flame(16, 2); flame(11, 4);
    const rim = [[3, 9], [3, 7], [4, 6], [6, 5], [8, 4], [9, 4], [14, 4], [15, 4], [17, 5], [19, 6], [20, 7], [20, 9]];
    for (let k = 0; k < rim.length - 1; k++) line(rim[k][0], rim[k][1], rim[k + 1][0], rim[k + 1][1], "3");
    part(() => { rect(9, 3, 6, 2, "h"); rect(9, 3, 6, 1, "i"); });
    part(() => {
      poly([[3, 10], [21, 10], [20, 13], [17, 16], [15, 17], [9, 17], [6, 16], [4, 13]], "1");
      line(5, 12, 6, 14, "3"); put(5, 11, "4");
      rect(8, 16, 8, 1, "k");
    });
    part(() => {
      ell(11.5, 10, 9, 3.4, "3");
      ell(11.5, 10, 7.8, 2.4, "b");
      rect(7, 8, 10, 1, "a");
      put(6, 10, "c"); put(16, 11, "c"); put(9, 11, "c");
    });
    const chunk = (x, y, a, b, k) => {
      const v = Math.round(Math.sin(ph * 3 + k) * 0.6);
      put(x, y + v, a); put(x + 1, y + v, a); put(x, y + 1 + v, b); put(x + 1, y + 1 + v, b);
    };
    chunk(7, 9, "i", "g", 0); chunk(14, 8.6, "p", "n", 2); chunk(11, 10, "h", "g", 4); chunk(17, 9.4, "i", "g", 1);
    put(10, 9, "J"); put(13, 11, "J");
    for (let k = 0; k < 3; k++) {
      const t = (f + k * 5) % 16;
      const x = [10, 15, 6][k], y = [8, 10, 11][k];
      if (t < 6) { put(x, y, "e"); if (t > 2) put(x, y - 1, "c"); }
      else if (t < 9) { dot(x - 1, y - 1, "e"); dot(x + 1, y - 1, "e"); }
    }
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const x = 9 + k * 5 + Math.sin(t * 8 + k), y = 7 - t * 4;
      dot(x, y, "4"); if (t < 0.7) dot(x + 1, y - 1, "4");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return goulash_bowl_8bit;
},
function(){
const sakan_plasterer_8bit = (() => {
  // 左官職人　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", "5": "#e0e4ec", K: "#251728", W: "#ffffff", g: "#733828", h: "#9c5430", i: "#c47a44", j: "#e4a468", u: "#f0e8e0", v: "#fffaf2", t: "#d8ccc8", A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", k: "#453049", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4", T: "#ff9cb8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const a = -Math.cos(ph * 2);
    const tx = 17 + Math.round(Math.sin(ph * 2)), ty = 10 + Math.round(a * 4);
    rect(16, 3, 5, 18, "h");
    put(17, 4, "j"); put(19, 3, "g"); put(20, 5, "g"); put(17, 19, "j"); put(19, 20, "g"); put(16, 20, "g");
    poly([[16, 7], [18, 5], [19, 7], [21, 6], [21, 17], [19, 19], [16, 18]], "v");
    rect(20, 8, 1, 9, "t");
    rect(tx - 1, ty - 3, 1, 7, "W"); put(tx, ty + 4, "u");
    rect(5, 17, 3, 3, "B"); rect(9, 17, 3, 3, "A");
    rect(4, 20, 4, 2, "k"); rect(9, 20, 4, 2, "k");
    part(() => {
      poly([[4, 11], [11, 11], [12, 13], [12, 17], [4, 17]], "C");
      rect(4, 12, 2, 5, "D"); rect(4, 16, 8, 1, "k");
      put(7, 11, "v"); put(8, 12, "v"); put(9, 11, "v");
    });
    part(() => {
      ell(8, 7.5, 3.8, 3.8, "z");
      rect(5, 3, 7, 3, "u"); rect(6, 3, 5, 1, "v");
      put(6, 5, "C"); put(8, 5, "C"); put(10, 5, "C");
      put(3, 5, "u"); put(4, 5, "u"); put(3, 7, "u"); put(4, 6, "u");
    });
    put(9, 7, "K"); put(9, 8, "K"); put(11, 7, "K"); put(11, 8, "K");
    put(8, 9, "T"); put(10, 10, "g");
    part(() => { rect(8, 14, 6, 1, "i"); rect(9, 13, 4, 1, "v"); put(10, 15, "g"); put(10, 16, "g"); });
    part(() => { line(5, 13, 7, 15, "C"); put(9, 15, "z"); put(10, 15, "z"); });
    part(() => { line(11, 13, 12, 13, "D"); line(13, 13, tx - 2, ty + 1, "z"); });
    part(() => {
      rect(tx, ty - 3, 2, 7, "3"); rect(tx, ty - 3, 1, 7, "5");
      put(tx - 1, ty, "h");
    });
    put(tx - 1, ty + 1, "z");
    if (f % 12 < 6) spark(tx + 3, ty - 2, f % 12 < 3 ? 1 : 2, "D");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sakan_plasterer_8bit;
},
function(){
const barometer_aneroid_8bit = (() => {
  // アネロイド気圧計　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", "7": "#dc6c1e", "8": "#ff9a2e", K: "#251728", W: "#ffffff", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", C: "#3c72d8", D: "#62a4f4", b: "#a3162a", c: "#d02432", k: "#453049", u: "#f0e8e0", v: "#fffaf2" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const up = Math.round(Math.sin(ph));
    const sy = 7 - up, cy = 7 + up;
    const ray = f % 12 < 6 ? [[0, -3], [-3, 0], [3, 0], [0, 3]] : [[-2, -2], [2, -2], [-2, 2], [2, 2]];
    ray.forEach(r => put(5 + r[0], sy + r[1], "o"));
    ell(5, sy, 2.3, 2.3, "o"); put(4, sy - 1, "p"); put(5, sy - 1, "p"); put(6, sy + 1, "8");
    ell(16, cy + 0.5, 2, 1.8, "4"); ell(19, cy + 0.5, 2, 1.8, "3"); ell(17.5, cy - 0.8, 2.3, 2.2, "4");
    put(17, cy - 2, "5"); put(16, cy - 1, "5");
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 6) % 12;
      dot(16 + k * 3, cy + 4 + Math.floor(t / 4), "D");
    }
    part(() => ell(11.5, 13.5, 8, 8, (x, y, nx, ny) => (nx + ny < -0.6 ? "p" : nx + ny < 0.4 ? "o" : nx + ny < 1 ? "n" : "m")));
    part(() => ell(11.5, 13.5, 5.8, 5.8, (x, y, nx, ny) => (nx + ny > 0.7 ? "u" : "v")), "m");
    [[8, 17], [6, 13], [8, 10]].forEach(p => put(p[0], p[1], "C"));
    put(11, 8, "k"); put(12, 8, "k");
    [[15, 10], [17, 13], [15, 17]].forEach(p => put(p[0], p[1], "c"));
    const n1 = -Math.PI / 2 + Math.sin(ph) * 0.7 + Math.sin(ph * 6) * 0.1;
    const n2 = -Math.PI / 2 - 0.9 + Math.sin(ph * 2) * 0.12;
    line(11.5, 13.5, 11.5 + Math.cos(n2) * 3.5, 13.5 + Math.sin(n2) * 3.5, "n");
    line(11.5, 13.5, 11.5 + Math.cos(n1) * 4.6, 13.5 + Math.sin(n1) * 4.6, "b");
    rect(11, 13, 2, 2, "o"); put(11, 13, "p");
    if (f % 24 < 8) spark(7, 10, 1, "p");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barometer_aneroid_8bit;
},
function(){
const finger_splint_8bit = (() => {
  // 指の添え木　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", "5": "#e0e4ec", K: "#251728", W: "#ffffff", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4", x: "#b86a52", U: "#ffd0dc", T: "#ff9cb8", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff", t: "#d8ccc8", u: "#f0e8e0", g: "#733828", h: "#9c5430", o: "#ffcb3d", p: "#fff09a" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(6, 19, 11, 3, "C"); rect(6, 19, 11, 1, "D"); rect(14, 20, 3, 2, "B");
    poly([[6, 13], [9, 12], [16, 13], [17, 15], [16, 19], [7, 19], [5, 16]], "z");
    rect(7, 18, 9, 1, "y");
    const curl = (x, y, h) => part(() => { rect(x, y, 3, h, "z"); put(x, y, "Z"); rect(x + 2, y + 1, 1, h - 1, "y"); });
    curl(12, 12, 5); curl(15, 13, 4); curl(18, 15, 3);
    part(() => { line(5, 17, 10, 15, "z"); line(5, 18, 11, 16, "z"); line(11, 15, 12, 16, "z"); });
    put(12, 16, "U");
    part(() => { rect(4, 4, 3, 11, "D"); rect(4, 4, 1, 11, "E"); rect(6, 4, 1, 11, "B"); });
    part(() => { rect(3, 3, 2, 12, "5"); rect(3, 3, 1, 12, "W"); put(4, 14, "3"); });
    part(() => { rect(7, 4, 5, 11, "z"); rect(8, 3, 3, 1, "z"); rect(7, 4, 1, 11, "Z"); rect(11, 4, 1, 11, "y"); });
    rect(8, 4, 3, 2, "U"); put(8, 4, "W"); put(9, 5, "T");
    line(8, 9, 10, 9, "x");
    const w = f < 8 ? 0 : f < 24 ? (f - 8) / 16 : 1;
    const len = f >= 42 ? 0 : Math.round(w * 10);
    const tape = (y, n) => part(() => { rect(3, y, n, 1, "W"); if (n > 8) rect(11, y, n - 8, 1, "t"); });
    tape(7, 10); tape(13, 10);
    if (len > 1) tape(10, len);
    put(7, 8, "Z"); put(7, 11, "Z");
    const rx = f >= 8 && f < 24 ? 5 + len : f >= 24 && f < 30 ? 15 + Math.floor((f - 24) / 3) * 2 : 18;
    const ry = f >= 8 && f < 24 ? 10 : 6;
    part(() => { ell(rx, ry, 2.8, 2.8, "u"); put(rx - 1, ry - 2, "W"); rect(rx, ry, 1, 1, "K"); put(rx - 1, ry, "h"); put(rx + 1, ry, "h"); put(rx, ry - 1, "h"); put(rx, ry + 1, "g"); });
    if (f >= 24 && f % 12 < 9) {
      const k = f % 12 < 4 ? 0 : 1;
      dot(1 + k, 5, "o"); dot(14 + k, 3, "p"); dot(1, 13 - k, "p"); dot(20 + k, 11, "o"); dot(14, 10 - k, "o");
    }
    spark(14, 4 + (f % 12 < 6 ? 1 : 0), f % 24 < 12 ? 1 : 0);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_splint_8bit;
},
function(){
const drill_curls_8bit = (() => {
  // 縦ロールの髪　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4", T: "#ff9cb8", a: "#6e0f1e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const lx = x + 0.013, ly = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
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
  // 重なる部品は下の絵に縁取りを残して区切る
  function part(fn, edge = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) base[y][x] = top[y][x];
        else if (base[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) base[y][x] = edge;
      }
    }
  }
  // 輪郭を付けない光・しぶき・湯気
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "o") {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || (g[y - 1] || [])[x] || (g[y + 1] || [])[x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const st = Math.sin(ph * 2);
    const hop = f % 24 < 12 ? 0 : 1;
    ell(11.5, 8.5 + hop, 6.3, 5.5, "o");
    rect(9, 18, 6, 2, "C");
    poly([[7, 22], [8, 19], [12, 18], [16, 19], [17, 22]], "C");
    put(11, 18, "W"); put(12, 18, "W"); put(11, 19, "W"); put(12, 19, "W");
    part(() => ell(11.5, 11.5 + hop, 5.2, 5, "z"));
    put(8, 14 + hop, "T"); put(15, 14 + hop, "T"); put(11, 15 + hop, "a"); put(12, 15 + hop, "a");
    part(() => {
      poly([[6, 11], [6, 6], [9, 4], [12, 3], [15, 4], [18, 6], [18, 11], [16, 10], [15, 8], [13, 10], [11, 7], [9, 10], [8, 9]].map(p => [p[0], p[1] + hop]), "o");
      rect(9, 4 + hop, 4, 1, "p"); put(10, 3 + hop, "q"); put(11, 3 + hop, "q");
    });
    const drill = (x, d) => {
      const step = 2.7 + st * 0.3;
      for (let k = 3; k >= 0; k--) {
        const y = 10 + hop + k * step;
        const w = 2.5 - k * 0.35;
        const sway = k > 1 ? Math.round(Math.sin(ph * 2 - k * 0.7) * 0.7) : 0;
        part(() => ell(x + sway, y, w, 1.9 - k * 0.1, (a, b, nx, ny) => {
          const s = ny - nx * 0.5 * d;
          return s > 0.4 ? "n" : s < -0.4 ? "p" : "o";
        }), "m");
      }
    };
    drill(5, -1); drill(18, 1);
    for (const x of [5, 18]) {
      part(() => {
        art(["D...C", "CDCCB", "C.C.B"], x - 2, 6 + hop);
        put(x - 1, 9 + hop, "B"); put(x + 1, 9 + hop, "B");
      });
    }
    // 目は髪に隠れないよう最後に描く
    for (const ex of [9, 13]) {
      if (f >= 30 && f < 33) rect(ex, 13 + hop, 2, 1, "K");
      else { rect(ex, 12 + hop, 2, 2, "K"); put(ex, 12 + hop, "W"); }
    }
    if (f % 24 < 8) spark(8, 4 + hop, f % 24 < 4 ? 1 : 2, "p");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return drill_curls_8bit;
}
]);
