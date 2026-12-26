window.pixelBatch("5501-8bit",[
function(){
const numbat_8bit = (() => {
  // しま模様のフクロアリクイ　12fps・48コマ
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
const sway = Math.round(Math.sin(t * TAU / 48));
const fur = "#dc7a34", cream = "#fff2d8", dark = "#93391c";
// ふさふさの尾
ell(6 + sway, 5, 2.6, 3.2, fur);
ell(5, 9, 2, 3, fur);
for (const [x, y] of [[6, 3], [5, 5], [7, 6], [5, 8]]) put(x + sway, y, cream);
// 丸太
rect(2, 17, 16, 3, "#8a5234");
rect(2, 17, 16, 1, "#c89058");
rect(17, 17, 3, 3, "#f4dcb8");
put(18, 18, "#8a5234");
art(5, 7, [
  "........o..o..",
  "........oooo..",
  ".......oooooo.",
  "..owowoddWKooo",
  ".oowowooddoooK",
  "oowowowooccccc",
  "oowowoooccc...",
  ".oooooooo.....",
  ".dd.d..dd.....",
  ".dd.d..dd....."
], { o: fur, w: cream, c: cream, d: dark, K: K, W: "#ffffff" });
// ぺろぺろ舌とアリ
const u = (t % 16) / 16;
const lick = u < 0.7 ? Math.sin(u / 0.7 * Math.PI) : 0;
for (let i = 1; i <= Math.round(lick * 4); i++) dot(17 + (i > 1 ? 1 : 0), 11 + i, "#ff6f8f");
for (const [x, i] of [[4, 0], [10, 1], [14, 2]]) dot(x + (((t >> 2) + i) % 4 < 2 ? 0 : 1), 18, "#140a10");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return numbat_8bit;
},
function(){
const hyperbaric_chamber_8bit = (() => {
  // 高気圧酸素カプセル　12fps・48コマ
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
const p = (1 - Math.cos(t * TAU / 48)) / 2;
const met = "#b9c5da", hi = "#ffffff", lo = "#8a96b4";
rect(4, 17, 3, 3, "#4c5674");
rect(15, 17, 3, 3, "#4c5674");
// 筒型カプセル
rect(3, 9, 16, 8, met);
rect(2, 10, 18, 6, met);
rect(4, 9, 14, 1, hi);
rect(3, 16, 16, 1, lo);
// 給気管とランプ
rect(5, 5, 1, 4, lo);
rect(6, 5, 3, 1, lo);
rect(8, 6, 1, 3, lo);
rect(6, 6, 2, 2, t % 12 < 6 ? "#b8ffb0" : "#2f8a4a");
// 丸窓と人
rect(6, 10, 10, 6, "#17386e");
rect(5, 11, 12, 4, "#17386e");
const win = p > 0.66 ? "#b8ecff" : p > 0.33 ? "#6cc4f4" : "#3b91d8";
rect(6, 11, 10, 4, win);
rect(7, 11, 2, 1, "#5a3020");
rect(7, 12, 2, 2, "#ffc79c");
rect(9, 13, 6, 2, "#4fb8a4");
rect(9, 13, 6, 1, "#8ee0c8");
// 圧力計
ell(15.5, 5.5, 3, 3, "#dfe8f4");
const a = Math.PI * (0.9 + 1.2 * p);
for (let k = 0; k <= 2; k++) put(15.5 + Math.cos(a) * k, 5.5 + Math.sin(a) * k, "#c8202c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hyperbaric_chamber_8bit;
},
function(){
const foucault_pendulum_8bit = (() => {
  // フーコーの大振り子　12fps・48コマ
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
const a = t / 48 * Math.PI;
const u = Math.cos(t * TAU / 12);
const bx = 10.5 + Math.cos(a) * 4.5 * u, by = 12.5 + Math.sin(a) * u - u * u;
rect(4, 3, 2, 13, "#96542c");
rect(16, 3, 2, 13, "#96542c");
rect(3, 2, 16, 2, "#bc7a40");
// 円形の台
ell(10.5, 17, 8.6, 2.6, "#eaac2c");
ell(10.5, 16.6, 7, 1.7, "#9692ac");
// 杭（振れる面が通ると倒れる）
[[3, 16], [7, 18], [14, 18], [18, 16]].forEach(([x, y], k) => {
  const since = ((a - k * Math.PI / 4 - 0.2) % Math.PI + Math.PI) % Math.PI;
  if (since < 1.5) { dot(x, y, "#f4e2b8"); dot(x + (x < 11 ? -1 : 1), y, "#e0343c"); }
  else { dot(x, y, "#f4e2b8"); dot(x, y - 1, "#f4e2b8"); dot(x, y - 2, "#e0343c"); }
});
line(10.5, 4, bx, by - 2, "#6c6886", dot);
ell(bx, by, 2.3, 2.3, "#ffd85a");
put(bx + 1, by + 1, "#b8761a");
put(bx - 1, by - 1, "#ffffff");
put(bx, by + 3, "#eaac2c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return foucault_pendulum_8bit;
},
function(){
const flamenco_dress_8bit = (() => {
  // フラメンコの水玉ドレス　12fps・48コマ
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
const sw = Math.sin(t * TAU / 48);
const red = "#c81c30", light = "#ea3a3a", deep = "#92102a", white = "#ffffff";
// ひだの裾
for (let x = 2; x <= 19; x++) {
  const hem = 17.6 + Math.round(1.2 * Math.sin(x * 0.9 - w));
  for (let y = 11; y <= hem; y++) {
    const half = 2.6 + (y - 11) * 0.95;
    const cx = 10.5 + sw * (y - 11) * 0.14;
    if (Math.abs(x - cx) > half) continue;
    const fold = Math.sin((x - cx) * 1.3 - w * 0.5);
    put(x, y, y >= hem - 0.7 ? white : y === 14 ? (x % 2 ? "#cfc0dc" : white) : fold > 0.3 ? light : fold < -0.6 ? deep : red);
  }
}
poly([[8, 4], [14, 4], [12, 9], [14, 11], [8, 11], [10, 9]], red);
put(7, 4, red); put(14, 4, red);
rect(8, 4, 2, 4, light);
rect(9, 10, 4, 1, K);
rect(8, 2, 1, 2, red);
rect(13, 2, 1, 2, red);
const bob = Math.round(Math.sin(w) * 0.6);
ell(4.8, 6 + bob, 1.8, 1.8, light);
ell(16.2, 6 - bob, 1.8, 1.8, red);
put(4, 8 + bob, white); put(6, 8 + bob, white); put(15, 8 - bob, white); put(17, 8 - bob, white);
for (const [x, y] of [[9, 5], [12, 6], [10, 8], [8, 13], [12, 12], [6, 16], [10, 16], [14, 16], [15, 13]]) put(x + (y > 11 ? Math.round(sw * (y - 11) * 0.14) : 0), y, white);
// 胸の花
put(13, 4, "#ffd85a"); put(14, 4, "#ff8a70"); put(13, 3, "#ff8a70"); put(14, 5, "#3a9a4a");
if (t % 24 < 12) { dot(3, 11, "#ffd85a"); dot(18, 3, "#ffd85a"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return flamenco_dress_8bit;
},
function(){
const diaphragm_muscle_8bit = (() => {
  // 呼吸を支える横隔膜　12fps・48コマ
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
const br = (1 - Math.cos(t * TAU / 48)) / 2;
const drop = br * 2;
// 肺
for (const s of [-1, 1]) {
  const cx = 10.5 + s * 4.3;
  ell(cx, 9 + br, 3 + br * 0.4, 4 + br * 1.2, (x, y, nx, ny) => (nx + ny < -0.6 ? "#ffdcd8" : nx + ny > 0.7 ? "#c8607c" : "#ee8c9c"));
  put(cx - s, 9, "#c8607c"); put(cx, 10, "#c8607c"); put(cx, 11 + br, "#c8607c");
}
rect(10, 3, 2, 6, "#dcc4cc");
rect(10, 5, 2, 1, "#8a6a80");
put(9, 9, "#dcc4cc"); put(12, 9, "#dcc4cc");
// 上下する横隔膜
for (let x = 2; x <= 19; x++) {
  const n = (x - 10.5) / 8.5;
  const y = Math.round(13.5 + drop + 2.5 * n * n);
  put(x, y, "#ff8468"); put(x, y + 1, "#e04a40"); put(x, y + 2, x % 3 ? "#bc2c30" : "#8c1824");
}
for (const y of [6, 9, 12]) { dot(1, y + 1, "#d8c8a8"); dot(2, y, "#d8c8a8"); dot(20, y + 1, "#d8c8a8"); dot(19, y, "#d8c8a8"); }
// 吐く息の輪
if (t >= 24) {
  const k = (t - 24) / 24;
  const y = 3 - k * 1.5, rx = 2 + k * 4;
  for (const [dx, dy] of [[-1, 0], [1, 0], [-0.6, -0.9], [0.6, -0.9], [0, -1]]) dot(10.5 + dx * rx, y + dy, k < 0.6 ? "#5ca8e8" : "#a8dcff");
} else {
  const k = t / 24;
  for (const s of [-1, 1]) { const x = 10.5 + s * (7 - k * 4); dot(x, 2 + k, "#5ca8e8"); dot(x + s, 1 + k, "#a8dcff"); }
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
return diaphragm_muscle_8bit;
},
function(){
const yut_sticks_8bit = (() => {
  // 棒投げ遊びのユンノリ　12fps・48コマ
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
// 盤と点
poly([[5, 13], [17, 13], [20, 20], [2, 20]], "#ecd09c");
rect(2, 19, 18, 1, "#b08858");
for (const [x, y] of [[6, 14], [9, 14], [12, 14], [15, 14], [5, 16], [16, 16], [10, 16], [11, 16], [4, 18], [8, 18], [13, 18], [17, 18]]) put(x, y, "#8a4a2c");
// 進む駒
const hop = t >= 30 && t < 42 ? (t - 30) / 12 : t >= 42 ? 1 : 0;
const k = t < 6 ? 1 - t / 6 : hop;
const px = Math.round(5 + 10 * k), py = Math.round(17 - Math.sin(k * Math.PI) * 4);
rect(px, py, 3, 2, "#1c86a8");
put(px + 1, py - 1, "#8ae8f0");
put(px, py, "#34bcd4");
// 宙を舞う四本の棒
const u = t < 30 ? t / 30 : 1;
[[4, 8, 1.3, 1], [8, 7, -1.1, 0], [13, 8, 0.9, 1], [17, 7, -1.45, 1]].forEach(([lx, ly, la, face], i) => {
  const h = 4 * u * (1 - u);
  const x = lx + Math.sin(u * Math.PI) * (i - 1.5) * 0.6, y = ly - h * (4 - (i % 2));
  const a = la + (u < 1 ? u * TAU * (i % 2 ? -1 : 1) * (1 + (i > 1)) : 0);
  const flat = u < 1 && u > 0 ? Math.floor(u * 10 + i) % 2 === 0 : face === 1;
  const dx = Math.cos(a) * 3, dy = Math.sin(a) * 3;
  const side = Math.abs(dy) > Math.abs(dx);
  line(x - dx, y - dy, x + dx, y + dy, flat ? "#fdeac0" : "#cc9050");
  line(x - dx + (side ? 1 : 0), y - dy + (side ? 0 : 1), x + dx + (side ? 1 : 0), y + dy + (side ? 0 : 1), flat ? "#d0a870" : "#844624");
  if (flat) put(x, y, "#b0302c");
});
if (t >= 30 && t < 36) { dot(2, 12, "#eaac2c"); dot(19, 11, "#eaac2c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return yut_sticks_8bit;
},
function(){
const booth_seat_8bit = (() => {
  // 喫茶店のボックス席　12fps・48コマ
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
const sink = Math.round((1 - Math.cos(t * TAU / 24)) / 2);
const lit = t < 40 || t >= 44;
for (const s of [false, true]) {
  const R = (x, y, w, h, c) => rect(s ? 22 - x - w : x, y, w, h, c);
  R(2, 4, 4, 11, "#a81e30");
  R(3, 3, 2, 1, "#a81e30");
  R(2, 4, 1, 11, "#f47058");
  R(4, 7, 1, 1, "#ffd85a");
  R(4, 11, 1, 1, "#ffd85a");
  R(2, 15, 6, 4, "#8a4828");
  R(3, 16, 4, 2, "#622e1e");
  const d = s ? 0 : sink;
  R(5, 12 + d, 3, 3 - d, "#d43a38");
  R(5, 12 + d, 3, 1, "#f47058");
}
// 卓とランプ
rect(10, 13, 2, 6, "#b46c38");
rect(9, 19, 4, 1, "#622e1e");
rect(9, 12, 4, 1, "#f4dcb8");
rect(10, 9, 2, 3, "#cf8d1e");
const shade = lit ? "#ffe478" : "#c8601c";
rect(10, 5, 2, 1, shade);
rect(9, 6, 4, 2, shade);
rect(8, 8, 6, 1, lit ? "#ffc040" : "#c8601c");
if (lit) {
  dot(8, 10, "#ffc040"); dot(13, 10, "#ffc040");
  dot(10, 2, "#ffd040"); dot(11, 2, "#ffd040");
  if (t % 16 < 8) { dot(8, 3, "#ffd040"); dot(13, 3, "#ffd040"); }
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
return booth_seat_8bit;
},
function(){
const egg_cream_soda_8bit = (() => {
  // 泡立つエッグクリーム　12fps・48コマ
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
const a = t * TAU / 24;
const rise = (1 - Math.cos(t * TAU / 48)) / 2;
const sx = Math.round(Math.sin(a));
// 筋入りグラス
for (let y = 8; y <= 19; y++) {
  const inset = y >= 16 ? 1 : 0;
  for (let x = 6 + inset; x <= 15 - inset; x++) {
    const rib = x === 8 || x === 12;
    const mix = 12 + Math.round(Math.sin(x * 0.9 - a) * 0.6);
    put(x, y, y >= 19 ? "#c8e4f8" : y < mix ? (rib ? "#f4dcb4" : "#c89468") : rib ? "#ac6838" : x > 12 ? "#5c2c1c" : "#86462a");
  }
}
rect(7, 9, 1, 8, "#eefaff");
for (let i = 0; i < 3; i++) put(9 + i * 2, 18 - ((t * 0.25 + i * 2) % 6), "#f4dcb4");
// 泡
const h = rise * 1.8;
rect(5, 7, 12, 2, "#f2ecf0");
ell(7.5, 6.5 - h * 0.4, 2.6, 2.2, "#ffffff");
ell(13.5, 6.5 - h * 0.5, 2.6, 2.2, "#f2ecf0");
ell(10.5, 6 - h, 3, 2.6, "#ffffff");
for (const x of [6, 9, 12, 15]) put(x, 9, "#d8ccd8");
put(9 + sx, 7, "#d8ccd8"); put(12 - sx, 6, "#d8ccd8");
// 長いさじ
line(12 + sx, 8, 15 + sx, 3, "#98a4c0");
rect(15 + sx, 2, 2, 2, "#d0dcec");
put(11 - sx, 15, "#d0dcec"); put(11 - sx, 16, "#98a4c0");
if (t % 24 < 12) { dot(3, 3, "#5ca8e8"); dot(3, 4, "#9cd4ff"); }
else { dot(18, 13, "#5ca8e8"); dot(18, 14, "#9cd4ff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return egg_cream_soda_8bit;
},
function(){
const jumping_jack_puppet_8bit = (() => {
  // 紐引き手足人形　12fps・48コマ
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
const u = (t % 24) / 24;
const o = u < 0.3 ? u / 0.3 : u < 0.55 ? 1 : u < 0.85 ? 1 - (u - 0.55) / 0.3 : 0;
const e = o * o * (3 - 2 * o);
const red = "#d8303a", blue = "#3470d8", gold = "#ffc43a", skin = "#ffc79c";
line(10, 16, 10, 18 + e, "#c89058", dot);
dot(10, 19, gold); dot(11, 19, "#cf8d1e");
for (const s of [-1, 1]) {
  const X = (x) => (s < 0 ? x : 21 - x);
  // 脚
  const la = Math.PI / 2 + (0.08 + 0.75 * e);
  const lx = 9 + Math.cos(la) * 4, ly = 14 + Math.sin(la) * 4;
  line(X(9), 14, X(lx), ly, s < 0 ? red : blue);
  rect(Math.min(X(lx), X(lx - 1)), ly + 1, 2, 1, "#86462a");
  // 腕
  const aa = Math.PI / 2 + (0.45 + 1.7 * e);
  const ax = 7 + Math.cos(aa) * 4, ay = 10 + Math.sin(aa) * 4;
  line(X(7), 10, X(ax), ay, s < 0 ? blue : red);
  put(X(ax), ay, skin);
}
rect(8, 10, 3, 5, red);
rect(11, 10, 3, 5, blue);
put(10, 11, gold); put(11, 13, gold);
rect(8, 14, 6, 1, gold);
// 顔と帽子
rect(8, 5, 6, 4, skin);
rect(9, 9, 4, 1, skin);
put(9, 6, K); put(12, 6, K);
put(10, 7, "#ff5a5a"); put(11, 7, "#ff5a5a");
put(10, 8, "#a31a30"); put(11, 8, "#a31a30");
rect(8, 4, 6, 1, gold);
rect(8, 3, 3, 1, red); rect(11, 3, 3, 1, blue);
put(9, 2, red); put(12, 2, blue);
const bob = Math.round(e * Math.sin(t * TAU / 8));
put(7, 3, red); put(14, 3, blue);
put(6, 4 + bob, gold); put(15, 4 + bob, gold);
if (e > 0.9) { dot(3, 16, "#eaac2c"); dot(18, 16, "#eaac2c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jumping_jack_puppet_8bit;
},
function(){
const kabaddi_raid_8bit = (() => {
  // カバディの攻め込み　12fps・48コマ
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
const step = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const reach = step(0, 16) * (1 - step(24, 30));
const jump = t >= 24 && t < 38 ? Math.sin((t - 24) / 14 * Math.PI) : 0;
const grab = step(10, 26) * (1 - step(32, 46));
// コートと中線
rect(3, 17, 16, 3, "#d89c60");
rect(2, 19, 18, 1, "#8a5434");
rect(10, 17, 2, 3, "#ffffff");
const rows = [
  ".hhh..",
  "hbbbb.",
  "hhsKs.",
  ".ssss.",
  ".ooo..",
  "soooo.",
  ".ooo..",
  ".kkkk.",
  "ss..s.",
  "s...ss"
];
const fighter = (x, y, flip, shirt, skin, hand) => {
  art(x, y, rows, { h: "#2c1c24", b: shirt, s: skin, K: K, o: shirt, k: "#342844" }, flip);
  const sx = flip ? x + 1 : x + 4, dir = flip ? -1 : 1;
  const len = 1 + Math.round(hand * 3);
  for (let i = 0; i <= len; i++) put(sx + dir * i, y + 5 - (i > 1 ? 1 : 0), skin);
  put(sx + dir * len, y + 3, skin);
};
fighter(Math.round(2 + reach), Math.round(8 - jump * 4), false, "#ee6c20", "#d4834c", reach);
fighter(Math.round(14 - grab), 8, true, "#2c5cc4", "#e49a64", grab);
if (jump > 0.3) { dot(3, 17, "#ffffff"); dot(5, 16, "#8a94b4"); dot(7, 17, "#8a94b4"); }
if (t >= 16 && t < 28) { dot(10, 5, "#eaac2c"); dot(11, 6, "#ffd040"); dot(12, 5, "#eaac2c"); dot(11, 4, "#eaac2c"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kabaddi_raid_8bit;
}
]);
