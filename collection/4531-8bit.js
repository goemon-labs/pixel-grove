window.pixelBatch("4531-8bit",[
function(){
const esign_pad_8bit = (() => {
  // 電子署名パッド　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", s: "#1f7040", t: "#3aa04a", u: "#74c850", A: "#1c2a6e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const t = (f + 33) % N;
    // 白い角丸の入力欄
    const rr = (x, y, w, h, c) => { rect(x + 1, y, w - 2, h, c); rect(x, y + 1, w, h - 2, c); };
    rr(2, 6, 16, 13, "H");
    rr(2, 5, 16, 13, "J");
    rr(3, 6, 14, 11, "I");
    rect(4, 7, 12, 9, "W");
    for (let x = 4; x <= 14; x += 2) put(x, 15, "H");
    put(4, 12, "G"); put(5, 13, "G"); put(4, 14, "G"); put(6, 12, "G"); put(6, 14, "G");
    // 伸びていく青い署名
    const path = [[6, 12], [7, 10], [8, 8], [9, 8], [9, 9], [8, 11], [7, 12], [8, 12], [9, 11], [10, 9], [10, 11], [11, 12], [12, 10], [13, 9], [13, 11], [14, 10], [15, 9]];
    const n = Math.floor(Math.min(1, t / 28) * (path.length - 1));
    for (let i = 0; i <= n; i++) put(path[i][0], path[i][1], "B");
    // ペン
    const lift = t > 28 ? Math.min(2, t - 28) : 0;
    const px = path[n][0] + lift, py = path[n][1] - lift;
    layer(() => {
      put(px + 1, py - 1, "I");
      for (let i = 2; i <= 6; i++) {
        put(px + Math.ceil(i * 0.55), py - i, i === 6 ? "I" : "C");
        put(px + Math.ceil(i * 0.55) - 1, py - i, i === 6 ? "J" : "D");
      }
    });
    put(px, py, "A");
    // 緑の確認印
    if (t >= 31 && t < 46) {
      const k = t - 31, r = k < 2 ? 2 : 3;
      layer(() => {
        ell(15, 15, r + 0.3, r + 0.3, (nx, ny) => (nx + ny < -0.6 ? "u" : nx + ny > 0.7 ? "s" : "t"));
        if (k >= 2) { line(13, 15, 14, 16, "W"); line(14, 16, 17, 13, "W"); }
      });
      if (k >= 2 && k < 9) { dot(15, 10, "u"); dot(19, 12, "u"); dot(10, 16, "u"); }
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return esign_pad_8bit;
},
function(){
const gingerbread_man_8bit = (() => {
  // ジンジャーブレッドマン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", c: "#d02432", e: "#ff7a62", s: "#1f7040", t: "#3aa04a", u: "#74c850", W: "#ffffff", y: "#c9a98f", p: "#ffe878" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const hop = Math.abs(Math.sin(ph * 2));
    const y = -Math.round(hop * 2);
    const wave = Math.round(Math.sin(ph * 4));
    // 脚
    for (let i = 0; i < 4; i++) {
      const dy = Math.round((15 + i) + y * (1 - i / 5));
      rect(7 - Math.round(i * 0.7), dy, 3, 1, i === 2 ? "W" : "h");
      rect(11 + Math.round(i * 0.7), dy, 3, 1, i === 2 ? "W" : "h");
    }
    // 両手
    for (let i = 0; i < 5; i++) {
      const d = Math.round(wave * i / 4);
      const lc = i === 3 ? "W" : "i";
      rect(6 - i, 10 + y - d, 1, 3, lc);
      rect(14 + i, 10 + y + d, 1, 3, lc);
    }
    // 胴と頭
    rect(7, 9 + y, 7, 7, "i");
    rect(13, 10 + y, 1, 6, "h");
    ell(10, 6 + y, 4.6, 3.9, (nx, ny) => (nx + ny < -0.7 ? "j" : nx + ny > 0.9 ? "h" : "i"));
    // 顔
    for (const ex of [8, 12]) { put(ex, 5 + y, "f"); put(ex, 6 + y, "f"); }
    put(7, 7 + y, "e"); put(13, 7 + y, "e");
    put(9, 7 + y, "W"); put(10, 8 + y, "W"); put(11, 7 + y, "W");
    put(8, 3 + y, "W"); put(10, 2 + y, "W"); put(12, 3 + y, "W"); put(9, 3 + y, "W"); put(11, 3 + y, "W");
    // 蝶ネクタイとボタン
    art(["tt.tt", "tsusu", "t...t"], 8, 9 + y);
    put(10, 10 + y, "u");
    put(10, 12 + y, "c"); put(10, 14 + y, "t");
    if (hop < 0.35) { dot(2, 18, "y"); dot(3, 18, "y"); dot(17, 18, "y"); dot(18, 18, "y"); }
    spark(3, 4, f % 24 < 10 ? 1 : -1, "p");
    spark(18, 5, (f + 12) % 24 < 10 ? 1 : -1, "p");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return gingerbread_man_8bit;
},
function(){
const sperm_whale_8bit = (() => {
  // マッコウクジラ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", W: "#ffffff", D: "#63bdf0", E: "#b8ecff", P: "#ff9a8a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const b = Math.round(Math.sin(ph) * 0.6);
    const tail = Math.round(Math.sin(ph * 2) * 1.6);
    // 尾びれ
    layer(() => {
      for (let i = 0; i <= 4; i++) {
        const y = 11 + b + Math.round(tail * i / 4), r = i < 2 ? 2 : 1;
        rect(12 + i, y - r + 1, 1, r * 2, "G");
        put(12 + i, y - r + 1, "H");
      }
      const ty = 11 + b + tail;
      art(["..GG", ".HGG", "GGG.", "GG..", "GGG.", ".FGG", "..FF"], 15, ty - 3);
    });
    // 小さな下あご
    const open = Math.sin(ph * 2 - 1) > 0 ? 1 : 0;
    rect(4, 15 + b + open, 7, 1, "H");
    rect(6, 16 + b + open, 5, 1, "H");
    for (let x = 4; x <= 8; x += 2) put(x, 14 + b + open, "W");
    // 四角く大きな頭
    layer(() => {
      art([
        "..IIIIII....",
        ".IHHHHHHHI..",
        "IHGGGGGGGGH.",
        "IGGGGGGGGGGG",
        "GGGGGGGGFGGG",
        "GGGGGGGGFGGG",
        "FFFFFFFGGGFF",
        "IIIIIIFFFFF.",
        "......FFF..."
      ], 2, 7 + b);
    });
    put(9, 12 + b, "K"); put(9, 11 + b, "W");
    put(8, 13 + b, "P");
    put(11, 14 + b, "G"); put(12, 15 + b, "G");
    put(4, 8 + b, "K");
    // 斜めの潮吹き
    const t = ((f + 9) % 24) / 24;
    if (t < 0.85) {
      const len = Math.min(1, t * 2.2);
      for (let k = 0; k <= Math.round(len * 4); k++) dot(4 - k * 0.5, 6 + b - k, k % 2 ? "D" : "E");
      if (len >= 1) { dot(2, 3 + b, "D"); dot(5, 2 + b, "D"); dot(6, 4 + b, "E"); }
    }
    // 水しぶきの泡
    for (let k = 0; k < 3; k++) {
      const u = (f / N + k / 3) % 1;
      dot(3 + k * 5, 19 - u * 1.6, k % 2 ? "D" : "E");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sperm_whale_8bit;
},
function(){
const byakko_8bit = (() => {
  // 白虎の神獣　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", o: "#ffcb3d", a: "#6e0f1e", e: "#ff7a62", P: "#ff9a8a", R: "#2fc0b4", T: "#b4fbe8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  const get = (x, y) => g[y * S + x];
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.round(Math.sin(ph) * 0.6);
    const roar = Math.sin(ph * 2) > 0;
    const step = Math.round(Math.max(0, Math.sin(ph * 2)) * 2);
    // 尾
    const sw = Math.round(Math.sin(ph) * 0.8);
    layer(() => {
      line(15, 12, 17, 9, "J"); line(16, 12, 18, 9, "I"); line(17, 8, 17, 5, "J"); line(18, 8, 18, 6, "I");
      line(17 + sw, 4, 15 + sw, 3, "W");
      put(17, 9, "G"); put(18, 9, "G"); put(17, 6, "G"); put(18, 6, "G");
    });
    // 胴と後ろ脚
    layer(() => {
      ell(12.5, 12.5 + br, 4.8, 3.4, "J");
      rect(13, 14, 3, 4, "J"); rect(15, 17, 2, 1, "I");
      rect(10, 14, 2, 4, "I");
      line(12, 9 + br, 12, 11 + br, "G"); line(15, 10 + br, 15, 12 + br, "G");
    });
    // 踏み出す前脚
    layer(() => {
      line(6, 13, 4, 16 - step, "J"); line(7, 13, 5, 16 - step, "J"); line(8, 13, 6, 16 - step, "I");
      rect(2, 16 - step, 4, 2, "W");
      put(3, 17 - step, "H"); put(5, 15 - step, "G");
    });
    // 頭
    layer(() => {
      art([
        "W.........W",
        "WPW.....WPW",
        "WWWWGGGWWWW",
        "WWWWWGWWWWW",
        "WKKWWGWWKKW",
        "GWoKWWWKoWG",
        "WWWWWWWWWWW",
        "GGWWKKKWWGG",
        ".JWWWKWWWJ.",
        "..JJJJJJJ.."
      ], 3, 3 + br);
    });
    if (roar) {
      rect(6, 11 + br, 5, 2, "a"); put(6, 11 + br, "W"); put(10, 11 + br, "W");
      rect(7, 12 + br, 3, 1, "e");
    } else {
      rect(7, 11 + br, 3, 1, "a");
    }
    // 雲
    for (const q of [[3 + br, 18], [9 - br, 18], [16 + br, 18]]) {
      layer(() => { rect(q[0] - 1, q[1], 4, 1, "J"); rect(q[0], q[1] - 1, 2, 1, "W"); }, "H");
    }
    // 旋風
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i < 7; i++) {
        const a = ph * 2 + k * TAU / 3 + i * 0.16;
        const x = Math.round(10 + Math.cos(a) * (8.4 - k)), y = Math.round(5 + k * 5 + Math.sin(a) * 2);
        if (!get(x, y) && !get(x - 1, y) && !get(x + 1, y)) dot(x, y, i > 4 ? "T" : "R");
      }
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return byakko_8bit;
},
function(){
const aloha_shirt_8bit = (() => {
  // アロハシャツ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff", s: "#1f7040", t: "#3aa04a", u: "#74c850", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", p: "#ffe878", w: "#fff4dc", O: "#e5956e", h: "#a55a30", T: "#b4fbe8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const sl = Math.round(Math.sin(ph * 2) * 0.7);
    // 半袖
    art([".EDD", "EDDD", "DDDD", "DddD", "CdpD", ".CtC"], 2, 5 - (sl > 0 ? 1 : 0));
    art(["DDE.", "DDDE", "DdeD", "DpdD", "tDDC", "CCC."], 15, 5 + (sl < 0 ? -1 : 0));
    // 身頃(裾が南風にはためく)
    for (let x = 5; x <= 15; x++) {
      const bottom = 17 + Math.round(Math.sin(ph * 2 + x * 0.6) * 0.9);
      for (let y = 4; y <= bottom; y++) put(x, y, x < 7 ? "D" : x > 13 ? "C" : "D");
      put(x, bottom, "C");
    }
    // 赤い花と緑の葉
    const flower = (x, y) => art([".d.", "dpe", ".c."], x, y);
    flower(6, 7); flower(12, 9); flower(6, 13); flower(13, 14);
    put(9, 9, "t"); put(8, 10, "u"); put(11, 12, "t"); put(12, 13, "u");
    put(9, 14, "t"); put(5, 11, "s"); put(14, 7, "t"); put(11, 16, "u");
    line(10, 9, 10, 16, "B");
    // 開いた襟
    art(["EEOOOOOEE", ".EEOOOEE.", "..EEhEE..", "...E.E..."], 6, 3);
    for (const y of [9, 12, 15]) put(11, y, "w");
    // 南風
    for (let k = 0; k < 2; k++) {
      const u = (f / N * 2 + k / 2) % 1;
      const x = 2 + u * 2, y = 14 + k * 3;
      dot(x, y, "D"); dot(x + 1, y - 1, "D");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return aloha_shirt_8bit;
},
function(){
const kaisendon_8bit = (() => {
  // 海鮮丼　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", W: "#ffffff", J: "#e6e9f2", I: "#b9bfd2", w: "#fff4dc", x: "#ecd6b8", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a62", M: "#ff7a1e", o: "#ffcb3d", p: "#ffe878", t: "#3aa04a", u: "#74c850" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const t = f / N;
    const lift = t < 0.2 ? 0 : t < 0.45 ? (t - 0.2) / 0.25 : t < 0.75 ? 1 : 1 - (t - 0.75) / 0.25;
    // 青い丼
    art([
      "JWWWWWWWWWWWWWWJ",
      "DCCCCCCCCCCCCCCB",
      "DWWCCWWCCWWCCWWB",
      ".DCWWCCWWCCWWBA.",
      "..DCCCCCCCCBBA..",
      "...CCBBBBBBAA...",
      "....BBAAAAAA....",
      "....ACCBBBAA...."
    ], 2, 11);
    ell(9.5, 10.5, 6.8, 2.4, "w");
    // まぐろ・鮭・いか・大葉
    layer(() => { art(["..ee.", ".eddc", "eddc.", "dcb.."], 3, 7); }, "b");
    layer(() => { art([".Mx...", "MxMMx.", "xMMxMM", "..MxMx"], 11, 7); }, "h");
    layer(() => { art(["WWJ.", "JWWW", ".IJW"], 6, 9); }, "I");
    art(["u.u", "tut"], 9, 6);
    // 粒の光る魚卵
    [[10, 9], [12, 11], [10, 11], [8, 12], [14, 11]].forEach((q, k) => {
      put(q[0], q[1], "M"); put(q[0] + 1, q[1], "M");
      put(q[0], q[1] - 0, (Math.floor(f / 4) + k) % 4 === 0 ? "W" : "o");
    });
    // 持ち上げる一切れと箸
    const sy = 7 - Math.round(lift * 3);
    layer(() => {
      rect(5, sy, 4, 2, "d"); rect(5, sy, 4, 1, "e"); put(8, sy + 1, "b");
    });
    line(8, sy, 18, sy - 2, "j");
    line(9, sy + 1, 18, sy, "h");
    const u = Math.floor((f % 16) / 4);
    put(5 + u, sy, "W");
    spark(3, sy - 1, lift > 0.8 && f % 8 < 4 ? 1 : -1, "o");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kaisendon_8bit;
},
function(){
const barista_latte_8bit = (() => {
  // バリスタ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", c: "#d02432", d: "#ec3d3c", a: "#6e0f1e", O: "#e5956e", S: "#ffc49c", U: "#ffe4c6", P: "#ff9a8a", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", w: "#fff4dc", b: "#a3162a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 楕円（c は色か、中心からの位置で色を返す関数）
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny) : c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const br = Math.round(Math.sin(ph) * 0.6);
    const tilt = Math.round(Math.sin(ph * 2) * 0.7);
    // 結んだ髪
    layer(() => { ell(15, 3.5 + br, 2.2, 1.8, "g"); put(15, 3 + br, "i"); put(13, 4 + br, "c"); put(13, 5 + br, "c"); });
    // 白いシャツと黒い前掛け
    rect(6, 11, 10, 6, "J");
    rect(5, 12, 1, 4, "I"); rect(15, 12, 1, 3, "I");
    rect(8, 12, 6, 5, "F");
    put(8, 11, "F"); put(13, 11, "F");
    rect(9, 14, 4, 1, "G");
    // 顔と髪
    layer(() => {
      art([
        "..gggggg..",
        ".ggiiggggg",
        "gggggSgggg",
        "ggSSSSSSgg",
        "gSSSSSSSSg",
        "gSKSSSSKSg",
        ".SKSSSSKS.",
        ".PSSaaSSP.",
        "..OSSSSO.."
      ], 5, 2 + br);
    });
    if (f > 40 && f < 44) { put(7, 7 + br, "S"); put(12, 7 + br, "S"); }
    // 注ぎ口の細いピッチャー
    layer(() => {
      art([".WWJIH", "JWWJIH", "..WJIH", "..JIHH"], 12, 11 + tilt);
      put(18, 13 + tilt, "I"); put(18, 14 + tilt, "H");
      put(16, 15 + tilt, "S"); put(17, 15 + tilt, "S"); put(16, 14 + tilt, "S");
    });
    for (let y = 12 + tilt; y <= 15; y++) put(11 - (y > 13 ? 1 : 0), y, (y + f) % 4 < 2 ? "W" : "w");
    // 葉の模様を描くカップ
    layer(() => {
      ell(8, 15.5, 5.6, 2, "W");
      rect(3, 16, 11, 2, "c"); rect(4, 18, 9, 1, "b");
      put(2, 16, "J"); put(2, 17, "J");
      rect(4, 16, 2, 1, "d");
      rect(4, 15, 9, 2, "h");
    });
    const grow = Math.min(1, ((f + 30) % N) / 32);
    const n = Math.round(grow * 6);
    for (let i = 0; i <= n; i++) put(5 + i, 16, "w");
    for (let i = 1; i < n; i += 2) { put(5 + i, 15, "w"); put(5 + i, 17, "w"); }
    // 湯気
    for (let k = 0; k < 2; k++) {
      const u = (f / N * 2 + k / 2) % 1;
      dot(3 + k + Math.sin(u * TAU) * 0.8, 13 - u * 5, "I");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return barista_latte_8bit;
},
function(){
const cloud_chamber_8bit = (() => {
  // 霧箱　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", E: "#b8ecff", F: "#333650", G: "#565b78", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", W: "#ffffff", X: "#171120", t: "#3aa04a", v: "#c2ee78" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }

  function scene(f) {
    const ph = f / N * TAU;
    // 冷却台
    rect(2, 15, 17, 3, "H");
    rect(2, 15, 17, 1, "J");
    rect(3, 18, 2, 1, "F"); rect(16, 18, 2, 1, "F");
    for (let x = 4; x <= 8; x += 2) put(x, 16, "F");
    put(13, 16, f % 16 < 8 ? "v" : "t"); put(15, 16, "D");
    // 透明な角箱
    for (let k = 0; k < 3; k++) rect(3 + k, 5 - k, 14, 1, "E");
    for (let k = 0; k < 3; k++) rect(16 + k, 5 - k, 1, 10, "C");
    rect(2, 6, 14, 9, "D");
    rect(3, 7, 12, 7, "A");
    rect(3, 11, 12, 3, "X");
    // 冷たい霧
    for (let y = 10; y <= 13; y++) {
      for (let x = 3; x <= 14; x++) {
        const v = Math.sin(x * 0.9 + ph + y * 0.7) + Math.sin(x * 0.4 - ph * 2 + y * 1.6);
        if (v > 1.1) dot(x, y, v > 1.6 ? "H" : "G");
      }
    }
    // 走る飛跡
    [[3, 8, 12, 13, 0], [14, 7, 8, 13, 0.17], [3, 13, 14, 9, 0.34], [6, 7, 7, 13, 0.5], [14, 13, 4, 10, 0.66], [10, 7, 13, 12, 0.82]].forEach((q) => {
      const t = (f / N * 2 + q[4]) % 1;
      if (t > 0.6) return;
      const head = Math.min(1, t / 0.2), n = Math.floor(head * 11);
      for (let i = 0; i <= n; i++) {
        if (t > 0.42 && i % 3 === 0) continue;
        dot(q[0] + (q[2] - q[0]) * i / 11, q[1] + (q[3] - q[1]) * i / 11, t > 0.4 ? "H" : "W");
      }
    });
    put(4, 8, "C"); put(5, 7, "C");
    // 台から出る冷気
    for (let k = 0; k < 4; k++) {
      const u = (f / N + k / 4) % 1;
      const side = k % 2 ? 1 : -1;
      dot(10 + side * (9 + u), 14 + u * 5, u < 0.5 ? "D" : "I");
    }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return cloud_chamber_8bit;
},
function(){
const walking_cane_t_8bit = (() => {
  // T字杖　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", g: "#733828", h: "#a55a30", i: "#d0884a", j: "#efb878", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", H: "#858ca6", I: "#b9bfd2", J: "#e6e9f2", Y: "#3d2f4a", G: "#565b78", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878", b: "#a3162a", c: "#d02432", d: "#ec3d3c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const t = (f % 24) / 24;
    const lift = t < 0.6 ? Math.round(Math.sin(t / 0.6 * Math.PI)) : 0;
    const y = -lift;
    const sw = Math.round(Math.sin(f / N * TAU * 2));
    // 手首ひも
    layer(() => {
      line(11, 6 + y, 14, 8 + y, "d");
      line(14, 8 + y, 15 + sw, 12 + y, "c");
      line(15 + sw, 12 + y, 13 + sw, 13 + y, "c");
      line(13 + sw, 13 + y, 11, 7 + y, "b");
      rect(13 + sw, 13 + y, 2, 2, "o");
    });
    // 伸縮式の紺の支柱
    layer(() => {
      rect(9, 6 + y, 1, 11, "C"); rect(10, 6 + y, 1, 11, "B"); rect(11, 6 + y, 1, 11, "A");
      rect(9, 11 + y, 3, 2, "I"); put(11, 11 + y, "H"); put(11, 12 + y, "H");
      put(10, 14 + y, "J");
    });
    // ゴム先
    rect(9, 17 + y, 3, 1, "G");
    rect(8, 18 + y, 5, 1, "Y");
    // 木目の握り
    layer(() => {
      rect(4, 3 + y, 13, 3, "i");
      rect(5, 3 + y, 11, 1, "j");
      rect(4, 5 + y, 13, 1, "h");
      put(4, 3 + y, "h"); put(16, 3 + y, "h");
      line(6, 4 + y, 8, 4 + y, "h"); line(12, 4 + y, 14, 4 + y, "g");
    });
    rect(9, 6 + y, 3, 1, "o");
    if (t >= 0.58 && t < 0.86) {
      const r = t < 0.72 ? 0 : 1;
      for (const s of [-1, 1]) {
        dot(10 + s * (4 + r), 19, "n"); dot(10 + s * (5 + r), 19, "n");
        dot(10 + s * (4 + r), 17 - r, "n");
      }
    }
    spark(5, 3 + y, f % 24 < 8 ? 1 : -1, "p");
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return walking_cane_t_8bit;
},
function(){
const thumbs_up_hand_8bit = (() => {
  // サムズアップ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", f: "#4a2620", A: "#1c2a6e", B: "#2653a8", C: "#2f88d8", D: "#63bdf0", I: "#b9bfd2", J: "#e6e9f2", O: "#e5956e", L: "#b8674c", S: "#ffc49c", U: "#ffe4c6", P: "#ff9a8a", n: "#cf8d1e", o: "#ffcb3d", p: "#ffe878" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に縁を付ける
  function layer(fn, ink = "K") {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let k = 0; k < S * S; k++) {
      if (!top[k] && g[k] && (top[k - 1] || top[k + 1] || top[k - S] || top[k + S])) g[k] = ink;
    }
    for (let k = 0; k < S * S; k++) if (top[k]) g[k] = top[k];
  }
  // 縁取りしない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    if (r < 0) return;
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }

  function scene(f) {
    const ph = f / N * TAU;
    const up = Math.max(0, Math.sin(ph * 2));
    const y = Math.round(1 - up * 1.4);
    // 青い袖口と白いカフス
    art(["DCC", "DCC", "DCB", "CCB", "CBB", "CBB", "BBA", "BBA"], 2, 10 + y);
    rect(5, 10 + y, 2, 8, "J");
    rect(6, 11 + y, 1, 7, "I");
    put(5, 15 + y, "o");
    // 手のひらと立てた親指
    layer(() => {
      rect(7, 10 + y, 6, 8, "S");
      rect(7, 16 + y, 6, 2, "O");
      art([
        "...SSS",
        "..SUPS",
        "..SUPS",
        "..SUSO",
        "..SUSO",
        ".SUSSO",
        ".USSSO",
        "SUSSSS"
      ], 7, 3 + y);
      put(9, 8 + y, "S"); put(8, 9 + y, "S");
    }, "L");
    // 握った四本の指
    for (let k = 0; k < 4; k++) {
      const w = [6, 6, 5, 4][k];
      layer(() => {
        rect(12, 10 + k * 2 + y, w, 2, "S");
        rect(12, 10 + k * 2 + y, w - 1, 1, "U");
        put(12 + w - 1, 11 + k * 2 + y, "O");
      }, "L");
    }
    // 親指先の星と勢い線
    spark(15, 4 + y, up > 0.5 ? 2 : 1, "n");
    dot(15, 4 + y, "p");
    spark(18, 8, f % 16 < 8 ? 1 : 0, "o");
    spark(4, 5, (f + 8) % 16 < 8 ? 1 : -1, "o");
    if (up > 0.4) { dot(3, 8, "D"); dot(3, 7, "D"); dot(6, 8, "D"); }
  }

  // 外周を濃色で縁取ってから描く
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const k = y * S + x;
        let c = g[k];
        if (!c && ((x > 0 && g[k - 1]) || (x < S - 1 && g[k + 1]) || g[k - S] || g[k + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return thumbs_up_hand_8bit;
}
]);
