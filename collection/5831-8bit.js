window.pixelBatch("5831-8bit",[
function(){
const thunder_tube_8bit = (() => {
  // 雷鳴の筒太鼓　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", l: "#3e2018", r: "#223a86", s: "#2f62c4", t: "#4f9aea", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const beat = f % 16;
    const shake = beat < 10 ? 1 - beat / 10 : 0;
    const jit = shake > 0.3 ? (f % 2 ? 1 : 0) : 0;
    // 垂れる長いばね
    for (let y = 13; y <= 19; y++) {
      const u = (y - 13) / 6;
      const wave = Math.round(Math.sin(u * Math.PI * 3 - f * 1.3) * shake * 1.6 * u);
      const x = 7 + Math.round(u * 2) + (y % 2 ? -1 : 1) + wave;
      put(x, y, y % 2 ? "D" : "C"); if (y % 2 === 0) put(x - 1, y, "D");
    }
    // 斜めの筒
    const ax = 5, ay = 12, bx = 12, by = 7;
    const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const t = (x - ax) * ux + (y - ay + jit) * uy, s = -(x - ax) * uy + (y - ay + jit) * ux;
        if (t < 0 || t > len || Math.abs(s) > 3.7) continue;
        let c = s < -2 ? "t" : s < 1 ? "s" : "r";
        if (t < 1.4 || t > len - 1.4) c = s < 0 ? "i" : "h";
        else if (Math.abs(s - (Math.abs(mod(t * 1.2, 4) - 2) - 1) * 1.4) < 0.6) c = "j";
        put(x, y, c);
      }
    }
    layer(() => { ell(ax, ay - jit, 2.6, 3.2, "D"); ell(ax - 0.4, ay - 0.4 - jit, 1.7, 2.3, "E"); put(ax, ay - jit, "C"); });
    layer(() => { ell(bx + 0.5, by - jit, 3, 3.6, "i"); ell(bx + 0.8, by - jit, 1.8, 2.5, "l"); put(bx + 1, by - jit, "K"); });
    // 飛び出す雷形の音
    const bolt = (p, x, y, dx, dy) => {
      if (p <= 0 || p >= 1) return;
      const ox = Math.round(x + dx * p), oy = Math.round(y + dy * p);
      for (const [a, b] of [[1, -2], [2, -2], [0, -1], [1, -1], [0, 0], [1, 0], [2, 0], [1, 1], [0, 2]]) dot(ox + a, oy + b, b < 0 ? "h" : "i");
    };
    bolt(beat / 12, 14, 4, 2, -1);
    bolt((beat - 2) / 12, 15, 11, 3, 2);
    if (beat >= 1 && beat < 9) {
      const r = 4 + beat * 0.4;
      for (let a = -1.3; a <= 0.4; a += 0.34) dot(12 + Math.cos(a) * r, 7 + Math.sin(a) * r, "t");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return thunder_tube_8bit;
},
function(){
const tesseract_8bit = (() => {
  // 回転する四次元立方体　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", q: "#17204e", s: "#2f62c4", t: "#4f9aea", M: "#5c2c96", N: "#8e4ed0", Z: "#7ff0ff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const lerp = (a, b, t) => a + (b - a) * t;
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const th = f / N * Math.PI / 2;
    const P = [];
    for (let i = 0; i < 16; i++) {
      const v = [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 1 : -1];
      const x = v[0] * Math.cos(th) - v[3] * Math.sin(th);
      const w = v[0] * Math.sin(th) + v[3] * Math.cos(th);
      const k = 2.3 / (3.3 - w);
      // 奥行きは斜め上へ少しずらして表す
      P.push([10.5 + (x * k + v[2] * k * 0.3) * 5, 10.5 + (v[1] * k - v[2] * k * 0.24) * 5, w]);
    }
    const edges = [];
    for (let i = 0; i < 16; i++) {
      for (let b = 1; b < 16; b <<= 1) if (!(i & b)) edges.push([i, i | b, (P[i][2] + P[i | b][2]) / 2]);
    }
    edges.sort((a, b) => a[2] - b[2]);
    for (const [i, j, w] of edges) {
      line(P[i][0], P[i][1], P[j][0], P[j][1], w > 0.5 ? "s" : w < -0.5 ? "N" : "t", dot);
    }
    edges.forEach(([i, j], n) => {
      if (n % 3) return;
      const u = mod(f + i * 3, 24) / 24;
      dot(lerp(P[i][0], P[j][0], u), lerp(P[i][1], P[j][1], u), "Z");
    });
    for (const p of P.slice().sort((a, b) => a[2] - b[2])) dot(p[0], p[1], p[2] > 0 ? "q" : "M");
    const s = f % 24;
    if (s < 12) {
      const q = P[f < 24 ? 3 : 12];
      spark(Math.round(q[0]), Math.round(q[1]), s > 3 && s < 9 ? 2 : 1, "Z");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return tesseract_8bit;
},
function(){
const turnout_gear_8bit = (() => {
  // 消防の防火衣　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", b: "#931a30", d: "#ee4a3e", i: "#ffcb3d", n: "#8e5028", o: "#b87438", q: "#17204e", r: "#223a86", s: "#2f62c4", A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", F: "#ffffff", V: "#ffb452" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const heat = 22 - mod(f * 2, 96) / 3;
    const glint = mod(f * 3, 48);
    // ズボンとブーツ
    art([
      "rssssrrq",
      "rsrqqsrq",
      "rsr..srq",
      "iii..iii",
      "rsr..srq"
    ], 7, 13);
    rect(6, 18, 4, 2, "A"); rect(12, 18, 4, 2, "A"); put(6, 18, "B"); put(12, 18, "B");
    // 袖と上着
    art([
      "....ss....rr....",
      "..sssssAArrrrr..",
      ".ssrsssqsrrqrq..",
      ".sr.sssqsrr.rq..",
      "ssr.sssqsrr.rqq.",
      "iii.iiiiiii.iii.",
      "sr..sssqsrr..rq.",
      "...ssssqsrrr....",
      "...iiiiiiiii....",
      "...ssssqsrrr...."
    ], 4, 3);
    // 手袋
    layer(() => { rect(3, 12, 3, 3, "n"); put(3, 12, "o"); rect(16, 12, 3, 3, "n"); put(16, 12, "o"); });
    put(9, 6, "C"); put(9, 7, f % 12 < 6 ? "d" : "a"); put(11, 7, "D"); put(11, 9, "D"); put(11, 12, "D");
    // 熱の照り返しと反射帯の光
    for (let y = 3; y <= 17; y++) {
      for (let x = 2; x <= 19; x++) {
        const c = g[y][x];
        const d = y + Math.abs(x - 10.5) * 0.4 - heat;
        if (c === "i") g[y][x] = x + y - glint >= 0 && x + y - glint < 3 ? "F" : "i";
        else if (d >= 0 && d < 3) g[y][x] = c === "s" ? "d" : c === "r" ? "b" : c === "q" ? "a" : c;
      }
    }
    for (let k = 0; k < 4; k++) {
      const p = mod(f + k * 6, 24) / 24;
      const x = k % 2 ? 19 + (k > 1 ? -1 : 0) : 2 + (k > 1 ? 1 : 0);
      const y = k < 2 ? 20 - p * 6 : 9 - p * 7;
      dot(x, y, p < 0.5 ? "V" : "d");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return turnout_gear_8bit;
},
function(){
const rehab_bars_8bit = (() => {
  // 歩行訓練の平行棒　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#6e3a12", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", n: "#8e5028", p: "#dea05a", q: "#17204e", r: "#223a86", s: "#2f62c4", u: "#9ed4ff", C: "#868ea8", D: "#b8c0d4" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    // 青い床板
    for (let y = 2; y <= 19; y++) {
      for (let x = 2; x <= 19; x++) {
        const top = 15 - (x - 2) * 0.45;
        const d = y - top;
        if (d >= (x < 7 ? (7 - x) * 0.3 : 0) && d < 6 && y <= 19 && x + y > 15) put(x, y, d > 4.5 ? "r" : "s");
      }
    }
    // 奥の手すり
    rect(3, 8, 1, 6, "C"); rect(14, 3, 1, 6, "C");
    line(2, 8, 15, 2, "p"); line(2, 9, 15, 3, "n");
    // 順に光る足跡
    const step = Math.floor(f / 7);
    for (let k = 0; k < 5; k++) {
      const x = 6 + k * 2.6 + (k % 2 ? 1 : 0), y = 16 - k * 1.5 + (k % 2 ? 0 : 0);
      const on = k === step;
      const col = on ? "j" : k < step && step < 6 ? "u" : "q";
      put(x, y, col); put(x + 1, y, on ? "i" : col); put(x, y - 1, col); put(x + 1, y - 1, col);
      if (on && f % 7 < 5) { dot(x, y - 2, "j"); dot(x + 3, y, "j"); dot(x - 2, y, "i"); }
    }
    // 手前の手すり
    layer(() => { rect(7, 13, 2, 6, "D"); rect(17, 9, 2, 6, "D"); rect(8, 13, 1, 6, "C"); rect(18, 9, 1, 6, "C"); });
    layer(() => { line(6, 13, 19, 7, "p"); line(6, 14, 19, 8, "n"); put(6, 14, "f"); });
    // 端の星
    if (f >= 33) {
      const s = f - 33;
      const r = s < 3 ? 1 : s < 12 ? 2 : 1;
      layer(() => {
        rect(17, 4, 3, 2, "i"); put(18, 3, "j"); put(18, 6, "i"); put(17, 4, "j");
        if (r > 1) { put(18, 2, "j"); put(16, 4, "i"); }
      });
      spark(12, 9 - (s % 4 < 2 ? 0 : 1), s % 4 < 2 ? 1 : 0, "j");
    } else {
      const q = f % 16;
      if (q < 8) spark(18, 4, q > 2 && q < 6 ? 2 : 1, "h");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return rehab_bars_8bit;
},
function(){
const laundry_folder_8bit = (() => {
  // 衣類たたみロボット　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c", h: "#dc9a26", s: "#2f62c4", x: "#33883c", y: "#5fb84a", A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", S: "#fff4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);

  function scene(f) {
    // 白い箱
    rect(3, 15, 16, 5, "E");
    rect(3, 15, 16, 1, "F"); rect(17, 16, 2, 4, "D"); rect(3, 19, 16, 1, "C");
    rect(5, 17, 8, 1, "A");
    put(15, 17, f % 8 < 4 ? "y" : "x"); put(16, 17, "s");
    // 天板
    rect(5, 3, 12, 1, "D");
    rect(4, 4, 14, 11, "D");
    rect(5, 4, 12, 10, "F");
    rect(8, 4, 1, 10, "E"); rect(13, 4, 1, 10, "E");
    const left = ease(span(f, 7, 13)), right = ease(span(f, 15, 21)), bottom = ease(span(f, 23, 29));
    const slide = ease(span(f, 33, 40));
    const fresh = ease(span(f, 42, 47));
    // 折り返る板
    const flap = (hx, dir, p, back) => {
      if (p <= 0 || (p >= 1 && back >= 1)) return;
      const c = Math.cos((p < 1 ? p : 1 - back) * Math.PI);
      const w = Math.round(4 * c * dir);
      layer(() => { for (let k = 0; k <= Math.abs(w); k++) rect(hx + k * Math.sign(w || 1), 4, 1, 9, c > 0 ? "E" : "D"); });
    };
    flap(7, -1, left, span(f, 13, 16));
    flap(14, 1, right, span(f, 21, 24));
    const sleeve = (hx, dir, p) => {
      const w = Math.round(3 * Math.cos(p * Math.PI));
      for (let k = 1; k <= Math.abs(w); k++) rect(hx + dir * Math.sign(w) * k, 5 + (k > 1 ? 1 : 0), 1, 3, p > 0.5 ? "b" : dir < 0 ? "e" : "c");
    };
    const shirt = (dy, low) => {
      art([
        "dS..Sd",
        "edSSdc",
        "eddddc",
        "eddddc",
        "eddddc",
        "eddddc"
      ], 8, 5 + dy);
      if (low) rect(8, 11 + dy, 6, 2, "d");
    };
    if (f < 30) {
      layer(() => {
        shirt(0, bottom <= 0);
        sleeve(8, -1, left); sleeve(13, 1, right);
        if (bottom > 0) {
          const h = Math.round(2 * Math.cos(bottom * Math.PI));
          if (h >= 0) rect(8, 11, 6, h, "d");
          else rect(8, 11 + h, 6, -h, "c");
        }
      });
    } else if (f < 42) {
      const y = Math.round(slide * 6);
      layer(() => { shirt(y, false); rect(8, 9 + y, 6, 1, "b"); });
      if (f >= 33 && f < 40) { spark(5, 9 + y, 1, "h"); spark(17, 7 + y, 1, "h"); }
    } else {
      const y = Math.round((fresh - 1) * 2);
      layer(() => { shirt(y, true); sleeve(8, -1, 0); sleeve(13, 1, 0); });
    }
    rect(3, 13, 2, 3, "C"); rect(17, 13, 2, 3, "B");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return laundry_folder_8bit;
},
function(){
const embosser_8bit = (() => {
  // 浮き出し印のエンボッサー　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", t: "#4f9aea", A: "#2e3146", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);

  function scene(f) {
    const up = ease(span(f, 14, 21)) - ease(span(f, 36, 42));
    const lift = Math.round(-5 * up);
    const sq = (ease(span(f, 3, 8)) - ease(span(f, 11, 15))) + (ease(span(f, 43, 45)) - ease(span(f, 46, 48)));
    const sqz = sq > 0.5 ? 1 : 0;
    // 白い紙
    for (let y = 10; y <= 19; y++) {
      const off = Math.floor((19 - y) / 4);
      rect(4 - off, y, 12, 1, y === 19 ? "D" : "F");
    }
    // 浮き上がる花
    const r = f < 14 ? 1 : ease(span(f, 16, 24));
    const up2 = r > 0.5;
    const fx = 8, fy = 14;
    if (up2) for (const [a, b] of [[0, -2], [-2, -1], [2, -1], [-2, 1], [2, 1], [0, 2]]) put(fx + a + 1, fy + b + 1, "C");
    for (const [a, b] of [[0, -2], [-2, -1], [2, -1], [-2, 1], [2, 1], [0, 2], [-1, -2], [1, 2]]) put(fx + a, fy + b, up2 ? "D" : "E");
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) put(fx + a, fy + b, up2 ? "E" : "F");
    put(fx, fy, "h"); if (!up2) put(fx, fy, "D");
    if (f >= 23 && f < 33) spark(3, 8, f % 4 < 2 ? 2 : 1, "t");
    if (f >= 26 && f < 35) spark(14, 18, f % 4 < 2 ? 1 : 2, "t");
    // 押し型と握り
    const y = lift;
    layer(() => { line(14, 14 + y, 18, 15 + y, "B"); line(14, 15 + y, 18, 16 + y, "A"); rect(17, 14 + y, 3, 3, "B"); });
    layer(() => { rect(10, 13 + y, 5, 3, "B"); rect(10, 13 + y, 5, 1, "C"); });
    layer(() => {
      art([
        ".DDDDD.",
        "DCCCCCB",
        "BCCCCBA",
        "BBBBBAA",
        ".AAAAA."
      ], 5, 10 + y + sqz);
      put(7, 11 + y + sqz, "F");
    });
    layer(() => {
      line(11, 12 + y + sqz, 14, 11 + y, "C"); line(11, 13 + y + sqz, 14, 12 + y, "B");
      line(14, 11 + y, 18, 8 + y + sqz * 2, "C"); line(14, 12 + y, 18, 9 + y + sqz * 2, "B");
      ell(17.5, 8 + y + sqz * 2, 2, 2, "B"); put(17, 7 + y + sqz * 2, "D");
    });
    put(14, 12 + y, "i");
    if (sq > 0.8) { dot(2, 11, "B"); dot(3, 10, "B"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return embosser_8bit;
},
function(){
const tower_viewer_8bit = (() => {
  // 展望台の硬貨式双眼鏡　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", c: "#cc2b34", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", q: "#17204e", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff", y: "#5fb84a", B: "#565c76", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const ease = (t) => t * t * (3 - 2 * t);
  const lerp = (a, b, t) => a + (b - a) * t;

  function scene(f) {
    const sway = f < 12 ? 0 : Math.sin((f - 12) / 36 * Math.PI * 2);
    const dx = Math.round(sway * 1.4), half = Math.round(sway * 0.7);
    // 台座と支柱
    ell(10, 18.4, 5.5, 1.5, "B"); rect(6, 18, 9, 1, "C");
    rect(9, 13, 3, 5, "C"); rect(9, 13, 1, 5, "D");
    const clicked = f >= 10 && f < 16;
    layer(() => {
      rect(8, 14, 5, 3, "E"); rect(12, 14, 1, 3, "D");
      put(11, 15, "i"); put(9, 15, clicked || f >= 16 ? "y" : "c");
    });
    // 青い双眼の頭
    layer(() => {
      ell(10.5 + half, 8, 8.2, 5.4, "s");
      rect(5 + half, 3, 11, 1, "t");
      rect(8 + half, 2, 5, 1, "t");
      rect(4 + half, 4, 3, 1, "u");
      rect(6 + half, 13, 9, 1, "r");
    });
    for (const side of [-1, 1]) {
      const lx = 10 + (side < 0 ? -6 : 1) + dx;
      layer(() => {
        art([
          ".DDD.",
          "DqsqC",
          "DsssC",
          "DsttC",
          ".CCC."
        ], lx, 6);
        put(lx + 1, 7, "F");
      });
    }
    rect(10 + dx, 5, 2, 2, "i");
    layer(() => { rect(2 + half, 10, 2, 3, "C"); rect(18 + half, 10, 2, 3, "C"); });
    // 投入される硬貨
    if (f < 11) {
      const p = f / 10;
      const cx = Math.round(lerp(17, 12, ease(p))), cy = Math.round(lerp(14, 14, p) - Math.sin(p * Math.PI) * 1.6);
      layer(() => {
        if (f % 4 === 2) rect(cx, cy, 1, 3, "h");
        else { rect(cx, cy, 2, 3, "i"); put(cx, cy, "j"); put(cx + 1, cy + 2, "g"); }
      });
    }
    if (clicked) {
      const r = f < 13 ? 0 : 1;
      dot(15 + r, 13 - r, "h"); dot(15 + r, 15, "h"); dot(15 + r, 17 + r, "h");
    }
    if (f >= 16 && Math.abs(sway) > 0.5) {
      const x = sway > 0 ? 2 : 19;
      dot(x, 4, "t"); dot(x, 7, "t");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return tower_viewer_8bit;
},
function(){
const leprechaun_8bit = (() => {
  // 金壺を守るレプラコーン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", d: "#ee4a3e", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", l: "#3e2018", n: "#8e5028", t: "#4f9aea", w: "#1e5c34", x: "#33883c", y: "#5fb84a", A: "#2e3146", B: "#565c76", C: "#868ea8", F: "#ffffff", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4", T: "#c85418", U: "#f5841f" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);

  function scene(f) {
    // 虹が伸びる
    const grow = f < 30 ? ease(span(f, 2, 29)) : 1;
    const fade = span(f, 41, 47);
    const cols = "dUiyt";
    for (let y = 1; y <= 17; y++) {
      for (let x = 11; x <= 20; x++) {
        const ex = x - 10, ey = y - 11;
        const d = Math.hypot(ex, ey);
        if (d < 6 || d >= 10.5) continue;
        const a = Math.atan2(-ey, ex), u = (1.6 - a) / 2;
        if (u < fade || u > grow || a < -0.3) continue;
        dot(x, y, cols[Math.min(4, Math.floor((10.5 - d) / 0.9))]);
      }
    }
    const bob = f % 12 < 6 ? 0 : 1;
    // 金貨の壺
    ell(9.5, 16.5, 6.6, 3.2, "A");
    rect(5, 19, 2, 1, "A"); rect(13, 19, 2, 1, "A"); put(4, 16, "C"); put(4, 17, "B");
    rect(3, 14, 14, 1, "B");
    for (const x of [3, 5, 13, 15]) { put(x, 13, "i"); put(x + 1, 13, "h"); }
    put(4, 12, "j"); put(14, 12, "j");
    // 上着と腕
    layer(() => {
      art([
        "yyxxxxw",
        "yxxxxww",
        "llliill"
      ], 6, 11 + bob);
      put(5, 11 + bob, "x"); put(4, 12 + bob, "x"); put(13, 11 + bob, "w"); put(14, 12 + bob, "w");
    });
    put(3, 12 + bob, "J"); put(15, 12 + bob, "J");
    // 顔と赤ひげ
    layer(() => {
      rect(6, 7 + bob, 7, 3, "J");
      if (f % 24 === 20) { put(7, 8 + bob, "H"); put(11, 8 + bob, "H"); }
      else { put(7, 8 + bob, "K"); put(11, 8 + bob, "K"); }
      put(9, 9 + bob, "I");
      art([
        "U.......T",
        "UUUaaaUTT",
        ".UUUUUUT.",
        "..UTUTU.."
      ], 5, 9 + bob);
      rect(8, 10 + bob, 3, 1, "F");
    });
    // 緑の帽子
    layer(() => {
      rect(7, 2 + bob, 5, 2, "x"); rect(7, 2 + bob, 1, 2, "y");
      rect(7, 4 + bob, 5, 1, "K"); put(9, 4 + bob, "i");
      rect(7, 5 + bob, 5, 1, "x");
      rect(4, 6 + bob, 11, 1, "w"); rect(5, 6 + bob, 6, 1, "y");
    });
    // 打ち鳴らす靴
    const k = f % 12;
    const gap = k < 3 ? 2 : k < 5 ? 0 : k < 8 ? 1 : 2;
    layer(() => {
      line(8, 14, 8 - gap, 16, "y"); line(11, 14, 11 + gap, 16, "x");
      rect(7 - gap, 16, 3, 2, "n"); rect(10 + gap, 16, 3, 2, "n");
      put(8 - gap, 16, "i"); put(11 + gap, 16, "i");
    });
    if (gap === 0) spark(10, 19, 1, "j");
    if (f % 16 < 6) spark(3, 6, f % 16 < 3 ? 1 : 2, "h");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return leprechaun_8bit;
},
function(){
const sign_interpreter_8bit = (() => {
  // 手話通訳士　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", m: "#663420", n: "#8e5028", o: "#b87438", t: "#4f9aea", A: "#2e3146", B: "#565c76", F: "#ffffff", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4", X: "#e8708c", Y: "#ffb0bc", Z: "#7ff0ff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const nod = Math.sin(f / N * Math.PI * 6) > 0.5 ? 1 : 0;
    const hands = (t) => {
      const a = t / N * Math.PI * 4;
      return [
        [5 + Math.sin(a) * 1.8, 13 + Math.cos(a) * 1.6 + Math.sin(a * 2) * 0.6],
        [15 + Math.sin(a + 2.2) * 1.8, 12.5 - Math.cos(a + 1.1) * 2]
      ];
    };
    // 黒い服
    art([
      "....BAIIIIAA....",
      "..BBAAAIIAAAAA..",
      ".BBAAAAAAAAAAAK.",
      ".BAAAAAAAAAAAAK.",
      "BBAAAAAAAAAAAAKK",
      "BAAAAAAAAAAAAAKK",
      "BAAAAAAAAAAAAAKK",
      "BAAAAAAAAAAAAAKK"
    ], 3, 12);
    rect(9, 11, 4, 1, "H");
    // 髪と顔
    layer(() => {
      ell(10.5, 6 + nod, 4.6, 4.4, "m");
      rect(7, 5 + nod, 8, 5, "J"); rect(8, 10 + nod, 6, 1, "J");
      rect(7, 4 + nod, 8, 1, "n"); put(14, 5 + nod, "m"); put(7, 5 + nod, "n"); put(8, 4 + nod, "o"); rect(8, 2 + nod, 3, 1, "o");
      put(14, 8 + nod, "I"); put(14, 9 + nod, "I");
      const happy = f % 24 >= 16;
      const brow = f % 16 < 8 ? 1 : 0;
      for (const x of [8, 12]) {
        if (happy) { put(x, 7 + nod, "K"); put(x + 1, 7 + nod, "K"); }
        else { put(x + (x < 10 ? 1 : 0), 7 + nod, "K"); put(x + (x < 10 ? 1 : 0), 6 + nod, brow ? "K" : "J"); }
      }
      put(8, 8 + nod, "Y"); put(13, 8 + nod, "Y");
      if (brow) rect(10, 9 + nod, 2, 1, "a"); else rect(10, 9 + nod, 2, 1, "X");
    });
    // 両手
    const h = hands(f);
    for (let k = 0; k < 2; k++) {
      const x = Math.round(h[k][0]), y = Math.round(h[k][1]);
      layer(() => {
        line(k ? 17 : 4, 17, x, y + 2, "A");
        const open = mod(f + k * 8, 24) < 14;
        if (open) { put(x - 1, y - 1, "J"); put(x + 1, y - 1, "J"); put(x, y - 2, "J"); put(x + (k ? -2 : 2), y, "I"); }
        else { put(x, y - 1, "J"); put(x + 1, y - 1, "J"); }
        rect(x - 1, y, 3, 2, "J"); put(x + 1, y + 1, "I"); put(x, y + 2, "F");
      });
      // 光る軌跡
      for (let j = 2; j <= 8; j += 2) {
        const q = hands(f - j * 1.3)[k];
        dot(q[0] + (k ? 3 : -3), q[1] - 1, j < 4 ? "Z" : "t");
      }
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return sign_interpreter_8bit;
},
function(){
const egg_cup_8bit = (() => {
  // 半熟卵のエッグスタンド　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", n: "#8e5028", r: "#223a86", s: "#2f62c4", t: "#4f9aea", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", P: "#b89068", Q: "#e0bc8c", R: "#f6dcb0", S: "#fff4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const taps = [6, 13, 20];
    let hit = 0;
    for (const h of taps) if (f >= h) hit++;
    if (f >= 44) hit = 0;
    const off = ease(span(f, 24, 30)) - ease(span(f, 40, 46));
    const open = off > 0.05;
    const egg = [
      "..SSSR..",
      ".SSSRRQ.",
      "SFSRRRQQ",
      "SFRRRRQQ",
      "SRRRRRQP",
      "RRRRRRQP",
      "RRRRRQQP",
      "QRRRQQPP",
      ".QQQQPP."
    ];
    if (!open) art(egg, 5, 5);
    else {
      art(egg.slice(4), 5, 9);
      layer(() => { rect(6, 8, 6, 2, "F"); rect(5, 9, 8, 1, "F"); rect(7, 7, 4, 2, "i"); rect(8, 6, 2, 1, "i"); put(7, 7, "j"); put(10, 8, "h"); });
      if (off > 0.8) {
        if (f % 8 < 6) spark(3, 6, f % 8 < 3 ? 2 : 1, "h");
        for (let k = 0; k < 2; k++) for (let j = 0; j < 3; j++) dot(7 + k * 4 + (mod(j + Math.floor(f / 3), 2)), 4 - j - mod(Math.floor(f / 2), 2), "D");
      }
    }
    // ひび
    if (hit >= 1 && !open) { put(9, 6, "n"); put(8, 7, "n"); put(9, 8, "n"); }
    if (hit >= 2 && !open) { put(10, 9, "n"); put(11, 8, "n"); put(7, 8, "n"); }
    if (hit >= 3 && !open) for (let x = 5; x <= 12; x++) put(x, 9 + (x % 2), "n");
    // 外れた殻の頭
    if (open) {
      const tx = 5 - Math.round(off * 2), ty = 5 - Math.round(off * 2);
      layer(() => {
        art([".SS.", "SFSR", "SSRQ"], tx, ty);
      });
    }
    // 青い水玉の脚付き杯
    layer(() => {
      art([
        "EFFFFFFFED",
        "tsttsstssr",
        "ttFtttFtsr",
        ".ttttFtsr.",
        "..ssssrr.."
      ], 4, 12);
      rect(8, 17, 2, 1, "s");
      rect(6, 18, 6, 1, "t"); rect(5, 19, 8, 1, "s"); put(7, 19, "F"); put(10, 19, "F");
    });
    // こつこつ叩く匙
    let lifted = 2;
    for (const h of taps) {
      if (f >= h - 1 && f <= h) lifted = 0;
      else if (f === h - 2 || f === h + 1) lifted = 1;
    }
    if (f >= 22 && f < 46) lifted = 2;
    const sx = 13 + Math.ceil(lifted / 2), sy = 5 - lifted;
    layer(() => {
      line(sx + 1, sy + 1, sx + 5, sy + 7, "D"); line(sx + 2, sy + 1, sx + 6, sy + 7, "C");
      ell(sx, sy + 1, 2, 1.6, "D"); put(sx - 1, sy + 1, "F"); put(sx, sy + 1, "C");
    });
    if (taps.some((h) => f >= h && f < h + 3)) { dot(8, 3, "i"); dot(7, 2, "i"); dot(4, 6, "i"); dot(3, 5, "i"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return egg_cup_8bit;
}
]);
