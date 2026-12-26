window.pixelBatch("5511-8bit",[
function(){
const dolma_8bit = (() => {
  // ぶどう葉の包み煮ドルマ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function art(x, y, rows, map, flip = false, draw = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") draw(x + (flip ? row.length - 1 - i : i), y + j, map[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
// 皿
ell(10.5, 13, 8.6, 6.4, "#dce4f0");
ell(10.5, 12.6, 7.4, 5.2, "#f8fbff");
for (const [x, y] of [[3, 15], [6, 18], [10, 19], [15, 18], [18, 15], [19, 12]]) put(x, y, "#3c6cc0");
const roll = (x, y, n) => {
  art(x, y, [
    "..KKK",
    ".KLGK",
    "KLGdK",
    "KGdK.",
    "KwdK.",
    "KKK.."
  ], { K: K, G: "#2f6a2e", L: "#82bc50", d: "#1e4a26", w: "#fff4d0" });
  const k = (t + n * 7) % 24;
  if (k < 8) put(x + 3 - (k >> 2), y + 1 + (k >> 2), "#d4f8a0");
};
roll(3, 7, 0); roll(8, 6, 1); roll(13, 7, 2);
roll(6, 10, 3); roll(12, 10, 4);
// レモン輪
ell(7, 16.5, 3.2, 2, "#f0c420");
ell(7, 16.5, 2, 1, "#fff598");
put(7, 16, "#ffffff"); put(7, 17, "#ffffff");
// 白いソース
ell(14.5, 16.5, 3, 2, "#4c90d4");
ell(14.5, 16, 2, 1, "#ffffff");
put(14, 16, "#4a8c38");
// じゅわりと光る汁と湯気
const p = (1 - Math.cos(t * TAU / 48)) / 2;
put(11, 15 + Math.floor(p * 3), "#a0c838");
for (let k = 0; k < 4; k++) {
  dot(7 + Math.round(Math.sin(k * 1.4 + t * TAU / 24) * 0.7), 5 - k, "#b8b4d0");
  dot(13 + Math.round(Math.sin(k * 1.4 + 2 + t * TAU / 24) * 0.7), 4 - k, "#b8b4d0");
}
if (t % 24 < 12) { dot(2, 5, "#eaac2c"); dot(19, 5, "#eaac2c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dolma_8bit;
},
function(){
const soymilk_maker_8bit = (() => {
  // 家庭用の豆乳メーカー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const a = t * TAU / 16;
const milk = t < 28 ? t / 28 : t < 40 ? 1 : 1 - (t - 40) / 8;
// 取っ手
rect(16, 9, 4, 2, "#dae0ee");
rect(18, 11, 2, 4, "#dae0ee");
rect(16, 14, 3, 2, "#b4bcd4");
// 台座
rect(4, 16, 13, 4, "#dae0ee");
rect(4, 16, 13, 1, "#8a90ae");
rect(5, 17, 1, 2, "#ffffff");
rect(9, 18, 3, 1, "#2c3048");
put(9, 18, t % 8 < 4 ? "#60ff90" : "#30a860");
put(11, 18, "#ffb040");
// 透明な容器
for (let y = 8; y <= 15; y++) {
  for (let x = 5; x <= 15; x++) {
    const swirl = Math.sin(Math.hypot(x - 10, (y - 12) * 1.4) * 1.6 - a * 2 + Math.atan2(y - 12, x - 10) * 2);
    const th = ((x * 7 + y * 13) % 16) / 16;
    put(x, y, y < 9 ? "#e0f0fc" : th < milk ? (swirl > 0.4 ? "#ffffff" : "#e4d8bc") : swirl > 0.4 ? "#bce4f8" : "#6cacd8");
  }
}
const count = Math.round(6 * (1 - milk));
for (let i = 0; i < count; i++) {
  const q = a * 1.5 + i * 2.4, r = 2 + (i % 3);
  put(10 + Math.cos(q) * r, 12 + Math.sin(q) * r * 0.6, i % 2 ? "#d49a38" : "#a86c20");
}
// 刃
const w = Math.round(Math.abs(Math.cos(t * TAU / 8)) * 2);
rect(10 - w, 15, w * 2 + 1, 1, "#2c3048");
rect(6, 9, 1, 5, "#ffffff");
// ふた
rect(4, 5, 13, 3, "#f6f8fc");
rect(5, 7, 11, 1, "#4ac890");
rect(8, 3, 5, 2, "#444a68");
// 湯気
for (let i = 0; i < 2; i++) {
  const k = ((t + i * 24) % 48) / 48;
  const x = (i ? 15 : 5) + Math.sin(k * TAU) * 0.8, y = 3.5 - k * 2.5;
  dot(x, y, "#b4bcd4");
  if (k < 0.6) { dot(x + 1, y, "#dae0ee"); dot(x, y - 1, "#dae0ee"); }
}
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return soymilk_maker_8bit;
},
function(){
const pencil_cap_8bit = (() => {
  // 金属の鉛筆キャップ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const ease = (k) => k * k * (3 - 2 * k);
let off = 0;
if (t < 8) off = -6;
else if (t < 16) off = -6 * (1 - ease((t - 8) / 8));
else if (t >= 36) off = -6 * ease((t - 36) / 12);
off = Math.round(off);
// 短い緑の鉛筆
poly([[8, 13], [10, 8], [12, 8], [14, 13]], (x) => (x < 11 ? "#f4c488" : "#d89c60"));
rect(10, 8, 2, 2, "#443e58");
rect(8, 13, 6, 7, "#28884a");
rect(8, 13, 2, 7, "#48b05c");
rect(13, 13, 1, 7, "#18603c");
rect(8, 18, 6, 1, "#ffd85a");
// 銀の筒形キャップ
const y = 8 + off;
const flex = t >= 14 && t < 19 ? 1 : 0;
rect(8, y, 6, 1, "#d0daea");
rect(7 - flex, y + 1, 8 + flex * 2, 8, "#a4aec8");
rect(7 - flex, y + 8, 8 + flex * 2, 1, "#d0daea");
rect(8, y + 1, 2, 7, "#f4f8ff");
rect(13, y + 1, 2, 7, "#747e9c");
rect(7, y + 3, 8, 1, "#747e9c");
rect(11, y + 5, t >= 14 && t < 24 ? 2 : 1, 4, K);
// 走る光
if (t >= 18 && t < 34) {
  const k = Math.floor((t - 18) / 2);
  for (let j = 1; j < 8; j++) {
    const x = 7 + k - (j >> 2);
    if (x >= 7 && x <= 14) put(x, y + j, "#ffffff");
  }
}
if (t >= 15 && t < 22) for (const x of [3, 18]) { dot(x, 13, "#eaac2c"); dot(x + (x < 11 ? -1 : 1), 11, "#eaac2c"); dot(x + (x < 11 ? -1 : 1), 15, "#eaac2c"); }
if (t % 24 < 12) { dot(3, 4, "#eaac2c"); dot(17, 9, "#eaac2c"); }
else { dot(4, 6, "#ffd85a"); dot(18, 7, "#ffd85a"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pencil_cap_8bit;
},
function(){
const bike_share_dock_8bit = (() => {
  // 共有自転車の貸出ポート　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function art(x, y, rows, map, flip = false, draw = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") draw(x + (flip ? row.length - 1 - i : i), y + j, map[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const ease = (k) => k * k * (3 - 2 * k);
let move = 0;
if (t >= 12 && t < 26) move = ease((t - 12) / 14);
else if (t >= 26 && t < 34) move = 1;
else if (t >= 34 && t < 46) move = 1 - ease((t - 34) / 12);
const dx = Math.round(move * 2);
const open = t >= 8 && t < 46;
const rows = [
  "...kk....kk..",
  "....t....t.yy",
  "....tttttt.yy",
  ".ww.t...tt...",
  "wttttt.wtwtw.",
  "w..wtttt.w..w",
  "w..w.....w..w",
  ".ww.......ww."
];
const map = { k: "#251728", t: "#1cacb4", y: "#f4a030", w: "#3c3450" };
const post = (y, lit) => {
  rect(2, y, 2, 8, "#8a94b4");
  put(2, y + 1, lit ? "#48ff78" : "#ff4a48");
  put(3, y + 1, lit ? "#48ff78" : "#ff4a48");
  rect(4, y + 5, 1, 1, "#5c6486");
};
post(3, false);
post(12, open);
art(6, 2, rows, map, false, dot);
art(5 + dx, 11, rows, map, false, dot);
if (t >= 8 && t < 16) { dot(2, 10, "#20c060"); dot(5, 12, "#20c060"); }
if (t >= 14 && t < 26) { dot(4 + dx, 14, "#8a94b4"); dot(4 + dx, 17, "#8a94b4"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bike_share_dock_8bit;
},
function(){
const catoblepas_8bit = (() => {
  // うつむく重頭獣カトブレパス　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, draw = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) draw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const step = (a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const lift = step(6, 20) * (1 - step(36, 47));
const br = Math.round((1 + Math.sin(t * TAU / 24)) / 2);
const hide = "#765a80", mid = "#584264", dark = "#3c2c48", mane = "#2c1c34", horn = "#ecdcb4";
const hx = 14, hy = Math.round(15 - lift * 6);
// 尾と脚
const sw = Math.round(Math.sin(t * TAU / 24) * 0.6);
line(3, 9, 2, 13, mid);
rect(2 + sw, 14, 2, 3, mane);
for (const x of [5, 10]) rect(x, 13, 2, 7, dark);
ell(7.5, 10.5 - br * 0.5, 5.5, 4.2 + br * 0.4, (x, y, nx, ny) => (ny < -0.45 ? hide : ny > 0.55 ? dark : mid));
for (const x of [3, 8]) { rect(x, 13, 2, 6, hide); rect(x, 19, 2, 1, "#8a6c58"); }
for (let x = 5; x <= 11; x += 2) put(x, 6 - br, mane);
// 首
line(11, 9, hx, hy - 1, mid);
line(11, 10, hx - 1, hy, mid);
line(11, 11, hx - 1, hy + 1, mid);
// 角と頭
line(hx - 2, hy - 3, hx - 3, hy - 5, horn);
line(hx + 3, hy - 3, hx + 4, hy - 5, horn);
rect(hx - 3, hy - 3, 1, 7, K);
rect(hx - 2, hy + 3, 3, 1, K);
rect(hx - 2, hy - 2, 6, 5, hide);
rect(hx + 1, hy + 1, 5, 3, "#cca0a4");
put(hx + 2, hy + 2, K); put(hx + 4, hy + 2, K);
put(hx + 2, hy, "#ffd830"); put(hx + 4, hy, "#ffd830");
// ぼさぼさ前髪
rect(hx - 2, hy - 3, 6, 2, mane);
const j = (t >> 2) % 2;
for (const [x, n] of [[-2, 3], [-1, 1], [0, 2], [1, 1], [3, 2]]) rect(hx + x, hy - 1, 1, n - (x % 2 ? 0 : j), mane);
// 紫の鼻息
if (t >= 18 && t < 40) {
  for (let i = 0; i < 2; i++) {
    const k = (t - 18 - i * 6) / 15;
    if (k < 0 || k > 1) continue;
    const x = 17 + k * 2 - i, y = hy + 5 + k * 4;
    dot(x, y, "#e4a8ff"); dot(x + 1, y, "#bc60f0"); dot(x, y + 1, "#bc60f0"); dot(x + 1, y + 1, "#8c38c8");
  }
}
if (lift < 0.2 && t % 8 < 4) { dot(19, 12, "#5ca8e8"); dot(20, 13, "#8ad4ff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return catoblepas_8bit;
},
function(){
const water_seller_8bit = (() => {
  // 鈴を鳴らす水売り　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, draw = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) draw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const shake = [0, 1, 0, -1][(t >> 1) % 4];
const bob = t % 24 < 12 ? 0 : 1;
const red = "#c81c30", skin = "#d4834c", gold = "#eaac2c";
// 足と革袋
rect(8, 18, 3, 2, "#5c2c18"); rect(12, 18, 3, 2, "#5c2c18");
ell(5, 11 + bob, 3, 3.6, "#86461e");
put(4, 7 + bob, "#e0c088"); put(5, 7 + bob, "#86461e"); put(4, 10 + bob, "#ac682c"); put(4, 11 + bob, "#ac682c");
// 赤い衣
poly([[8, 9], [15, 9], [17, 18], [6, 18]], red);
rect(13, 10, 2, 7, "#92102a");
rect(8, 13, 8, 1, gold);
for (let x = 7; x <= 16; x += 2) put(x, 17, "#ffd85a");
// 顔と白ひげ
rect(9, 6, 6, 3, skin);
put(10, 7, K); put(13, 7, K);
rect(9, 9, 6, 1, "#f8f4f0");
rect(10, 10, 4, 1, "#f8f4f0");
rect(11, 11, 2, 1, "#e0d8dc");
// 房つきの広い帽子
rect(10, 2, 4, 1, red);
rect(9, 3, 6, 1, red);
rect(9, 4, 6, 1, gold);
rect(5, 5, 14, 1, "#f8a040");
const j = t % 24 < 12 ? 0 : 1;
for (let i = 0; i < 4; i++) {
  const x = [5, 7, 16, 18][i];
  dot(x, 6 + ((i + j) % 2), i % 2 ? "#2c9a68" : "#ffc030");
}
// 注ぐ水と真鍮の杯
put(7, 12, gold); put(8, 12, gold);
dot(9, 13, "#54b4f0"); dot(9, 14, t % 6 < 3 ? "#b4ecff" : "#54b4f0"); dot(9, 15, t % 6 < 3 ? "#54b4f0" : "#b4ecff");
rect(8, 15, 4, 1, "#b4ecff");
rect(8, 16, 4, 1, "#ffd85a");
rect(9, 17, 2, 1, "#b8761a");
put(12, 16, skin);
// 鈴を振る手
line(14, 11, 17, 11, red);
put(17, 10, skin);
const x = 17 + shake;
put(x, 11, "#86461e");
rect(x - 1, 12, 3, 2, "#ffd85a");
rect(x - 2, 14, 5, 1, gold);
put(x - shake, 15, "#b8761a");
if (shake) { dot(17 + shake * 3, 12, "#eaac2c"); dot(17 + shake * 3, 15, "#eaac2c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return water_seller_8bit;
},
function(){
const smart_ring_8bit = (() => {
  // 健康を測るスマートリング　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function art(x, y, rows, map, flip = false, draw = put) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") draw(x + (flip ? row.length - 1 - i : i), y + j, map[row[i]]);
    });
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const beat = t % 24;
const big = beat < 3 || (beat >= 5 && beat < 8);
// 黒い指輪
for (let y = 10; y <= 19; y++) {
  for (let x = 2; x <= 19; x++) {
    const u = (x - 10.5) / 8.7, v = (y - 14.8) / 4.8;
    const iu = (x - 10.5) / 5.8, iv = (y - 14) / 2.4;
    if (u * u + v * v > 1 || iu * iu + iv * iv <= 1) continue;
    put(x, y, y < 14 ? "#201a2e" : x === 5 || x === 6 ? "#8a80ac" : y > 17 ? "#201a2e" : "#342c48");
  }
}
rect(7, 17, 8, 1, "#544a70");
// 内側で点滅する緑の光点
[[7, 11], [10, 11], [13, 11]].forEach(([x, y], i) => {
  const on = (Math.floor(t / 6) + i) % 2 === 0;
  rect(x, y, 2, 1, on ? "#70ff90" : "#0e6a3c");
  if (on) dot(x, y + 1, "#20c060");
});
// 心拍の波
const wave = [0, 0, 0, -1, 1, -2, 2, 0, 0, 0, 0, 0];
for (let x = 2; x <= 19; x++) {
  const k = ((x - (t >> 1)) % 12 + 12) % 12;
  const y = 8 + Math.max(-1, Math.min(1, wave[k]));
  dot(x, y, x < 4 || x > 17 ? "#0e6a3c" : "#20c060");
}
// ハート
const map = { p: "#ff4a70", h: "#ffd0d8", d: "#d02458" };
art(8, 2, [
  "pp.pp",
  "phppp",
  "ppppd",
  ".ppd.",
  "..d.."
], map);
if (big) { for (const [x, y] of [[7, 3], [7, 4], [13, 3], [13, 4]]) put(x, y, "#ff4a70"); dot(4, 3, "#ff4a70"); dot(17, 3, "#ff4a70"); }
else { dot(5, 4, "#ff8aa0"); dot(16, 4, "#ff8aa0"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return smart_ring_8bit;
},
function(){
const attic_skylight_8bit = (() => {
  // 天窓の屋根裏部屋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, draw = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) draw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const w = t * TAU / 48;
rect(2, 2, 18, 18, "#3c2a48");
// 斜めの天井と梁
poly([[2, 2], [9, 2], [2, 9]], "#1c1430");
poly([[13, 2], [20, 2], [20, 9]], "#1c1430");
line(2, 9, 8, 3, "#ac6c38");
line(19, 9, 13, 3, "#844628");
rect(2, 15, 18, 5, "#8a5434");
rect(2, 15, 18, 1, "#4a2a24");
// 天窓と月
rect(7, 4, 8, 8, "#ac6c38");
rect(8, 5, 6, 6, "#1c2c70");
rect(8, 9, 6, 2, "#2c4494");
rect(11, 5, 2, 3, "#fff4b8"); rect(10, 6, 4, 1, "#fff4b8");
[[8, 5], [9, 9], [13, 10]].forEach(([x, y], i) => {
  put(x, y, Math.sin(w * 2 + i * 2.1) > 0.2 ? "#ffffff" : "#4464b4");
});
// 月光
for (let y = 12; y <= 16; y++) {
  for (let x = 7 - (y - 12); x <= 13; x++) if ((x + y) % 2 === 0) put(x, y, y < 15 ? "#5c5484" : "#b08c78");
}
// 敷物と木箱
ell(9.5, 18, 5.5, 1.6, "#c43c48");
rect(7, 18, 6, 1, "#f0d8a8");
rect(9, 18, 2, 1, "#2c8a94");
const crate = (x, y, s) => {
  rect(x, y, s, s, "#844628");
  rect(x, y, s, 1, "#cc9050");
  line(x, y + s - 1, x + s - 1, y + 1, "#5c2e1e");
};
crate(15, 14, 5); crate(16, 10, 4); crate(2, 13, 4);
// 舞う埃
for (let i = 0; i < 5; i++) {
  const y = 12 + ((i * 3 + t * (i % 2 ? 0.25 : -0.25)) % 6 + 6) % 6;
  dot(5 + (i * 7) % 9 + Math.sin(w * 2 + i), y, i % 2 ? "#fff8d0" : "#c8c0e0");
}
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return attic_skylight_8bit;
},
function(){
const river_delta_8bit = (() => {
  // 枝分かれする三角州　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        const ly = y + 0.01;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const a = p[i], b = p[j];
          if ((a[1] > ly) !== (b[1] > ly) && x < (b[0] - a[0]) * (ly - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const w = t * TAU / 24;
ell(10.5, 14.5, 8.8, 5.2, "#2c80d0");
poly([[8, 2], [14, 2], [16, 8], [20, 14], [17, 17], [14, 16], [11, 19], [8, 16], [4, 17], [2, 14], [6, 8]], "#d4ac64");
poly([[9, 2], [13, 2], [15, 8], [18, 13], [15, 15], [11, 16], [7, 15], [4, 13], [7, 8]], "#48a044");
for (const [x, y] of [[8, 6], [13, 7], [6, 12], [15, 12], [9, 11], [13, 11]]) { put(x, y, "#74c04c"); put(x + 1, y, "#2c7c3a"); }
const rivers = [
  [[11, 2], [10, 5], [11, 8]],
  [[11, 8], [8, 10], [7, 12], [3, 15]],
  [[11, 8], [11, 12], [10, 15], [11, 19]],
  [[11, 8], [14, 10], [15, 13], [18, 16]],
  [[8, 10], [8, 14], [7, 17]]
];
// 流れの光が下る
rivers.forEach((r, i) => {
  let d = [0, 6, 6, 6, 10][i];
  for (let j = 1; j < r.length; j++) {
    const ax = r[j - 1][0], ay = r[j - 1][1], bx = r[j][0], by = r[j][1];
    const len = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
    for (let s = 0; s <= len; s++) {
      const k = (((d + s - (t >> 1)) % 6) + 6) % 6;
      put(ax + (bx - ax) * s / len, ay + (by - ay) * s / len, k === 0 ? "#a8e0fc" : k === 1 ? "#50a8e8" : "#1c5cac");
    }
    d += len;
  }
});
put(12, 2, "#1c5cac");
// 寄せる波
const off = Math.round(Math.sin(w) * 0.6);
for (const [x, y] of [[3, 18 - off], [14, 19 - off], [7, 19 + off], [17, 18 + off]]) { dot(x, y, "#ffffff"); dot(x + 1, y, "#a8e0fc"); }
const f = (t >> 2) % 2;
for (const [x, y] of [[4, 4], [17, 5]]) { dot(x, y, "#6c6886"); dot(x - 1, y - f, "#6c6886"); dot(x + 1, y - f, "#6c6886"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return river_delta_8bit;
},
function(){
const ojo_de_dios_8bit = (() => {
  // 神の目の毛糸飾り　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c, draw = put) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) draw(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を付けない細い線や光
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || (y > 0 && g[i - S]) || (y < S - 1 && g[i + S]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  function scene(t) {
const th = t / 48 * Math.PI / 2;
const cx = 10.5, cy = 10.5, c = Math.cos(th), s = Math.sin(th);
const yarn = ["#ffd83c", "#e0343c", "#1cb0c4", "#f48420", "#7440d0", "#ec3c9c"];
const pale = ["#fff6a0", "#ff8a70", "#8cf0e8", "#ffc060", "#b890ff", "#ff9cd0"];
const ends = [0, 1, 2, 3].map((i) => [cx + Math.cos(th + i * Math.PI / 2 - Math.PI / 2) * 7.6, cy + Math.sin(th + i * Math.PI / 2 - Math.PI / 2) * 7.6]);
for (const [x, y] of ends) line(cx, cy, x, y, "#b87c40");
// 菱形に巻いた色毛糸
const lit = Math.floor(t / 4) % 6;
for (let y = 3; y <= 18; y++) {
  for (let x = 3; x <= 18; x++) {
    const u = (x - cx) * c + (y - cy) * s, v = -(x - cx) * s + (y - cy) * c;
    const d = Math.abs(u) + Math.abs(v);
    if (d > 7.4) continue;
    const i = Math.min(5, Math.floor(d / 1.25));
    put(x, y, i === lit ? pale[i] : yarn[i]);
  }
}
// 房
for (const [x, y] of ends) {
  put(x, y, "#e0343c");
  put(x, y + 1, "#ffd83c");
  put(x, y + 2, "#1cb0c4");
}
const k = Math.floor(t / 8) % 3;
const [px, py] = [[3, 4], [17, 3], [18, 17]][k];
dot(px, py, "#eaac2c");
if (t % 8 < 4) { dot(px - 1, py, "#ffd85a"); dot(px + 1, py, "#ffd85a"); dot(px, py - 1, "#ffd85a"); dot(px, py + 1, "#ffd85a"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ojo_de_dios_8bit;
}
]);
