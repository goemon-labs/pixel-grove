window.pixelBatch("5811-8bit",[
function(){
const midwife_8bit = (() => {
  // 赤子を抱く助産師　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const rock = Math.round(Math.sin(t * Math.PI / 12));
  const hx = 12 + Math.round(rock * 0.6);
  const P = { H: "#4a2a24", h: "#8e5a3c", S: "#f8c8a0", K: "#251728", B: "#ff8c86", M: "#a8404a", R: "#ffc8d2" };
  art([
    "....HHH....",
    "...HhHHH...",
    "..HHHHHHH..",
    ".HhRRRRRHH.",
    "HHHHHHSHHHH",
    "HHSSSSSSSHH",
    "HSKKSSSKKSH",
    "HSBSSSSSBSH",
    ".HSSSMSSSH.",
    "...SSSSS..."
  ], hx - 5, 3, P);
  rect(7, 13, 11, 6, "#f2a8b8"); rect(5, 18, 15, 3, "#f2a8b8"); rect(5, 20, 15, 1, "#d8849a");
  rect(11, 13, 3, 1, "#ffffff");
  rect(7, 21, 3, 1, "#4a2a24"); rect(15, 21, 3, 1, "#4a2a24");
  rect(4, 13, 3, 6, "#ffc8d2"); rect(18, 13, 3, 6, "#ffc8d2");
  const bx = 12 + rock;
  ell(bx + 1, 17, 6, 2, "#eef3fc"); line(bx - 1, 16, bx + 4, 19, "#aab4d0");
  ell(bx - 4, 15, 3, 3, "#ffffff");
  rect(bx - 5, 14, 3, 3, "#ffcab0"); put(bx - 5, 15, "#6c3e2e"); put(bx - 3, 15, "#6c3e2e"); put(bx - 4, 16, "#e8707c");
  const wave = [0, 1, 1, 0][Math.floor(t / 4) % 4];
  rect(bx, 14 - wave, 2, 2, "#ffcab0");
  rect(5, 19, 3, 1, "#f8c8a0"); rect(bx - 2, 19, 3, 1, "#f8c8a0"); rect(bx + 4, 19, 3, 1, "#f8c8a0");
  for (let k = 0; k < 2; k++) {
    const q = ((t + k * 24) % 48) / 48, x = k ? 19 : 4, y = Math.round(11 - q * 6);
    for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [-1, 1], [1, 1], [0, 2]]) dot(x + a, y + b, "#ff6c90");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return midwife_8bit;
},
function(){
const toyama_medicine_box_8bit = (() => {
  // 置き薬の柳行李　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const u = (t + 18) % 48;
  const lift = u < 8 ? 0 : u < 14 ? Math.round((u - 8) * 0.5) : u < 36 ? 3 : u < 42 ? Math.round((42 - u) * 0.5) : 0;
  const weave = (y, h) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < 16; i++) {
      put(3 + i, y + j, ((i >> 1) + j) % 2 ? "#bb8438" : "#d9a851");
    }
    rect(3, y, 16, 1, "#efca78"); rect(19, y, 1, h, "#6e431c");
  };
  weave(17, 5);
  if (lift > 0) {
    const C = ["#dc3a40", "#2e86c8", "#f0ac18", "#3ca458", "#fffcf2"];
    for (let i = 0; i < 5; i++) {
      const x = 4 + i * 3, y = 17 - lift - (i % 2 ? 1 : 0);
      rect(x, y, 2, 17 - y, C[i]); put(x, y + 1, i === 4 ? "#dc3a40" : "#fff6e0");
    }
  }
  weave(12 - lift, 5);
  rect(4, 10 - lift, 16, 2, "#efca78"); rect(4, 11 - lift, 16, 1, "#d9a851");
  rect(9, 10 - lift, 3, 7, "#7c54a0"); rect(9, 19, 3, 3, "#7c54a0");
  rect(9, 17, 3, 2, "#ffe058"); put(10, 18, "#a86a0c");
  const q = (t % 16) / 16, h = Math.round(Math.sin(q * Math.PI) * 2);
  const by = 7 - h;
  ell(18, by, 3, 2.6, "#fffcf2");
  rect(15, by - 1, 2, 3, "#dc3a40"); rect(20, by - 1, 2, 3, "#2e86c8");
  rect(17, by + 1, 3, 1, "#f0ac18"); put(18, by - 2, "#f0ac18");
  if (lift >= 3) spark(5, 4, t % 8 < 4 ? "#f0a818" : "#ff6c60", t % 8 < 4 ? 1 : 0);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toyama_medicine_box_8bit;
},
function(){
const soot_brush_8bit = (() => {
  // 煙突すす払いブラシ　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const ph = t * Math.PI / 24;
  const by = Math.round(1.4 * Math.sin(ph * 2));
  const cx = 14, cy = 11 + by;
  line(3, 20, 9, 16 + by, "#c49248"); line(9, 16 + by, cx, cy, "#c49248");
  line(4, 21, 10, 16 + by, "#9a6a30"); line(10, 16 + by, cx, cy + 1, "#9a6a30");
  rect(3, 19, 3, 3, "#b84428"); put(3, 19, "#e46a3c");
  const rot = Math.floor(t / 2) % 2;
  ell(cx, cy, 5, 5, "#3a3248");
  const tips = rot
    ? [[0, -7], [3, -6], [6, -3], [7, 0], [6, 3], [3, 6], [0, 7], [-3, 6], [-6, 3], [-7, 0], [-6, -3], [-3, -6]]
    : [[1, -6], [4, -5], [5, -4], [6, -1], [5, 4], [4, 5], [-1, 6], [-4, 5], [-5, 4], [-6, 1], [-5, -4], [-4, -5]];
  for (const [a, b] of tips) put(cx + a, cy + b, "#241e2e");
  for (let i = 0; i < 6; i++) {
    const a = t * Math.PI / 12 + i * Math.PI / 3;
    put(cx + Math.cos(a) * 3.5, cy + Math.sin(a) * 3.5, "#8a7ea0");
  }
  rect(cx - 1, cy - 1, 3, 3, "#e0ac38"); put(cx - 1, cy - 1, "#ffd870");
  for (const [x, off] of [[16, 0], [12, 16], [19, 32]]) {
    const q = ((t + off) % 48) / 48, y = Math.round(17 + q * 3);
    const big = q > 0.2 && q < 0.8;
    rect(x - 1, y, 3, 2, "#7e7690"); if (big) { put(x, y - 1, "#7e7690"); put(x - 2, y + 1, "#5e576e"); put(x + 2, y + 1, "#5e576e"); }
  }
  for (let k = 0; k < 4; k++) {
    const q = ((t * 2 + k * 11) % 48) / 48;
    dot(9 + k * 3, Math.round(16 + q * 5), "#433d50");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return soot_brush_8bit;
},
function(){
const mosaic_tiles_8bit = (() => {
  // 色とりどりのモザイク片　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const C = { t: ["#14868c", "#7ee6d8"], g: ["#e0a41c", "#ffee90"], w: ["#ccd2e4", "#ffffff"] };
  const rows = [".twt.", "twgwt", "wgggw", "twgwt", ".twt."];
  const cells = [];
  rows.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] !== ".") cells.push([i, j, r[i]]); });
  const tile = (x, y, c) => { rect(Math.round(x), Math.round(y), 2, 2, C[c][0]); put(Math.round(x), Math.round(y), C[c][1]); };
  [[3, 20, "t"], [6, 19, "g"], [9, 20, "w"], [12, 19, "t"], [15, 20, "g"], [18, 19, "w"], [20, 20, "t"]].forEach(([x, y, c]) => tile(x, y, c));
  const n = cells.length, flying = [];
  cells.forEach(([i, j, c], k) => {
    const order = (k * 8) % n;
    let p = 1;
    if (t >= 30 && t < 36) p = 1 - Math.max(0, Math.min(1, (t - 30 - order / n * 2) / 4));
    else if (t >= 36) p = Math.max(0, Math.min(1, (t - 36 - order / n * 6) / 5));
    const tx = 5 + i * 3, ty = 3 + j * 3, hx = 3 + (order % 7) * 3, hy = 19;
    if (p >= 1) tile(tx, ty, c);
    else if (p > 0) flying.push([hx + (tx - hx) * p, hy + (ty - hy) * p, c]);
  });
  for (const [x, y, c] of flying) tile(x, y, c);
  if (t < 30) {
    const d = t * 2;
    for (const [i, j] of cells) if (Math.abs((i + j) * 3 - d + 6) < 2) put(5 + i * 3, 3 + j * 3, "#ffffff");
    if (t % 12 < 6) spark(4, 5, "#e8a818", t % 12 < 3 ? 1 : 0);
    else spark(20, 15, "#1cb0a8", t % 12 < 9 ? 1 : 0);
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return mosaic_tiles_8bit;
},
function(){
const straddle_carrier_8bit = (() => {
  // 港の門形荷役車　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const lift = Math.round(2 * Math.sin(t * Math.PI / 24));
  const blink = Math.floor(t / 3) % 2 === 0;
  const cy = 11 + lift;
  rect(3, 5, 17, 2, "#fcbc1c"); rect(3, 5, 17, 1, "#fff098");
  rect(3, 7, 2, 12, "#fcbc1c"); rect(19, 7, 2, 12, "#d8920c");
  for (const x of [8, 15]) line(x, 7, x, cy - 1, "#5e6880");
  rect(7, cy, 11, 1, "#c0c8da");
  rect(7, cy + 1, 11, 6, "#2e78cc"); rect(7, cy + 1, 11, 1, "#56a4ee");
  for (const x of [8, 10, 14, 16]) rect(x, cy + 2, 1, 4, "#1f54a0");
  rect(11, cy + 3, 3, 2, "#f0f4fc"); put(12, cy + 4, "#e8602c");
  rect(15, 3, 6, 5, "#ffdc50"); rect(16, 4, 4, 2, "#56a4ee"); put(16, 4, "#e0f8ff");
  rect(5, 3, 2, 2, blink ? "#ff9a1c" : "#a85008"); if (blink) { put(5, 3, "#fff6c0"); dot(3, 3, "#ff8a10"); dot(9, 3, "#ff8a10"); }
  for (const x of [3, 15]) {
    rect(x, 18, 6, 2, "#d8920c");
    for (const w of [x, x + 4]) {
      rect(w, 20, 2, 2, "#454054");
      const k = Math.floor(t / 3) % 4;
      put(w + (k === 1 || k === 2 ? 1 : 0), 20 + (k >= 2 ? 1 : 0), "#c0c8da");
    }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return straddle_carrier_8bit;
},
function(){
const roundhouse_shed_8bit = (() => {
  // 扇形の機関車庫　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const lit = Math.floor(t / 12) % 4;
  for (let y = 9; y <= 20; y++) for (let x = 3; x <= 21; x++) {
    if ((x < 6 || x > 18) && y < 11) continue;
    put(x, y, y % 3 === 0 && (x + y) % 2 ? "#8e3a2a" : "#d06c46");
  }
  rect(3, 10, 5, 1, "#34486a"); rect(17, 10, 5, 1, "#34486a");
  rect(5, 8, 15, 2, "#4c6690"); rect(7, 7, 11, 1, "#4c6690"); rect(9, 6, 7, 1, "#6e8cb4");
  rect(5, 6, 2, 2, "#b25036"); rect(18, 6, 2, 2, "#b25036");
  rect(11, 8, 3, 1, "#f2eef4");
  const face = ["#e85058", "#8c98c8", "#3cb488"];
  [4, 10, 16].forEach((x, i) => {
    const top = i === 1 ? 11 : 13, c = face[i];
    rect(x, top, 5, 21 - top, "#1a1226");
    rect(x + 1, top - 1, 3, 1, "#f2eef4"); put(x, top, "#f2eef4"); put(x + 4, top, "#f2eef4");
    rect(x + 1, 15, 3, 5, c); rect(x, 16, 5, 3, c);
    rect(x + 2, 13, 1, 2, c); rect(x, 20, 5, 1, "#a8a0b0");
    const on = lit === i || lit === 3;
    put(x + 2, 17, on ? "#ffffff" : "#453a58");
    if (on) for (const [a, b] of [[1, 17], [3, 17], [2, 16], [2, 18]]) put(x + a, b, "#ffe030");
  });
  rect(3, 21, 19, 1, "#7c7488");
  for (const [x, off] of [[5, 8], [18, 16]]) {
    const q = ((t + off) % 24) / 24, y = Math.round(4 - q), px0 = x + Math.round(q * 2);
    rect(px0, y, 2, 2, "#dce0ee"); if (q > 0.3) { put(px0 - 1, y + 1, "#ffffff"); put(px0 + 2, y, "#b8bcd0"); }
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return roundhouse_shed_8bit;
},
function(){
const cat_whiskers_8bit = (() => {
  // ぴんと伸びる猫ひげ　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function spark(x, y, c, r) {
    dot(x, y, c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const tw = t % 12 < 3 && t % 24 < 15 ? 1 : 0;
  const P = { O: "#ee9c40", D: "#a85a20", P: "#ff96a0", W: "#fbf5ee", G: "#b0dc40", K: "#251728", w: "#ffffff" };
  art([
    "O.........O",
    "OO.......OO",
    "OPO.....OPO",
    "OPPOODOOPPO",
    "OOOODODOOOO",
    "OOOODWDOOOO",
    "OwGOOWOOwGO",
    "OGKOWWWOGKO",
    "OOOOWWWOOOO",
    "OOOWWWWWOOO",
    "OOWWWWWWWOO",
    ".OWWWWWWWO.",
    ".WWWWWWWWW.",
    "..WWWWWWW..",
    "...WWWWW..."
  ], 7, 3, P);
  if (t >= 36 && t < 39) for (const x of [8, 9, 15, 16]) { put(x, 9, "#ee9c40"); put(x, 10, "#251728"); }
  rect(11, 13 - tw, 3, 1, "#ff96a0"); put(12, 14 - tw, "#e06c80");
  put(12, 15, "#8a4a50"); put(11, 16, "#8a4a50"); put(13, 16, "#8a4a50");
  put(9, 15 - tw, "#7a4a48"); put(15, 15 - tw, "#7a4a48");
  [[13, 11], [16, 18]].forEach(([y0, y1], i) => {
    const bend = Math.round(Math.sin(t * Math.PI / 8 - i * 1.4));
    const c = "#ffffff";
    const y2 = y1 + bend;
    line(8, y0 + 1 - tw, 3, y2, c);
    line(16, y0 + 1 - tw, 21, y2, c);
  });
  if (t % 24 < 6) spark(20, 5, "#e88a20", 1);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cat_whiskers_8bit;
},
function(){
const snow_angel_8bit = (() => {
  // 雪の上の天使の跡　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const sw = 0.5 - 0.5 * Math.cos(t * Math.PI / 8);
  const u = (t + 18) % 48, made = u < 16 ? u / 16 : 1, fade = u >= 42;
  ell(12, 12, 9, 9, "#eef5ff");
  rect(5, 5, 3, 3, "#eef5ff"); rect(17, 17, 3, 3, "#c8d8f0"); rect(4, 16, 3, 3, "#eef5ff"); rect(17, 5, 3, 3, "#eef5ff");
  if (!fade) {
    for (const s of [-1, 1]) for (let y = 4; y <= 14; y++) for (let x = 3; x <= 21; x++) {
      const dx = (x - 12) * s, dy = y - 12, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx);
      if (dx < 3 || r > 8.6 || r < 4) continue;
      if (a >= 0.4 - 1.35 * made && a <= 0.4) put(x, y, r > 7.4 ? "#6c8cc4" : "#a8c0e6");
    }
    for (let j = 0; j < 4; j++) {
      const w = Math.round(2 + j * made * 1.3);
      rect(12 - w, 17 + j, w * 2 + 1, 1, "#a8c0e6");
    }
  }
  const spread = Math.round(sw * 2);
  for (const s of [-1, 1]) {
    line(12 + s * 2, 16, 12 + s * (2 + spread), 19, "#2e3a74"); line(12 + s, 16, 12 + s * (1 + spread), 19, "#2e3a74");
    rect(12 + s * (2 + spread) - (s < 0 ? 1 : 0), 20, 2, 1, "#84502c");
    const hx = 12 + s * (sw > 0.5 ? 6 : 7), hy = Math.round(15 - sw * 6);
    line(12 + s * 3, 12, hx, hy, "#e43c3c"); line(12 + s * 3, 13, hx, hy + 1, "#bc2030");
    rect(hx - (s < 0 ? 1 : 0), hy - 1, 2, 2, "#20a078");
  }
  rect(9, 11, 7, 5, "#e43c3c"); rect(8, 15, 9, 1, "#ffffff"); put(12, 13, "#ffd83c");
  rect(9, 4, 7, 6, "#e43c3c"); rect(10, 3, 5, 1, "#e43c3c"); rect(12, 3, 2, 1, "#ffffff");
  rect(10, 5, 5, 5, "#ffd4b0"); rect(10, 5, 5, 1, "#6c3c24");
  if (sw > 0.55) { put(10, 7, "#251728"); put(14, 7, "#251728"); put(11, 6, "#251728"); put(13, 6, "#251728"); }
  else { put(11, 7, "#251728"); put(13, 7, "#251728"); }
  put(10, 8, "#ff8c88"); put(14, 8, "#ff8c88"); put(12, 9, "#a83848");
  rect(10, 10, 5, 1, "#ffc828");
  for (let k = 0; k < (fade ? 10 : 4); k++) dot(4 + (k * 7) % 17, 4 + (k * 11 + Math.floor(t / 3)) % 16, "#8cacdc");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snow_angel_8bit;
},
function(){
const loft_bed_8bit = (() => {
  // はしご付きロフトベッド　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const br = Math.round(0.5 + 0.5 * Math.sin(t * Math.PI / 12));
  const flick = [0, 0, 1, 0, 1, 1, 0, 0][t % 8];
  const W = "#f4dcb8", W2 = "#c8a07c";
  rect(3, 5, 2, 17, W); rect(4, 5, 1, 17, W2);
  rect(5, 14, 14, 8, "");
  rect(6, 18, 9, 1, W); rect(7, 19, 1, 3, W2); rect(13, 19, 1, 3, W2);
  rect(8, 15 - flick, 3, 2, "#ffb844"); rect(9, 14 - flick, 1, 1, "#ffe078"); rect(9, 17 - flick, 1, 1 + flick, W2);
  rect(12, 16, 3, 2, "#e05860"); put(12, 16, "#ff9498");
  if (flick) { dot(7, 17, "#ffc828"); dot(11, 16, "#ffc828"); }
  rect(3, 12, 17, 2, W); rect(3, 13, 17, 1, W2);
  rect(5, 11, 14, 1, "#ffffff");
  rect(5, 9, 4, 2, "#f4ccd8");
  rect(5, 7, 4, 3, "#ffd4b0"); rect(5, 6, 4, 2, "#6c3e28"); put(5, 8, "#6c3e28"); put(7, 9, "#251728"); put(8, 9, "#ff9490");
  rect(9, 9 - br, 10, 3 + br, "#5a8cd8"); rect(10, 8 - br, 8, 1, "#84b0f0"); rect(9, 9 - br, 1, 2, "#ffffff");
  for (const [x, y] of [[11, 10], [14, 9], [17, 10]]) put(x, y - br, "#ffe880");
  rect(17, 7, 1, 15, W); rect(21, 7, 1, 15, W);
  for (const y of [9, 12, 15, 18]) rect(18, y, 3, 1, W2);
  const q = (t % 24) / 24, zx = Math.round(10 + q * 3), zy = Math.round(6 - q * 2);
  dot(zx, zy - 2, "#7a5ce0"); dot(zx + 1, zy - 2, "#7a5ce0"); dot(zx + 2, zy - 2, "#7a5ce0"); dot(zx + 1, zy - 1, "#7a5ce0"); dot(zx, zy, "#7a5ce0"); dot(zx + 1, zy, "#7a5ce0"); dot(zx + 2, zy, "#7a5ce0");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return loft_bed_8bit;
},
function(){
const dandelion_coffee_8bit = (() => {
  // たんぽぽの根の珈琲　12fps・48コマ
  const S = 24, N = 48, LINE = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = new Array(S * S).fill("");
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  // 輪郭を付けない点（粒・湯気・光）
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 塗りの外周に輪郭を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? LINE : "");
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
  const CER = "#e4c8a0";
  rect(14, 11, 4, 1, CER); rect(17, 12, 1, 3, CER); rect(14, 15, 3, 1, "#cca880"); put(17, 14, "#cca880");
  rect(5, 10, 10, 8, CER); rect(6, 18, 8, 2, CER);
  rect(13, 11, 2, 7, "#cca880"); rect(6, 11, 1, 5, "#fff8e8");
  rect(5, 14, 10, 3, "#56a094"); rect(13, 14, 2, 3, "#3c7c78"); put(7, 15, "#f6e4c4"); put(10, 15, "#f6e4c4"); put(12, 15, "#f6e4c4");
  rect(5, 8, 10, 3, "#f6e4c4"); rect(6, 9, 8, 2, "#45200e"); put(7 + (t % 12 < 6 ? 0 : 1), 9, "#c08048"); put(12, 10, "#8c4c24");
  line(3, 21, 7, 20, "#94643c"); line(5, 19, 6, 21, "#bc8c58");
  const sway = Math.round(Math.sin(t * Math.PI / 12));
  rect(14, 20, 6, 1, "#4cac40"); rect(15, 21, 6, 1, "#2c8434"); put(20, 19, "#4cac40"); put(14, 19, "#4cac40");
  line(18, 19, 18 + sway, 17, "#4cac40");
  const fx = 18 + sway;
  ell(fx, 16, 3, 2, "#ffd420"); put(fx, 13, "#ffee60"); put(fx - 2, 14, "#f0a810"); put(fx + 2, 14, "#ffee60"); put(fx - 3, 17, "#f0a810"); put(fx + 3, 17, "#f0a810");
  put(fx, 16, "#f0a810"); put(fx - 1, 15, "#fffab0");
  for (let k = 0; k < 2; k++) {
    for (let y = 6; y >= 3; y--) {
      if ((y * 2 + Math.floor(t / 2) + k * 5) % 12 > 8) continue;
      dot(7 + k * 5 + Math.round(Math.sin(y * 1.2 + t * Math.PI / 12 + k * 2)), y, "#a8949c");
    }
  }
  for (let k = 0; k < 2; k++) {
    const q = ((t + k * 24) % 48) / 48;
    const x = Math.round(19 - q * 8 + Math.sin(q * 9 + k)), y = Math.round(10 - q * 6);
    dot(x, y, "#7c8cb4"); dot(x - 1, y - 1, "#a8b4d4"); dot(x + 1, y - 1, "#a8b4d4"); dot(x, y - 1, "#a8b4d4"); dot(x, y + 1, "#8c6c48");
  }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dandelion_coffee_8bit;
}
]);
