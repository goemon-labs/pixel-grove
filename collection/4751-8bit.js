window.pixelBatch("4751-8bit",[
function(){
const mechanical_coin_bank_8bit = (() => {
  // からくり貯金箱　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", h: "#f58a24", i: "#ffb347", j: "#ffd98a", n: "#c8861c",
    o: "#f5bc32", p: "#ffe36a", q: "#fff6b8", s: "#5e3220", x: "#16121f", y: "#2a2438",
    z: "#443a56"
  };
  const sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.12, 0.28) - ease(u, 0.68, 0.78);
    const reach = ease(u, 0.28, 0.42) - ease(u, 0.48, 0.66);
    const taken = u >= 0.47;
    // 黒い箱と金の帯
    rect(3, 12, 17, 8, "y"); rect(3, 11, 17, 1, "z");
    rect(3, 12, 17, 1, "o"); rect(3, 19, 17, 1, "n");
    rect(16, 13, 4, 6, "x");
    // 猫の紋章
    art(7, 13, [
      "o.....o",
      "oo...oo",
      "ooooooo",
      "oKoooKo",
      "ooooooo",
      ".oosoo."
    ]);
    if (u > 0.8 && u < 0.85) { put(8, 16, "n"); put(12, 16, "n"); }
    glint(4, 14, "p"); glint(4, 17, "p"); glint(18, 14, "o");
    const coin = (x, y) => art(rnd(x) - 1, rnd(y) - 1, [".oo.", "opqn", ".nn."]);
    if (!taken) coin(5, 10);
    if (open > 0.3) {
      const px = 15 - reach * 8, py = 9 - reach;
      line(15, 11, px + 2, py, "h"); line(15, 10, px + 2, py - 1, "i");
      rect(px - 1, py - 1, 4, 3, "i"); put(px - 1, py + 2, "h"); put(px + 1, py + 2, "h");
      put(px, py - 1, "j");
      if (taken && u < 0.66) coin(px - 1, py + 1);
    }
    // 蓋
    const lift = rnd(open * 6);
    const ex = rnd(11 + open * 2);
    line(ex, 10 - lift, 19, 10, "z"); line(ex, 11 - lift, 19, 11, "o");
    if (u >= 0.82) {
      const d = ease(u, 0.82, 0.94);
      const hop = u > 0.94 ? sin(ease(u, 0.94, 1) * Math.PI) : 0;
      coin(5, 4 + d * 6 - hop);
    }
    if (u > 0.93 || u < 0.08) spark(5, 6, 1);
    if (u > 0.44 && u < 0.56) spark(4, 6, 2);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return mechanical_coin_bank_8bit;
},
function(){
const bookmobile_8bit = (() => {
  // 移動図書館バス　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "2": "#6f7393", "4": "#c6cce0", K: "#251728", W: "#ffffff", c: "#d02432",
    d: "#ec3d3c", h: "#f58a24", p: "#ffe36a", s: "#5e3220", t: "#87492a", C: "#329a52",
    D: "#62c45a", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff", T: "#d0559e",
    y: "#2a2438"
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const u = (t + 0.5) % 1;
    const open = ease(u, 0.1, 0.32) - ease(u, 0.82, 0.96);
    const by = sin(t * TAU * 2) > 0.6 ? 1 : 0;
    // 車体
    rect(2, 6 + by, 15, 11, "O"); rect(17, 9 + by, 3, 8, "O");
    rect(2, 7 + by, 15, 1, "P");
    rect(2, 14 + by, 18, 1, "W"); rect(2, 15 + by, 18, 2, "M");
    // 運転席の窓と灯り
    rect(16, 9 + by, 3, 4, "P"); put(16, 12 + by, "N"); put(17, 11 + by, "W"); put(18, 10 + by, "W");
    put(19, 14 + by, "p"); put(2, 13 + by, "d");
    // 本棚
    rect(4, 8 + by, 11, 8, "s");
    const cols = "cpCWhTdODpCc";
    for (let i = 0; i < 9; i++) {
      put(5 + i, 9 + by, i % 3 === 1 ? "s" : cols[i]); put(5 + i, 10 + by, cols[i]);
      put(5 + i, 13 + by, cols[(i + 5) % 12]); put(5 + i, 14 + by, cols[(i + 5) % 12]);
      if (i % 3 !== 2) put(5 + i, 12 + by, i % 3 === 0 ? cols[(i + 5) % 12] : "s");
    }
    rect(4, 11 + by, 11, 1, "t"); rect(4, 15 + by, 11, 1, "t");
    // 跳ね上がる扉
    if (open < 0.5) {
      const h = Math.max(2, rnd(8 * (1 - open * 1.6)));
      rect(4, 8 + by, 11, h, "N"); rect(4, 8 + by, 11, 1, "P"); rect(8, 6 + by + h, 3, 1, "4");
    } else {
      const k = (open - 0.5) * 2;
      const y = rnd(7 + by - k * 3);
      rect(4, y, 11, 8 + by - y, "N"); rect(3, y, 13, 1, "P");
    }
    // 飛び出す本
    const j = Math.max(0, Math.min(1, (u - 0.38) / 0.42));
    if (j > 0 && j < 1) {
      const x = rnd(9 - sin(j * Math.PI) * 2 - j), y = rnd(10 - sin(j * Math.PI) * 7);
      rect(x, y, 4, 5, "c"); rect(x + 1, y + 1, 2, 1, "p"); rect(x, y + 4, 4, 1, "0"); put(x, y, "d");
      spark(x + 6, y + 1, j > 0.3 && j < 0.7 ? 1 : 0);
    }
    // 車輪
    for (const x of [5, 15]) {
      ell(x, 17.5, 2.3, 2.3, "y");
      put(x, 18, "4"); put(x + rnd(cos(t * TAU * 2)), 18 + rnd(sin(t * TAU * 2)), "2");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return bookmobile_8bit;
},
function(){
const great_wall_tower_8bit = (() => {
  // 長城の望楼　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff",
    d: "#ec3d3c", h: "#f58a24", i: "#ffb347", p: "#ffe36a", r: "#3d2018", t: "#87492a",
    B: "#1f6b45", C: "#329a52", D: "#62c45a", x: "#16121f"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 尾根
    const top = [17, 17, 17, 17, 17, 18, 18, 18, 18, 18, 18, 18, 18, 18, 17, 17, 16, 15, 14, 14];
    for (let x = 2; x <= 19; x++) for (let y = top[x]; y <= 19; y++) put(x, y, y === top[x] ? "D" : (x * 3 + y * 5) % 7 === 0 ? "C" : "B");
    // うねる城壁と胸壁
    const wall = (x, y) => {
      put(x, y, "4"); put(x, y + 1, "3"); put(x, y + 2, "2"); put(x, y + 3, "3");
      if (x % 2 === 0) put(x, y - 1, "5");
    };
    [[2, 13], [3, 13], [4, 14], [5, 14], [6, 14]].forEach(p => wall(p[0], p[1]));
    [[14, 14], [15, 13], [16, 12], [17, 11], [18, 10], [19, 10]].forEach(p => wall(p[0], p[1]));
    // 望楼
    rect(7, 9, 7, 9, "3"); rect(12, 9, 2, 9, "2");
    rect(6, 8, 9, 1, "K");
    rect(6, 7, 9, 1, "4");
    for (const x of [6, 10, 13]) rect(x, 5, 2, 2, "5");
    rect(8, 10, 1, 2, "x"); rect(11, 10, 1, 2, "x");
    rect(9, 14, 3, 4, "r"); put(10, 13, "r"); put(9, 15, "t");
    // 烽火と煙
    for (let k = 2; k >= 0; k--) {
      const q = (t * 2 + k / 3) % 1;
      ell(13 + q * 4 + sin(q * 4 + k) * 0.5, 4.6 - q * 1.2, 0.8 + q, 0.7 + q * 0.7, q < 0.5 ? "4" : "5");
    }
    const fl = sin(t * TAU * 6) > 0 ? 1 : 0;
    rect(9, 4, 3, 1, "d"); put(9, 3 - fl + 1, "h"); put(11, 2 + fl, "h"); put(10, 3, "p"); put(10, 2 + fl, "h"); put(10, 4, "i");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return great_wall_tower_8bit;
},
function(){
const dahlia_bloom_8bit = (() => {
  // ダリア　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c",
    e: "#ff7a5c", h: "#f58a24", i: "#ffb347", j: "#ffd98a", p: "#ffe36a", q: "#fff6b8",
    B: "#1f6b45", C: "#329a52", E: "#a8e66e"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const cx = 10.5, cy = 10;
    // 葉
    art(2, 15, ["CC..", "CECC", ".CCC", "..BB"]);
    art(16, 15, ["..BB", "BBEB", "BBB.", "BB.."]);
    const wave = r => Math.max(0, sin(t * TAU - (4 - r) * 0.2 * Math.PI + Math.PI * 0.7));
    const s = -8 + ((t + 0.35) % 1) * 40;
    const up = { a: "c", b: "d", c: "e", d: "i", e: "j", h: "j", i: "q" };
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      const dx = x - cx, dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      const an = Math.atan2(dy, dx) / TAU + 1;
      let c = null;
      const outer = (an * 12) % 1;
      if (d <= 7.6 + (Math.abs(outer - 0.5) < 0.3 ? 1 : 0) + wave(0) * 0.7) c = outer < 0.28 ? "a" : dy < 0 ? (d > 7 ? "h" : "c") : "b";
      const mid = (an * 10 + 0.5) % 1;
      if (d <= 5.6 + wave(2) * 0.6) c = mid < 0.3 ? "b" : dx + dy < 0 ? "e" : "d";
      const inner = (an * 7) % 1;
      if (d <= 3.4 + wave(3) * 0.5) c = inner < 0.3 ? "b" : "c";
      if (d <= 1.8) c = dx + dy < 0 ? "i" : "h";
      if (!c) continue;
      const v = x + y - s;
      if (v >= 0 && v < 2 && d < 7 && up[c]) c = up[c];
      put(x, y, c);
    }
    put(10, 9, "p");
    spark(4, 4, rnd(Math.max(0, sin(t * TAU) * 2)));
    spark(17, 14, rnd(Math.max(0, -sin(t * TAU) * 2)));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return dahlia_bloom_8bit;
},
function(){
const fondant_chocolat_8bit = (() => {
  // フォンダンショコラ　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff",
    b: "#a3162a", c: "#d02432", d: "#ec3d3c", p: "#ffe36a", r: "#3d2018", s: "#5e3220",
    t: "#87492a", u: "#b26c3a", v: "#d99a5c", C: "#329a52", D: "#62c45a"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const u = (t + 0.55) % 1;
    const dip = ease(u, 0.02, 0.3) - ease(u, 0.62, 0.9);
    const flow = ease(u, 0.2, 0.55) - ease(u, 0.86, 0.99);
    // 皿
    ell(10.5, 16.5, 8.5, 3, "5"); rect(4, 18, 14, 1, "4"); rect(6, 19, 10, 1, "3");
    // 焼き菓子と粉砂糖
    rect(5, 9, 9, 8, "t"); rect(4, 14, 11, 3, "t");
    rect(5, 10, 2, 7, "u"); rect(12, 10, 2, 7, "s"); put(8, 13, "s"); put(10, 15, "s"); put(8, 16, "s");
    ell(9.5, 9.5, 4.6, 1.6, "u");
    put(6, 9, "W"); put(7, 10, "0"); put(12, 9, "W"); put(11, 10, "0");
    // 切り口とあふれるチョコ
    rect(11, 11, 3, 5, "r"); put(12, 11, "s");
    const w = rnd(flow * 3);
    rect(11, 13, 2, 3 + rnd(flow), "s"); rect(11, 16, 3 + w, 1 + rnd(flow), "s");
    put(11, 13, "v"); put(12, 16, "v");
    if (flow > 0.3) put(13, 12 + rnd(((u * 3) % 1) * 3), "u");
    // 赤い実と葉
    put(6, 7, "C"); put(5, 6, "D"); put(6, 6, "C");
    art(7, 5, [".dd..", "dWcc.", "dccbd", ".bbdb"]);
    // さじ
    const sx = rnd(17 - dip * 2), sy = rnd(9 + dip * 3);
    line(sx + 1, sy - 2, sx + 2, sy - 6, "4"); line(sx, sy - 2, sx + 1, sy - 4, "3");
    ell(sx, sy, 1.6, 2, "4"); put(sx, sy, "3"); put(sx - 1, sy - 1, "W");
    if (flow > 0.6) { put(sx, sy + 1, "t"); put(sx - 1, sy + 1, "s"); }
    // 湯気
    if (flow > 0.2) for (let k = 0; k < 2; k++) {
      const p = (t * 2 + k / 2) % 1;
      for (let j = 0; j < 3; j++) glint(12 + k * 2 + rnd(sin(j * 1.6 + p * 6) * 0.6), 7 - p * 4 - j, p > 0.6 ? "4" : "3");
    }
    spark(3, 8, rnd(Math.max(0, sin(t * TAU * 2))), "4");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return fondant_chocolat_8bit;
},
function(){
const naga_8bit = (() => {
  // 蛇神ナーガ　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c", n: "#c8861c", o: "#f5bc32",
    p: "#ffe36a", q: "#fff6b8", G: "#18787a", H: "#27a898", I: "#62d3b4", J: "#b8f2d4"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const sway = rnd(sin(t * TAU) * 0.8);
    const hx = 8 + sway;
    // とぐろ
    ell(10.5, 17, 8.5, 2.8, "H");
    rect(4, 17, 14, 1, "p"); for (let x = 5; x < 18; x += 3) put(x, 17, "n");
    rect(5, 19, 12, 1, "G");
    rect(6, 15, 10, 1, "I");
    // 扇形の頭巾
    ell(10.5, 8, 8.4, 6.5, "G");
    rect(hx + 1, 12, 4, 4, "H");
    for (let y = 11; y < 16; y++) rect(hx + 2, y, 2, 1, y % 2 ? "p" : "n");
    // 左右六つの小さな頭（外向きの横顔）
    [[2, 10], [2, 6], [4, 2], [14, 2], [16, 6], [16, 10]].forEach((p, i) => {
      const x = p[0], y = p[1] + (sin(t * TAU + i * 1.3) > 0.5 ? 1 : 0), left = i < 3;
      art(x, y, left ? [".JJ.", "IKII", "IIII", "..II"] : [".JJ.", "IIKI", "IIII", "II.."]);
      if ((t * 2 + i / 6) % 1 < 0.15) put(left ? x : x + 3, y + 3, "d");
    });
    // 中央の頭と冠
    rect(hx, 6, 6, 6, "K"); rect(hx + 1, 7, 4, 5, "I"); rect(hx - 0, 8, 6, 2, "I");
    const blink = t > 0.7 && t < 0.75;
    for (const x of [hx + 1, hx + 4]) { put(x, 8, blink ? "I" : "p"); put(x, 9, "K"); }
    rect(hx + 2, 11, 2, 1, "J");
    if (t % 0.5 < 0.2) { rect(hx + 2, 12, 2, 1, "c"); put(hx + 1, 13, "c"); put(hx + 4, 13, "c"); }
    rect(hx + 1, 5, 4, 2, "o"); put(hx + 1, 4, "p"); put(hx + 4, 4, "p"); rect(hx + 2, 3, 2, 2, "p");
    put(hx + 2, 6, "d"); put(hx + 3, 6, "c");
    spark(hx + 2, 2, rnd(Math.max(0, sin(t * TAU * 2))), "q");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return naga_8bit;
},
function(){
const bathrobe_8bit = (() => {
  // ふわふわバスローブ　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff", p: "#ffe36a",
    M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", Y: "#f5bf94", Z: "#ffe0c0"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const sw = rnd(sin(t * TAU) * 0.8);
    // 袖
    for (const d of [-1, 1]) {
      const x = v => d < 0 ? 10 - v : 11 + v;
      for (let y = 5; y <= 14; y++) {
        const o = rnd((y - 5) * 0.33);
        const s = y > 11 ? (d < 0 ? sw : sw) : 0;
        for (let v = 2 + Math.max(0, o - 1); v <= 4 + o; v++) put(x(v) + s, y, y >= 13 ? "4" : d < 0 ? "5" : "4");
      }
    }
    // 身頃と裾
    for (let y = 4; y <= 19; y++) {
      const half = y < 12 ? 4 : y < 17 ? 4 : 5;
      const s = y >= 16 ? sw : 0;
      for (let x = 11 - half; x <= 10 + half; x++) put(x + s, y, x >= 9 + half ? "4" : (x * 3 + y * 5) % 11 === 0 ? "4" : "5");
    }
    put(8 + sw, 17, "3"); put(8 + sw, 18, "3"); put(13 + sw, 17, "3"); put(13 + sw, 18, "3");
    // 胸元と襟
    art(8, 3, ["ZZZZZZ", ".YZZY.", ".YYYY.", "..YY.."]);
    line(7, 4, 11, 10, "W"); line(14, 4, 10, 10, "W");
    line(8, 6, 10, 9, "3"); line(13, 6, 11, 9, "3");
    // ポケット
    rect(12, 15, 3, 3, "W"); rect(12, 16, 3, 1, "3");
    // 腰紐
    rect(7, 11, 8, 2, "N"); rect(7, 11, 8, 1, "O");
    const k = sin(t * TAU - 1);
    line(8, 12, rnd(7 + k), 17, "N"); line(9, 13, rnd(9 + k * 0.7), 16, "M");
    rect(7, 10, 2, 3, "O"); put(7, 11, "M"); rect(8, 11, 2, 2, "M");
    // 湯気
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      const x = [3, 18, 16][i] + rnd(sin(q * 6 + i) * 0.6), y = [7, 7, 4][i] - q * 3;
      if (q < 0.85) { glint(x, y, "W"); glint(x + 1, y, "4"); if (q > 0.25) glint(x + 1, y - 1, "W"); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return bathrobe_8bit;
},
function(){
const horned_lizard_8bit = (() => {
  // ツノトカゲ　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "8": "#dcbc7c", "9": "#f4dfa8", K: "#251728", W: "#ffffff", p: "#ffe36a",
    t: "#87492a", u: "#b26c3a", v: "#d99a5c"
  };
  const TAU = Math.PI * 2, sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 文字列の絵を置く（. は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  // 区間 a..b を 0..1 の滑らかな進み具合にする
  const ease = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const u = (t + 0.1) % 1;
    const bury = ease(u, 0.3, 0.55) - ease(u, 0.8, 0.97);
    const ox = bury > 0.02 && u < 0.62 ? rnd(sin(t * TAU * 8) * 0.7) : 0;
    const oy = rnd(bury * 2.4);
    art(3 + ox, 6 + oy, [
      "..........9...9.",
      ".........99..99.",
      "......9..99.99..",
      "...9.9v9uuuuu9..",
      "..uuuuuuKuuuuu99",
      ".uttuuttKuppuu9.",
      ".uuuuuuuKuppuuu.",
      "uuttuuttuKuuuuuu",
      "u.uuuuuuuuKKKKu.",
      "..vvvvvvvvvvvv..",
      "..tt..tt..tt.tt."
    ]);
    const blink = (u > 0.62 && u < 0.68) || (u > 0.72 && u < 0.76);
    if (blink) { rect(13 + ox, 11 + oy, 2, 1, "u"); rect(13 + ox, 12 + oy, 2, 1, "K"); }
    else { rect(14 + ox, 11 + oy, 1, 2, "K"); put(13 + ox, 11 + oy, "W"); }
    // 砂
    const h = rnd(18 - bury * 3);
    for (let x = 2; x <= 19; x++) {
      const top = h + ((x + 1) % 7 < 3 ? 1 : 0) - (x > 16 && bury > 0.5 ? 1 : 0);
      for (let y = top; y <= 19; y++) put(x, y, y === top ? "0" : (x * 5 + y * 3) % 7 === 0 ? "8" : "9");
    }
    if (ox !== 0) for (let i = 0; i < 5; i++) {
      const q = (t * 8 + i / 5) % 1;
      glint(3 + i * 4, h - 1 - sin(q * Math.PI) * 2, "8");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return horned_lizard_8bit;
},
function(){
const turkish_delight_8bit = (() => {
  // ロクム菓子　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728",
    W: "#ffffff", n: "#c8861c", o: "#f5bc32", p: "#ffe36a", C: "#329a52", D: "#62c45a",
    E: "#a8e66e", T: "#d0559e", U: "#f7a0c4", l: "#ffd3e0"
  };
  const sin = Math.sin, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 輪郭を付けずに最後に重ねる点
  function glint(x, y, c) { post.push([rnd(x), rnd(y), c]); }
  function spark(x, y, r, c) {
    if (r < 1) return;
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) for (const d of [[k, 0], [-k, 0], [0, k], [0, -k]]) glint(x + d[0], y + d[1], c || "p");
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    // 銀の小皿
    ell(10.5, 16, 8.6, 3.2, "4"); rect(3, 17, 16, 2, "3"); rect(5, 19, 12, 1, "2");
    for (let x = 4; x <= 17; x += 3) put(x, 18, "5");
    const pink = ["T", "U", "l"], green = ["C", "D", "E"], gold = ["n", "o", "p"];
    const cubes = [[3, 12, pink, 0], [13, 12, gold, 1], [8, 13, green, 2], [5, 8, gold, 3], [11, 8, pink, 4], [8, 4, green, 5]];
    for (const [x, y0, c, k] of cubes) {
      const q = (t * 2 - k / 6 + 2) % 1;
      const y = y0 - (q < 0.25 ? rnd(sin(q * 4 * Math.PI) * 1.2) : 0);
      // 縁取りで一粒ずつ分ける
      rect(x, y - 1, 6, 1, "K"); rect(x - 1, y, 1, 5, "K"); rect(x + 6, y, 1, 5, "K"); rect(x, y + 5, 6, 1, "K");
      rect(x, y, 6, 5, c[1]); rect(x, y, 6, 1, c[2]); rect(x + 5, y, 1, 5, c[0]); rect(x, y + 4, 6, 1, c[0]);
      put(x + 1, y + 1, "W"); put(x + 3, y + 3, "W");
      if (q < 0.5) { put(x + 1, y + 2, c[2]); put(x + 2, y + 2, c[2]); }
      if (q > 0.05 && q < 0.3) spark(x + 1, y + 1, q > 0.12 && q < 0.22 ? 2 : 1, "0");
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return turkish_delight_8bit;
},
function(){
const tobi_worker_8bit = (() => {
  // 鳶職人　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#4a4a66", "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728",
    W: "#ffffff", e: "#ff7a5c", p: "#ffe36a", s: "#5e3220", t: "#87492a", L: "#1d2f6e",
    M: "#2c56b0", N: "#3f8be0", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0", y: "#2a2438"
  };
  const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos, rnd = Math.round;
  const g = new Array(S * S);
  const post = [];

  function put(x, y, c) {
    x = rnd(x); y = rnd(y);
    if (c && x >= 1 && y >= 1 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = rnd(x); y = rnd(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 外周 1px の輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x;
      let c = g[i];
      if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
      if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t) {
    const step = sin(t * TAU * 2);
    const bob = rnd(Math.abs(cos(t * TAU * 2)) * -0.8);
    const tilt = rnd(sin(t * TAU) * 1.4);
    // 鋼の梁
    rect(2, 17, 18, 1, "4"); rect(3, 18, 16, 1, "1"); rect(2, 19, 18, 1, "2");
    for (let x = 4; x < 19; x += 4) put(x, 18, "3");
    // 脚（膨らんだズボンと足袋）
    for (const d of [-1, 1]) {
      const up = rnd(Math.max(0, -d * step));
      const sx = rnd(-d * step * 0.6);
      const x = d < 0 ? 6 : 11;
      rect(x, 12 - up, 5, 2, "M"); rect(x + sx, 14 - up, 4, 1, "L"); rect(x + 1 + sx, 15 - up, 3, 1, "M");
      rect(x + 1 + sx, 16 - up, 3, 1, "y");
      put(x + 1, 12 - up, "N");
    }
    // 胴
    rect(8, 8 + bob, 6, 4 - bob, "2"); rect(10, 8 + bob, 2, 2, "5"); put(12, 10 + bob, "1");
    // 腕
    for (const d of [-1, 1]) {
      const sx = d < 0 ? 7 : 14, hx = d < 0 ? 3 : 18;
      const hy = 9 + bob + d * tilt;
      line(sx, 9 + bob, hx, hy, "3"); line(sx, 8 + bob, sx + d * 2, 8 + bob + rnd(d * tilt * 0.4), "3");
      rect(hx - (d < 0 ? 1 : 0), hy - 1, 2, 2, "Y");
    }
    // 腰道具
    rect(7, 11 + bob, 8, 1, "s"); put(10, 11 + bob, "p");
    const sw = rnd(sin(t * TAU * 2 - 1));
    rect(7 + sw, 12 + bob, 2, 3, "t"); put(14 + sw, 12 + bob, "4"); put(14 + sw, 13 + bob, "3");
    // 頭と鉢巻き
    rect(8, 3 + bob, 6, 1, "s"); rect(7, 4 + bob, 8, 1, "t");
    rect(7, 5 + bob, 8, 3, "Y"); rect(8, 7 + bob, 6, 1, "Z"); put(7, 6 + bob, "s"); put(14, 6 + bob, "s");
    rect(7, 4 + bob, 8, 1, "W");
    const tail = rnd(sin(t * TAU * 3) * 0.8);
    put(15, 4 + bob, "5"); put(16, 4 + bob, "W"); put(17, 4 + bob + tail, "5"); put(16, 5 + bob + tail, "4");
    const blink = t > 0.6 && t < 0.65;
    for (const x of [9, 12]) { put(x, 6 + bob, blink ? "X" : "K"); }
    put(8, 7 + bob, "e"); put(13, 7 + bob, "e");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return tobi_worker_8bit;
}
]);
