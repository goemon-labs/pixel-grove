window.pixelBatch("5031-8bit",[
function(){
const speed_camera_8bit = (() => {
  // 速度取締カメラ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#353a4c", b: "#565e74", c: "#7f89a0", d: "#aab3c6", e: "#d8deea", l: "#0e1a3c", m: "#1f4a86", n: "#4a9ad8", w: "#ffffff", r: "#c3142c", s: "#ff3b3b", u: "#1c2140", v: "#333b68", x: "#8190d0", y: "#ffe98a", h: "#4a4656" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const p = (f + 14) % 48;
    const flash = p >= 22 && p <= 26;
    rect(2, 19, 19, 2, "h");
    for (let x = 3; x < 20; x += 5) rect(x, 20, 2, 1, "e");
    rect(6, 14, 3, 5, "c"); rect(6, 14, 1, 5, "d"); rect(8, 14, 1, 5, "b");
    rect(5, 18, 5, 1, "d");
    rect(3, 5, 13, 9, "c"); rect(3, 5, 13, 1, "e"); rect(14, 6, 2, 8, "b"); rect(3, 13, 13, 1, "b");
    for (const x of [3, 9]) {
      art(x, 7, [".aaaa.", "aawlaa", "alnmla", "almnla", ".aaaa."]);
    }
    rect(7, 2, 6, 3, "b"); rect(7, 2, 6, 1, "d");
    rect(8, 3, 4, 2, flash ? "y" : "r");
    rect(8, 3, 4, 1, flash ? "w" : "s");
    if (flash) {
      const k = p - 22, R = [3, 4, 4, 3, 2][k];
      for (let d = 1; d <= R; d++) {
        dot(6 - d, 3, "y"); dot(13 + d, 3, "y");
        if (d < 3) { dot(6 - d, 3 - d, "s"); dot(13 + d, 3 - d, "s"); }
      }
      if (k < 3) { dot(17, 8, "w"); dot(16, 8, "s"); dot(18, 8, "s"); dot(17, 7, "s"); dot(17, 9, "s"); }
    }
    const cx = Math.round(31 - p * 0.8);
    const clip = (x, y, c) => { if (x >= 2 && x <= 20) put(x, y, c); };
    if (cx > -3 && cx < 26) {
      for (let i = -3; i <= 3; i++) clip(cx + i, 14, "v");
      for (let i = -3; i <= 3; i++) clip(cx + i, 15, Math.abs(i) === 3 || i === 0 ? "v" : "x");
      for (let i = -5; i <= 5; i++) for (let j = 16; j <= 18; j++) clip(cx + i, j, j === 16 ? "x" : "v");
      clip(cx - 5, 17, "y");
      for (const w of [cx - 3, cx + 3]) { clip(w - 1, 18, "u"); clip(w, 18, "d"); clip(w + 1, 18, "u"); clip(w - 1, 19, "u"); clip(w, 19, "u"); clip(w + 1, 19, "u"); }
      for (let i = 7; i <= 9; i++) { if (cx + i <= 20) { dot(cx + i, 15, "x"); dot(cx + i - 1, 17, "x"); } }
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return speed_camera_8bit;
},
function(){
const tetrapod_8bit = (() => {
  // 消波ブロック　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#6e6b76", c: "#94909a", d: "#b8b4b8", e: "#dcd8d4", m: "#0f3468", n: "#175a9e", o: "#2486cc", p: "#4cb6e8", q: "#a4e4fa", w: "#ffffff" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const pod = (x0, y0) => {
      const rows = [
        "...ee...",
        "...ed...",
        "...edc..",
        "..eddc..",
        ".edccbc.",
        "edc..dcb",
        "dc....cb"
      ];
      const has = (i, j) => rows[j] && rows[j][i] && rows[j][i] !== ".";
      for (let j = -1; j <= rows.length; j++) {
        for (let i = -1; i <= 8; i++) {
          if (!has(i, j) && (has(i - 1, j) || has(i + 1, j) || has(i, j - 1) || has(i, j + 1))) put(x0 + i, y0 + j, "K");
        }
      }
      art(x0, y0, rows);
    };
    pod(2, 9);
    pod(13, 9);
    const big = [
      ".....ee.....",
      ".....ed.....",
      ".....edc....",
      "....eedc....",
      "....eddcc...",
      "...eedddcc..",
      "..eeddddccc.",
      ".eddcccbcccb",
      "eddc....cccb",
      "edc......cbb",
      "dc........bb"
    ];
    for (let j = 0; j < big.length; j++) {
      for (let i = 0; i < 12; i++) {
        if (big[j][i] === ".") continue;
        for (const d of [[-1, 0], [1, 0], [0, -1]]) {
          const r = big[j + d[1]];
          if (!r || !r[i + d[0]] || r[i + d[0]] === ".") put(5 + i + d[0], 3 + j + d[1], "K");
        }
      }
    }
    art(5, 3, big);
    for (let x = 2; x <= 20; x++) {
      const edge = x === 2 || x === 20 ? 1 : 0;
      const top = Math.round(17 + 0.9 * Math.sin(x * 0.72 + ph * 2) + 0.4 * Math.sin(x * 1.6 - ph)) + edge;
      for (let y = top; y <= 20; y++) {
        const d = y - top;
        let c = d === 0 ? "q" : d === 1 ? "p" : d === 2 ? "o" : "n";
        if (d > 1 && (x * 2 + y * 5 + Math.floor(f / 2)) % 12 < 2) c = "p";
        put(x, y, c);
      }
    }
    const splash = (sx, sy, off) => {
      const t = ((f + off) % 24) / 24;
      if (t > 0.75) return;
      for (let k = -2; k <= 2; k += 2) dot(sx + k * (0.5 + t * 0.9), sy - t * (9 - Math.abs(k) * 1.5) + t * t * 8, t < 0.4 ? "w" : "q");
      if (t < 0.35) { dot(sx - 1, sy, "w"); dot(sx, sy, "w"); dot(sx + 1, sy, "q"); dot(sx, sy - 1, "w"); }
    };
    splash(11, 16, 4);
    splash(18, 16, 16);
    splash(5, 16, 13);
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tetrapod_8bit;
},
function(){
const toll_gate_8bit = (() => {
  // 料金所のゲート　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a5068", b: "#747c94", c: "#a4acc0", d: "#d2d8e4", e: "#f6f8fc", m: "#143a66", n: "#2c6ea8", q: "#b8e8f8", r: "#a8182c", s: "#e8343c", t: "#ff7a68", v: "#2c86b8", g: "#1c8a42", h: "#48e070", y: "#ffd24a", j: "#4a4656" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const k = f < 10 ? 0 : f < 22 ? (f - 10) / 12 : f < 32 ? 1 : f < 44 ? 1 - (f - 32) / 12 : 0;
    const go = f >= 7 && f < 34;
    const ang = -1.2 * (k * k * (3 - 2 * k));
    rect(2, 20, 19, 1, "j");
    rect(14, 20, 2, 1, "y"); rect(18, 20, 2, 1, "y");
    rect(3, 7, 7, 13, "d"); rect(3, 7, 1, 13, "e"); rect(9, 7, 1, 13, "c");
    rect(3, 16, 7, 4, "v"); rect(3, 15, 7, 1, "e");
    rect(4, 8, 5, 6, "a"); rect(5, 9, 3, 4, "n"); put(5, 9, "q"); put(6, 9, "q"); put(5, 10, "q");
    poly([[4, 3], [8, 3], [10, 5], [2, 5]], "s");
    rect(4, 3, 5, 1, "t"); rect(2, 6, 9, 1, "r");
    rect(10, 8, 3, 7, "a");
    put(11, 9, go ? "r" : "t"); put(11, 10, go ? "r" : "s");
    put(11, 12, go ? "h" : "g"); put(11, 13, go ? "h" : "g");
    if (go) { dot(14, 12, "h"); dot(14, 13, "h"); } else { dot(14, 9, "s"); dot(14, 10, "s"); }
    const px = 12, py = 17, len = 8;
    const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
    const bar = [];
    for (let i = 0; i <= 14; i++) bar.push([Math.round(px + (ex - px) * i / 14), Math.round(py + (ey - py) * i / 14), Math.floor(i / 14 * 3.99) % 2]);
    for (const q of bar) rect(q[0] - 1, q[1] - 1, 3, 4, "K");
    for (const q of bar) { put(q[0], q[1], q[2] ? "e" : "s"); put(q[0], q[1] + 1, q[2] ? "c" : "r"); }
    rect(10, 16, 3, 4, "y"); put(10, 18, "a"); put(11, 19, "a"); put(11, 17, "b");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toll_gate_8bit;
},
function(){
const exit_light_8bit = (() => {
  // 緑の避難誘導灯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#59647c", c: "#98a4b8", d: "#d4dce8", e: "#f4f8fc", g: "#0c5a3a", h: "#128a52", i: "#22b468", j: "#7ce8a8", k: "#c4f8d4", l: "#e4ffe8" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const glow = Math.sin(f * Math.PI / 12);
    rect(5, 2, 13, 1, "d");
    rect(7, 3, 2, 3, "b"); rect(15, 3, 2, 3, "b"); put(7, 3, "c"); put(15, 3, "c");
    rect(2, 6, 19, 14, "c");
    rect(2, 6, 19, 1, "e"); rect(2, 19, 19, 1, "b"); rect(2, 7, 1, 12, "d");
    rect(3, 7, 17, 12, "h");
    rect(4, 8, 15, 10, glow > 0.4 ? "l" : glow > -0.4 ? "k" : "j");
    if (glow > -0.4) rect(6, 9, 10, 8, "l");
    rect(15, 8, 4, 10, "g");
    rect(16, 9, 2, 9, "l");
    rect(16, 9, 1, 9, "i");
    const x = 5 + Math.floor(f / 8);
    const poses = [
      ["....gg.", "....gg.", "..ggg..", ".gggggg", "g..gg..", "..gggg.", "ggg..g.", ".....g."],
      ["...gg..", "...gg..", "..ggg..", "..gggg.", "..ggg..", "...gg..", "..ggg..", "..g...."]
    ];
    poses[Math.floor(f / 4) % 2].forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "g" && x + i < 16) put(x + i, 9 + j, "g");
    });
    rect(5, 17, 9, 1, "j");
    if (glow > 0.3) { dot(5, 21, "j"); dot(9, 21, "j"); dot(13, 21, "j"); dot(17, 21, "j"); }
    put(3, 18, glow > 0 ? "j" : "g");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return exit_light_8bit;
},
function(){
const hanfu_robe_8bit = (() => {
  // 漢服の襦裙　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#479c98", c: "#72c4b4", d: "#a6e2cc", e: "#d8f8e4", f: "#ffffff", r: "#8c142c", s: "#c4243c", t: "#ee4a50", u: "#ff8c78", y: "#ffd052", p: "#ffb4c4" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const w = Math.round(Math.sin(ph * 2)), w2 = Math.round(Math.sin(ph * 2 - 1.2));
    for (let y = 11; y <= 20; y++) {
      const t = (y - 11) / 9;
      const sh = y > 16 ? w2 : 0;
      const x0 = Math.round(8 - 3 * t) + sh, x1 = Math.round(15 + 3 * t) + sh;
      for (let x = x0; x <= x1; x++) {
        const m = (x - sh + 2) % 4;
        put(x, y, y === 20 ? "y" : m === 0 ? "c" : m === 2 ? "e" : "d");
      }
    }
    const sleeve = (dir, sw) => {
      const X = (d) => dir < 0 ? 11 - d : 12 + d;
      for (let y = 4; y <= 16; y++) {
        const sh = y > 9 ? sw : 0;
        const inner = y < 8 ? 2 : y < 11 ? 4 : 5;
        const outer = y < 5 ? 4 : y < 7 ? 5 : y < 9 ? 6 : 7;
        for (let d = inner; d <= outer; d++) put(X(d) + sh, y, y >= 15 ? (y === 15 ? "y" : "s") : d === inner ? "b" : dir < 0 ? "d" : "c");
      }
      for (let y = 8; y <= 14; y++) put(X(y < 11 ? 3 : 4) + (y > 9 ? sw : 0), y, "K");
    };
    sleeve(-1, w);
    sleeve(1, w2);
    rect(8, 3, 8, 8, "d"); rect(8, 3, 2, 8, "e"); rect(14, 3, 2, 8, "c");
    rect(10, 3, 4, 2, "f"); rect(11, 5, 2, 1, "f");
    line(14, 3, 9, 8, "s"); line(13, 3, 9, 7, "s");
    line(9, 3, 11, 5, "s"); line(10, 3, 11, 4, "s");
    rect(8, 9, 8, 2, "t"); rect(8, 9, 8, 1, "u"); put(11, 10, "y"); put(12, 10, "y");
    line(11, 11, 10 + w, 16, "t"); line(12, 11, 13 + w2, 17, "s");
    put(10 + w, 17, "y"); put(13 + w2, 18, "y");
    for (const q of [[3, 5], [20, 28], [19, 44]]) {
      const t = ((f + q[1]) % 48) / 48;
      const x = q[0] + Math.round(Math.sin(t * Math.PI * 4)), y = 2 + t * 18;
      if (!g[Math.round(y) * S + x]) dot(x, y, "p");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hanfu_robe_8bit;
},
function(){
const toga_drape_8bit = (() => {
  // 古代のトーガ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#77708e", b: "#a49cb8", c: "#ccc6da", d: "#ece8f2", e: "#ffffff", p: "#4a1660", q: "#76269a", r: "#a84cc8", g: "#2c6a30", h: "#4c9c3c", i: "#90d45c", y: "#ffd24a", o: "#b87c1c", t: "#cbb48c", u: "#ead9b2", m: "#5a3018", n: "#8c5228" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const w = (k) => Math.round(Math.sin(ph * 2 - k));
    rect(10, 2, 4, 4, "n"); rect(13, 2, 1, 4, "m"); rect(10, 2, 4, 1, "o");
    poly([[9, 5], [15, 5], [18, 6], [20, 10], [18, 12], [17, 9], [17, 19], [7, 19], [7, 9], [5, 11], [3, 9], [6, 6]], "u");
    rect(15, 6, 2, 13, "t");
    line(10, 5, 14, 5, "o"); put(19, 11, "o"); put(20, 10, "o");
    for (let x = 6; x <= 18; x++) {
      const top = x < 11 ? 7 : Math.min(12, x - 4);
      const bot = 19 + ((x + Math.floor(f / 4)) % 4 < 2 ? 1 : 0);
      for (let y = top; y <= bot; y++) {
        const s = ((x * 2 - y + 40 + w(y * 0.3)) % 7);
        put(x, y, y === bot - 1 ? "q" : y === bot ? "p" : s === 0 ? "b" : s < 3 ? "d" : s < 5 ? "e" : "c");
      }
    }
    const fold = (pts, c) => { for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], c); };
    fold([[8, 8], [11, 12], [14, 13], [18, 12]], "r");
    fold([[7, 10], [9, 14], [12 , 16 + w(2) * 0.6], [18, 14]], "q");
    const sw = w(0.5);
    poly([[4, 7], [8, 6], [8, 11], [7 + sw, 17], [3 + sw, 16], [4, 11]], "d");
    line(4, 8, 4, 11, "q"); line(4, 11, 3 + sw, 16, "q"); line(3 + sw, 17, 7 + sw, 17, "q");
    put(6, 12, "c"); put(6 + sw, 14, "c");
    art(2, 3, ["..i..i.", ".ih.hi.", "ihg.gh.", ".gg..g."]);
    put(6, 6, "o"); put(7, 6, "y"); put(6, 7, "y"); put(7, 7, "o");
    const k = Math.floor(f / 8) % 3, sp = [[4, 2], [8, 2], [19, 4]][k];
    if (f % 8 < 5) { dot(sp[0], sp[1], "e"); dot(sp[0] - 1, sp[1], "y"); dot(sp[0] + 1, sp[1], "y"); dot(sp[0], sp[1] - 1, "y"); }
    if (f % 24 < 8) { dot(19, 3, "r"); if (f % 2) { dot(18, 3, "r"); dot(20, 3, "r"); dot(19, 2, "r"); } }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toga_drape_8bit;
},
function(){
const cowboy_boots_8bit = (() => {
  // ウエスタンブーツ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#3c1a14", b: "#632c18", c: "#8e441e", d: "#b86428", e: "#dc8c3c", h: "#f8bc68", t: "#ffe4a8", m: "#4c5470", n: "#8890a8", o: "#c4cce0", w: "#ffffff", y: "#ffd858" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const p = f % 24;
    const lift = p < 10 ? Math.round(1.7 * Math.sin(p / 10 * Math.PI)) : 0;
    const rows = [
      "....hh..hh",
      "....ehhhhd",
      "....eeeedc",
      "....etetdc",
      "....eetedc",
      "....eetedc",
      "....etetdc",
      "....eeeedc",
      "....eeeddc",
      "...eeeeddc",
      ".eeheeeddc",
      "eettteddcc",
      "ddddddcaaa",
      "aaaaa..aaa"
    ];
    const dark = { h: "d", e: "c", d: "b", c: "a", t: "e", a: "a" };
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(9 + i, 3 + j, dark[row[i]]);
    });
    const at = (i, j) => [4 + i, 6 + j - Math.round(lift * Math.min(1, i / 7))];
    for (let j = 0; j < rows.length; j++) {
      for (let i = 0; i < 10; i++) {
        if (rows[j][i] === ".") continue;
        const q = at(i, j);
        for (const d of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
          const r = rows[j + d[1]];
          if (!r || !r[i + d[0]] || r[i + d[0]] === ".") put(q[0] + d[0], q[1] + d[1], "K");
        }
      }
    }
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") { const q = at(i, j); put(q[0], q[1], row[i]); }
    });
    const cy = 17 - lift;
    put(14, cy, "n"); put(15, cy, "o");
    const spin = Math.floor(f / 2) % 2;
    for (const d of spin ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, -2], [0, -1], [0, 1], [0, 2], [2, 0]]) put(17 + d[0], cy + d[1], "o");
    put(16, cy, "n"); put(18, cy, "n"); put(17, cy, "m");
    if (p >= 10 && p < 15) {
      const k = p - 10;
      dot(13 - k * 0.5, 21, "y"); dot(16 + k, 21 - k * 0.5, "y"); dot(18 + k * 0.5, 21 - k * 0.3, "t");
    }
    if (f % 16 < 4) { dot(7, 6, "w"); dot(6, 6, "y"); dot(8, 6, "y"); dot(7, 5, "y"); dot(7, 7, "y"); }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cowboy_boots_8bit;
},
function(){
const tricorne_hat_8bit = (() => {
  // 三角帽子　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#14101c", b: "#2a2638", c: "#433e56", d: "#605a78", e: "#857e9c", y: "#ffd24c", z: "#fff2a4", o: "#b47a1c", q: "#8d92b4", r: "#c4c8de", s: "#eceef8", w: "#ffffff", R: "#c8283c", T: "#801430" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const tilt = 0.13 * Math.sin(ph);
    const sway = Math.round(Math.sin(ph * 2 - 0.8));
    const Y = (x) => Math.round(tilt * (x - 11.5));
    const put2 = (x, y, c) => put(x, y + Y(x), c);
    const span = (y, x0, x1, c) => { for (let x = x0; x <= x1; x++) put2(x, y, c); };
    span(8, 9, 13, "d"); span(9, 7, 15, "d"); span(10, 6, 16, "c"); span(11, 6, 16, "c");
    span(12, 5, 17, "c"); span(13, 5, 17, "T"); span(14, 6, 16, "b");
    put2(9, 9, "e"); put2(10, 9, "e"); put2(9, 10, "e");
    const top = [11, 11, 12, 12, 13, 14, 14, 15, 16, 17, 16, 15, 14, 14, 13, 12, 12, 11, 11];
    const bot = [13, 14, 15, 16, 17, 17, 18, 18, 19, 19, 19, 18, 18, 17, 17, 16, 15, 14, 13];
    for (let i = 0; i < 19; i++) {
      const x = 2 + i;
      for (let y = top[i]; y <= bot[i]; y++) put2(x, y, y === top[i] ? "y" : y === bot[i] ? "o" : x < 8 ? "d" : "c");
    }
    put2(11, 18, "b"); put2(12, 18, "b"); put2(5, 12, "z"); put2(11, 17, "z"); put2(17, 12, "z");
    const top2 = 3 + Y(10);
    rect(3, 8, 3, 6, "s");
    rect(4, 6, 4, 3, "s");
    rect(5, 4, 4, 3, "w");
    rect(7 + sway, top2, 5, 2, "w");
    put(3, 7, "s"); put(12 + sway, top2, "s");
    for (const q of [[3, 10], [3, 12], [4, 7], [6, 4]]) put(q[0], q[1], "r");
    line(5, 13, 5, 8, "q"); line(5, 8, 8, 4, "q"); line(8, 4, 11 + sway, top2, "q");
    for (const d of [[0, -1], [-1, 0], [0, 0], [1, 0], [0, 1]]) put2(6 + d[0], 14 + d[1], "R");
    put2(6, 14, "y"); put2(5, 13, "T"); put2(7, 15, "T");
    const g0 = [[19, 10], [11, 18], [3, 10]][Math.floor(f / 16) % 3];
    if (f % 16 < 5) {
      const x = g0[0], y = g0[1] + Y(g0[0]);
      dot(x, y, "w"); dot(x - 1, y, "y"); dot(x + 1, y, "y"); dot(x, y - 1, "y"); dot(x, y + 1, "y");
    }
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tricorne_hat_8bit;
},
function(){
const gaiwan_tea_8bit = (() => {
  // 蓋碗の工夫茶　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#6e7ca4", b: "#a8b6d4", c: "#d6e0f0", d: "#f2f6fc", e: "#ffffff", u: "#14286c", v: "#2448ac", x: "#5a86dc", o: "#a8600c", p: "#e09418", q: "#ffc83c", r: "#fff094" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const bob = Math.sin(f * Math.PI / 12) > 0.5 ? 1 : 0;
    poly([[2, 9 + bob], [4, 9 + bob], [12, 16 + bob], [10, 18 + bob], [6, 16 + bob]], "c");
    line(3, 11 + bob, 9, 17 + bob, "v");
    poly([[3, 8 + bob], [6, 5 + bob], [15, 9 + bob], [13, 13 + bob], [10, 15 + bob], [6, 13 + bob]], "d");
    line(6, 6 + bob, 14, 9 + bob, "v");
    for (const q of [[6, 9], [7, 10], [8, 9], [9, 10], [10, 11], [11, 10], [12, 11]]) put(q[0], q[1] + bob, "u");
    put(8, 12 + bob, "x"); put(9, 13 + bob, "x"); put(11, 12 + bob, "x");
    put(4, 8 + bob, "e"); put(5, 7 + bob, "e");
    line(4, 5 + bob, 13, 8 + bob, "K");
    poly([[3, 4 + bob], [6, 2 + bob], [10, 3 + bob], [12, 7 + bob]], "e");
    line(5, 4 + bob, 10, 6 + bob, "v"); put(8, 4 + bob, "x");
    rect(5, 2 + bob, 2, 1, "x");
    rect(11, 15, 11, 4, "K"); rect(12, 19, 9, 1, "K");
    rect(12, 16, 9, 2, "d"); rect(13, 18, 7, 1, "d"); rect(14, 19, 5, 1, "c"); rect(15, 20, 3, 1, "b");
    rect(19, 16, 2, 2, "c");
    rect(13, 16, 7, 1, "p"); rect(14, 16, 3, 1, "q");
    put(14, 18, "v"); put(16, 17, "u"); put(18, 18, "v"); put(15, 19, "x"); put(17, 19, "x");
    const way = [[15, 10 + bob], [16, 10 + bob], [17, 11], [17, 12], [17, 13], [16, 14], [16, 15]];
    way.forEach((q, i) => put(q[0], q[1], (i - f + 480) % 4 === 0 ? "r" : "q"));
    if (f % 8 < 4) { dot(14, 14, "q"); dot(19, 14, "q"); } else { dot(13, 13, "q"); dot(20, 13, "q"); }
    const steam = (x, y0, off, h) => {
      for (let k = 0; k < h; k++) {
        const t = (k + Math.floor(f / 2)) % h;
        if (k % 4 < 2) dot(x + Math.sin(t * 1.2 + off), y0 - t, "c");
      }
    };
    steam(19, 11, 0, 8);
    steam(14, 6, 3, 4);
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gaiwan_tea_8bit;
},
function(){
const kvass_8bit = (() => {
  // ライ麦の微発泡クワス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4c2016", b: "#7a3820", c: "#a8582c", d: "#d0803c", e: "#eeac60", f: "#ffd89a", n: "#6c2408", o: "#a44408", p: "#d8740c", q: "#ffb038", r: "#fff0b8", g: "#2c140c", h: "#4c2814", i: "#784624", j: "#a46c38", k: "#c89458" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 頂点ピクセルを含む多角形の塗り
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.02;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const a = p[i], b = p[(i + 1) % p.length];
      const n = Math.max(1, Math.round(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))));
      for (let k = 0; k <= n; k++) put(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
    }
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けずに最前面へ置く光
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    art(2, 11, [".cc", "c..", "d..", "c..", ".bb"]);
    poly([[5, 10], [15, 10], [17, 13], [16, 17], [13, 20], [7, 20], [4, 17], [3, 13]], "d");
    for (let y = 11; y <= 20; y++) for (let x = 3; x <= 17; x++) {
      if (g[y * S + x] !== "d") continue;
      if (x > 13 || y > 18) put(x, y, "c");
      if (x > 15) put(x, y, "b");
    }
    rect(4, 15, 13, 1, "f");
    for (let x = 5; x < 16; x += 3) put(x, 17, "a");
    rect(5, 13, 1, 2, "e");
    rect(6, 7, 9, 1, "e"); rect(4, 8, 13, 2, "e"); rect(6, 10, 9, 1, "d");
    rect(6, 8, 9, 2, "o"); rect(5, 9, 11, 1, "n"); rect(7, 9, 6, 1, "o");
    rect(7, 8, 4, 1, "p"); put(8, 8, "q");
    for (let k = 0; k < 4; k++) {
      const t = (f + k * 7) % 24;
      if (t < 16) put(7 + k * 2 + (k % 2), 8 + (k % 2), t < 6 ? "q" : "r");
    }
    for (let k = 0; k < 5; k++) {
      const t = ((f + k * 11) % 24) / 24;
      const x = Math.round(6 + (k * 7) % 11 + Math.sin(t * 7 + k) * 0.6);
      const y = Math.round(6 - t * 5);
      if (t < 0.72) dot(x, y, k % 2 ? "q" : "p");
      else { dot(x - 1, y, "q"); dot(x + 1, y, "q"); dot(x, y - 1, t < 0.86 ? "r" : "q"); }
    }
    const bread = [".KKKKKK.", "KhhhhhhK", "KhjkjjhK", "KhjgjkhK", ".KhjjhK.", ".Khkjgh.", ".KhjjjhK", ".KhhhhhK"];
    art(13, 13, bread);
    put(19, 18, "K");
  }

  // 絵の外周に1ドットの輪郭を付けて描画する
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        const ink = (j) => g[j] && g[j] !== "K";
        if (!c && ((x > 0 && ink(i - 1)) || (x < S - 1 && ink(i + 1)) || ink(i - S) || ink(i + S))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kvass_8bit;
}
]);
