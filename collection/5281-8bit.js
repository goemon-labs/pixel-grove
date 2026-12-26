window.pixelBatch("5281-8bit",[
function(){
const lamassu_8bit = (() => {
  // 人面有翼の守護牛ラマッス　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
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
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  function map(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = 0.5 - 0.5 * Math.cos(ph + 2.2);
    const tail = Math.round(Math.sin(ph));
    line(18, 12, 20, 13, "#9c98a6"); line(20, 13, 19 + tail, 17, "#9c98a6");
    rect(18 + tail, 17, 2, 2, "#4a3458");
    rect(9, 15, 2, 5, "#77738a"); rect(14, 15, 2, 5, "#77738a");
    ell(12.5, 13.5, 6.6, 3.6, "#c2bcba");
    rect(10, 11, 8, 1, "#e6dfd0");
    rect(7, 14, 2, 6, "#c2bcba"); rect(17, 14, 2, 6, "#c2bcba");
    for (const x of [6, 9, 13, 16]) rect(x, 20, 3, 1, "#4a4660");
    part(() => {
      const tx = 16 + open * 3, ty = 8 - open * 5;
      poly([[9, 12], [12, 8], [tx - 1, ty], [tx + 0.6, ty + 1], [18, 10 - open], [15, 13]], "#daeaff");
      line(11, 11, tx - 1, ty + 1, "#8893b6");
      line(12, 12, 18, 10 - open * 2, "#8893b6");
      line(10, 11, 13, 12, "#ffffff");
    }, "#353a58");
    part(() => {
      rect(3, 5, 7, 5, "#4a3458");
      rect(8, 7, 3, 6, "#4a3458");
      rect(3, 5, 6, 5, "#e6dfd0");
      rect(8, 5, 2, 5, "#4a3458");
      map(["bbbbbbb", "bpbbpbb", "bbpbbpb", ".bbbbb.", "..bbb.."], 2, 10, { b: "#4a3458", p: "#8a7090" });
      put(3, 9, "#4a3458"); put(7, 9, "#4a3458");
    }, "#251728");
    const blink = f % 48 > 30 && f % 48 < 34;
    for (const x of [4, 7]) { put(x, 6, "#4a3458"); put(x, 7, blink ? "#9c98a6" : K); }
    put(5, 8, "#9c98a6"); rect(4, 9, 3, 1, "#a3485a");
    map(["y.y.y.y", "yyyyyyy", "oryoyro"], 2, 2, { y: "#ffcb3d", o: "#c8841a", r: "#d02432" });
    const tw = f % 16;
    if (tw < 6) spark([3, 8, 5][Math.floor(f / 16)], 3, tw > 1 && tw < 4 ? 2 : 1, "#ffe466");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lamassu_8bit;
},
function(){
const peryton_8bit = (() => {
  // 鳥翼の鹿ペリュトン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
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
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const y = Math.round(Math.sin(ph));
    const flap = Math.sin(ph * 2 + 0.6);
    const wx = Math.round(Math.sin(ph * 2));
    ell(5 + wx, 20, 2, 0.8, "#635f8a");
    rect(7, 20, 9 + wx, 1, "#4a4670"); rect(10 - wx, 19, 3, 1, "#4a4670"); rect(16 + wx, 20, 2, 1, "#4a4670");
    const wing = (dx, c1, c2) => {
      const ty = Math.round(7 - flap * 3), tx = 18 + dx;
      poly([[11 + dx, 11 + y], [tx - 3, ty], [tx + 1, ty - 1], [tx, ty + 3], [tx - 2, ty + 5], [13 + dx, 13 + y]], c1);
      line(11 + dx, 11 + y, tx, ty - 1, c2);
      line(13 + dx, 12 + y, tx - 1, ty + 3, "#12403a");
    };
    wing(1, "#1d6248", "#2f8c50");
    for (let i = 0; i < 3; i++) line(15, 13 + y, 20 - i, 13 + i * 2 + y + Math.round(Math.sin(ph + i) * 0.6), i % 2 ? "#56b85a" : "#2f8c50");
    for (const x of [8, 12]) { rect(x, 15 + y, 1, 3, "#6e4418"); put(x - 1, 17 + y, "#3a2418"); put(x, 18 + y, "#2e1a20"); }
    part(() => {
      ell(11.5, 13.5 + y, 4.8, 2.8, "#b06a30");
      rect(8, 14 + y, 6, 2, "#eed6ae");
      line(8, 12 + y, 6, 9 + y, "#b06a30"); line(9, 12 + y, 7, 9 + y, "#b06a30");
    }, "#3a180a");
    part(() => wing(0, "#2f8c50", "#c8f08a"), "#0c2c28");
    part(() => {
      rect(4, 7 + y, 5, 5, "#c47e40");
      rect(2, 10 + y, 3, 2, "#eed6ae");
      put(2, 10 + y, "#2e1a20");
      put(9, 7 + y, "#c47e40"); put(10, 7 + y, "#ee9a8a");
    }, "#3a180a");
    rect(5, 8 + y, 1, 2, K); put(5, 8 + y, "#ffffff");
    line(5, 6 + y, 3, 3 + y, "#e8c070"); put(2, 5 + y, "#e8c070"); put(3, 5 + y, "#e8c070"); put(5, 3 + y, "#e8c070");
    line(8, 6 + y, 10, 3 + y, "#e8c070"); put(10, 5 + y, "#e8c070"); put(11, 5 + y, "#e8c070"); put(8, 3 + y, "#e8c070");
  }

  return function(frame = 0) {
    g = blank();
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return peryton_8bit;
},
function(){
const akaname_8bit = (() => {
  // 長い舌の垢嘗　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const lick = 0.5 - 0.5 * Math.cos(f * TAU / 24);
    const br = Math.round(Math.sin(ph * 2) * 0.6);
    const hy = br + Math.round(lick), hx = Math.round(lick);
    ell(10, 15, 8, 2, "#f8ba66"); ell(10, 15, 6, 1.2, "#5a2c14");
    part(() => {
      for (let i = 0; i < 7; i++) {
        const L = [[-8, 3], [-8, -2], [-5, -6], [-1, -7], [3, -6], [6, -4], [-6, 6]][i];
        const w = Math.round(Math.sin(ph * 2 + i * 1.3) * 0.6);
        line(10 + hx, 8 + hy, 10 + hx + L[0] + w, 8 + hy + L[1], "#4a2a58");
      }
      ell(10 + hx, 7 + hy, 5.6, 4.4, "#4a2a58");
    });
    rect(7, 12 + br, 8, 4 - br, "#6e4258");
    part(() => {
      rect(7 + hx, 6 + hy, 8, 6, "#8ab86a"); rect(8 + hx, 12 + hy, 6, 1, "#8ab86a");
      put(8 + hx, 6 + hy, "#4a2a58"); put(11 + hx, 6 + hy, "#4a2a58"); put(12 + hx, 6 + hy, "#4a2a58");
      for (const x of [8, 12]) { rect(x + hx, 7 + hy, 2, 2, "#ffe466"); put(x + hx + (x < 10 ? 1 : 0), 8 + hy, K); }
      rect(9 + hx, 10 + hy, 5, 2, "#4a0a1a"); put(9 + hx, 10 + hy, "#fffaf2");
    }, "#1c3424");
    rect(3, 17, 15, 3, "#d8923e"); rect(5, 20, 11, 1, "#a85c22");
    rect(3, 17, 2, 2, "#f8ba66"); rect(16, 17, 2, 2, "#8a4a1c");
    rect(3, 18, 15, 1, "#6a5a50");
    for (const x of [6, 10, 14]) { put(x, 17, "#8a4a1c"); put(x, 19, "#8a4a1c"); }
    for (const x of [4, 14]) part(() => { line(x + 1, 13 + br, x + 1, 15, "#6e9a5a"); rect(x, 15, 3, 2, "#6e9a5a"); }, "#1c3424");
    const tx = 18 + Math.round(lick), ty = 16 - Math.round(lick * 7);
    part(() => {
      for (const o of [0, 1]) {
        line(11 + hx, 11 + hy + o, 15, 15 + o - Math.round(lick), "#e42c48");
        line(15, 15 + o - Math.round(lick), 18, 14 + o - Math.round(lick * 2), "#e42c48");
        line(18, 14 + o - Math.round(lick * 2), tx + 1, ty + o, "#e42c48");
      }
      put(15, 15 - Math.round(lick), "#ff8a94"); put(tx, ty, "#ff8a94");
    }, "#4a0616");
    if (lick > 0.85) { dot(21, ty - 2, "#cfefff"); dot(18, ty - 3, "#cfefff"); }
    const dq = (f % 24) / 24;
    dot(20, 17 + Math.round(dq * 3), "#8fd4ff");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return akaname_8bit;
},
function(){
const ratatoskr_8bit = (() => {
  // 世界樹を駆ける栗鼠　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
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
  function map(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const y = 12 - Math.round(3 * Math.cos(ph));
    const atEnd = Math.abs(Math.sin(ph)) < 0.38;
    const down = f < 24;
    rect(4, 6, 6, 14, "#8a5a2a"); rect(3, 20, 8, 1, "#8a5a2a");
    rect(4, 6, 2, 14, "#b07a40"); rect(9, 6, 1, 14, "#5a3014");
    line(7, 7, 7, 10, "#5a3014"); line(6, 16, 6, 19, "#5a3014");
    rect(6, 12, 2, 3, "#2e1a16");
    const s = Math.round(Math.sin(ph) * 0.8);
    part(() => {
      ell(4 + s, 5, 2.6, 2.2, "#3f8f3d"); ell(9 - s, 4, 3, 2.4, "#56a046"); ell(14 + s, 4, 2.8, 2.2, "#3f8f3d");
      put(4 + s, 4, "#9ad65c"); put(9 - s, 3, "#9ad65c"); put(14 + s, 3, "#9ad65c");
    }, "#0c2a24");
    const rows = [
      "......TTT.",
      ".....TttTT",
      ".e.e.tt.tt",
      ".rre....tt",
      "rrrr...ttt",
      "rkrr..ttt.",
      "rrrr.dttt.",
      ".ssrrdtt..",
      ".sssrrd...",
      ".ssrrr....",
      "rr.rr......"
    ];
    const sq = down ? rows.slice().reverse() : rows;
    part(() => map(sq, 10, y - 5, { r: "#e4621c", t: "#f88a2a", T: "#ffb45a", d: "#8a2814", s: "#f4f0f8", e: "#a3301c", k: K }), "#3a0e14");
    const hy = down ? y - 5 + 6 : y - 5 + 4;
    put(11, hy, "#ffffff");
    if (atEnd && f % 6 < 3) { put(10, down ? hy - 1 : hy + 1, "#5a1020"); dot(9, hy + 2, "#ffd45a"); dot(8, hy - 2, "#ffd45a"); }
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 2 + i * 16 + Math.sin(q * TAU), yy = 8 + q * 11;
      dot(x, yy, "#56a046"); dot(x + 1, yy, "#3f8f3d");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ratatoskr_8bit;
},
function(){
const hand_brace_8bit = (() => {
  // 手回しのクリックボール　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const a = f * TAU / 24;
    const off = Math.round(Math.cos(a) * 4), front = Math.sin(a) > 0;
    rect(4, 17, 15, 4, "#b56c2c"); rect(4, 17, 15, 1, "#f8c878"); rect(18, 18, 1, 3, "#6a3414");
    line(6, 19, 9, 19, "#8a4a1c"); line(13, 19, 16, 19, "#8a4a1c");
    for (let y = 13; y <= 17; y++) {
      const s = (y + 96 - f) % 3;
      put(11, y, s === 0 ? "#e8f2ff" : s === 1 ? "#8893b6" : "#545f80");
      put(12, y, s === 1 ? "#e8f2ff" : s === 2 ? "#8893b6" : "#545f80");
    }
    part(() => { rect(10, 11, 4, 2, "#8893b6"); put(10, 11, "#daeaff"); });
    const iron = front ? "#c4d4ea" : "#7f8cac", wood = front ? "#d8923e" : "#8a4a1c";
    const x = 11 + off;
    part(() => {
      rect(11, 5, 2, 2, iron);
      line(11, 6, x, 7, iron); line(12, 6, x + 1, 7, iron);
      rect(x, 7, 2, 3, iron);
      line(x, 10, 11, 11, iron); line(x + 1, 10, 12, 11, iron);
      rect(x - 1, 7, 4, 3, wood);
      put(x - 1, 7, front ? "#f8c878" : "#ac5c22");
    });
    part(() => {
      rect(8, 3, 8, 2, "#d8923e"); rect(9, 2, 6, 1, "#f8ba66"); put(9, 3, "#ffd89a"); rect(11, 5, 2, 1, "#ffcb3d");
    });
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N, side = i % 2 ? 1 : -1;
      const cx = 11 + side * (2 + q * 7), cy = 15 - Math.sin(q * Math.PI) * 3 + q * 1.5;
      dot(cx, cy, "#f8c878"); dot(cx + 1, cy, "#e4a652"); dot(cx, cy + 1, "#c07a34");
    }
    dot(19, 16, "#f8c878"); dot(20, 16, "#e4a652"); dot(20, 15, "#f8c878");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hand_brace_8bit;
},
function(){
const leather_punch_set_8bit = (() => {
  // 革細工の菱目打ちと木槌　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const q = (f + 24) % N, step = Math.floor(q / 16), k = q % 16;
    const hit = k >= 6 && k < 9;
    rect(2, 16, 18, 4, "#c47a30"); rect(2, 16, 18, 1, "#e4a652"); rect(2, 20, 18, 1, "#76381a");
    put(4, 17, "#e4a652"); put(15, 19, "#a85c22"); put(9, 19, "#e4a652");
    const HOLE = [3, 7, 11];
    for (let n = 0; n < 3; n++) {
      if (n < step || (n === step && k >= 7)) for (let i = 0; i < 4; i++) put(HOLE[n] + i * 2, 18, "#3f1c0a");
    }
    const x = HOLE[step] + (k >= 12 && step < 2 ? k - 11 : 0);
    const lift = k < 7 || k >= 12 ? 2 : 0;
    const top = 17 - lift + (hit ? 1 : 0);
    part(() => {
      for (let i = 0; i < 4; i++) rect(x + i * 2, top - 3, 1, 3, "#c4d4ea");
      rect(x, top - 5, 7, 2, "#8893b6"); rect(x, top - 5, 7, 1, "#c4d4ea");
      rect(x + 2, top - 9, 3, 4, "#8893b6"); put(x + 2, top - 9, "#daeaff"); put(x + 2, top - 8, "#daeaff");
      rect(x + 2, top - 7, 3, 1, "#545f80");
    });
    const raise = [3, 3, 4, 4, 3, 2, 0, 0, 0, 1, 1, 2, 2, 2, 2, 3][k];
    const hx = x + 1 + Math.round(raise * 0.5), hy = Math.max(2, top - 12 - raise);
    part(() => {
      line(hx + 5, hy + 1, 20, hy + 2 + Math.round(raise * 0.5), "#a85c22");
      rect(hx, hy, 6, 3, "#d8923e"); rect(hx, hy, 6, 1, "#f8ba66"); rect(hx, hy, 1, 3, "#8a5220"); rect(hx + 5, hy, 1, 3, "#8a5220");
    });
    if (k >= 6 && k < 10) {
      const r = k - 6;
      for (const [sx, sy] of [[x - 1 - (r >> 1), top - 5 - (r >> 1)], [x + 8 + (r >> 1), top - 4]]) spark(sx, sy, k < 8 ? 1 : 0, "#ffc040");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leather_punch_set_8bit;
},
function(){
const hangiri_sushi_tub_8bit = (() => {
  // 寿司飯の半切り桶　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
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
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const cut = Math.sin(ph * 2);
    ell(11, 14, 9, 3.6, "#fbd482");
    poly([[2, 14], [20, 14], [19, 18], [15, 20], [7, 20], [3, 18]], "#d8923e");
    rect(2, 14, 2, 4, "#f8ba66"); rect(17, 15, 3, 3, "#a85c22");
    rect(4, 18, 15, 1, "#a8905a");
    for (const x of [6, 10, 14]) { put(x, 17, "#8a4a1c"); put(x, 19, "#8a4a1c"); }
    ell(11, 14, 9, 2.6, "#fbd482"); ell(11, 14.4, 7.6, 2, "#97521e");
    const hx = 10 + Math.round(cut * 3);
    part(() => {
      ell(11, 14, 6.6, 1.8, "#fffaf2");
      ell(9 - Math.round(cut * 0.6), 12.5, 3.8, 2, "#ffffff");
      put(7, 14, "#c3c6dc"); put(13, 15, "#c3c6dc"); put(15, 14, "#c3c6dc"); put(9, 15, "#dfe1ee"); put(10, 12, "#dfe1ee");
    }, "#8a86a8");
    part(() => {
      line(hx + 1, 12, hx + 6, 9, "#a85c22");
      rect(hx - 2, 11, 4, 3, "#d8923e"); rect(hx - 1, 11, 2, 1, "#fbd482");
    });
    put(hx - 3, 14, "#ffffff"); put(hx - 2, 14, "#ffffff");
    const t = Math.round(Math.sin(ph * 4));
    part(() => {
      line(17 - t, 9, 19 - t * 0.4, 12, "#d8923e");
      ell(16 - t, 5, 3.8, 3.4, "#ec3d3c");
      ell(16 - t, 5, 2.4, 2.2, "#fffaf2");
      rect(15 - t, 4, 2, 2, "#d02432");
      put(16 - t, 7, "#d08438");
    });
    for (let i = 0; i < 3; i++) {
      const q = ((f + i * 16) % N) / N;
      const x = 12 - i * 2 - q * 5, y = 9 - q * 5 + i;
      if (x >= 2) { dot(x, y, "#ffffff"); dot(x + 1, y + Math.round(Math.sin(ph * 4 + i)), "#b8c4e0"); dot(x + 2, y, "#b8c4e0"); }
    }
    const w = f % 12;
    if (w < 8) { dot(11 - w * 0.5, 3, "#8fc4ee"); dot(12 - w * 0.5, 3, "#8fc4ee"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hangiri_sushi_tub_8bit;
},
function(){
const stonemason_8bit = (() => {
  // 石工の親方　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const k = f % 16, stage = Math.floor(f / 16);
    const hit = k >= 8 && k < 11;
    const b = hit ? 1 : 0;
    rect(3, 16, 7, 3, "#2c3a78"); rect(8, 17, 3, 3, "#2c3a78"); rect(2, 17, 3, 3, "#40569e");
    rect(2, 20, 3, 1, "#4a2c30"); rect(8, 20, 4, 1, "#4a2c30");
    part(() => {
      rect(13, 14, 7, 7, "#a8abbc"); rect(14, 13, 7, 1, "#eef0f0"); rect(20, 14, 1, 6, "#70738a");
      rect(13, 14, 7, 1, "#ced0d8");
      const smooth = 14 + stage * 2;
      for (const [x, y] of [[15, 16], [17, 19], [18, 15], [16, 18], [19, 17], [14, 19]]) if (x >= smooth) put(x, y, "#70738a");
    });
    part(() => {
      rect(3, 11 + b, 7, 6 - b, "#40569e"); rect(3, 15, 7, 1, "#8a5a2a");
      line(6, 11 + b, 8, 13 + b, "#dfe6f4");
    });
    part(() => {
      rect(5, 5 + b, 7, 6, "#f4b884"); rect(4, 6 + b, 1, 4, "#f4b884");
      rect(5, 3 + b, 7, 3, "#ffffff"); rect(4, 4 + b, 1, 2, "#ffffff");
      rect(5, 5 + b, 7, 1, "#dfe6f4"); put(3, 4 + b, "#dfe6f4"); put(3, 7 + b, "#dfe6f4"); put(6, 5 + b, "#40569e"); put(9, 5 + b, "#40569e");
    });
    rect(8, 7 + b, 1, hit ? 1 : 2, K); rect(11, 7 + b, 1, hit ? 1 : 2, K);
    put(9, 9 + b, "#c07850"); put(7, 9 + b, "#ff8a78"); rect(9, 10 + b, 2, 1, "#7a2a22");
    const cx = 16 + stage;
    line(cx - 2, 10 + b, cx, 13 + b, "#c4d4ea");
    part(() => { line(8, 13 + b, 11, 14 + b, "#40569e"); line(11, 14 + b, cx - 2, 12 + b, "#f4b884"); rect(cx - 2, 11 + b, 2, 2, "#f4b884"); });
    const up = [3, 4, 4, 5, 5, 4, 3, 2, 0, 0, 0, 1, 1, 2, 2, 3][k];
    const mx = cx - 1, my = 8 + b - up;
    part(() => {
      line(cx - 5, 12 + b - (up >> 1), mx, my, "#d8923e");
      rect(mx - 1, my - 1, 3, 3, "#8893b6"); put(mx - 1, my - 1, "#daeaff");
      line(6, 12 + b, cx - 5, 12 + b - (up >> 1), "#40569e");
      rect(cx - 6, 11 + b - (up >> 1), 2, 2, "#f4b884");
    });
    if (k >= 8 && k < 13) {
      const r = k - 8;
      if (r < 2) spark(cx, 12, 2 - r, "#ffc040");
      dot(cx + 1 + (r >> 1), 11 - r + (r > 2 ? r - 2 : 0), "#ffe466");
      dot(cx - 1 - (r >> 2), 10 - r + (r > 2 ? r - 2 : 0), "#ced0d8");
      dot(cx + 2, 13 - (r >> 1), "#ff8e17");
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stonemason_8bit;
},
function(){
const salt_farmer_8bit = (() => {
  // 塩田の塩づくり職人　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0; i < p.length; i++) {
      const q = p[(i + 1) % p.length];
      line(p[i][0], p[i][1], q[0], q[1], c);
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
  function map(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    poly([[3, 17], [19, 17], [20, 20], [2, 20]], "#d8b070");
    for (const y of [18, 19]) for (let x = 3; x < 14; x++) if ((x + y) % 6 !== 5) put(x, y, "#ffffff");
    const top = 13 - Math.round(1 + Math.sin(ph));
    poly([[13, 19], [16, top], [17, top], [20, 19]], "#ffffff");
    poly([[17, top], [20, 19], [18, 19]], "#c4d4ea");
    put(16, top + 3, "#e8f2ff"); put(15, 18, "#c4d4ea");
    const b = Math.round(pull), hx = 9 - b;
    line(hx - 2, 15, hx - 4, 18, "#2c3a78"); line(hx - 1, 15, hx - 3, 18, "#2c3a78");
    line(hx + 1, 15, hx + 2, 18, "#40569e"); line(hx + 2, 15, hx + 3, 18, "#40569e");
    rect(hx - 5, 19, 3, 1, "#f4b884"); rect(hx + 2, 19, 3, 1, "#f4b884");
    part(() => { rect(hx - 3, 10 + b, 6, 5, "#2f8c8c"); rect(hx - 3, 14, 6, 1, "#e8c070"); });
    part(() => { rect(hx - 2, 6 + b, 5, 4, "#f4b884"); });
    put(hx, 7 + b, K); put(hx + 2, 7 + b, K); put(hx - 1, 8 + b, "#ff8a78"); put(hx + 1, 9 + b, "#7a2a22");
    part(() => {
      map(["....yy.....", "..yyyoy....", ".yyoyyyoy..", "yoooooooooy"], hx - 5, 2 + b, { y: "#ffcb3d", o: "#c8841a" });
    }, "#3a2408");
    const tip = 11 + Math.round((1 - pull) * 4);
    const gx = hx + 4 + Math.round(1 - pull);
    part(() => {
      line(gx - 3, 11 + b, tip, 17, "#8a4a1c");
      rect(tip - 2, 17, 5, 1, "#d8923e");
      put(tip - 2, 18, "#d8923e"); put(tip, 18, "#d8923e"); put(tip + 2, 18, "#d8923e");
    });
    part(() => { line(hx - 1, 11 + b, gx - 1, 13 + b, "#f4b884"); rect(gx - 1, 12 + b, 2, 2, "#f4b884"); put(hx + 2, 11 + b, "#f4b884"); });
    dot(16, 7 + ((f) % 12) * 0.4, "#ffffff"); dot(18, 7 + ((f + 6) % 12) * 0.5, "#c4d4ea");
    [[19, 14], [14, 15], [5, 20]].forEach((p, i) => {
      const t = (f + i * 9) % 24;
      if (t < 6) spark(p[0], p[1], t > 1 && t < 4 ? 1 : 0, "#9fe0ff");
    });
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return salt_farmer_8bit;
},
function(){
const kamishibai_man_8bit = (() => {
  // 自転車の紙芝居屋　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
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
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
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
  // 輪郭つきの部品を重ねる
  function part(fn, ol = K) {
    const below = g;
    g = blank();
    fn();
    const top = g;
    g = below;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (y > 0 && top[y - 1][x]) || (y < S - 1 && top[y + 1][x]))) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  // 外周1マスは常に透明のまま描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const n = Math.floor(f / 16), k = f % 16;
    const pull = k < 8 ? 0 : (k - 7) / 8;
    part(() => {
      ell(16, 17.4, 2.8, 2.8, "#8893b6"); ell(16, 17.4, 1.6, 1.6, "#333a54");
      const a = ph * 2;
      line(16 - Math.cos(a) * 2, 18 - Math.sin(a) * 2, 16 + Math.cos(a) * 2, 18 + Math.sin(a) * 2, "#c4d4ea");
      line(16 + Math.sin(a) * 2, 18 - Math.cos(a) * 2, 16 - Math.sin(a) * 2, 18 + Math.cos(a) * 2, "#c4d4ea");
    });
    rect(11, 13, 10, 2, "#8a4a1c");
    part(() => {
      rect(11, 4, 10, 9, "#d8923e"); rect(11, 12, 10, 1, "#a85c22");
      rect(12, 2, 8, 2, "#d0383a"); rect(11, 3, 10, 1, "#ec5c4c");
    });
    const picture = (i, u, v) => {
      if (i === 0) return (u - 5) * (u - 5) + (v - 1) * (v - 1) < 2.5 ? "#ffd93a" : v >= 5 - Math.max(0, 2 - Math.abs(u - 2)) * 1.6 ? (v < 3 ? "#ffffff" : "#3f8f3d") : "#7accf4";
      if (i === 1) return (v === 1 && (u === 1 || u === 5)) ? "#ffd93a" : u >= 1 && u <= 5 && v >= 2 && v <= 5 ? ((v === 3 && (u === 2 || u === 4)) ? "#ffffff" : "#e42c3c") : "#3a2a6a";
      return (u - 3) * (u - 3) + (v - 3) * (v - 3) < 6 ? (v < 3 ? "#ff8a94" : "#ffffff") : v > 4 ? "#2c6cb0" : "#fff0c0";
    };
    for (let v = 0; v < 6; v++) for (let u = 0; u < 8; u++) put(12 + u, 5 + v, picture((n + 1) % 3, u, v));
    const sx = Math.round(pull * pull * 7);
    for (let v = 0; v < 6; v++) for (let u = 0; u < 8; u++) if (12 + u - sx >= 9) put(12 + u - sx, 5 + v, picture(n, u, v));
    if (sx) for (let v = 0; v < 6; v++) put(Math.max(9, 12 - sx), 5 + v, "#fff0cc");
    rect(3, 16, 2, 4, "#40304e"); rect(7, 16, 2, 4, "#40304e");
    rect(2, 20, 3, 1, "#251728"); rect(7, 20, 3, 1, "#251728");
    part(() => {
      rect(2, 11, 8, 6, "#5a6a3a");
      put(5, 11, "#fffaf2"); put(6, 11, "#fffaf2"); line(5, 12, 6, 13, "#c12d28");
    });
    const hy = k < 3 ? 1 : 0;
    part(() => {
      rect(3, 6 + hy, 6, 5, "#f4b884");
      rect(3, 4 + hy, 6, 2, "#8a5a32"); rect(4, 3 + hy, 4, 1, "#a8744a"); rect(8, 5 + hy, 3, 1, "#70442a");
      rect(2, 6 + hy, 1, 3, "#3a2028"); put(3, 6 + hy, "#3a2028");
    });
    put(5, 7 + hy, K); put(8, 7 + hy, K); put(4, 9 + hy, "#ff8a78"); rect(6, 9 + hy, 2, k % 4 < 2 ? 2 : 1, "#7a1a20");
    const gap = [2, 2, 1, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2][k];
    for (const s of [-1, 1]) {
      const x = s < 0 ? 5 - gap : 6 + gap;
      part(() => { rect(x, 11, 1, 3, "#f8ba66"); rect(x, 14, 1, 2, "#f4b884"); });
    }
    if (k >= 3 && k < 7) { dot(3, 12, "#ffe466"); dot(10, 11, "#ffe466"); dot(1, 14, "#ffe466"); }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kamishibai_man_8bit;
}
]);
