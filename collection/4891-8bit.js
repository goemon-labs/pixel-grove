window.pixelBatch("4891-8bit",[
function(){
const snowball_pile_8bit = (() => {
  // 雪合戦の雪玉と旗　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", K: "#251728", W: "#ffffff", h: "#9c5430", j: "#e4a468", o: "#ffcb3d", b: "#a3162a", c: "#d02432", e: "#ff6a58", s: "#b8a6a8", v: "#fffaf2", "<": "#c9d4e6", D: "#62a4f4", E: "#a8dcff" };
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
    rect(19, 3, 1, 15, "h"); put(19, 2, "o");
    const wave = x => Math.round(Math.sin(ph * 4 - x * 0.9) * (19 - x) * 0.18);
    for (let x = 12; x < 19; x++) {
      const half = Math.ceil((x - 11) / 2.6);
      const c = Math.cos(ph * 4 - x * 0.9);
      rect(x, 6 - half + wave(x), 1, half * 2, c > 0.4 ? "e" : c < -0.4 ? "b" : "c");
    }
    const ball = (x, y, r) => part(() => {
      ell(x, y, r, r, (a, b, nx, ny) => (nx + ny > 0.3 ? "<" : "v"));
      if (r > 1.5) put(x - 1, y - 1, "W");
    }, "3");
    const t = f < 8 ? -1 : (f - 8) / 40;
    ball(6, 15, 2.6); ball(11, 15, 2.6); ball(16, 15, 2.6); ball(8.5, 11, 2.6); ball(13.5, 11, 2.6);
    if (t < 0 || t > 0.75) {
      const r = t < 0 ? 2.6 : Math.min(2.6, (t - 0.75) * 12);
      if (r > 0.8) ball(11, 7, r);
    }
    const sack = (x, w) => part(() => {
      rect(x + 1, 17, w - 2, 1, "v"); rect(x, 18, w, 2, "v"); rect(x + 1, 20, w - 2, 1, "<");
      rect(x, 19, w, 1, "<"); put(x + w - 2, 18, "h"); put(x + w - 2, 19, "h"); put(x + 2, 19, "s");
    });
    sack(3, 9); sack(12, 9);
    if (t >= 0 && t <= 0.35) {
      const u = t / 0.35;
      const x = 11 - u * 5.5, y = 7 - Math.sin(u * Math.PI * 0.6) * 3.5;
      ball(x, y, 2.2);
      dot(x + 4, y + 1, "D"); dot(x + 3, y + 2, "D");
    } else if (t > 0.35 && t < 0.62) {
      const u = (t - 0.35) / 0.27;
      for (let k = 0; k < 6; k++) {
        const a = k / 6 * Math.PI * 2 + 0.3;
        const x = 6 + Math.cos(a) * (1 + u * 3), y = 4.5 + Math.sin(a) * (1 + u * 2.5) + u * u * 2;
        part(() => { put(x, y, "v"); if (u < 0.5) { put(x + 1, y, "<"); put(x, y + 1, "<"); } });
      }
      if (u < 0.3) ell(6, 4.5, 2, 2, "v");
    }
    for (let k = 0; k < 4; k++) {
      const x = 2 + (k * 7) % 9, y = 2 + ((k * 11 + Math.floor(f / 2)) % 24);
      if (y < 9) dot(x, y, k % 2 ? "D" : "E");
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
return snowball_pile_8bit;
},
function(){
const auto_plant_waterer_8bit = (() => {
  // 自動水やり機　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", "6": "#a8461a", "7": "#dc6c1e", "8": "#ff9a2e", "9": "#ffc860", K: "#251728", W: "#ffffff", t: "#d8ccc8", u: "#f0e8e0", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", E: "#a8dcff", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468", V: "#1e6878", X: "#35a8b4", f: "#4a2418" };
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
    const t = f % 16;
    const perk = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 40 ? 1 : (48 - f) / 8;
    const level = 13 + Math.round(perk);
    rect(3, 10, 8, 11, "5");
    rect(4, level, 6, 20 - level, "C"); rect(4, level, 6, 1, "E"); rect(9, level + 1, 1, 19 - level, "B");
    put(5 + (f % 24 < 12 ? 0 : 2), 18 - Math.floor((f % 12) / 4), "D");
    rect(4, 11, 1, 8, "W");
    part(() => { rect(4, 6, 7, 4, "u"); rect(4, 6, 7, 1, "W"); rect(9, 7, 2, 3, "t"); rect(3, 10, 8, 1, "3"); });
    rect(5, 7, 2, 2, t < 8 ? "J" : "H");
    put(8, 8, "1"); put(9, 8, "1");
    const tube = [[8, 6], [8, 5], [8, 4], [9, 4], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 4], [16, 4], [16, 5], [16, 6]];
    tube.forEach((p, k) => put(p[0], p[1], (k + 48 - f) % 4 === 0 ? "E" : "X"));
    rect(15, 6, 3, 2, "3"); rect(15, 6, 1, 2, "4");
    const p = perk;
    line(16, 16, 16, 12, "G");
    const leaf = (x, y) => part(() => { poly([[16, 14], [(16 + x) / 2, (14 + y) / 2 - 2], [x, y], [(16 + x) / 2, (14 + y) / 2 + 1.5]], "H"); line(16, 14, x, y, "J"); });
    leaf(11.5, 17 - p * 5);
    leaf(20, 17 - p * 5);
    leaf(16 - p * 2, 12 - p * 2);
    part(() => { poly([[12, 17], [21, 17], [19, 22], [14, 22]], "7"); rect(12, 15, 9, 2, "8"); rect(12, 15, 3, 1, "9"); rect(19, 17, 1, 3, "6"); });
    rect(13, 15, 7, 1, "f");
    if (t < 13) {
      const y = 9 + t * 0.4;
      dot(16, y, "D"); dot(16, y + 1, "C");
    } else {
      dot(15, 13, "D"); dot(17, 13, "D");
    }
    if (p > 0.9) { spark(19, 8, f % 8 < 4 ? 2 : 1, "J"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return auto_plant_waterer_8bit;
},
function(){
const lactic_mini_bottle_8bit = (() => {
  // 乳酸菌飲料の小瓶　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", "7": "#dc6c1e", "8": "#ff9a2e", "9": "#ffc860", K: "#251728", W: "#ffffff", p: "#fff09a", q: "#fffbd6", o: "#ffcb3d", j: "#e4a468", c: "#d02432", u: "#f0e8e0", n: "#cf8d1e" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
    const half = [3, 3, 4, 5, 5, 5, 4, 4, 4, 5, 5, 5, 4];
    const level = f < 10 ? 10 : f < 38 ? 10 + (f - 10) * 0.36 : f < 40 ? 20 : 20 - (f - 39) * 1.25;
    const lv = Math.round(level);
    const down = f < 4 ? 0 : f < 8 ? (f - 4) / 4 : f < 40 ? 1 : f < 44 ? 1 - (f - 40) / 4 : 0;
    half.forEach((w, j) => {
      const y = 9 + j;
      for (let x = 11 - w; x <= 12 + w; x++) {
        const liq = y >= lv;
        const c = x > 10 + w ? (liq ? "7" : "9") : x === 12 - w ? "q" : liq ? (x > 7 + w ? "8" : x < 14 - w ? "p" : "9") : (x > 8 + w ? "j" : "q");
        put(x, y, y === lv ? "q" : c);
      }
    });
    part(() => {
      rect(7, 6, 10, 3, "4"); rect(7, 6, 3, 3, "5"); rect(15, 6, 2, 3, "3"); rect(8, 5, 8, 1, "W");
      for (let x = 8; x < 16; x += 2) put(x, 8, "3");
    });
    const tip = Math.round(5 + down * 13);
    const top = Math.round(3 + down);
    for (let y = top; y <= tip; y++) {
      const x = y > 8 ? 14 - (y - 8) * 0.22 : 14 + (8 - y) * 0.45;
      const stripe = (y + 48) % 4 < 2;
      if (y > 8) { put(x, y, y >= lv ? "n" : "c"); }
      else { put(x, y, stripe ? "c" : "u"); put(x + 1, y, stripe ? "c" : "u"); }
    }
    if (tip > 8) put(14, 8, "2");
    if (f >= 7 && f < 12) { dot(10, 3, "o"); dot(11, 2, "o"); dot(18, 6, "o"); dot(19, 5, "o"); }
    if (f >= 12 && f < 38) {
      for (let k = 0; k < 2; k++) {
        const y = 19 - ((f + k * 6) % 12) * 0.6;
        if (y > lv + 1) put(9 + k * 5, y, "q");
      }
    }
    if (f % 24 < 10) spark(8, 13, 1);
    spark(19, 11, f % 12 < 6 ? 1 : 2);
    spark(4, 16, f % 12 < 6 ? 2 : 1);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lactic_mini_bottle_8bit;
},
function(){
const sand_art_bottle_8bit = (() => {
  // 色砂の地層瓶　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", "7": "#dc6c1e", "8": "#ff9a2e", K: "#251728", W: "#ffffff", ">": "#eef4fc", h: "#9c5430", i: "#c47a44", j: "#e4a468", B: "#2a47a8", C: "#3c72d8", b: "#a3162a", d: "#ec3d3c", t: "#d8ccc8", V: "#1e6878", X: "#35a8b4", n: "#cf8d1e", o: "#ffcb3d" };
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
    const half = y => y < 8 ? 3 : y < 9 ? 5 : y < 10 ? 6 : y < 20 ? 7 : 6;
    const cols = ["C", "8", "W", "X", "d", "o"];
    for (let y = 6; y <= 20; y++) {
      const w = half(y);
      for (let x = 12 - w; x <= 11 + w; x++) {
        let c = x === 12 - w ? ">" : x === 11 + w ? "4" : "5";
        if (x > 12 - w && x < 11 + w && y >= 11 + Math.round(Math.abs(x - 11.5) * 0.18) && y < 20) {
          const d = (((y - f / 4 + Math.sin(x * 0.75) * 0.9) % 12) + 12) % 12;
          c = cols[Math.floor(d / 2) % 6];
        }
        put(x, y, c);
      }
    }
    for (let k = 0; k < 3; k++) put(11 + k % 2, 7 + ((k * 2 + f) % 5) * 0.9, k % 2 ? "8" : "o");
    put(6, 11, "W"); put(6, 12, "W"); put(6, 13, "W"); put(6, 14, "W");
    part(() => { rect(8, 4, 8, 2, "4"); rect(8, 4, 3, 1, ">"); });
    part(() => { rect(9, 2, 6, 3, "i"); rect(9, 2, 6, 1, "j"); rect(14, 3, 1, 2, "h"); put(11, 3, "h"); });
    part(() => { rect(9, 6, 6, 1, "i"); });
    part(() => { line(14, 7, 17, 9, "h"); poly([[16, 9], [20, 10], [19, 14], [15, 13]], "j"); put(17, 10, "h"); });
    if (f % 24 < 10) spark(7, 9, f % 24 < 5 ? 1 : 2);
    spark(19, 4, f % 12 < 6 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sand_art_bottle_8bit;
},
function(){
const field_hockey_stick_8bit = (() => {
  // フィールドホッケー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", K: "#251728", W: "#ffffff", k: "#453049", u: "#f0e8e0", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", o: "#ffcb3d", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468" };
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
    const ang = f < 14 ? -0.3 * (f / 14) : f < 18 ? -0.3 + (f - 14) / 4 * 0.4 : f < 30 ? 0.1 : f < 42 ? 0.1 * (1 - (f - 30) / 12) : 0;
    const a = -ang, ox = 5, oy = 4;
    const T = p => [ox + (p[0] - ox) * Math.cos(a) - (p[1] - oy) * Math.sin(a), oy + (p[0] - ox) * Math.sin(a) + (p[1] - oy) * Math.cos(a)];
    const path = [[4, 4], [7, 8], [9, 12], [11, 15], [13, 17], [15, 17], [16, 15]].map(T);
    part(() => {
      for (let k = 0; k < path.length - 1; k++) {
        const p = path[k], q = path[k + 1];
        const c = k < 2 ? "k" : "C";
        line(p[0], p[1], q[0], q[1], c);
        line(p[0] + 1, p[1], q[0] + 1, q[1], k < 2 ? "2" : "B");
        if (k >= 2) { line(p[0], p[1] + 1, q[0], q[1] + 1, "C"); line(p[0] - 1, p[1], q[0] - 1, q[1], "D"); }
      }
      put(path[2][0], path[2][1], "o"); put(path[2][0] + 1, path[2][1], "o");
    });
    part(() => { rect(3, 20, 18, 1, "H"); rect(4, 21, 16, 1, "G"); for (let x = 4; x < 21; x += 2) put(x, 19, x % 4 ? "I" : "J"); });
    let bx = 19, by = 17, br = true;
    if (f >= 17 && f < 30) {
      const u = (f - 17) / 13;
      bx = 19; by = 17 - Math.sin(u * Math.PI * 0.62) * 13;
    } else if (f >= 30 && f < 36) br = false;
    else if (f >= 36 && f < 42) bx = 19 + Math.round((41 - f) / 6);
    if (br) part(() => { ell(bx, by, 1.8, 1.8, "u"); put(bx - 1, by - 1, "W"); put(bx, by, "W"); put(bx + 1, by + 1, "4"); });
    if (f >= 17 && f < 20) spark(18, 18, 3);
    if (f >= 17 && f < 24) { dot(bx - 1, by + 3, "D"); dot(bx - 1, by + 4, "D"); dot(bx + 1, by + 4, "D"); }
    if (f >= 17 && f < 31) {
      const u = (f - 17) / 14;
      [[-5, -5], [-2, -8], [1, -4], [3, -7], [-6, -2]].forEach((v, k) => {
        const x = 18 + v[0] * u, y = 19 + v[1] * u + u * u * 5;
        dot(x, y, k % 2 ? "I" : "J");
      });
    }
    if (f < 14) spark(19, 12, f % 7 > 1 && f % 7 < 4 ? 2 : 1);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return field_hockey_stick_8bit;
},
function(){
const almiraj_8bit = (() => {
  // 一角うさぎアルミラージ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "2": "#6c6e86", K: "#251728", W: "#ffffff", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6", k: "#453049", O: "#a27ce4", T: "#ff9cb8", b: "#a3162a", R: "#c4487c", g: "#733828" };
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
    const t = f % 24;
    const up = [0, 0, 0, -1, 0, 1, 1, 1, 1, 1, 1, 0, 0, -1, -1, 0, 0, 0, 0, 0, 0, 0, 0, 0][t];
    const y = up < 0 ? 0 : -up, sq = up < 0 ? 1 : 0, air = up > 0 ? 1 : 0;
    ell(17.5, 16 + y, 2.5, 2.5, "p"); put(18, 15 + y, "q");
    const droop = f >= 40 && f < 44 ? 1 : 0;
    part(() => { poly([[7, 11], [3, 4 + sq], [5, 3 + sq], [11, 9]].map(p => [p[0], p[1] + y]), "o"); line(5, 5 + sq + y, 8, 9 + y, "T"); });
    part(() => { poly([[16, 11], [21, 4 + sq + droop], [19, 3 + sq + droop], [12, 9]].map(p => [p[0], p[1] + y]), "o"); line(19, 5 + sq + droop + y, 15, 9 + y, "T"); });
    part(() => ell(11.5, 17 + y + sq * 0.5, 6, 3.6 - sq * 0.4, "o"));
    for (const x of [7, 14]) {
      part(() => { rect(x, 19 + y - air, 3, 2, "p"); put(x + 1, 20 + y - air, "n"); });
    }
    part(() => ell(11.5, 12.5 + y + sq, 6.2, 4.8, "o"), "n");
    put(5, 14 + y + sq, "o"); put(18, 14 + y + sq, "n");
    ell(11.5, 15 + y + sq, 2.8, 1.8, "q");
    for (const ex of [8, 14]) {
      if (f >= 33 && f < 36) rect(ex, 13 + y + sq, 2, 1, "K");
      else { rect(ex, 12 + y + sq, 2, 3, "K"); put(ex, 12 + y + sq, "W"); put(ex + 1, 14 + y + sq, "b"); }
    }
    rect(11, 14 + y + sq, 2, 1, "R"); put(11, 15 + y + sq, "g"); put(12, 15 + y + sq, "g");
    put(7, 15 + y + sq, "T"); put(16, 15 + y + sq, "T");
    part(() => art([".O", ".k", "Ok", "kO", "OOkk", "kkOO"].map((r, j) => (j < 4 ? "." + r + "." : r)), 10, 3 + y + sq));
    const g1 = f % 24;
    if (g1 >= 3 && g1 < 15) spark(11, 3 + y, g1 < 6 || g1 > 11 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return almiraj_8bit;
},
function(){
const loose_socks_8bit = (() => {
  // ルーズソックス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", o: "#ffcb3d", y: "#e89c74", z: "#ffc8a0", Z: "#ffe2c4", s: "#b8a6a8", t: "#d8ccc8", u: "#f0e8e0", v: "#fffaf2", A: "#1c2a6e", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4" };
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
    const slip = f < 8 ? 0 : f < 28 ? (f - 8) / 20 : f < 34 ? 1 : f < 40 ? 1 - (f - 34) / 6 : 0;
    const leg = (x, dir, ph1) => {
      part(() => { rect(x + 1, 4, 4, 9, "z"); rect(x + 1, 4, 1, 9, "Z"); rect(x + 4, 4, 1, 9, "y"); });
      const top = 8 + Math.round(slip * 2 * ph1);
      part(() => {
        for (let y = top; y <= 17; y++) {
          const k = (y - top) % 3;
          const w = k === 2 ? 0 : 1;
          rect(x + 1 - w, y, 4 + w * 2, 1, k === 2 ? "t" : "v");
          if (k === 0) { put(x + 1 - w, y, "W"); put(x + 2 - w, y, "W"); }
          if (k === 1) { put(x + 4 + w, y, "t"); put(x + 2 + (dir > 0 ? 1 : 0), y, "s"); }
        }
      });
      part(() => {
        const l = x + (dir < 0 ? -1 : 0);
        rect(l + 1, 18, 5, 1, "i");
        rect(l, 19, 7, 2, "h");
        rect(l, 21, 7, 1, "f");
        put(l + 1, 19, "Z"); put(l + 3, 18, "o"); put(l + (dir < 0 ? 6 : 0), 20, "g");
      });
    };
    leg(4, -1, 1);
    leg(14, 1, 0.8);
    part(() => {
      poly([[5, 3], [19, 3], [21, 7], [3, 7]], (x, y) => (y === 5 ? "v" : ["A", "B", "C"][x % 3]));
    });
    if (f >= 40 && f < 47) { dot(2, 10, "D"); dot(3, 11, "D"); dot(21, 10, "D"); dot(20, 11, "D"); }
    if (f % 24 < 10) spark(11, 10, f % 24 < 5 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return loose_socks_8bit;
},
function(){
const takin_8bit = (() => {
  // ターキン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a4a62", "2": "#6c6e86", "3": "#9396aa", "4": "#bcc0ce", K: "#251728", W: "#ffffff", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#4a2418", g: "#733828", h: "#9c5430", k: "#453049", G: "#21693a", H: "#38953f", I: "#68bf48", J: "#b0e468", "<": "#c9d4e6", ">": "#eef4fc" };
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
    const graze = f < 6 ? 0 : f < 14 ? (f - 6) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const chew = f >= 14 && f < 30 && f % 6 < 3 ? 1 : 0;
    const hy = Math.round(graze * 3);
    const leg = (x, c) => { rect(x, 15, 2, 4, c); rect(x, 19, 2, 1, "g"); };
    leg(11, "m"); leg(19, "m");
    line(20, 9, 21, 12 + Math.round(Math.sin(ph * 3) * 0.6), "n");
    ell(15, 11.5, 6, 5, "o");
    ell(12, 10, 4.5, 4.8, "o");
    rect(11, 6, 6, 1, "p"); rect(13, 16, 7, 1, "n");
    [[14, 9], [17, 11], [15, 13], [19, 13], [12, 12]].forEach(p => put(p[0], p[1], "n"));
    leg(9, "n"); leg(16, "n");
    part(() => {
      line(11, 9, 8, 10 + hy, "o"); line(11, 10, 8, 11 + hy, "o"); line(12, 11, 9, 13 + hy, "n");
      ell(7, 10 + hy, 3.6, 3.6, "o");
      put(6, 8 + hy, "p");
    });
    part(() => { rect(10, 8 + hy, 2, 2, "n"); }, "m");
    part(() => {
      ell(5, 13 + hy, 2.6, 2.4, "k");
      rect(4, 9 + hy, 3, 3, "h");
    }, "f");
    put(4, 12 + hy, "1"); put(3, 14 + hy, "K"); put(5, 14 + hy, "K");
    if (chew) put(4, 15 + hy, "K");
    put(7, 10 + hy, "K"); put(6, 9 + hy, "W");
    part(() => {
      line(6, 7 + hy, 4, 6 + hy, "2"); line(4, 6 + hy, 3, 4 + hy, "2"); put(4, 3 + hy, "1");
      line(8, 7 + hy, 9, 5 + hy, "3"); line(9, 5 + hy, 12, 4 + hy, "3"); put(13, 3 + hy, "4");
      rect(5, 7 + hy, 4, 2, "2"); put(6, 7 + hy, "4");
    });
    part(() => {
      rect(3, 20, 18, 2, "G"); rect(3, 20, 18, 1, "H");
      for (let x = 4; x < 21; x += 3) put(x + (x % 2 ? Math.round(Math.sin(ph * 2 + x) * 0.6) : 0), 19, "I");
    });
    if (graze > 0.8) { dot(3, 18 + chew, "J"); dot(6, 18 - chew, "J"); }
    if (graze < 0.3) {
      const t = f >= 36 ? f - 36 : f + 12;
      if (t < 14) {
        const x = 2, y = 15 + t / 6;
        dot(x, y, ">"); dot(x + 1, y, "<"); if (t > 4) { dot(x, y + 1, "<"); dot(x + 1, y - 1, ">"); }
      }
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
return takin_8bit;
},
function(){
const lamington_8bit = (() => {
  // ラミントン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", K: "#251728", W: "#ffffff", f: "#4a2418", g: "#733828", h: "#9c5430", i: "#c47a44", u: "#f0e8e0", v: "#fffaf2", a: "#6e0f1e", c: "#d02432", e: "#ff6a58", o: "#ffcb3d", p: "#fff09a", q: "#fffbd6", "<": "#c9d4e6", ">": "#eef4fc", s: "#b8a6a8" };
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
    const gap = Math.round(1.5 + 1.5 * Math.cos(ph));
    const hop = gap > 2 && f % 6 < 3 ? 1 : 0;
    part(() => { ell(11.5, 19, 9.3, 2.8, "<"); ell(11.5, 18.5, 8, 1.8, ">"); });
    const flake = (x, y, c) => put(x, y, c);
    const left = () => {
      const x = 4 - Math.floor(gap / 2), y = 9 - hop;
      part(() => {
        rect(x, y, 6, 10, "g");
        poly([[x, y], [x + 4, y - 4], [x + 10, y - 4], [x + 6, y]], "h");
        poly([[x + 6, y], [x + 10, y - 4], [x + 10, y + 6], [x + 6, y + 10]], "g");
        poly([[x + 7, y], [x + 9, y - 2], [x + 9, y + 6], [x + 7, y + 8]], "p");
        line(x + 7, y + 4, x + 9, y + 2, "c"); line(x + 7, y + 5, x + 9, y + 3, "a");
        put(x + 8, y + 1, "q");
        [[1, 1], [4, 2], [2, 4], [0, 6], [4, 6], [2, 8], [5, 9]].forEach(p => flake(x + p[0], y + p[1], "v"));
        [[4, -2], [7, -3], [3, -1]].forEach(p => flake(x + p[0], y + p[1], "W"));
      });
    };
    const right = () => {
      const x = 11 + Math.ceil(gap / 2), y = 9;
      part(() => {
        rect(x, y, 5, 10, "g");
        poly([[x, y], [x + 4, y - 4], [x + 8, y - 4], [x + 5, y]], "h");
        poly([[x + 5, y], [x + 8, y - 3], [x + 8, y + 6], [x + 5, y + 10]], "f");
        [[1, 1], [3, 3], [1, 5], [3, 7], [0, 8], [6, 1], [7, 4], [6, 6]].forEach(p => flake(x + p[0], y + p[1], "v"));
        [[4, -2], [6, -3], [2, -1]].forEach(p => flake(x + p[0], y + p[1], "W"));
      });
    };
    right();
    left();
    put(4, 21, "s"); put(9, 20, "s"); put(17, 20, "s");
    if (gap > 2) spark(12, 4, f % 8 < 4 ? 2 : 1);
    spark(4, 4, f % 12 < 6 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lamington_8bit;
},
function(){
const pelmeni_8bit = (() => {
  // ペリメニ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9396aa", "4": "#bcc0ce", "5": "#e0e4ec", K: "#251728", W: "#ffffff", ">": "#eef4fc", "<": "#c9d4e6", u: "#f0e8e0", v: "#fffaf2", Z: "#ffe2c4", j: "#e4a468", g: "#733828", B: "#2a47a8", C: "#3c72d8", D: "#62a4f4", G: "#21693a", H: "#38953f", J: "#b0e468", s: "#b8a6a8", o: "#ffcb3d" };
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
    rect(8, 21, 8, 1, "<");
    poly([[3, 13], [21, 13], [20, 17], [17, 20], [15, 21], [9, 21], [7, 20], [4, 17]], ">");
    for (let x = 4; x <= 19; x++) put(x, [17, 18, 18, 17][x % 4], "C");
    for (let x = 6; x <= 18; x += 4) put(x, 16, "B");
    rect(8, 20, 8, 1, "B");
    part(() => { ell(11.5, 13, 9, 3, "v"); ell(11.5, 13, 7.8, 2, "B"); });
    const dumpling = (x, y) => part(() => {
      art([".vvZ.", "vvZZj", "ZZjZj", ".jjj."], x - 2, y - 2);
    }, "g");
    dumpling(11, 8); dumpling(6, 11); dumpling(16, 11); dumpling(11, 12);
    part(() => { art(["..W..", ".WWv.", "WWWv<", ".v<<."], 9, 4); }, "s");
    [[10, 7], [13, 6], [11, 4], [5, 9], [17, 9]].forEach((p, k) => put(p[0], p[1], k % 2 ? "J" : "H"));
    part(() => {
      line(18, 11, 21, 5, "4"); line(17, 11, 20, 5, "5");
      ell(17, 13, 2, 1.6, "4"); put(16, 12, "W"); put(17, 13, "3");
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const x = 5 + k * 11 + Math.sin(t * 9) * 0.8, y = 7 - t * 4;
      dot(x, y, "<"); dot(x + 1, y - 1, "4"); if (t < 0.7) dot(x, y - 2, "<");
    }
    const s = f % 24;
    if (s < 12) spark(20, 4, s < 3 || s > 8 ? 1 : 2);
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pelmeni_8bit;
}
]);
