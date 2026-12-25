window.pixelBatch("4431-8bit",[
function(){
const cave_temple_8bit = (() => {
  // 石窟寺院　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "6": "#161020", K: "#251728", W: "#ffffff", a: "#4a1c18", f: "#6e3022", g: "#4a2418", h: "#955530", i: "#bd7a44", j: "#e0a868", y: "#ead9bd", n: "#b8741a", p: "#ffd04a", q: "#fff29a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 2) % 8];
    // 岩壁
    const rows = [[8, 13], [6, 14], [5, 16], [4, 17], [3, 18], [3, 18], [3, 18]];
    for (let y = 2; y <= 19; y++) {
      const r = rows[y - 2] || [2, 19];
      span(y, r[0], r[1], "h");
      span(y, r[0], r[0] + 1, "i");
      span(y, r[1] - 1, r[1], "f");
    }
    for (const q of [[9, 2], [10, 3], [15, 4], [16, 5], [4, 7], [3, 11], [18, 10], [17, 14], [6, 4]]) put(q[0], q[1], "a");
    // 彫り込んだ正面と三角の破風
    for (let k = 0; k < 4; k++) {
      span(4 + k, 9 - k * 2, 12 + k * 2, "i");
      put(9 - k * 2, 4 + k, "j"); put(12 + k * 2, 4 + k, "j");
    }
    span(8, 3, 18, "j");
    for (let y = 9; y <= 18; y++) span(y, 4, 17, "g");
    for (let x = 5; x <= 16; x += 3) put(x, 8, "h");
    // 丸窓
    rect(10, 5, 2, 2, fl === 2 ? "q" : "p");
    // 柱
    for (const x of [4, 7, 13, 16]) {
      rect(x, 10, 2, 8, "i"); rect(x, 10, 1, 8, "j");
      span(9, x, x + 1, "j"); span(18, x, x + 1, "j");
    }
    // 入口の灯
    rect(9, 11, 4, 8, "6"); span(10, 10, 11, "6");
    rect(9, 16 - fl, 4, 3 + fl, "n");
    rect(10, 16 - fl, 2, 2 + fl, "p");
    put(10 + (fl & 1), 15 - fl, "p");
    put(10, 17, "q"); put(11, 17, "q");
    span(19, 3, 18, "j");
    // こぼれる砂
    for (const [sx, sy, off] of [[2, 10, 0], [19, 11, 20]]) {
      for (let k = 0; k < 8; k++) {
        const s = (f + off + k * 2) % 48;
        if (s < 24) dot(sx + (k % 3 === 0 ? (sx < 10 ? 1 : -1) : 0), sy + Math.floor(s * 8 / 24), k % 2 ? "q" : "y");
      }
      dot(sx, 19, "y"); dot(sx + (sx < 10 ? 1 : -1), 19, "y");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cave_temple_8bit;
},
function(){
const rear_cart_rickshaw_8bit = (() => {
  // リヤカー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "7": "#2c2438", "8": "#463c56", K: "#251728", W: "#ffffff", t: "#949db8", u: "#c6cee0", G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a", Z: "#fffaf0", x: "#cdb79a", d: "#ec3d3c", c: "#d02432" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const hop = k => -Math.round(Math.abs(Math.sin(ph * 4 + k * 1.3)) * 0.9);
    // 奥の車輪
    ell(13, 15, 3.4, 3.4, "8");
    // 野菜
    const h0 = hop(0), h1 = hop(1), h2 = hop(2);
    art(["LL..", "IIL.", ".IIH", "LLII", ".IH."], 2, 5 + h0);
    span(8 + h0, 6, 13, "Z"); span(9 + h0, 6, 14, "Z"); span(10 + h0, 7, 12, "x");
    art([".JJJ.", "JLJJI", "JJLJI", "IJJII"], 12, 5 + h1);
    art(["..I", ".dd", "ddc", "dcc"], 7, 4 + h2);
    // 緑の荷台
    for (let y = 11; y <= 14; y++) span(y, 2 + (y > 12 ? 1 : 0), 15, "I");
    span(11, 2, 15, "L"); span(12, 2, 15, "J"); span(14, 3, 15, "H");
    for (const x of [6, 10, 13]) rect(x, 13, 1, 2, "G");
    // 引き手の枠と支え脚
    line(15, 13, 17, 12, "u"); line(17, 12, 18, 10, "u");
    span(10, 17, 19, "t");
    rect(17, 13, 1, 6, "t"); span(19, 16, 18, "8");
    // 手前の車輪
    const cx = 7, cy = 15.5;
    for (let y = 12; y <= 19; y++) {
      for (let x = 3; x <= 11; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 4.2) put(x, y, d > 3.1 ? "7" : d > 2.2 ? "u" : "8");
      }
    }
    const spin = ph * 3;
    for (let k = 0; k < 4; k++) {
      const a = spin + k * TAU / 4;
      line(cx, cy, cx + Math.cos(a) * 2.4, cy + Math.sin(a) * 2.4, "t");
    }
    put(cx, cy, "u"); put(cx, cy + 1, "u");
    if (f % 6 < 3) { dot(2, 19, "t"); dot(1, 18, "u"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return rear_cart_rickshaw_8bit;
},
function(){
const ice_cream_van_8bit = (() => {
  // アイス移動販売車　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "4": "#5fe0c4", "7": "#2c2438", "8": "#463c56", K: "#251728", W: "#ffffff", t: "#949db8", u: "#c6cee0", T: "#ffd0dc", R: "#ec6e9c", Q: "#c4487c", z: "#fbf0d8", y: "#ead9bd", d: "#ec3d3c", E: "#62b4ee", F: "#b8e6ff", o: "#e8a52a", n: "#b8741a", p: "#ffd04a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = -Math.round(Math.abs(Math.sin(ph * 3)) * 0.8);
    const sw = Math.sin(ph * 2);
    const s1 = Math.round(sw * 0.6), s2 = Math.round(sw * 1.4);
    // 屋根のソフトクリーム
    span(8 + bob, 7, 11, "o"); put(8, 8 + bob, "n"); put(10, 8 + bob, "n");
    span(7 + bob, 6, 12, "z"); span(6 + bob, 7, 11, "W");
    span(5 + bob, 7 + s1, 11 + s1, "y"); span(4 + bob, 8 + s1, 10 + s1, "W");
    span(3 + bob, 8 + s2, 10 + s2, "z"); put(10 + s2, 2 + bob, "W");
    put(8, 7 + bob, "d"); put(10, 6 + bob, "4"); put(9 + s1, 4 + bob, "R");
    // 車体
    span(9 + bob, 3, 14, "T");
    for (let y = 10; y <= 13; y++) span(y + bob, 2, y < 12 ? 15 + (y - 10) : 19, "z");
    span(12 + bob, 17, 19, "z");
    span(14 + bob, 2, 19, "R"); span(15 + bob, 2, 19, "R"); span(16 + bob, 2, 19, "Q");
    for (let x = 3; x <= 18; x += 3) put(x, 14 + bob, "T");
    // 運転席の窓と販売窓
    art(["EE.", "EFE", "FEEE"], 14, 10 + bob);
    rect(4, 12 + bob, 9, 2, "8");
    put(5, 13 + bob, "W"); put(8, 13 + bob, "T"); put(11, 13 + bob, "4");
    for (let x = 3; x <= 13; x++) {
      const c = Math.floor((x - 3) / 2) % 2 ? "W" : "d";
      put(x, 10 + bob, c); put(x, 11 + bob, c);
    }
    put(19, 14 + bob, "p");
    // 車輪
    for (const x of [4, 14]) {
      art([".77.", "7777", "7777", ".77."], x, 16);
      const k = Math.floor(f / 2) % 4;
      put(x + [1, 2, 2, 1][k], 17 + [0, 0, 1, 1][k], "u");
    }
    if (f % 24 < 8) spark(17, 4, "p");
    if ((f + 12) % 24 < 8) spark(3, 5, "R");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ice_cream_van_8bit;
},
function(){
const threshing_comb_8bit = (() => {
  // 千歯こき　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", s: "#646c8c", t: "#949db8", u: "#c6cee0", n: "#b8741a", o: "#e8a52a", p: "#ffd04a", q: "#fff29a", F: "#b8e6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = (1 - Math.cos(ph * 2)) / 2;
    const dx = Math.round(pull * 3) - 1, dy = Math.round(pull * 2) - 1;
    // 稲束（穂先は歯の向こう）
    const bx = 12 + dx, by = 6 + dy;
    for (const [ox, oy] of [[-9, -1], [-8, 2], [-6, 4]]) {
      line(bx, by, bx + ox, by + oy, "n");
      for (let k = 0; k < 3; k++) {
        const x = bx + Math.round(ox * (1 - k * 0.18)), y = by + Math.round(oy * (1 - k * 0.18));
        put(x, y, k % 2 ? "q" : "p"); put(x, y + 1, "o");
      }
    }
    line(bx, by, bx + 5, by - 4, "p");
    line(bx, by + 1, bx + 6, by - 3, "o");
    line(bx, by - 1, bx + 4, by - 4, "q");
    put(bx + 1, by - 1, "h"); put(bx + 2, by, "h"); put(bx + 2, by + 1, "h");
    // 鉄の歯
    for (let x = 5; x <= 15; x += 2) {
      rect(x, 9, 1, 4, "s");
      put(x, 8, "u"); put(x, 9, "u");
    }
    // 木の台
    span(13, 3, 17, "j"); span(14, 3, 17, "h");
    put(4, 14, "u"); put(16, 14, "u");
    for (const d of [0, 1]) {
      line(5 + d, 15, 2 + d, 19, "i");
      line(14 + d, 15, 17 + d, 19, "g");
    }
    span(17, 5, 15, "h");
    // 落ちた籾の山
    span(19, 7, 13, "o"); span(18, 9, 11, "p"); put(10, 19, "q");
    // ぱらぱら落ちる粒
    for (let k = 0; k < 5; k++) {
      const s = (f + k * 5) % 24;
      if (s < 16) dot(6 + (k * 7) % 10, 15 + Math.floor(s / 4), k % 2 ? "q" : "p");
    }
    if (pull > 0.85) spark(4, 3, "F");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return threshing_comb_8bit;
},
function(){
const egg_slicer_8bit = (() => {
  // ゆで卵スライサー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", Z: "#fffaf0", y: "#ead9bd", x: "#cdb79a", p: "#ffd04a", o: "#e8a52a", F: "#b8e6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ease = k => k * k * (3 - 2 * k);
    let lift, open;
    if (f < 10) { lift = 1 - ease(f / 10); open = 0; }
    else if (f < 16) { lift = 0; open = 0; }
    else if (f < 28) { lift = ease((f - 16) / 12); open = lift; }
    else if (f < 36) { lift = 1; open = 1; }
    else { lift = 1; open = 1 - ease((f - 36) / 11); }
    // 受け台
    ell(10.5, 17, 9, 2.6, "t");
    ell(10.5, 15.6, 9, 2.6, "v");
    ell(10.5, 15.6, 6.5, 1.4, "u");
    rect(2, 12, 2, 4, "t");
    if (open < 0.1) {
      ell(10.5, 12, 5.6, 4, "y");
      ell(10, 11.4, 4.8, 3.2, "Z");
      if (f >= 10 && f < 18) for (let x = 7; x <= 15; x += 2) line(x, 9, x, 15, "x");
    } else {
      // 輪切りが扇に開く
      for (const k of [0, 4, 1, 3, 2]) {
        const x = Math.round(10 + (k - 2) * (1.7 + open * 1.9));
        const top = k === 2 ? 9 : k === 0 || k === 4 ? 11 : 10;
        rect(x, top, 2, 15 - top + 1, "Z");
        rect(x - 1, top + 1, 1, 15 - top - 1, "x");
        if (k > 0 && k < 4) { rect(x, top + 2, 2, 2, "p"); put(x + 1, top + 3, "o"); }
      }
    }
    // 鋼線の枠
    const rise = lift * 8;
    const ax = 3, ay = 13, bx = 5, by = 9;
    for (let k = 1; k <= 4; k++) {
      const u = 0.1 + k * 0.19;
      const x = ax + (19 - ax) * u, y = ay - rise * u;
      line(x, y, x + 2 - u, y - 4 + u, "s");
    }
    line(bx, by, 19, by - rise, "t");
    line(ax, ay, 19, ay - rise, "u");
    line(19, by - rise, 19, ay - rise, "u");
    line(ax, ay, bx, by, "t");
    if (f < 8 || (f > 27 && f < 36)) spark(12, Math.round(13 - rise * 0.56) - 1, "F");
    if (f >= 10 && f < 16) { spark(4, 6, "p"); spark(17, 7, "p"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return egg_slicer_8bit;
},
function(){
const cobbler_shoe_last_8bit = (() => {
  // 靴の木型と金槌　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "7": "#2c2438", "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", f: "#4a2418", g: "#6e3a22", h: "#955530", i: "#bd7a44", j: "#e0a868", A: "#ffd6ae", y: "#ead9bd", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", p: "#ffd04a", F: "#b8e6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const c = f % 16;
    const lift = [0, 0, 1, 2, 3, 3, 4, 4, 4, 4, 4, 3, 3, 2, 2, 1][c];
    const j = c < 2 ? 1 : 0;
    // 鉄の台
    rect(10, 15, 3, 3, "8"); put(10, 16, "9"); put(10, 17, "9");
    span(18, 7, 15, "9"); span(19, 5, 17, "8");
    // 木型の首
    rect(10, 13 + j, 4, 2, "i");
    // 甲革
    span(11 + j, 2, 16, "h"); span(12 + j, 2, 16, "h"); span(13 + j, 3, 15, "g"); span(14 + j, 3, 7, "g");
    span(12 + j, 2, 4, "i");
    for (let x = 7; x <= 11; x += 2) { put(x, 11 + j, "y"); put(x + 1, 12 + j, "y"); }
    // 靴底とかかと
    span(9 + j, 2, 17, "A"); span(10 + j, 2, 17, "j");
    span(8 + j, 11, 17, "i");
    for (const x of [3, 6, 9]) put(x, 9 + j, "s");
    put(12, 8 + j, "v"); put(15, 8 + j, "v");
    // 金槌
    const hy = 4 - lift + j;
    line(14, hy + 1, 19, 6, "i");
    line(14, hy + 2, 19, 7, "h");
    rect(11, hy, 3, 4, "s");
    rect(11, hy, 1, 4, "u");
    span(hy, 11, 13, "v");
    span(hy + 3, 11, 13, "t");
    if (c < 2) { spark(8, 6, "p"); spark(18, 5, "p"); }
    if (c > 4 && c < 11) spark([4, 8, 18][Math.floor(f / 16)], [6, 5, 13][Math.floor(f / 16)], "F");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cobbler_shoe_last_8bit;
},
function(){
const glowing_moss_8bit = (() => {
  // ヒカリゴケ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "1": "#0e4a56", "4": "#5fe0c4", "5": "#c4fff0", "6": "#161020", "7": "#2c2438", "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", g: "#6e3a22", f: "#4a2418", G: "#12463a", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lv = k => Math.sin(ph * (1 + k % 2) + k * 2.399);
    const sh = Math.sin(ph);
    // 岩穴
    const rows = [[8, 13], [6, 15], [5, 16], [4, 17], [3, 18], [3, 18]];
    for (let y = 2; y <= 17; y++) {
      const r = rows[y - 2] || [2, 19];
      span(y, r[0], r[1], "8");
      span(y, r[0], r[0] + 1, "9");
      span(y, r[1] - 2, r[1], "7");
    }
    for (const q of [[8, 3], [9, 3], [13, 4], [5, 8], [4, 13], [17, 9], [16, 6]]) put(q[0], q[1], "7");
    ell(10.5, 13, 6.2 + sh * 0.3, 8, "6");
    ell(10.5, 15, 3.8 + sh * 0.5, 4, "1");
    put(8, 6 + Math.round(sh * 0.5), "7"); put(8, 5, "7"); put(13, 5, "7"); put(13, 6, "7"); put(13, 7 - Math.round(sh * 0.5), "7");
    // 土
    span(17, 2, 19, "g"); span(18, 2, 19, "g"); span(19, 2, 19, "f");
    // 苔の塊
    const moss = [[4, 16, 2.4, 1.6], [9, 17.5, 3, 1.6], [13, 15.6, 3, 1.8], [17, 17, 2.4, 1.6], [3, 9, 1, 2], [18, 12, 1, 2]];
    moss.forEach(([x, y, rx, ry], k) => {
      ell(x, y, rx, ry, lv(k) > 0.3 ? "J" : "I");
      for (let n = 0; n < 3; n++) {
        const v = lv(n + k * 3);
        put(x + (n - 1) * Math.min(rx, 1.6), y - (n % 2) * (ry > 1.5 ? 1 : 0), v > 0.55 ? "5" : v > -0.2 ? "L" : "H");
      }
    });
    // 漂う光の粒
    for (let k = 0; k < 5; k++) {
      const s = (f + k * 21) % 48;
      if (s >= 26) continue;
      const x = 7 + (k * 7) % 9, y = 13 - (k * 3) % 7 - Math.floor(s / 9);
      if (s > 9 && s < 17) spark(x, y, "4"); else dot(x, y, "4");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return glowing_moss_8bit;
},
function(){
const titan_arum_8bit = (() => {
  // ショクダイオオコンニャク　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", H: "#1d6b46", I: "#2f9a52", J: "#62c45a", L: "#b5e87a", q: "#fff29a", f: "#4a2418", g: "#6e3a22", h: "#955530", S: "#ff9dba", R: "#ec6e9c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const o = Math.round((1 - Math.cos(ph)) / 2);
    // 土と太い茎
    span(18, 6, 15, "h"); span(19, 4, 17, "g");
    rect(9, 15, 4, 4, "I"); rect(9, 15, 1, 4, "J"); put(11, 17, "L");
    // 苞の奥側（深紅のひだ）
    const tips = [2 - o, 5, 8, 13, 16, 19 + o];
    for (const x of tips) { put(x, x < 4 || x > 17 ? 8 - o : 7 - o, "d"); }
    for (let y = 8 - o; y <= 13; y++) {
      const e = y < 10 ? 0 : y - 9;
      for (let x = 2 - o + e; x <= 19 + o - e; x++) put(x, y, y === 8 - o ? "d" : x % 3 === 0 ? "a" : x % 3 === 1 ? "b" : "c");
    }
    // 中央の太い棒
    for (let y = 2; y <= 13; y++) {
      const x0 = y < 4 ? 11 : y < 8 ? 10 : 9, x1 = y < 4 ? 11 : 12;
      span(y, x0, x1, y % 4 === 0 ? "I" : "J");
      put(x0, y, "q");
      if (y >= 4) put(x0 + 1, y, "L");
    }
    // 苞の手前側
    const wid = [[2 - o, 3], [2, 6], [3, 18], [4, 17], [6, 15]];
    put(2 - o, 10 - o, "c"); put(19 + o, 10 - o, "c");
    span(11, 2, 5, "c"); span(11, 16, 19, "c"); span(12, 5, 8, "c"); span(12, 13, 16, "c"); span(13, 8, 13, "c");
    for (let y = 12; y <= 16; y++) {
      const e = [0, 0, 1, 2, 4][y - 12];
      for (let x = 3 + e; x <= 18 - e; x++) {
        if (y === 12 && x > 4 && x < 17) continue;
        if (y === 13 && x > 7 && x < 14) continue;
        put(x, y, x % 3 === 0 ? "H" : x < 8 ? "L" : x < 13 ? "J" : "I");
      }
    }
    // 立ちのぼる熱気
    for (let k = 0; k < 4; k++) {
      const s = ((f + k * 12) % 48) / 48;
      if (s >= 0.8) continue;
      const x = [5, 15, 3, 17][k], y = Math.round(5 - s * 5);
      const wob = Math.floor(f / 4 + k) % 2;
      dot(x + wob, y, "S"); dot(x + 1 - wob, y + 1, "S"); dot(x + wob, y + 2, "R");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return titan_arum_8bit;
},
function(){
const dental_drill_8bit = (() => {
  // 歯科用ドリル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", C: "#2b4aa6", D: "#3a7bd5", E: "#62b4ee", F: "#b8e6ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const hum = Math.round(Math.sin(ph * 4) * 0.6);
    // 青いコード
    const pts = [[17, 13], [19, 16], [17, 18], [13, 18], [10, 16], [7, 16], [3, 19]];
    for (let k = 1; k < pts.length; k++) {
      line(pts[k - 1][0], pts[k - 1][1], pts[k][0], pts[k][1], "D");
      line(pts[k - 1][0], pts[k - 1][1] + 1, pts[k][0], pts[k][1] + 1, "C");
    }
    for (const off of [0, 24]) {
      const i = Math.floor(((f + off) % 48) / 8);
      dot(pts[i][0], pts[i][1], "F");
    }
    // 持ち手
    for (let k = 0; k <= 8; k++) {
      const x = 8 + k, y = 4 + k + hum;
      put(x, y, "v"); put(x + 1, y, "u"); put(x, y + 1, "u"); put(x + 1, y + 1, "t"); put(x, y + 2, "s"); put(x - 1, y + 1, "t");
    }
    for (const k of [3, 5]) { put(8 + k, 5 + k + hum, "s"); put(7 + k, 6 + k + hum, "s"); }
    rect(16, 13 + hum, 3, 2, "s");
    // 頭部
    ell(5.5, 4.5 + hum, 2.8, 2.8, "u");
    rect(4, 3 + hum, 2, 2, "v");
    span(5 + hum, 7, 8, "t"); span(6 + hum, 7, 8, "s");
    rect(4, 7 + hum, 3, 2, "t"); rect(5, 9 + hum, 1, 2, "s");
    // 回転刃
    for (let y = 11; y <= 13; y++) {
      for (let x = 4; x <= 6; x++) put(x, y + hum, (x + y + f) % 3 === 0 ? "v" : (x + y + f) % 3 === 1 ? "u" : "s");
    }
    // 水の霧としぶき
    for (let k = 0; k < 8; k++) {
      const s = ((f + k * 5) % 16) / 16;
      const a = 0.2 + (k / 7) * 2.7;
      const r = 2.4 + s * 3;
      dot(5 + Math.cos(a) * r, 13 + Math.sin(a) * r * 0.6 + s * s * 1.5, s < 0.5 ? "E" : "D");
    }
    if (f % 24 < 8) spark(14, 5, "F");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return dental_drill_8bit;
},
function(){
const trial_lens_frame_8bit = (() => {
  // 検眼用メガネ枠　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { "3": "#22b0a4", "4": "#5fe0c4", "7": "#2c2438", "8": "#463c56", "9": "#665a78", K: "#251728", W: "#ffffff", s: "#646c8c", t: "#949db8", u: "#c6cee0", v: "#eef2fa", E: "#62b4ee", F: "#b8e6ff", R: "#ec6e9c", S: "#ff9dba", p: "#ffd04a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 行ごとの左右端を指定して塗る
  function span(y, x0, x1, c) {
    for (let x = x0; x <= x1; x++) put(x, y, c);
  }
  // 輪郭の後に載せる光の粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, c) {
    dot(x, y, "W"); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const by = Math.round(Math.sin(ph));
    const tint = [["E", "F"], ["R", "S"], ["3", "4"]];
    const stage = Math.floor(f / 16);
    // つる
    for (const [a, b, c] of [[2, 2, 5], [19, 19, 16]]) {
      line(a, 10 + by, b, 6 + by, "8");
      line(b, 6 + by, c, 3 + by, "9");
    }
    // 橋と上のつまみ
    line(7, 8 + by, 9, 7 + by, "u"); line(12, 7 + by, 14, 8 + by, "u"); span(7 + by, 9, 12, "u");
    rect(10, 5 + by, 2, 2, "t");
    span(4 + by, 9, 12, "8"); span(3 + by, 10, 11, "9");
    for (const side of [0, 1]) {
      const cx = side ? 15.5 : 5.5, cy = 12.5 + by;
      ell(cx, cy, 4.6, 4.6, "t");
      ell(cx, cy, 3.6, 3.6, "7");
      const col = tint[(stage + side) % 3];
      ell(cx, cy, 2.6, 2.6, col[0]);
      // 回る反射とつまみ
      const k = Math.floor(f / 4) % 4;
      const m = side ? (4 - k) % 4 : k;
      put(cx - 0.5 + [-1, 1, 1, -1][m], cy - 0.5 + [-1, -1, 1, 1][m], "W");
      put(cx - 0.5 + [-1, 1, 1, -1][m] + (m < 2 ? 1 : 0), cy - 0.5 + [-1, -1, 1, 1][m], col[1]);
      const a = ph * (side ? -1 : 1) - Math.PI / 2;
      put(cx + Math.cos(a) * 3.9, cy + Math.sin(a) * 3.9, "p");
      // 下のねじ
      span(18 + by, side ? 15 : 5, side ? 16 : 6, "u");
    }
    if (f % 16 < 6) { spark(3, 8 + by, "F"); spark(13, 8 + by, "F"); }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return trial_lens_frame_8bit;
}
]);
