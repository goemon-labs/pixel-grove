window.pixelBatch("4061-8bit",[
function(){
const moroccan_mint_tea_8bit = (() => {
  // モロッコミントティー　12fps・48コマ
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
  function paint(rows, x, y, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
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
      const W = "#ffffff", L = "#dce6f8", M = "#aebcd8", D = "#7c88ac", O = "#ffcb3d", Q = "#cf8d1e", T = "#22a8ac", E = "#ee9418", F = "#ffbc3c";
      // 銀の盆
      rect(3, 19, 17, 1, L); rect(2, 20, 19, 1, M);
      // 銀のポット（高い位置から注ぐ）
      const tip = Math.round(Math.sin(ph) * 0.7) + 1;
      line(3, 4 + tip, 2, 5 + tip, D); line(2, 5 + tip, 2, 8 + tip, D); put(3, 9 + tip, D);
      ell(6.5, 6.8 + tip, 3.2, 3, (nx, ny) => nx + ny < -0.6 ? W : nx + ny > 0.5 ? M : L);
      rect(4, 6 + tip, 6, 1, O); put(9, 6 + tip, Q);
      rect(5, 4 + tip, 4, 1, L); put(6, 3 + tip, W); put(7, 3 + tip, W); put(7, 2 + tip, O);
      rect(5, 10 + tip, 4, 1, M);
      line(9, 8 + tip, 11, 5 + tip, M); put(12, 4 + tip, M); put(13, 4 + tip, L);
      // 注がれる茶
      const pts = [[14, 5 + tip], [15, 6], [15, 7], [15, 8], [15, 9], [15, 10], [15, 11]];
      pts.forEach((p, i) => put(p[0], p[1], (i - f % 4 + 4) % 4 === 0 ? "#fff09a" : E));
      // 金模様の色ガラス杯
      rect(10, 12, 9, 1, O);
      for (let y = 13; y <= 18; y++) {
        const w = y > 16 ? 3 : 4;
        for (let x = -w; x <= w; x++) put(14 + x, y, x === -w ? L : y < 15 ? (x < -1 ? F : E) : T);
      }
      rect(11, 15, 7, 1, O); rect(11, 18, 7, 1, Q);
      put(12, 16, O); put(14, 16, "#e8405a"); put(16, 16, O); put(14, 17, O);
      // ミントの葉
      const s = Math.round(Math.sin(ph * 2) * 0.7);
      paint([".ll", "lml", "ll."], 17 + s, 9, { l: "#4cbc54", m: "#92e470" });
      put(17, 12, "#238a48");
      // 泡
      for (let i = 0; i < 4; i++) {
        const t = (f + i * 7) % 24;
        if (t < 16) dot(12 + (i * 3) % 7, 13 - (t < 8 ? 0 : 1), t < 8 ? "#ffffff" : "#fff4c8");
      }
      // 湯気
      for (let i = 0; i < 2; i++) {
        const t = ((f + i * 24) % 48) / 48;
        const x = 18 + i * 2 + Math.sin(t * 9), y = 8 - t * 5;
        dot(x, y, "#f4f0ff"); dot(x + Math.sin(t * 9 + 1), y - 1, "#c8c4e4");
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
return moroccan_mint_tea_8bit;
},
function(){
const vanilla_milkshake_8bit = (() => {
  // ミルクシェイク　12fps・48コマ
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
      const C = "#f8dca0", L = "#fff0c4", D = "#e8bc7c", W = "#ffffff", V = "#c6c4dc", G = "#c8e4f8", H = "#8cb4dc";
      // 足と台
      rect(10, 16, 3, 3, G); put(12, 17, H);
      rect(8, 19, 7, 1, G); rect(7, 20, 9, 1, H);
      // 縞ストロー
      for (let i = 0; i < 7; i++) {
        const c = Math.floor((i + 1) / 2) % 2 ? "#fff4f4" : "#e8405a";
        put(13 + i, 8 - i, c); put(14 + i, 8 - i, c);
      }
      // 波形グラス
      const half = [7, 6, 6, 5, 4, 4, 3];
      for (let j = 0; j < 7; j++) {
        const y = 9 + j, w = half[j];
        for (let x = -w; x <= w; x++) {
          let c = x < -1 ? L : x > 2 ? D : C;
          if (j > 1 && (x === -2 || x === 2)) c = x < 0 ? C : D;
          if (Math.abs(x) === w || j === 6) c = x > 0 ? H : G;
          put(11 + x, y, c);
        }
      }
      rect(4, 9, 15, 1, G); put(17, 9, H); put(18, 9, H);
      put(7, 11, W); put(7, 12, W);
      // ホイップ
      rect(5, 7, 13, 2, W); rect(5, 8, 13, 1, V);
      rect(6, 6, 11, 1, W); rect(8, 5, 7, 1, W); rect(9, 4, 4, 1, W);
      put(8, 7, V); put(11, 7, V); put(14, 7, V); put(10, 5, V); put(13, 5, V);
      // 流れるしずく
      const d = Math.floor((f % 48) / 48 * 4);
      rect(7, 10, 1, 1 + d, L);
      // ぷるんと揺れるさくらんぼ
      const jig = Math.round(Math.sin(ph * 3));
      line(10 + jig, 2, 12, 3, "#4a7c28");
      rect(8 + jig, 3, 3, 3, "#e0283c"); put(8 + jig, 3, "#ffa0a0"); put(10 + jig, 5, "#a3162a");
      if (f % 24 < 8) star(3, 4, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(19, 14, 1, "#ffffff", "#ff90bc");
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
return vanilla_milkshake_8bit;
},
function(){
const blooming_tea_8bit = (() => {
  // 工芸茶　12fps・48コマ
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
      const G = "#c8e4f8", H = "#8cb4dc", W = "#ffffff", Y = "#f8c84c", L = "#ffe080", D = "#d88c18", R = "#e0344c", Q = "#a01c38", F = "#fff4f8";
      const open = 0.5 - 0.5 * Math.cos(ph);
      // 取っ手と注ぎ口
      line(17, 10, 20, 10, G); line(20, 10, 20, 15, G); line(20, 15, 17, 17, H);
      line(5, 16, 2, 12, G); line(5, 15, 3, 12, G); put(2, 10, G); put(2, 11, G);
      // 木の台
      rect(7, 20, 9, 1, "#b87a3c");
      // 丸いガラスのポット
      ell(11, 13.5, 7.4, 6.4, (nx, ny, x, y) => {
        if (nx * nx + ny * ny > 0.68) return nx + ny > 0.3 ? H : G;
        const surf = 10 + Math.round(Math.sin(x * 0.7 + ph * 2) * 0.5);
        if (y < surf) return "#e4f2fc";
        if (y === surf) return "#fff4b0";
        return nx + ny < -0.2 ? L : nx + ny > 0.65 ? D : Y;
      });
      // 茶葉の玉
      rect(9, 17, 5, 2, "#3c8838"); put(8, 17, "#24602c"); put(14, 17, "#24602c"); put(10, 17, "#70b048");
      // ゆっくり開く花
      const sw = Math.round(Math.sin(ph * 2) * 0.6);
      const o = Math.round(open * 2);
      line(11, 16, 11 - 2 - o + sw, 13 + o - 1, R);
      line(11, 16, 11 + 2 + o + sw, 13 + o - 1, R);
      line(11, 16, 11 - 1 - (o >> 1) + sw, 11, Q);
      line(11, 16, 11 + 1 + (o >> 1) + sw, 11, Q);
      line(11, 16, 11 + sw, 11 - (o >> 1), R);
      put(10, 15, F); put(12, 15, F); put(9 - (o >> 1), 14, F); put(13 + (o >> 1), 14, F);
      rect(10, 16, 3, 1, "#ffd840");
      // 泡
      for (let i = 0; i < 4; i++) {
        const t = ((f + i * 6) % 24) / 24;
        dot(7 + (i * 5) % 9, 16 - t * 5 - (i % 2), "#fffbe0");
      }
      for (let y = 11; y <= 15; y++) dot(6, y, W);
      // ふた
      rect(6, 7, 11, 1, G); rect(7, 6, 9, 1, W); rect(8, 5, 7, 1, G);
      rect(10, 3, 3, 2, G); put(10, 3, W); rect(11, 2, 1, 1, H);
      if (f % 24 < 8) star(18, 4, f % 24 < 4 ? 1 : 2, "#ffffff", "#ffcb3d");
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
return blooming_tea_8bit;
},
function(){
const christmas_tree_8bit = (() => {
  // クリスマスツリー　12fps・48コマ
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
      const G = "#2a8c3e", L = "#50b04c", D = "#186a34", E = "#0e4a2a", R = "#f0404a", O = "#ffcb3d", Y = "#fff09a";
      // 幹と鉢
      rect(10, 17, 3, 2, "#7a4622");
      rect(8, 19, 7, 2, "#c01c30"); rect(7, 19, 9, 1, R); rect(11, 19, 1, 2, O);
      // 段々のもみの木
      const layer = (top, widths) => widths.forEach((w, j) => {
        const last = j === widths.length - 1;
        for (let x = -w; x <= w; x++) {
          if (last && ((x + w) % 3 === 1)) continue;
          let c = x < -w / 3 ? L : x > w / 3 ? D : G;
          if (j === 0 && top > 5) c = E;
          put(11 + x, top + j, c);
        }
      });
      layer(12, [3, 5, 6, 8, 9, 9]);
      layer(8, [2, 3, 5, 6, 7]);
      layer(5, [0, 1, 2, 4, 5]);
      // 玉飾り
      [[8, 15, R], [14, 16, O], [12, 13, R], [17, 16, R], [5, 16, O], [9, 11, O], [14, 11, O], [10, 8, R]].forEach(q => {
        put(q[0], q[1], q[2]);
      });
      // 順に色を変える電飾
      const cols = ["#ff5a6a", "#ffe466", "#5ae0ff", "#ff8cf0", "#b0ff6a"];
      [[10, 9], [13, 9], [7, 12], [11, 12], [15, 13], [6, 15], [11, 16], [16, 15]].forEach((q, i) => {
        const c = cols[(i + Math.floor(f / 6)) % 5];
        put(q[0], q[1], c);
        if ((f + i * 5) % 16 < 4) { dot(q[0], q[1], "#ffffff"); dot(q[0] + 1, q[1], c); }
      });
      // 頂の星
      paint([".o.", "oyo", "ooo", "o.o"], 10, 2, { o: O, y: "#ffffff" });
      put(9, 3, O); put(13, 3, O);
      const k = f % 16;
      if (k < 8) star(k < 4 ? 15 : 7, 3, 1, Y, "#ffcb3d");
      [[3, 6, 0], [19, 8, 16], [3, 11, 32]].forEach(q => {
        if ((f + q[2]) % 48 < 16) star(q[0], q[1], (f + q[2]) % 16 < 8 ? 0 : 1, "#ffffff", "#9ec4ff");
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
return christmas_tree_8bit;
},
function(){
const maneki_neko_8bit = (() => {
  // 招き猫　12fps・48コマ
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
      const W = "#fffaf4", V = "#d0c4d4", O = "#f89428", B = "#32283e", P = "#ff9aa0", R = "#e8303c", G = "#ffcb3d", Q = "#cf8d1e";
      // 赤い座布団
      rect(4, 19, 15, 1, "#f0404a"); rect(3, 20, 17, 1, "#c01c30");
      put(3, 20, G); put(19, 20, G);
      // しっぽと胴
      rect(17, 15, 2, 3, O); rect(17, 13, 2, 2, B);
      ell(12, 15.5, 5.6, 4, W);
      rect(15, 13, 2, 3, O); rect(16, 17, 2, 2, B);
      rect(8, 18, 3, 1, V); rect(14, 18, 3, 1, V); put(12, 18, V);
      // 耳と頭
      paint(["o...", "op..", "opo.", "oooo"], 6, 2, { o: O, p: P });
      paint(["...b", "..pb", ".bpb", "bbbb"], 14, 2, { b: B, p: P });
      ell(12, 8, 6.3, 4.6, (nx, ny) => ny < -0.2 && nx < -0.25 ? O : ny < -0.2 && nx > 0.35 ? B : W);
      // にっこり顔
      put(8, 8, K); put(9, 7, K); put(10, 8, K);
      put(14, 8, K); put(15, 7, K); put(16, 8, K);
      put(8, 10, P); put(16, 10, P);
      put(12, 9, "#e8607c");
      put(11, 10, K); put(13, 10, K); put(12, 11, V);
      // 首輪と鈴
      rect(8, 12, 9, 1, R);
      const sw = Math.round(Math.sin(ph * 4));
      // 小判
      ell(13, 16, 2.2, 2.6, G);
      put(13, 15, Q); put(13, 16, Q); put(13, 17, Q); put(12, 16, Q); put(14, 16, Q);
      rect(11 + sw, 13, 2, 2, G); put(11 + sw, 13, "#fff09a"); put(12 + sw, 14, Q);
      put(16, 15, W); put(15, 16, W);
      // こくこく招く右手（画面左）
      const beck = Math.round(0.5 - 0.5 * Math.cos(ph * 4));
      const hx = 2 + 0 * beck, hy = 6 + beck * 2;
      line(6, 15, 4, 11 + beck, W); line(7, 15, 5, 11 + beck, W); line(8, 15, 6, 11 + beck, V);
      rect(hx + beck, hy, 4, 5, W); rect(hx + beck, hy + 1, 1, 3, V);
      put(hx + 1 + beck, hy + 2, P); put(hx + 2 + beck, hy + 2, P); put(hx + 1 + beck, hy + 3, P); put(hx + 2 + beck, hy + 3, P);
      put(hx + 1 + beck, hy, "#e87c90"); put(hx + 3 + beck, hy, "#e87c90");
      for (let y = hy; y < hy + 5; y++) put(hx + 4 + beck, y, K);
      if (f % 24 < 8) star(20, 9, 1, "#fff6b0", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(3, 17, 1, "#fff6b0", "#ffcb3d");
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
return maneki_neko_8bit;
},
function(){
const jack_o_lantern_8bit = (() => {
  // ジャックランタン　12fps・48コマ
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
      const O = "#f88418", L = "#ffac38", D = "#d8600c", E = "#a84008", G = "#4c9434", H = "#86c444";
      const fl = Math.sin(ph * 3) * 0.6 + Math.sin(ph * 7) * 0.4;
      const inner = fl > 0.25 ? ["#ffe860", "#fffcd0"] : fl > -0.3 ? ["#ffd438", "#fff49c"] : ["#ffb020", "#ffe060"];
      // 緑の茎と葉
      rect(10, 4, 3, 3, G); rect(11, 3, 3, 2, G); put(13, 2, G); put(14, 2, H); put(10, 5, H);
      const s = Math.round(Math.sin(ph));
      rect(14, 5, 3, 1, G); put(16, 4 + s, H); put(17, 4 + s, G); put(18, 4 + s, G);
      // ふくらみのある大かぼちゃ
      ell(6.5, 13.5, 4.5, 6.5, (nx) => nx < -0.4 ? O : D);
      ell(15.5, 13.5, 4.5, 6.5, (nx) => nx > 0.4 ? E : D);
      ell(11, 13.5, 5.8, 7.2, (nx, ny) => nx < -0.75 || nx > 0.75 ? D : nx + ny < -0.55 ? L : O);
      // 三角の目とぎざぎざの口
      const eye = (cx) => {
        put(cx, 9, inner[0]);
        rect(cx - 1, 10, 3, 1, inner[0]);
        rect(cx - 2, 11, 5, 1, inner[1]);
      };
      eye(7);
      eye(15);
      put(11, 12, inner[0]); rect(10, 13, 3, 1, inner[1]);
      paint(["a.............a", "aa..aa.aa..aa.a", ".aaaabaaabaaaa.", "..aabbbbbbbaa..", "....a.aaa.a...."], 4, 14, { a: inner[0], b: inner[1] });
      // 中の炎
      const h = Math.round(1 + fl);
      rect(10, 17 - h, 3, h + 1, "#ff8c18"); put(11, 17 - h - 1, "#ff8c18"); put(11, 17, "#fffcd0");
      // 火の粉
      [[3, 6, 0], [20, 7, 16], [20, 20, 32], [2, 20, 40]].forEach(q => {
        const t = (f + q[2]) % 24;
        if (t < 16) star(q[0], q[1] - Math.floor(t / 8), t < 8 ? 0 : 1, "#fff09a", "#ff9c32");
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
return jack_o_lantern_8bit;
},
function(){
const mirror_ball_8bit = (() => {
  // ミラーボール　12fps・48コマ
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
      const SV = ["#4c5478", "#707ca4", "#98a8cc", "#c4d4f0", "#ffffff"];
      const tint = { 1: ["#b02c48", "#f04c60", "#ff98a0"], 2: ["#2458b8", "#3c94f4", "#98d0ff"] };
      // 鎖と金具
      put(11, 2, "#c4d4f0"); put(11, 3, "#4c5478"); put(11, 4, "#c4d4f0");
      rect(10, 5, 3, 1, "#c8d4ec"); put(12, 5, "#8893b6");
      // 銀の鏡片の球
      const R = 7.6, cx = 11, cy = 13;
      const rot = Math.floor(f / 4);
      ell(cx, cy, R, R - 0.1, (nx, ny, x, y) => {
        const u = Math.floor((x - 2 - (y > 9 && y < 18 ? 0 : 1)) / 3), v = Math.floor((y - 5) / 3);
        let light = -0.4 * nx - 0.5 * ny + 0.72 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        if ((y - 5) % 3 === 2 || (x + 1) % 3 === 0) return light > 0.45 ? "#707ca4" : "#2c3054";
        const m = ((u - rot) % 4 + 4) % 4, h = (m * 7 + v * 5 + 30) % 9;
        light += (h % 3 - 1) * 0.18;
        const col = (m + v * 2 + 8) % 4 === 0 ? (v % 2 ? 1 : 2) : 0;
        if (col) return tint[col][light > 0.55 ? 2 : light > 0.15 ? 1 : 0];
        return SV[Math.max(0, Math.min(4, Math.floor(light * 4) + 1))];
      });
      // 反射光
      [[3, 6, "#ff5a70", 0], [19, 7, "#5ac8ff", 8], [3, 19, "#5ac8ff", 16], [19, 19, "#ff8cf0", 4], [17, 3, "#fff09a", 12], [6, 3, "#5affc0", 20]].forEach(b => {
        const t = (f + b[3]) % 24;
        if (t < 14) star(b[0], b[1], t < 4 || t > 9 ? 0 : 1, "#ffffff", b[2]);
        else dot(b[0], b[1], b[2]);
      });
      const k = f % 16;
      if (k < 8) star(8, 10, k < 4 ? 1 : 2, "#ffffff", "#c4d4f0");
      else star(14, 16, k < 12 ? 1 : 0, "#ffffff", "#ff98a0");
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
return mirror_ball_8bit;
},
function(){
const royal_throne_8bit = (() => {
  // 玉座　12fps・48コマ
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
      const G = "#ffc834", H = "#ffe878", D = "#d8981c", E = "#a46814", R = "#d42c3c", L = "#f45050", Q = "#ac1830";
      // 金の高い背もたれと赤いビロード
      ell(11, 9, 6.2, 4.6, (nx) => nx > 0.4 ? D : G);
      rect(5, 9, 13, 5, G); rect(15, 9, 3, 5, D);
      ell(11, 9.5, 4.2, 3.2, (nx, ny) => nx + ny < -0.6 ? L : R);
      rect(7, 9, 9, 5, R); rect(14, 9, 2, 5, Q);
      for (const q of [[9, 8], [13, 8], [11, 10], [9, 12], [13, 12]]) put(q[0], q[1], "#7c0c24");
      // 頂の冠飾りと宝石
      paint(["g...g...g", "gg.ggg.gg", "ggggggggg"], 7, 2, { g: G });
      rect(10, 4, 3, 2, "#1c6cd0"); put(10, 4, "#c8f0ff"); put(11, 4, "#48b0ff");
      // 肩の飾り玉
      for (const x of [4, 17]) { rect(x, 7, 2, 2, G); put(x, 7, H); }
      // 座面と前垂れ
      rect(5, 14, 13, 1, L); rect(4, 15, 15, 1, R);
      rect(4, 16, 15, 1, G); for (let x = 6; x <= 16; x += 2) put(x, 16, H);
      rect(8, 17, 7, 1, Q); rect(9, 18, 5, 1, Q); put(11, 19, G); put(11, 17, G);
      // 獅子足の脚
      for (const x of [4, 16]) {
        rect(x, 17, 3, 2, D); put(x, 17, G);
        rect(x - 1 + (x > 10 ? 1 : 0), 19, 4, 2, G); put(x + 1, 20, E);
      }
      // 肘掛け
      for (const [x, c] of [[2, G], [17, D]]) {
        rect(x + 1, 13, 2, 3, c);
        rect(x, 11, 4, 3, c); put(x, 11, H); put(x + 1, 11, H);
        put(x + 1, 12, E); put(x + 2, 13, E);
      }
      // 金縁を走る光
      const path = [];
      for (let y = 13; y >= 8; y--) path.push([5, y]);
      path.push([6, 6], [7, 6], [8, 5], [9, 5], [10, 6], [11, 6], [12, 6], [13, 5], [14, 5], [15, 6], [16, 6]);
      for (let y = 8; y <= 13; y++) path.push([17, y]);
      const head = Math.floor(f / 48 * (path.length + 6));
      for (let i = 0; i < 3; i++) {
        const p = path[head - i];
        if (p) dot(p[0], p[1], i < 1 ? "#ffffff" : "#fffbd0");
      }
      if (f % 24 < 10) star(11, 4, f % 24 < 5 ? 1 : 2, "#ffffff", "#98e0ff");
      if ((f + 12) % 24 < 8) star(19, 4, 1, "#ffffff", "#ffcb3d");
      if ((f + 4) % 24 < 8) star(2, 6, 1, "#ffffff", "#ffcb3d");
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
return royal_throne_8bit;
},
function(){
const cat_tower_8bit = (() => {
  // キャットタワー　12fps・48コマ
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
      const A = "#dcb488", B = "#f4d8ac", C = "#b88c64", P = "#e0b05c", Q = "#bc8838", T = "#44a0a8", U = "#74ccc4", V = "#2c7488";
      const post = (x, y0, y1) => {
        for (let y = y0; y <= y1; y++) { const s = y % 2; rect(x, y, 3, 1, s ? Q : P); put(x, y, s ? P : "#f8d488"); }
      };
      // 土台と麻縄の柱
      post(6, 15, 18);
      post(15, 6, 18);
      rect(2, 19, 19, 1, B); rect(2, 20, 19, 1, C); rect(4, 19, 4, 1, U);
      // 上段のベッド
      rect(12, 4, 9, 2, T); rect(12, 3, 1, 1, U); rect(20, 3, 1, 1, U); rect(12, 4, 9, 1, U);
      rect(12, 6, 9, 1, A);
      // 中段の台
      rect(13, 11, 8, 1, U); rect(13, 12, 8, 1, A);
      // 箱型の隠れ家
      rect(2, 8, 11, 7, A); rect(2, 8, 1, 7, B); rect(11, 8, 2, 7, C);
      rect(4, 5, 7, 1, U); rect(3, 6, 9, 1, T); rect(2, 7, 11, 1, V);
      ell(7, 11, 3.6, 3.2, "#1c1020");
      // 穴の中で光る目
      const blink = f > 43 || (f > 20 && f < 23);
      const look = Math.round(Math.sin(ph) * 0.6);
      for (const x of [5, 8]) {
        if (blink) rect(x, 11, 2, 1, "#e8c830");
        else {
          rect(x, 10, 2, 2, "#ffe440");
          put(x + (look > 0 ? 1 : 0), 11, "#1c1020");
        }
      }
      put(7, 13, "#ff8ca0");
      // 吊り下げた毛玉
      const a = Math.sin(ph * 2) * 0.7;
      const bx = Math.round(18 + Math.sin(a) * 2), by = 15;
      line(18, 13, bx, by, "#6c5c78");
      rect(bx - 1, by + 1, 3, 2, "#ff6c98"); put(bx, by, "#ff6c98"); put(bx - 1, by + 1, "#ffb0c8"); put(bx + 1, by + 2, "#e0386c");
      put(11, 17, "#e07888"); put(10, 16, "#e07888"); put(12, 16, "#e07888");
      if (f % 24 < 8) star(20, 8, 1, "#fff6b0", "#ffcb3d");
      if ((f + 12) % 24 < 8) star(3, 17, 1, "#fff6b0", "#ffcb3d");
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
return cat_tower_8bit;
},
function(){
const irori_hearth_8bit = (() => {
  // 囲炉裏　12fps・48コマ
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
  function paint(rows, x, y, map) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, map[row[i]]);
    });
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
      const W = "#74483a", L = "#a46c50", D = "#4c3028", A = "#c8c0bc", B = "#a49ca0", I = "#40445c", J = "#686e8c", M = "#282838";
      // 黒木の枠と灰
      for (let y = 14; y <= 18; y++) {
        const w = y < 16 ? 8 : 9;
        rect(11 - w, y, w * 2 + 1, 1, W);
      }
      rect(2, 19, 19, 1, L); rect(2, 20, 19, 1, D);
      for (let y = 15; y <= 18; y++) {
        const w = y < 17 ? 6 : 7;
        for (let x = -w; x <= w; x++) put(11 + x, y, (x * 7 + y * 13 + 140) % 5 === 0 ? B : A);
      }
      // 自在鉤
      rect(11, 2, 2, 5, "#b88448"); put(11, 2, "#e8b870"); put(11, 4, "#6c4420"); put(12, 4, "#6c4420");
      put(9, 8, J); put(10, 7, J); put(13, 7, J); put(14, 8, J);
      // 赤く燃える炭と炎
      [[8, 17], [10, 16], [12, 17], [14, 16], [11, 18], [13, 18], [9, 18]].forEach((q, i) => {
        const heat = 0.5 + 0.5 * Math.sin(ph * 3 + i * 2.1);
        rect(q[0], q[1], 2, 1, heat > 0.75 ? "#fff09a" : heat > 0.45 ? "#ffb020" : heat > 0.2 ? "#ff6418" : "#c82c14");
      });
      for (let i = 0; i < 3; i++) {
        const h = Math.round(1.5 + Math.sin(ph * 4 + i * 1.7));
        const x = 9 + i * 2;
        rect(x, 16 - h, 1, h, "#ff6c18"); put(x, 15, "#ffe050");
      }
      // 鉄鍋
      ell(11, 11, 4.6, 3.2, (nx, ny) => nx + ny < -0.3 ? J : nx + ny > 0.5 ? M : I);
      rect(6, 10, 11, 1, "#a0a8c4");
      rect(8, 9, 7, 1, D); rect(9, 8, 5, 1, W); put(11, 8, L);
      // 串の魚
      const fish = (x, d) => {
        paint([".s.", ".f.", "lfd", "dfd", "lfd", ".f.", "ddd", ".s.", ".s."], x, 8, { s: "#f4e0b0", f: "#f89428", l: "#ffc858", d: "#b45a14" });
        put(x + 1 - d, 10, K);
      };
      fish(2, 1);
      fish(18, -1);
      // 湯気
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 16) % 48) / 48;
        const side = i % 2 ? 1 : -1;
        const x = 11 + side * (3 + t * 3) + Math.sin(t * 8 + i), y = 8 - t * 6;
        dot(x, y, "#f4f0fc"); dot(x + 1, y, "#ffffff");
        if (t > 0.2 && t < 0.8) { dot(x, y - 1, "#ffffff"); dot(x + 1, y - 1, "#c8c0dc"); }
      }
      // 火の粉
      for (let i = 0; i < 3; i++) {
        const t = ((f + i * 8) % 24) / 24;
        dot(7 + i * 4 + Math.sin(t * 9 + i), 15 - t * 3, t < 0.5 ? "#fff09a" : "#ff8c20");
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
return irori_hearth_8bit;
}
]);
