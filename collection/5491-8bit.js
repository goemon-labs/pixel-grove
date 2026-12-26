window.pixelBatch("5491-8bit",[
function(){
const honeypot_ant_8bit = (() => {
  // 蜜つぼアリ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", o: "#f47a24", y: "#ffd63c", Y: "#c8901a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph) * 0.8);
    const touch = (f + 12) % 24 < 14;
    const lean = touch ? 0 : 1;
    const thin = (x0, y0, x1, y1, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    };
    // 巣の天井
    rect(2, 2, 19, 2, "a");
    for (const x of [3, 9, 14, 19]) put(x, 4, "a");
    for (const x of [5, 11, 16]) { put(x, 2, "b"); put(x + 1, 3, "b"); }
    // 天井につかまる脚
    thin(8 + sw, 7, 5, 4, "a");
    thin(10 + sw, 7, 11, 4, "a");
    thin(13 + sw, 7, 18, 4, "a");
    // 琥珀色の蜜の腹
    ell(14 + sw, 12, 5.4, 5.4, "o");
    ell(13 + sw, 11, 3.6, 3.8, "y");
    for (let x = -4; x <= 4; x++) {
      put(14 + sw + x, 10 + (Math.abs(x) < 3 ? 1 : 0), "Y");
      put(14 + sw + x, 14 + (Math.abs(x) < 3 ? 1 : 0), "c");
    }
    put(11 + sw, 8, "W"); put(12 + sw, 8, "v"); put(11 + sw, 9, "v");
    // ぶら下がる蟻の胸と頭
    rect(7 + sw, 8, 2, 2, "c");
    ell(5 + sw, 9, 2, 2, "d");
    put(4 + sw, 9, "K");
    thin(3 + sw, 7, 2, 6, "a");
    thin(2, 7, 2, 10, "a");
    // 仲間の蟻
    const ox = -lean;
    ell(4, 18, 1.8, 1.8, "c");
    rect(6, 18, 2, 1, "b");
    ell(9 + ox, 16 + lean, 2, 1.8, "c");
    put(10 + ox, 15 + lean, "K");
    thin(9 + ox, 13 + lean, 8 + ox, 12 + lean, "a");
    thin(12 + ox, 15 + lean, 13 + ox, 17 + lean, "a");
    thin(3, 21, 4, 20, "a");
    thin(7, 20, 7, 21, "a");
    thin(9, 19, 11, 21, "a");
    if (touch) {
      put(8, 12, "y"); put(8, 13, "o");
      star(13, 20, f % 6 < 3 ? 1 : 0, "y");
    }
    const d = f % 24;
    if (d < 10) dot(17 + sw, 19 + Math.floor(d / 5), "o");
    if ((f + 8) % 24 < 8) star(19, 7, 1, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return honeypot_ant_8bit;
},
function(){
const silkie_chicken_8bit = (() => {
  // ふわ毛の烏骨鶏　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", d: "#d9973e", Y: "#c8901a", i: "#7cd0ff", M: "#56287a", n: "#c8d0e0", q: "#525a74", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const step = Math.sin(ph * 4);
    const bob = Math.abs(Math.cos(ph * 4)) > 0.7 ? 1 : 0;
    const nod = Math.round(Math.sin(ph * 4));
    const fl = Math.round(Math.sin(ph * 8) * 0.6);
    // 足
    const l = step > 0.4 ? 1 : 0, rr = step < -0.4 ? 1 : 0;
    line(10, 17, 10 - l, 20 - l, "q");
    rect(8 - l, 20 - l, 3, 1, "q");
    line(15, 17, 15 - rr, 20 - rr, "q");
    rect(13 - rr, 20 - rr, 3, 1, "q");
    // 尾と体
    ell(18, 10 + bob + fl, 2.2, 2.2, "W");
    ell(19, 13 + bob, 1.6, 1.8, "W");
    ell(13, 13 + bob, 5.6, 4.4, "W");
    put(7, 15 + bob, "W"); put(19, 8 + bob + fl, "W");
    for (const [x, y] of [[11, 14], [12, 15], [15, 12], [16, 13], [14, 16], [18, 12], [9, 16]]) put(x, y + bob, "n");
    // 首と頭
    const hx = 7 - nod, hy = 8 + bob;
    ell(hx + 2, hy + 3, 2.6, 3, "W");
    ell(hx, hy, 3.4, 3, "W");
    // 青黒い顔
    rect(hx - 2, hy, 4, 3, "Q");
    rect(hx - 1, hy - 1, 2, 1, "Q");
    put(hx - 1, hy, "K"); put(hx, hy, "W");
    put(hx + 1, hy + 2, "i");
    put(hx - 3, hy + 1, "d"); put(hx - 4, hy + 2, "d"); put(hx - 3, hy + 2, "Y");
    put(hx - 1, hy + 3, "M");
    // 丸い冠毛
    ell(hx + 1, hy - 4 + fl, 2.2, 1.8, "W");
    put(hx + 2, hy - 3 + fl, "n");
    for (let k = 0; k < 2; k++) {
      const q = (f + k * 24) % 48;
      dot(17 + k * 2 + (q % 16 < 8 ? 0 : 1), 2 + Math.floor(q / 12), "n");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return silkie_chicken_8bit;
},
function(){
const adobo_chicken_8bit = (() => {
  // 鶏の酢じょうゆ煮アドボ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", e: "#f0c070", y: "#ffd63c", g: "#3fae4a", G: "#1f6e3a", u: "#2a7ad8", U: "#17407a", i: "#7cd0ff", n: "#c8d0e0", N: "#8890a8", q: "#525a74", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    // 鉄鍋
    rect(1 + 1, 11, 2, 2, "q");
    rect(18, 11, 2, 2, "q");
    ell(11, 12, 8, 3.6, "N");
    rect(4, 13, 15, 2, "Q");
    rect(5, 15, 13, 2, "Q");
    rect(7, 17, 9, 1, "Q");
    ell(11, 12, 6.8, 2.6, "a");
    // 鶏肉
    const d = Math.round(Math.sin(ph * 2) * 0.6);
    ell(8, 11 - d, 2.6, 2, "b");
    put(7, 10 - d, "d"); put(8, 10 - d, "c");
    ell(14, 10 + d, 2.8, 2.2, "b");
    put(13, 9 + d, "d"); put(14, 9 + d, "c");
    line(16, 9 + d, 18, 7 + d, "v");
    put(18, 6 + d, "v"); put(19, 7 + d, "v");
    // ゆで卵と月桂葉
    ell(11, 13, 2.2, 1.6, "W");
    rect(11, 13, 2, 1, "y");
    put(5, 13, "g"); put(6, 12, "g"); put(7, 12, "G");
    put(12, 8, "g"); put(13, 7, "g");
    // 泡
    [[6, 14], [9, 13], [15, 12]].forEach(([x, y], i) => {
      const q = (f + i * 7) % 16;
      if (q < 6) put(x, y, "c");
      else if (q < 10) { put(x, y, "e"); put(x + 1, y, "c"); }
    });
    // 白飯の小鉢
    ell(16, 15.5, 4.2, 2.6, "K");
    ell(16, 15.5, 3.2, 1.8, "W");
    put(15, 15, "n"); put(17, 16, "n");
    rect(12, 17, 9, 1, "i");
    rect(13, 18, 7, 1, "u");
    rect(14, 19, 5, 1, "u");
    rect(15, 20, 3, 1, "U");
    // 湯気
    [[7, 0], [11, 16]].forEach(([x, off]) => {
      const q = (f + off) % 24;
      const y = 6 - Math.floor(q / 6);
      const w = q % 12 < 6 ? 0 : 1;
      dot(x + w, y, "N"); dot(x + 1 - w, y - 1, "n");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return adobo_chicken_8bit;
},
function(){
const asado_grill_8bit = (() => {
  // 炭火の大串焼きアサード　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", v: "#fff2d8", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", r: "#d92a35", o: "#f47a24", y: "#ffd63c", n: "#c8d0e0", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const burst = f % 24 >= 6 && f % 24 < 16 ? 1 : 0;
    // 鉄の十字串
    rect(11, 2, 2, 18, "N");
    rect(3, 4, 18, 1, "n");
    rect(3, 12, 18, 1, "n");
    // 骨付き肉
    art([
      "cbbbbbbbbbbbc",
      "bvvvvvbbvvvvb",
      "bcccbbbbbcccb",
      "bbvvvvbvvvvbb",
      "bbbccbbbccbbb",
      ".bvvvvbvvvvb.",
      ".cbbbb.bbbbc."
    ], 5, 5);
    put(11, 5, "n");
    if (f % 8 < 4) { put(8, 7, "d"); put(15, 9, "d"); }
    else { put(14, 7, "d"); put(7, 9, "d"); }
    // 炎
    [[6, 0], [11, 2], [16, 4]].forEach(([x, k]) => {
      const h = 2 + Math.round(Math.sin(ph * 4 + k * 2) * 0.6) + burst * (k === 2 ? 1 : 2);
      const s = Math.round(Math.sin(ph * 6 + k) * 0.7);
      rect(x - 1, 18, 3, 2, "r");
      line(x, 18, x + s, 18 - h, "o");
      put(x, 18, "y"); put(x, 19, "y");
    });
    // 薪と熾火
    for (let x = 3; x <= 19; x++) {
      const hot = (Math.floor(f / 3) + x) % 4;
      put(x, 20, hot === 0 ? "o" : hot === 2 ? "r" : "b");
    }
    // 脂の滴り
    [[8, 0], [15, 8]].forEach(([x, off]) => {
      const q = (f + off) % 16;
      if (q < 9) dot(x, 13 + Math.floor(q * q / 16), "y");
    });
    if (burst) { dot(2 + f % 2, 15, "o"); dot(20, 14 + f % 3, "y"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return asado_grill_8bit;
},
function(){
const shepherds_pie_8bit = (() => {
  // 羊飼いのポテトパイ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", v: "#fff2d8", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", r: "#d92a35", R: "#8e1830", p: "#ff8a9a", o: "#f47a24", y: "#ffd63c", Y: "#c8901a", n: "#c8d0e0", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = f % 48;
    const lift = t < 10 ? 0 : t < 22 ? (t - 10) / 12 : t < 36 ? 1 : 1 - (t - 36) / 12;
    const scooped = t >= 10 && t < 46;
    // 楕円の焼き皿
    rect(2, 14, 2, 2, "r");
    rect(19, 14, 2, 2, "R");
    ell(11, 14, 8.2, 4.4, "r");
    rect(5, 17, 13, 2, "r");
    rect(7, 19, 9, 1, "R");
    rect(5, 18, 2, 1, "p");
    // 波模様のマッシュ芋
    ell(11, 13, 6.8, 3, "y");
    for (let x = 5; x <= 17; x++) {
      put(x, 12 + (Math.floor(x / 2) % 2), "d");
      if (x > 6 && x < 16) put(x, 15 - (Math.floor((x + 1) / 2) % 2), "Y");
    }
    put(8, 11, "v"); put(9, 11, "v");
    if (scooped) {
      ell(14, 13, 3, 2, "b");
      put(13, 13, "c"); put(15, 14, "o"); put(15, 12, "c");
    }
    // 匙
    const sx = Math.round(14 + lift), sy = Math.round(12 - lift * 5);
    line(sx + 2, sy - 1, sx + 5, sy - 4, "n");
    rect(sx - 2, sy, 5, 2, "n");
    rect(sx - 1, sy + 2, 3, 1, "N");
    if (scooped) {
      rect(sx - 2, sy - 1, 4, 2, "b");
      rect(sx - 2, sy - 2, 4, 1, "y");
      put(sx - 1, sy, "c"); put(sx, sy - 1, "o");
    }
    [[6, 0], [10, 8]].forEach(([x, off]) => {
      const q = (f + off) % 24;
      const y = 8 - Math.floor(q / 5);
      const w = q % 12 < 6 ? 0 : 1;
      dot(x + w, y, "N"); dot(x + 1 - w, y - 1, "n"); dot(x + w, y - 2, "n");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return shepherds_pie_8bit;
},
function(){
const spanakopita_8bit = (() => {
  // 青菜の薄皮パイ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", c: "#b0682a", d: "#d9973e", e: "#f0c070", y: "#ffd63c", Y: "#c8901a", g: "#3fae4a", G: "#1f6e3a", n: "#c8d0e0", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    // 奥の三角
    for (let y = 4; y <= 13; y++) {
      const k = y - 4;
      line(Math.max(11, 16 - k), y, Math.min(20, 16 + Math.ceil(k * 0.6)), y, y > 10 ? "c" : "d");
    }
    put(16, 5, "y"); put(17, 8, "y"); put(19, 10, "e");
    // 手前の三角の焼き面
    for (let y = 7; y <= 13; y++) {
      const k = y - 7;
      line(Math.max(2, 8 - k), y, Math.min(17, 8 + Math.round(k * 1.5)), y, "d");
      put(Math.min(17, 8 + Math.round(k * 1.5)), y, "c");
    }
    for (const [x, y] of [[8, 8], [7, 9], [6, 11], [7, 11], [11, 11], [12, 11], [9, 13]]) put(x, y, "y");
    put(5, 13, "c"); put(10, 9, "e"); put(14, 13, "c");
    // 断面からのぞく青菜と白チーズ
    rect(2, 14, 17, 1, "y");
    art([
      "gGWWggGgWWWgGgWWg",
      "WWggGWWggGgWWggGg",
      "eeeeeeeeeeeeeeeee",
      "gWWgGGgWWggGWWgG",
      ".ggGWgggGWWggGg.",
      ".YYYYYYYYYYYYYY."
    ], 2, 15);
    // 断面右側の奥行き
    line(19, 14, 20, 14, "c"); line(19, 15, 20, 15, "G"); line(19, 16, 20, 16, "c"); line(19, 17, 19, 18, "Y");
    // 浮く皮片と落ちる皮片
    put(3, 7 - br, "d"); put(4, 6 - br, "y"); put(3, 6 - br, "d");
    [[1, 8, 0], [20, 4, 24]].forEach(([x, y, off]) => {
      const q = (f + off) % 48;
      if (q < 30) {
        const yy = y + Math.floor(q / 4);
        dot(x, yy, "d"); dot(x + (q % 8 < 4 ? 0 : (x < 10 ? 1 : -1)), yy + 1, "c");
      }
    });
    [[8, 0], [12, 12]].forEach(([x, off]) => {
      const q = (f + off) % 24;
      const y = 4 - Math.floor(q / 8);
      const w = q % 12 < 6 ? 0 : 1;
      dot(x + w, y, "N"); dot(x + 1 - w, y - 1, "n");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return spanakopita_8bit;
},
function(){
const oyaki_8bit = (() => {
  // 信州のおやき　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", v: "#fff2d8", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", g: "#3fae4a", l: "#9ade5a", m: "#8a48b8", n: "#c8d0e0", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const gap = Math.sin(ph) > 0.3 ? 1 : 0;
    // 割った左右の半分
    for (const side of [-1, 1]) {
      const cx = side < 0 ? 7 - gap : 15 + gap;
      ell(cx + side, 13, 3, 6.2, "d");
      ell(cx, 13, 3, 6, "v");
      ell(cx, 13.5, 2, 4.4, "b");
      put(cx + side * 4, 12, "c"); put(cx + side * 4, 14, "c"); put(cx + side * 3, 17, "c"); put(cx + side * 3, 9, "c");
      put(cx - 1, 11, "m"); put(cx, 11, "m"); put(cx + 1, 13, "g"); put(cx, 14, "g");
      put(cx - 1, 15, "m"); put(cx, 16, "l"); put(cx + 1, 16, "c"); put(cx, 12, "c");
    }
    // こぼれる具
    const d = f % 24;
    if (d < 16) put(11, 16 + Math.floor(d / 5), "g");
    put(10, 20, "b"); put(12, 20, "m");
    // ほくほくの湯気
    [[4, 0], [11, 8], [17, 16]].forEach(([x, off]) => {
      const q = (f + off) % 24;
      const y = 5 - Math.floor(q / 8);
      const w = q % 12 < 6 ? 0 : 1;
      dot(x + w, y, "N"); dot(x + 1 - w, y - 1, "n"); dot(x + w, y - 2, "n");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return oyaki_8bit;
},
function(){
const tres_leches_8bit = (() => {
  // 三種の乳のしみケーキ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", d: "#d9973e", e: "#f0c070", r: "#d92a35", p: "#ff8a9a", y: "#ffd63c", g: "#3fae4a", u: "#2a7ad8", i: "#7cd0ff", n: "#c8d0e0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f) {
    const pouring = f < 30;
    const soak = f < 30 ? Math.round(f / 30 * 3) : f < 40 ? 3 : Math.round((48 - f) / 3);
    // 乳の池と皿
    ell(11, 18, 9.2, 2.6, "u");
    ell(11, 17.5, 8, 2, "v");
    // しっとり生地
    rect(4, 12, 9, 6, "y");
    rect(13, 12, 4, 5, "d");
    for (const [x, y] of [[5, 13], [8, 14], [11, 13], [7, 16], [14, 14]]) put(x, y, "d");
    for (let k = 0; k < soak; k++) rect(4, 17 - k, 9, 1, k === 0 ? "v" : "e");
    // 白いクリーム
    rect(4, 10, 13, 2, "W");
    rect(5, 9, 10, 1, "W");
    put(5, 12, "W"); put(9, 12, "W"); put(12, 12, "W"); put(15, 12, "n");
    put(13, 11, "n"); put(14, 11, "n"); put(15, 10, "n");
    // 苺
    art([
      ".g.g.",
      "rgggr",
      "rprrr",
      ".rrr.",
      "..r.."
    ], 6, 4);
    // 乳差し
    const tip = pouring ? 0 : 1;
    art([
      "...WWii",
      ".iiiii.i",
      "uiiiiu.u",
      ".uiiiuu",
      "..uuu.."
    ], 12, 3 - tip);
    if (pouring) {
      line(12, 5, 12, 9, "W");
      put(11, 9, "W"); put(13, 9, "W");
      dot(12, 5 + f % 5, "i");
      if (f % 6 < 3) { dot(10, 8, "i"); dot(14, 8, "i"); }
    } else if (f < 40) {
      put(12, 5 + Math.floor((f - 30) / 2), "W");
    }
    const rp = Math.floor(f % 16 / 6);
    dot(17 + rp, 19, "i");
    dot(5 - rp, 18, "i");
    if (f % 24 < 8) star(3, 7, 1, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tres_leches_8bit;
},
function(){
const wanko_soba_8bit = (() => {
  // 積み重なるわんこそば　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", h: "#ffd0a8", d: "#d9973e", e: "#f0c070", r: "#d92a35", R: "#8e1830", p: "#ff8a9a", o: "#f47a24", g: "#3fae4a", l: "#9ade5a", u: "#2a7ad8", U: "#17407a", n: "#c8d0e0", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const t = f % 24;
    const wob = Math.sin(ph * 4);
    // 朱の椀の塔
    let top = 3;
    for (let i = 0; i < 5; i++) {
      const x = 3 + Math.round(wob * i * i * 0.07), y = 18 - i * 3;
      rect(x, y, 8, 1, "o");
      rect(x, y + 1, 8, 1, "r");
      rect(x + 1, y + 2, 6, 1, "R");
      put(x + 1, y + 1, "p");
      top = x;
    }
    rect(top + 1, 5, 6, 1, "e");
    put(top + 2, 5, "v"); put(top + 5, 5, "v"); put(top + 4, 5, "g");
    // 給仕の手と椀
    const sw = t < 8 ? 0 : t < 12 ? -1 : 0;
    line(20, 14, 17, 11, "u");
    line(20, 15, 16, 11, "u");
    line(20, 13, 18, 11, "U");
    art([
      "ooo....",
      "rrrooo.",
      ".rrrrr.",
      "..RRR.."
    ], 12 + sw, 7 - sw);
    rect(15 + sw, 11 - sw, 3, 2, "h");
    // 投げ入れるそば
    if (t < 8) {
      rect(13, 6, 3, 1, "e");
      put(14, 5, "v");
    } else if (t < 20) {
      const q = (t - 8) / 11;
      const x = Math.round(12 - 6 * q), y = Math.round(5 - Math.sin(q * Math.PI) * 2);
      rect(x, y, 3, 1, "e");
      put(x + 1, y - 1, "v"); put(x, y + 1, "d"); put(x + 2, y + 1, "d");
    } else {
      dot(top, 3, "e"); dot(top + 7, 3, "e");
    }
    // 薬味の小皿
    rect(12, 19, 8, 1, "W");
    rect(13, 20, 6, 1, "n");
    put(13, 18, "g"); put(14, 18, "l"); put(16, 18, "o"); put(18, 18, "v");
    if (Math.abs(wob) > 0.6) {
      const x = wob > 0 ? 1 : 13;
      dot(x, 9, "N"); dot(x, 10, "N");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return wanko_soba_8bit;
},
function(){
const marron_glace_8bit = (() => {
  // 艶やかなマロングラッセ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", e: "#f0c070", y: "#ffd63c", Y: "#c8901a", i: "#7cd0ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const open = Math.round((0.5 - 0.5 * Math.cos(ph)) * 2);
    const bob = Math.sin(ph * 2) > 0.5 ? -1 : 0;
    // 開く包み紙
    for (const s of [-1, 1]) {
      const bx = s < 0 ? 6 : 15;
      const tx = s < 0 ? 4 - open : 17 + open;
      for (let k = 0; k <= 3; k++) line(bx + s * k * 0.3, 16, tx - s * k, 8 + open + Math.floor(k / 2), k === 1 ? "W" : "i");
    }
    // 大粒の栗
    art([
      "......bb......",
      ".....bccb.....",
      "...bbcccbbb...",
      "..bcdcccccbb..",
      ".bcddcccccccb.",
      ".bcdccccccccbb",
      ".bccccccccccbb",
      ".bcccccccccbbb",
      "..beeeeeeeeeb.",
      "...beeeeeeeb.."
    ], 4, 5 + bob);
    put(7, 9 + bob, "W"); put(8, 8 + bob, "W"); put(7, 10 + bob, "v");
    put(14, 13 + bob, "e");
    // 金の紙カップ
    for (let y = 15; y <= 20; y++) {
      const in_ = Math.floor((y - 15) / 2);
      for (let x = 4 + in_; x <= 18 - in_; x++) put(x, y, x % 3 === 0 ? "y" : x % 3 === 1 ? "Y" : "d");
    }
    for (let x = 4; x <= 18; x += 2) put(x, 14, "y");
    const gx = 5 + Math.floor((f % 24) / 2);
    if (gx < 17) { put(gx, 17, "W"); put(gx + 1, 16, "v"); }
    // 星形のきらめき
    [[7, 8, 0], [16, 10, 16], [13, 5, 32]].forEach(([x, y, off]) => {
      const q = (f + off) % 48;
      if (q < 14) star(x, y, q < 3 ? 1 : q < 10 ? 2 : 1, "y");
    });
    if ((f + 8) % 24 < 10) star(3, 3, 1, "y");
    if ((f + 20) % 24 < 10) star(19, 4, 1, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return marron_glace_8bit;
}
]);
