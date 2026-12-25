window.pixelBatch("4661-8bit",[
function(){
const surgical_robot_8bit = (() => {
  // 手術支援ロボット　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 本体
    rect(6, 3, 12, 4, "#eef2fa"); rect(7, 2, 10, 1, "#ffffff"); rect(6, 6, 12, 1, "#a8b0cc");
    for (let i = 0; i < 4; i++) put(8 + i * 2 + (i > 1 ? 1 : 0), 4, (f + i * 6) % 24 < 12 ? "#38d8ff" : "#2b79c4");
    // 手術台
    rect(4, 19, 16, 2, "#228882"); rect(5, 18, 14, 1, "#38aca0"); rect(9, 18, 6, 1, "#fdcca4");
    // 左右の三関節腕
    [-1, 1].forEach((s, i) => {
      const a = Math.sin(p + i * 2.1), b = Math.sin(p + i * 2.1 + 2);
      const m = x => s < 0 ? x : 23 - x;
      const ex = 3 + Math.round(0.5 + 0.5 * a), ey = 10 + Math.round(a);
      const wx = 5 + Math.round(b), wy = 14 + Math.round(b);
      line(m(7), 7, m(ex), ey, "#d2d8ea"); line(m(ex), ey, m(wx), wy, "#d2d8ea");
      line(m(wx), wy, m(8), 16, "#8290ac");
      put(m(8), 17, "#ffd54a"); put(m(9), 16, "#ffd54a");
      put(m(ex), ey, (f + i * 8) % 24 < 12 ? "#38d8ff" : "#2b79c4");
      put(m(wx), wy, (f + i * 8 + 12) % 24 < 12 ? "#38d8ff" : "#2b79c4");
    });
    // 中央の内視鏡
    const c = Math.round(Math.sin(p + 4.2));
    layer(() => {
      rect(11, 7, 2, 5 + c, "#a8b0cc");
      rect(10, 12 + c, 4, 2, "#382c48"); put(11, 13 + c, "#d8fbff");
    });
    dot(11, 16 + Math.max(0, c), "#2b79c4"); dot(12, 16 + Math.max(0, c), "#2b79c4");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return surgical_robot_8bit;
},
function(){
const afro_hair_8bit = (() => {
  // アフロヘア　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const b = Math.sin(p * 2) * Math.exp(-((f % 24) / 14));
    const sq = Math.round(b * 1.6), cy = 10 + sq, rx = 8.4 + sq * 0.5, ry = 7.2 - sq * 0.5;
    // 肩と首
    rect(8, 19, 8, 1, "#44b8c0"); rect(6, 20, 12, 1, "#2a92a0");
    rect(10, 17, 4, 2, "#efac86");
    // アフロ
    ell(11.5, cy, rx, ry, "#52281a");
    for (let i = 0; i < 11; i++) {
      const a = i * TAU / 11 + 0.2;
      ell(11.5 + Math.cos(a) * (rx - 1.2), cy + Math.sin(a) * (ry - 1.2), 1.8, 1.8, "#52281a");
    }
    for (const q of [[-5, -3], [-2, -5], [2, -5], [-6, 0], [-3, -2], [1, -3], [5, -1], [-5, 3], [6, 3], [0, -6]]) {
      put(11 + q[0], cy + q[1], "#9c5630"); put(12 + q[0], cy + q[1], "#743a22"); put(11 + q[0], cy + q[1] + 1, "#361a12");
    }
    // 顔
    const fy = 13 + sq;
    ell(11.5, fy, 4.8, 4.6, "#fdcca4");
    rect(5, fy - 1, 2, 2, "#efac86"); rect(17, fy - 1, 2, 2, "#d4856a");
    rect(8, fy - 4, 8, 1, "#52281a"); put(7, fy - 3, "#52281a"); put(10, fy - 3, "#52281a"); put(11, fy - 3, "#52281a"); put(15, fy - 3, "#52281a"); put(16, fy - 3, "#52281a");
    const blink = (f + 12) % 24 < 3;
    for (const x of [9, 14]) {
      if (blink) put(x, fy, K);
      else { put(x, fy - 1, K); put(x, fy, K); }
    }
    put(8, fy + 1, "#ff8a72"); put(15, fy + 1, "#ff8a72");
    rect(11, fy + 2, 2, 1, "#a31a2c");
    // 黄色い櫛
    layer(() => {
      line(14, cy - 7, 20, cy - 3, "#ffd54a");
      for (let i = 0; i < 4; i++) { put(13 + i * 2, cy - 6 + i, "#eaa92a"); put(13 + i * 2, cy - 5 + i, "#eaa92a"); }
    });
    if (f % 24 < 10) { dot(3, 3, "#eaa92a"); dot(2, 3, "#ffd54a"); dot(4, 3, "#ffd54a"); dot(3, 2, "#ffd54a"); dot(3, 4, "#ffd54a"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return afro_hair_8bit;
},
function(){
const chinese_ring_puzzle_8bit = (() => {
  // 知恵の輪　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  // 一か所だけ切れた輪
  function ring(cx, cy, gap, open, c, hi, only) {
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - cx, dy = y - cy, r = Math.sqrt(dx * dx + dy * dy);
      if (r > 5.7 - open * 0.6 || r < 3.5 - open * 0.6) continue;
      let off = Math.abs(Math.atan2(dy, dx) - gap);
      if (off > Math.PI) off = TAU - off;
      if (off < 0.24 + open * 0.2) continue;
      if (only && !only(dx, dy)) continue;
      put(x, y, dx + dy < -4 ? hi : c);
    }
  }
  function scene(f, p, t) {
    const ease = u => u < 0 ? 0 : u > 1 ? 1 : u * u * (3 - 2 * u);
    const twist = ease((t - 0.18) / 0.2) - ease((t - 0.78) / 0.18);
    const sep = ease((t - 0.36) / 0.16) - ease((t - 0.66) / 0.16);
    const wig = t < 0.18 ? Math.sin(t / 0.18 * TAU * 2) : 0;
    const d = 3.2 + sep * 0.4, dy = Math.round(1 + sep * 3 + wig * 0.6);
    const ax = 11.5 - d, ay = 11.5 - dy, bx = 11.5 + d, by = 11.5 + dy;
    const ga = Math.PI - twist * 2.6, gb = -twist * 2.6;
    ring(ax, ay, ga, sep, "#97a6c8", "#ffffff");
    layer(() => ring(bx, by, gb, sep, "#ab909c", "#fff4e4"));
    // 絡み目の下側は銀を手前に
    if (sep < 0.5) layer(() => ring(ax, ay, ga, sep, "#97a6c8", "#cdd8ee", (dx, dy) => dx > 0 && dy > 0));
    if (sep > 0.9) {
      for (const y of [3, 20]) {
        dot(11, y, "#eaa92a");
        if (f % 8 < 4) { dot(10, y, "#ffd54a"); dot(12, y, "#ffd54a"); }
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return chinese_ring_puzzle_8bit;
},
function(){
const home_beer_server_8bit = (() => {
  // 家庭用ビールサーバー　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, p, t) {
    const fill = t < 0.84 ? t / 0.84 : 1 - (t - 0.84) / 0.16;
    const pour = t < 0.84;
    const level = 18 - Math.round(5 * fill);
    // 本体
    rect(2, 19, 19, 2, "#382c48");
    rect(3, 4, 8, 15, "#282236"); rect(4, 3, 6, 1, "#8290ac");
    rect(4, 5, 1, 13, "#8c84ac"); rect(10, 5, 1, 14, "#181424");
    rect(6, 8, 3, 4, "#b4c0d6"); rect(6, 9, 3, 2, "#ffd54a"); put(6, 9, "#ffffff");
    put(6, 15, pour ? "#38d8ff" : "#2b79c4"); put(8, 15, "#f4524a");
    // 注ぎ口とレバー
    rect(11, 6, 4, 2, "#b4c0d6"); rect(13, 8, 2, 2, "#8290ac"); rect(11, 6, 3, 1, "#e6eefa");
    const lv = pour ? 1 : -1;
    line(12, 5, 12 + lv, 3, "#b4c0d6"); rect(12 + lv, 2, 1, 2, "#8676a8");
    // ジョッキ
    layer(() => {
      rect(19, 13, 2, 1, "#e4f6ff"); rect(20, 14, 1, 3, "#b8d8ee"); rect(19, 17, 2, 1, "#b8d8ee");
      rect(12, 11, 7, 10, "#d0ecfc");
      rect(13, level, 5, 20 - level, "#eea418"); rect(14, level, 2, 20 - level, "#ffc830");
      const v = (f / 12) % 1;
      const y = Math.round(19 - v * (19 - level));
      if (y > level) put(16, y, "#fff6c0");
      put(13, 19, "#fff6c0");
    }, "#2b3a66");
    if (pour) for (let y = 10; y < level; y++) put(14, y, (y + f) % 4 < 1 ? "#fff6c0" : "#eea418");
    // 泡
    const h = 1 + Math.round(fill);
    layer(() => {
      rect(13, level - 1, 5, 2, "#fff6e0");
      for (let i = 0; i < 3; i++) {
        const w = Math.sin(p * 3 + i * 2) > 0 ? 1 : 0;
        rect(13 + i * 2, level - h - w + 1, i === 2 ? 1 : 2, h, "#ffffff");
      }
      if (fill > 0.75) rect(19, level - 1, 1, 3, "#fff6e0");
    }, "#8a6a3c");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return home_beer_server_8bit;
},
function(){
const root_beer_float_8bit = (() => {
  // ルートビアフロート　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p, t) {
    const bob = Math.round(Math.sin(p));
    // ストロー
    layer(() => {
      for (let i = 0; i < 10; i++) {
        const c = Math.floor(i / 2) % 2 ? "#ffffff" : "#d42e36";
        put(13 + Math.floor(i / 2), 12 - i, c); put(14 + Math.floor(i / 2), 12 - i, c);
      }
      rect(18, 3, 3, 1, "#d42e36");
    });
    // 取っ手とジョッキ
    layer(() => {
      rect(17, 12, 3, 2, "#cce8f8"); rect(19, 13, 2, 5, "#cce8f8"); rect(17, 17, 3, 2, "#9cc4e0");
      rect(3, 10, 14, 11, "#cce8f8");
      rect(5, 12, 10, 8, "#5c2416"); rect(6, 12, 4, 8, "#84381c");
      rect(4, 12, 1, 8, "#ffffff"); rect(9, 13, 1, 6, "#b85c2a"); rect(13, 13, 1, 6, "#3a1410");
      for (let i = 0; i < 4; i++) {
        const u = (f / (i % 2 ? 24 : 48) + i * 0.31) % 1;
        put(6 + i * 2 + (i > 1 ? 1 : 0), 19 - u * 6, "#f0d0a4");
      }
    }, "#2b3a66");
    // 泡
    layer(() => {
      rect(3, 11, 14, 2, "#fce8c8");
      for (let i = 0; i < 5; i++) {
        const up = Math.sin(p * 2 + i * 1.9) > 0 ? 1 : 0;
        rect(3 + i * 3, 11 - up, 2, 1 + up, "#fff8ea");
      }
      put(3, 13, "#f0d0a4"); put(3, 14 + bob, "#f0d0a4"); put(11, 13, "#f0d0a4");
    }, "#6e4420");
    // バニラ
    layer(() => {
      ell(9, 7 + bob, 4.8, 3.8, "#fbe4ac");
      rect(5, 9 + bob, 9, 2, "#fbe4ac");
      put(7, 4 + bob, "#fffdf0"); put(6, 5 + bob, "#fffdf0"); put(8, 4 + bob, "#fffdf0"); put(7, 5 + bob, "#fff4d0");
      put(10, 7 + bob, "#e8c884"); put(7, 8 + bob, "#e8c884"); put(12, 9 + bob, "#e8c884"); put(5, 10 + bob, "#e8c884"); put(9, 10 + bob, "#e8c884");
    }, "#6e4420");
    for (let i = 0; i < 2; i++) {
      const u = (f / 24 + i / 2) % 1;
      if (u < 0.7) dot(2 + i, 8 - u * 6 + i, "#b88458");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return root_beer_float_8bit;
},
function(){
const herbarium_bottle_8bit = (() => {
  // ハーバリウム　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p, t) {
    // 瓶
    layer(() => {
      rect(9, 5, 6, 3, "#d0ecfc");
      rect(7, 7, 10, 1, "#d0ecfc"); rect(6, 8, 12, 12, "#d0ecfc"); rect(7, 20, 10, 1, "#9cc0e0");
      rect(7, 9, 10, 11, "#f8e090");
      rect(8, 9, 2, 11, "#fff0b4"); rect(15, 9, 2, 11, "#e8c468");
    }, "#2b3a66");
    const d = k => Math.round(0.8 * Math.sin(p + k));
    // 茎と葉
    line(11, 19, 10 + d(0), 11, "#2c5a30"); line(12, 19, 14 + d(1.4), 13, "#478a3c"); line(13, 19, 11 + d(2.6), 15, "#478a3c");
    put(9, 16, "#74b450"); put(14, 17, "#74b450"); put(12, 12, "#74b450"); put(13, 19, "#74b450"); put(8, 19, "#478a3c");
    // 花
    const bloom = (x, y, c, h, m) => { paint([".h.", "cmc", ".c."], x, y, { c, h, m }); };
    bloom(9 + d(0), 9 + d(1.6), "#3f70cc", "#62a2ec", "#fff3a8");
    bloom(13 + d(1.4), 12 + d(3), "#ea7020", "#ff9c32", "#6e1020");
    bloom(9 + d(2.6), 14 + d(4.5), "#ea7020", "#ff9c32", "#6e1020");
    bloom(13 + d(4), 17, "#3f70cc", "#62a2ec", "#fff3a8");
    // ガラスの光
    rect(6, 10, 1, 7, "#ffffff");
    const sx = Math.round(-4 + t * 26);
    for (let y = 8; y <= 19; y++) {
      const x = sx + Math.round(y * 0.45);
      if (x >= 7 && x <= 16 && ["#f8e090", "#fff0b4", "#e8c468"].indexOf(g[y][x]) >= 0) put(x, y, "#ffffff");
    }
    // 金の口金と栓
    layer(() => { rect(8, 4, 8, 1, "#ffd54a"); rect(9, 2, 6, 2, "#bd7a3c"); rect(10, 2, 2, 1, "#e0a45c"); });
    const x = f % 24 < 8 ? 20 : 3, y = f % 24 < 8 ? 9 : 15;
    dot(x, y, "#eaa92a"); dot(x - 1, y, "#ffd54a"); dot(x + 1, y, "#ffd54a"); dot(x, y - 1, "#ffd54a"); dot(x, y + 1, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return herbarium_bottle_8bit;
},
function(){
const memorize_sheet_8bit = (() => {
  // 暗記ペンと赤シート　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 帳面
    rect(3, 3, 18, 14, "#2b479c");
    rect(4, 3, 7, 13, "#fbf6e8"); rect(13, 3, 7, 13, "#fbf6e8"); rect(11, 4, 2, 12, "#d8ccb4");
    const sx = Math.round(7.5 - 3.5 * Math.cos(p));
    const rows = [[5, 1], [8, 0], [11, 1], [14, 0]];
    const text = (under) => {
      rows.forEach(([y, m], r) => {
        [4, 14].forEach((x0, col) => {
          for (let i = 0; i < 6; i++) {
            const x = x0 + i, marked = (r + col) % 2 === 0 ? i < 4 : i > 2;
            const covered = x >= sx && x < sx + 10;
            if (covered !== under) continue;
            if (marked) put(x, y, under ? "#6e0c1c" : "#2cb45c");
            else if (!under && i % 3 !== 2) put(x, y, "#8f93b4");
            if (marked && !under && i % 2) put(x, y, "#1f6238");
          }
        });
      });
    };
    text(false);
    // 赤シート
    layer(() => {
      rect(sx, 2, 10, 14, "#e8485a");
      text(true);
      rect(sx + 1, 3, 1, 9, "#ffaab6"); rect(sx + 2, 3, 3, 1, "#ffaab6");
      line(sx + 6, 14, sx + 8, 12, "#ff8290");
    }, "#8c1624");
    // 緑の太ペン
    layer(() => {
      rect(6, 18, 11, 3, "#348c42"); rect(6, 18, 11, 1, "#5cb84c");
      rect(10, 19, 3, 1, "#f2f4fb");
      rect(17, 18, 4, 3, "#1f6238"); rect(17, 17, 3, 1, "#b4c0d6");
      rect(4, 19, 2, 2, "#382c48"); put(3, 20, "#382c48");
    });
    if (f % 24 < 8) { dot(sx + 7, 4, "#ffffff"); dot(sx + 6, 4, "#ffd6da"); dot(sx + 8, 4, "#ffd6da"); dot(sx + 7, 3, "#ffd6da"); dot(sx + 7, 5, "#ffd6da"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return memorize_sheet_8bit;
},
function(){
const kite_surf_8bit = (() => {
  // カイトサーフィン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const jump = Math.max(0, Math.sin(p));
    const h = Math.round(3 * jump), sway = Math.round(Math.sin(p));
    const ry = 12 - h;
    // 凧
    const band = ["#d42e36", "#ea7020", "#ffd54a", "#3f70cc", "#ffd54a", "#ea7020", "#d42e36"];
    for (let i = 0; i < 14; i++) {
      const q = (i - 6.5) / 6.5, x = 6 + i + sway;
      const top = 2 + Math.round(q * q * 5), bot = 4 + Math.round(q * q * 3);
      for (let y = top; y <= bot; y++) put(x, y, y === top ? "#f2f4fb" : band[Math.floor(i / 2)]);
    }
    // 糸（輪郭なしの細い線）
    for (const x0 of [7 + sway, 18 + sway]) {
      for (let y = 9; y <= ry; y++) dot(x0 + (12 - x0) * (y - 8) / (ry + 1 - 8), y, "#596582");
    }
    // 乗り手
    layer(() => {
      rect(5, ry - 3, 3, 3, "#fdcca4"); rect(4, ry - 4, 4, 1, "#6e3b20"); put(4, ry - 3, "#6e3b20"); put(7, ry - 2, K);
      rect(5, ry, 3, 3, "#ea7020"); line(8, ry + 1, 11, ry + 1, "#fdcca4"); put(12, ry + 1, "#382c48");
      line(5, ry + 3, 3, ry + 5, "#50426a"); line(7, ry + 3, 9, ry + 4, "#382c48"); put(9, ry + 5, "#382c48");
    });
    // 板
    const tilt = Math.round(jump);
    layer(() => { line(2, ry + 6 + tilt, 6, ry + 6, "#38aca0"); line(6, ry + 6, 12, ry + 6 - tilt, "#a0f0e0"); });
    // 波
    layer(() => {
      for (let x = 2; x <= 20; x++) {
        const y0 = 18 + Math.round(0.8 * Math.sin(x * 0.7 - p * 2));
        for (let y = y0; y <= 20; y++) put(x, y, y === y0 ? "#86d6f4" : y === y0 + 1 ? "#2e8ccc" : "#1d64a8");
      }
    }, "#12407c");
    // しぶき
    for (let i = 0; i < 5; i++) {
      const u = (f / 16 + i * 0.23) % 1;
      dot(12 + i * 2 - u * 2, 17 - Math.sin(u * Math.PI) * (2 + (i % 3)) * (1 - jump * 0.6), "#2e8ccc");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return kite_surf_8bit;
},
function(){
const washi_stack_8bit = (() => {
  // 手漉き和紙の束　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const lift = 0.5 - 0.5 * Math.cos(p), a = Math.round(lift * 4);
    // 重なる紙（下から）
    for (let i = 3; i >= 1; i--) {
      const y = 8 + i * 2, j = i % 2;
      layer(() => {
        for (let r = 0; r < 6; r++) rect(5 - Math.round(r * 0.5) + j, y + r, 15, 1, i % 2 ? "#e8d4ae" : "#f8ecd0");
        for (let x = 3 + j; x < 18; x += 3) put(x, y + 6, "#eedcb8");
      }, "#8c6c4a");
    }
    // そよぐ一番上の紙
    layer(() => {
      for (let r = 0; r < 7; r++) {
        const k = 1 - r / 6, up = Math.round(a * k);
        rect(5 - Math.round(r * 0.5), 9 + r - up, 15 - Math.round(k * a * 0.3), 1, "#fff8e6");
        if (up > 0) rect(5 - Math.round(r * 0.5), 10 + r - up, 15 - Math.round(k * a * 0.3), 1, "#fff8e6");
      }
      for (const q of [[7, 13], [12, 11], [13, 14], [17, 13], [9, 15]]) put(q[0], q[1], "#d3ac83");
      const maple = ["..r..", "r.r.r", "rrorr", ".rrr.", "..s.."];
      paint(maple, 5, 9 - Math.round(a * 0.5), { r: "#d42e36", o: "#ff8a72", s: "#8a2e14" });
      paint(maple, 13, 9 - Math.round(a * 0.7), { r: "#ea7020", o: "#ffc86a", s: "#8a2e14" });
    }, "#8c6c4a");
    for (let x = 4; x < 16; x += 3) put(x, 15, "#eedcb8");
    // 舞う小さな葉
    if (a > 2) layer(() => paint([".r.", "rrr", ".s."], 18, 3 + Math.round(Math.sin(p * 2)), { r: "#d42e36", s: "#8a2e14" }));
    if (lift > 0.3) for (let i = 0; i < 3; i++) dot(3 + i * 2, 5 + i + Math.round(Math.sin(p + i)), "#c4a882");
    if (f % 24 < 8) { dot(20, 9, "#eaa92a"); dot(19, 9, "#ffd54a"); dot(21, 9, "#ffd54a"); dot(20, 8, "#ffd54a"); dot(20, 10, "#ffd54a"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return washi_stack_8bit;
},
function(){
const sunscreen_tube_8bit = (() => {
  // 日焼け止め　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p, t) {
    const len = 0.5 - 0.5 * Math.cos(p);
    // 太陽
    const sx = 17, sy = 5;
    ell(sx, sy, 2.2, 2.2, "#ffd54a"); put(sx - 1, sy - 1, "#fff3a8");
    const turn = Math.floor(f / 6) % 2;
    const rays = turn ? [[-3, -3], [3, -3], [-3, 3], [3, 3]] : [[0, -4], [-4, 0], [4, 0], [0, 4]];
    for (const q of rays) dot(sx + q[0] * (turn ? 1 : 1), sy + q[1], "#ea7020");
    // ボトル
    layer(() => {
      rect(5, 9, 7, 2, "#ea7020"); rect(7, 7, 3, 2, "#fff8ea");
      rect(4, 11, 9, 1, "#f4eee8"); rect(3, 12, 11, 7, "#f4eee8"); rect(4, 19, 9, 2, "#ea7020");
      rect(3, 16, 11, 3, "#ff9c32"); rect(4, 12, 1, 4, "#ffffff"); rect(13, 12, 1, 4, "#d4ccd8"); rect(13, 16, 1, 3, "#c04a18");
      paint([".y.", "yyy", ".y."], 7, 13, { y: "#eaa92a" });
      put(8, 14, "#fff3a8"); put(6, 12, "#ffd54a"); put(10, 12, "#ffd54a"); put(6, 16, "#ffd54a"); put(10, 16, "#ffd54a");
    });
    // にゅっと出るクリーム
    layer(() => {
      const x = 8 + Math.round(3 * len), y = 6 - Math.round(3 * len);
      line(8, 6, 8, y + 1, "#fff8ea");
      line(8, y + 1, x, y, "#fff8ea");
      rect(x - 1, y - (len > 0.5 ? 1 : 0), 2 + (len > 0.5 ? 1 : 0), 1 + (len > 0.5 ? 1 : 0), "#ffffff");
    }, "#a9805e");
    // 日差しを弾く膜
    const glow = f % 12 < 6;
    layer(() => {
      for (const q of [[15, 11], [16, 12], [17, 13], [18, 14], [18, 15], [19, 16], [19, 17], [19, 18], [19, 19]]) {
        put(q[0], q[1], glow ? "#8ef0ff" : "#4eb4e4");
        put(q[0] - 1, q[1], glow ? "#ffffff" : "#d8fbff");
      }
    }, "#1d64a8");
    const u = (t * 3) % 1;
    if (u < 0.6) { dot(20, 9 + u * 6, "#eaa92a"); dot(21, 8 + u * 6, "#ffc62c"); }
    else { dot(21, 14 - (u - 0.6) * 6, "#eaa92a"); }
    if (f % 24 < 8) { dot(3, 5, "#eaa92a"); dot(2, 5, "#ffd54a"); dot(4, 5, "#ffd54a"); dot(3, 4, "#ffd54a"); dot(3, 6, "#ffd54a"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return sunscreen_tube_8bit;
}
]);
