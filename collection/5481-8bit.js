window.pixelBatch("5481-8bit",[
function(){
const thatcher_8bit = (() => {
  // 茅葺き屋根の職人　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", h: "#ffd0a8", x: "#ff8a8a", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", e: "#f0c070", y: "#ffd63c", Y: "#c8901a", u: "#2a7ad8", U: "#17407a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    // 茅葺き屋根
    for (let y = 14; y <= 20; y++) {
      const w = Math.min(9, 7 + Math.floor((y - 14) / 2));
      for (let x = 11 - w; x <= 11 + w - 1; x++) {
        put(x, y, y === 17 ? "Y" : y === 20 ? (x % 2 ? "Y" : "d") : (x + y * 2) % 5 < 2 ? "d" : "y");
      }
    }
    rect(5, 13, 13, 1, "b");
    // 黄金の茅束
    const s = Math.round(Math.sin(ph * 2));
    for (let i = -1; i <= 1; i++) {
      line(5 + i, 13, 5 + i * 2 + s, 7 + Math.abs(i), i ? "d" : "y");
    }
    rect(3, 12, 3, 1, "c");
    // 職人
    art([
      "..uuuu..",
      ".uWuWuu.",
      "uuhhhhh.",
      "uuhhKhK.",
      ".uhhhxh.",
      "...hhh.."
    ], 6, 2);
    art([
      ".UuuuU..",
      "uuuvuuu.",
      ".uUvUu..",
      ".WWWWW..",
      "uuu.uuu.",
      "aa...aa."
    ], 6, 8);
    // 大きな木の板でたたく
    const t = f % 16;
    const up = t < 9 ? Math.round(Math.sin(t / 9 * Math.PI / 2) * 5) : t < 11 ? 2 : 0;
    line(12, 9, 15, 12 - up, "u");
    put(15, 12 - up, "h");
    rect(14, 13 - up, 7, 2, "c");
    rect(14, 13 - up, 7, 1, "e");
    if (t >= 11 && t < 14) { dot(20, 10, "y"); dot(19, 10, "y"); dot(13, 11, "y"); }
    if (f % 24 < 8) star(16, 18, 1, "v");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return thatcher_8bit;
},
function(){
const scheduled_send_8bit = (() => {
  // 予約送信　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", r: "#d92a35", y: "#ffd63c", u: "#2a7ad8", U: "#17407a", i: "#7cd0ff", N: "#8890a8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const fly = f < 28 ? 0 : f < 40 ? (f - 27) / 12 : 0;
    const appear = f >= 40 && f < 46;
    const bob = fly ? 0 : Math.round(Math.sin(ph * 4) * 0.6);
    const plane = [
      "...........ii",
      "........iiiiu",
      ".....iiiiiiu.",
      "..iiiiiiiiuu.",
      "iWWWWWWWWuu..",
      "..UUiiiiuu...",
      ".....Uiiuu...",
      "......UUu....",
      "......U.u...."
    ];
    if (fly) {
      const small = [
        "......ii",
        "...iiiiu",
        "iWWWWuu.",
        "..Uiuu..",
        "...Uu..."
      ];
      for (let k = 0; k < 4; k++) if (k / 4 < fly) dot(8 + k * 2, 12 - k * 2, "u");
      if (fly < 0.45) art(plane, 8, 3 - Math.round(fly * 2));
      else art(small, 13, fly > 0.75 ? 2 : 3);
    } else if (!appear || f >= 42) {
      art(plane, 8, 3 + bob);
    } else {
      art(["....ii", "iWWWuu", "..Uuu."], 12, 6);
    }
    // 時計盤の丸印
    ell(8, 14, 6.2, 6.2, "y");
    ell(8, 14, 4.6, 4.6, "W");
    dot(8, 10, "N"); dot(12, 14, "N"); dot(8, 18, "N"); dot(4, 14, "N");
    const h = (f < 28 ? f / 28 : 0) * Math.PI * 2 - Math.PI / 2;
    const hx = Math.round(Math.cos(h) * 3.4), hy = Math.round(Math.sin(h) * 3.4);
    const n = Math.max(Math.abs(hx), Math.abs(hy), 1);
    for (let i = 1; i <= n; i++) dot(8 + Math.round(hx * i / n), 14 + Math.round(hy * i / n), "r");
    dot(9, 14, "U"); dot(10, 14, "U");
    dot(8, 14, "K");
    if (f >= 27 && f < 32) star(8, 5, 2, "y");
    if (fly === 0) for (let k = 0; k < 3; k++) dot(16 + k * 2 - (f % 8 < 4 ? 1 : 0), 17 - k, "i");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return scheduled_send_8bit;
},
function(){
const device_handoff_8bit = (() => {
  // 端末間の引き継ぎ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", y: "#ffd63c", Y: "#c8901a", u: "#2a7ad8", U: "#17407a", i: "#7cd0ff", n: "#c8d0e0", N: "#8890a8", q: "#525a74" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = (f + 22) % 48;
    const q = t < 14 ? 0 : t < 32 ? (t - 14) / 18 : 1;
    const got = t >= 32 && t < 44;
    const flash = t >= 32 && t < 36;
    // 大きな画面
    rect(9, 6, 12, 10, got ? "y" : "q");
    rect(10, 7, 10, 8, flash ? "W" : got ? "i" : "U");
    if (!flash) { rect(11, 8, 4, 1, got ? "W" : "u"); rect(11, 12, 8, 1, got ? "u" : "u"); rect(11, 13, 5, 1, "u"); }
    rect(14, 16, 2, 3, "N");
    rect(11, 19, 8, 2, "n");
    // 電話
    rect(2, 11, 6, 10, "q");
    rect(3, 12, 4, 7, t >= 6 && t < 18 ? "i" : "u");
    put(3, 12, "i"); put(4, 12, "i");
    rect(4, 20, 2, 1, "n");
    // 弧を描いて移る四角
    if (t < 44) {
      const x = Math.round(5 + q * 10), y = Math.round(14 - q * 3 - Math.sin(q * Math.PI) * 8);
      rect(x - 2, y - 2, 5, 5, "y");
      rect(x - 1, y - 1, 3, 3, "v");
      put(x, y - 1, "Y"); put(x - 1, y, "Y"); put(x + 1, y, "Y");
      if (t % 6 < 3) star(Math.min(19, x + 4), y - 2, 1, "y");
    }
    if (got) { star(10, 3, 1, "y"); star(19, 3, 1, "y"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return device_handoff_8bit;
},
function(){
const tethering_share_8bit = (() => {
  // 回線の共有接続　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", g: "#3fae4a", l: "#9ade5a", u: "#2a7ad8", i: "#7cd0ff", n: "#c8d0e0", N: "#8890a8", q: "#525a74", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = (f + 24) % 48;
    const step = t < 6 ? 0 : t < 12 ? 1 : t < 18 ? 2 : 3;
    const linked = t >= 20;
    // 扇形の電波の弧
    const arcs = [
      ["..uuu..", ".u...u."],
      ["..uuuuu..", "uu.....uu"]
    ];
    const col = k => (linked || step > k ? "u" : "n");
    const wave = (rows, x, y, c) => rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] === "#") dot(x + i, y + j, c);
    });
    wave(["..#######..", "##.......##"], 1, 2, col(2));
    wave(["..#####..", "##.....##"], 2, 5, col(1));
    wave([".###.", "#...#"], 4, 8, col(0));
    // 携帯端末
    rect(3, 11, 7, 10, "q");
    rect(4, 12, 5, 7, "u");
    put(4, 12, "i"); put(5, 12, "i"); put(4, 13, "i");
    put(6, 16, "W"); put(5, 15, "i"); put(6, 14, "i"); put(7, 15, "i");
    rect(5, 20, 3, 1, "n");
    // ノート型の印
    rect(12, 12, 9, 7, "N");
    rect(13, 13, 7, 5, linked ? "i" : "Q");
    if (linked) { rect(14, 14, 3, 1, "W"); rect(14, 16, 5, 1, "u"); }
    else put(14 + (Math.floor(t / 4) % 3) * 2, 15, "n");
    rect(11, 19, 10, 2, "n");
    rect(15, 19, 3, 1, "N");
    // 緑の丸で接続
    if (linked) {
      ell(17, 7, 3.2, 3.2, "g");
      put(15, 7, "W"); put(16, 8, "W"); put(17, 7, "W"); put(18, 6, "W");
      if (t < 30) { dot(12, 5, "l"); dot(21, 2, "l"); dot(13, 2, "l"); }
      dot(10 + (f % 6 < 3 ? 0 : 1), 15, "g");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return tethering_share_8bit;
},
function(){
const woolly_rhino_8bit = (() => {
  // 毛長のサイ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", s: "#e6c4aa", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", n: "#c8d0e0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const nod = Math.round(Math.sin(ph * 2 + 1) * 0.6);
    const paw = f % 24 < 16 ? Math.sin(f % 24 / 16 * Math.PI * 2) : 0;
    // 奥の足
    rect(9, 15, 2, 4, "a");
    rect(16, 15, 2, 4, "a");
    // 体と長い毛
    ell(14, 11, 6.4, 5, "b");
    ell(11, 9, 3.6, 4, "b");
    for (let i = 0; i < 6; i++) rect(8 + i * 2, 15, 1, i % 2 ? 3 : 2, "b");
    for (const [x, y] of [[11, 6], [13, 8], [16, 8], [12, 11], [18, 10], [15, 12], [10, 13], [17, 13]]) {
      put(x, y, "c"); put(x - 1, y + 1, "c");
    }
    put(12, 5, "d"); put(16, 7, "d");
    line(20, 11, 20, 15, "a");
    // 手前の足
    const px = Math.round(paw), lift = paw > 0.4 ? 1 : 0;
    rect(11 - px, 15, 3, 4 - lift, "c");
    rect(11 - px, 19 - lift, 3, 1, "s");
    rect(17, 15, 3, 4, "c");
    rect(17, 19, 3, 1, "s");
    // 頭
    ell(7, 12 + nod, 3.4, 3.4, "c");
    rect(3, 13 + nod, 5, 4, "c");
    rect(5, 16 + nod, 4, 1, "b");
    put(8, 8 + nod, "c"); put(9, 7 + nod, "c"); put(9, 8 + nod, "d");
    put(6, 11 + nod, f % 48 === 40 || f % 48 === 41 ? "a" : "K");
    put(3, 14 + nod, "a");
    // 平たい大きな角
    art([
      ".W....",
      ".Wv...",
      "Wvv...",
      "vvs...",
      "vvs...",
      ".vvs..",
      ".vvvs.",
      "..vvs."
    ], 2, 5 + nod);
    put(8, 10 + nod, "v"); put(8, 9 + nod, "s");
    // 雪と鼻息
    for (let x = 4; x <= 19; x++) put(x, 20, x % 5 === 0 ? "n" : "W");
    const br = f % 24;
    if (br < 14) {
      const x = br < 7 ? 2 : 1;
      const y = 17 + Math.floor(br / 7);
      dot(x, y, "W"); dot(x + 1, y, "n");
      if (br > 3) { dot(x, y + 1, "n"); dot(x + 1, y - 1, "W"); }
    }
    if (Math.abs(paw) > 0.3) { dot(8 + f % 3, 18 - f % 2, "n"); dot(15 + f % 3, 18 - f % 3, "n"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return woolly_rhino_8bit;
},
function(){
const opabinia_8bit = (() => {
  // 五つ目のオパビニア　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", c: "#b0682a", r: "#d92a35", p: "#ff8a9a", P: "#e85aa0", o: "#f47a24", y: "#ffd63c", i: "#7cd0ff", m: "#8a48b8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph));
    // 尾びれ
    const tw = Math.round(Math.sin(ph * 3 - 4));
    line(19, 13 + bob, 20, 9 + bob + tw, "m");
    line(18, 13 + bob, 19, 10 + bob + tw, "m");
    line(19, 14 + bob, 20, 17 + bob + tw, "m");
    // 胴の節
    ell(13, 14 + bob, 6, 2.6, "o");
    for (let x = 12; x <= 18; x += 2) { put(x, 13 + bob, "c"); put(x, 14 + bob, "c"); put(x, 15 + bob, "c"); }
    ell(8, 13 + bob, 3, 2.8, "o");
    rect(10, 12 + bob, 8, 1, "y");
    // 波打つひれ
    for (let i = 0; i < 4; i++) {
      const x = 9 + i * 3;
      const w = Math.round(Math.sin(ph * 3 - i * 1.4) * 0.6);
      rect(x, 17 + bob, 2, 1, i % 2 ? "P" : "p");
      rect(x + 1, 18 + bob + w, 2, 1, i % 2 ? "P" : "p");
    }
    // 長い吻とはさみ
    const sw = Math.round(Math.sin(ph * 2) * 0.6);
    line(6, 15 + bob, 3, 16 + bob, "o");
    line(3, 16 + bob, 3 + sw, 18 + bob, "o");
    const open = f % 16 < 8 ? 1 : 0;
    line(3 + sw, 18 + bob, 6 + sw, 17 + bob - open, "r");
    line(3 + sw, 18 + bob, 6 + sw, 18 + bob + open, "r");
    // 五つの目
    const eyes = [[2, 9], [5, 4], [10, 3], [15, 6], [9, 8]];
    eyes.forEach(([x, y], i) => {
      const d = i === 1 || i === 3 ? Math.round(Math.sin(ph * 2) * 0.6) : 0;
      const ey = y + bob + d;
      if (i !== 4) line(x + 1, ey + 3, i < 2 ? 7 : 10, 12 + bob, "c");
      rect(x, ey, 3, 3, "W");
      put(x + 1, ey + 1, f >= 36 && f < 38 ? "c" : "K");
    });
    for (let k = 0; k < 3; k++) dot(16 + k * 2, 2 + (20 - Math.floor(f / 3) - k * 5 + 32) % 6, "i");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return opabinia_8bit;
},
function(){
const hallucigenia_8bit = (() => {
  // 棘の古生物ハルキゲニア　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", a: "#4a2418", c: "#b0682a", r: "#d92a35", R: "#8e1830", p: "#ff8a9a", y: "#ffd63c", Y: "#c8901a", N: "#8890a8", Q: "#333a50" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const shake = Math.round(Math.sin(ph * 2));
    const bob = Math.round(Math.sin(ph * 4) * 0.6);
    const thin = (x0, y0, x1, y1, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    };
    // 二列の長い棘
    [10, 13, 16, 19].forEach((x, i) => thin(x, 11 + bob, x + i - 2, 5 + (i % 2), "N"));
    [8, 11, 14, 17].forEach((x, i) => {
      const tx = x + i - 2, ty = 3 + (i === 0 || i === 3 ? 1 : 0);
      thin(x, 11 + bob, tx, ty, "Q");
      dot(tx, ty, "c");
    });
    // 細い脚
    [8, 11, 14, 17].forEach((x, i) => {
      const a = ph * 4 + i * 1.6;
      const s = Math.round(Math.cos(a)), lift = Math.sin(a) > 0.5 ? 1 : 0;
      thin(x + 2, 15, x + 2 - s, 19 - lift, "c");
      thin(x, 15, x + s, 20 - lift, "Y");
      dot(x + s - 1, 20 - lift, "a");
    });
    // 胴
    rect(7, 12 + bob, 12, 3, "r");
    rect(7, 12 + bob, 12, 1, "p");
    for (let x = 9; x < 18; x += 3) put(x, 13 + bob, "R");
    line(18, 13 + bob, 20, 10 + bob + shake, "r");
    line(19, 13 + bob, 20, 12 + bob + shake, "r");
    // 頭
    const hy = 12 + shake;
    ell(5, hy, 2.6, 2.6, "r");
    put(4, hy - 1, "K"); put(6, hy - 1, "K");
    put(4, hy - 2, "p");
    put(3, hy + 1, "p"); put(5, hy + 1, "R");
    thin(4, hy + 4, 2, hy + 6, "R");
    thin(6, hy + 4, 6 + shake, hy + 6, "R");
    line(4, hy - 3, 3 - shake, hy - 5, "r");
    put(3 - shake, hy - 6, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return hallucigenia_8bit;
},
function(){
const megalodon_8bit = (() => {
  // 巨大ザメメガロドン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", R: "#8e1830", p: "#ff8a9a", i: "#7cd0ff", n: "#c8d0e0", N: "#8890a8", q: "#525a74" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const t = f % 24;
    const open = t < 10 ? t / 10 : t < 15 ? 1 : t < 17 ? 1 - (t - 14) / 3 : 0;
    const op = Math.round(open * 3);
    const tail = Math.round(Math.sin(ph * 4));
    // 尾と背びれ
    line(17, 10, 20, 4 + tail, "N");
    line(18, 11, 20, 6 + tail, "N");
    line(17, 11, 20, 16 + tail, "N");
    line(17, 12, 19, 16 + tail, "N");
    art([
      "....NN",
      "..NNNN",
      ".NNNNq"
    ], 9, 3);
    // 胴
    art([
      "....NNNNNN......",
      "..NNNNNNNNNN....",
      ".NNNNNNNNNNNNN..",
      "NNNNNNqNqNNNNNNN",
      "NNNNNNqNqNNNNNN."
    ], 3, 6);
    rect(2, 10, 5, 2, "N");
    rect(10, 11, 9, 2, "n");
    rect(12, 13, 5, 1, "n");
    // 下あごと口
    const jy = 14 + op;
    if (op) rect(4, 12, 6, op + 1, "R");
    if (op > 1) rect(6, jy - 1, 3, 1, "p");
    rect(4, jy + 1, 7, 1, "n");
    rect(6, jy + 2, 5, 1, "n");
    rect(10, 12, 2, jy - 10, "n");
    for (let x = 3; x <= 10; x += 2) { put(x, 12, "W"); put(x + 1, 12, op ? "R" : "W"); }
    for (let x = 5; x <= 9; x += 2) put(x, jy, "W");
    // 目
    rect(6, 8, 2, 2, "K");
    put(6, 8, "W");
    // 胸びれ
    const w = Math.round(Math.sin(ph * 4 + 1) * 0.6);
    line(12, 14, 14, 18 + w, "q");
    line(13, 14, 15, 19 + w, "N");
    line(14, 14, 15, 17 + w, "N");
    for (let k = 0; k < 4; k++) {
      const q = (f + k * 12) % 48;
      const y = 20 - Math.floor(q * 0.4);
      const x = [2, 9, 18, 4][k] + (q % 12 < 6 ? 0 : 1);
      if (y > 1 && (y < 6 || y > 17)) dot(x, y, "i");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return megalodon_8bit;
},
function(){
const carnotaurus_8bit = (() => {
  // 角のあるカルノタウルス　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#fff2d8", s: "#e6c4aa", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", e: "#f0c070", R: "#8e1830", p: "#ff8a9a", o: "#f47a24", y: "#ffd63c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const t = (f + 14) % 24;
    const roar = t >= 8 && t < 20;
    const sh = roar && t % 4 < 2 ? 1 : 0;
    const op = roar ? 2 : 0;
    const tw = Math.round(Math.sin(ph * 2));
    // 奥の足
    line(13, 15, 15, 17, "a");
    line(15, 17, 13, 20, "a");
    // 尾
    line(15, 12, 18, 10, "c");
    line(15, 13, 18, 11, "c");
    line(15, 14, 18, 12, "b");
    line(18, 10, 20, 6 + tw, "c");
    line(18, 11, 20, 8 + tw, "b");
    // 胴と首
    ell(12, 13, 4.4, 3.6, "c");
    rect(8, 9, 4, 5, "c");
    rect(8, 13, 3, 3, "e");
    put(13, 11, "b"); put(15, 13, "b"); put(12, 14, "b");
    // 手前の足
    ell(13, 15, 2, 2, "d");
    line(13, 16, 14, 18, "d");
    line(14, 18, 12, 19, "c");
    rect(9, 20, 4, 1, "c");
    // 小さな前脚
    put(7, 14, "c"); put(6, 15, "c"); put(6, 16 - sh, "v");
    // 頭
    art([
      ".cccccc.",
      "ccccccccc",
      "cccccyKcc",
      "acccccccc",
      "cccccccc."
    ], 2 + sh, 5);
    if (roar) {
      rect(3 + sh, 10, 5, op, "R");
      put(4 + sh, 11, "p");
    }
    put(2 + sh, 10, "W"); put(4 + sh, 10, "W"); put(6 + sh, 10, "W");
    rect(3 + sh, 10 + op + (roar ? 0 : 0), 6, 1, "d");
    if (!roar) { put(3 + sh, 10, "d"); put(5 + sh, 10, "d"); put(7 + sh, 10, "d"); }
    // 二本の角
    put(5 + sh, 4, "v"); put(5 + sh, 3, "v"); put(4 + sh, 2, "s");
    put(8 + sh, 4, "v"); put(9 + sh, 3, "v"); put(9 + sh, 2, "s");
    if (roar && t % 4 < 2) { dot(1, 13, "o"); dot(2, 15, "o"); dot(1, 18, "o"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return carnotaurus_8bit;
},
function(){
const treehopper_8bit = (() => {
  // 奇妙な角のツノゼミ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#4a2418", b: "#7a3e1e", c: "#b0682a", d: "#d9973e", e: "#f0c070", r: "#d92a35", g: "#3fae4a", G: "#1f6e3a", l: "#9ade5a", i: "#7cd0ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function paint(x, y, c) {
    ctx.fillStyle = pal[c];
    ctx.fillRect(x, y, 1, 1);
  }
  // 塗りの外周に濃色の輪郭を足して描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) paint(x, y, c);
      }
    }
    for (const q of post) paint(q[0], q[1], q[2]);
  }

  function scene(f, ph) {
    const sw = Math.round(Math.sin(ph * 2) * 0.6);
    const vib = f % 4 < 2 ? 0 : 1;
    const thin = (x0, y0, x1, y1, c) => {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
      for (let i = 0; i <= n; i++) dot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
    };
    // 茎と葉
    rect(2, 20, 18, 1, "G");
    art([".ll", "llg", "lg."], 18, 17);
    // 細い脚
    thin(5, 18, 4, 19, "a");
    thin(9, 18, 9, 19, "a");
    thin(13, 18, 14, 19, "a");
    // 胴と顔
    ell(10, 16, 4.6, 1.8, "g");
    rect(8, 15, 6, 1, "l");
    ell(5, 15.5, 2, 2, "g");
    put(4, 15, "r"); put(4, 14, "W");
    // 震える翅
    line(12, 14, 19, 12 - vib, "i");
    line(13, 15, 19, 13 - vib, "W");
    // 枝分かれした背中の飾り
    const hx = 10, hy = 9;
    line(10, 14, hx, hy, "b");
    const balls = [[4, 9], [6, 4], [13, 4], [17, 8]];
    balls.forEach(([x, y], i) => {
      const d = Math.round(Math.sin(ph * 2 + i * 1.5) * 0.7);
      const bx = x + sw, by = y + d;
      thin(hx, hy, bx, by, "a");
      rect(bx - 1, by, 3, 1, "d");
      rect(bx, by - 1, 1, 3, "d");
      put(bx, by - 1, "e");
      dot(bx + (i < 2 ? -2 : 2), by - 2, "b");
    });
    rect(9, 8, 3, 3, "c");
    put(9, 8, "e");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return treehopper_8bit;
}
]);
