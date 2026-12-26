window.pixelBatch("5561-8bit",[
function(){
const gharial_8bit = (() => {
  // 細長い口のインドガビアル　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#38503a", b: "#4e6e46", c: "#6a8c58", d: "#8fb072", r: "#c04858", s: "#ee8890", u: "#1f66b0", v: "#3492d8", w: "#6cc4f0", x: "#c8f0ff", y: "#ffd93a", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const bob = 1 + Math.round(0.7 * Math.sin(ph));
    const open = f < 12 ? 0 : f < 20 ? (f - 12) / 8 : f < 34 ? 1 : f < 40 ? (40 - f) / 6 : 0;
    const drop = Math.round(open * 2);
    // 背と尾
    grp(() => {
      E(17, 14 + bob, 4, 3, (x, y, nx, ny) => ny < -0.4 ? "d" : "c");
      L(19, 13 + bob, 21, 11 + bob, "b");
      px(21, 10 + bob + Math.round(Math.sin(ph * 2) * 0.6), "c");
      for (const x of [16, 18]) px(x, 10 + bob, "b");
    });
    // 下あご
    const jaw = () => {
      if (drop > 0) {
        for (let k = 0; k < drop; k++) R(5 + k * 2, 13 + bob + k, 9 - k * 2, 1, k ? "r" : "s");
      }
      L(5, 13 + bob + drop, 12, 13 + bob + Math.round(drop * 0.4), "c");
      L(9, 14 + bob + Math.round(drop * 0.6), 13, 14 + bob, "c");
    };
    if (drop > 0) grp(jaw);
    else R(7, 13 + bob, 7, 1, "b");
    // 細長い吻と頭
    grp(() => {
      R(5, 11 + bob, 8, 1, "d");
      R(5, 12 + bob, 8, 1, "c");
      for (const x of [6, 8, 10]) px(x, 12 + bob, "W");
      R(11, 10 + bob, 5, 4, "c");
      R(12, 9 + bob, 4, 1, "d");
      R(13, 13 + bob, 3, 1, "b");
    });
    // こぶ
    grp(() => {
      T(3, 8 + bob, [".dd.", "dccb", "cccb", ".bb."]);
    });
    // 目
    px(13, 8 + bob, "y");
    px(14, 8 + bob, f % 24 === 9 || f % 24 === 10 ? "y" : "K");
    px(13, 9 + bob, "y");
    px(14, 9 + bob, "y");
    // 水面
    grp(() => E(12, 17.6, 9.2, 3, (x, y) => {
      const top = 16 + Math.round(0.6 * Math.sin(x * 0.9 + ph * 2));
      if (y < top) return "";
      if (y === top) return "x";
      if (Math.sin(x * 0.9 - ph * 3 + y * 2) > 0.8) return "x";
      return y < 18 ? "w" : y < 20 ? "v" : "u";
    }));
    // こぶの泡
    for (let k = 0; k < 3; k++) {
      const p = ((f + k * 16) % 48) / 48;
      const x = 4 + Math.sin(p * 9 + k) * 1.2 + p * 3, y = 7 - p * 5;
      fx(x, y, "w"); fx(x + 1, y, "v");
      if (k !== 1) { fx(x, y - 1, "x"); fx(x + 1, y - 1, "w"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gharial_8bit;
},
function(){
const tourniquet_band_8bit = (() => {
  // 採血の駆血帯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#b0684c", b: "#d8906c", c: "#f0b48c", d: "#ffd4b0", e: "#ffe8d0", m: "#8d8a9e", n: "#d6d2e0", o: "#ffffff", p: "#1f6e70", t: "#2f9e90", u: "#6cd0b8", q: "#1c3f8c", r: "#2f6ed0", s: "#7cb4f4", R: "#e03442", v: "#4a78b8", Y: "#ffd93a" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const t = (f + 22) % 48;
    const tight = t < 6 ? 0 : t < 14 ? (t - 6) / 8 : t < 36 ? 1 : 0;
    const swell = t < 12 ? 0 : t < 24 ? (t - 12) / 12 : t < 36 ? 1 : t < 46 ? (46 - t) / 10 : 0;
    const pinch = tight > 0.6 ? 1 : 0;
    // 支え
    grp(() => { R(6, 19, 13, 1, "n"); R(7, 20, 11, 1, "m"); });
    // 丸太のような腕と手
    grp(() => {
      R(5, 10, 13, 7, "c");
      R(5, 10, 13, 1, "e");
      R(5, 11, 13, 2, "d");
      R(5, 16, 13, 1, "b");
      T(18, 11, ["dd..", "dddd", "bbbb", "cccc", "bbb.", "cc.."]);
    });
    // そで
    grp(() => { R(3, 9, 2, 2, "u"); R(3, 11, 2, 5, "t"); R(3, 16, 2, 2, "p"); });
    // 浮き出る血管
    if (swell > 0.4) {
      L(13, 14, 15, 13, "v"); L(15, 13, 17, 14, "v"); L(15, 12, 17, 11, "v");
      if (f % 8 < 4) { px(14, 13, "v"); px(16, 13, "v"); }
    } else {
      L(13, 14, 15, 13, "b"); L(15, 13, 17, 14, "b");
    }
    // 駆血帯と端
    const flyoff = t >= 36 && t < 46;
    const lift = t >= 36 ? (t < 40 ? t - 35 : t < 46 ? 4 : 48 - t) : 0;
    const loose = tight < 0.4 ? 1 : 0;
    const up = Math.round(lift * 0.5);
    grp(() => {
      const top = 10 + pinch - loose - up;
      const h = 17 - pinch + loose - up - top;
      R(8, top, 4, h, "r");
      R(8, top, 1, h, "s");
      R(11, top, 1, h, "q");
    });
    const by = 10 + pinch - loose - Math.round(lift * 0.8);
    grp(() => {
      const sw = Math.round(Math.sin(f * Math.PI / 6));
      L(10, by - 1, 14 + sw, by - 5, "r");
      L(11, by - 1, 15 + sw, by - 5, "r");
      L(8, by - 1, 5 - sw, by - 4, "s");
    });
    grp(() => {
      if (flyoff) {
        R(7 - Math.round(lift * 0.5), by - 1, 2, 2, "n");
        R(11 + Math.round(lift * 0.5), by - 1, 2, 2, "n");
      } else {
        R(8, by - 1, 4, 3, "n");
        R(8, by - 1, 4, 1, "o");
        R(9, by, 2, 1, "R");
      }
    });
    if (t >= 36 && t < 41) {
      for (let i = 0; i < 6; i++) {
        const a = i * Math.PI / 3 + 0.3, r = 4 + (t - 36) * 0.7;
        fx(10 + Math.cos(a) * r * 1.2, by + Math.sin(a) * r * 0.7, "Y");
      }
    }
    if (swell > 0.8) {
      if (f % 12 < 8) spark(17, 6, "R", "Y");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tourniquet_band_8bit;
},
function(){
const branding_iron_8bit = (() => {
  // 焼き印の鉄こて　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4a2418", b: "#8c4f28", c: "#c07a38", d: "#e7a955", e: "#ffd488", m: "#38344e", n: "#56526e", o: "#8a86a4", p: "#d6d2e0", R: "#d8341c", O: "#ff8a20", Y: "#ffd93a", Z: "#fff6b0", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const t = (f + 26) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const coal = [6, 16], board = [16, 18];
    let hx, hy, heat;
    if (t < 16) { [hx, hy] = coal; heat = Math.min(1, t / 12); }
    else if (t < 26) {
      const u = ease((t - 16) / 10);
      hx = coal[0] + (board[0] - coal[0]) * u;
      hy = coal[1] + (16 - coal[1]) * u - 3 * Math.sin(u * Math.PI);
      heat = 1;
    } else if (t < 38) { hx = board[0]; hy = t < 28 ? 17 : board[1]; heat = 1 - (t - 26) / 30; }
    else if (t < 46) { hx = board[0]; hy = board[1] - (t - 37) * 0.6; heat = 0.55; }
    else {
      const u = ease((t - 46) / 14);
      hx = board[0] + (coal[0] - board[0]) * u;
      hy = 13 + (coal[1] - 13) * u - 2 * Math.sin(u * Math.PI);
      heat = 0.5 - 0.5 * u;
    }
    hx = Math.round(hx); hy = Math.round(hy);
    // 板と焼き色の星
    grp(() => {
      R(12, 17, 10, 2, "e");
      R(12, 19, 10, 1, "d");
      R(12, 20, 10, 1, "c");
      for (const x of [13, 20]) px(x, 18, "d");
      if (t >= 29 || t < 14) T(14, 17, ["..a..", "aaaaa", ".bab.", ".a.a."]);
    });
    // 炭火の器
    grp(() => {
      R(3, 18, 8, 1, "o");
      R(4, 19, 6, 1, "n");
      R(4, 20, 6, 1, "m");
      for (let x = 3; x <= 10; x++) px(x, 17, "aROY"[(x + Math.floor(f / 4)) % 4]);
    });
    if (t < 16 || t >= 56) {
      for (let k = 0; k < 3; k++) {
        const p = ((f + k * 5) % 15) / 15;
        const x = 3 + k * 3, y = 16 - p * 4;
        px(x, y, p < 0.4 ? "Y" : "O");
        if (p < 0.6) px(x, y + 1, "O");
      }
    }
    // 焼きごて
    const col = heat > 0.75 ? ["O", "Y", "Z"] : heat > 0.4 ? ["R", "O", "Y"] : heat > 0.15 ? ["a", "R", "O"] : ["n", "o", "p"];
    const ex = hx + 5, ey = Math.max(4, hy - 11);
    grp(() => {
      L(hx, hy - 2, ex - 1, ey + 3, "o");
    });
    grp(() => {
      L(ex - 1, ey + 2, ex, ey - 1, "c");
      L(ex, ey + 2, ex + 1, ey - 1, "b");
      px(ex, ey - 2, "d");
    });
    grp(() => T(hx - 2, hy - 2, ["..a..", ".aba.", "abcba", ".aba.", ".a.a."].map(r => r.replace(/a/g, col[0]).replace(/b/g, col[1]).replace(/c/g, col[2]))));
    // 立ちのぼる煙
    if (t >= 28 && t < 56) {
      for (let k = 0; k < 8; k++) {
        const p = (t - 28 - k * 2.2) / 15;
        if (p < 0 || p > 1) continue;
        const side = k % 2 ? 1 : -1;
        const x = Math.round(16 + side * (3 + p * 2)), y = Math.round(16 - p * 10);
        fx(x, y, p < 0.5 ? "W" : "p");
        fx(x + side, y, "p");
        if (p > 0.15 && p < 0.7) { fx(x, y - 1, "p"); fx(x + side, y - 1, "o"); }
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return branding_iron_8bit;
},
function(){
const lever_balance_8bit = (() => {
  // てこのつり合い実験器　12fps・60コマ
  const S = 24, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8a5412", b: "#8c4f28", c: "#c07a38", d: "#e7a955", e: "#ffd488", p: "#d6d2e0", m: "#56526e", o: "#b8b4cc", B: "#1f5ac0", C: "#6cb4f8", R: "#d8343c", S: "#ff9090", G: "#34c45a", H: "#a8f49a", s: "#ffd93a", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const t = (f + 6) % 60;
    const ease = u => u * u * (3 - 2 * u);
    const d = t < 14 ? 4 : t < 30 ? 4 + 4 * ease((t - 14) / 16) : t < 48 ? 8 : 8 - 4 * ease((t - 48) / 12);
    let ang = -(8 - d) / 4 * 0.2;
    if (t >= 30 && t < 40) ang += 0.05 * Math.sin((t - 30) * 1.4) * (40 - t) / 10;
    const level = t >= 36 && t < 48;
    const cx = 12, cy = 8;
    const at = u => [cx + u * Math.cos(ang), cy + u * Math.sin(ang)];
    // 台
    grp(() => {
      R(11, 10, 2, 9, "c");
      R(11, 10, 1, 9, "d");
      R(7, 19, 10, 1, "d");
      R(7, 20, 10, 1, "b");
    });
    // おもり
    const weight = (u, count, main, hi) => {
      const [x0, y0] = at(u);
      const x = Math.round(x0), y = Math.round(y0);
      L(x, y + 2, x, y + 3, "p");
      for (let i = 0; i < count; i++) {
        grp(() => {
          const top = y + 4 + i * 4;
          R(x - 1, top, 3, 3, main);
          R(x - 1, top, 3, 1, hi);
        });
      }
    };
    weight(-5, 2, "B", "C");
    weight(d, 1, "R", "S");
    // 目盛り付きの横棒
    grp(() => {
      for (let x = 3; x <= 21; x++) {
        const y = Math.round(cy + (x - cx) * Math.tan(ang));
        px(x, y, (x - cx) % 3 === 0 ? "a" : "e");
        px(x, y + 1, "d");
      }
    });
    grp(() => { R(11, 8, 2, 2, "o"); px(11, 8, "W"); });
    // 指針と水平の目印
    L(cx + Math.sin(ang * 1.8) * 2, cy - 2, cx + Math.sin(ang * 1.8) * 5, cy - 4, level ? "G" : "R");
    R(11, 2, 3, 1, level ? "G" : "s");
    px(12, 3, level ? "G" : "s");
    if (level) {
      if (t % 6 < 4) spark(6, 3, "G", "H");
      if (t % 6 > 1) spark(18, 3, "G", "H");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lever_balance_8bit;
},
function(){
const gakti_coat_8bit = (() => {
  // サーミの青い民族衣装　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#14246c", b: "#1f3ca0", c: "#2c5cd0", d: "#5090f0", R: "#d8303c", r: "#8c1c30", Y: "#ffd030", g: "#3cb85a", f: "#ffd4b0", w: "#a06a38", h: "#6a4020", m: "#8892b0", o: "#e4ecf8", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const sw = Math.round(0.8 * Math.sin(ph * 2));
    // 衣桁
    grp(() => { R(8, 20, 8, 1, "h"); });
    // そで
    for (const s of [-1, 1]) {
      const mx = 11.5 + s * 0.5;
      grp(() => {
        const col = s < 0 ? "c" : "b";
        L(mx + s * 3, 10, mx + s * 7, 15, col);
        L(mx + s * 3, 11, mx + s * 6, 15, col);
        L(mx + s * 3, 12, mx + s * 6, 16, col);
        px(mx + s * 7, 16, "R");
        px(mx + s * 6, 16, "R");
        px(mx + s * 8, 16, "Y");
        px(mx + s * 7, 17, "f");
        px(mx + s * 8, 17, "f");
      });
    }
    // 上衣
    grp(() => {
      for (let y = 9; y <= 19; y++) {
        const half = y < 14 ? 3 : 3 + Math.round((y - 13) * 0.6);
        for (let x = 12 - half - 1; x <= 11 + half + 1; x++) {
          const k = (x - 11.5) / (half + 1.5);
          const fold = Math.sin(k * 8 + Math.sin(ph) * 0.8);
          let col = k < -0.45 ? "d" : k > 0.45 ? "b" : fold < -0.6 ? "b" : "c";
          if (y === 16) col = "R";
          if (y === 17) col = "Y";
          if (y === 18) col = x % 2 ? "R" : "a";
          if (y === 19) col = "Y";
          px(x, y, col);
        }
      }
      // 帯
      R(8, 14, 8, 1, "R");
      for (let x = 8; x <= 15; x += 3) px(x, 14, "g");
    });
    // 襟
    T(9, 9, ["RYffYR", ".RYYR.", "..RR.."]);
    // 銀の丸飾り
    const lit = Math.floor(f / 6) % 8;
    [[8, 10], [9, 12], [11, 13], [14, 12], [15, 10]].forEach(([x, y], i) => {
      px(x + (i === 2 && sw > 0 ? 1 : 0), y, lit === i ? "W" : "o");
      if (lit === i) spark(x, y, "o", "W");
    });
    // 房付きの帽子
    grp(() => {
      R(9, 4, 6, 2, "c");
      R(9, 4, 2, 2, "d");
      R(11, 3, 2, 1, "c");
      for (const [s, col] of [[-1, "c"], [1, "b"]]) {
        const bx = 11.5 + s * 3.5;
        px(bx, 4, col);
        px(bx + s, 3 + (s < 0 ? -sw : sw) * 0.6, col);
        px(bx + s * 2, 3 + (s < 0 ? -sw : sw), "R");
      }
      R(8, 6, 8, 1, "R");
      R(8, 7, 8, 1, "Y");
    });
    R(11, 2, 2, 1, "R");
    L(16, 7, 17 + sw, 9, "R");
    if (lit > 4) spark(lit === 5 ? 4 : lit === 6 ? 19 : 18, lit === 5 ? 6 : lit === 6 ? 5 : 19, "Y", "W");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gakti_coat_8bit;
},
function(){
const taste_buds_8bit = (() => {
  // 舌の味蕾　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#8c2c50", b: "#b83c68", c: "#dc5c84", d: "#f4849c", e: "#ffacbc", f: "#ffd4dc", l: "#5a2c78", m: "#8c4cac", n: "#c488dc", o: "#ffe488", Y: "#ffd030", Z: "#fff6b0", G: "#8cd828", H: "#d8f87c", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) px(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    const u = (f % 24) / 24;
    const sour = f >= 24;
    const touch = u >= 0.5 && u < 0.85;
    // 舌の表面
    grp(() => E(12, 15.7, 9.3, 4.8, (x, y) => {
      const top = 13 + (Math.floor((x + 1) / 2) % 2);
      if (y < top) return "";
      if (y === top) return "e";
      if ((x * 3 + y * 5) % 11 === 0) return "e";
      return y < 17 ? "d" : y < 20 ? "c" : "b";
    }));
    // つぼみ形の味蕾
    grp(() => {
      E(12, 15.5, 5.5, 5, "f");
      E(12, 15.5, 4.4, 4, "b");
      R(10, 11, 5, 1, "b");
    });
    for (let x = 9; x <= 15; x++) {
      const hot = touch && (x + Math.floor(f / 2)) % 2 === 0;
      const dx = x - 12;
      const col = hot ? "o" : dx % 2 ? "m" : "n";
      const y0 = 12 + Math.floor(Math.abs(dx) / 2), y1 = 19 - Math.floor(Math.abs(dx) / 2);
      for (let y = y0; y <= y1; y++) px(x, y, (y === 16 || y === 17) && dx % 2 === 0 ? "l" : col);
    }
    // そよぐ毛先
    for (let i = 0; i < 3; i++) {
      const s = Math.round(Math.sin(ph * (touch ? 8 : 2) + i * 1.3));
      const x = 10 + i * 2;
      px(x, 10, touch ? "Y" : "e");
      px(x + s, 9, touch ? "Y" : "e");
      px(x + s, 8 - (i === 1 ? 1 : 0), touch ? "Z" : "f");
      if (i === 1) px(x + s, 8, touch ? "Y" : "e");
    }
    // 甘い星と酸っぱい雫
    const k = Math.min(1, u / 0.5);
    if (u < 0.82) {
      const small = u >= 0.65;
      if (!sour) {
        const x = Math.round(5 + 4 * k), y = Math.round(4 + 3 * k - 1.5 * Math.sin(k * Math.PI));
        if (small) spark(x, y, "Y", "Z");
        else grp(() => T(x - 2, y - 2, ["..Y..", "YYZYY", ".YZY.", ".Y.Y."]));
      } else {
        const x = Math.round(19 - 5 * k), y = Math.round(4 + 3 * k - 1.5 * Math.sin(k * Math.PI));
        if (small) spark(x, y, "G", "H");
        else grp(() => T(x - 1, y - 2, [".G.", ".G.", "GHG", "GGG"]));
      }
    }
    // 待っている方の味
    const wy = 4 + Math.round(Math.sin(ph * 4) * 0.6);
    if (!sour) spark(20, wy, "G", "H");
    else spark(5, wy, "Y", "Z");
    if (touch) {
      for (let i = 0; i < 5; i++) {
        const a = Math.PI + i * Math.PI / 4, r = 5 + (u - 0.5) * 8;
        fx(12 + Math.cos(a) * r * 1.1, 10 + Math.sin(a) * r, sour ? "G" : "Y");
      }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return taste_buds_8bit;
},
function(){
const ur_game_8bit = (() => {
  // 古代ウルの盤上遊戯　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5a3320", b: "#8a5228", c: "#c08448", e: "#f0c480", t: "#fbeecc", s: "#d8bc8c", u: "#1c3f8c", v: "#2f68c8", w: "#9cc8f8", R: "#d8343c", m: "#38304c", n: "#6a6488", y: "#ffd93a", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const X = c => 3 + c * 3, Y = r => 3 + r * 3;
    // くびれた盤
    const patterns = {
      rose: ["vvs", "vWs", "sss"],
      dots: ["tts", "tvs", "sss"],
      eye: ["tts", "tRs", "sss"]
    };
    for (let c = 0; c < 6; c++) {
      for (let r = 0; r < 3; r++) {
        if (r !== 1 && c === 3) continue;
        const rose = (r !== 1 && (c === 0 || c === 4)) || (r === 1 && c === 2);
        T(X(c), Y(r), patterns[rose ? "rose" : (c + r) % 2 ? "dots" : "eye"]);
      }
    }
    for (let c = 0; c < 6; c++) {
      const y = c === 3 ? 9 : 12;
      R(X(c), y, 3, 1, "b");
    }
    // 進む丸い駒
    const t = f % 48;
    const step = Math.min(3, Math.floor(t / 9));
    const q = step < 3 ? Math.min(1, (t % 9) / 6) : 0;
    const ease = q * q * (3 - 2 * q);
    const piece = (x, y, main, pip) => grp(() => {
      T(Math.round(x), Math.round(y), [".a.", "aaa", ".a."].map(s => s.replace(/a/g, main)));
      px(Math.round(x) + 1, Math.round(y) + 1, pip);
    });
    piece(X(1), Y(0), "m", "n");
    piece(X(4), Y(1), "W", "m");
    const back = t >= 42 ? (t - 42) / 6 : 0;
    const col = 1 + step + ease;
    const mx = back ? X(4) + (X(1) - X(4)) * back : X(col);
    const hop = back ? Math.sin(back * Math.PI) * 2 + (1 - back) * 3 : Math.sin(q * Math.PI) * 2;
    piece(mx, Y(back ? 2 : 1) - hop, "m", "W");
    // 転がる四面体のさいころ
    for (let i = 0; i < 3; i++) {
      const roll = f % 24 < 14;
      const k = f % 24;
      const x = 6 + i * 6;
      const hopD = roll ? Math.round(Math.abs(Math.sin(k / 14 * Math.PI * 2)) * (2.4 - i * 0.5)) : 0;
      const y = 18 - hopD;
      grp(() => {
        px(x, y, "e");
        R(x - 1, y + 1, 3, 1, "c");
        R(x - 2, y + 2, 5, 1, "b");
        px(x - 1, y + 1, "e");
        const tip = roll ? (Math.floor(k / 3) + i) % 3 : i % 3;
        const [dx, dy] = [[0, 0], [-2, 2], [2, 2]][tip];
        px(x + dx, y + dy, "W");
      });
    }
    if (t % 9 >= 6 && step < 3) spark(X(2 + step) + 1, Y(1) - 1, "y", "W");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ur_game_8bit;
},
function(){
const theater_seats_8bit = (() => {
  // 劇場の跳ね上げ座席　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#4c0c24", b: "#80142c", c: "#b41c34", d: "#dc3440", e: "#ff6c68", m: "#8a5412", n: "#c8881c", o: "#ffcc38", p: "#fff09a", t: "#38304c", u: "#6a6488", W: "#ffffff" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    const down = i => {
      const t = (f - i * 10 + 56) % 48;
      if (t < 6) return t / 6;
      if (t < 20) return t === 6 ? 0.8 : 1;
      if (t < 25) return 1 - (t - 20) / 5;
      return 0;
    };
    // 床
    grp(() => { R(3, 20, 19, 1, "u"); R(3, 21, 19, 1, "t"); });
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 6;
      const d = down(i);
      // 背もたれ
      grp(() => {
        R(x + 1, 3, 3, 1, "c");
        R(x, 4, 5, 12, "c");
        R(x, 4, 1, 12, "d");
        R(x + 4, 4, 1, 12, "b");
        px(x + 1, 4, "e");
        R(x + 1, 5, 1, 3, "e");
      });
      R(x + 2, 16, 1, 4, "u");
      // 跳ね上げ座面
      const top = Math.round(10 + d * 4);
      grp(() => {
        if (d > 0.5) {
          R(x, top, 5, 2, "e");
          R(x, top + 2, 5, 1, "d");
          R(x, top + 3, 5, 1, "b");
        } else {
          R(x, top, 5, 7 - Math.round(d * 4), "c");
          R(x, top, 5, 1, "e");
          R(x, top + 1, 1, 5 - Math.round(d * 4), "d");
          R(x + 4, top + 1, 1, 5 - Math.round(d * 4), "b");
          R(x, top + 6 - Math.round(d * 4), 5, 1, "a");
        }
      });
    }
    // 真鍮の肘掛け
    for (let k = 0; k < 4; k++) {
      const x = 3 + k * 6;
      grp(() => {
        R(x, 13, 1, 7, "n");
        px(x, 12, "p");
        px(x, 13, "o");
        px(x, 15, "o");
      });
      if (Math.floor(f / 6) % 8 === k) spark(x, 12, "o", "W");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return theater_seats_8bit;
},
function(){
const yuanyang_tea_8bit = (() => {
  // 珈琲と紅茶の鴛鴦茶　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#14603c", c: "#2c9c60", d: "#78d494", l: "#a89c8c", m: "#d8cfc0", n: "#f4eee0", W: "#ffffff", r: "#4a2418", s: "#8c4420", t: "#c8702c", u: "#e4a860", v: "#f8dcac", x: "#6a7090", y: "#aab2cc", z: "#e4ecf8" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function T(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / 48;
    // 受け皿
    grp(() => { R(4, 19, 15, 1, "n"); R(6, 20, 11, 1, "l"); });
    // 持ち手
    grp(() => T(18, 13, ["nn.", "..n", "..m", "ml."]));
    // 厚手のカップ
    grp(() => {
      for (let y = 12; y <= 18; y++) {
        const inset = y > 16 ? y - 16 : 0;
        for (let x = 5 + inset; x <= 17 - inset; x++) {
          let col = x < 7 ? "W" : x < 13 ? "n" : "m";
          if (y === 15 || y === 16) col = x < 8 ? "d" : x < 14 ? "c" : "a";
          px(x, y, col);
        }
      }
    });
    // 緑の縁と渦巻く液面
    grp(() => {
      R(5, 10, 13, 3, "c");
      R(6, 9, 11, 1, "c");
      R(6, 13, 11, 1, "d");
      for (let y = 10; y <= 12; y++) {
        for (let x = 6; x <= 16; x++) {
          const nx = (x - 11) / 5.5, ny = (y - 11) / 1.6;
          const w = Math.sin(Math.atan2(ny, nx) * 2 + Math.hypot(nx, ny) * 5 - ph * 3);
          px(x, y, w > 0.6 ? "v" : w > 0 ? "u" : w > -0.5 ? "t" : "s");
        }
      }
    });
    // 左右の注ぎ口
    for (const s of [-1, 1]) {
      grp(() => {
        const bx = 11 + s * 8;
        R(bx - 1, 3, 3, 3, "y");
        R(bx - 1, 3, 3, 1, "z");
        R(bx - 1, 5, 3, 1, "x");
        px(bx - s * 2, 5, "y");
      });
    }
    // 三つの流れ
    const stream = (x0, y0, x1, y1, main, hi, put) => {
      for (let i = 0; i <= 10; i++) {
        const k = i / 10;
        const col = Math.floor((i * 1.5 - f + 48) / 3) % 3 ? main : hi;
        put(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k * k, col);
      }
    };
    stream(5, 6, 8, 10, "r", "s", fx);
    stream(6, 6, 9, 10, "s", "t", fx);
    stream(16, 6, 13, 10, "t", "u", fx);
    stream(17, 6, 14, 10, "s", "t", fx);
    grp(() => stream(11, 3, 11, 9, "n", "v", px));
    grp(() => R(10, 2, 3, 1, "y"));
    // はねと湯気
    for (const [x, k] of [[9, 0], [13, 6]]) {
      const p = ((f + k) % 12) / 12;
      fx(x + (x < 11 ? -1 : 1) * p * 2, 9 - Math.sin(p * Math.PI) * 2, "v");
    }
    for (let k = 0; k < 4; k++) {
      const p = ((f + k * 12) % 48) / 48;
      const side = k % 2 ? 1 : -1;
      const x = 11 + side * (7 + Math.sin(p * 7) * 0.8 + p), y = 10 - p * 3;
      fx(x, y, "m");
      if (p > 0.25 && p < 0.75) fx(x + side, y - 1, "y");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yuanyang_tea_8bit;
},
function(){
const geoboard_8bit = (() => {
  // 輪ゴムの図形ボード　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5a3320", b: "#8a5a26", c: "#c89048", d: "#e8b868", e: "#ffdc9c", m: "#8d8a9e", W: "#ffffff", u: "#1f5ac0", g: "#1c8a3c", r: "#a8142c", R: "#f03c48", y: "#fff09a" };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, typeof c === "function" ? c(i) : c);
  }
  // 重なる部品の境目に輪郭を入れる
  function grp(fn) {
    const under = g;
    g = new Array(S * S).fill("");
    fn();
    for (let i = 0; i < S * S; i++) {
      if (g[i]) under[i] = g[i];
      else if (under[i] && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) under[i] = "K";
    }
    g = under;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, core) {
    fx(x, y, core || c);
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }

  function scene(f) {
    // 板
    grp(() => {
      R(3, 3, 18, 16, "d");
      R(3, 3, 18, 1, "e");
      R(3, 3, 1, 16, "e");
      R(6, 8, 4, 1, "c"); R(13, 13, 5, 1, "c"); R(5, 16, 3, 1, "c");
      R(3, 19, 18, 1, "b");
      R(3, 20, 18, 1, "a");
    });
    for (const y of [5, 8, 11, 14, 17]) for (const x of [5, 8, 12, 15, 19]) px(x, y, "W");
    // 角の小さな輪ゴム
    L(4, 4, 8, 4, "u"); L(4, 4, 4, 8, "u"); L(8, 4, 4, 8, "u");
    L(15, 17, 19, 17, "g"); L(19, 13, 19, 17, "g"); L(15, 17, 19, 13, "g");
    // 三角から星へ
    const t = (f + 24) % 48;
    let m;
    if (t < 8) m = 0;
    else if (t < 20) {
      const u = (t - 8) / 12;
      m = 1 - Math.pow(1 - u, 2) * Math.cos(u * Math.PI * 2.5);
    } else if (t < 40) m = 1 + 0.13 * Math.sin((t - 20) * 1.4) * Math.exp(-(t - 20) / 6);
    else m = 1 - (t - 40) / 8;
    if (m > 1) m = 1 + (m - 1) * 0.3;
    const cx = 12, cy = 11;
    const tri = [[12, 4], [19, 16], [5, 16]];
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 3.2 : 8;
      const dx = Math.cos(a), dy = Math.sin(a);
      let best = 99;
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = tri[k], [x1, y1] = tri[(k + 1) % 3];
        const den = dx * (y1 - y0) - dy * (x1 - x0);
        if (!den) continue;
        const s = ((x0 - cx) * (y1 - y0) - (y0 - cy) * (x1 - x0)) / den;
        const q = ((x0 - cx) * dy - (y0 - cy) * dx) / den;
        if (s > 0 && q >= -0.001 && q <= 1.001 && s < best) best = s;
      }
      const len = best + (r - best) * m;
      pts.push([cx + dx * len, cy + dy * len]);
    }
    for (let i = 0; i < 10; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % 10];
      L(x0, y0, x1, y1, y0 + y1 < cy * 2 ? "R" : "r");
    }
    for (let i = 0; i < 10; i += 2) px(pts[i][0], pts[i][1], "W");
    if (t >= 18 && t < 30) {
      spark(3, 12, "y", "W");
      spark(20, 6, "y", "W");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    const put = (x, y, c) => {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    };
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) put(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) put(x, y, "K");
      }
    }
    for (const [x, y, c] of post) put(x, y, c);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return geoboard_8bit;
}
]);
