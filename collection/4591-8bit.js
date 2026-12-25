window.pixelBatch("4591-8bit",[
function(){
const puppy_ears_8bit = (() => {
  // しょんぼり垂れ犬耳　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  let u;
  if (t < 16) u = 0.12 - 0.12 * Math.sin(t / 16 * Math.PI);
  else if (t < 22) u = 0.12 + (t - 16) / 6 * 1.03;
  else if (t < 32) u = 1 + 0.15 * Math.cos((t - 22) * 1.3) * (1 - (t - 22) / 10);
  else u = 1 - (t - 32) / 16 * 0.88;
  const rise = Math.round(u);
  // カチューシャ
  part(() => {
    for (let a = 0; a <= 40; a++) {
      const an = Math.PI + a * Math.PI / 40;
      put(11.5 + Math.cos(an) * 5.5, 12 + Math.sin(an) * 6.5, "#e86a80");
      put(11.5 + Math.cos(an) * 5, 12 + Math.sin(an) * 5.5, "#c83c60");
    }
    line(9, 5, 12, 5, "#ffb4c0");
  });
  [-1, 1].forEach(s => {
    const px = 11.5 + s * 4, py = 8 - rise;
    const ang = 0.04 + u * 0.24;
    const drop = (1 - u) * 1.2;
    const at = d => [px + s * Math.sin(ang) * d, py + Math.cos(ang) * d];
    part(() => {
      const a = at(1), m = at(5), b = at(7.8 + drop);
      ell(a[0], a[1], 2.4, 2.4, "#b06a30");
      ell(m[0], m[1], 2.8, 3.6, s < 0 ? "#b06a30" : "#8c4a22");
      ell(b[0], b[1], 2.4, 2.8, "#8c4a22");
      put(b[0] - 1, b[1] + 3, "#6a3418"); put(b[0] + 1, b[1] + 3, "#6a3418");
      put(a[0] - 1, a[1] - 1, "#e4ac64"); put(a[0], a[1] - 2, "#e4ac64");
      put(m[0] + s * 2, m[1], "#cc8a44"); put(m[0] + s * 2, m[1] + 2, "#cc8a44");
    });
    part(() => {
      const m = at(6 + drop * 0.5);
      ell(m[0], m[1], 1.2, 3, "#e89c88");
      put(m[0], m[1] + 1, "#f8bca8");
    }, "#8c4a22");
    part(() => { rect(Math.round(px - 1), py, 3, 2, "#e86a80"); put(px, py, "#ff9cac"); });
  });
  // 気持ちのマーク
  if (t >= 20 && t < 32) {
    const k = Math.floor((t - 20) / 4);
    spark(11, 15 - k, 1, "#ffb020", "#fff4a0");
    fx(9, 10 - k, "#ff7030"); fx(14, 10 - k, "#ff7030"); fx(11, 9 - k, "#ff7030"); fx(12, 9 - k, "#ff7030");
  }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return puppy_ears_8bit;
},
function(){
const hedge_maze_8bit = (() => {
  // 生け垣の巨大迷路　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const map = [
    "#########",
    "#.......#",
    "#.#####.#",
    "#.#...#.#",
    "#.#.....#",
    "#.#####.#",
    "#.....#.#",
    "#.#.....#",
    "####.####"
  ];
  const wall = (i, j) => j >= 0 && j < 9 && map[j][i] === "#";
  for (let j = 0; j < 9; j++) {
    for (let i = 0; i < 9; i++) {
      const x = 3 + i * 2, y = 3 + j * 2;
      if (!wall(i, j)) { rect(x, y, 2, 2, "#f0d898"); continue; }
      rect(x, y, 2, 2, "#4ca040");
      if (!wall(i, j - 1)) line(x, y, x + 1, y, "#a8e468");
      else put(x, y, "#5cb048");
      if (!wall(i, j + 1)) line(x, y + 1, x + 1, y + 1, "#2c6c38");
    }
  }
  // 中央の旗へ進む光の点
  const route = [[4, 8], [4, 7], [5, 7], [6, 7], [7, 7], [7, 6], [7, 5], [7, 4], [6, 4], [5, 4], [4, 4]]
    .map(c => [3 + c[0] * 2, 3 + c[1] * 2]);
  const at = s => {
    const i = Math.min(route.length - 2, Math.floor(s)), f = Math.min(1, s - i);
    return [Math.round(route[i][0] + (route[i + 1][0] - route[i][0]) * f), Math.round(route[i][1] + (route[i + 1][1] - route[i][1]) * f)];
  };
  const s = Math.min(1, t / 40) * (route.length - 1);
  for (let k = 3; k >= 1; k--) {
    if (s - k * 0.8 < 0) continue;
    const c = at(s - k * 0.8);
    put(c[0], c[1], "#ff9c30");
  }
  // 旗
  part(() => {
    line(11, 6, 11, 12, "#ffffff");
    for (let i = 0; i < 5; i++) {
      const w = Math.sin(p * 3 - i * 0.9);
      const o = i > 2 && w > 0.3 ? 1 : 0;
      rect(12 + i, 6 + o, 1, i > 3 ? 2 : 3, w > 0 ? "#ff6450" : "#d42c38");
    }
    put(11, 5, "#ffcc30");
  });
  const c = at(s);
  part(() => { rect(c[0], c[1], 2, 2, "#fff8b0"); put(c[0], c[1], "#ffffff"); }, "#d87810");
  if (t >= 40) spark(c[0], c[1], t % 4 < 2 ? 2 : 1, "#ffe040", "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hedge_maze_8bit;
},
function(){
const pressure_washer_8bit = (() => {
  // 高圧洗浄機　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const jit = t % 4 < 2 ? 0 : 1;
  // 床（左は汚れ、右はぴかぴか）
  part(() => {
    rect(11, 20, 10, 2, "#e4ecf4"); line(11, 21, 20, 21, "#b8c4d8");
    line(11, 20, 14, 20, "#8a6a48"); put(12, 21, "#8a6a48"); put(16, 20, "#8a6a48");
    put(18, 21, "#8894ac"); put(19, 20, "#ffffff");
  });
  // 持ち手
  part(() => {
    line(3, 6 + jit, 3, 11, "#3c3a50"); line(7, 6 + jit, 7, 11, "#3c3a50");
    line(3, 6 + jit, 7, 6 + jit, "#a8a6c0");
  });
  // 黄色い本体
  part(() => {
    poly([[3, 10 + jit], [8, 10 + jit], [10, 13 + jit], [10, 19], [2, 19], [2, 12 + jit]], (x, y) => x < 4 ? "#ffe050" : x > 7 ? "#dc9410" : "#ffc41c");
    rect(3, 14 + jit, 6, 4, "#3c3a50"); line(4, 16 + jit, 7, 16 + jit, "#1c1a2c");
    put(4, 14 + jit, t % 12 < 6 ? "#70f088" : "#2c9c50");
    rect(5, 11 + jit, 2, 2, "#d8343c");
  });
  // 車輪
  [3, 8].forEach(x => part(() => { rect(x - 1, 19, 3, 3, "#2a2234"); put(x, 20, "#d8dee8"); }));
  // ホース
  part(() => {
    line(10, 15, 12, 14, "#4a4866"); line(12, 14, 10, 10, "#4a4866");
    line(10, 10, 10, 6, "#4a4866"); line(10, 6, 12, 4, "#8886a8");
  });
  // 噴射銃
  part(() => {
    line(14 + jit, 5, 13 + jit, 8, "#3c3a50");
    line(12 + jit, 4, 16 + jit, 4, "#ffe050"); line(12 + jit, 5, 16 + jit, 5, "#dc9410");
  });
  part(() => {
    line(16 + jit, 5, 19 + jit, 9, "#d8dee8"); put(19 + jit, 9, "#3c3a50"); put(18 + jit, 9, "#3c3a50");
  });
  // 扇の水流
  for (let i = 0; i < 5; i++) {
    const ex = 12 + i * 2, ey = 19;
    for (let k = 1; k <= 9; k++) {
      const x = 19 + jit + (ex - 19 - jit) * k / 9, y = 10 + (ey - 10) * k / 9;
      const q = ((k - t + i * 3) % 6 + 6) % 6;
      if (q < 4) fx(x, y, q < 1 ? "#ffffff" : i % 2 ? "#8cd4fa" : "#48a8ec");
    }
  }
  // しぶきと光
  const k = Math.floor(t / 3) % 4;
  fx(11 - (k > 1 ? 1 : 0), 18 - k % 3, "#68c0f4"); fx(20, 18 - (k + 2) % 3, "#68c0f4");
  if (t % 24 < 10) spark(18, 15, t % 24 < 5 ? 2 : 1, "#ffc820", "#fff6a0");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pressure_washer_8bit;
},
function(){
const mix_juice_8bit = (() => {
  // 喫茶店のミックスジュース　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const sw = Math.round(Math.sin(p));
  // コースター
  part(() => { ell(11.5, 20, 7.5, 1.6, "#c87c40"); line(7, 20, 16, 20, "#eaa862"); });
  // 脚
  part(() => { rect(10, 16, 4, 3, "#c4e4f0"); line(10, 16, 10, 18, "#ffffff"); line(13, 16, 13, 18, "#8cb8cc"); line(8, 19, 15, 19, "#ffffff"); });
  // 曲がったストロー
  part(() => {
    line(12, 11, 15 + (sw > 0 ? 1 : 0), 4, "#ffffff"); line(15 + (sw > 0 ? 1 : 0), 4, 19 + sw, 3, "#ffffff");
    put(13, 8, "#e8404c"); put(14, 6, "#e8404c"); put(17 + sw, 3, "#e8404c"); put(19 + sw, 3, "#e8404c");
  });
  // 丸いグラス
  part(() => {
    poly([[5, 9], [19, 9], [19, 12], [16, 16], [8, 16], [5, 12]], (x, y) => {
      if (y < 10) return "#e4f6fc";
      if (x < 7) return "#ffe9a8";
      if (x > 16 || y > 14) return "#f0a838";
      return (x * 3 + y * 7) % 11 === 0 ? "#ffe08a" : "#fcbc48";
    });
    line(7, 11, 7, 13, "#ffffff");
  });
  // 泡立つ果汁の泡
  part(() => {
    for (let i = 0; i < 4; i++) {
      const r = 1.5 + Math.max(0, Math.sin(p * 2 + i * 1.7)) * 0.7;
      ell(8 + i * 2.6, 9, r, r, "#fff4d8");
    }
    line(6, 10, 18, 10, "#ffe6b0");
    put(9, 9, "#ffffff"); put(14, 8, "#ffffff");
  }, "#c88c40");
  // ふくらむ泡
  [[10, 6, 0], [13, 5, 12]].forEach(b => {
    const k = (t + b[2]) % 24;
    if (k < 9) fx(b[0], b[1] + 1, "#fff4d8");
    else if (k < 19) part(() => { rect(b[0], b[1], 2, 2, "#fff4d8"); put(b[0], b[1], "#ffffff"); }, "#c88c40");
    else { fx(b[0] - 1, b[1], "#ffe6b0"); fx(b[0] + 2, b[1], "#ffe6b0"); fx(b[0], b[1] - 1, "#ffe6b0"); }
  });
  // 果物の切れ端
  part(() => {
    ell(6, 7.5, 3.4, 3.4, (nx, ny) => nx * nx + ny * ny > 0.6 ? "#f08a18" : "#ffc848");
    put(6, 7, "#fff0c8"); put(5, 7, "#fff0c8"); put(7, 7, "#fff0c8"); put(6, 6, "#fff0c8"); put(6, 8, "#fff0c8");
  });
  part(() => { ell(18, 9, 2.2, 2, "#f4d060"); put(17, 8, "#fffad0"); put(18, 9, "#a87820"); });
  // 水滴
  fx(8, 12 + Math.floor((t % 24) / 6), "#ffffff");
  fx(15, 11 + Math.floor(((t + 12) % 24) / 6), "#c4ecff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return mix_juice_8bit;
},
function(){
const balloon_arch_8bit = (() => {
  // バルーンアーチ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const sets = [["#c8487c", "#f078a0", "#ffd4e4"], ["#2c90b0", "#4cbcd8", "#d0f8fc"], ["#b87c18", "#ffcc40", "#fff2a8"]];
  const balloon = (x, y, c) => {
    part(() => {
      ell(x, y, 2.2, 2.2, sets[c][1]);
      put(x - 1, y - 1, sets[c][2]);
      put(x + 1, y + 1, sets[c][0]);
    }, sets[c][0]);
  };
  // 土台
  [5, 18].forEach(x => part(() => {
    rect(x - 2, 19, 5, 2, "#d0c8dc"); line(x - 2, 19, x + 2, 19, "#ffd458"); line(x - 2, 20, x - 1, 20, "#f4f0f8");
  }));
  // 脚
  [[5, 17, 1, 1], [18, 17, 0, 4], [5, 14, 2, 2], [18, 14, 1, 3]].forEach(b => balloon(b[0], b[1] + (Math.sin(p * 2 + b[3]) > 0.6 ? 1 : 0), b[2]));
  // 弓形
  [0, 8, 1, 7, 2, 6, 3, 5, 4].forEach(i => {
    const a = Math.PI + i * Math.PI / 8;
    const x = Math.round(11.5 + Math.cos(a) * 6.5);
    const y = Math.round(12 + Math.sin(a) * 6.6) + Math.round(Math.sin(p * 2 + i * 0.9) * 0.6);
    balloon(x, y, i % 3);
  });
  // 紙吹雪
  for (let i = 0; i < 9; i++) {
    const y = 3 + ((i * 7) % 18 + Math.floor(t * 18 / 48)) % 18;
    const x = [9, 12, 15, 10, 13, 3, 20, 11, 14][i] + (Math.sin(p * 2 + i) > 0.5 ? 1 : 0);
    if (i < 5 && y < 10) continue;
    fx(x, y, ["#ff5c94", "#30b8dc", "#ffbc20", "#a878f0"][i % 4]);
  }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return balloon_arch_8bit;
},
function(){
const luge_sled_8bit = (() => {
  // リュージュ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const bob = t % 6 < 3 ? 0 : 1;
  const tilt = Math.round(Math.sin(p));
  const flow = t * 2;
  // 氷の溝
  part(() => {
    poly([[2.5, 14], [7, 17], [16, 18], [22, 15], [22, 20], [19, 22], [5, 22], [2.5, 20]], (x, y) => {
      const s = ((x - flow + y * 2) % 8 + 8) % 8;
      if (y < 18) return s < 3 ? "#ffffff" : "#d0ecfc";
      if (y < 20) return s < 2 ? "#d0ecfc" : "#80b4e4";
      return "#5484c0";
    });
  });
  const yl = x => bob + (x < 9 ? -Math.max(0, -tilt) : x > 15 ? -Math.max(0, tilt) : 0);
  const seg = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) put(x, y + yl(x), c); };
  // そり
  part(() => { seg(5, 19, 17, "#c4ccdc"); put(4, 16 + yl(4), "#e8ecf8"); put(3, 15 + yl(3), "#e8ecf8"); });
  part(() => { seg(5, 18, 14, "#ee4444"); seg(6, 19, 15, "#b01c30"); seg(6, 10, 14, "#ff8c74"); });
  // 仰向けの選手
  part(() => { seg(5, 11, 11, "#6c9cf0"); seg(5, 12, 12, "#2c58c0"); seg(6, 12, 13, "#1c3480"); });
  part(() => { seg(3, 4, 10, "#f4f0f8"); seg(3, 4, 11, "#ee4444"); seg(3, 4, 12, "#f4f0f8"); });
  part(() => {
    seg(12, 15, 9, "#80b0ff"); seg(11, 16, 10, "#3068d8"); seg(11, 16, 11, "#ffd838"); seg(11, 16, 12, "#3068d8"); seg(12, 15, 13, "#2450ac");
  });
  part(() => { seg(11, 13, 13, "#2450ac"); put(10, 13 + bob, "#d8343c"); });
  // ヘルメット
  part(() => {
    const y = 8 + yl(18);
    ell(18, y, 3.2, 3, "#f04c44");
    line(16, y - 2, 19, y - 2, "#ff8c6c"); put(17, y - 2, "#ffc4a8");
    line(16, y - 1, 20, y - 1, "#ffd838");
    line(15, y, 17, y, "#a8ecff"); line(15, y + 1, 17, y + 1, "#203c6c");
    put(16, y + 2, "#f8c89c");
  });
  // 手前の氷の縁
  for (let x = 4; x <= 20; x++) put(x, 20, ((x - flow) % 6 + 6) % 6 < 2 ? "#ffffff" : "#c4e4fa");
  // 氷片と速度線
  for (let i = 0; i < 4; i++) {
    const k = ((t + i * 3) % 12) / 12;
    fx(19 + Math.round(k * 3), 17 - Math.round(Math.sin(k * 3) * (2 + i)), i % 2 ? "#90ccf4" : "#ffffff");
  }
  [[9, 4, 0], [5, 7, 5], [15, 2, 9]].forEach(l => {
    const o = Math.floor(((t + l[2]) % 12) / 3);
    for (let k = 0; k < 4; k++) fx(l[0] - 2 + o + k, l[1], k < 2 ? "#68b0ec" : "#c4e4fa");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return luge_sled_8bit;
},
function(){
const ittan_momen_8bit = (() => {
  // 一反木綿　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const mid = x => 11.5 + Math.sin(x * 0.48 - p * 2) * (0.8 + Math.max(0, x - 5) * 0.09);
  const hb = Math.round(Math.sin(p * 2) * 0.6);
  // 奥の手
  part(() => {
    const m = Math.round(mid(9));
    line(9, m - 4, 11, m - 6 + hb, "#d8d0d8"); rect(11, m - 7 + hb, 2, 2, "#d8d0d8");
  });
  // くるりと丸まる尾
  const ty = Math.round(mid(18));
  part(() => {
    [[17, 0], [18, 0], [19, 0], [20, -1], [20, -2], [20, -3], [19, -4], [18, -4], [17, -3], [17, -2], [18, -2]].forEach((q, i) => {
      rect(q[0], ty + q[1], 1, i < 3 ? 2 : 1, i < 6 ? "#f2eee6" : "#ffffff");
    });
    put(19, ty - 1, "#d4cbd6");
  });
  // 細長い白布
  part(() => {
    for (let x = 3; x <= 18; x++) {
      const m = mid(x);
      const h = x === 3 ? 2 : x === 4 ? 3 : x < 11 ? 4 : x < 15 ? 3 : 2;
      const s = Math.cos(x * 0.48 - p * 2);
      for (let y = Math.round(m) - h; y <= Math.round(m) + h - 1; y++) {
        const edge = y === Math.round(m) + h - 1;
        put(x, y, edge ? "#b0a4be" : x < 12 ? "#fffdf6" : s > 0.3 ? "#ffffff" : s > -0.35 ? "#f2eee6" : "#d4cbd6");
      }
    }
  });
  // 二つの目
  const ey = Math.round(mid(6)) - 2;
  const blink = t > 30 && t < 34;
  [5, 10].forEach(x => {
    if (blink) { line(x, ey + 1, x + 1, ey + 1, "#251728"); return; }
    rect(x, ey, 2, 3, "#251728"); put(x, ey, "#ffffff");
  });
  put(4, ey + 3, "#f8a8a8"); put(12, ey + 3, "#f8a8a8");
  put(7, ey + 3, "#8c3448"); put(8, ey + 3, "#8c3448");
  // 手前の手
  part(() => {
    const m = Math.round(mid(10));
    line(10, m + 2, 12, m + 5 - hb, "#f2eee6"); rect(12, m + 5 - hb, 3, 2, "#ffffff");
    put(14, m + 6 - hb, "#d4cbd6");
  });
  // 風
  [[2, 4, 0], [13, 3, 11], [3, 20, 19], [14, 19, 5]].forEach(w => {
    const o = Math.floor(((t + w[2]) % 24) / 3);
    if (o > 5) return;
    fx(w[0] + o, w[1], "#8ccce8"); fx(w[0] + o + 1, w[1], "#8ccce8"); fx(w[0] + o + 2, w[1], "#c8ecfa");
  });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ittan_momen_8bit;
},
function(){
const sombrero_8bit = (() => {
  // ソンブレロ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const step = Math.PI * 2 / 8;
  const spin = t / 48 * step * 2;
  const bob = Math.round(Math.sin(p * 2) * 0.6);
  const cy = 14 + bob;
  const tassel = a => {
    const x = Math.round(11 + Math.cos(a) * 7.4), y = Math.round(cy + Math.sin(a) * 3.4);
    const s = Math.round(Math.sin(p * 4 + a * 2) * 0.7);
    const col = Math.floor((a - spin) / step + 80.5) % 2;
    part(() => {
      put(x, y + 1, "#8a5a20");
      rect(x + s, y + 2, 2, 2, col ? "#d8343c" : "#2ca054");
      put(x + s, y + 2, col ? "#ff7a68" : "#70dc80");
    });
  };
  const all = [];
  for (let i = 0; i < 8; i++) all.push((i * step + spin) % (Math.PI * 2));
  all.filter(a => Math.sin(a) < 0).forEach(tassel);
  // 反り返るつば
  part(() => {
    ell(11.5, cy, 9, 4, (nx, ny, x) => {
      const d = nx * nx + ny * ny;
      if (d > 0.68) return ny < 0 ? "#fce898" : "#f0cc6c";
      if (d > 0.4) {
        const u = Math.floor((Math.atan2(ny, nx) - spin) / step * 2 + 80) % 2;
        return u ? "#d8343c" : "#2ca054";
      }
      return x < 11 ? "#f0cc6c" : "#dcac48";
    });
  });
  // 高い山
  part(() => {
    poly([[7, cy], [9, 5 + bob], [11, 4 + bob], [13, 4 + bob], [15, 5 + bob], [17, cy]], (x, y) => x < 10 ? "#fce898" : x < 13 ? "#f0cc6c" : x < 15 ? "#dcac48" : "#bc842c");
    line(8, cy, 15, cy, "#bc842c");
    put(11, 6 + bob, "#dcac48"); put(13, 6 + bob, "#bc842c");
  });
  // 刺繍の帯
  const shift = Math.floor(t / 3);
  for (let x = 8; x <= 15; x++) {
    const k = (x - shift % 4 + 4) % 4;
    put(x, cy - 4, "#2ca054"); put(x, cy - 3, k < 2 ? "#d8343c" : "#2ca054"); put(x, cy - 2, "#d8343c");
    if (k === 0) put(x, cy - 3, "#ffd838");
  }
  all.filter(a => Math.sin(a) >= 0).forEach(tassel);
  if (t % 24 < 8) spark(9, 6 + bob, 1, "#fff6b0", "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return sombrero_8bit;
},
function(){
const warthog_8bit = (() => {
  // イボイノシシ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  const bob = Math.round(Math.abs(Math.sin(p * 4))) - 0;
  const sw = Math.round(Math.sin(p * 4));
  const leg = (x, ph, col) => {
    const s = Math.round(Math.sin(p * 4 + ph)), lift = Math.cos(p * 4 + ph) > 0.5 ? 1 : 0;
    part(() => {
      line(x, 16, x + s, 19 - lift, col); line(x + 1, 16, x + 1 + s, 19 - lift, col);
      line(x + s, 20 - lift, x + 1 + s, 20 - lift, "#2a1c28");
    });
  };
  leg(13, Math.PI, "#5a484c"); leg(18, 0, "#5a484c");
  // ぴんと立てた尻尾
  part(() => { line(18, 12 - bob, 19, 10 - bob, "#6e5a58"); line(19, 10 - bob, 19 + (sw > 0 ? 1 : 0), 6 - bob, "#8c7670"); });
  part(() => { rect(18 + (sw > 0 ? 1 : 0), 4 - bob, 2, 3, "#543c44"); });
  // 胴
  part(() => {
    ell(14.5, 13.5 - bob, 5.2, 3.6, (nx, ny, x, y) => ny < -0.4 ? "#a89088" : ny > 0.5 ? "#6e5a58" : "#8c7670");
  });
  leg(10, 0, "#a89088"); leg(15, Math.PI, "#a89088");
  // 黒いたてがみ
  part(() => {
    poly([[8.5, 8 - bob], [13, 6.5 - bob], [19, 11 - bob], [13, 12 - bob]], "#43303a");
    for (let i = 0; i < 5; i++) {
      const o = Math.sin(p * 4 - i) > 0.3 ? 1 : 0;
      put(10 + i * 2, 6 + i - bob - o, "#43303a"); put(10 + i * 2, 7 + i - bob, "#6a4a50");
    }
  });
  // 耳（奥）
  part(() => { line(10, 8 - bob, 11, 4 - bob, "#5a484c"); line(11, 8 - bob, 12, 5 - bob, "#5a484c"); });
  // 大きな頭
  part(() => {
    ell(8.5, 11.5 - bob, 4.3, 4.3, (nx, ny) => nx + ny < -0.6 ? "#c4aca0" : "#a89088");
    poly([[4, 11 - bob], [10, 11 - bob], [7, 18 - bob], [3, 18 - bob]], (x) => x < 5 ? "#c4aca0" : "#a89088");
  });
  // 鼻先
  part(() => {
    rect(3, 16 - bob, 4, 3, "#d09c94"); line(3, 16 - bob, 6, 16 - bob, "#ecc0b0");
    put(3, 17 - bob, "#3c2030"); put(5, 17 - bob, "#3c2030");
  });
  // 耳（手前）
  part(() => {
    line(7, 8 - bob, 6, 4 - bob + sw * 0, "#8c7670"); line(8, 8 - bob, 7, 5 - bob, "#d09c94"); line(9, 8 - bob, 8, 6 - bob, "#8c7670");
  });
  // 目と顔のこぶ
  put(7, 10 - bob, "#1c1018"); put(7, 11 - bob, "#1c1018"); line(6, 9 - bob, 8, 9 - bob, "#33222c");
  put(5, 12 - bob, "#d8c4b4"); put(4, 12 - bob, "#6e5a58");
  part(() => { rect(10, 13 - bob, 2, 2, "#d8c4b4"); });
  // 白く反る牙
  part(() => {
    line(7, 16 - bob, 9, 16 - bob, "#fff8e4"); line(9, 16 - bob, 10, 15 - bob, "#ffffff"); put(9, 14 - bob, "#ffffff");
    put(2, 15 - bob, "#fff8e4"); put(2, 14 - bob, "#ffffff");
  });
  // 土ぼこり
  const k = Math.floor(t / 3) % 4;
  fx(19 + (k >> 1), 19 - (k >> 1), "#c8a878"); fx(20, 20 - k % 2, "#f0dcb4");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return warthog_8bit;
},
function(){
const kushikatsu_8bit = (() => {
  // 串カツの盛り合わせ　12fps・48コマ
  const S = 24;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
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
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 内側の境目にも線を引いて重ねる
  function part(fn, ol) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = ol || K;
    }
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c, c2) {
    fx(x, y, c2 || c);
    for (let k = 1; k <= r; k++) {
      fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(t, p) {
  // 銀の角皿
  part(() => {
    poly([[6, 12], [18, 12], [15, 21], [2.5, 21]], (x, y) => ((x + y - Math.floor(t / 2)) % 24 + 24) % 24 < 2 ? "#f4f8ff" : y < 14 ? "#8c96b4" : "#a4aec8");
    line(5, 12, 15, 12, "#ffffff"); line(3, 20, 13, 20, "#d0d8e8");
  });
  // 皿に並ぶ三本の串
  [3, 7, 11].forEach((x, i) => {
    const top = i === 2 ? 14 : 13;
    put(x, 20, "#ecd098"); put(x + 5, top - 2, "#ecd098"); put(x + 6, top - 3, "#ecd098");
    for (let k = 0; k < 6; k++) {
      const xx = x + Math.round(k * 0.7), yy = 19 - k;
      if (yy < top - 1) continue;
      put(xx, yy, k % 2 ? "#ffe070" : "#f4bc38"); put(xx + 1, yy, "#dc9420"); if (k % 2 === 0) put(xx + 2, yy, "#8a4410");
    }
  });
  // ソース壺
  part(() => {
    ell(16.5, 17, 4, 4, (nx, ny) => nx < -0.4 ? "#b86840" : nx > 0.4 ? "#5c2c20" : "#8a442c");
    line(13, 13, 20, 13, "#b86840"); line(14, 14, 19, 14, "#3c1810");
    rect(15, 16, 4, 3, "#f4e8d0"); line(16, 17, 17, 17, "#c8343c");
  });
  // 浸して持ち上げる串
  const lift = Math.round((0.5 - 0.5 * Math.cos(p)) * 5);
  const y = 8 - Math.min(lift, 4);
  line(18, y - 1, 19, Math.max(3, y - 3), "#ecd098");
  part(() => {
    for (let k = 0; k < 6; k++) {
      const yy = y + k;
      const x = 17 - Math.floor(k / 3);
      const dip = k >= 3;
      put(x, yy, dip ? "#8a3418" : "#ffe070");
      put(x + 1, yy, dip ? "#5c200c" : "#f4bc38");
      if (k > 0 && k < 5) put(x + 2, yy, dip ? "#3c1408" : "#b86a14");
    }
  }, "#4a1c08");
  // 壺の手前の縁
  if (lift < 2) {
    part(() => { line(13, 13, 20, 13, "#b86840"); line(14, 14, 19, 14, "#8a442c"); });
  }
  // 滴るソース
  if (lift > 2) {
    const d = (t % 8) / 8;
    const dy = y + 6 + Math.floor(d * (7 - (y + 6 - 6)));
    if (dy < 13) fx(16, dy, "#5c200c");
  }
  if (t % 24 < 8) spark(7, 14, 1, "#fff6b0", "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    const t = ((frame % N) + N) % N;
    scene(t, t * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kushikatsu_8bit;
}
]);
