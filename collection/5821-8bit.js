window.pixelBatch("5821-8bit",[
function(){
const pecking_hens_8bit = (() => {
  // つつきニワトリの板　12fps・48コマ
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
  const a = t * Math.PI / 12;
  const bx = 11 + Math.round(Math.cos(a) * 5);
  for (const x of [5, 12, 19]) line(x, 17, bx + 1, 19, "#8a6a48");
  rect(3, 15, 19, 1, "#dca058"); rect(3, 16, 19, 1, "#9c5c2c");
  [[3, 1, "#ffd030", "#d89810"], [9, 1, "#ffffff", "#c8b4a0"], [21, -1, "#e85830", "#a83818"]].forEach(([x, d, c, c2], i) => {
    const peck = Math.max(0, Math.cos(a - i * Math.PI * 2 / 3));
    const p = peck > 0.8 ? 3 : peck > 0.4 ? 1 : 0;
    const q = (dx, dy, col) => put(x + dx * d, 9 + dy, col);
    for (const [dx, dy] of [[0, 0], [0, 1], [1, 1], [0, 2], [1, 2], [2, 2], [3, 2], [0, 3], [1, 3], [2, 3], [3, 3], [4, 3], [1, 4], [2, 4], [3, 4]]) q(dx, dy, c);
    q(1, 3, c2); q(2, 3, c2); q(2, 4, c2);
    for (const [dx, dy] of [[3, 0], [4, 0], [3, 1], [4, 1]]) q(dx, dy + p, c);
    q(3, -1 + p, "#e03838"); q(4, p, "#251728"); q(5, 1 + p, "#ff8800");
    q(1, 5, "#e89010"); q(3, 5, "#e89010");
    if (p === 3) dot(x + d * 6, 12, "#e89c10");
  });
  rect(bx, 19, 3, 3, "#ec4a40"); put(bx, 19, "#ffc0a0"); put(bx + 2, 21, "#8c1c24");
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pecking_hens_8bit;
},
function(){
const jai_alai_8bit = (() => {
  // 曲がった籠のハイアライ　12fps・48コマ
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
  const u = t % 16;
  const fly = u < 8 ? u / 8 : (16 - u) / 8;
  const swing = u < 3 ? 1 : u > 13 ? -1 : 0;
  rect(19, 3, 3, 18, "#388c6c"); rect(21, 3, 1, 18, "#1c5444"); rect(19, 15, 2, 1, "#f4f8ff");
  rect(3, 21, 19, 1, "#cc9460");
  const lx = swing > 0 ? 1 : 0;
  line(5 + lx, 16, 3, 19, "#f4f8ff"); line(6 + lx, 16, 4, 19, "#f4f8ff");
  line(7 + lx, 16, 9, 19, "#d4dcec"); line(8 + lx, 16, 10, 19, "#d4dcec");
  rect(3, 20, 2, 1, "#2e2a3c"); rect(9, 20, 3, 1, "#2e2a3c");
  rect(4 + lx, 11, 6, 5, "#c02834"); line(4 + lx, 12, 8 + lx, 15, "#ffffff"); rect(4 + lx, 16, 6, 1, "#f4f8ff");
  rect(4 + lx, 6, 6, 5, "#f8c898"); rect(4 + lx, 7, 1, 3, "#4a2818"); put(8 + lx, 8, "#251728"); put(9 + lx, 10, "#8c3830");
  rect(4 + lx, 4, 6, 2, "#e84848"); rect(8 + lx, 6, 4, 1, "#c02834"); put(5 + lx, 4, "#ff7c6c");
  const rows = swing > 0
    ? [[12, 10], [13, 9], [14, 8], [15, 7], [15, 6], [14, 5]]
    : swing < 0
      ? [[11, 14], [12, 15], [13, 15], [14, 15], [15, 14], [16, 13]]
      : [[12, 13], [13, 13], [14, 13], [15, 12], [16, 11], [16, 10]];
  line(9 + lx, 12, rows[0][0], rows[0][1], "#e8ac7c"); line(9 + lx, 13, rows[0][0] - 1, rows[0][1] + 1, "#e8ac7c");
  for (let i = 1; i < rows.length; i++) {
    const [x, y] = rows[i];
    put(x, y, "#e8ac48"); put(x, y + 1, "#985c1c");
  }
  const tip = swing > 0 ? [14, 7] : swing < 0 ? [15, 12] : [14, 10];
  const bx = Math.round(tip[0] + (17 - tip[0]) * fly);
  const by = Math.round(u < 8 ? tip[1] + (7 - tip[1]) * fly : 7 + (tip[1] - 7) * (1 - fly) - Math.sin((1 - fly) * Math.PI) * 3);
  rect(bx, by - 1, 2, 2, "#ffffff"); put(bx + 1, by, "#c8b890");
  if (u > 1 && u < 8) dot(bx - 2, by + 1, "#c8a860");
  if (u >= 8 && u < 11) { const d = u - 7; dot(18 - d, by - d, "#e89c10"); dot(18 - d, by + d, "#e89c10"); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return jai_alai_8bit;
},
function(){
const kulfi_8bit = (() => {
  // 棒つき濃厚クルフィ　12fps・48コマ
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
  const by = t % 24 < 12 ? 0 : 1;
  line(11, 17 + by, 8, 20 + by, "#dcac6c"); line(12, 17 + by, 9, 20 + by, "#b88448");
  art([
    ".......HI..",
    "......HHII.",
    "......HIII.",
    ".....HIIIIJ",
    ".....HIIIIJ",
    "....HHIIIIJ",
    "...HHIIIIIJ",
    "...HIIIIIIJ",
    "..HHIIIIIIJ",
    "..HIIIIIIIJ",
    ".HHIIIIIIIJ",
    ".HIIIIIIIJ.",
    "..JJIIIJJ..",
    "...JJJJJ..."
  ], 6, 3 + by, { H: "#fff8d4", I: "#ffe69c", J: "#d8a850" });
  for (const [x, y] of [[13, 5], [11, 9], [15, 8], [13, 12], [9, 13], [15, 13], [11, 15]]) { put(x, y + by, "#5c9428"); put(x + 1, y + by, "#8cc040"); }
  for (const [x, y] of [[12, 7], [14, 10], [10, 12]]) put(x, y + by, "#e8802c");
  const u = t % 48;
  if (u < 30) {
    const d = Math.min(2, Math.floor(u / 10));
    rect(7, 14 + by, 2, 1 + d, "#ffe69c"); put(7, 14 + by, "#fff8d4");
  } else {
    put(7, 14 + by, "#ffe69c");
    const q = (u - 30) / 14;
    if (q < 1) { const y = Math.round(16 + q * q * 4); rect(5, y, 2, 2, "#ffe69c"); put(5, y, "#fff8d4"); }
    else rect(3, 21, 5, 1, "#ffe69c");
  }
  for (let k = 0; k < 4; k++) {
    const q = ((t + k * 12) % 48) / 48, side = k % 2 ? 1 : -1;
    const x = 12 + side * 8, y = Math.round(18 - q * 11);
    for (let j = 0; j < 4; j++) dot(x + Math.round(0.8 * Math.sin((y - j) * 1.3 + k)), y - j, "#4c9cd8");
  }
  if (t % 24 < 8) spark(5, 6, "#4cacf0", t % 24 < 4 ? 1 : 0);
  if ((t + 12) % 24 < 8) spark(19, 4, "#4cacf0", 1);
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kulfi_8bit;
},
function(){
const clouded_leopard_8bit = (() => {
  // 雲模様のウンピョウ　12fps・48コマ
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
  const sway = Math.sin(t * Math.PI / 12);
  const yawn = t >= 20 && t < 34;
  const FUR = "#e4c47c", INK = "#3a2420", SPOT = "#a8703c";
  ell(13, 11, 6, 4, FUR); rect(14, 9, 7, 6, FUR);
  for (const [x, y] of [[13, 7], [17, 9], [14, 11], [18, 12]]) {
    put(x, y, INK); put(x + 1, y, INK); put(x, y + 1, SPOT); put(x + 1, y + 1, SPOT); put(x + 2, y + 1, INK); put(x, y + 2, INK); put(x + 1, y + 2, SPOT);
  }
  rect(3, 17, 14, 2, "#8c5c34"); rect(3, 18, 14, 1, "#6c4428"); rect(5, 19, 2, 2, "#6c4428");
  rect(3, 20, 3, 2, "#50ac44"); put(4, 20, "#90d460");
  [0, 0, 0, 0.5, 0.8, 1, 1.3].forEach((k, i) => {
    const x = 18 + Math.min(0, Math.round(sway * k));
    rect(x, 15 + i, i > 4 ? 3 : 2, 1, i % 2 ? INK : FUR);
  });
  rect(12, 15, 4, 2, "#fcf4dc"); rect(16, 15, 4, 1, FUR);
  const y = yawn ? 6 : 7;
  art([
    "FK......KF.",
    "FPF....FPF.",
    "FFFKFFKFFFK",
    "FFFKFFKFFFK",
    "FWWFFFFWWFK",
    "FEKFFFFKEFK",
    "KFFWNNWFFKK",
    "FFWWWWWWFFK",
    ".FWWKKWWFK.",
    "..FFWWFFK.."
  ], 3, y, { F: FUR, K: INK, P: "#d89090", W: "#fcf4dc", E: "#e8b428", N: "#d46c74" });
  if (yawn || (t >= 42 && t < 45)) for (const x of [4, 5, 10, 11]) { put(x, y + 4, FUR); put(x, y + 5, INK); }
  if (yawn) {
    const big = t >= 23 && t < 31;
    rect(6, y + 8, 4, big ? 3 : 2, "#6c1c34"); rect(7, y + (big ? 10 : 9), 2, 1, "#f0748c");
    if (big) { put(6, y + 8, "#ffffff"); put(9, y + 8, "#ffffff"); dot(13, 4, "#6c88c8"); dot(14, 3, "#6c88c8"); spark(17, 4, "#6c88c8", t % 4 < 2 ? 1 : 0); }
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
return clouded_leopard_8bit;
},
function(){
const weapon_wheel_8bit = (() => {
  // 武器の円形選択盤　12fps・48コマ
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
  const sel = Math.floor(t / 12) % 4, u = t % 12;
  const dirs = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const sector = (i) => {
    const on = i === sel, [dx, dy] = dirs[i];
    const pop = on && u >= 1 && u < 11 ? 1 : 0;
    for (let y = 3; y <= 21; y++) for (let x = 3; x <= 21; x++) {
      const ax = x - dx * pop - 12, ay = y - dy * pop - 12, r = Math.hypot(ax, ay);
      const along = ax * dx + ay * dy, across = Math.abs(ax * dy - ay * dx);
      if (r > 8.5 || r < 2 || along < across) continue;
      if (along === across && (i === 1 || i === 3)) continue;
      put(x, y, r > 7.4 ? (on ? "#fff6ae" : "#c0851c") : on ? "#f88418" : (ax + ay < 0 ? "#8494cc" : "#6c7ab4"));
    }
  };
  for (let i = 0; i < 4; i++) if (i !== sel) sector(i);
  sector(sel);
  const off = (i) => {
    const pop = i === sel && u >= 1 && u < 11 ? 1 : 0;
    return [12 + dirs[i][0] * (5 + pop), 12 + dirs[i][1] * (5 + pop)];
  };
  let [x, y] = off(0);
  for (const [a, b, c] of [[2, -2, "#ffffff"], [1, -1, "#ffffff"], [0, 0, "#ffffff"], [2, -1, "#251728"], [1, 0, "#251728"], [1, -2, "#251728"], [0, -1, "#251728"], [-1, 1, "#ffe030"], [-2, 0, "#ffe030"], [0, 2, "#ffe030"], [-2, 2, "#5a2c10"]]) dot(x + a, y + b, c);
  [x, y] = off(1);
  for (const [a, b] of [[-1, -3], [0, -2], [1, -1], [1, 0], [1, 1], [0, 2], [-1, 3]]) dot(x + a, y + b, "#7a3c14");
  for (const b of [-2, -1, 1, 2]) dot(x - 1, y + b, "#ffffff");
  dot(x - 2, y, "#dce4f4"); dot(x - 1, y, "#dce4f4"); dot(x, y, "#dce4f4"); dot(x + 2, y, "#ffffff");
  [x, y] = off(2);
  dot(x - 2, y + 2, "#c47c38"); dot(x - 1, y + 1, "#c47c38"); dot(x, y, "#c47c38");
  dot(x + 1, y - 1, "#d8a8ff"); dot(x + 2, y - 1, "#8c54e8"); dot(x + 1, y, "#8c54e8"); dot(x + 2, y, "#5a2cb0"); dot(x + 1, y - 2, "#ffffff");
  [x, y] = off(3);
  for (const [a, b] of [[-1, -1], [0, -1], [1, -1], [-2, 0], [-1, 0], [0, 0], [1, 0], [-2, 1], [-1, 1], [0, 1], [1, 1], [-1, 2], [0, 2]]) dot(x + a, y + b, "#14101e");
  dot(x - 1, y, "#c8c4e0"); dot(x + 1, y - 2, "#a4b0c8"); dot(x + 2, y - 3, t % 4 < 2 ? "#ff8c18" : "#fff6a0");
  ell(12, 12, 2, 2, "#eeb42c"); rect(11, 11, 3, 3, "#2a86cc"); put(11, 11, "#ffffff"); put(12, 11, "#cdefff");
  const [dx, dy] = dirs[sel];
  dot(12 + dx * 2, 12 + dy * 2, "#ffffff");
  if (u > 1) { const [a, b] = off(sel); spark(Math.round(a + dx * 2 + dy * 5), Math.round(b + dy * 2 - dx * 5), "#e89c10", u % 4 < 2 ? 1 : 0); }
}

  return function(frame = 0) {
    g.fill("");
    post.length = 0;
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return weapon_wheel_8bit;
},
function(){
const ornate_scabbard_8bit = (() => {
  // 宝石を散らした剣の鞘　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", r: "#223a86", s: "#2f62c4", t: "#4f9aea", F: "#ffffff", U: "#f5841f" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    const n = Math.max(1, Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0)));
    for (let k = 0; k <= n; k++) plot(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const at = (t) => [16 - 11 * t, 4 + 14 * t];
    for (let k = 0; k <= 28; k++) {
      const p = at(k / 28), x = Math.round(p[0]);
      put(x - 1, p[1], "t"); put(x, p[1], "s"); put(x + 1, p[1], "r");
    }
    // 金の唐草
    for (const [t, d] of [[0.21, 1], [0.43, -1], [0.66, 1], [0.86, -1]]) { const p = at(t); put(p[0] + d, p[1], "i"); }
    // 口金・中帯・こじり
    rect(14, 3, 5, 1, "j"); rect(13, 4, 6, 1, "h"); rect(15, 3, 2, 1, "K");
    rect(9, 11, 4, 1, "i");
    rect(4, 17, 3, 1, "i"); rect(4, 18, 2, 1, "h");
    // 順に光る赤い石
    const lit = Math.floor(f / 12) % 4;
    [0.14, 0.34, 0.66, 0.8].forEach((t, k) => {
      const p = at(t);
      put(p[0], p[1], k === lit ? "e" : "c");
      if (k === lit) {
        put(p[0], p[1], "F");
        dot(p[0] - 3, p[1] - 1, "i"); dot(p[0] - 3, p[1], "j");
        if (f % 12 > 3 && f % 12 < 9) { dot(p[0] - 3, p[1] - 2, "i"); dot(p[0] - 4, p[1] - 1, "i"); dot(p[0] - 2, p[1] - 1, "i"); }
      }
    });
    // 下げ緒と揺れる房
    const sw = Math.round(Math.sin(f / N * Math.PI * 2));
    layer(() => {
      line(11, 11, 15, 13, "U"); put(15, 14, "U");
      put(15 + sw, 15, "i"); put(16 + sw, 15, "h");
      rect(15 + sw, 16, 2, 1, "d");
      rect(14 + sw, 17, 4, 1, "d"); rect(14 + sw, 18, 4, 1, "c");
      put(15 + sw, 18, "b"); put(17 + sw, 18, "b");
    });
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return ornate_scabbard_8bit;
},
function(){
const emergency_stop_8bit = (() => {
  // 赤い非常停止ボタン　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", a: "#5c0f24", b: "#931a30", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", A: "#2e3146", C: "#868ea8", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff", S: "#fff4d8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    let dy = 0;
    if (f >= 8 && f < 12) dy = Math.round(2 * ease(span(f, 7, 11)));
    else if (f >= 12 && f < 34) dy = 2;
    else if (f === 34) dy = 1;
    else if (f >= 35 && f < 38) dy = -1;
    const held = f >= 11 && f < 34;
    // 黄色い箱としま模様
    rect(4, 13, 14, 1, "j");
    rect(3, 14, 16, 6, "i");
    rect(17, 14, 2, 6, "h"); rect(3, 19, 16, 1, "g");
    for (let x = 5; x <= 16; x++) for (let y = 16; y <= 17; y++) put(x, y, mod(x + y, 4) < 2 ? "A" : "j");
    // 受け皿の赤い輪
    const ring = held ? (f % 6 < 3 ? "e" : "d") : "a";
    layer(() => { rect(6, 12, 10, 2, ring); rect(8, 12, 6, 1, "A"); });
    layer(() => { rect(9, 9 + dy, 4, 4 - dy, "D"); rect(12, 9 + dy, 1, 4 - dy, "C"); put(9, 9 + dy, "E"); });
    // きのこ形ボタン
    layer(() => art([
      "...eddddc...",
      ".eeddddddcc.",
      "eedddddddccc",
      "dddddddddccb",
      "bccccccccbbb",
      ".bbbbbbbbbb."
    ], 5, 3 + dy));
    put(7, 4 + dy, "F");
    // 回す向きの矢印
    const turn = f >= 24 && f < 34 ? Math.round(4 * ease(span(f, 24, 33))) : 0;
    for (const x of [9, 10]) put(x + turn, 5 + dy, "S");
    put(10 + turn, 6 + dy, "S");
    if (held) {
      const r = f % 6 < 3 ? 0 : 1;
      for (const [x, y, ux, uy] of [[3, 11, -1, 0], [18, 11, 1, 0], [4, 8, -1, -1], [17, 8, 1, -1]]) {
        dot(x + ux * r, y + uy * r, "d"); dot(x + ux * (r + 1), y + uy * (r + 1), "c");
      }
    }
    if (f >= 35 && f < 42) {
      const r = f < 38 ? 1 : 0;
      spark(3, 5 - r, 1, "h"); spark(18, 5 - r, 1, "h");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return emergency_stop_8bit;
},
function(){
const snowy_bus_stop_8bit = (() => {
  // 雪夜の待合小屋　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", l: "#3e2018", m: "#663420", n: "#8e5028", p: "#dea05a", q: "#17204e", r: "#223a86", u: "#9ed4ff", A: "#2e3146", B: "#565c76", D: "#b8c0d4", E: "#e4e9f4", F: "#ffffff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    // 雪の地面
    ell(10.5, 18.5, 8.6, 1.6, "E");
    rect(5, 19, 12, 1, "D");
    // 板壁と窓
    rect(3, 8, 11, 10, "n");
    for (const x of [3, 6, 9, 12]) rect(x, 8, 1, 10, "m");
    rect(5, 9, 7, 5, "q");
    rect(5, 13, 7, 1, "r");
    // 遠くから近づく車の光
    const near = f / N;
    const cx = Math.round(9 - near), cy = Math.round(11 + near), gap = Math.round(2 * near);
    put(cx - gap, cy, near < 0.3 ? "h" : "j"); put(cx + gap, cy, near < 0.3 ? "h" : "j");
    if (near > 0.7) { put(cx - gap, cy - 1, "i"); put(cx + gap, cy - 1, "i"); }
    // ベンチ
    layer(() => { rect(4, 15, 9, 1, "p"); put(5, 16, "l"); put(11, 16, "l"); });
    // 屋根と積もる雪
    const thick = Math.sin(f / N * Math.PI * 2 - 1.2) > 0.2 ? 1 : 0;
    rect(2, 8, 13, 1, "l");
    layer(() => {
      rect(2, 6, 13, 2, "F");
      rect(3, 5, 11, 1, "F");
      rect(5, 4 - thick, 7, 1 + thick, "F");
      for (const x of [2, 3, 6, 7, 10, 11, 14]) put(x, 7, "E");
      put(4, 6, "E"); put(9, 5, "E"); put(12, 6, "E");
    });
    // 街灯
    rect(17, 9, 1, 10, "B"); rect(16, 18, 3, 1, "A");
    layer(() => { rect(16, 5, 3, 4, "i"); rect(17, 6, 1, 2, "j"); rect(16, 4, 3, 1, "A"); put(17, 3, "A"); });
    if (f % 16 < 8) { dot(14, 6, "j"); dot(20, 6, "h"); } else { dot(20, 8, "j"); dot(15, 9, "h"); }
    // 大粒の雪
    for (let k = 0; k < 9; k++) {
      const y = 2 + mod(k * 7 + f * (k % 3 === 0 ? 2 : 1) * 18 / N, 17);
      const x = 2 + mod(k * 11, 18) + Math.round(Math.sin(f / N * Math.PI * 2 + k));
      dot(x, y, k % 2 ? "u" : "F");
      if (k % 3 === 0) dot(x, y - 1, "u");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return snowy_bus_stop_8bit;
},
function(){
const rolling_log_8bit = (() => {
  // くるくる回る丸太足場　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#6e3a12", m: "#663420", n: "#8e5028", o: "#b87438", p: "#dea05a", r: "#223a86", s: "#2f62c4", t: "#4f9aea", u: "#9ed4ff", F: "#ffffff", Q: "#e0bc8c" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  const mod = (a, n) => ((a % n) + n) % n;

  function scene(f) {
    const roll = f / N * Math.PI * 2;
    const bob = Math.round(Math.sin(roll * 2) * 0.6);
    // 水面
    ell(10.5, 15.5, 8.6, 4, "s");
    rect(5, 18, 12, 1, "r");
    // 樹皮の溝が流れる
    for (let y = 5; y <= 14; y++) {
      const v = (y - 9.5) / 5;
      const u = mod((Math.asin(v) - roll) / (Math.PI * 2 / 6), 1);
      for (let x = 6; x <= 18; x++) {
        const jag = x % 4 < 2 ? 0 : 0.16;
        let c = v < -0.5 ? "p" : v < 0.3 ? "o" : "n";
        if (mod(u + jag, 1) < 0.28) c = v < -0.5 ? "n" : "m";
        if ((x === 18 && (y === 5 || y === 14))) continue;
        put(x, y + bob, c);
      }
    }
    // 年輪の切り口
    layer(() => {
      const cy = 9.5 + bob;
      ell(6, cy, 4, 5.2, "m");
      ell(6, cy, 3, 4.2, "Q");
      ell(6, cy, 2, 2.8, "o");
      ell(6, cy, 1, 1.6, "Q");
      for (let k = 0; k < 2; k++) {
        const a = roll + k * Math.PI;
        put(6 + Math.cos(a) * 2.4, cy + Math.sin(a) * 3.4, "f");
      }
      put(6, Math.floor(cy), "n");
    });
    // 丸太にかぶさる波
    for (let x = 2; x <= 19; x++) {
      const h = Math.sin(x * 0.9 + roll * 4) > 0.3 ? 1 : 0;
      const top = 14 - h + bob;
      put(x, top, "F");
      for (let y = top + 1; y <= 16; y++) if (x > 2 && x < 19) put(x, y, y === top + 1 ? "u" : "t");
    }
    for (let k = 0; k < 3; k++) { const x = 4 + mod(k * 6 + Math.floor(f / 4), 12); put(x, 17 + (k % 2), "u"); put(x + 1, 17 + (k % 2), "u"); }
    for (let k = 0; k < 6; k++) {
      const p = mod(f + k * 5, 16) / 16;
      const side = k % 2 ? 1 : -1;
      const x = 10.5 + side * (7 + p * 2);
      const y = 13 - Math.sin(p * Math.PI) * (2 + (k % 3) * 2);
      dot(x, y, k % 3 ? "t" : "u");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return rolling_log_8bit;
},
function(){
const garden_gnome_8bit = (() => {
  // 庭の小人の置き物　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", c: "#cc2b34", d: "#ee4a3e", e: "#ff8a6c", g: "#a8621a", h: "#dc9a26", i: "#ffcb3d", j: "#fff09a", l: "#3e2018", m: "#663420", r: "#223a86", s: "#2f62c4", t: "#4f9aea", C: "#868ea8", E: "#e4e9f4", F: "#ffffff", H: "#d68a5e", I: "#f5b886", J: "#ffdcb4", Y: "#ffb0bc" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品は、下の部品と接する所に輪郭を入れる
  function layer(fn) {
    const under = g;
    const top = g = blank();
    fn();
    g = under;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        if (!top[y][x] && under[y][x] && (top[y][x - 1] || top[y][x + 1] || top[y - 1][x] || top[y + 1][x])) under[y][x] = "K";
      }
    }
    top.forEach((row, y) => row.forEach((c, x) => { if (c) under[y][x] = c; }));
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  const span = (f, a, b) => Math.max(0, Math.min(1, (f - a) / (b - a)));
  const ease = (t) => t * t * (3 - 2 * t);

  function scene(f) {
    const tilt = ease(span(f, 6, 14)) - ease(span(f, 28, 36));
    const d1 = Math.round(tilt), d2 = Math.round(tilt * 2);
    ell(9.5, 18.6, 7, 1.4, "C");
    // 長靴と上着
    rect(5, 17, 4, 2, "m"); rect(11, 17, 4, 2, "m");
    art([
      "..ssssssr..",
      ".sssssssrr.",
      "tsssssssrrr",
      "lllliillllm",
      ".sssssssrr."
    ], 4, 12);
    rect(3, 13, 2, 3, "s"); put(3, 16, "J"); put(4, 16, "J");
    // 首をかしげる顔・ひげ・帽子
    layer(() => {
      rect(6 + d1, 8, 8, 3, "J");
      if (f % 48 === 40 || f % 48 === 41) { put(8 + d1, 9, "H"); put(11 + d1, 9, "H"); }
      else { put(8 + d1, 9, "K"); put(11 + d1, 9, "K"); }
      put(7 + d1, 10, "Y"); put(12 + d1, 10, "Y");
      art([
        "FF....EE",
        "FFFFFEEE",
        "FFFFEEEE",
        ".FFFEEE.",
        "..FFEE..",
        "...FE..."
      ], 6 + d1, 10);
      rect(9 + d1, 10, 2, 2, "I");
    });
    layer(() => {
      rect(5 + d1, 7, 10, 1, "c"); put(5 + d1, 7, "d");
      rect(6 + d1, 6, 8, 1, "d"); rect(12 + d1, 6, 2, 1, "c");
      rect(7 + d1, 5, 6, 1, "d"); put(12 + d1, 5, "c");
      rect(8 + d1, 4, 4, 1, "d"); put(8 + d1, 4, "e");
      rect(9 + d2, 3, 3, 1, "d"); rect(10 + d2, 2, 2, 1, "d"); put(12 + d2, 2, "c");
    });
    // ランプを持つ手
    const glow = 0.5 + 0.5 * Math.sin(f / N * Math.PI * 6);
    rect(14, 12, 2, 2, "s");
    layer(() => {
      rect(16, 11, 3, 1, "g");
      rect(15, 12, 5, 1, "h");
      rect(15, 13, 5, 3, "g");
      rect(16, 13, 3, 3, glow > 0.55 ? "j" : "i");
      if (glow > 0.55) put(17, 14, "F");
      rect(15, 16, 5, 1, "h");
      put(15, 12, "J");
    });
    if (glow > 0.6) { dot(17, 9, "i"); dot(20, 10, "h"); dot(20, 18, "h"); dot(17, 19, "i"); }
    if (f >= 16 && f < 28) spark(3, 4, f % 4 < 2 ? 2 : 1, "h");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    // 絵の外周に1ドットの輪郭を付ける
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return garden_gnome_8bit;
}
]);
