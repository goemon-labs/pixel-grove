window.pixelBatch("4051-8bit",[
function(){
const wedding_dress_8bit = (() => {
  // ウェディングドレス　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
  function paint(rows, x, y, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const W = "#ffffff", L = "#dfe2f4", V = "#a9a8cc", P = "#f49ab8", Q = "#d8709a", H = "#f0c8a0", N = "#b87a48";
      // トルソーの台と首・肩
      rect(10, 19, 3, 1, N); rect(8, 20, 7, 1, N);
      rect(10, 2, 3, 1, N); rect(11, 3, 1, 1, H);
      rect(9, 4, 5, 1, H); rect(8, 5, 7, 1, H);
      // 身頃
      paint(["ww...ww", "wwwwwll", "wwwwwll", ".wwwll."], 8, 6, { w: W, l: L });
      put(11, 8, V);
      // 三段の裾
      const sway = [1, 2, 3].map(k => Math.round(Math.sin(ph - k * 0.8) * (k === 1 ? 0.6 : 1)));
      const half = [3, 4, 5, 6, 6, 7, 8, 8];
      for (let j = 0; j < 8; j++) {
        const y = 11 + j, t = j < 2 ? 0 : j < 5 ? 1 : 2, cx = 11 + sway[t], w = half[j];
        for (let x = -w; x <= w; x++) {
          let c = x < 2 ? W : L;
          if (x === w || x === -w) c = V;
          if ((j === 2 || j === 5) && (x & 1)) c = V;
          put(cx + x, y, c);
        }
      }
      for (let x = -7; x <= 7; x += 2) put(11 + sway[2] + x, 19, L);
      // 腰の大きなリボン
      const fl = Math.round(Math.sin(ph * 2));
      paint(["pp...pp", "pppqppp", "pp.q.pp"], 8, 9, { p: P, q: Q });
      line(10, 12, 9, 14 + fl, P);
      line(12, 12, 13, 14 - fl, Q);
      // 真珠
      [[9, 7, 0], [13, 7, 12], [7, 15, 24], [15, 15, 36], [11, 17, 6], [5, 17, 30], [17, 17, 18]].forEach((q, i) => {
        const dx = q[1] > 15 ? sway[2] : q[1] > 12 ? sway[1] : 0;
        const t = (f + q[2]) % 24;
        dot(q[0] + dx, q[1], t < 5 ? "#ffd24a" : "#e6b95c");
        if (t < 3 && i > 1) star(q[0] + dx, q[1], 1, "#ffffff", "#ffd97a");
      });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wedding_dress_8bit;
},
function(){
const santa_costume_8bit = (() => {
  // サンタ服　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
  function paint(rows, x, y, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const R = "#e83c3a", D = "#a3162a", L = "#ff6a55", W = "#ffffff", F = "#c6cae2", B = "#2b2233", O = "#ffcb3d";
      // そで
      for (let i = 0; i < 6; i++) {
        rect(6 - Math.floor(i * 0.8), 10 + i, 3, 1, R);
        rect(14 + Math.floor(i * 0.8), 10 + i, 3, 1, D);
      }
      rect(2, 16, 3, 2, W); put(4, 17, F);
      rect(18, 16, 3, 2, W); put(20, 17, F);
      // 胴
      for (let y = 10; y <= 18; y++) {
        const w = y < 14 ? 4 : 5;
        for (let x = -w; x <= w; x++) put(11 + x, y, x < -2 ? L : x > 2 ? D : R);
      }
      rect(11, 10, 1, 9, W); rect(12, 10, 1, 9, F);
      // すそとえり
      rect(5, 19, 13, 2, W); for (let x = 6; x <= 17; x += 3) put(x, 20, F);
      paint(["ww.ww", ".www."], 9, 9, { w: W });
      // ベルトと金のバックル
      rect(6, 14, 11, 2, B);
      rect(9, 13, 5, 4, O); rect(10, 14, 3, 2, B); put(11, 14, "#fff09a"); put(12, 14, "#fff09a");
      // 帽子
      const bob = Math.round(Math.sin(ph * 2)), sw = Math.round(Math.sin(ph) * 0.8);
      paint(["...rrr...", "..lrrrrr.", ".lrrrrrdd", "llrrrrrrd"], 6, 2, { r: R, l: L, d: D });
      line(14, 3, 18 + sw, 3 + bob, D); line(14, 3, 17 + sw, 3 + bob, D);
      rect(6, 6, 11, 2, W); for (let x = 7; x <= 16; x += 3) put(x, 7, F);
      rect(17 + sw, 3 + bob, 3, 3, W); put(19 + sw, 5 + bob, F);
      const k = f % 24;
      if (k < 8) star(3, 5, k < 4 ? 1 : 2, "#fff6b0", "#ffcb3d");
      else if (k > 11 && k < 20) star(20, 11, 1, "#fff6b0", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return santa_costume_8bit;
},
function(){
const top_hat_8bit = (() => {
  // シルクハット　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const B = "#3d3150", D = "#2a2036", L = "#57476e", H = "#8d7caa", R = "#d43048", Q = "#ae1a38", O = "#ffcb3d";
      const sx = Math.sin(ph), dy = Math.round(Math.cos(ph * 2) * 0.6);
      const off = y => Math.round(sx * (11 - y) * 0.17);
      // つば
      ell(11, 17.2 + dy, 8.8, 2.5, (nx, ny) => ny > 0.45 ? H : ny < -0.2 ? D : B);
      // 胴と天面
      for (let y = 3; y <= 17; y++) {
        const w = y === 3 ? 4 : y < 6 ? 6 : y < 9 ? 5 : y === 17 ? 4 : 5;
        for (let x = -w; x <= w; x++) {
          let c = x < -2 ? L : x > 2 ? D : B;
          if (y < 6) c = y === 4 && x < 3 && x > -5 ? H : L;
          put(11 + x + off(y), y + dy, c);
        }
      }
      // 深紅のリボン帯と金の飾り
      for (let y = 12; y <= 15; y++) {
        for (let x = -5; x <= 5; x++) put(11 + x + off(y), y + dy, y === 15 || x > 2 ? Q : x === -3 ? "#f25a68" : R);
      }
      const bx = 11 + Math.round(sx * 3) + off(13);
      rect(bx - 1, 13 + dy, 3, 2, O); put(bx - 1, 13 + dy, "#fff09a");
      // 縦に流れる光沢
      const gy = (f % 24) / 24 * 14 + 4;
      for (let y = 7; y <= 11; y++) {
        const d = Math.abs(y - gy);
        dot(8 - Math.round(sx) + off(y), y + dy, d < 1.5 ? "#ffffff" : d < 3 ? "#c4b6de" : H);
      }
      if (f % 24 < 8) star(19, 5, f % 24 < 4 ? 1 : 2, "#ffffff", "#b9a8f0");
      if ((f + 12) % 24 < 8) star(3, 11, 1, "#ffffff", "#b9a8f0");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return top_hat_8bit;
},
function(){
const stacked_snowman_8bit = (() => {
  // 雪だるま　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const W = "#ffffff", L = "#d5dff3", V = "#afbcdf", E = "#2c2438", R = "#d02432", Q = "#ff8268", G = "#35a857", Y = "#c8e858", B = "#8a5430";
      // 小枝の腕（右手を振る）
      const wave = Math.round(Math.sin(ph * 4) * 2);
      line(6, 15, 3, 13, B); put(2, 11, B); put(2, 13, B);
      line(16, 15, 19, 12 + wave, B); put(20, 10 + wave, B); put(20, 12 + wave, B);
      const snow = (nx, ny) => nx + ny > 0.75 ? V : nx + ny > 0.15 ? L : W;
      ell(11, 16.5, 6.2, 4.2, snow);
      put(11, 15, E); put(11, 18, E);
      // 首をこくりと傾げる頭
      const tilt = Math.round(Math.sin(ph) * 1.2);
      const hx = y => y < 8 ? tilt : y < 11 ? Math.round(tilt * 0.6) : 0;
      ell(11, 8.5, 4.8, 4.2, (nx, ny, x, y) => { put(x + hx(y), y, snow(nx, ny)); return ""; });
      const blink = f % 24 > 20;
      for (const x of [9, 13]) {
        if (blink) put(x + hx(9), 9, E);
        else { put(x + hx(8), 8, E); put(x + hx(9), 9, E); }
      }
      put(8 + hx(10), 10, "#ffaab4");
      rect(11 + hx(10), 10, 3, 1, "#f47a24"); put(14 + hx(10), 10, "#ffab48");
      // 赤いバケツ帽
      const t = tilt;
      rect(9 + t, 2, 5, 1, Q);
      rect(8 + t, 3, 7, 2, R); rect(8 + t, 3, 1, 2, Q);
      rect(7 + t, 5, 9, 1, R); rect(9 + t, 4, 5, 1, "#ffcb3d");
      // 首巻き
      const fl = Math.round(Math.sin(ph * 2 - 1));
      rect(7, 12, 9, 2, G); put(9, 12, Y); put(13, 12, Y);
      line(8, 14, 7 + fl, 17, G); line(9, 14, 8 + fl, 17, G); put(7 + fl, 16, Y); put(8 + fl, 16, Y);
      [[3, 3, 0], [20, 4, 20], [20, 18, 34], [2, 19, 10]].forEach(q => {
        const u = (f + q[2]) % 48;
        dot(q[0], q[1] + Math.floor(u / 16), u % 16 < 8 ? "#ffffff" : "#9ec4ff");
      });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return stacked_snowman_8bit;
},
function(){
const watermelon_splitting_8bit = (() => {
  // すいか割り　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const G = "#46ac46", M = "#27863c", D = "#0c3320", L = "#7ed25a", R = "#f0444c", Q = "#d02c3c";
      const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
      const rest = [18, 17, 19, 3], up = [20, 11, 14, 3], hit = [19, 7, 11, 8];
      let stick = rest, open = 0;
      if (f >= 16 && f < 22) stick = lerp(rest, up, (f - 15) / 6);
      else if (f >= 22 && f < 25) stick = lerp(up, hit, (f - 21) / 3);
      else if (f >= 25 && f < 38) { stick = hit; open = Math.min(1, (f - 24) / 3); }
      else if (f >= 38) { const t = (f - 37) / 11; stick = lerp(hit, rest, t); open = Math.max(0, 1 - t * 1.4); }
      // しまの敷物
      for (let y = 17; y <= 20; y++) {
        for (let x = 4 - Math.floor((y - 17) / 2); x <= 17 + Math.floor((y - 17) / 2); x++) {
          put(x, y, Math.floor(x / 2) % 2 ? "#3492d0" : "#eef4ff");
        }
      }
      // すいか（割れると左右に開いて赤い果肉がのぞく）
      const gap = Math.round(open * 2);
      ell(9.5, 13, 6.2, 5.6, (nx, ny, x, y) => {
        const side = x <= 9 ? -1 : 1, d = Math.abs(x - 9.5);
        let c = nx + ny < -0.7 ? L : nx + ny > 0.6 ? M : G;
        const zig = (y >> 1) % 2;
        if ((x + zig + 1) % 4 === 0) c = D;
        if (gap) {
          const w = (18 - y) * 0.3 * open + 0.4;
          if (d < w) c = side < 0 ? R : Q;
          else if (d < w + 1) c = "#e8f4c0";
        }
        put(x + side * gap, y, c);
        return "";
      });
      for (let y = 10; gap && y <= 17; y++) {
        for (let x = 10 - gap; x <= 9 + gap; x++) put(x, y, y === 17 ? "#e8f4c0" : x <= 9 ? R : Q);
        if (y % 3 === 0) { put(9, y, K); put(11, y + 1, K); }
      }
      put(9 - gap, 7, "#7a8c34"); put(10 - gap, 6, "#7a8c34"); put(11 - gap, 6, "#7a8c34");
      // 紅白の目隠し布
      const fl = Math.round(Math.sin(ph * 2));
      for (let x = 11; x <= 18; x++) {
        put(x, 19, Math.floor(x / 2) % 2 ? "#e0303c" : "#fff4ee");
      }
      put(19, 19 - fl, "#e0303c"); put(20, 19 - fl, "#e0303c"); put(19, 20, "#fff4ee");
      // 木の棒
      line(stick[0], stick[1], stick[2], stick[3], "#d89c54");
      line(stick[0] - 1, stick[1], stick[2] - 1, stick[3], "#f8c87a");
      const h = lerp([stick[0], stick[1]], [stick[2], stick[3]], 0.2);
      line(stick[0], stick[1], h[0], h[1], "#8c3040");
      line(stick[0] - 1, stick[1], h[0] - 1, h[1], "#b8485c");
      if (f >= 24 && f < 32) {
        const r = f - 24;
        for (let i = 0; i < 6; i++) {
          const a = -0.3 - i * 0.5, d = 3 + r * 0.9;
          dot(10 + Math.cos(a) * d, 8 + Math.sin(a) * d * 0.8, i % 2 ? "#ff5a60" : "#ffcb3d");
        }
        if (r < 4) star(10, 4, 2, "#ffffff", "#ffcb3d");
      }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return watermelon_splitting_8bit;
},
function(){
const pachinko_machine_8bit = (() => {
  // パチンコ台　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const R = "#d02432", D = "#a3162a", L = "#ee4a3c", O = "#ffcb3d", Y = "#fff09a", B = "#1c2a6a", C = "#2a3f8c";
      const lamp = ["#ff5a8a", "#ffe466", "#5ae0ff", "#8cf06a"];
      // 装飾枠の縦型台
      ell(11, 7, 8.4, 5.2, R);
      rect(3, 7, 17, 13, R);
      rect(3, 8, 1, 12, L); rect(19, 8, 1, 12, D); rect(3, 20, 17, 1, D);
      // 盤面
      ell(11, 8, 6.2, 4.6, C);
      rect(5, 8, 13, 7, C);
      rect(5, 15, 13, 1, O);
      [[8, 5], [14, 5], [6, 7], [11, 6], [16, 7], [9, 8], [13, 8], [6, 12], [16, 12], [11, 9]].forEach(q => put(q[0], q[1], O));
      // 風車
      const spin = Math.floor(f / 3) % 2;
      for (const [x, c] of [[7, lamp[2]], [15, lamp[3]]]) {
        if (spin) { put(x - 1, 9, c); put(x + 1, 9, c); put(x - 1, 11, c); put(x + 1, 11, c); }
        else { put(x, 9, c); put(x - 1, 10, c); put(x + 1, 10, c); put(x, 11, c); }
        put(x, 10, Y);
      }
      // 中央の当たり口
      const on = f % 12 < 6;
      put(9, 12, on ? Y : O); put(13, 12, on ? Y : O);
      rect(9, 13, 5, 1, on ? Y : O);
      rect(10, 12, 3, 1, on ? "#ffffff" : "#ff5a8a");
      if (on) { dot(8, 11, Y); dot(14, 11, Y); }
      // 流れる銀玉
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 16) % 48) / 48;
        const x = 11 + Math.sin(t * 11 + i * 2.2) * 4.5 * (1 - t * 0.6);
        const y = 4 + t * 10 - Math.abs(Math.sin(t * Math.PI * 6)) * 0.8;
        dot(x, y, "#ffffff"); dot(x + 1, y, "#c8d4ec"); dot(x, y + 1, "#c8d4ec"); dot(x + 1, y + 1, "#8893b6");
      }
      // 受け皿とハンドル
      rect(5, 17, 10, 2, O); rect(6, 17, 8, 1, "#3a2438");
      for (let x = 6; x <= 13; x += 2) put(x, 17, "#c8d4ec");
      rect(16, 17, 3, 3, "#c8d4ec"); put(18, 19, "#8893b6");
      const a = Math.sin(ph) * 0.8 - 0.8;
      put(17 + Math.round(Math.cos(a)), 18 + Math.round(Math.sin(a)), "#4c5478");
      put(17, 18, "#ee4a3c");
      // 電飾
      [[4, 13], [4, 9], [5, 5], [8, 3], [11, 2], [14, 3], [17, 5], [18, 9], [18, 13]].forEach((q, i) => {
        put(q[0], q[1], lamp[(i + Math.floor(f / 4)) % 4]);
      });
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pachinko_machine_8bit;
},
function(){
const popcorn_maker_8bit = (() => {
  // ポップコーンメーカー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const R = "#d02432", D = "#a3162a", L = "#ee4a3c", O = "#ffcb3d", Q = "#cf8d1e", A = "#fff0b4", B = "#f0c860", G = "#b8dcf4";
      // 車輪
      for (const x of [6, 16]) {
        ell(x, 19, 1.6, 1.6, "#2a2036");
        put(x, 19, O);
      }
      // 台座
      rect(4, 15, 15, 3, R); rect(4, 15, 15, 1, O); rect(4, 16, 2, 2, L); rect(16, 16, 3, 2, D);
      rect(10, 16, 3, 1, O); put(11, 17, Q);
      // ガラス箱
      rect(5, 8, 13, 7, G); rect(7, 8, 9, 7, "#8cc4ec");
      rect(5, 8, 1, 7, O); rect(17, 8, 1, 7, Q);
      // 銀の釜
      const shake = [0, 1, 0, -1][Math.floor(f / 2) % 4];
      put(11, 8, "#4c5478");
      rect(9 + shake, 9, 5, 1, "#ffffff");
      rect(9 + shake, 10, 5, 1, "#c8d4ec");
      rect(10 + shake, 11, 3, 1, "#8893b6");
      put(14 + shake, 9, "#4c5478"); put(15 + shake, 9 - (shake > 0 ? 1 : 0), "#4c5478");
      // 積もるポップコーン
      const grow = f < 40 ? f / 40 : (48 - f) / 8;
      for (let x = 6; x <= 16; x++) { put(x, 14, x % 3 === 0 ? B : A); if (x % 2 === 0) put(x, 13, A); }
      [[7, 13], [15, 13], [9, 13], [13, 13], [7, 12], [15, 12], [11, 13]].forEach((q, i) => {
        if (grow * 8 > i + 0.5) put(q[0], q[1], i % 3 ? A : "#fffdf0");
      });
      // 弾ける粒
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 6) % 24) / 24;
        const dir = (i % 2 ? 1 : -1) * (2 + (i * 3) % 4);
        const x = Math.round(11 + dir * t), y = Math.round(9 - Math.sin(t * Math.PI * 0.75) * 1.5 + t * t * 5);
        put(x, y, "#fffdf0"); put(x + 1, y, A); put(x, y + 1, B);
      }
      dot(15, 10, "#ffffff"); dot(16, 9, "#ffffff"); dot(6, 10, "#ffffff");
      // しまの屋根
      for (let y = 3; y <= 6; y++) {
        const w = [5, 7, 8, 8][y - 3];
        for (let x = -w; x <= w; x++) put(11 + x, y, Math.floor((x + 9) / 2) % 2 ? "#fff4d8" : (x > 4 ? D : R));
      }
      rect(3, 7, 17, 1, O);
      for (let x = 4; x <= 18; x += 3) put(x, 8, L);
      rect(10, 2, 3, 1, O);
      if (f % 24 < 8) star(20, 11, 1, "#ffffff", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(2, 13, 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return popcorn_maker_8bit;
},
function(){
const cotton_candy_machine_8bit = (() => {
  // わたあめ機　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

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
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const B = "#4cb4e0", D = "#2c86bc", E = "#1c5c8c", L = "#86d8f4", S1 = "#c8d4ec", S2 = "#8893b6", P = "#ff90bc", Q = "#ffbcd6", M = "#e8629c";
      // 台座
      rect(6, 17, 11, 3, B); rect(5, 20, 13, 1, D); rect(14, 17, 3, 3, D);
      rect(8, 18, 5, 1, "#eef4ff");
      put(8, 18, f % 24 < 12 ? "#ff5a6a" : "#8a1c2c"); put(10, 18, "#ffcb3d");
      // 水色の丸い受け皿
      ell(11, 15, 9.3, 2.8, (nx, ny) => ny > 0.3 ? D : B);
      ell(11, 14, 9.3, 2.2, L);
      ell(11, 14.3, 7.2, 1.3, D);
      // 回る銀の釜
      rect(8, 12, 7, 3, S1); rect(8, 12, 7, 1, "#ffffff"); rect(10, 12, 3, 1, S2);
      for (let k = 0; k < 3; k++) put(8 + (Math.floor(f / 2) + k * 3) % 7, 14, "#4c5478");
      // 飛び交う糸
      for (let i = 0; i < 6; i++) {
        const a = ph * 3 + i * Math.PI / 3;
        dot(11 + Math.cos(a) * 6.5, 14 + Math.sin(a) * 1.3, i % 2 ? Q : P);
      }
      // 割り箸に巻き付いて育つ綿
      const grow = 0.5 - 0.5 * Math.cos(ph);
      const sway = Math.round(Math.sin(ph * 2) * 0.7);
      line(12 + sway, 10, 15 - sway, 13, "#d89c54"); line(13 + sway, 10, 16 - sway, 13, "#f8c87a");
      const R = 3.8 + grow * 0.7, cx = 10 + sway, cy = 7;
      ell(cx, cy, R + 0.6, R, P);
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + ph;
        ell(cx + Math.cos(a) * R * 0.75, cy + Math.sin(a) * R * 0.6, R * 0.45, R * 0.42, P);
      }
      ell(cx - 0.8, cy - 0.8, R * 0.55, R * 0.45, Q);
      for (let i = 0; i < 6; i++) {
        const t = i / 6, a = t * Math.PI * 4 + ph * 2;
        put(cx + Math.cos(a) * R * t, cy + Math.sin(a) * R * t * 0.75, i % 2 ? M : "#ffe8f2");
      }
      if (f % 16 < 8) star(3, 6, f % 16 < 4 ? 1 : 2, "#ffffff", "#ff90bc");
      if ((f + 8) % 16 < 8) star(19, 5, 1, "#ffffff", "#ff90bc");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return cotton_candy_machine_8bit;
},
function(){
const wine_cellar_fridge_8bit = (() => {
  // ワインセラー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const B = "#3d3150", D = "#2a2036", L = "#57476e", W = "#b87a3c", T = "#e0a85c";
      const glow = 0.5 + 0.5 * Math.sin(ph * 2);
      const AM = glow > 0.66 ? ["#ffd060", "#f4a830", "#c87a1c"]
        : glow > 0.33 ? ["#f8b840", "#d88a22", "#a86016"]
        : ["#dc9428", "#b46c1a", "#884a12"];
      // 黒い縦長の本体
      rect(4, 2, 15, 18, B); rect(4, 2, 15, 1, L); rect(4, 3, 1, 17, L); rect(18, 3, 1, 17, D);
      rect(5, 20, 2, 1, D); rect(16, 20, 2, 1, D);
      rect(8, 3, 7, 1, "#0c1c24");
      for (let i = 0; i < 4; i++) put(8 + i * 2, 3, i <= Math.floor(f / 12) ? "#5af0e0" : "#1c5058");
      // ガラス扉の中
      rect(5, 5, 12, 14, "#8893b6");
      for (let y = 6; y <= 17; y++) for (let x = 6; x <= 15; x++) put(x, y, y < 9 ? AM[0] : y < 14 ? AM[1] : AM[2]);
      rect(8, 6, 6, 1, glow > 0.5 ? "#fff4c0" : "#ffd878");
      // 木棚と寝かせた瓶
      [9, 13, 17].forEach((sy, r) => {
        for (let c = 0; c < 3; c++) {
          const x = 7 + c * 3, red = (r + c) % 3 === 1;
          const main = red ? "#8c1c38" : "#23703f";
          rect(x, sy - 2, 2, 2, main);
          put(x, sy - 2, red ? "#c8405a" : "#4ca860");
          if ((r + c) % 2) put(x + 1, sy - 1, "#e8b840");
        }
        rect(6, sy, 10, 1, r === 2 ? W : T);
      });
      // ガラスを横切る光
      const off = Math.floor(f / 48 * 22) - 2;
      for (let y = 6; y <= 17; y++) {
        const x = off + 8 - Math.floor((y - 6) * 0.6);
        if (x >= 6 && x <= 15) dot(x, y, "#fff6d8");
      }
      // 取っ手
      rect(17, 8, 1, 7, "#ffffff"); put(17, 14, "#c8d4ec");
      if (f % 24 < 8) star(2, 5, 1, "#fff6b0", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(20, 16, 1, "#fff6b0", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return wine_cellar_fridge_8bit;
},
function(){
const mango_lassi_8bit = (() => {
  // マンゴーラッシー　12fps・48コマ
  const S = 24, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function star(x, y, r, c, c2) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      const col = k === r && c2 ? c2 : c;
      dot(x - k, y, col); dot(x + k, y, col); dot(x, y - k, col); dot(x, y + k, col);
    }
  }
  // 外周に濃い輪郭を足してから、きらめきを重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 3 || q[1] > S - 3) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
      const ph = f * Math.PI / 24;
      const O = "#ffac24", D = "#ee8c14", E = "#c86a10", L = "#ffca48", Y = "#ffe27c", G = "#d4ecfc", H = "#9cc0e4";
      // コースター
      rect(4, 20, 15, 1, "#a86a34"); rect(6, 19, 11, 1, "#d89c54");
      // 丸い背高グラス
      const half = [5, 5, 5, 5, 5, 5, 5, 6, 6, 6, 5, 4];
      for (let j = 0; j < 12; j++) {
        const y = 8 + j, w = half[j];
        for (let x = -w; x <= w; x++) {
          const surf = 10 + Math.round(Math.sin((11 + x) * 0.6 + ph * 2) * 0.6);
          let c = x < -2 ? L : x > 2 ? D : O;
          if (y < surf) c = G;
          else if (y === surf) c = Y;
          if (Math.abs(x) === w || j === 11) c = x > 0 ? H : G;
          put(11 + x, y, c);
        }
      }
      for (let y = 12; y <= 16; y++) dot(8, y, "#fff6c8");
      // 果肉の粒
      [[10, 13], [13, 15], [9, 17]].forEach((q, i) => put(q[0], q[1] + Math.round(Math.sin(ph + i * 1.7)), Y));
      // 角切りマンゴー
      const bob = Math.round(Math.sin(ph * 2) * 0.7);
      const cube = (x, y) => paint(["yyy", "ooe", "ooe"], x, y, { y: Y, o: O, e: E });
      cube(12, 6 + bob);
      cube(8, 7 - bob);
      // ミントの葉
      const s = Math.round(Math.sin(ph));
      paint(["ll..", "lml.", ".mmm"], 6 + s, 3, { l: "#92e470", m: "#238a48" });
      paint(["..ll", ".lml", "mmm."], 11 + s, 2, { l: "#4cbc54", m: "#238a48" });
      // 伝う水滴
      [[7, 12, 0], [15, 11, 16], [13, 14, 32]].forEach(q => {
        const t = (f + q[2]) % 48;
        const y = q[1] + Math.floor(t / 10);
        dot(q[0], y, "#ffffff"); dot(q[0], y + 1, "#9cc0e4");
      });
      if (f % 24 < 8) star(19, 7, 1, "#ffffff", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(3, 14, 1, "#ffffff", "#ffcb3d");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mango_lassi_8bit;
}
]);
