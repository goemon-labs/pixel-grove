window.pixelBatch("5521-8bit",[
function(){
const charumera_8bit = (() => {
  // 屋台のチャルメラ　12fps・48コマ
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
const b = t % 12 < 6 ? 0 : 1;
// 赤い房
const sw = Math.round(Math.sin(t * TAU / 24));
line(8, 14 + b, 9 + sw, 16 + b, "#ea3038");
rect(8 + sw, 16, 3, 2, "#ea3038");
rect(8 + sw, 18, 1, 2, "#b4142c"); rect(10 + sw, 18, 1, 2, "#ff7460");
// 吹き口と木の胴
line(2, 18 + b, 4, 16 + b, "#dc9c24");
line(4, 15 + b, 11, 9 + b, "#ac582a");
line(5, 16 + b, 12, 10 + b, "#843a1e");
line(5, 15 + b, 11, 10 + b, "#843a1e");
put(6, 14 + b, "#ffd04c"); put(7, 15 + b, "#dc9c24");
put(10, 10 + b, "#ffd04c"); put(11, 11 + b, "#dc9c24");
// 朝顔形の真鍮
poly([[10, 9 + b], [13, 3 + b], [19, 11 + b], [12, 11 + b]], "#dc9c24");
line(11, 8 + b, 13, 4 + b, "#ffee90");
line(13, 3 + b, 18, 10 + b, "#ffd04c");
line(14, 6 + b, 16, 9 + b, "#6a3808");
line(13, 6 + b, 15, 9 + b, "#a86414");
// 飛ぶ音符
const colors = ["#2c80d0", "#d02c70", "#2c9a50"];
for (let i = 0; i < 3; i++) {
  const k = ((t + i * 16) % 48) / 48;
  const x = [9, 18, 5][i] - k * [2, 1, 2][i];
  const y = [5, 6, 10][i] - k * [3, 4, 5][i] + Math.round(Math.sin(k * TAU * 2) * 0.6);
  for (const [dx, dy] of [[0, 1], [-1, 2], [0, 2], [1, -1], [1, 0], [1, 1], [2, -1]]) dot(x + dx, y + dy, colors[i]);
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
return charumera_8bit;
},
function(){
const cork_bark_8bit = (() => {
  // はがしたコルク樹皮　12fps・48コマ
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
const peel = Math.round((1 - Math.cos(t * TAU / 48)));
// 外皮の筒
poly([[4, 6], [9, 5], [13, 6], [17, 5], [20, 9], [19, 14], [15, 16], [11, 15], [7, 17], [4, 16]],
  (x, y) => {
    const h = (x * 7 + y * 11 + x * y) % 9;
    return y < 9 ? (h < 3 ? "#ac967c" : "#8c7260") : y < 13 ? (h < 2 ? "#8c7260" : "#6c5248") : h < 2 ? "#6c5248" : "#4e3836";
  });
for (const [x, y] of [[9, 8], [10, 9], [10, 10], [13, 10], [14, 11], [14, 12], [17, 8], [17, 9], [11, 13]]) put(x, y, "#32222a");
// 切り口
ell(5, 11, 3.2, 5.8, "#6c5248");
ell(5.2, 11, 2.3, 4.6, "#f0cc8c");
ell(5.6, 11.2, 1.2, 2.8, "#9c6434");
put(6, 11, "#6c3c24"); put(6, 12, "#6c3c24");
// めくれる端
poly([[13, 7], [15, 3 - peel + 1], [19, 2 + (2 - peel)], [20, 5 + (2 - peel)], [17, 8]], "#dcae6c");
line(14, 6, 16, 4 - peel + 1, "#fce6b4");
line(16, 3 - peel + 1, 19, 3 + (2 - peel), "#fce6b4");
put(8, 6, "#8cac48"); put(9, 6, "#5c8038"); put(16, 14, "#8cac48");
// こぼれる粉
for (let i = 0; i < 4; i++) {
  const k = ((t * 2 + i * 12) % 48) / 48;
  dot(8 + i * 3 + Math.round(Math.sin(i + k * 5) * 0.6), 17 + k * 3, i % 2 ? "#c08a4c" : "#dcae6c");
}
for (const [x, y] of [[9, 20], [10, 19], [11, 20], [15, 20], [16, 20]]) dot(x, y, "#c08a4c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cork_bark_8bit;
},
function(){
const war_chariot_8bit = (() => {
  // 古代の二頭立て戦車　12fps・48コマ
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
const w = t * TAU / 12;
const bob = Math.round((1 + Math.sin(w)) / 2);
const gait = Math.floor(t / 3) % 2;
const rows = [
  "......k.",
  ".....mcc",
  "....mcKc",
  "....mccc",
  "tcccmc.c",
  "tccccc..",
  "t.cccc.."
];
const horse = (x, y, coat, mane, legs) => {
  art(x, y, rows, { k: coat, m: mane, c: coat, K: K, t: mane });
  const a = legs ? 1 : 0;
  put(x + 2 - a, y + 7, coat); put(x + 2 - a * 2, y + 8, "#2c1c24");
  put(x + 5 + a, y + 7, coat); put(x + 5 + a, y + 8, "#2c1c24");
};
horse(12, 3 - bob, "#bc6830", "#2c1418", gait);
horse(12, 10 + bob, "#e8d4b4", "#a87840", 1 - gait);
line(10, 14, 14, 14, "#eaac2c");
// 曲線の車体
poly([[2, 8], [5, 9], [7, 7], [10, 8], [10, 15], [2, 15]], "#d8303a");
rect(2, 9, 1, 5, "#f45a44");
line(2, 8, 5, 9, "#ffd85a"); line(5, 9, 8, 7, "#ffd85a"); line(8, 7, 9, 8, "#ffd85a");
// 大きな輻の車輪
const cx = 6, cy = 15, rot = t * TAU / 48;
ell(cx, cy, 4.3, 4.3, (x, y, nx, ny) => (nx * nx + ny * ny > 0.45 ? (nx + ny < 0 ? "#ffd85a" : "#b8761a") : "#4a2414"));
for (let k = 0; k < 4; k++) {
  const a = rot + k * TAU / 4;
  line(cx, cy, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, "#eaac2c");
}
put(cx, cy, "#fff5b0");
// 砂煙
for (let i = 0; i < 2; i++) {
  const k = ((t + i * 12) % 24) / 24;
  const x = 3 - k * 1.5, y = 19 - k * 3;
  dot(x, y, "#dcc090");
  if (k > 0.2 && k < 0.8) { dot(x + 1, y, "#b89868"); dot(x, y - 1, "#f4e0b4"); }
}
for (let i = 0; i < 2; i++) dot(19 - ((t + i * 12) % 24) * 0.4, 20, "#b89868");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return war_chariot_8bit;
},
function(){
const ziggurat_8bit = (() => {
  // 階段状の聖塔ジッグラト　12fps・48コマ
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
const tier = (x, y, w, h) => {
  rect(x, y, w, h, "#d08c48");
  rect(x + w - 3, y, 3, h, "#ac6834");
  rect(x, y, w, 1, "#f8d494");
  for (let i = x + 1; i < x + w - 1; i += 3) put(i, y + 2, "#844828");
};
tier(2, 15, 18, 5);
tier(4, 11, 14, 4);
tier(6, 8, 10, 3);
// 中央の長い階段
for (let y = 8; y <= 19; y++) {
  const hw = y < 13 ? 1 : 2;
  rect(11 - hw, y, hw * 2, 1, y % 2 ? "#f8d494" : "#844828");
}
// 階段を上がる光
dot(10 + ((t >> 1) % 2), 19 - (t % 24) * 0.45, "#ffffff");
// 青い社
rect(8, 4, 6, 4, "#3070dc");
rect(8, 4, 6, 1, "#a8dcff");
rect(10, 6, 2, 2, "#1c1030");
put(10, 7, "#ffc028");
rect(10, 2, 2, 2, "#ffd85a");
// 松明
for (const [x, ph] of [[4, 0], [17, 2]]) {
  rect(x, 8, 1, 3, "#5a2c18");
  const f = (Math.floor(t / 3) + ph) % 4;
  rect(x, 6, 1, 2, "#ffc028");
  put(x + [0, 1, 0, -1][f], 5 - (f === 2 ? 1 : 0), "#ff7a18");
  put(x + (x < 11 ? 1 : -1), 7, f % 2 ? "#c8301c" : "#ff7a18");
  dot(x + (x < 11 ? -1 : 1), 3 - ((t + ph * 3) % 6) / 3, "#ff7a18");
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
return ziggurat_8bit;
},
function(){
const suction_hook_8bit = (() => {
  // 貼りつく吸盤フック　12fps・48コマ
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
const press = t < 4 ? t / 4 : t < 10 ? 1 : t < 14 ? (14 - t) / 4 : 0;
const sw = t < 8 ? 0 : Math.sin((t - 8) * TAU / 20) * (1 - (t - 8) / 40);
const r = 4.8 + Math.round(press);
// 透明な吸盤
ell(10.5, 7.5, r, r, (x, y, nx, ny) => (nx * nx + ny * ny > 0.55 ? (nx + ny < 0 ? "#eefcff" : "#74acd8") : "#9cd0ec"));
put(8, 6, "#ffffff"); put(8, 5, "#ffffff"); put(9, 5, "#ffffff");
// 銀のかぎ
rect(10, 6, 2, 3, "#e0e8f4");
rect(10, 9, 2, 4, "#7c86a4");
rect(11, 13, 3, 1, "#7c86a4");
rect(13, 11, 1, 2, "#b0bcd4");
// 揺れる赤い巾着
const dx = Math.round(sw * 1.5);
line(11, 12, 9 + dx, 15, "#ffc43a");
line(11, 12, 13 + dx, 15, "#ffc43a");
ell(11 + dx, 17.3, 4, 2.4, "#c81c30");
rect(8 + dx, 15, 7, 1, "#ea3a3a");
rect(9 + dx, 16, 5, 1, "#ffc43a");
put(8 + dx, 17, "#ff7a5c"); put(9 + dx, 18, "#ea3a3a");
put(11 + dx, 18, "#ffe878");
// ぺたっと出る波紋
if (t >= 4 && t < 20) {
  const k = (t - 4) / 16;
  const rr = 7 + k * 2.5;
  for (const a of [-0.15, 0.15, 0.85, 1.15, -1.15, -0.85]) {
    dot(10.5 + Math.cos(a * Math.PI - Math.PI / 2) * rr, 7.5 + Math.sin(a * Math.PI - Math.PI / 2) * rr, k < 0.5 ? "#5ca8e8" : "#a8dcff");
  }
  dot(10.5 - rr, 7.5, "#5ca8e8"); dot(10.5 + rr, 7.5, "#5ca8e8");
}
if (t >= 24) {
  const q = t % 12 < 6;
  dot(3, q ? 3 : 4, "#5ca8e8"); dot(18, q ? 14 : 13, "#5ca8e8");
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
return suction_hook_8bit;
},
function(){
const angel_halo_8bit = (() => {
  // 降りそそぐ天使の輪　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#c9841c", c: "#f4b52e", d: "#ffe066", e: "#fff8c4", s: "#8d9ac4", u: "#f4f8ff", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function halo(cx, cy, rx, ry, glow) {
    for (let a = 0; a < 64; a++) {
      const t = a * TAU / 64;
      const x = cx + Math.cos(t) * rx, y = cy + Math.sin(t) * ry;
      const hi = Math.cos(t - glow);
      put(x, y, hi > 0.8 ? "e" : hi > 0.3 ? "d" : Math.sin(t) < 0 ? "b" : "c");
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.sin(ph);
    part(() => halo(11.5 + Math.cos(ph), 4 + Math.sin(ph + 2) * 0.6, 4.5, 1.6, -ph * 2));
    part(() => {
      const y = 13 + bob, ry = 4.3 + Math.cos(ph) * 0.5;
      halo(10.5, y, 8, ry, ph * 2);
      halo(10.5, y, 7, ry - 0.3, ph * 2);
    });
    for (const [x0, off] of [[3, 0], [16, 24]]) {
      const t = ((f + off) % N) / N;
      const x = Math.round(x0 + Math.sin(t * TAU * 2)), y = Math.round(3 + t * 14);
      part(() => rows(["uu.", ".uu", "..s"], x - 1, y - 1));
    }
    for (const [x, y, off] of [[10, 13, 0], [18, 6, 5], [4, 3, 10], [18, 18, 13]]) {
      const k = (f + off) % 16;
      if (k < 8) spark(x, y, k >= 3 && k < 6 ? 1 : 0, "c", "e");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return angel_halo_8bit;
},
function(){
const earthstar_8bit = (() => {
  // 星形に開くツチグリ　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", b: "#77442c", c: "#a86a3a", d: "#cf9556", e: "#e9bd7e", n: "#b4957a", o: "#d8bfa0", p: "#efdfc4", q: "#fff5e2", s: "#6b3f22", t: "#a0692f", u: "#c99a55", i: "#65974a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const t = (f + 13) % 24;
    const sq = t >= 18 ? (t - 17) / 6 : 0;
    const lift = sq > 0.5 ? 1 : 0;
    part(() => {
      rows(["cc", "ccd", ".cdd", "..cd"], 3, 10 - lift);
      rows(["..cc", ".bcc", "bbc", "bc"], 15, 10 - lift);
    });
    const rx = 5 + sq * 0.6, ry = 5 - sq * 0.6, cy = 16 - ry;
    part(() => {
      ell(10.5, cy, rx, ry, (nx, ny) => (nx + ny < -0.6 ? "q" : nx + ny < 0.3 ? "p" : nx + ny < 0.9 ? "o" : "n"));
      put(8, cy + 1, "n"); put(13, cy - 1, "n"); put(12, cy + 3, "n");
    });
    const top = Math.round(cy - ry);
    rows(["o..o", "oss", ".ss."], 9, top);
    rect(10, top + 1, 2, 2, "s");
    part(() => {
      rows(["....ddde", ".ddeecc.", "ddcc....", "c......."], 2, 14 - lift);
      rows(["eddd....", ".ccdddd.", "....ccdd", ".......b"], 12, 14 - lift);
      rows(["cddeec", ".cddc.", "..cc.."], 8, 16);
    });
    put(2, 19, "i"); put(19, 19, "i");
    const k = (f + 13) % 24, q = k / 24;
    [[-1, -0.1], [-0.55, -0.6], [0.1, -1], [0.7, -0.55], [1, 0]].forEach(([dx, dy], i) => {
      const r = 1 + q * 7;
      const x = 10.5 + dx * r, y = top - 1 + dy * r * 0.8 + q * q * 3;
      if (q < 0.4) { dot(x, y, "t"); dot(x + 1, y, "u"); dot(x, y - 1, "u"); }
      else if (q < 0.85 || i % 2) dot(x, y, i % 2 ? "u" : "t");
    });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return earthstar_8bit;
},
function(){
const dialog_choices_8bit = (() => {
  // 会話の分かれ道選択肢　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#1d2350", b: "#2f3a78", c: "#4a5aa8", e: "#b9c8f4", m: "#9a5a10", n: "#d8901c", o: "#ffc83c", p: "#ffe878", q: "#fff8c8", s: "#8f98bc", t: "#d4daf0", u: "#f6f8ff", r: "#e6495c", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const sel = [0, 1, 2, 1][Math.floor(f / 12) % 4];
    const k = f % 12;
    part(() => {
      rect(4, 2, 14, 6, "u");
      rect(3, 3, 16, 4, "u");
      rect(4, 7, 14, 1, "t");
      rows(["tttt", ".tt", ".t"], 5, 8);
      rect(5, 4, 3, 1, "c"); rect(9, 4, 6, 1, "s");
      rect(5, 6, 5, 1, "s");
      for (let i = 0; i < 3; i++) {
        const up = Math.floor(f / 4) % 4 === i ? 1 : 0;
        put(12 + i * 2, 6 - up, up ? "r" : "b");
      }
    });
    for (let i = 0; i < 3; i++) {
      const on = i === sel;
      const x = on ? 6 : 7, y = 11 + i * 3, w = on ? 14 : 12;
      part(() => {
        rect(x, y, w, 2, on ? "o" : "c");
        rect(x, y + 1, w, 1, on ? "n" : "b");
        if (on) {
          const gx = x + k * 2 - 3;
          for (let j = 0; j < 2; j++) {
            for (let m = 0; m < 3; m++) {
              const sx = gx - j + m;
              if (sx >= x && sx < x + w) put(sx, y + j, m === 1 ? "q" : "p");
            }
          }
        }
        rect(x + 2, y, [6, 8, 4][i], 1, on ? "m" : "e");
      });
    }
    const py = 12 + sel * 3;
    const px = 2 + [0, 0, 1, 1, 1, 0][Math.floor(f / 2) % 6];
    part(() => rows(["o..", "qo.", "ooo", "no.", "n.."], px, py - 2));
    if (k < 6) spark(19, 9 + sel * 3, k < 3 ? 0 : 1, "p", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return dialog_choices_8bit;
},
function(){
const khopesh_8bit = (() => {
  // 鎌形の古代剣ケペシュ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", b: "#8c551d", c: "#bd7e2a", d: "#e0a943", e: "#f6d477", h: "#fff3bc", l: "#3a2030", m: "#6c3540", n: "#a3554c", o: "#ffcf3d", u: "#6fd0bd", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  const path = [[8, 12], [7, 10], [7, 8], [7, 7], [8, 6], [8, 5], [9, 4], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [15, 4], [16, 5], [17, 6], [17, 7]];

  function scene(f) {
    const bob = Math.round(Math.sin(f * TAU / N));
    part(() => {
      path.forEach(([x, y], i) => {
        if (i < 14) {
          rect(x - 1, y - 1 + bob, 3, 3, i < 2 ? "c" : "d");
        } else rect(x, y + bob, 2, 1, "d");
      });
      path.forEach(([x, y], i) => {
        if (i > 0 && i < 14) put(x, y + bob, "c");
        put(x - (i < 6 ? 1 : 0), y - 1 + bob, "e");
      });
      line(9, 9 + bob, 9, 7 + bob, "b");
      line(11, 5 + bob, 14, 5 + bob, "b");
    });
    part(() => { line(8, 13 + bob, 7, 14 + bob, "c"); line(9, 13 + bob, 8, 14 + bob, "b"); });
    part(() => { rows(["d..", "ud.", ".ud", "..d"], 5, 12 + bob); });
    part(() => { rows(["..nm", ".lmm", "nml.", "ml.."], 3, 15 + bob); });
    part(() => { rows([".de", "deh", "cd."], 2, 17 + bob); });
    const t = f % 24;
    if (t < 18) {
      const s = t / 17 * 15;
      for (let k = 0; k < 4; k++) {
        const i = Math.round(s) - k;
        if (i < 0) continue;
        const [x, y] = path[i];
        dot(x - (i < 6 ? 1 : 0), y - (i >= 2 ? 1 : 0) + bob, k === 0 ? "W" : k < 2 ? "h" : "o");
      }
    } else {
      const r = t - 17;
      if (r < 4) spark(17, 8 + bob, 1, "o", "W");
      for (let i = 0; i < 6; i++) {
        const a = i * TAU / 6 + 0.3;
        const x = 17 + Math.cos(a) * (1 + r * 0.5), y = 8 + Math.sin(a) * (1 + r * 0.5);
        if (x < 20) dot(x, y, i % 2 ? "o" : "h");
      }
    }
    if (f % 16 < 6) spark(15, 12, f % 16 < 3 ? 0 : 1, "o", "h");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return khopesh_8bit;
},
function(){
const apple_peeler_8bit = (() => {
  // 手回しりんご皮むき器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#2e3346", b: "#4a5268", c: "#6d778e", d: "#9aa5b8", e: "#cbd4e0", r: "#8e1424", s: "#c4222f", t: "#e8413a", u: "#ff7a5c", f: "#d9a84e", g: "#f3d27e", h: "#fde9ac", w: "#6b3b22", x: "#9c5c30", y: "#c98945", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => { rect(2, 18, 18, 2, "x"); rect(2, 18, 18, 1, "y"); });
    part(() => { rect(6, 9, 2, 8, "c"); rect(6, 9, 1, 8, "d"); rect(4, 16, 7, 2, "b"); });
    part(() => { rect(8, 8, 3, 2, "c"); });
    part(() => {
      const a0 = ph * 2;
      ell(6, 8, 3.6, 3.6, (nx, ny) => {
        const d = Math.hypot(nx, ny);
        if (d > 0.68 && Math.cos((Math.atan2(ny, nx) - a0) * 6) < 0) return "";
        return nx + ny < -0.3 ? "e" : nx + ny < 0.5 ? "d" : "c";
      });
      put(6, 8, "a");
    });
    const hx = 6 + Math.cos(ph * 2) * 3.4, hy = 8 + Math.sin(ph * 2) * 3.4;
    part(() => { line(6, 8, hx, hy, "e"); rect(hx - 1, hy, 2, 2, "y"); put(hx - 1, hy + 1, "x"); });
    part(() => {
      const off = f * 2 % 6;
      ell(14, 7, 5, 4.8, (nx, ny, x, y) => {
        if (x < 14 + Math.round(Math.sin((y + off) * TAU / 6))) {
          return nx + ny < -0.8 ? "u" : nx + ny < 0.2 ? "t" : nx + ny < 0.9 ? "s" : "r";
        }
        return (x + y - off + 12) % 6 === 0 ? "f" : nx + ny < 0 ? "h" : "g";
      });
      put(12, 4, "W");
    });
    part(() => { line(10, 16, 13, 13, "c"); rect(12, 12, 4, 1, "e"); });
    part(() => {
      let px = 16, py = 12;
      for (let i = 1; i <= 14; i++) {
        const k = i / 14;
        const a = k * TAU * 2 - ph * 4;
        const nx = 16 + Math.sin(a) * 2.4 * Math.min(1, k * 2.5), ny = 12 + k * 5;
        line(px, py, nx, ny, Math.cos(a) > 0 ? "t" : "r");
        px = nx; py = ny;
      }
    });
    if (f % 12 < 5) spark(15, 11, f % 12 < 2 ? 0 : 1, "e", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return apple_peeler_8bit;
}
]);
