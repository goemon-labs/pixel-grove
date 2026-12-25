window.pixelBatch("4761-8bit",[
function(){
const cartesian_diver_8bit = (() => {
  // 浮沈子　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "5": "#eef1fa", K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a5c", o: "#f5bc32", p: "#ffe36a", M: "#2c56b0", N: "#3f8be0",
    O: "#74c0f4", P: "#bfe8ff", X: "#dc9670", Y: "#f5bf94", Z: "#ffe0c0"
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
    const u = (t + 0.05) % 1;
    const sq = ease(u, 0.1, 0.25) - ease(u, 0.58, 0.72);
    const sink = ease(u, 0.2, 0.52) - ease(u, 0.66, 0.96);
    // ボトルと水（押すと中ほどがくびれる）
    for (let y = 5; y <= 19; y++) {
      const pinch = y >= 10 && y <= 15 && sq > 0.5 ? 1 : 0;
      const neck = y === 5 ? 2 : y === 6 ? 1 : 0;
      const end = y === 19 ? 1 : 0;
      const l = 6 + pinch + neck + end, r = 15 - pinch - neck - end;
      for (let x = l; x <= r; x++) put(x, y, x === l ? "P" : x >= r - 1 ? "M" : y < 7 ? "5" : y === 7 ? "W" : y > 15 ? "N" : "O");
    }
    rect(8, 2, 6, 2, "c"); rect(8, 2, 6, 1, "e"); put(9, 3, "a"); put(11, 3, "a"); rect(8, 4, 6, 1, "5");
    put(7, 8, "W"); put(7, 9, "W"); put(7, 10, "P");
    // 浮沈子
    const y = rnd(8 + sink * 6), x = 9;
    rect(x, y, 4, 1, "d"); rect(x - 1 + 1, y + 1, 4, 4, "c");
    rect(x + 1, y + 1, 2, 2, "P"); put(x, y + 2, "c"); put(x + 1, y + 2, "K"); put(x + 2, y + 2, "K");
    put(x - 1, y + 3 - rnd(sink), "d"); put(x + 4, y + 3 - rnd(sink), "b");
    put(x, y + 5, "b"); put(x + 3, y + 5, "b");
    // 泡
    for (let i = 0; i < 4; i++) {
      const q = (t * 2 + i / 4) % 1;
      glint(8 + (i * 5) % 6, 18 - q * 10, i % 2 ? "W" : "P");
    }
    // 押す指
    for (const d of [-1, 1]) {
      const move = rnd(sq * 2);
      const px = d < 0 ? 2 + move : 18 - move;
      rect(px, 11, 2, 3, "Y"); put(d < 0 ? px + 1 : px, 11, "Z");
      rect(px, 15, 2, 2, "X");
    }
    if (sq > 0.3 && sq < 0.99) for (const x of [3, 18]) { glint(x, 8, "o"); glint(x, 19, "o"); }
    spark(5, 5, rnd(Math.max(0, sin(t * TAU))), "P");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return cartesian_diver_8bit;
},
function(){
const neck_collar_8bit = (() => {
  // 頸椎カラー　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "1": "#4a4a66", "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", K: "#251728", W: "#ffffff",
    p: "#ffe36a", C: "#329a52", E: "#a8e66e", V: "#b0664a", X: "#dc9670", Y: "#f5bf94",
    Z: "#ffe0c0"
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
    const u = (t + 0.6) % 1;
    const close = ease(u, 0.12, 0.45) - ease(u, 0.86, 0.99);
    const ok = u > 0.47 && u < 0.86;
    const bob = rnd(sin(t * TAU) * 0.6);
    // 首を通す輪
    for (let y = 6; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      const hole = ((x - 10.5) / 5.6) ** 2 + ((y - 11 - bob) / 2.2) ** 2 <= 1;
      const topE = ((x - 10.5) / 8.6) ** 2 + ((y - 11 - bob) / 3.8) ** 2 <= 1;
      const body = x >= 2 && x <= 19 && y >= 11 + bob && ((x - 10.5) / 8.6) ** 2 + ((y - 15 - bob) / 3.8) ** 2 <= 1.02 + (y <= 15 + bob ? 9 : 0);
      if (hole) { if (((x - 10.5) / 5.6) ** 2 + ((y - 13 - bob) / 2.2) ** 2 <= 1) continue; put(x, y, "V"); continue; }
      const front = ((x - 10.5) / 8.6) ** 2 + ((y - 11 - bob) / 3.8) ** 2 > 1;
      if (topE) put(x, y, "Z");
      else if (body && front) put(x, y, x < 5 ? "Y" : x > 16 ? "X" : y > 16 + bob ? "X" : "Y");
    }
    // 通気穴
    for (const x of [4, 6]) { put(x, 15 + bob, "V"); put(x, 16 + bob, "V"); }
    // 面ファスナーと帯
    rect(11, 14 + bob, 5, 4, "3"); put(12, 15 + bob, "2"); put(14, 16 + bob, "2"); put(14, 14 + bob, "2"); put(12, 17 + bob, "2");
    const ex = rnd(18 - close * 6), lift = rnd((1 - close) * 3);
    line(19, 14 + bob, ex, 15 + bob - lift, "2"); line(19, 15 + bob, ex, 16 + bob - lift, "1"); line(19, 13 + bob, ex, 14 + bob - lift, "3");
    rect(ex - 1, 14 + bob - lift, 2, 4, "1"); put(ex - 1, 15 + bob - lift, "4");
    // 確認の光
    if (ok) {
      const s = ease(u, 0.47, 0.56);
      ell(10.5, 4.5, 2.8 * s, 2.8 * s, "C");
      if (s > 0.8) art(9, 3, ["...W", "W.W.", ".W.."]);
      const r = 4 + ((u * 6) % 1) * 1.5;
      for (let a = 0; a < 6; a++) glint(10.5 + cos(a / 6 * TAU) * r * 1.1, 5 + sin(a / 6 * TAU) * r * 0.6, "E");
    } else {
      rect(9, 3, 4, 3, "2"); rect(10, 4, 2, 1, "4");
    }
    spark(3, 8, rnd(Math.max(0, sin(t * TAU * 2))));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return neck_collar_8bit;
},
function(){
const bronchial_tree_8bit = (() => {
  // 気管支の樹　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c",
    e: "#ff7a5c", p: "#ffe36a", N: "#3f8be0", P: "#bfe8ff", U: "#f7a0c4", l: "#ffd3e0"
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
    const br = sin(t * TAU) > 0.3 ? 1 : 0;
    // 気管
    rect(9, 2, 4, 7, "U"); for (const y of [3, 5, 7]) { rect(9, y, 4, 1, "5"); put(12, y, "4"); }
    put(12, 2, "d"); put(12, 4, "d"); put(12, 6, "d");
    // 枝
    const paths = [];
    for (const d of [-1, 1]) {
      const x = v => d < 0 ? 10 - v : 11 + v;
      line(x(0), 9, x(3), 12, "U"); line(x(0), 8, x(3), 11, "d");
      for (const e of [[6 + br, 12, 8, 14], [5 + br, 15, 5 + br, 18], [2, 15, 2, 18]]) {
        line(x(3), 12, x(e[0]), e[1], "d"); line(x(e[0]), e[1], x(e[2]), e[3], "d");
        paths.push([[10.5 + d * 0.5, 2], [x(0), 9], [x(3), 12], [x(e[0]), e[1]], [x(e[2]), e[3]]]);
        // 枝先の肺胞
        const ax = d < 0 ? x(e[2]) : x(e[2]) - 1;
        rect(ax, e[3], 2, 2, "e"); put(ax, e[3], "l"); put(ax + 1, e[3] + 1, "c");
      }
    }
    // 空気の粒
    for (let i = 0; i < paths.length; i++) {
      const p = paths[i];
      const q = ((t * 2 + i * 0.137) % 1) * (p.length - 1);
      const s = Math.floor(q), f = q - s;
      const x = p[s][0] + (p[s + 1][0] - p[s][0]) * f, y = p[s][1] + (p[s + 1][1] - p[s][1]) * f;
      glint(x, y, "N"); glint(x, y - 1, "P");
    }
    for (const d of [-1, 1]) glint(10.5 + d * 3, 1 + ((t * 3 + d * 0.2 + 1) % 1) * 4, "N");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return bronchial_tree_8bit;
},
function(){
const mud_dumpling_8bit = (() => {
  // ぴかぴか泥団子　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", p: "#ffe36a", r: "#3d2018", s: "#5e3220", t: "#87492a",
    u: "#b26c3a", v: "#d99a5c", w: "#f0c58c", B: "#1f6b45", C: "#329a52", D: "#62c45a",
    E: "#a8e66e"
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
    const bob = rnd(sin(t * TAU) * 0.6);
    // 葉
    art(2, 14, [
      "..............CC..",
      "C.CCCC....CCCCCCCC",
      "CCCDCCCCCCCCCCDCC.",
      ".CCEEEEEEEEEEEECC.",
      "..BBBDBBBBBBDBBB..",
      "....BBBBBBBBBB...."
    ]);
    // 泥団子
    const cx = 10.5, cy = 9.5 + bob;
    for (let y = 2; y <= 18; y++) for (let x = 3; x <= 18; x++) {
      const nx = (x - cx) / 7.4, ny = (y - cy) / 7.4, d = nx * nx + ny * ny;
      if (d > 1) continue;
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(1 - d);
      put(x, y, v > 0.72 ? "u" : v > 0.38 ? "t" : v > 0.02 ? "s" : "r");
    }
    // 回る照り返し
    const a = -2.3 + sin(t * TAU) * 0.55;
    const hx = rnd(cx + cos(a) * 4), hy = rnd(cy + sin(a) * 4);
    ell(hx, hy, 2, 1.6, "v"); rect(hx - 1, hy - 1, 2, 2, "w"); put(hx - 1, hy - 1, "W");
    for (let k = -2; k <= 2; k++) {
      const b = 0.9 + k * 0.2 + sin(t * TAU) * 0.2;
      put(cx + cos(b) * 5.8, cy + sin(b) * 5.8, "u");
    }
    spark(4, 4, rnd(Math.max(0, sin(t * TAU * 2) * 2)));
    spark(17, 6, rnd(Math.max(0, sin(t * TAU * 2 + 2.5) * 2)));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return mud_dumpling_8bit;
},
function(){
const steam_cleaner_8bit = (() => {
  // スチームクリーナー　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "2": "#6f7393", "3": "#9aa0bc", "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff",
    c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", h: "#f58a24", j: "#ffd98a", p: "#ffe36a",
    t: "#87492a", M: "#2c56b0", N: "#3f8be0", O: "#74c0f4", P: "#bfe8ff", y: "#2a2438"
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
  function line(x0, y0, x1, y1, c) {
    x0 = rnd(x0); y0 = rnd(y0); x1 = rnd(x1); y1 = rnd(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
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
    const push = rnd(sin(t * TAU));
    // ホース
    const pts = [[6, 9], [7, 5], [9, 3], [13, 3], [15, 6], [15 + push, 10]];
    for (let i = 0; i + 1 < pts.length; i++) {
      line(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], "3");
      line(pts[i][0] + 1, pts[i][1], pts[i + 1][0] + 1, pts[i + 1][1], "4");
    }
    // 丸い水槽の本体
    ell(6.5, 12.5, 4.8, 4.8, "N");
    ell(5.5, 11, 2.5, 2.2, "O"); put(4, 10, "W"); put(4, 11, "P");
    rect(2, 14, 10, 1, "5"); rect(3, 15, 8, 1, "M");
    rect(5, 7, 4, 2, "2"); rect(6, 6, 2, 1, "h");
    rect(7, 11, 3, 3, "5"); put(8, 12, "K"); put(8 + rnd(cos(t * TAU)), 12 + rnd(sin(t * TAU)), "c");
    for (const x of [3, 9]) { rect(x, 17, 3, 3, "y"); put(x + 1, 18, "4"); }
    // 柄と噴射ブラシ
    rect(15 + push, 10, 2, 5, "d"); rect(15 + push, 11, 1, 3, "e"); rect(15 + push, 12, 2, 1, "y");
    rect(14 + push, 15, 4, 1, "4"); rect(13 + push, 16, 6, 1, "3"); rect(13 + push, 17, 6, 1, "N");
    for (let x = 13; x <= 18; x += 2) rect(x + push, 18, 1, 2, "j");
    // 蒸気
    for (let i = 0; i < 4; i++) {
      const q = (t * 3 + i / 4) % 1, d = i % 2 ? 1 : -1;
      const x = 15.5 + push + d * (2 + q * 2.5), y = 18 - q * (2 + (i % 3) * 2);
      ell(Math.max(12, Math.min(18, x)), Math.min(y, 18), 0.6 + q, 0.6 + q * 0.8, q < 0.6 ? "W" : "5");
      if (i < 2) { const p = (t * 3 + i / 2) % 1; ell(17 + push * 0.5, 13 - p * 7, 0.8 + p, 0.8 + p * 0.8, p < 0.6 ? "W" : "5"); }
    }
    // 浮く汚れ
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      if (q < 0.8) glint(12 + i * 3.5, 19 - q * 9, "t");
    }
    spark(18, 6, rnd(Math.max(0, sin(t * TAU * 2))), "O");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return steam_cleaner_8bit;
},
function(){
const akashiso_juice_8bit = (() => {
  // 赤じそジュース　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "4": "#c6cce0", "5": "#eef1fa", K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432",
    p: "#ffe36a", O: "#74c0f4", P: "#bfe8ff", R: "#6a2074", S: "#9c2f8c", T: "#d0559e",
    U: "#f7a0c4", l: "#ffd3e0"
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
    const roll = sin(t * TAU);
    // グラスと中身
    for (let y = 5; y <= 19; y++) {
      const cut = y > 14 ? 1 : 0;
      const l = 4 + cut, r = 14 - cut;
      for (let x = l; x <= r; x++) {
        let c = x === l || x === r ? "P" : y < 8 ? "5" : y === 19 ? "4" : x < 7 ? "T" : x < 12 ? "S" : "R";
        if (y === 8 && x > l && x < r) c = sin(x * 0.9 + t * TAU) > 0 ? "U" : "T";
        put(x, y, c);
      }
    }
    rect(4, 5, 11, 1, "W");
    // 氷
    const ice = (x, y) => { rect(x, y, 4, 3, "U"); rect(x + 1, y - 1, 2, 5, "U"); put(x + 1, y, "W"); put(x + 2, y + 2, "T"); put(x + 3, y + 1, "l"); };
    ice(5, 9 + rnd(roll));
    ice(9, 11 - rnd(roll));
    ice(7, 15 + rnd(cos(t * TAU) * 0.7));
    put(5, 13, "l"); put(5, 14, "l"); put(5, 15, "l");
    for (let i = 0; i < 3; i++) {
      const q = (t * 2 + i / 3) % 1;
      put(7 + (i * 3) % 6, 17 - q * 8, "l");
    }
    // ストロー
    for (let k = 0; k < 7; k++) { put(10 - rnd(k * 0.6), 8 - k, k % 3 === 1 ? "c" : "W"); put(11 - rnd(k * 0.6), 8 - k, k % 3 === 1 ? "b" : "4"); }
    // 縁のしそ葉
    const sw = rnd(sin(t * TAU) * 0.6);
    art(12, 3 + sw, [
      "...S.S.",
      "..SSTSS",
      ".RSSTS.",
      "SSSTSSS",
      ".STSSR.",
      "TRRSR..",
      "......."
    ]);
    // 水滴
    for (let i = 0; i < 3; i++) {
      const q = (t * (i % 2 + 1) + i * 0.31) % 1;
      const x = [3, 15, 4][i], y = 9 + i * 2 + q * q * 5;
      glint(x, y, "W"); glint(x, y + 1, "O");
    }
    spark(16, 12, rnd(Math.max(0, sin(t * TAU * 2) * 2)), "l");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return akashiso_juice_8bit;
},
function(){
const heraldic_banner_8bit = (() => {
  // 獅子紋章の吊り旗　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", b: "#a3162a", c: "#d02432", d: "#ec3d3c", n: "#c8861c",
    o: "#f5bc32", p: "#ffe36a", q: "#fff6b8"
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
    const wave = y => rnd(sin(y * 0.45 - t * TAU) * 0.9 * Math.max(0, Math.min(1, (y - 5) / 8)));
    // 吊り紐
    line(5, 4, 10, 2, "o"); line(16, 4, 11, 2, "o");
    // 布
    for (let y = 6; y <= 19; y++) {
      const dx = wave(y);
      const notch = y > 15 ? (y - 15) * 1.1 : -1;
      for (let x = 4; x <= 17; x++) {
        if (Math.abs(x - 10.5) < notch) continue;
        const edge = x === 4 || x === 17 || (y > 15 && Math.abs(x - 10.5) < notch + 1) || y === 19;
        const s = sin(y * 0.45 - t * TAU + 1.2);
        put(x + dx, y, edge ? (x > 10 ? "n" : "o") : s > 0.6 ? "d" : s > -0.4 ? "c" : "b");
      }
    }
    // 金獅子
    const lion = [
      "...ooo..",
      "..oppKo.",
      "o.oopppp",
      "o..ooo..",
      "o.opppoo",
      ".oppp...",
      "..opppoo",
      "..po....",
      ".oo.oo.."
    ];
    const shine = -4 + ((t + 0.4) % 1) * 28;
    lion.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        let c = row[i];
        if (c === ".") continue;
        const v = i + j - shine + 4;
        if (c !== "K" && v >= 0 && v < 2) c = c === "o" ? "q" : "W";
        put(7 + i + wave(7 + j), 7 + j, c);
      }
    });
    // 飾り棒
    rect(3, 4, 16, 1, "p"); rect(3, 5, 16, 1, "n");
    for (const x of [2, 18]) { rect(x, 4, 2, 2, "o"); put(x, 4, "q"); }
    spark(3, 3, rnd(Math.max(0, sin(t * TAU * 2))));
    spark(15, 8, rnd(Math.max(0, -sin(t * TAU * 2) * 2)));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return heraldic_banner_8bit;
},
function(){
const book_cover_leather_8bit = (() => {
  // 革のブックカバー　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "4": "#c6cce0", "8": "#dcbc7c", K: "#251728", W: "#ffffff", n: "#c8861c",
    p: "#ffe36a", t: "#87492a", u: "#b26c3a", w: "#f0c58c", A: "#123f33", B: "#1f6b45",
    C: "#329a52", D: "#62c45a", E: "#a8e66e"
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
    const u = (t + 0.02) % 1;
    const open = ease(u, 0.2, 0.4) - ease(u, 0.78, 0.97);
    // 裏表紙と頁
    rect(5, 2, 13, 18, "A");
    rect(6, 3, 11, 15, "0"); rect(16, 3, 1, 15, "8");
    for (let y = 5; y < 17; y += 2) rect(8, y, 7, 1, "8");
    // ぱらぱらめくれる頁
    if (open > 0.7 && u > 0.4 && u < 0.76) {
      const q = (u * 6) % 1;
      const a = q * Math.PI;
      const ex = rnd(6 + cos(a) * (cos(a) > 0 ? 10 : 4)), lift = rnd(sin(a) * 2);
      for (let x = Math.min(6, ex); x <= Math.max(6, ex); x++) {
        const dy = rnd(lift * Math.abs(x - 6) / Math.max(1, Math.abs(ex - 6)));
        rect(x, 3 - Math.min(1, dy), 1, 15, x === ex ? "4" : "W");
      }
    }
    // しおり紐
    const sw = rnd(sin(t * TAU) * 0.8);
    line(13, 3, 13, 18, "u"); put(13 + sw, 19, "u");
    // 表紙
    const c = cos(open * Math.PI * 0.82);
    const ex = rnd(6 + c * (c > 0 ? 11 : 4));
    if (c > 0.05) {
      rect(5, 2, ex - 4, 18, "B");
      rect(ex, 2, 1, 18, "A");
      if (ex >= 14) {
        // 型押しの葉
        art(ex - 9, 6, [
          "...C...",
          "..CDC..",
          ".CDEDC.",
          "CDDEDDC",
          "CDEEEDC",
          ".CDEDC.",
          "..CEC..",
          "...E...",
          "...E..."
        ]);
        put(13, 18, "u"); put(13 + sw, 19, "u");
      }
    } else {
      rect(ex, 3, 5 - ex, 15, "t"); rect(ex + 1, 4, 4 - ex, 13, "w");
    }
    rect(3, 2, 3, 18, "B"); rect(3, 2, 1, 18, "C"); rect(5, 2, 1, 18, "A");
    rect(3, 5, 3, 1, "n"); rect(3, 16, 3, 1, "n"); put(3, 5, "p");
    if (open < 0.05) spark(15, 4, rnd(Math.max(0, sin(u * TAU * 3))), "E");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return book_cover_leather_8bit;
},
function(){
const equestrian_jump_8bit = (() => {
  // 馬術の障害バー　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "5": "#eef1fa", "8": "#dcbc7c", K: "#251728", W: "#ffffff", c: "#d02432", d: "#ec3d3c",
    o: "#f5bc32", p: "#ffe36a", r: "#3d2018", s: "#5e3220", t: "#87492a", u: "#b26c3a",
    M: "#2c56b0", U: "#f7a0c4", y: "#2a2438"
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
    const k = ease(u, 0.04, 0.96);
    const air = sin(Math.max(0, Math.min(1, (u - 0.12) / 0.76)) * Math.PI);
    const x = rnd(2 + k * 3), y = rnd(4 - air * 2);
    // 支柱と横木
    for (const px of [2, 18]) { rect(px, 14, 2, 6, "5"); rect(px, 13, 2, 1, "d"); }
    for (let i = 4; i <= 17; i++) { const c = Math.floor((i - 4) / 2) % 2 ? "W" : "c"; put(i, 17, c); put(i, 18, c); }
    put(4, 19, "U"); put(5, 19, "p"); put(16, 19, "p"); put(17, 19, "d");
    // 尾・胴・首・頭
    const flow = rnd(sin(t * TAU * 3) * 0.7);
    art(x, y + 4 + flow, [".s", "ss", "s."]);
    art(x, y, [
      "..........r...",
      ".........rtuu.",
      "........ruuKuu",
      "........ruuu.t",
      ".....rMMuuu...",
      "...uuuMMuuu...",
      "..uuuuMouuu...",
      "..uuuuuuuu...."
    ]);
    // 脚（空中では折りたたむ）
    art(x, y + 8, air > 0.45 ? [
      ".uu......uuuy.",
      "uu............",
      "y.............",
      ".............."
    ] : [
      "..tt.....tt...",
      ".t.t.....t.t..",
      "t..t.....t..t.",
      "y..y.....y..y."
    ]);
    if (u > 0.88) for (let i = 0; i < 3; i++) glint(12 + i * 2, 15 - (i % 2), "8");
    spark(4, 4, rnd(Math.max(0, sin(t * TAU * 2))));
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return equestrian_jump_8bit;
},
function(){
const urushi_barrel_8bit = (() => {
  // 漆の桶と刷毛　12fps・48コマ
  const S = 23, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    "0": "#fff3d4", "4": "#c6cce0", "9": "#f4dfa8", K: "#251728", W: "#ffffff", c: "#d02432",
    d: "#ec3d3c", e: "#ff7a5c", n: "#c8861c", p: "#ffe36a", s: "#5e3220", t: "#87492a",
    u: "#b26c3a", v: "#d99a5c", w: "#f0c58c", x: "#16121f", k: "#6a5e80"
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
    // 和紙の蓋
    ell(14.5, 6, 4.6, 4, "0"); rect(10, 6, 10, 1, "n"); rect(14, 2, 1, 8, "n"); put(12, 4, "9"); put(17, 8, "9");
    // 木の桶
    const tub = (x, y, w, h, c, hi, ph) => {
      rect(x, y, w, h, "u"); rect(x + 1, y + h, w - 2, 1, "t");
      for (let i = x + 2; i < x + w - 1; i += 3) rect(i, y, 1, h, "t");
      rect(x, y, 1, h, "v"); rect(x + w - 1, y, 1, h, "s");
      rect(x, y + 2, w, 1, "n"); rect(x, y + h - 2, w, 1, "n");
      rect(x, y - 1, w, 2, c); rect(x + 1, y - 2, w - 2, 1, "w"); rect(x + 1, y + 1, w - 2, 1, "v");
      const q = (t * 2 + ph) % 1;
      put(x + 2 + rnd(q * (w - 5)), y, hi); put(x + 3 + rnd(q * (w - 5)), y, hi); put(x + 2, y - 1, "W");
    };
    tub(11, 12, 9, 7, "c", "e", 0.5);
    tub(2, 11, 9, 8, "x", "k", 0);
    rect(11, 11, 1, 9, "K");
    // 刷毛
    const lift = rnd(sin(t * TAU)) + 1;
    line(9, 3 + lift, 11, 2 + lift, "v"); line(8, 4 + lift, 11, 3 + lift, "u");
    rect(6, 3 + lift, 3, 3, "w"); rect(5, 4 + lift, 3, 3, "v"); put(7, 4 + lift, "n");
    rect(3, 5 + lift, 3, 3, "x"); put(4, 5 + lift, "k"); put(3, 8 + lift, "x");
    // 糸を引く漆
    const len = rnd(ease((t * 2) % 1, 0, 0.7) * 2);
    rect(3, 8 + lift, 1, 1 + len, "x"); put(4, 8 + lift + len, "x"); put(3, 9 + lift + len, "k");
    // 縁から垂れる朱
    const d = rnd(sin(t * TAU));
    rect(17, 13, 2, 3 + d, "c"); put(17, 15 + d, "d"); put(17, 14 + d, "W");
    spark(2, 13, rnd(Math.max(0, sin(t * TAU * 2))), "4");
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) % N) + N) % N) / N);
    flush();
    return canvas;
  };
})();
return urushi_barrel_8bit;
}
]);
