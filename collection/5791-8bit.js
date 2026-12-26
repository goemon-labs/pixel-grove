window.pixelBatch("5791-8bit",[
function(){
const trunk_table_8bit = (() => {
  // 旅行鞄のローテーブル　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#4a2418", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", K: "#251728", c: "#d02432", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", J: "#b5e86c", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff", v: "#fffaf0", W: "#ffffff", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const gap = Math.round(1.5 + Math.sin(ph) * 0.6);
    // 脚
    for (const x of [3, 18]) { R(x, 17, 2, 4, "3"); R(x, 20, 2, 1, "n"); }
    for (const x of [7, 14]) R(x, 17, 2, 3, "2");
    // トランク本体
    R(2, 12, 19, 6, "3"); R(2, 12, 19, 1, "4"); R(2, 17, 19, 1, "2");
    // 中の光
    R(3, 12 - gap, 17, gap, "o"); R(4, 11, 15, 1, "p");
    // ふた
    const ly = 12 - gap;
    R(3, ly - 4, 17, 1, "5"); R(2, ly - 3, 19, 3, "3"); R(2, ly - 1, 19, 1, "2");
    // 革帯と鋲
    for (const x of [5, 16]) { R(x, ly - 4, 2, 4, "1"); R(x, 12, 2, 6, "1"); R(x, 13, 2, 2, "o"); }
    for (const [x, y] of [[2, 12], [20, 12], [2, 17], [20, 17], [2, ly - 3], [20, ly - 3]]) P(x, y, "o");
    R(10, ly - 1, 3, 2, "o"); R(10, 12, 3, 2, "n"); P(11, 12, "K");
    // 旅のステッカー
    R(8, 14, 3, 3, "O"); P(9, 14, "Q");
    R(12, 15, 3, 2, "c"); P(13, 15, "v");
    // こぼれる星
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 12) % N) / N;
      const s = k % 2 ? 1 : -1;
      const x = 11.5 + s * (1.5 + u * (4.5 + k));
      const y = ly - 4 - Math.sin(u * Math.PI * 0.75) * 3 - (k % 2);
      SP(x, y, u < 0.15 || u > 0.8 ? 0 : 1, ["o", "P", "r", "J"][k]);
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return trunk_table_8bit;
},
function(){
const basil_seed_drink_8bit = (() => {
  // つぶつぶバジルシード飲料　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", K: "#251728", o: "#ffcb3d", p: "#fff09a", G: "#236b3c", H: "#3a9a48", I: "#6cc652", J: "#b5e86c", t: "#d6c0a8", v: "#fffaf0", W: "#ffffff", B: "#ffc066" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    // ふた
    R(8, 2, 7, 3, "H"); R(8, 2, 7, 1, "I");
    for (const x of [9, 11, 13]) P(x, 3, "G");
    // 瓶
    Y([[9, 5], [14, 5], [14, 7], [18, 10], [18, 20], [17, 21], [6, 21], [5, 20], [5, 10], [9, 7]], "0");
    // 果汁
    const top = 9 + Math.round(Math.sin(ph * 2) * 0.4);
    Y([[8, top], [15, top], [17, top + 1], [17, 20], [6, 20], [6, top + 1]], "o");
    R(7, top, 9, 1, "p"); R(6, top + 1, 1, 9, "p"); R(16, top + 1, 1, 9, "B");
    // 膜をまとった黒い粒
    [[8, 0], [13, 2], [10, 4], [15, 6], [7, 8], [12, 9]].forEach(([x, base], k) => {
      const y = 10 + ((base - f * 12 / N * (k % 3 === 0 ? 2 : 1)) % 12 + 12) % 12 * 0.75;
      const X = Math.round(x + Math.sin(ph * 2 + k) * 0.6), V = Math.round(y);
      R(X - 1, V, 3, 1, "v"); R(X, V - 1, 1, 3, "v"); P(X, V, "K");
    });
    // ラベルとバジルの葉
    R(5, 16, 13, 4, "v"); R(5, 16, 1, 4, "W"); R(17, 16, 1, 4, "t");
    R(7, 18, 4, 1, "H"); R(12, 18, 4, 1, "H"); R(8, 17, 2, 1, "I"); R(13, 17, 2, 1, "I"); R(11, 16, 1, 3, "G");
    R(9, 6, 5, 1, "J");
    L(7, 14, 7, 11, "W");
    if (f % 24 < 12) SP(17, 12, f % 24 < 6 ? 1 : 2, "p");
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      SP(k ? 19 : 4, 9 - u * 5, u < 0.5 ? 1 : 0, "o");
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return basil_seed_drink_8bit;
},
function(){
const finger_trap_8bit = (() => {
  // 指が抜けない編み筒　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", a: "#6e0f1e", d: "#ec3d3c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", H: "#3a9a48", J: "#b5e86c", O: "#2f86d6", Q: "#bdeeff", h: "#eaa078", i: "#ffc9a0", W: "#ffffff", z: "#e2661f", A: "#ff922e" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const half = 3 + Math.round(pull * 2);
    const rad = 4 - Math.round(pull * 2);
    const cy = 11;
    // 両側の手と指
    for (const s of [-1, 1]) {
      const fx = 11 + s * (half + 3);
      R(fx - 1, 16, 3, 5, s < 0 ? "O" : "H"); R(fx - 1, 16, 3, 1, s < 0 ? "Q" : "J");
      R(fx - 1, cy - 1, 3, 7, "i"); R(fx - 1, cy + 4, 3, 1, "h"); P(fx - 1, cy + 2, "h"); P(fx + 1, cy + 2, "h");
      R(Math.min(fx, 11 + s * half), cy - 1, Math.abs(fx - 11 - s * half) + 1, 3, "i");
      R(Math.min(fx, 11 + s * half), cy + 1, Math.abs(fx - 11 - s * half) + 1, 1, "h");
    }
    // 斜め編みの筒
    for (let x = 11 - half; x <= 11 + half; x++) {
      for (let y = cy - rad; y <= cy + rad; y++) {
        const red = (x + y) % 4 < 2;
        P(x, y, y === cy + rad ? (red ? "a" : "m") : red ? "d" : "o");
      }
    }
    for (const x of [11 - half, 11 + half]) R(x, cy - rad, 1, rad * 2 + 1, "n");
    // 引く・押すの矢印
    const pulling = Math.sin(ph * 2) > 0;
    for (const s of [-1, 1]) {
      const x = 11 + s * 5, d = pulling ? s : -s;
      for (let k = -2; k <= 2; k++) GL(x + d * k, 4, "A");
      GL(x + d, 3, "z"); GL(x + d, 5, "z"); GL(x, 2, "z"); GL(x, 6, "z");
    }
    if (pull > 0.85) SP(11, 4, 2, "o");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return finger_trap_8bit;
},
function(){
const hurling_stick_8bit = (() => {
  // ハーリングの打球　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "4": "#c4813f", "5": "#e8b06a", "7": "#5d6580", "9": "#bcc5d8", K: "#251728", c: "#d02432", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", H: "#3a9a48", I: "#6cc652", N: "#2453a8", Q: "#bdeeff", g: "#c2705a", i: "#ffc9a0", t: "#d6c0a8", v: "#fffaf0", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const t = f;
    let ang = -0.3, bx = 16, by;
    if (t < 24) {
      const h = Math.abs(Math.sin(t / 8 * Math.PI));
      ang = -0.3 + (1 - h) * 0.07;
      by = 9 - h * 4.5;
    } else if (t < 32) {
      const u = (t - 24) / 8;
      ang = -0.3 - 0.7 * u;
      by = 9 - Math.sin(u * Math.PI / 2) * 5;
    } else if (t < 36) {
      const u = (t - 32) / 4;
      ang = -1 + 0.95 * u;
      bx = 16 + u; by = 4 + u * 7;
    } else if (t < 42) {
      const u = (t - 36) / 6;
      ang = -0.05 - 0.55 * Math.sin(u * Math.PI / 2);
      bx = 17 + u * 2; by = 11 - u * 7;
    } else {
      const u = (t - 42) / 6;
      ang = -0.6 + 0.3 * u;
      by = 4 + u * u * 5;
    }
    const gx = 4, gy = 17;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const V = (d, w) => [gx + ca * d - sa * w, gy + sa * d + ca * w];
    // 芝
    R(3, 20, 18, 1, "H");
    for (let x = 7; x < 21; x += 3) P(x + Math.round(Math.sin(f * TAU / N * 2 + x) * 0.6), 19, "I");
    // 幅広の打棒
    Y([V(-1, -1), V(9, -1), V(13, -3), V(17, -2.5), V(17, 2), V(13, 2.6), V(9, 1.2), V(-1, 1.2)], "4");
    let a = V(0, 0), b = V(15, 0);
    L(a[0], a[1], b[0], b[1], "4");
    a = V(10, -1.5); b = V(16, -1.8); L(a[0], a[1], b[0], b[1], "5");
    a = V(14.5, -2.5); b = V(14.5, 2); L(a[0], a[1], b[0], b[1], "9");
    a = V(0, 0); b = V(3, 0); L(a[0], a[1], b[0], b[1], "7");
    R(Math.round(a[0]) - 1, Math.round(a[1]), 2, 2, "d");
    // 握る手
    const h = V(4, 0);
    R(Math.round(h[0]) - 2, Math.round(h[1]) + 1, 2, 3, "N");
    R(Math.round(h[0]) - 1, Math.round(h[1]) - 1, 3, 3, "i"); P(h[0], h[1], "g");
    // 小球
    const X = Math.round(bx), Z = Math.round(by);
    R(X - 1, Z - 2, 2, 4, "v"); R(X - 2, Z - 1, 4, 2, "v"); P(X - 1, Z - 1, "W"); P(X, Z, "c"); P(X, Z - 1, t % 8 < 4 ? "c" : "v"); P(X - 1, Z + 1, "t");
    if (t >= 34 && t < 38) SP(19, 11, 2, "o");
    if (t >= 36 && t < 42) for (let k = 1; k < 4; k++) GL(X - k * 1.5, Z + k * 1.5 + 1, k < 2 ? "W" : "Q");
    if (t >= 32 && t < 38) for (let r = -1.2; r < -0.2; r += 0.09) GL(gx + Math.cos(r) * 17.5, gy + Math.sin(r) * 17.5, "0");
    if (t < 24 && t % 8 < 2) { GL(12, 9, "p"); GL(20, 7, "p"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hurling_stick_8bit;
},
function(){
const tortilla_espanola_8bit = (() => {
  // 芋たっぷりスペインオムレツ　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", H: "#3a9a48", I: "#6cc652", u: "#f4e6d0" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph)) / 2;
    const cx = 10, cy = 9, rx = 7.6, ry = 4.2, H = 5;
    const a0 = 0.25, a1 = 1.45, am = (a0 + a1) / 2;
    // 皿
    E(11.5, 16, 9.2, 4.6, "8");
    E(11.5, 15.5, 8.3, 3.8, "0");
    const inW = (x, y, ox, oy) => {
      const a = Math.atan2((y - cy - oy) / ry, (x - cx - ox) / rx);
      return a > a0 && a < a1;
    };
    const top = (x, y, ox, oy) => {
      const nx = (x - cx - ox) / rx, ny = (y - cy - oy) / ry;
      return nx * nx + ny * ny <= 1;
    };
    const body = (ox, oy, wedge) => {
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          if (top(x, y, ox, oy) && inW(x, y, ox, oy) === wedge) {
            const nx = (x - cx - ox) / rx, ny = (y - cy - oy) / ry;
            P(x, y, nx * nx + ny * ny > 0.66 ? (ny < 0 ? "o" : "n") : nx + ny < -0.3 ? "p" : "o");
            continue;
          }
          let d = 1;
          while (d <= H && !(top(x, y - d, ox, oy) && inW(x, y - d, ox, oy) === wedge)) d++;
          if (d > H) continue;
          // 断面は芋の層、外周はこんがり
          const cut = (x - cx - ox) < rx * 0.75 && (y - cy - oy) < ry + 2 && (wedge || inW(x, y - d, ox, oy) !== inW(x, y, ox, oy));
          P(x, y, d === H ? "m" : cut ? ((d === 2 || d === 3) && (x + d) % 3 ? "u" : "o") : "n");
        }
      }
    };
    body(0, 0, false);
    // 抜ける一切れ
    const d = 1 + pull * 2.6;
    const ox = Math.round(Math.cos(am) * d), oy = Math.round(Math.sin(am) * d * 0.8);
    body(ox, oy, true);
    const e = [cx + ox + Math.cos(a1) * rx, cy + oy + Math.sin(a1) * ry];
    L(cx + ox, cy + oy + 1, e[0], e[1], "m");
    for (let k = 1; k < 4; k++) P(cx + ox + (e[0] - cx - ox) * k / 4, cy + oy + (e[1] - cy - oy) * k / 4 + 2, "u");
    for (const [x, y] of [[6, 7], [11, 6], [5, 10]]) { P(x, y, "H"); P(x + 1, y, "I"); }
    // 湯気
    for (let k = 0; k < 3; k++) {
      const u = ((f + k * 16) % N) / N;
      const bx = 6 + k * 5, y0 = 5 - u * 2;
      const len = u < 0.2 ? u * 15 : u > 0.75 ? (1 - u) * 12 : 3;
      for (let j = 0; j < len; j++) GL(bx + Math.sin((j + f) * 0.8 + k) * 0.8, y0 - j, j % 2 ? "9" : "0");
    }
    // フォーク
    L(19, 9, 19, 14, "9"); R(18, 15, 3, 1, "9"); P(18, 16, "0"); P(20, 16, "0"); P(18, 17, "0"); P(20, 17, "0");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tortilla_espanola_8bit;
},
function(){
const andon_light_8bit = (() => {
  // 三色の積層表示灯　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "1": "#4a2418", "6": "#3a3f55", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", L: "#574766", a: "#6e0f1e", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", o: "#ffcb3d", p: "#fff09a", F: "#17402f", I: "#6cc652", J: "#b5e86c", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const stage = Math.floor(f / 16);
    const t = f % 16;
    const on = [stage === 2 && t % 8 < 5, stage === 1, stage === 0 && t % 8 < 5];
    // 台と細い柱
    R(5, 19, 13, 2, "k"); R(5, 19, 13, 1, "L"); P(6, 20, "9"); P(16, 20, "9");
    R(10, 16, 3, 3, "8"); P(10, 16, "0"); P(10, 17, "0"); P(10, 18, "0");
    R(7, 15, 9, 1, "k");
    const lamps = [[3, "d", "a", "e"], [7, "o", "m", "p"], [11, "I", "F", "J"]];
    lamps.forEach(([y, c, off, hi], k) => {
      R(7, y, 9, 3, on[k] ? c : off);
      R(9, y, 1, 3, on[k] ? "W" : c); R(8, y, 1, 3, on[k] ? hi : off);
      R(15, y, 1, 3, on[k] ? c : "1");
      if (k === 1 && on[1]) {
        const x = 7 + (t % 9);
        R(x, y, 1, 3, "W"); if (x < 15) R(x + 1, y, 1, 3, "p");
      }
      R(7, y + 3, 9, 1, "6");
    });
    R(7, 2, 9, 1, "8"); R(9, 2, 4, 1, "9");
    // 放つ光
    lamps.forEach(([y, c], k) => {
      if (!on[k]) return;
      const cy = y + 1;
      if (k === 1) {
        const a = t * TAU / 16;
        const len = Math.round(Math.abs(Math.cos(a)) * 2) + 2;
        const s = Math.cos(a) >= 0 ? 1 : -1;
        for (let j = 0; j < len; j++) GL(11 + s * (6 + j), cy, j ? "o" : "p");
        GL(11 + s * 8, cy - 2, "o"); GL(11 + s * 8, cy + 2, "o");
        GL(11 - s * 6, cy, "o");
      } else {
        const e = 6 + (t % 4 < 2 ? 1 : 0);
        for (const s of [-1, 1]) {
          for (let j = 0; j < 3; j++) GL(11 + s * (e + j), cy, c);
          GL(11 + s * e, cy - 2, c); GL(11 + s * (e + 1), cy - 3, c);
          GL(11 + s * e, cy + 2, c); GL(11 + s * (e + 1), cy + 3, c);
        }
      }
    });
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return andon_light_8bit;
},
function(){
const night_funfair_8bit = (() => {
  // 夜の移動遊園地　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", L: "#574766", l: "#7a6a86", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", M: "#1b2a6b", P: "#5cc0f0", R: "#3b1c5a", T: "#6a35a0", u: "#f4e6d0", v: "#fffaf0", W: "#ffffff", r: "#f57fa8" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    // 紺の夜空
    for (let y = 2; y <= 20; y++) {
      const inset = y === 2 || y === 20 ? 2 : y === 3 || y === 19 ? 1 : 0;
      R(2 + inset, y, 19 - inset * 2, 1, y < 10 ? "M" : y < 15 ? "R" : "T");
    }
    [[5, 4, 0], [10, 3, 3], [13, 6, 1], [19, 10, 2], [3, 11, 5]].forEach(([x, y, k]) => {
      const v = (Math.floor(f / 4) + k) % 6;
      P(x, y, v < 2 ? "W" : "8");
    });
    R(16, 4, 3, 3, "p"); P(16, 4, "M"); P(17, 4, "p"); P(16, 5, "M");
    // 回る観覧車
    const wx = 7, wy = 10;
    L(wx, wy, wx - 3, 18, "k"); L(wx, wy, wx + 3, 18, "k");
    for (let a = 0; a < TAU; a += 0.2) P(wx + Math.cos(a) * 4, wy + Math.sin(a) * 4, "l");
    for (let k = 0; k < 8; k++) {
      const a = ph / 4 + k * TAU / 8;
      P(wx + Math.cos(a) * 4, wy + Math.sin(a) * 4, (k + Math.floor(f / 4)) % 2 === 0 ? "p" : "n");
      P(wx + Math.cos(a) * 2, wy + Math.sin(a) * 2, "L");
    }
    P(wx, wy, "o");
    // 天幕
    for (let y = 9; y <= 14; y++) {
      const w = y - 8;
      for (let x = 14 - w; x <= 14 + w; x++) if (x <= 20) P(x, y, Math.floor((x - 14) / (y - 8) * 2 + 4) % 2 ? "v" : "d");
    }
    for (let x = 9; x <= 19; x++) P(x, 15, x % 2 ? "o" : "d");
    for (let x = 9; x <= 19; x++) R(x, 16, 1, 3, Math.floor((x - 9) / 2) % 2 ? "u" : "c");
    R(13, 16, 3, 3, "K"); R(14, 17, 1, 2, "n");
    R(14, 6, 1, 3, "9");
    R(15, 6, 3, 1, "o"); R(15, 7, 2 + Math.round((Math.sin(ph * 4) + 1) / 2), 1, "o");
    // 順に点滅する色電球
    const bulbs = [];
    for (let k = 1; k <= 5; k += 2) { bulbs.push([14 - k - 1, 8 + k]); bulbs.push([14 + k + 1, 8 + k]); }
    bulbs.push([14, 9], [3, 17], [6, 18], [9, 17]);
    bulbs.forEach((b, k) => {
      const on = (Math.floor(b[1] / 3) + Math.floor(f / 3)) % 4;
      const c = ["p", "o", "r", "P"][k % 4];
      if (b[0] <= 20) GL(b[0], b[1], on === 0 ? "W" : on === 1 ? c : "m");
    });
    R(3, 19, 17, 1, "k"); R(4, 20, 15, 1, "k");
    for (let x = 4; x < 20; x += 3) P(x, 19, "L");
    // 昇る赤い風船
    const u = f / N;
    const bx = Math.round(3.5 + Math.sin(ph * 2) * 0.8 + u * 2), by = Math.round(17 - u * 13);
    for (let j = 0; j < 3; j++) GL(bx + Math.round(Math.sin(j * 1.5 + ph * 4) * 0.6), by + 2 + j, "9");
    for (const [x, y, c] of [[0, -1, "d"], [1, -1, "c"], [-1, 0, "d"], [0, 0, "d"], [1, 0, "c"], [0, 1, "c"], [-1, -1, "e"]]) GL(bx + x, by + y, c);
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return night_funfair_8bit;
},
function(){
const swing_axe_hall_8bit = (() => {
  // 振り子斧の罠通路　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "6": "#3a3f55", "7": "#5d6580", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", o: "#ffcb3d", P: "#5cc0f0", Q: "#bdeeff", W: "#ffffff", A: "#ff922e" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function Y(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const X = x + 0.01, V = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > V) !== (b[1] > V) && X < (b[0] - a[0]) * (V - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) P(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) P(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function SP(x, y, r, c) {
    GL(x, y, "W");
    for (let k = 1; k <= r; k++) { GL(x - k, y, c); GL(x + k, y, c); GL(x, y - k, c); GL(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.5 * Math.sin(ph + 0.5);
    const ox = 11.5, oy = 4;
    const V = (d, w) => [ox + Math.sin(th) * d + Math.cos(th) * w, oy + Math.cos(th) * d - Math.sin(th) * w];
    // 石の柱と梁
    for (const x of [2, 19]) { R(x, 4, 2, 13, "7"); for (let y = 7; y < 17; y += 4) R(x, y, 2, 1, "6"); }
    R(2, 2, 19, 2, "8"); R(2, 2, 19, 1, "9"); for (const x of [6, 16]) P(x, 3, "6");
    // 松明
    for (const x of [3, 19]) {
      const h = 1 + (Math.floor(f / 3) + x) % 2;
      R(x, 10, 1, 2, "2"); R(x, 9, 2 - (x > 10 ? 0 : 1), 1, "A"); R(x, 9 - h, 1, h, "o");
    }
    // 狭い石の足場
    R(3, 18, 17, 1, "9"); R(2, 19, 19, 1, "7"); R(2, 20, 19, 1, "6");
    for (const x of [6, 11, 16]) P(x, 19, "6");
    // 影
    const sx = Math.round(ox + Math.sin(th) * 7);
    R(sx - 2, 18, 5, 1, "6");
    // 柄
    const a = V(0, 0), b = V(10, 0);
    L(a[0], a[1], b[0], b[1], "3"); L(a[0] - 0.6, a[1], b[0] - 0.6, b[1], "4");
    // 半月刃
    const outline = [];
    for (let k = 0; k <= 10; k++) {
      const s = -1 + k / 5;
      outline.push(V(9 + 4.4 * Math.sqrt(Math.max(0, 1 - s * s * 0.85)), s * 4.6));
    }
    for (let k = 10; k >= 0; k--) {
      const s = -1 + k / 5;
      outline.push(V(8.5 + 1.6 * s * s, s * 4.6));
    }
    Y(outline, (x, y) => {
      const d = (x - ox) * Math.sin(th) + (y - oy) * Math.cos(th);
      const s = ((x - ox) * Math.cos(th) - (y - oy) * Math.sin(th)) / 4.6;
      const edge = 9 + 4.4 * Math.sqrt(Math.max(0, 1 - s * s * 0.85));
      return edge - d < 1.2 ? "0" : s > 0.3 ? "7" : "8";
    });
    const c = V(10, 0);
    R(Math.round(c[0]), Math.round(c[1]), 2, 2, "o");
    R(10, 3, 3, 3, "9"); P(11, 4, "K");
    // 刃先の光
    const s = ((f % 16) / 16) * 1.8 - 0.9;
    const g2 = V(8.5 + 4.4 * Math.sqrt(1 - s * s * 0.85), s * 4.6);
    if (f % 16 < 11) SP(g2[0], g2[1], 1, f % 16 > 3 && f % 16 < 8 ? "Q" : "P");
    // 風切りの線
    const v = Math.cos(ph + 0.5);
    if (Math.abs(v) > 0.6) {
      const dir = v > 0 ? -1 : 1;
      for (let j = 0.3; j < 0.56; j += 0.07) {
        const q = th + dir * j;
        GL(ox + Math.sin(q) * 10.8, oy + Math.cos(q) * 10.8, "0");
      }
    }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return swing_axe_hall_8bit;
},
function(){
const tabletop_fountain_8bit = (() => {
  // 卓上の石の噴水　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#9c5a2c", "6": "#3a3f55", "7": "#5d6580", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", H: "#3a9a48", I: "#6cc652", J: "#b5e86c", O: "#2f86d6", P: "#5cc0f0", Q: "#bdeeff", t: "#d6c0a8", W: "#ffffff" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const bowl = (x0, x1, y, h) => {
      for (let j = 0; j < h; j++) R(x0 + j, y + 1 + j, x1 - x0 + 1 - j * 2, 1, j ? "7" : "8");
      R(x0, y, x1 - x0 + 1, 1, "9");
      R(x0 + 1, y, x1 - x0 - 1, 1, "O");
      const u = (f % 24) / 24, mid = (x0 + x1) / 2, a = 1 + u * ((x1 - x0) / 2 - 2);
      P(mid - a, y, "Q"); P(mid + a, y, "Q");
    };
    const fall = (x, y0, y1) => {
      for (let y = y0; y <= y1; y++) {
        const s = ((y - f) % 4 + 4) % 4;
        P(x, y, s < 2 ? "W" : "P"); P(x + 1, y, s === 3 ? "W" : "Q");
      }
      GL(x - 1, y1 - (f % 6 < 3 ? 1 : 0), "W"); GL(x + 2, y1 - (f % 6 < 3 ? 0 : 1), "W");
    };
    // 木の受け台
    R(3, 20, 18, 1, "3");
    bowl(3, 19, 17, 3);
    R(10, 13, 2, 4, "7");
    bowl(3, 14, 12, 2);
    fall(5, 13, 16);
    R(12, 8, 2, 4, "7");
    bowl(8, 17, 7, 2);
    fall(8, 8, 11);
    // てっぺんの小石と湧き水
    R(13, 5, 4, 2, "8"); R(14, 4, 2, 1, "9"); P(16, 6, "6");
    const jet = Math.round((Math.sin(ph * 4) + 1) / 2);
    R(11, 4 - jet, 1, 3 + jet, "P"); P(11, 4 - jet, "W"); P(10, 4 - jet, "Q"); P(12, 4 - jet, "Q");
    for (let k = 0; k < 4; k++) {
      const u = ((f + k * 6) % 24) / 24, s = k % 2 ? 1 : -1;
      GL(11 + s * u * 3, 4 - Math.sin(u * Math.PI) * 2 + u * 2, u < 0.5 ? "W" : "Q");
    }
    // 苔
    R(2, 11, 3, 1, "H"); P(2, 10, "I"); P(4, 10, "J");
    R(16, 6, 3, 1, "H"); P(18, 5, "I");
    R(2, 16, 2, 2, "H"); P(2, 16, "J"); R(6, 19, 3, 1, "I");
    R(14, 19, 2, 1, "t");
    // 灯り
    const lit = f % 16 < 10;
    R(18, 15, 2, 4, "7");
    R(16, 11, 5, 1, "6"); R(17, 10, 3, 1, "8"); P(18, 9, "9");
    R(17, 12, 3, 3, lit ? "o" : "n"); P(18, 13, lit ? "p" : "o");
    if (lit) { GL(15, 13, "p"); GL(21, 13, "p"); }
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tabletop_fountain_8bit;
},
function(){
const lap_steel_8bit = (() => {
  // 膝置きのスチールギター　12fps・48コマ
  const S = 24, N = 48;
  const TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "0": "#e9eef8", "2": "#71391f", "3": "#9c5a2c", "4": "#c4813f", "5": "#e8b06a", "8": "#8d97b0", "9": "#bcc5d8", K: "#251728", k: "#3b2a47", c: "#d02432", o: "#ffcb3d", P: "#5cc0f0", U: "#a060d8", h: "#eaa078", i: "#ffc9a0", j: "#ffe6cc", W: "#ffffff", z: "#e2661f", A: "#ff922e" };
  const g = new Array(S * S).fill("");
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function GL(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const ph = f * TAU / N;
    const bar = Math.round(10.5 + Math.sin(ph) * 3);
    const T = (x) => Math.round(-(x - 11) * 0.22);
    // 胴とヘッド
    for (let x = 2; x <= 20; x++) {
      const wide = x >= 16, head = x <= 5;
      const y0 = (wide ? 9 : head ? 10 : 11) + T(x) + (x === 20 ? 1 : 0);
      const y1 = (wide ? 18 : head ? 17 : 16) + T(x) - (x === 20 ? 1 : 0);
      for (let y = y0; y <= y1; y++) {
        let c = head ? "3" : "4";
        if (wide) c = y === y0 || y === y1 || x === 20 ? "c" : y === y0 + 1 || y === y1 - 1 || x === 19 ? "z" : "A";
        else if (y === y0) c = "5";
        else if (y === y1) c = "2";
        P(x, y, c);
      }
    }
    for (const x of [2, 4]) { P(x, 9 + T(x), "9"); P(x, 18 + T(x), "9"); }
    // 指板と弦
    for (let x = 6; x <= 15; x++) R(x, 12 + T(x), 1, 4, x % 3 === 0 ? "8" : "k");
    for (let s = 0; s < 2; s++) {
      for (let x = 3; x <= 19; x++) {
        const amp = x > bar + 1 && x < 18 ? Math.sin((x - bar - 1) / (18 - bar) * Math.PI) : 0;
        const w = Math.round(amp * Math.sin(f * Math.PI / 2 + s * 1.7));
        P(x, 12 + s * 2 + T(x) + w, x % 5 === 0 ? "W" : "9");
      }
    }
    R(17, 11 + T(17), 2, 5, "8"); R(17, 11 + T(17), 1, 5, "0");
    P(18, 17 + T(18), "o"); P(19, 16 + T(19), "o");
    // 銀の棒と指
    R(bar, 10 + T(bar), 2, 7, "8"); R(bar, 10 + T(bar), 1, 7, "0");
    R(bar - 1, 7 + T(bar), 4, 2, "i"); R(bar - 1, 9 + T(bar), 1, 2, "i"); R(bar + 2, 9 + T(bar), 1, 2, "h");
    P(bar - 1, 7 + T(bar), "j");
    // 揺れる音の帯
    for (let x = 3; x <= 20; x++) {
      if (Math.abs(x - bar) > 3) GL(x, 4 + Math.sin(x * 0.9 - ph * 4) * 1.2 + T(x) * 0.3, "o");
      GL(x, 20 + Math.sin(x * 0.9 + ph * 4) * 0.8, "P");
    }
    // 音符
    const n1 = Math.round(Math.sin(ph * 2));
    GL(3, 5 + n1, "U"); GL(4, 5 + n1, "U"); GL(4, 4 + n1, "U"); GL(4, 3 + n1, "U"); GL(5, 3 + n1, "U");
  }

  // 外周に 1 ドットの輪郭を付けて描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lap_steel_8bit;
}
]);
