window.pixelBatch("4031-8bit",[
function(){
const aqueduct_bridge_8bit = (() => {
  // 古代の水道橋　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#6e4a3c", b: "#a07450", c: "#c89c68", d: "#e4c48c", e: "#f6e2b4", u: "#1f5cb8", v: "#3a94e4", w: "#80d0fa", W: "#f0fcff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 上水路と二段アーチ
    part(() => {
      art([
        "eeeeeeeeeeeeeeee",
        "cccccccccccccccc",
        "d..dd..dd..dd..d",
        "d..dd..dd..dd..d",
        "d..cd..cd..cd..c",
        "cccccccccccccccc",
        "aaaaaaaaaaaaaaaa"
      ], 2, 6);
      art([
        "eeeeeeeeeeeeeeee",
        "dd...ddd...dddcd",
        "d.....d.....ddcc",
        "d.....d.....dcdd",
        "c.....c.....cccc",
        "c.....c.....cccc",
        "bbb..bbbb..bbbbb"
      ], 2, 13);
      put(3, 7, "e"); put(6, 7, "e"); put(10, 7, "e"); put(14, 7, "e");
    });
    // 流れる水
    part(() => {
      for (let x = 2; x <= 17; x++) {
        const p = ((x - (f >> 1)) % 6 + 6) % 6;
        put(x, 4, p === 0 ? "W" : p < 3 ? "w" : "v");
        put(x, 5, p === 3 ? "w" : "u");
      }
      put(2, 3, "d");
    });
    // こぼれる滝
    part(() => {
      for (let y = 5; y <= 19; y++) {
        const p = ((y - (f >> 1)) % 6 + 6) % 6;
        put(19, y, p < 2 ? "W" : p < 4 ? "w" : "v");
        if (y > 5) put(18, y, ((p + 3) % 6) < 2 ? "w" : "v");
      }
      put(18, 4, "w");
    });
    const r = f % 8 < 4 ? 0 : 1;
    dot(17 - r, 19, "W"); dot(20, 19 - r, "W"); dot(17, 18 - r, "w"); dot(19, 20, "w");
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 6 : 12, 4, k < 2 || k > 5 ? 0 : 1, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return aqueduct_bridge_8bit;
},
function(){
const food_truck_8bit = (() => {
  // キッチンカー　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#2f7c70", b: "#48aa94", c: "#70d0b4", d: "#a2ecd0", r: "#d02c38", s: "#f8545a", W: "#fffaf0", h: "#34283c", i: "#5a485c", g: "#8c8ca4", l: "#d8dcec", y: "#ffd040", o: "#e08828", n: "#8c5430", u: "#4c88d8", v: "#a8dcfa", p: "#ffd0a8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const dy = f % 12 < 6 ? 0 : 1;
    // 煙突
    part(() => { rect(13, 4 + dy, 2, 2, "g"); put(13, 4 + dy, "l"); });
    // 丸い車体
    part(() => {
      art([
        ".ddddddddddddd....",
        "ddcccccccccccccc..",
        "dcccccccccccccccc.",
        "dcccccccccccccbuvc",
        "dcccccccccccccbuuc",
        "dccccccccccccccccc",
        "WWWWWWWWWWWWWWWWWy",
        "bbbbbbbbbbbbbbbbbl",
        "bbbbbbbbbbbbbbbbbb"
      ], 2, 7 + dy);
    });
    // 調理窓と店員
    part(() => {
      rect(4, 10 + dy, 9, 4, "h");
      rect(8, 10 + dy, 3, 1, "W"); rect(8, 11 + dy, 3, 2, "p"); put(8, 11 + dy, "h"); put(10, 11 + dy, "h"); put(8, 11 + dy, "i"); put(10, 11 + dy, "i");
      rect(8, 13 + dy, 3, 1, "W");
      rect(5, 12 + dy, 2, 2, "g"); put(5, 12 + dy, "l");
      put(12, 13 + dy, "r"); put(12, 12 + dy, "y");
    });
    rect(3, 14 + dy, 11, 1, "n");
    // 赤白の日よけ
    const sw = Math.round(Math.sin(T * 2));
    part(() => {
      for (let x = 3; x <= 13; x++) {
        const red = (Math.floor((x - 3 + 8) / 2) & 1) === 0;
        put(x, 8 + dy, red ? "s" : "W");
        const lo = (Math.floor((x - 3 + 8 - sw) / 2) & 1) === 0;
        put(x, 9 + dy, lo ? "r" : "l");
      }
    });
    // 屋根の看板（絵のみ）
    part(() => { rect(5, 3 + dy, 6, 4, "y"); rect(6, 4 + dy, 4, 1, "o"); rect(6, 5 + dy, 4, 1, "n"); put(7, 3 + dy, "W"); });
    // 車輪
    for (const cx of [5, 15]) {
      part(() => { art([".hh.", "hllh", "hllh", ".hh."], cx - 1, 16); });
      const q = Math.floor(f / 3 + (cx > 10 ? 1 : 0)) % 4;
      const [wx, wy] = [[0, 17], [1, 17], [1, 18], [0, 18]][q];
      put(cx + wx, wy, "i");
    }
    // 湯気
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      const x = 15 + p * 4 + Math.sin(p * 6) * 0.6, y = 4 - p * 2.4;
      if (p < 0.85) { dot(x, y, "W"); if (p > 0.25 && p < 0.7) { dot(x + 1, y, "l"); dot(x, y - 1, "l"); } }
      if (p < 0.5) dot(5 + Math.sin(p * 14 + i), 11 + dy - p * 3, "l");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return food_truck_8bit;
},
function(){
const penny_farthing_8bit = (() => {
  // ダルマ自転車　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#2e2a40", b: "#4c4866", c: "#7c7896", d: "#9c9cb8", e: "#e6eaf8", W: "#ffffff", n: "#9c5430", o: "#cc8448" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const dy = f % 12 < 6 ? 0 : -1;
    const wheel = (cx, cy, R, turn, n) => {
      part(() => {
        for (let y = Math.floor(cy - R - 1); y <= Math.ceil(cy + R + 1); y++) {
          for (let x = Math.floor(cx - R - 1); x <= Math.ceil(cx + R + 1); x++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d <= R + 0.35 && d >= R - 0.75) put(x, y, "b");
            else if (d < R - 0.75) put(x, y, "_");
          }
        }
        for (let k = 0; k < n; k++) {
          const q = turn + k * Math.PI * 2 / n;
          line(cx, cy, cx + Math.cos(q) * (R - 1), cy + Math.sin(q) * (R - 1), "d");
        }
      });
    };
    wheel(8, 12, 6.5, f * Math.PI / 24, 6);
    wheel(17, 16.5, 2.3, f * Math.PI / 8, 4);
    // 背骨と前フォーク
    part(() => { line(9, 4 + dy, 13, 5 + dy, "c"); line(13, 5 + dy, 16, 9 + dy, "c"); line(16, 9 + dy, 17, 16, "c"); });
    line(8, 12, 9, 3 + dy, "b");
    // ハンドル
    part(() => { line(6, 3 + dy, 11, 3 + dy, "c"); put(5, 3 + dy, "n"); put(5, 4 + dy, "n"); put(12, 3 + dy, "n"); });
    // サドル
    part(() => { rect(11, 4 + dy, 4, 1, "o"); rect(12, 5 + dy, 3, 1, "n"); });
    // ハブとペダル
    const q = f * Math.PI / 12;
    for (const s of [1, -1]) {
      const px = 8 + Math.cos(q) * 3 * s, py = 12 + Math.sin(q) * 3 * s;
      line(8, 12, px, py, "c");
      rect(Math.round(px) - 1, Math.round(py), 2, 1, "o");
    }
    put(8, 12, "e"); put(17, 16, "e");
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 3 : 12, f < 24 ? 8 : 16, k < 2 || k > 5 ? 0 : 1, "o");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return penny_farthing_8bit;
},
function(){
const ink_line_pot_8bit = (() => {
  // 墨つぼ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#6a2e14", b: "#98481c", c: "#c46e28", d: "#e89840", e: "#ffc870", h: "#171020", i: "#342a48", j: "#6c6490", W: "#fffaf0", s: "#e8d0a8", u: "#c8a478", v: "#a07c58", r: "#d03838" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 下の板
    part(() => { rect(2, 17, 18, 2, "s"); rect(2, 19, 18, 1, "v"); put(5, 18, "u"); put(6, 18, "u"); put(13, 18, "u"); });
    if (f >= 19) for (let x = 13; x <= 18; x++) if (f <= 40 || (x * 3 + f) % 5) put(x, 17, "h");
    // 胴
    part(() => {
      art([
        "..ddddddd....",
        ".dccccccccc..",
        "dccccccccccee",
        "dcccccccccccb",
        "dccccccccccbb",
        "bbbbbbbbbbbb.",
        ".aaaaaaaaaa.."
      ], 2, 8);
    });
    // 墨池
    part(() => { rect(10, 10, 4, 2, "h"); put(10, 10, "j"); });
    // 回る糸車
    const turn = f >= 12 && f < 36 ? (f - 12) % 4 : 0;
    part(() => {
      art([".eee.", "eaaad", "eaead", "daaad", ".ddd."], 3, 8);
      const spoke = [[[5, 9], [5, 11]], [[6, 9], [4, 11]], [[6, 10], [4, 10]], [[6, 11], [4, 9]]][turn];
      spoke.forEach(([x, y]) => put(x, y, "e"));
    });
    // 鶴の彫り
    art(["W...W", ".WWWr"], 7, 13);
    // 針
    part(() => { rect(18, 14, 1, 3, "d"); rect(18, 13, 2, 2, "c"); put(18, 13, "e"); });
    // 墨糸
    let mid = 13;
    if (f >= 8 && f < 18) mid = 13 - Math.min(5, Math.floor((f - 6) / 2));
    else if (f >= 18 && f < 21) mid = 17;
    else if (f >= 21 && f < 33) mid = 13 + (f % 2 ? -1 : 1) * Math.ceil((33 - f) / 6);
    for (let x = 13; x <= 17; x++) {
      const y = x <= 15 ? 11 + (mid - 11) * (x - 13) / 2 : mid + (13 - mid) * (x - 15) / 2;
      dot(x, y, "h");
    }
    if (f >= 8 && f < 18) part(() => { put(15, mid - 1, "s"); put(16, mid - 1, "s"); });
    // 飛び散る墨
    if (f >= 19 && f <= 28) {
      const d = f - 18;
      [[-3, -4], [0, -6], [3, -4], [4, -1], [-4, -1]].forEach(([vx, vy]) => {
        dot(15 + vx * d / 5, 16 + vy * d / 6 + d * d / 24, "h");
      });
    }
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 4 : 11, 6, k < 2 || k > 5 ? 0 : 1, "e");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return ink_line_pot_8bit;
},
function(){
const hand_loom_8bit = (() => {
  // 手織りの機織り機　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#5c2c1c", b: "#8a4a28", c: "#b87038", d: "#dc9c54", e: "#f8c880", W: "#fffcf4", s: "#d8d0c8", v: "#a89c90", i: "#1f2c70", j: "#3450a8", k: "#6888d8", r: "#b82c24", o: "#e8542c", p: "#ff9060", y: "#ffd860" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const h = f % 24, leftward = f >= 24;
    // 経糸
    for (let x = 5; x <= 16; x++) rect(x, 5, 1, 12, x % 2 ? "W" : "v");
    // 織り上がった布
    art([
      "oooooooooooo",
      "jjyjjjyjjjyj",
      "jykyjykyjyky",
      "jjyjjjyjjjyj",
      "orrorrorrorr"
    ], 5, 12);
    // 枠
    part(() => { rect(2, 3, 2, 16, "c"); rect(2, 3, 1, 16, "d"); });
    part(() => { rect(18, 3, 2, 16, "c"); rect(19, 3, 1, 16, "b"); });
    part(() => { rect(2, 3, 18, 2, "c"); rect(2, 3, 18, 1, "e"); });
    part(() => { rect(2, 17, 18, 2, "c"); rect(2, 18, 18, 1, "b"); });
    put(2, 19, "a"); put(3, 19, "a"); put(18, 19, "a"); put(19, 19, "a");
    // 筬（手前へとんと動く）
    let reed = 6;
    if (h >= 11 && h < 13) reed = 8;
    else if (h >= 13 && h < 17) reed = 10;
    else if (h >= 17 && h < 19) reed = 7;
    rect(3, reed, 16, 1, "d"); for (let x = 5; x <= 16; x += 2) put(x, reed + 1, "a");
    // 往復する杼
    const t = Math.min(1, h / 10), ease = t * t * (3 - 2 * t);
    const sx = Math.round(leftward ? 13 - 6 * ease : 7 + 6 * ease);
    if (h < 15) line(leftward ? 16 : 5, 11, sx, 11, leftward ? "j" : "o");
    part(() => { rect(sx - 2, 10, 5, 2, "d"); put(sx - 3, 11, "d"); put(sx + 3, 11, "d"); rect(sx - 1, 10, 3, 1, leftward ? "k" : "p"); });
    if (h === 13 || h === 14) { spark(4, 11, 1, "y"); spark(17, 11, 1, "y"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return hand_loom_8bit;
},
function(){
const nutcracker_doll_8bit = (() => {
  // くるみ割り人形　12fps・48コマ
  const S = 24, N = 48;
  const PAL = { K: "#251728", a: "#7c1428", b: "#b41e30", c: "#e03438", d: "#ff6258", h: "#2c2850", i: "#48407c", j: "#7a74b0", m: "#8a5410", y: "#e8a81c", z: "#ffd848", q: "#fff4a8", s: "#d89870", t: "#f4c49c", u: "#ffe0c0", W: "#fffcf4", w: "#c8ccdc", g: "#2f8c54", n: "#8c5830", o: "#c88c48" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    let open = 0, crack = -1;
    if (f >= 6 && f < 10) open = f < 8 ? 1 : 2;
    else if (f >= 10 && f < 24) open = 2;
    else if (f >= 24) crack = f - 24;
    if (f === 24) open = 1;
    // 台座と脚
    part(() => { rect(7, 21, 10, 1, "g"); });
    part(() => { rect(9, 18, 2, 1, "W"); rect(13, 18, 2, 1, "w"); rect(8, 19, 3, 2, "i"); rect(13, 19, 3, 2, "i"); });
    // 赤い軍服と腕
    part(() => {
      rect(8, 14, 8, 4, "c"); rect(8, 14, 2, 4, "d"); rect(14, 14, 2, 4, "b");
      rect(10, 15, 4, 1, "z"); rect(8, 17, 8, 1, "h"); rect(11, 17, 2, 1, "z");
    });
    part(() => { rect(6, 14, 1, 3, "d"); rect(6, 13, 2, 1, "z"); put(6, 17, "u"); });
    part(() => { rect(17, 14, 1, 3, "b"); rect(16, 13, 2, 1, "z"); put(17, 17, "t"); });
    // 顔
    part(() => {
      rect(8, 8, 8, 4, "u"); rect(7, 8, 1, 4, "W"); rect(16, 8, 1, 4, "w");
      const blink = f === 40 || f === 41;
      rect(9, 8, 2, 1, "W"); rect(13, 8, 2, 1, "W");
      put(10, 9, blink ? "s" : "h"); put(13, 9, blink ? "s" : "h");
      rect(11, 9, 2, 2, "t"); put(8, 10, "d"); put(15, 10, "d");
      // 白ひげと口、下あご
      rect(9, 11, 6, 1, "W");
      if (open) { rect(9, 12, 6, open, "a"); rect(10, 12, 4, 1, "W"); }
      if (open === 2) { rect(11, 12, 2, 2, "o"); put(11, 12, "n"); }
      rect(9, 12 + open, 6, 1, "W"); rect(10, 13 + open, 4, 1, "w"); put(11, 13 + open, "W");
    });
    // 高い帽子と羽根
    part(() => {
      rect(9, 3, 6, 4, "i"); rect(10, 3, 1, 4, "j");
      rect(9, 6, 6, 1, "z"); rect(8, 7, 8, 1, "h");
      rect(11, 4, 2, 2, "z"); put(11, 4, "q");
    });
    part(() => { rect(16, 3, 2, 3, "c"); put(17, 3, "d"); put(16, 6, "m"); });
    // 割れた胡桃
    if (crack >= 0 && crack < 14) {
      const d = Math.min(crack, 10);
      for (const s of [-1, 1]) {
        const x = Math.round(11 + s * (4.5 + d * 0.4)), y = Math.round(12 - 2 * Math.sin(Math.min(1, d / 6) * Math.PI) + d * d * 0.07);
        part(() => { rect(x, y, 2, 2, "o"); put(s < 0 ? x + 1 : x, y, "u"); put(x, y + 1, "n"); });
      }
      if (crack < 5) { spark(3, 10, crack < 2 ? 0 : 1, "y"); spark(20, 10, crack < 2 ? 0 : 1, "y"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return nutcracker_doll_8bit;
},
function(){
const higanbana_flower_8bit = (() => {
  // 彼岸花　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#8c0c2c", b: "#c4142c", c: "#ee2c30", d: "#ff5c48", g: "#2c6c34", h: "#48a03c", i: "#88d058", y: "#e89c18", z: "#ffd850" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const s = Math.round(Math.sin(T));
    const ox = 10 + s, oy = 9;
    const curve = (dx, dy, ex, ey, c, thick) => {
      for (let k = 0; k <= 12; k++) {
        const t = k / 12, u = 1 - t;
        const x = ox + 2 * u * t * dx + t * t * ex, y = oy + 2 * u * t * dy + t * t * ey;
        dot(x, y, c);
        if (thick && k > 1 && k < 8) dot(x, y + 1, "b");
      }
    };
    // まっすぐな茎
    part(() => { line(10 + s, 11, 10, 19, "h"); line(11 + s, 11, 11, 19, "g"); put(10 + s, 14, "i"); put(10, 17, "i"); });
    // 長い雄しべ
    const tips = [[-7, -2], [-5, -6], [-1, -7], [3, -7], [7, -5], [9, -1], [8, 5], [-7, 5]];
    const ends = tips.map(([x, y], i) => {
      const w = Math.round(Math.sin(T * 2 + i) * 0.45);
      curve(x * 0.35, y - 4, x + w, y, "a");
      return [ox + x + w, oy + y];
    });
    // 反り返る花弁
    curve(-4, -7, -7, 1, "c", true); curve(4, -7, 8, 1, "c", true);
    curve(-1, -7, -5, -3, "d"); curve(2, -7, 6, -3, "d");
    curve(-4, -1, -5, 4, "c", true); curve(4, -1, 6, 4, "c", true);
    curve(-3, 4, -1, 3, "b"); curve(3, 4, 2, 3, "b");
    curve(1, -5, -2, -4, "c");
    for (const [x, y] of [[0, 0], [1, 0], [-1, 0], [0, 1], [1, 1], [0, -1], [1, -1]]) dot(ox + x, oy + y, "c");
    dot(ox, oy, "d");
    // 光る雄しべの先
    ends.forEach(([x, y], i) => {
      const p = (f + i * 6) % 48;
      dot(x, y, "y"); dot(x + 1, y, "y");
      if (p < 8) spark(x, y, p < 3 || p > 5 ? 0 : 1, "z");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return higanbana_flower_8bit;
},
function(){
const diamond_dust_8bit = (() => {
  // ダイヤモンドダスト　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#2c5c9c", b: "#4c90cc", c: "#80c4ee", d: "#b8e6fc", e: "#e4f8ff", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    // 光の柱（まばらな点描）
    const roll = Math.floor(f / 3);
    for (let y = 2; y <= 19; y++) {
      const half = 3 + Math.floor(y / 6);
      for (let x = 10 - half; x <= 11 + half; x++) {
        if ((x + y) % 2 === 0 && (y - roll + x * 3 + 64) % 4 === 0) dot(x, y, "d");
      }
    }
    // 六角形の氷の粒
    const big = [".bbb.", "beWdb", "bWWWb", "bdWcb", ".aaa."];
    const mid = [".b.", "beb", "bcb", ".a."];
    [[4, 0, 0, big], [13, 5, 2, big], [8, 11, 4, big], [15, 13, 1, mid], [3, 9, 3, mid], [10, 3, 5, mid], [17, 8, 6, mid]].forEach(([x, y0, i, shape]) => {
      const y = 2 + ((y0 + Math.floor(f / 3)) % 16);
      const xx = x + Math.round(Math.sin(T + i * 1.7) * 0.8);
      const p = (f + i * 9) % 48;
      shape.forEach((row, j) => {
        for (let k = 0; k < row.length; k++) {
          let c = row[k];
          if (c === ".") continue;
          if (p < 8) c = c === "a" || c === "b" ? "c" : "W";
          if (y + j <= 19) put(xx + k, y + j, c);
        }
      });
      if (p >= 2 && p < 8) spark(xx, y, 1, "W");
    });
    // 細かな粒
    for (let i = 0; i < 9; i++) {
      const x = 2 + (i * 7) % 18, y = 2 + ((i * 5 + Math.floor(f * 3 / 8)) % 18);
      dot(x, y, (f + i * 5) % 16 < 4 ? "W" : "b");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return diamond_dust_8bit;
},
function(){
const head_mirror_8bit = (() => {
  // 額帯鏡　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", h: "#1a1424", i: "#342a40", j: "#5a4c68", k: "#8c7c9c", a: "#5c6484", b: "#8890b0", c: "#b4c0dc", d: "#dce6f8", e: "#f4f8ff", W: "#ffffff", y: "#e0b860", z: "#fff0b0", u: "#a8dcff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    const tilt = Math.sin(T);
    const cx = 10.5 + Math.round(tilt), cy = 12;
    const rx = Math.abs(tilt) > 0.7 ? 6 : 6.7, ry = 6.7;
    // 革バンド
    part(() => {
      for (let y = 2; y <= 14; y++) {
        for (let x = 2; x <= 19; x++) {
          const o = ((x - 10.5) / 9) ** 2 + ((y - 8) / 6) ** 2;
          const n = ((x - 10.5) / 6) ** 2 + ((y - 8) / 3) ** 2;
          if (o <= 1 && n >= 1) put(x, y, y < 5 ? "k" : y < 10 ? "j" : "i");
        }
      }
    });
    part(() => { rect(18, 7, 2, 3, "y"); put(18, 7, "z"); put(18, 8, "i"); });
    // 支柱
    part(() => { line(10, 3, cx - 0.5, 6, "c"); rect(9, 2, 3, 2, "c"); put(9, 2, "e"); });
    // 反射鏡
    const inside = (x, y, m) => ((x - cx) / (rx - m)) ** 2 + ((y - cy) / (ry - m)) ** 2 <= 1;
    const sweep = (f % 24) - 11;
    part(() => {
      for (let y = 5; y <= 19; y++) {
        for (let x = 2; x <= 19; x++) {
          if (!inside(x, y, 0)) continue;
          const s = (x - cx) + (y - cy);
          let c = !inside(x, y, 1.3) ? (s < -2 ? "c" : s > 3 ? "a" : "b") : (s < -3 ? "c" : s > 3 ? "b" : "d");
          const q = (x - cx) + (y - cy) * 0.7 - sweep;
          if (inside(x, y, 1.3) && Math.abs(q) < 1.1) c = "W";
          put(x, y, c);
        }
      }
    });
    // 中央の穴
    const hx = Math.round(cx - 1.5 + tilt * 0.6);
    part(() => { rect(hx, 11, 3, 3, "h"); put(hx + 2, 13, "j"); put(hx + 1, 12, "h"); });
    const k = f % 24;
    if (k >= 4 && k < 14) spark(Math.round(cx) - 4, 8, k < 7 || k > 10 ? 1 : 2, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return head_mirror_8bit;
},
function(){
const doctor_bag_8bit = (() => {
  // 往診かばん　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#5a2410", b: "#88401a", c: "#b45c22", d: "#d8822e", e: "#f6b054", h: "#2a1420", m: "#8a5c14", y: "#e0ac30", z: "#ffe478", W: "#fffcf4", w: "#d0d4e0", g: "#8890a8", i: "#484860", r: "#d82c38", u: "#3884d8", v: "#88ccf8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  // 単独の輪郭を持つ部品を重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = outline(g);
    g = base;
    top.forEach((c, i) => { if (c && (c !== "_" || !g[i])) g[i] = c; });
  }
  // 輪郭を付けずに最後へ重ねる光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function outline(src) {
    const out = src.slice();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (!src[i] && [src[i - 1], src[i + 1], src[i - S], src[i + S]].some(c => c && c !== "_" && c !== "K")) out[i] = "K";
      }
    }
    return out;
  }

  function scene(f, T) {
    let o = 0;
    if (f >= 8 && f < 14) o = (f - 7) / 6;
    else if (f >= 14 && f < 34) o = 1;
    else if (f >= 34 && f < 40) o = (39 - f) / 6;
    const lift = Math.round(o * 4);
    // 持ち手と開く口
    part(() => { rect(8, 6 - lift, 6, 1, "c"); put(8, 7 - lift, "b"); put(13, 7 - lift, "b"); put(8, 8 - lift, "b"); put(13, 8 - lift, "b"); });
    part(() => {
      rect(5, 9 - lift, 12, 1, "y"); rect(4, 10 - lift, 14, 1, "b"); rect(3, 11 - lift, 16, 1, "b");
    });
    if (lift > 0) {
      rect(4, 11 - lift, 14, lift + 1, "h");
      const up = lift;
      // 聴診器と薬瓶
      part(() => {
        const y = 12 - up;
        put(5, y, "w"); put(8, y, "w"); line(5, y + 1, 5, y + 2, "g"); line(8, y + 1, 8, y + 2, "g");
        line(5, y + 3, 8, y + 3, "g"); put(9, y + 2, "w"); put(10, y + 2, "W");
      });
      part(() => { rect(13, 12 - up, 3, 4, "u"); put(13, 12 - up, "v"); put(13, 13 - up, "v"); rect(13, 11 - up, 3, 1, "r"); put(14, 13 - up, "W"); });
    }
    // かばん本体
    part(() => {
      art([
        ".dddddddddddddd.",
        "ddccccccccccccbb",
        "decccccccccccccb",
        "ecccccccccccccbb",
        "ecccccccccccccbb",
        "cccccccccccccbbb",
        "bbbbbbbbbbbbbbba",
        ".aaaaaaaaaaaaaa."
      ], 3, 12);
    });
    // 口金
    part(() => { rect(3, 12, 16, 1, "y"); rect(4, 12, 5, 1, "z"); });
    part(() => { rect(10, 11, 2, 2, "z"); put(11, 12, "m"); });
    // 赤十字の札
    part(() => { rect(8, 14, 6, 5, "W"); rect(10, 15, 2, 3, "r"); rect(9, 16, 4, 1, "r"); });
    if (o === 1) {
      const k = (f - 14) % 10;
      if (k < 7) spark(f < 24 ? 3 : 18, 4, k < 2 || k > 4 ? 0 : 1, "z");
    }
    const s = f % 48;
    if (s >= 40) spark(4 + ((s - 40) >> 1), 14, s < 42 || s > 45 ? 0 : 1, "W");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    outline(g).forEach((c, i) => {
      if (!c || c === "_") return;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    });
    for (const [x, y, c] of post) {
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return doctor_bag_8bit;
}
]);
