window.pixelBatch("5121-8bit",[
function(){
const deck_chair_8bit = (() => {
  // 縞布のデッキチェア　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", "5": "#ffffff", K: "#251728", b: "#931732", c: "#c9263a", n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", g: "#743a24", h: "#a45b2d", i: "#cd8a46", j: "#ecba74", B: "#2a4f9c", C: "#3b82d0", D: "#6ab9f0", r: "#a2826c" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const ph = f / 48 * Math.PI * 2;
  const puff = 1 + Math.sin(ph * 2);
  // 奥の木枠
  line(13, 3, 16, 19, "g");
  line(14, 10, 7, 19, "g");
  // 風をはらむ帆布
  for (let y = 4; y <= 17; y++) {
    const u = (y - 4) / 13;
    const left = Math.round(3 + u * 3 - Math.sin(u * Math.PI) * puff);
    for (let i = 0; i < 10; i++) {
      const stripe = Math.floor(i / 2) % 2;
      put(left + i, y, stripe ? (u > 0.8 ? "3" : "5") : (u > 0.8 ? "B" : "C"));
    }
  }
  // 横棒と手前の木枠
  rect(2, 3, 13, 1, "j");
  rect(6, 18, 12, 1, "j");
  line(2, 4, 7, 20, "i");
  line(6, 13, 2, 20, "i");
  line(6, 13, 14, 12, "j");
  line(14, 12, 15, 15, "h");
  // 麦わら帽
  const sw = Math.round(Math.sin(ph * 2 + 0.6));
  line(14, 4, 18, 7, "r");
  const hx = 16 + sw;
  art([
    "..ooo..",
    ".oqppo.",
    ".cccco.",
    "nppppon",
    ".nnnnn."
  ], hx - 3, 7);
  put(hx, 12, "c"); put(hx + (sw > 0 ? 1 : 0), 13, "b");
  // 風
  const p = Math.floor((f % 16) / 4);
  line(16 + p, 2, 18 + p, 2, "D", dot);
  line(17 + p, 20, 18 + p, 20, "D", dot);
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return deck_chair_8bit;
},
function(){
const barrel_table_8bit = (() => {
  // 酒樽の丸テーブル　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", d: "#ee4b45", n: "#c57c1e", o: "#f8b62c", p: "#ffdf55", q: "#fff5b4", g: "#743a24", h: "#a45b2d", i: "#cd8a46", j: "#ecba74", E: "#baeaff", X: "#423b55", Y: "#615a78" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const fl = Math.floor(f / 3) % 2;
  // 樽
  poly([[6, 13], [16, 13], [18.2, 17], [16.2, 21], [5.8, 21], [3.8, 17]], (x) => x < 7 ? "i" : x > 14 ? "g" : "h");
  for (const x of [8, 11, 14]) line(x, 14, x, 20, "g");
  rect(4, 15, 15, 1, "2");
  rect(5, 19, 13, 1, "2");
  put(6, 15, "4"); put(6, 19, "4");
  // 天板
  rect(2, 11, 19, 1, "j");
  rect(3, 12, 17, 1, "h");
  // ランタン
  art([".333.", "3...3"], 3, 2);
  rect(3, 4, 5, 1, "X");
  rect(2, 5, 7, 1, "Y");
  rect(3, 6, 5, 4, "o");
  rect(2, 10, 7, 1, "X");
  put(5, 8, "q"); put(5, 9, "p"); put(4, 9, "d"); put(6, 9, "d");
  put(5 + fl, 7, "d"); put(5, 7 - fl, "p");
  if (fl) { dot(1, 7, "p"); dot(9, 7, "p"); }
  else { dot(1, 5, "p"); dot(9, 9, "p"); }
  // 杯
  rect(12, 5, 6, 6, "o");
  rect(13, 6, 1, 4, "q"); rect(15, 6, 1, 4, "p");
  rect(12, 10, 6, 1, "n");
  rect(18, 6, 2, 1, "4"); rect(19, 7, 1, 2, "4"); rect(18, 9, 2, 1, "4");
  rect(12, 4, 6, 2, "5");
  put(13, 3, "5"); put(14, 3, "5"); put(16, 3, "5"); put(12, 6, "5");
  // はじける泡
  for (let k = 0; k < 2; k++) {
    const p = (f + k * 12) % 24;
    const x = 13 + k * 5;
    if (p < 16) put(x, 2 - (p > 8 ? 1 : 0), "E");
    else if (p < 20) { dot(x - 1, 1, "4"); dot(x + 1, 1, "4"); dot(x, 2, "5"); }
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return barrel_table_8bit;
},
function(){
const murphy_bed_8bit = (() => {
  // 壁収納の跳ね上げベッド　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "2": "#767c9c", "3": "#a9b2cc", "5": "#ffffff", K: "#251728", d: "#ee4b45", m: "#87461a", o: "#f8b62c", p: "#ffdf55", f: "#4a2420", h: "#a45b2d", i: "#cd8a46", j: "#ecba74", C: "#3b82d0", D: "#6ab9f0", l: "#eedcba", x: "#1a5f6c", T: "#ffc2c4" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  let o = 1;
  const ease = (u) => u * u * (3 - 2 * u);
  if (f >= 14 && f < 24) o = 1 - ease((f - 13) / 11);
  else if (f >= 24 && f < 32) o = 0;
  else if (f >= 32 && f < 42) o = ease((f - 31) / 11);
  // 戸棚
  rect(1, 3, 10, 18, "i");
  rect(1, 2, 11, 2, "j");
  rect(3, 5, 6, 13, "f");
  rect(3, 8, 6, 1, "h");
  rect(4, 6, 2, 2, "d"); rect(7, 6, 1, 2, "D");
  rect(1, 20, 11, 1, "h");
  // ベッド（軸を中心に倒れる）
  const a = -(1 - o) * Math.PI / 2;
  const ca = Math.cos(a), sa = Math.sin(a);
  const R = (x, y) => [7.5 + (x - 7.5) * ca - (y - 17) * sa, 17 + (x - 7.5) * sa + (y - 17) * ca];
  const slab = (x0, y0, x1, y1, c) => poly([R(x0, y0), R(x1, y0), R(x1, y1), R(x0, y1)], c);
  slab(5.4, 15.6, 20.5, 18.5, "h");
  slab(5.4, 13.6, 20.5, 16.5, "l");
  slab(6, 11, 10.6, 14.4, "T");
  slab(11, 11.6, 20.5, 16.5, "C");
  slab(10.8, 11.6, 12.4, 16.5, "5");
  if (o > 0.92) {
    rect(8, 12, 2, 1, "5");
    rect(13, 14, 8, 1, "D");
    rect(18, 19, 2, 2, "2");
  }
  // 回転軸
  rect(6, 17, 3, 3, "j");
  put(7, 18, "m");
  // 三日月
  const c = o === 1 ? "p" : "D";
  art(["..xx.", ".x...", "xx...", "xx...", ".xxxx", "..xx."].map((r) => r.replace(/x/g, c)), 15, 2);
  if (o === 1) {
    const p = f % 8 > 3 ? 1 : 0;
    dot(13, 8 - p, "p"); dot(19, 9 + p, "o");
  } else if (o > 0) {
    dot(17, 11, "3"); dot(15, 9, "3"); dot(18, 14, "3");
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return murphy_bed_8bit;
},
function(){
const vampire_coffin_8bit = (() => {
  // 吸血鬼の棺　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", c: "#c9263a", d: "#ee4b45", o: "#f8b62c", p: "#ffdf55", N: "#7d1a78", O: "#b52c98", V: "#17121f", W: "#2b2538", X: "#423b55", Y: "#615a78", Z: "#8b85a2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  let o = 1;
  if (f >= 20 && f < 28) o = 1 - (f - 19) / 8;
  else if (f >= 28 && f < 36) o = 0;
  else if (f >= 36 && f < 44) o = (f - 35) / 8;
  const hex = [[5.5, 2], [11.5, 2], [15.5, 7.5], [12.5, 20], [4.5, 20], [1.5, 7.5]];
  // 本体と赤い内張り
  poly(hex, "X");
  poly([[6, 3], [11, 3], [14.5, 8], [12, 19], [5, 19], [2.5, 8]], "c");
  poly([[7, 5], [10.5, 5], [12.5, 8.5], [10.5, 17], [6, 17], [5, 8.5]], "V");
  // 赤い目
  if (o > 0.55) {
    const blink = f >= 9 && f <= 10;
    for (const x of [8, 11]) {
      if (blink) rect(x, 10, 2, 1, "c");
      else { rect(x, 9, 2, 2, "d"); put(x, 9, "p"); }
    }
  }
  // 左を軸に開くふた
  const sq = 1 - 0.55 * o;
  const M = (p) => p.map((q) => [1.5 + (q[0] - 1.5) * sq, q[1]]);
  poly(M(hex), "W");
  line(1.5 + 4 * sq, 2, 1.5 + 10 * sq, 2, "Y");
  line(2, 8, 1.5 + 4 * sq, 3, "Y");
  line(2, 8, 1.5 + 3 * sq, 19, "Y");
  const cx = Math.round(1.5 + 7 * sq);
  rect(cx, 6, o > 0.5 ? 1 : 2, 11, "4");
  rect(cx - (o > 0.5 ? 1 : 2), 9, o > 0.5 ? 3 : 6, 2, "4");
  put(cx, 6, "5");
  put(2, 8, "4"); put(1.5 + 3.5 * sq, 3, "4"); put(1.5 + 4 * sq, 19, "4");
  // こうもり
  const flap = f % 8 < 4;
  const by = 13 + Math.round(Math.sin(f / 48 * Math.PI * 4));
  art(flap ? ["O.....O", "OON.NOO", ".OpNpO.", "...N..."] : ["..N.N..", ".NpNpN.", "OONNNOO", "O.....O"], 14, by - 1);
  // 三日月
  art([".pp", "pp.", "pp.", "ppp", ".oo"], 17, 3);
  // 霧
  const d = Math.round(Math.sin(f / 48 * Math.PI * 2));
  line(2 + d, 21, 7 + d, 21, "Z", dot);
  line(11 - d, 21, 16 - d, 21, "3", dot);
  line(17 + d, 20, 20 + d, 20, "Z", dot);
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return vampire_coffin_8bit;
},
function(){
const erasing_shield_8bit = (() => {
  // 字消し板　12fps・48コマ
  const S = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#4a4a68", "2": "#767c9c", "3": "#a9b2cc", "4": "#dae2f2", "5": "#ffffff", K: "#251728", o: "#f8b62c", p: "#ffdf55", B: "#2a4f9c", D: "#6ab9f0", E: "#baeaff", w: "#fff6e2" };
  let g = [], top = [];

  // 輪郭つきの点（"." は消去）
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c === "." ? "" : c;
  }
  // 輪郭なしの光や風
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) top[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, fn) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (fn || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") put(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }

  function scene(f) {
  const t = (f + 20) % 48;
  // 紙
  rect(2, 2, 18, 19, "5");
  rect(19, 2, 1, 19, "4");
  for (const y of [4, 18]) rect(3, y, 15, 1, "E");
  rect(4, 19, 8, 1, "2");
  put(19, 2, "."); put(18, 2, "3"); put(19, 3, "3");
  // 消した範囲
  const L = 6, R = 15;
  let cut = L - 1;
  if (t >= 8 && t < 32) cut = L + (R - L) * Math.min(1, (t - 8) / 20);
  else if (t >= 32 && t < 44) cut = R + 1;
  // 字消し板
  rect(3, 6, 16, 12, "2");
  rect(3, 6, 16, 1, "3");
  rect(3, 17, 16, 1, "1");
  put(3, 6, "."); put(18, 6, "."); put(3, 17, "."); put(18, 17, ".");
  // 穴
  art([".55.", "5555", ".55."], 5, 7);
  art(["..5..", ".555.", "55555"], 11, 7);
  rect(6, 11, 10, 3, "5");
  art(["55..55", "..55.."], 5, 15);
  art([".5.", "555", ".5."], 13, 14);
  // 穴の中の線（こすった所だけ消える）
  for (let x = L; x <= R; x++) if (x > cut) put(x, 12, "1");
  rect(6, 8, 2, 1, "1"); rect(12, 9, 3, 1, "1"); put(14, 15, "1");
  // 消しゴム
  let ex = 15, ey = 5;
  if (t >= 8 && t < 32) {
    ex = Math.min(R, Math.min(cut, R) + Math.round(Math.sin(t * 1.6)));
    ey = 11;
  } else if (t < 8) {
    ex = 15 + (L - 15) * (t / 8);
    ey = 5 + 6 * (t / 8);
  } else if (t < 44) {
    const k = Math.min(1, (t - 32) / 6);
    ex = R;
    ey = 11 - 6 * k;
  }
  ex = Math.round(ex); ey = Math.round(ey);
  for (let k = 0; k < 3; k++) line(ex + k, ey + 1, ex + 3 + k, ey - 3, ["E", "D", "B"][k]);
  line(ex, ey + 1, ex + 2, ey + 1, "w");
  line(ex + 1, ey, ex + 3, ey, "w");
  // 削りかすと光
  if (t >= 12 && t < 44) {
    for (const x of [6, 10, 14]) if (x < cut + 2) { put(x, 18, "3"); put(x + 1, 19, "2"); }
  }
  if (t >= 32 && t < 44) {
    const r = (t >> 1) % 2;
    dot(5, 12, "o"); dot(10, 12 - r, "p"); dot(15, 12, "o"); dot(10 + r, 13, "o");
  }
  }

  // 外周に濃い輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (top[i]) c = top[i];
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    top = new Array(S * S).fill("");
    scene(((frame % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return erasing_shield_8bit;
},
function(){
const eraser_stamp_8bit = (() => {
  // 消しゴムはんこ　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "8": "#4a4560", "K": "#251728", "c": "#d02432", "d": "#ec3d3c", "n": "#cf8d1e",
    "u": "#6cc0f0", "B": "#763a20", "D": "#cf8440", "E": "#efb568", "F": "#a8927e", "G": "#d2bca4", "I": "#fbf2e2", "J": "#ffffff",
    "N": "#ee74a0"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  poly([[2, 13], [15, 12], [16, 20], [3, 20]], (x, y) => y > 18 ? "G" : "I");
  if (t >= 18 || t < 9) {
    map(5, 13, ["c.....c", "cc...cc", "ccccccc", "cIcccIc", "cccIccc", ".ccccc."]);
  }
  const down = t < 9 ? 0 : t < 17 ? Math.round((t - 8) / 8 * 8) : t < 22 ? 8 : t < 31 ? Math.round((31 - t) / 9 * 8) : 0;
  obj(() => map(4, 2 + down, [
    ".5555555555",
    "JJJJJJJJJ44",
    "JFJJJJJFJ44",
    "JFFFFFFFJ44",
    "JF8FFF8FJ44",
    "JFFFNFFFJ44",
    "JJFFFFFJJ44",
    "ddddddddd4."
  ]));
  obj(() => map(15, 8, ["...ED", "...DB", "..EDB", "..DB.", "..33.", "..53.", ".53..", ".5...", "3...."]));
  if (t >= 17 && t < 22) { glint(2, 16, "n"); glint(2, 19, "n"); glint(18, 18, "n"); }
  if (t > 30 && t < 40) { glint(17, 18, "u"); glint(t % 4 < 2 ? 18 : 17, 19, "u"); }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return eraser_stamp_8bit;
},
function(){
const type_sorts_8bit = (() => {
  // 活版の金属活字　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "K": "#251728", "o": "#ffc63a", "p": "#ffe466",
    "A": "#4a2418", "B": "#763a20", "C": "#a65a2a", "D": "#cf8440", "E": "#efb568"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const sort = (x, y, mark) => {
    rect(x, y, 3, 1, "5");
    rect(x, y + 1, 3, 3, i => i === x ? "4" : i === x + 2 ? "2" : "3");
    px(x + [1, 0, 2, 1][mark % 4], y + [1, 1, 2, 2][mark % 4], "1");
  };
  const n = Math.floor(t / 16), k = t % 16;
  obj(() => {
    rect(2, 10, 18, 10, (x, y) => y === 10 ? "E" : y === 19 ? "B" : "C");
    rect(3, 11, 16, 8, "A");
  });
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      if (row === 0 && col === 1 + n && k >= 2) continue;
      sort(3 + col * 4 + (col > 1 ? 1 : 0), 11 + row * 4, col + row * 3);
    }
  }
  obj(() => {
    rect(2, 7, 18, 2, (x, y) => y === 7 ? "5" : "3");
    rect(2, 3, 1, 4, "4");
    rect(19, 4, 1, 3, "3");
    px(19, 3, "D");
  });
  for (let s = 0; s < n; s++) sort(4 + s * 4, 3, 1 + s);
  if (k >= 2) {
    const u = Math.min(1, (k - 2) / 9);
    const sx = [7, 12, 16][n], tx = 4 + n * 4;
    const x = sx + (tx - sx) * u, y = 11 - 8 * u - Math.sin(u * Math.PI) * 1.5;
    obj(() => sort(Math.round(x), Math.round(y), 1 + n));
    if (k >= 11) {
      glint(tx + 1, 2, "p");
      if (k < 14) { glint(tx, 2, "o"); glint(tx + 2, 2, "o"); glint(tx + 1, 1, "o"); }
    }
  } else {
    glint([8, 13, 17][n], 10, "p");
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) + 44) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return type_sorts_8bit;
},
function(){
const lightning_rod_8bit = (() => {
  // 屋根の避雷針　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "0": "#1f7c86", "4": "#bcc6d8", "5": "#eef3fa", "8": "#4a4560", "9": "#6b6684", "K": "#251728", "o": "#ffc63a", "g": "#1f6b3c",
    "i": "#6cc74e", "s": "#2850a0", "u": "#6cc0f0", "B": "#763a20", "C": "#a65a2a", "E": "#efb568", "G": "#d2bca4", "I": "#fbf2e2",
    "J": "#ffffff", "%": "#d06f3c", "&": "#ee985a", "*": "#ffc994", "!": "#3fc4c8", "@": "#a8f4ee"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const lx = x + 0.01, ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > ly) !== (yj > ly) && lx < (xj - xi) * (ly - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  const flash = t >= 7 && t < 15;
  obj(() => {
    rect(7, 15, 9, 3, (x, y) => x > 13 ? "G" : "I");
    rect(10, 16, 3, 2, t >= 24 && t < 40 ? "o" : "s");
    rect(2, 18, 18, 1, "i");
    rect(2, 19, 18, 1, "B");
  });
  obj(() => {
    poly([[11.5, 7], [18, 14], [5, 14]], (x, y) => y === 11 ? "g" : x < 10 ? "!" : x > 13 ? "g" : "0");
    rect(5, 14, 13, 1, x => x > 13 ? "C" : "E");
  });
  line(11, 4, 11, 7, "&");
  px(11, 3, "*"); px(12, 7, "%");
  const wire = [];
  for (let i = 0; i < 8; i++) wire.push([12 + i, 7 + i]);
  for (let y = 15; y <= 18; y++) wire.push([19, y]);
  for (const q of wire) px(q[0], q[1], "%");
  if (t >= 10 && t < 34) {
    const head = Math.floor((t - 10) / 1.5);
    for (let k = 0; k < 5; k++) {
      const q = wire[head - k];
      if (q) { glint(q[0], q[1], k < 2 ? "J" : "@"); if (k === 0) { glint(q[0] + 1, q[1], "u"); glint(q[0], q[1] - 1, "u"); } }
    }
  }
  obj(() => {
    const c = flash ? (x, y) => y < 4 ? "5" : "4" : (x, y) => y < 4 ? "9" : "8";
    ell(4.5, 4.5, 2.8, 2.3, c);
    ell(6, 3.5, 2, 2, c);
    rect(2, 5, 7, 2, c);
  });
  if (flash && t !== 11) {
    for (const q of [[8, 5], [9, 4], [9, 3], [10, 3], [11, 2]]) { glint(q[0], q[1], "J"); glint(q[0], q[1] + 1, "u"); }
    glint(11, 3, "J"); glint(13, 2, "@"); glint(14, 1, "u"); glint(13, 4, "@"); glint(14, 4, "u"); glint(11, 1, "@");
  } else if (t % 8 < 4) {
    glint(11, 2, "J");
  }
  if (t >= 28 && t < 40) {
    const k = t < 34 ? 1 : 2;
    glint(19 - k, 18 - k, "@"); glint(19, 17 - k, "u");
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return lightning_rod_8bit;
},
function(){
const suikinkutsu_8bit = (() => {
  // 水琴窟　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "0": "#1f7c86", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "6": "#17121f", "K": "#251728", "m": "#8a5412", "n": "#cf8d1e",
    "o": "#ffc63a", "p": "#ffe466", "h": "#359a45", "i": "#6cc74e", "j": "#b4e86a", "s": "#2850a0", "t": "#3a86d8", "u": "#6cc0f0",
    "v": "#bdeaff", "B": "#763a20", "D": "#cf8440", "J": "#ffffff", "W": "#c4501a", "X": "#f47a24", "Y": "#ff9c32", "!": "#3fc4c8",
    "@": "#a8f4ee"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) px(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  obj(() => rect(2, 10, 18, 10, (x, y) => (x * 7 + y * 11) % 13 === 0 ? "D" : y === 19 ? ((x % 3) ? "2" : "3") : "B"));
  obj(() => {
    ell(10.5, 15, 6, 5.5, (x, y) => y <= 18 ? (x < 8 ? "Y" : x > 13 ? "W" : "X") : null);
  });
  ell(10.5, 15.5, 4.8, 4.6, (x, y) => y <= 18 ? "6" : null);
  rect(10, 9, 2, 2, "6");
  rect(6, 17, 10, 2, (x, y) => y === 17 ? "t" : "s");
  const u = t % 24;
  if (u >= 9) {
    for (let k = 0; k < 2; k++) {
      const age = u - 9 - k * 5;
      if (age < 0 || age > 9) continue;
      const rx = 1.5 + age * 0.4, ry = 1 + age * 0.35;
      for (let a = 0; a <= 20; a++) {
        const an = Math.PI + a / 20 * Math.PI;
        glint(10.5 + Math.cos(an) * rx, 16.6 + Math.sin(an) * ry, age < 4 ? "@" : age < 7 ? "!" : "0");
      }
    }
  }
  obj(() => {
    rect(2, 10, 6, 1, "i");
    rect(14, 10, 6, 1, "i");
  });
  obj(() => map(2, 6, [".jji..", "jiih4.", "443332", "433322"]));
  obj(() => map(14, 6, ["..ijj.", ".4hiij", "444332", "333322"]));
  obj(() => {
    line(12, 3, 18, 2, "o");
    map(8, 2, ["nttn", "ppon", "oonm"]);
  });
  if (u < 5) {
    glint(10, 5, "u");
    if (u > 2) glint(10, 6, "v");
  } else if (u < 9) {
    const y = [7, 9, 12, 15][u - 5];
    glint(10, y, "v"); glint(10, y - 1, "u");
  } else if (u < 12) {
    const k = u - 9;
    glint(9 - k, 16 - k, "v"); glint(12 + k, 16 - k, "v"); glint(10, 15 - k, "J");
  }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return suikinkutsu_8bit;
},
function(){
const crosswalk_button_8bit = (() => {
  // 押しボタン信号箱　12fps・48コマ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = {
    "1": "#3a3f55", "2": "#5d6680", "3": "#8a95ad", "4": "#bcc6d8", "5": "#eef3fa", "6": "#17121f", "K": "#251728", "a": "#6e0f1e",
    "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff7a62", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffc63a", "p": "#ffe466",
    "q": "#fff7bd", "s": "#2850a0", "v": "#bdeaff", "A": "#4a2418", "J": "#ffffff", "X": "#f47a24", "x": "#c07a5a", "y": "#eaa97c",
    "z": "#ffd2a8"
  };
  const g = new Array(S * S).fill("");
  const post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) px(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function map(x, y, rows, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ".") px(x + (flip ? row.length - 1 - i : i), y + j, row[i]);
      }
    });
  }
  // 手前の部品を描き、下の部品との境目に縁を入れる
  function obj(fn) {
    const under = g.slice();
    g.fill("");
    fn();
    const top = g.slice();
    for (let k = 0; k < S * S; k++) {
      if (top[k]) continue;
      const near = top[k - 1] || top[k + 1] || top[k - S] || top[k + S];
      g[k] = near && under[k] ? "K" : under[k];
    }
  }
  // 輪郭の上に重ねる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) post.push([x, y, c]);
  }

  function scene(t) {
  obj(() => rect(5, 2, 5, 18, x => x === 5 ? "5" : x === 9 ? "2" : x === 8 ? "3" : "4"));
  const press = t >= 8 && t < 18;
  obj(() => {
    rect(2, 4, 11, 14, (x, y) => y === 4 ? "q" : x === 2 ? "p" : x === 12 || y === 17 ? "n" : "o");
  });
  rect(3, 5, 9, 4, "6");
  const lit = t >= 12 ? Math.floor((t - 12) / 4) % 4 : -1;
  for (let i = 0; i < 3; i++) {
    const on = lit === i || lit === 3;
    const x = 3 + i * 3 + (i > 1 ? 0 : 0);
    rect(x, 6, 3 - 1, 2, on ? "X" : "A");
    if (on) glint(x, 6, "q");
  }
  map(4, 10, [".111.", "12221", "12221", "12221", ".111."]);
  map(4, 10, press ? [".....", ".aba.", ".bbb.", ".aba.", "....."] : [".bcb.", "beddc", "cdddb", "bddcb", ".bbb."]);
  rect(4, 16, 7, 1, "m");
  const d = t < 4 ? 4 : t < 8 ? 7 - t : press ? 0 : t < 24 ? Math.round((t - 17) * 0.6) : 4;
  obj(() => map(8 + d, 12, [
    "zzz........",
    "yyyzzz.....",
    "...yzzzvss.",
    "...yyyyvsss",
    "....xx..ss."
  ]));
  if (t >= 8 && t < 12) { glint(3, 10, "J"); glint(3, 14, "J"); glint(2, 12, "J"); }
}

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = y * S + x;
        const c = g[k] || (g[k - 1] || g[k + 1] || g[k - S] || g[k + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = PAL[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene((((Math.floor(frame) + 13) % 48) + 48) % 48);
    flush();
    return canvas;
  };
})();
return crosswalk_button_8bit;
}
]);
