window.pixelBatch("4611-8bit",[
function(){
const pina_colada_8bit = (() => {
  // ピニャコラーダ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 12;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let hit = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
        }
        if (hit) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f, ph) {
    // 台座と脚
    rect(7, 21, 9, 1, "I"); rect(9, 20, 5, 1, "J"); rect(11, 17, 2, 3, "I"); px(11, 18, "J");
    // ストロー
    line(12, 10, 13, 2, "d"); px(13, 4, "W"); px(12, 7, "W");
    // くびれたグラスと乳黄色の飲み物
    art(5, 8, [
      "JJJJJJJJJJJJJJ",
      ".uvvvvvvvvuuu.",
      ".pppppppppooo.",
      "..vpppppppoo..",
      "...vpppppoo...",
      "...vpppppoo...",
      "..vpppppppoo..",
      "...pppppooo...",
      ".....noon....."
    ]);
    for (let x = 7; x <= 16; x++) px(x, 10 + (Math.sin(x * 0.9 + ph * 2) > 0.5 ? 1 : 0), "v");
    [[10, 16, 0], [13, 15, 17], [11, 14, 31]].forEach(b => {
      const t = (f + b[2]) % 48;
      if (t < 24) px(b[0], b[1] - Math.floor(t / 6), "W");
    });
    // 三角の果肉と葉
    poly([[1.5, 4], [8, 7.5], [5, 12]], "o");
    line(2, 4, 8, 8, "n"); px(4, 7, "p"); px(5, 9, "p");
    px(2, 2, "h"); px(3, 3, "i"); px(4, 2, "h"); px(2, 4, "g");
    // 赤い実
    rect(8, 6, 3, 3, "c"); px(8, 6, "y"); px(10, 8, "b"); px(10, 5, "g"); px(11, 4, "g");
    // 回る傘
    line(15, 10, 18, 6, "T");
    const cols = ["x", "o", "3"];
    [[17, 2, 3], [15, 3, 7], [14, 4, 9], [14, 5, 9]].forEach((q, j) => {
      for (let i = 0; i < q[2]; i++) {
        if (j === 3 && i % 2) continue;
        const x = q[0] + i;
        const s = Math.floor((x - 18) / 2.2 + f / 4);
        px(x, q[1], cols[((s % 3) + 3) % 3]);
      }
    });
    px(18, 1, "d");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return pina_colada_8bit;
},
function(){
const pedestrian_overpass_8bit = (() => {
  // 歩道橋　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    // 道路
    rect(2, 19, 20, 3, "7");
    for (let x = 2; x < 22; x++) if ((x + f) % 6 < 3) px(x, 20, "J");
    // 橋脚
    rect(8, 12, 2, 7, "2"); rect(14, 12, 2, 7, "1");
    // 両側の階段
    [-1, 1].forEach(s => {
      const X = x => s < 0 ? x : 23 - x;
      for (let k = 0; k < 9; k++) {
        const x = 6 - Math.floor(k / 2), y = 10 + k;
        px(X(x), y, k % 2 ? "3" : "E"); px(X(x - 1), y, k % 2 ? "2" : "4"); px(X(x + 1), y, "1");
      }
      line(X(2), 14, X(5), 6, "4");
      px(X(2), 15, "3"); px(X(2), 16, "3"); px(X(4), 11, "3");
    });
    // 橋げたと手すり
    rect(5, 10, 14, 3, "3"); rect(5, 10, 14, 1, "E"); rect(5, 12, 14, 1, "2");
    rect(5, 6, 14, 1, "4");
    for (let x = 5; x <= 18; x += 3) rect(x, 7, 1, 3, "3");
    rect(10, 8, 4, 3, "C"); px(11, 9, "W"); px(12, 9, "W"); px(13, 9, "E");
    // 街灯
    [5, 18].forEach(x => {
      rect(x, 4, 1, 2, "H"); rect(x, 2, 1, 2, "o");
      if (f % 24 < 12) { glint(x - 2, 3, "p"); glint(x + 2, 3, "p"); }
    });
    // 車と光の尾
    const a = 25 - ((f * 2) % 48) * 0.7, b = -4 + ((f * 2 + 24) % 48) * 0.7;
    [[a, 15, -1, "d", "o"], [b, 17, 1, "o", "d"]].forEach(q => {
      const x = Math.round(q[0]), y = q[1];
      if (x >= 3 && x <= 20) {
        rect(x - 2, y + 1, 5, 2, q[3]); rect(x - 1, y, 3, 1, q[3]); px(x, y, "E");
        px(x - 1, y + 3, "5"); px(x + 1, y + 3, "5");
      }
      for (let k = 3; k < 8; k++) {
        const t = x - q[2] * k;
        if (t > 1 && t < 22) glint(t, y + 2, k < 5 ? "p" : q[4]);
      }
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return pedestrian_overpass_8bit;
},
function(){
const hawaiian_lei_8bit = (() => {
  // 花のレイ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 10;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }

  function scene(f, ph) {
    const sway = Math.sin(ph);
    const items = [];
    for (let k = 0; k < 9; k++) {
      const a = k * TAU / 9 - Math.PI / 2;
      const low = (1 + Math.sin(a)) / 2;
      items.push([11.5 + Math.cos(a) * 7.4 + sway * 1.1 * low, 11.6 + Math.sin(a) * 7.6, a, k]);
    }
    // 緑の葉
    items.forEach(q => {
      const a = q[2] + TAU / 18;
      const x = 11.5 + Math.cos(a) * 8.6 + sway * 1.1 * (1 + Math.sin(a)) / 2, y = 11.6 + Math.sin(a) * 8.8;
      rect(Math.round(x) - 1, Math.round(y) - 1, 2, 2, "h"); px(x, y, "i");
      px(11.5 + Math.cos(a) * 5.4, 11.6 + Math.sin(a) * 5.4, "g");
    });
    // 白と黄の花を交互に
    items.sort((p, q) => p[1] - q[1]);
    items.forEach(q => {
      const x = Math.round(q[0]), y = Math.round(q[1]), yel = q[3] % 2 === 1;
      art(x - 2, y - 2, yel ? [".op..", "nppoo", "opVpp", "oopon", ".no.."] : [".JW..", "IWWJJ", "JWoWW", "JJWJI", ".IJ.."]);
      if (yel) px(x, y, "V");
    });
    // こぼれる花びら
    [[8, 9, 0, "W"], [14, 8, 17, "p"], [11, 11, 32, "y"]].forEach(q => {
      const t = (f + q[2]) % 48;
      const x = Math.round(q[0] + 1.5 * Math.sin(t * 0.25)), y = Math.round(q[1] + t * 0.18);
      if (t < 40) { px(x, y, q[3]); px(x + (t % 12 < 6 ? 1 : 0), y + (t % 12 < 6 ? 0 : 1), q[3]); }
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return hawaiian_lei_8bit;
},
function(){
const learning_clock_8bit = (() => {
  // 学習用の時計模型　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 7, CY = 7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const day = f < 24;
    // 青い脚
    line(7, 18, 4, 21, "C"); line(8, 19, 5, 21, "B"); line(15, 18, 18, 21, "C"); line(14, 19, 17, 21, "B");
    // 回すつまみ
    rect(19, 9, 2, 5, "c");
    px(20, 9 + Math.floor(f / 2) % 5, "e"); px(19, 9 + Math.floor(f / 2) % 5, "e"); rect(21, 10, 1, 3, "b");
    // 黄色い丸枠と文字盤
    ell(11, 11, 9.4, 9.4, "o");
    for (let k = 0; k < 8; k++) px(11 + Math.cos(2.4 + k * 0.2) * 8.6, 11 - Math.sin(2.4 + k * 0.2) * 8.6, "p");
    for (let k = 0; k < 10; k++) px(11 + Math.cos(k * 0.2 - 1.6) * 8.8, 11 - Math.sin(k * 0.2 - 1.6) * 8.8, "n");
    ell(11, 11, 7.4, 7.4, day ? "E" : "B");
    ell(11, 11, 5.8, 5.8, "v");
    [[11, 5, "d"], [17, 11, "h"], [11, 17, "C"], [5, 11, "N"]].forEach(q => px(q[0], q[1], day ? q[2] : "p"));
    // 太陽と月
    if (day) {
      art(9, 13, [".oYo.", "oYYYo", ".oYo."]);
      if (f % 8 < 4) { px(8, 13, "V"); px(14, 13, "V"); }
      else { px(8, 15, "V"); px(14, 15, "V"); }
    } else {
      art(9, 13, [".ppA.", "ppA..", ".ppp."]);
      px(14, 14, f % 8 < 4 ? "A" : "o");
    }
    // 赤と青の針
    const ha = ph + 5.3, ma = ph * 2 + 1.1;
    line(11, 11, 11 + Math.sin(ma) * 6, 11 - Math.cos(ma) * 6, "C");
    line(11, 11, 11 + Math.sin(ha) * 4, 11 - Math.cos(ha) * 4, "d");
    line(12, 11, 12 + Math.sin(ha) * 3, 11 - Math.cos(ha) * 3, "c");
    px(11, 11, "n");
    [[4, 3, 0], [18, 19, 12]].forEach(q => {
      const t = (f + q[2]) % 24;
      if (t < 9) spark(q[0], q[1], t < 3 || t > 5 ? 0 : 1, "p");
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return learning_clock_8bit;
},
function(){
const moon_earthrise_8bit = (() => {
  // 月面から昇る地球　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 12, CY = 8;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    // 星空
    rect(3, 2, 18, 20, "5"); rect(2, 3, 20, 18, "5");
    rect(2, 13, 20, 3, "6"); rect(2, 16, 20, 2, "A");
    [[4, 4, 0], [8, 3, 7], [19, 5, 13], [3, 10, 3], [20, 12, 19], [5, 14, 11], [17, 3, 5]].forEach((s, k) => {
      const t = (f + s[2]) % 24;
      if (t >= 5) px(s[0], s[1], k % 3 === 0 ? "p" : "J");
      if (k % 3 === 1 && t > 10 && t < 18) { px(s[0] - 1, s[1], "H"); px(s[0] + 1, s[1], "H"); px(s[0], s[1] - 1, "H"); px(s[0], s[1] + 1, "H"); }
    });
    // 青い地球と流れる雲
    const cx = 12.5, cy = 9.5, er = 5.8;
    for (let y = 3; y <= 16; y++) {
      for (let x = 6; x <= 19; x++) {
        const nx = (x - cx) / er, ny = (y - cy) / er, q = nx * nx + ny * ny;
        if (q > 1.22) continue;
        if (q > 1) { px(x, y, "B"); continue; }
        const nz = Math.sqrt(1 - q), lon = Math.atan2(nx, nz), lat = Math.asin(ny);
        const lit = -0.5 * nx - 0.45 * ny + 0.72 * nz;
        const land = Math.sin(lon * 3.1 + 1) * Math.sin(lat * 4.2 + lon) + 0.5 * Math.sin(lon * 6 + lat * 7);
        const v = lon + ph;
        const cloud = Math.sin(v * 2 + lat * 7) + Math.sin(v * 3 + lat * 3) * 0.5;
        px(x, y, cloud > 0.95 ? (lit > 0.3 ? "J" : "H") : land > 0.4 ? (lit > 0.4 ? "i" : "g") : lit > 0.75 ? "D" : lit > 0.3 ? "C" : "B");
      }
    }
    // 起伏のある月面
    const top = x => 17 + Math.round(1.2 * Math.sin(x * 0.4 + 0.6));
    for (let x = 2; x <= 21; x++) {
      const bottom = x === 2 || x === 21 ? 20 : 21;
      for (let y = top(x); y <= bottom; y++) px(x, y, y === top(x) ? "J" : y < top(x) + 2 ? "I" : "H");
    }
    rect(4, 20, 3, 1, "F"); rect(4, 21, 3, 1, "J");
    rect(13, 20, 4, 1, "F"); rect(14, 21, 3, 1, "G");
    px(10, 19, "G"); px(18, 19, "F"); px(19, 19, "G");
    // 流れ星
    const t = f % 48;
    if (t < 10) for (let k = 0; k < 3; k++) {
      const x = 3 + t - k, y = 3 + Math.floor(t / 2) - Math.floor(k / 2);
      if (x > 2) glint(x, y, k === 0 ? "W" : k === 1 ? "E" : "C");
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return moon_earthrise_8bit;
},
function(){
const diving_board_8bit = (() => {
  // 飛び込み台　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 7, CY = 14;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    const diver = (cx, cy, a, tuck, up) => {
      const P = (x, y) => {
        const c = Math.cos(a), s = Math.sin(a);
        return [cx + x * c - y * s, cy + x * s + y * c];
      };
      const seg = (a0, b0, c) => line(a0[0], a0[1], b0[0], b0[1], c);
      const hip = P(0, 1), knee = P(tuck * 2.5, 2.5 - tuck * 1.5), foot = P(tuck * 0.5, 4 - tuck * 2);
      seg(hip, knee, "q"); seg(knee, foot, "q");
      seg(P(0, -1.5), hip, "d"); seg(P(1, -1.5), P(1, 1), "c");
      const hd = P(0.5, -3);
      rect(Math.round(hd[0]) - 1, Math.round(hd[1]) - 1, 3, 3, "r");
      const cap = P(0.5, -4.4);
      rect(Math.round(cap[0]) - 1, Math.round(cap[1]), 3, 1, "C");
      px(hd[0] + Math.cos(a), hd[1] + Math.sin(a), "K");
      seg(P(-0.5, -1), P(up ? -2 : -1 + tuck * 3, up ? -4 : 1 + tuck), "l");
    };
    // プール
    rect(2, 18, 20, 4, "C"); rect(3, 21, 18, 1, "B");
    for (let x = 2; x < 22; x++) {
      px(x, 18 + (Math.sin(x * 0.9 + ph * 3) > 0.3 ? 1 : 0), "E");
      if ((x + Math.floor(f / 3)) % 8 < 2) px(x, 20, "D");
    }
    // 白い台
    rect(3, 11, 2, 8, "J"); rect(7, 11, 2, 8, "I");
    rect(5, 13, 2, 1, "H"); rect(5, 16, 2, 1, "H");
    rect(2, 9, 8, 2, "J"); rect(2, 10, 8, 1, "I");
    rect(2, 6, 1, 3, "H"); rect(2, 6, 4, 1, "D");
    let bend = 0;
    if (f < 12) bend = [0, 0, 1, 1, 0, -1, -1, 0, 1, 1, 1, -1][f];
    else if (f < 20) bend = Math.round(Math.cos((f - 12) * 1.6) * (20 - f) / 8);
    line(9, 10, 12, 10, "Y"); line(12, 10, 15, 10 + bend, "Y"); px(15, 10 + bend, "Z");
    // 選手
    if (f < 12) {
      diver(12, 5 + bend, 0, 0, f >= 7);
    } else if (f < 31) {
      const t = (f - 12) / 20;
      const x = 12 + 6 * Math.min(1, t * 2.2), y = 6 - 7 * t + 20 * t * t;
      const tuck = t > 0.18 && t < 0.72 ? 1 : t > 0.1 && t < 0.82 ? 0.5 : 0;
      diver(x, Math.max(6, y), t * Math.PI * 3, tuck, true);
    } else if (f >= 40) {
      const rise = Math.min(3, Math.floor((f - 39) / 2) + 1);
      rect(17, 19 - rise, 3, 1, "C"); rect(17, 20 - rise, 3, 2, "r");
      px(17, 20 - rise, "K"); px(19, 20 - rise, "K");
    }
    // 水しぶき
    if (f >= 31 && f < 43) {
      const t = f - 31;
      if (t < 5) ell(18, 18, 3 - t * 0.3, 2.4 - t * 0.3, "E");
      for (let k = 0; k < 8; k++) {
        const vx = (k - 3.5) * 0.3, vy = -1.5 + (k * 3 % 5) * 0.2;
        const x = 18 + vx * t * 0.6, y = 17 + vy * t + 0.14 * t * t;
        if (y < 19) glint(x, y, k % 2 ? "E" : "D");
      }
    }
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return diving_board_8bit;
},
function(){
const monolith_rock_8bit = (() => {
  // 赤い一枚岩　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 11, CY = 9;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }

  function scene(f, ph) {
    const sun = Math.cos(ph);
    // 雲
    [[5, 4, 0], [17, 3, 3]].forEach(c => {
      const x = Math.round(c[0] + Math.sin(ph + c[2]));
      rect(x - 2, c[1], 5, 1, "J"); rect(x - 1, c[1] - 1, 3, 1, "W"); rect(x - 1, c[1] + 1, 4, 1, "I");
    });
    // 荒野
    ell(11.5, 18.5, 9.8, 3, "X");
    rect(4, 20, 16, 1, "R");
    // 丸みのある巨大岩
    const prof = [18, 14, 11, 9, 8, 8, 7, 7, 8, 8, 7, 8, 8, 9, 11, 13, 15, 18];
    prof.forEach((top, i) => {
      const x = i + 3, nx = (x - 11.5) / 9;
      for (let y = top; y <= 18; y++) {
        let v = 0.55 + nx * sun * 0.5 - (y - top) / 11 * 0.25;
        if (i % 4 === 2 && y > top + 1) v -= 0.22;
        if (y === top) v += 0.2;
        px(x, y, v > 0.82 ? "Z" : v > 0.64 ? "Y" : v > 0.46 ? "V" : v > 0.28 ? "U" : "b");
      }
    });
    [[5, 14], [9, 11], [13, 13], [16, 12]].forEach(q => { rect(q[0], q[1], 3, 1, "a"); px(q[0] + 1, q[1] + 1, sun > 0 ? "Y" : "U"); });
    // 移る影
    for (let x = -7; x <= 7; x++) px(11.5 - sun * 3 + x, 19, "Q");
    // 低い草
    [[4, 21], [10, 21], [16, 21], [20, 20]].forEach((q, k) => {
      const w = Math.round(Math.sin(ph * 3 + k * 1.3));
      px(q[0], q[1], "n"); px(q[0] - 1, q[1] - 1, "n"); px(q[0] + 1, q[1] - 1, "o"); px(q[0] + w, q[1] - 2, "p");
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return monolith_rock_8bit;
},
function(){
const jaw_harp_8bit = (() => {
  // 口琴　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 12, CY = 7;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const t = f % 24;
    const amp = t < 2 ? 2 : 2 * Math.max(0.3, 1 - t / 24);
    const vib = Math.round(amp * (f % 2 ? 1 : -1) * (f % 4 < 2 ? 1 : 0.6));
    // 鍵穴形の銀の枠
    for (let y = 6; y <= 18; y++) {
      for (let x = 1; x <= 12; x++) {
        const q = Math.hypot((x - 6.5) / 4.8, (y - 12) / 5.8);
        if (q <= 1.04 && q > 0.52 && !(x > 8 && Math.abs(y - 12) < 2)) px(x, y, y < 11 ? "J" : y > 14 ? "H" : "I");
      }
    }
    line(9, 8, 12, 9, "J"); line(12, 9, 19, 10, "J"); line(9, 9, 19, 10, "I");
    line(9, 16, 12, 15, "I"); line(12, 15, 19, 14, "I"); line(9, 15, 19, 14, "H");
    // 舌状の弁
    line(4, 12, 11, 12, "I"); line(11, 12, 19, 12 + vib, "J"); line(19, 12 + vib, 21, 10 + vib, "I"); line(21, 10 + vib, 21, 8 + vib, "I");
    rect(20, 6 + vib, 2, 2, "o"); px(20, 6 + vib, "p");
    rect(3, 11, 2, 2, "o"); px(3, 11, "p");
    // 波状の音の線
    [0, 1, 2].forEach(k => {
      const d = ((f + k * 8) % 24) / 24;
      const off = Math.floor(d * 4);
      const col = d < 0.4 ? "B" : d < 0.75 ? "C" : "D";
      [[6 - off, -1], [18 + off, 1]].forEach(q => {
        for (let i = -3; i <= 3; i++) glint(13 + i, q[0] + (Math.abs(i) > 1 ? -q[1] : 0), col);
      });
    });
    if (t < 12) spark(18, 4, t < 4 ? 1 : 0, "p");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return jaw_harp_8bit;
},
function(){
const baby_crib_mobile_8bit = (() => {
  // ベビーメリー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 10, CY = 10;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f, ph) {
    // 支柱と吊り腕
    rect(2, 6, 2, 15, "R"); rect(3, 6, 1, 15, "Q"); rect(2, 20, 5, 2, "X");
    line(2, 6, 4, 3, "R"); line(4, 3, 7, 2, "X"); line(7, 2, 13, 2, "X"); line(5, 3, 13, 3, "R");
    rect(12, 3, 2, 3, "H");
    // 星・象・雲の布飾り（黒い縁を付けず、濃い同系色で縁取る）
    const toys = [
      ["..n..", "nnonn", ".ooo.", ".n.n."],
      [".GGG.", "GKIxG", "GIIIG", "G.G.G"],
      [".DDD.", "DKWKD", ".DDD."]
    ];
    const items = toys.map((rows, k) => {
      const a = ph + k * TAU / 3 + 0.25;
      return { rows, x: Math.round(13 + Math.cos(a) * 6), y: Math.round(13 + Math.sin(a) * 2.8), z: Math.sin(a) };
    });
    items.sort((a, b) => a.z - b.z);
    const hub = () => {
      ell(12.5, 7, 6.6, 1.8, "y");
      rect(8, 6, 10, 1, "z"); rect(11, 5, 4, 1, "o");
      for (let k = 0; k < 4; k++) {
        const a = ph + k * TAU / 4;
        if (Math.sin(a) > -0.3) px(12.5 + Math.cos(a) * 5, 8, k % 2 ? "o" : "3");
      }
    };
    hub();
    items.forEach(it => {
      for (let y = 10; y < it.y; y++) glint(it.x, y, "H");
      it.rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) if (row[i] !== ".") glint(it.x - 2 + i, it.y + j, row[i]);
      });
    });
    // こぼれる音符
    [[7, 0, "C"], [18, 16, "x"], [12, 32, "h"]].forEach(q => {
      const t = (f + q[1]) % 48;
      const x = Math.round(q[0] + Math.sin(t * 0.3)), y = 17 + Math.floor(t / 14);
      if (t < 42) { glint(x, y + 2, q[2]); glint(x + 1, y + 2, q[2]); glint(x + 1, y + 1, q[2]); glint(x + 1, y, q[2]); glint(x + 2, y, q[2]); }
    });
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return baby_crib_mobile_8bit;
},
function(){
const metal_detector_8bit = (() => {
  // 金属探知機　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const CX = 9, CY = 6;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2",
    f: "#15452f", g: "#21704a", h: "#35a253", i: "#6cca55", j: "#bdea78",
    A: "#1c2a66", B: "#2b4fa8", C: "#3b7fd8", D: "#64b5f0", E: "#bfe8ff",
    F: "#3b3f55", G: "#646a84", H: "#939bb4", I: "#c3cbdc", J: "#eef2fa",
    L: "#321b50", M: "#55307f", N: "#8050b0", O: "#b484da",
    P: "#3f2018", Q: "#6b3720", R: "#9a562b", X: "#c8823f", T: "#eab369",
    U: "#a8411a", V: "#e06a1c", Y: "#ff9a2e", Z: "#ffc46a",
    k: "#a85f4a", l: "#d98e6a", q: "#f4b88e", r: "#ffd7b4",
    w: "#b8407a", x: "#ee6fa0", y: "#ffa6c4", z: "#ffd6e4",
    "1": "#12565e", "2": "#1f8a8a", "3": "#3fc2b4", "4": "#9aeedd",
    "5": "#1b1622", "6": "#2e2839", "7": "#484158", "8": "#6c6482"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function glint(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }

  function scene(f, ph) {
    const s = Math.sin(ph);
    const hx = Math.round(10 + s * 4);
    const hit = Math.abs(hx - 10) < 3;
    // 地面と埋まった金属
    rect(2, 19, 20, 3, "R"); rect(2, 18, 20, 1, "h");
    for (let x = 3; x < 21; x += 4) px(x, 17, "i");
    px(4, 20, "Q"); px(17, 21, "Q"); px(20, 19, "T");
    rect(9, 20, 4, 2, "n"); rect(10, 20, 2, 1, "p");
    // 反応する赤い波
    if (hit) {
      const d = Math.floor((f * 2) % 16 / 4);
      [-1, 1].forEach(k => {
        glint(10 + k * (6 + d), 17, "d"); glint(10 + k * (6 + d), 16, "e");
        glint(10 + k * (5 + d), 15, "d"); glint(10 + k * (3 + d), 19, "c");
      });
    }
    // 長い柄
    const gx = Math.round(16 + s), gy = 3;
    line(gx, gy, hx, 14, "I"); line(gx + 1, gy, hx + 1, 14, "H");
    line(gx + (hx - gx) * 0.55, gy + 11 * 0.55, gx + (hx - gx) * 0.7, gy + 11 * 0.7, "7");
    line(gx, gy, gx + 1, 2, "7"); line(gx + 1, 2, gx + 4, 2, "7"); rect(gx + 2, 3, 3, 2, "Y");
    // 平たい円盤
    rect(hx - 1, 13, 3, 2, "7");
    rect(hx - 4, 15, 9, 1, "H"); rect(hx - 5, 16, 11, 1, "G"); rect(hx - 2, 15, 5, 1, "Y"); px(hx - 4, 15, "J");
    // 表示箱
    const bx = gx - 9;
    rect(bx, 4, 6, 6, "o"); rect(bx, 4, 6, 1, "p"); rect(bx, 9, 6, 1, "n");
    rect(bx + 1, 5, 4, 3, "1");
    const level = hit ? 4 - Math.min(2, Math.abs(hx - 10)) : 1 + (f % 8 < 4 ? 1 : 0);
    for (let k = 0; k < level; k++) rect(bx + 1 + k, 7 - Math.min(2, k), 1, Math.min(3, k + 1), hit ? "e" : "4");
    px(bx + 4, 9, hit && f % 4 < 2 ? "e" : "a");
    if (hit && f % 4 < 2) spark(bx - 2, 4, 1, "e");
  }

  // 外周に濃い輪郭を付けて描き出す（端の1ドットは常に空ける）
  function flush() {
    ctx.clearRect(0, 0, S, S);
    // 列 CX と行 CY の位置で1ドットずつ詰めて余白を確保する
    const sx = x => x > CX ? x - 1 : x, sy = y => y > CY ? y - 1 : y;
    const m = new Array(S * S).fill("");
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) if (g[y * S + x]) m[sy(y) * S + sx(x)] = g[y * S + x];
    }
    const put = (x, y, c) => {
      if (x < 1 || y < 1 || x > S - 3 || y > S - 3) return;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (m[i]) put(x, y, m[i]);
        else if (m[i - 1] || m[i + 1] || m[i - S] || m[i + S]) put(x, y, "K");
      }
    }
    for (const q of post) put(sx(q[0]), sy(q[1]), q[2]);
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return metal_detector_8bit;
}
]);
