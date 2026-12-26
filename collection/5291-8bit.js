window.pixelBatch("5291-8bit",[
function(){
const grape_stomper_8bit = (() => {
  // 葡萄踏みの娘　12fps・48コマ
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
    const s = Math.sin(f * TAU / 24);
    const l = Math.round(Math.max(0, s) * 2), r = Math.round(Math.max(0, -s) * 2);
    const b = Math.abs(s) > 0.6 ? -1 : 0;
    const hy = 3 + b;
    ell(11, 15, 8.6, 2, "#d8923e"); ell(11, 15, 7.4, 1.2, "#4a1a3a");
    for (const [x, lift] of [[8, l], [13, r]]) {
      part(() => { rect(x, 12 + b, 2, 3 - lift - b, "#f4b884"); rect(x - (x < 11 ? 1 : 0), 15 - lift, 3, 1, "#f4b884"); }, "#6a2a22");
    }
    for (let i = 0; i < 6; i++) {
      const x = 4 + i * 3, y = 16 - (i === 0 || i === 5 ? 0 : i % 2 ? 0 : -0);
      rect(x, y, 2, 1, i % 2 ? "#9c2c90" : "#6a1c80"); put(x, y, "#e080e0");
    }
    part(() => {
      rect(8, 8 + b, 7, 2, "#ffffff");
      rect(8, 10 + b, 7, 1, "#3f6a3a");
      poly([[7, 11 + b], [15, 11 + b], [17, 13 + b], [5, 13 + b]], "#d0383a");
      put(8, 12 + b, "#7a1a24"); put(11, 12 + b, "#7a1a24"); put(14, 12 + b, "#7a1a24");
    });
    for (const d of [-1, 1]) {
      const x = 11 + d * 5;
      part(() => { line(x - d, 8 + b, x + d, 10 + b, "#f4b884"); line(x + d, 10 + b, x, 12 + b, "#f4b884"); });
    }
    part(() => {
      rect(8, hy, 7, 5, "#8a4a1c"); line(15, hy + 2, 16, hy + 4 + Math.round(s), "#8a4a1c"); put(16, hy + 5 + Math.round(s), "#8a4a1c");
      rect(9, hy + 1, 5, 4, "#f4b884");
      rect(9, hy - 1, 5, 2, "#ffffff"); rect(8, hy, 7, 1, "#ffffff"); rect(9, hy + 1, 5, 1, "#dc4a3c");
    });
    const happy = f % 48 > 20 && f % 48 < 32;
    for (const x of [10, 12]) put(x, hy + 2 + (happy ? 0 : 1), K);
    put(9, hy + 4, "#ff7a72"); put(13, hy + 4, "#ff7a72"); put(11, hy + 4, "#8a2a2a");
    part(() => {
      rect(3, 17, 17, 3, "#d8923e"); rect(5, 20, 13, 1, "#a85c22");
      rect(3, 18, 17, 1, "#8893b6"); put(3, 18, "#daeaff"); put(4, 18, "#daeaff");
      rect(3, 17, 2, 1, "#f8ba66"); rect(18, 17, 2, 1, "#8a4a1c");
      for (const x of [6, 10, 14]) { put(x, 17, "#8a4a1c"); put(x, 19, "#8a4a1c"); }
    });
    put(20, 18, "#f8ba66");
    put(20, 19, f % 4 < 2 ? "#cc44bc" : "#9c2c90"); put(20, 20, f % 4 < 2 ? "#9c2c90" : "#cc44bc");
    for (const [x, t] of [[7, (f + 12) % 24], [15, f % 24]]) {
      if (t < 8) for (const d of [-1, 1]) {
        const px = x + d * (1 + t * 0.4), py = 14 - t * 1.1 + t * t * 0.12;
        dot(px, py, "#cc44bc"); dot(px + d, py + 1, "#9c2c90");
      }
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
return grape_stomper_8bit;
},
function(){
const background_blur_8bit = (() => {
  // 背景ぼかし切替　12fps・48コマ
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
    const q = (f + 8) % 48;
    const on = q < 24;
    const wipe = on ? Math.min(1, (q + 1) / 6) : Math.max(0, 1 - (q - 23) / 6);
    rect(4, 2, 16, 19, "#565d8c"); rect(3, 3, 18, 17, "#565d8c");
    rect(4, 2, 16, 1, "#c4cae8"); rect(4, 20, 16, 1, "#3a3f66");
    const BOOK = ["#d84a3a", "#3a9a5a", "#e8c040", "#3a6ac0", "#f4f0e0", "#8a4aa0", "#e87a30", "#2a9a9a"];
    const shelf = (x, y) => y === 7 || y === 12 ? "#8a5a32" : (x % 2 === 0 && y % 5 === 3) ? "#4a2a1a" : BOOK[(x * 3 + Math.floor((y + 2) / 5) * 5) % 8];
    const edge = on ? 4 + Math.round(wipe * 16) : 20 - Math.round((1 - wipe) * 16);
    for (let y = 4; y <= 16; y++) for (let x = 4; x <= 19; x++) {
      const blurred = on ? x < edge : (q >= 29 ? false : x >= edge);
      put(x, y, blurred ? shelf(Math.floor(x / 3) * 3 + 1, Math.min(16, Math.floor((y - 1) / 3) * 3 + 2)) : shelf(x, y));
    }
    if (q < 6 || (q >= 24 && q < 29)) line(Math.min(19, edge), 4, Math.min(19, edge), 16, "#ffffff");
    const b = Math.round(Math.sin(f * TAU / 24) * 0.6);
    part(() => {
      poly([[6, 16], [7, 14 + b], [10, 12 + b], [14, 12 + b], [17, 14 + b], [18, 16]], "#3a90c8");
      rect(11, 11 + b, 2, 2, "#f4b884"); put(11, 13 + b, "#1c4a7a"); put(12, 13 + b, "#1c4a7a");
    });
    part(() => {
      rect(9, 6 + b, 6, 5, "#f4b884"); rect(10, 11 + b, 4, 1, "#f4b884");
      rect(9, 4 + b, 6, 3, "#6a3a22"); rect(8, 5 + b, 8, 3, "#6a3a22"); rect(10, 7 + b, 5, 1, "#f4b884"); put(14, 7 + b, "#6a3a22");
    });
    const blink = q > 38 && q < 41;
    for (const x of [10, 13]) rect(x, 8 + b + (blink ? 1 : 0), 1, blink ? 1 : 2, K);
    put(9, 10 + b, "#ff7a72"); put(14, 10 + b, "#ff7a72"); put(11, 10 + b, "#8a2a2a"); put(12, 10 + b, "#8a2a2a");
    rect(3, 17, 18, 1, "#251728");
    rect(9, 19, 6, 2, on ? "#3ab86a" : "#8890bc");
    const kx = 9 + Math.round(wipe * 4);
    rect(kx, 19, 2, 2, "#ffffff");
    for (const x of [4, 6]) for (const y of [18, 20]) put(x, y, on ? "#8ee8a8" : "#c4cae8");
    put(5, 19, on ? "#8ee8a8" : "#c4cae8");
    rect(18, 19, 2, 2, q % 16 < 8 ? "#ff6a58" : "#c4303a");
    if (q >= 5 && q < 10) spark(15, 19, q < 8 ? 2 : 1, "#8ee8a8");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return background_blur_8bit;
},
function(){
const marmot_8bit = (() => {
  // 叫ぶマーモット　12fps・48コマ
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
    const q = f % 24;
    const call = q < 16;
    const open = call ? (q < 2 || q > 12 ? 1 : 2) : 0;
    const lean = call ? 1 : 0;
    poly([[2, 20], [4, 18], [8, 17], [14, 18], [18, 20]], "#8a8ea4");
    line(4, 18, 9, 17, "#c4c8d8"); line(12, 19, 14, 20, "#545870");
    for (const x of [3, 18]) { put(x, 17, "#56a046"); put(x, 18, "#56a046"); put(x + (Math.sin(f * TAU / 24 + x) > 0 ? 1 : -1), 17, "#3f8f3d"); }
    const tw = Math.round(Math.sin(f * TAU / 24) * 0.6);
    part(() => { line(6, 16, 3, 16, "#6a3418"); line(3, 16, 3, 13 + tw, "#6a3418"); line(4, 15, 4, 14 + tw, "#6a3418"); }, "#2e140e");
    part(() => {
      ell(9, 13, 4.2, 4.4, "#b8702a"); rect(7, 7, 6, 5, "#b8702a");
      ell(10, 13.6, 2.4, 3.2, "#f4cc84");
      rect(5, 16, 3, 2, "#98521f"); rect(11, 16, 3, 2, "#98521f");
    });
    const x = lean;
    part(() => {
      rect(5 + x, 4, 8, 6, "#c8802f"); rect(6 + x, 3, 6, 1, "#c8802f"); rect(6 + x, 10, 6, 1, "#c8802f");
      put(5 + x, 2, "#c8802f"); put(6 + x, 2, "#c8802f"); put(10 + x, 2, "#c8802f"); put(11 + x, 2, "#c8802f");
      put(6 + x, 3, "#3f1c14"); put(11 + x, 3, "#3f1c14");
      rect(11 + x, 6, 3, 2, "#f4cc84");
    });
    if (open) {
      rect(11 + x, 8, 3, 1 + open, "#5a0c1c"); put(12 + x, 8 + open, "#ff7a72"); put(13 + x, 8, "#fffaf2");
    } else rect(11 + x, 8, 3, 1, "#f4cc84");
    put(13 + x, 5, "#2e140e"); put(14 + x, 5, "#2e140e");
    if (call && q > 2) { put(8 + x, 6, K); put(9 + x, 5, K); put(10 + x, 6, K); }
    else { rect(9 + x, 5, 2, 2, K); put(9 + x, 5, "#ffffff"); }
    put(7 + x, 8, "#e8705a"); put(8 + x, 8, "#e8705a");
    part(() => { line(7, 11, 6, 13, "#98521f"); line(13, 11, 13 + lean, 13, "#98521f"); }, "#4a2414");
    for (let i = 0; i < 2; i++) {
      const t = (f + i * 12) % 24;
      const r = 2 + t * 0.2;
      const col = t < 12 ? "#3a6ac0" : "#6aaae8";
      for (let a = -0.9; a <= 0.7; a += 0.1) {
        const sx = 14 + Math.cos(a) * r, sy = 8 + Math.sin(a) * r * 1.2;
        if (sx >= 16 && sx <= 21) dot(sx, sy, col);
      }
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
return marmot_8bit;
},
function(){
const pink_river_dolphin_8bit = (() => {
  // 桃色のカワイルカ　12fps・48コマ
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
    const x = Math.round(Math.sin(ph)), y = Math.round(Math.cos(ph));
    const tilt = Math.round(Math.sin(ph));
    const rows = [
      "......d............",
      ".....ddpp..........",
      "...pppppppp........",
      "..ppppppppppp......",
      ".pppppppppppppp....",
      ".ppppllllpppkpp....",
      ".pp.....llllpppp...",
      ".pp.......ff..lppp.",
      ".pp........f.......",
      "dppd...............",
      "d..d..............."
    ];
    part(() => {
      const pal = { p: "#ff9cb8", d: "#d8689a", l: "#ffdce4", f: "#e87ea0", k: K };
      for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
        if (rows[j][i] !== ".") put(2 + x + i, 3 + y + j + (i < 5 && j > 7 ? tilt : 0), pal[rows[j][i]]);
      }
      put(13 + x, 8 + y, "#ff5a78");
    }, "#5a2048");
    for (let xx = 3; xx <= 20; xx++) {
      const top = 17 + Math.round(Math.sin(xx * 0.8 + ph * 2) * 0.7);
      const bot = xx < 5 || xx > 18 ? 19 : 20;
      for (let yy = top; yy <= bot; yy++) put(xx, yy, yy === top ? "#b0ecf8" : yy === top + 1 ? "#3aa8e0" : "#2078b8");
      if ((xx + f) % 8 < 3 && xx > 4 && xx < 18) put(xx, 19, "#7accf4");
    }
    for (const [sx, o] of [[4, 0], [18, 12]]) {
      const t = (f + o) % 24;
      if (t > 1 && t < 20) for (const d of [-1, 1]) {
        const h = Math.sin(t / 24 * Math.PI) * 3;
        dot(sx + d * (1 + t * 0.04), 16 - h, "#3aa8e0");
      }
    }
    const t = (f % 24) / 24;
    dot(10, 15 - t * 2, "#7accf4"); dot(13, 15 - ((t + 0.5) % 1) * 2, "#b0ecf8");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pink_river_dolphin_8bit;
},
function(){
const turaco_8bit = (() => {
  // 冠羽のエボシドリ　12fps・48コマ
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
    const q = f % 48;
    const spread = q < 20 ? Math.min(1, q / 4, (20 - q) / 4) : 0;
    const hopT = q >= 24 && q < 34 ? (q - 24) / 10 : q >= 36 && q < 46 ? (q - 36) / 10 : -1;
    const hop = hopT >= 0 ? Math.round(Math.sin(hopT * Math.PI)) : 0;
    const dx = q >= 24 && q < 34 ? Math.round(hopT) : q >= 34 && q < 36 ? 1 : q >= 36 && q < 46 ? 1 - Math.round(hopT) : 0;
    line(2, 18, 20, 18, "#8a5a2a"); line(3, 19, 19, 19, "#5a3014"); line(17, 19, 19, 20, "#5a3014");
    ell(3, 19.4, 1.6, 0.8, "#56a046"); ell(19, 16, 1.4, 1, "#3f8f3d");
    const x = 10 + dx, y = -hop;
    line(x - 3, 14 + y, x - 8, 17 + y, "#2860c0"); line(x - 2, 14 + y, x - 7, 17 + y, "#3a80d8"); line(x - 3, 13 + y, x - 7, 15 + y, "#177048");
    rect(x - 1, 16 + y, 1, 2, "#545f80"); rect(x + 2, 16 + y, 1, 2, "#545f80");
    const flap = spread > 0 ? Math.round(Math.sin(q * TAU / 10)) : 0;
    if (spread > 0) {
      const h = Math.round(5 * spread);
      part(() => poly([[x + 1, 11 + y], [x + 4, 9 + y - h - flap], [x + 8, 10 + y - h - flap], [x + 8, 13 + y - flap], [x + 3, 14 + y]], "#e02c34"), "#3a0420");
      line(x + 2, 11 + y, x + 7, 11 + y - h - flap, "#ff6a58");
    }
    part(() => {
      ell(x + 0.5, 12.6 + y, 4.6, 3.6, "#2a9c52");
      rect(x + 2, 8 + y, 4, 5, "#2a9c52");
    }, "#0a2a24");
    const hx = x + 5, hy = 8 + y;
    const w = Math.round(Math.sin(f * TAU / 12) * 0.6);
    part(() => {
      rect(hx - 2, hy - 3, 5, 6, "#56c45a"); rect(hx - 3, hy - 1, 7, 3, "#56c45a");
      poly([[hx - 3, hy - 2], [hx - 2 + w, hy - 5], [hx + 1 + w, hy - 5], [hx + 2, hy - 3]], "#56c45a");
      put(hx - 2 + w, hy - 5, "#ffffff"); put(hx - 1 + w, hy - 5, "#ffffff"); put(hx + w, hy - 5, "#ffffff"); put(hx + 1 + w, hy - 4, "#ffffff"); put(hx - 2 + w, hy - 4, "#ffffff");
    }, "#0a2a24");
    rect(hx, hy - 1, 3, 2, "#e02c34"); put(hx + 1, hy - 1, K); put(hx, hy - 2, "#ffffff"); put(hx + 1, hy - 2, "#ffffff"); put(hx, hy + 1, "#ffffff"); put(hx + 1, hy + 1, "#ffffff");
    part(() => { rect(hx + 3, hy, 2, 1, "#ff8e17"); rect(hx + 3, hy + 1, 2, 1, "#e02c34"); });
    if (spread > 0) {
      const h = Math.round(5 * spread);
      part(() => {
        poly([[x + 1, 12 + y], [x - 2, 10 + y - h + flap], [x - 7, 11 + y - h + flap], [x - 6, 14 + y + flap], [x - 1, 15 + y]], "#177048");
        poly([[x - 1, 12 + y], [x - 6, 12 + y - h + flap], [x - 5, 14 + y + flap], [x - 1, 14 + y]], "#e02c34");
      }, "#0a2a24");
    } else {
      part(() => { ell(x - 1, 13 + y, 3.6, 2, "#177048"); line(x - 3, 14 + y, x - 5, 16 + y, "#2860c0"); }, "#0a2a24");
      line(x - 3, 13 + y, x + 1, 12 + y, "#e02c34");
    }
    if (q >= 4 && q < 14) spark(3, 4, q % 4 < 2 ? 1 : 2, "#ff9470");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return turaco_8bit;
},
function(){
const alligator_turtle_8bit = (() => {
  // ワニガメ　12fps・48コマ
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
    const br = Math.round(Math.sin(ph) * 0.6);
    const gape = Math.round(1 + Math.sin(ph));
    line(18, 16, 20, 17, "#6c6038"); line(18, 17, 20, 19 + br, "#6c6038");
    rect(11, 17, 2, 3, "#4a4228"); rect(18, 17, 2, 3, "#4a4228");
    part(() => {
      ell(14, 14 + br, 6.3, 6, "#7c5e38");
      for (let y = 17 + br; y < S; y++) g[y].fill("");
    });
    for (const [x, y] of [[11, 9], [15, 7], [19, 10]]) { put(x, y + br, "#d0b470"); put(x, y - 1 + br, "#a68850"); put(x - 1, y + br, "#a68850"); }
    for (const [x, y] of [[11, 12], [14, 10], [17, 12], [18, 14], [13, 14], [16, 14]]) {
      put(x, y + br, "#d0b470"); put(x + 1, y + 1 + br, "#38261a"); put(x, y + 1 + br, "#38261a");
    }
    rect(10, 16 + br, 11, 1, "#a68850"); for (let x = 11; x < 21; x += 3) put(x, 16 + br, "#38261a");
    part(() => { rect(7, 17, 3, 3, "#94864e"); rect(5, 20, 4, 1, "#beb072"); rect(15, 17, 3, 3, "#94864e"); rect(14, 20, 4, 1, "#beb072"); });
    rect(2, 10, 8, 5 + gape, "#8a3440");
    part(() => {
      rect(4, 4 + br, 6, 2, "#94864e"); rect(3, 6 + br, 8, 3, "#94864e"); rect(2, 8 + br, 9, 2, "#94864e"); rect(8, 10 + br, 4, 5, "#94864e");
      rect(2, 10 + br, 2, 2, "#94864e");
    });
    part(() => {
      rect(2, 15 + gape, 8, 2, "#beb072"); rect(3, 17 + gape, 6, 1, "#94864e"); rect(8, 13, 3, 2 + gape, "#beb072"); rect(2, 14 + gape, 2, 1, "#beb072");
    });
    rect(6, 5 + br, 3, 3, "#ffcb3d"); rect(7, 6 + br, 1, 2, K); put(6, 5 + br, "#ffffff");
    if (f > 36 && f < 40) rect(6, 5 + br, 3, 2, "#94864e");
    put(3, 8 + br, K); put(5, 4 + br, "#beb072");
    put(4, 10 + br, "#f4e8c0"); put(6, 10 + br, "#f4e8c0"); put(4, 14 + gape, "#f4e8c0"); put(7, 14 + gape, "#f4e8c0");
    const w = Math.round(Math.sin(f * TAU / 8)), w2 = Math.round(Math.cos(f * TAU / 12));
    line(6, 14 + gape, 5 + w, 12 + (gape >> 1), "#ff7aa0"); put(4 + w2, 12 + (gape >> 1), "#ff9ab8"); put(7 - w, 12, "#ff7aa0");
    if (f % 12 < 6) spark(5 + w2, 12, 0, "#ffe0e8");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 2 + i * 1.5 + Math.sin(q * TAU * 2) * 0.6, y = 7 - q * 5;
      dot(x, y, "#5a9ae0");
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
return alligator_turtle_8bit;
},
function(){
const koshari_8bit = (() => {
  // エジプトのコシャリ　12fps・48コマ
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
    const amt = Math.min(1, (f + 24) % 48 / 30);
    ell(10, 13, 7.6, 4.4, "#f4ecd8");
    for (const [x, y] of [[5, 12], [8, 10], [13, 11], [15, 13], [6, 14], [11, 14]]) { put(x, y, "#7a4a24"); put(x + 1, y, "#b07a40"); }
    for (const [x, y] of [[4, 13], [9, 13], [14, 12], [12, 9]]) { put(x, y, "#f4c04c"); put(x + 1, y - 1, "#c48420"); }
    const sp = 2 + amt * 3;
    part(() => {
      ell(10, 10, sp, 1.2 + amt, "#e03a1c");
      for (const [d, l] of [[-1, 4], [0.1, 3], [0.9, 4]]) line(10 + d * sp, 10, 10 + d * (sp + 0.5), 10 + l * amt, "#e03a1c");
    }, "#8a1408");
    put(Math.round(10 - sp * 0.5), 9, "#ffa060");
    for (const [x, y] of [[8, 8], [11, 9], [13, 8], [9, 10]]) { put(x, y, "#a85c14"); put(x + 1, y, "#d8902a"); }
    poly([[2, 14], [18, 14], [16, 18], [13, 19], [7, 19], [4, 18]], "#2c8cc0");
    rect(2, 14, 17, 1, "#eef6ff");
    for (let x = 3; x <= 17; x++) put(x, x % 4 < 2 ? 16 : 17, "#ffcb3d");
    rect(7, 20, 7, 1, "#1c6490");
    if (amt < 1) {
      const w = Math.round(Math.sin(f * TAU / 12) * 0.6);
      line(13, 5, 11 + w, 6, "#e03a1c"); line(11 + w, 6, 10, 9, "#e03a1c");
      put(11 + w, 6 + (f % 4 < 2 ? 0 : 1), "#ff6a30");
    } else {
      const d = (f + 24) % 48 - 30;
      if (d < 9) put(11, 5 + Math.round(d * d * 0.06), "#e03a1c");
    }
    const t = amt < 1 ? 0 : 1;
    part(() => {
      poly([[12, 5 + t], [15, 3], [19, 2 - 0], [20, 6 - t], [15, 7 - t]], "#eef0ff");
      line(15, 3, 19, 2, "#e03a1c"); line(14, 4, 17, 3, "#e03a1c");
      line(15, 6 - t, 19, 5 - t, "#2c8cc0");
    }, "#353a58");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N;
      const x = 3 + i * 3, y = 9 - q * 5;
      for (let k = 0; k < 3; k++) dot(x + Math.sin(k * 1.4 + ph * 2 + i) * 0.7, y - k, k % 2 ? "#ffffff" : "#b8c4e0");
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
return koshari_8bit;
},
function(){
const pani_puri_8bit = (() => {
  // 一口パニプーリー　12fps・48コマ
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
    const q = (f + 24) % N;
    const lv = q < 34 ? q / 34 : 1;
    const pour = q < 34;
    const puff = q >= 34 && q < 40 ? 0.4 : 0;
    ell(11, 18.6, 9, 1.5, "#eef2ff"); rect(5, 20, 13, 1, "#a8b0d0");
    part(() => {
      ell(10, 13, 7.4 + puff, 6.4 + puff, "#e8a02c");
      ell(9, 12, 5.4, 4.8, "#fac84a");
      for (const [x, y] of [[4, 15], [6, 17], [14, 16], [16, 13], [12, 18], [15, 10]]) put(x, y, "#bc7414");
      put(5, 12, "#fff4b8"); put(5, 13, "#fff4b8"); put(6, 11, "#fff4b8");
    }, "#6a3404");
    part(() => ell(10, 9.5, 5.2, 2.8, "#5a2c08"), "#ffe894");
    for (const [x, y] of [[7, 9], [11, 8], [12, 10]]) { rect(x, y, 2, 2, "#f0d478"); put(x, y, "#fff0b0"); }
    put(9, 10, "#7ac040"); put(10, 9, "#d02432"); put(13, 9, "#7ac040"); put(7, 11, "#7ac040");
    if (lv > 0.2) {
      const wy = 12 - Math.round(lv * 3);
      for (let y = wy; y <= 12; y++) for (let x = 6; x <= 14; x++) {
        const dx = (x - 10) / 4.6, dy = (y - 9.5) / 2.4;
        if (dx * dx + dy * dy <= 1 && ((x + y) % 2 === 0 || y === wy)) put(x, y, y === wy ? "#a4e860" : "#56b02c");
      }
      if (lv > 0.7) put(8 + (f % 12 < 6 ? 0 : 1), wy + 1, "#e8ffc0");
    }
    const t = pour ? 0 : 1;
    if (pour) {
      const w = Math.round(Math.sin(f * TAU / 12) * 0.6);
      line(13, 5, 11 + w, 6, "#7ac828"); line(11 + w, 6, 10, 9, "#7ac828");
      put(11 + w, 6 + (f % 4 < 2 ? 0 : 1), "#c8f470");
      if (lv > 0.1 && f % 6 < 3) { dot(8, 7, "#a4e860"); dot(13, 8, "#a4e860"); }
    } else if (q < 39) put(11, 5 + Math.round((q - 34) * (q - 34) * 0.2), "#7ac828");
    part(() => {
      poly([[12, 5 - t], [15, 3 - t], [19, 2], [20, 6 - t * 2], [15, 7 - t * 2]], "#eef0ff");
      line(15, 3 - t, 19, 2, "#7ac828"); line(14, 4 - t, 17, 3 - t, "#7ac828");
      line(15, 6 - t * 2, 19, 5 - t * 2, "#8890bc");
    }, "#353a58");
    if (q >= 33 && q < 45) spark(4, 9, [1, 1, 2, 2, 2, 2, 2, 1, 1, 1, 0, 0][q - 33], "#ffe894");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pani_puri_8bit;
},
function(){
const chitose_ame_8bit = (() => {
  // 紅白の千歳飴　12fps・48コマ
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
    const sw = Math.round(Math.sin(ph));
    [[6, -1, "#ff6a80", 0], [9, 0, "#ffffff", 8], [15, 1, "#ff6a80", 16], [12, 0, "#ffffff", 24]].forEach(c => {
      const t = (f + 48 - c[3]) % 48;
      const pop = t < 14 ? Math.round(Math.sin(t / 14 * Math.PI) * 2) : 0;
      const x = c[0] + sw, top = 4 - pop;
      part(() => {
        rect(x, top, 2, 10 - top, c[2]);
        for (let y = top + 2; y < 9; y += 3) { put(x, y, c[2] === "#ffffff" ? "#ff6a80" : "#ffffff"); put(x + 1, y - 1, c[2] === "#ffffff" ? "#ff6a80" : "#ffffff"); }
      }, "#4a1430");
      if (pop === 2) dot(x + 2, top - 1, "#ffcb3d");
    });
    const shift = y => Math.round(Math.sin(ph) * (21 - y) / 12);
    for (let y = 8; y <= 21 - 1; y++) {
      const d = shift(y);
      for (let x = 5; x <= 17; x++) {
        put(x + d, y, y < 10 ? (y === 8 ? "#ffe466" : "#c8841a") : y === 20 ? "#cf8d1e" : x < 7 ? "#ff6a58" : x > 15 ? "#a3162a" : "#e42c3c");
      }
    }
    const d = shift(13), d2 = shift(17);
    map([".....w..r", "w...ww.kw", "ww.www.w.", ".wwwwwww.", "..wwwww..", "....k.k.."], 7 + d, 10, { w: "#fffaf2", r: "#e42c3c", k: "#353050" });
    put(16 + d, 11, "#ffcb3d");
    map([".yggy..", "ggyggyk", "yggyggg", ".g..g.."], 7 + d2, 16, { g: "#2f8c50", y: "#cdf080", k: "#a4e080" });
    put(13 + d2, 16, "#a4e080"); put(14 + d2, 16, "#a4e080"); put(14 + d2, 17, K);
    line(5 + shift(9), 9, 3 + d, 12, "#ffcb3d"); line(3 + d, 12, 3 + d, 15, "#ffcb3d");
    rect(2 + d, 16, 2, 2, "#e42c3c");
    if (f % 24 < 6) spark(18, 16, f % 24 > 1 && f % 24 < 4 ? 2 : 1, "#ffcb3d");
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chitose_ame_8bit;
},
function(){
const trdelnik_8bit = (() => {
  // 煙突形の巻き焼き菓子　12fps・48コマ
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
    const bake = 0.5 - 0.5 * Math.cos(ph + 2);
    const C = bake < 0.33 ? ["#c4802c", "#eeb450", "#ffd880", "#fff0b4"] : bake < 0.67 ? ["#a85a18", "#d88a2c", "#f4b450", "#ffdc8c"] : ["#7a3408", "#b4601a", "#da8c30", "#f4bc60"];
    poly([[3, 17], [19, 17], [18, 20], [4, 20]], "#545f80");
    rect(2, 17, 19, 1, "#c4d4ea");
    for (let x = 6; x < 18; x += 3) put(x, 19, "#1e141c");
    for (let i = 0; i < 7; i++) {
      const x = 5 + i * 2;
      const hot = Math.sin(f * TAU / 16 + i * 2.1);
      put(x, 16, hot > 0 ? "#ffb030" : "#e0481c"); put(x + 1, 16, "#3a2430");
      const h = 1 + Math.round(1 + Math.sin(f * TAU / 8 + i * 1.7));
      if (i % 2 === 0) for (let k = 1; k <= h; k++) put(x, 16 - k, k === 1 ? "#ffd84a" : "#ff7a1c");
    }
    for (const x of [2, 19]) rect(x, 9, 2, 8, "#8893b6");
    rect(2, 8, 19, 2, "#d8923e");
    const phase = Math.floor(f / 2);
    part(() => {
      for (let x = 5; x <= 18; x++) {
        const s = (x + 96 - phase) % 4;
        const top = s === 1 || s === 2 ? 4 : 5, bot = s === 1 || s === 2 ? 13 : 12;
        for (let y = top; y <= bot; y++) {
          const m = (x - Math.floor((y - 9) / 2) + 96 - phase) % 4;
          put(x, y, m === 0 ? C[0] : y < 7 ? C[3] : y > 10 ? C[1] : C[2]);
        }
      }
    }, "#4a1c06");
    for (let i = 0; i < 10; i++) {
      const x = 6 + ((i * 5 + phase) % 12), y = 5 + (i * 3) % 7;
      put(x, y, i % 2 ? "#ffffff" : "#7a2c08");
    }
    rect(18, 7, 2, 4, "#8a4a1c"); put(18, 8, "#d8923e");
    const a = Math.round(Math.sin(f * TAU / 24) * 2);
    line(20, 9, 20, 9 + a, "#c4d4ea"); put(20, 9 + a, "#d8923e");
    for (let i = 0; i < 2; i++) {
      const q = ((f + i * 24) % N) / N, x = 7 + i * 7, y = 3 - q * 1.4;
      dot(x + Math.sin(ph * 3 + i), y, "#b8c4e0"); dot(x + 1, y - 1, "#ffffff");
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
return trdelnik_8bit;
}
]);
