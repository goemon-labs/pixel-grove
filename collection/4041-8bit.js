window.pixelBatch("4041-8bit",[
function(){
const baby_incubator_8bit = (() => {
  // 新生児保育器　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#5878a8", b: "#8cb4dc", c: "#c4e4f8", d: "#e4f6ff", W: "#ffffff", g: "#7c8098", h: "#a8acc4", i: "#d4d8e8", j: "#f0f2fa", s: "#d8906c", t: "#f4bc94", u: "#ffdcc0", p: "#ff8c94", n: "#6a3c28", w: "#c8ccdc", m: "#207848", q: "#48e070", z: "#c0ffc8", r: "#f8a8c0", v: "#d87898" };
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
    const br = Math.sin(T * 2) > 0 ? 1 : 0;
    // 台の脚
    part(() => { rect(5, 17, 2, 2, "h"); rect(15, 17, 2, 2, "g"); });
    // 透明ドーム
    part(() => {
      art([
        "..cccccccccccc..",
        ".cddddddddddddc.",
        "cdddddddddddddbc",
        "cdddddddddddddbc",
        "cdddddddddddddbc",
        "cdddddddddddddbc",
        "cdddddddddddddbc",
        "cccccccccccccccc"
      ], 3, 4);
    });
    part(() => { rect(8, 2, 6, 1, "i"); put(8, 2, "j"); });
    // おくるみの赤ちゃん
    part(() => { rect(9, 8 - br, 7, 4 + br, "W"); rect(16, 9, 1, 3, "W"); put(12, 9 - br, "r"); put(13, 10, "r"); put(14, 11, "r"); put(12, 11, "w"); put(15, 9, "w"); });
    part(() => {
      art([".vrr.", "vrrrr", "uuuuu", "unun u", ".upu."], 4, 7);
      put(6, 10, "n"); put(5, 10, "n"); put(8, 10, "n"); put(7, 10, "u"); put(4, 10, "u");
    });
    // ガラスの反射と手入れ窓
    put(4, 7, "W"); put(5, 5, "W"); put(6, 5, "W"); put(16, 6, "W"); put(17, 7, "W");
    put(10, 12, "b"); put(11, 12, "b"); put(14, 12, "b"); put(15, 12, "b");
    // 台と操作盤
    part(() => { rect(2, 13, 18, 4, "i"); rect(2, 13, 18, 1, "j"); rect(2, 16, 18, 1, "h"); });
    rect(4, 14, 7, 2, "K");
    const scan = Math.floor(f / 4) % 7;
    for (let x = 0; x < 7; x++) put(4 + x, x === scan ? 14 : 15, "q");
    const on = f % 16 < 8;
    rect(13, 14, 2, 2, on ? "q" : "m");
    if (on) { put(13, 14, "z"); dot(12, 13, "z"); dot(15, 13, "z"); }
    put(17, 14, "p"); put(18, 15, "a");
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
return baby_incubator_8bit;
},
function(){
const glucose_meter_8bit = (() => {
  // 血糖測定器　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#8c94b4", b: "#b8c0d8", c: "#dce2f0", d: "#f2f5fc", W: "#ffffff", h: "#34303c", l: "#8cac84", m: "#bcd8a8", i: "#283c2c", r: "#a81430", s: "#e02c40", t: "#ff7880", q: "#40d868", z: "#c8ffd0", g: "#587060", u: "#3878c8", v: "#78b8f0", y: "#e0a830", o: "#fff0c8" };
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
    // 試験紙
    part(() => { rect(6, 17, 4, 3, "o"); rect(7, 18, 1, 2, "y"); put(6, 19, "s"); put(7, 19, "s"); });
    // 本体
    part(() => {
      art([
        "..ddddddddd..",
        ".dWWWWWWWWcb.",
        "dWccccccccccb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        "dccccccccccbb",
        ".dcccccccbbb.",
        "..bbbbbbbbb.."
      ], 2, 2);
    });
    // 液晶と棒表示
    part(() => { rect(4, 4, 9, 7, "m"); rect(4, 4, 9, 1, "l"); });
    const p = f % 48;
    const n = p < 6 ? 0 : Math.min(5, 1 + Math.floor((p - 6) / 5));
    for (let k = 0; k < 5; k++) {
      const x = 4 + k * 2, hh = k + 2;
      if (k < n) rect(x, 11 - hh, 1, hh, "i");
      else put(x, 10, "l");
    }
    // 緑の灯とボタン
    const on = n === 5 && f % 8 < 5;
    part(() => { rect(4, 13, 2, 2, on ? "q" : "g"); if (on) put(4, 13, "z"); });
    part(() => { rect(8, 13, 3, 2, "u"); put(8, 13, "v"); });
    put(13, 13, "a"); put(12, 15, "a"); rect(6, 16, 4, 1, "h");
    if (on) { dot(3, 12, "q"); dot(6, 12, "q"); }
    if (p === 4 || p === 5) { dot(5, 18, "y"); dot(10, 18, "y"); }
    // 血のしずく
    const b = Math.round(Math.sin(T * 2) * 0.8);
    part(() => { art(["..s..", "..s..", ".sts.", "stWss", "stsss", "sssss", ".rrr."], 15, 11 + b); });
    if (p >= 30 && p < 40) spark(18, 9, p < 33 || p > 36 ? 0 : 1, "t");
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
return glucose_meter_8bit;
},
function(){
const intestine_organ_8bit = (() => {
  // 腸　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#a03c5c", b: "#cc5c74", c: "#ee8088", d: "#ffa4a0", e: "#ffd0c4", g: "#dc6c88", h: "#f894a8", i: "#ffbcc8", j: "#ffe4e4", W: "#ffffff", p: "#ff5c80", y: "#fff0a0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
      }
    }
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
    const wave = s => Math.sin(s - T * 2);
    // 外側の大腸（ふくらみが順に伝わる）
    part(() => {
      const pts = [[4, 16], [4, 13], [4, 10], [4, 7], [5, 4], [8, 4], [11, 4], [14, 4], [17, 5], [17, 8], [17, 11], [17, 14], [15, 17], [12, 17], [11, 19]];
      pts.forEach(([x, y], k) => {
        const w = wave(k * 0.8);
        ell(x, y, w > 0.5 ? 2.3 : 2, w > 0.5 ? 2.3 : 2, k % 2 ? "c" : w > 0.5 ? "e" : "d");
      });
      put(4, 17, "b"); put(4, 18, "b"); put(5, 18, "c");
      [[5, 12], [5, 8], [9, 5], [13, 5], [16, 9], [16, 13], [13, 16]].forEach(([x, y]) => put(x, y, "b"));
    });
    // 内側の小腸（折り返しながら重なる）
    part(() => {
      for (let y = 7; y <= 15; y++) {
        const row = Math.floor((y - 7) / 3), sub = (y - 7) % 3;
        for (let x = 7; x <= 14; x++) {
          const w = wave(row * 2.4 + (row % 2 ? 14 - x : x - 7) * 0.45);
          put(x, y, sub === 0 ? (w > 0.3 ? "j" : "i") : sub === 1 ? "h" : "g");
        }
      }
      for (let x = 7; x <= 12; x++) put(x, 9, "a");
      for (let x = 9; x <= 14; x++) put(x, 12, "a");
    });
    // かわいい顔
    const blink = f === 34 || f === 35;
    for (const x of [9, 12]) {
      if (blink) put(x, 11, "K");
      else { put(x, 10, "K"); put(x, 11, "K"); }
    }
    put(10, 13, "a"); put(11, 13, "a"); put(8, 12, "p"); put(13, 12, "p");
    const k = f % 24;
    if (k < 8) spark(f < 24 ? 19 : 2, f < 24 ? 2 : 5, k < 2 || k > 5 ? 0 : 1, "y");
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
return intestine_organ_8bit;
},
function(){
const nose_bubble_8bit = (() => {
  // 寝息の鼻ちょうちん　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#c8785c", b: "#eca47c", c: "#fcc8a0", d: "#ffe0c0", p: "#ff9090", h: "#3c2438", i: "#64384c", j: "#985868", u: "#3c88d0", v: "#80ccf4", w: "#c0ecff", x: "#eafcff", W: "#ffffff", m: "#8494c8", n: "#b4c4ec", o: "#e0e8ff" };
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
    const t = f % 48;
    const br = t < 36 ? t / 36 : 0;
    const dy = Math.round(br);
    // 枕
    part(() => { art(["n..............m", "noooooooooooooom", "nnoooooooooooonm", ".mnnnnnnnnnnnnm."], 2, 16); });
    // 髪と顔
    part(() => {
      art([
        ".........ii.....",
        ".....iiiii......",
        "...iijjiiiiii...",
        "..ijjiiiiiiiii..",
        ".iiiiiiiiiiiiih.",
        ".iiidiiidiiidih.",
        "cidddidddidddcih",
        "cddddddddddddcch",
        "bdhhhddddhhhdccb",
        "bdddddddddddcccb",
        ".dppddddaddppcc.",
        "..dddddhhdddcc..",
        "...ddddhhddcc...",
        ".....bbbbbbb...."
      ], 2, 3 + dy);
    });
    if (t % 24 >= 12) put(12, 2 + dy, "i");
    // 鼻ちょうちん
    const nx = 11, ny = 13 + dy;
    if (t < 40) {
      const g0 = Math.min(1, t / 37);
      const r = 1 + 3.6 * g0 * g0 * (3 - 2 * g0) + (t > 36 ? (t % 2) * 0.3 : 0);
      const cx = nx + r * 0.75 + 0.5, cy = ny + r * 0.4;
      for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
        for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d > r + 0.2) continue;
          if (d > r - 0.9) dot(x, y, "u");
          else dot(x, y, (x - cx) + (y - cy) > 0 ? "v" : "w");
        }
      }
      dot(cx - r * 0.4, cy - r * 0.4, "W");
      if (r > 3) dot(cx - r * 0.4 + 1, cy - r * 0.4, "x");
    } else {
      const d = t - 40;
      for (let q = 0; q < 8; q++) {
        const a = q * Math.PI / 4;
        if (d < 5) dot(15 + Math.cos(a) * (3 + d * 0.5), 15 + dy + Math.sin(a) * (3 + d * 0.5), q % 2 ? "u" : "v");
      }
      if (d >= 4) { dot(12, 13 + dy, "w"); dot(12, 14 + dy, "v"); dot(13, 14 + dy, "u"); }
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
return nose_bubble_8bit;
},
function(){
const blush_cheeks_8bit = (() => {
  // 赤らむほっぺ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#cc7c62", b: "#eea684", c: "#fcc6a4", d: "#ffdcc0", e: "#fff0dc", p: "#ffa0a4", q: "#ff7888", r: "#e84c6c", s: "#b82c50", W: "#ffffff", h: "#3c2438", i: "#6c3c4c", j: "#a06068" };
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
    const lv = (1 - Math.cos(T)) / 2;
    // 首
    part(() => { rect(8, 17, 6, 3, "b"); rect(9, 17, 3, 2, "c"); });
    // 顔の下半分
    part(() => {
      art([
        "..dddddddddddd..",
        ".ddddddddddddcc.",
        "deddddddddddddcc",
        "dddddddddddddddc",
        "edddddddddddddcc",
        "eeddddddddddddcc",
        "edddddddddddddcc",
        "eddddddddddddccc",
        "ddddddddddddcccc",
        ".dddddddddddccb.",
        "...ddddddddccb..",
        ".....cccccbb...."
      ], 3, 7);
    });
    // 前髪
    part(() => {
      art([
        "...iiiiiiiiii...",
        ".iijjjiiiiiiiii.",
        "iijiiiiiiiiiiiii",
        "iiiiiiiiiiiiiiii",
        "iiiiihiiihiiihii",
        "iii.iii.iii.iiii",
        "ii...i...i...iii"
      ], 3, 2);
    });
    // 伏し目
    for (const x of [6, 13]) { put(x, 10, "h"); put(x + 1, 11, "h"); put(x + 2, 11, "h"); put(x + 3, 10, "h"); }
    // 頬の赤みと斜線
    const wide = lv > 0.35 ? 1 : 0;
    for (const [x, m] of [[4, 0], [14, 1]]) {
      rect(x + (m ? -wide : 0), 12, 4 + wide, 3, "p");
      if (lv > 0.65) rect(x + 1, 12, 2, 3, "q");
      const sh = lv > 0.3 && f % 6 < 3 ? 1 : 0;
      for (let k = 0; k < 2; k++) {
        const bx = x + k * 2 + sh;
        put(bx, 14, "r"); put(bx + 1, 13, "r");
        if (lv > 0.6) put(bx + 1, 13, "s");
      }
    }
    put(11, 12, "a");
    // きゅっと結んだ口
    if (lv > 0.55) { put(9, 15, "s"); put(10, 14, "s"); put(11, 15, "s"); put(12, 14, "s"); }
    else { put(9, 14, "s"); put(10, 15, "s"); put(11, 15, "s"); put(12, 14, "s"); }
    if (lv > 0.7) {
      const k = f % 6;
      spark(2, 9, k < 3 ? 0 : 1, "q");
      spark(19, 10, k < 3 ? 1 : 0, "q");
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
return blush_cheeks_8bit;
},
function(){
const superconductor_levitation_8bit = (() => {
  // 超伝導の浮遊磁石　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", h: "#141020", i: "#2a2640", j: "#484468", k: "#706c98", a: "#585c7c", b: "#848cac", c: "#b0bcd4", d: "#d8e2f2", e: "#f4f8ff", W: "#ffffff", u: "#4890d8", v: "#98d0f4", w: "#cceeff" };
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
    // 黒い超伝導円盤
    part(() => {
      art([
        "...kkkkkkkk...",
        ".kkjjjjjjjjkk.",
        "kjjjjjjjjjjjjk",
        "ikkjjjjjjjjiih",
        "iijjiiiiiiihhh",
        ".hhiiiiiihhhh."
      ], 4, 13);
    });
    const bob = Math.round(1.4 * Math.sin(T));
    // 影
    rect(8 - Math.min(0, bob), 15, 6 + 2 * Math.min(0, bob), 1, "i");
    // 回りながら浮く銀の立方体
    const edge = 8 + Math.floor(f / 4) % 6;
    part(() => {
      const y = 4 + bob;
      rect(8, y, 7, 1, "d"); rect(7, y + 1, 9, 2, "d"); put(8, y + 1, "e"); put(9, y + 1, "e");
      for (let x = 7; x <= 15; x++) rect(x, y + 3, 1, 5, x < edge ? "c" : "b");
      rect(7, y + 3, 9, 1, "e");
      rect(edge, y + 3, 1, 5, "e");
      rect(7, y + 7, 9, 1, "a");
    });
    // 流れ落ちる冷気
    for (let i = 0; i < 3; i++) {
      const p = ((f + i * 16) % 48) / 48;
      for (const s of [-1, 1]) {
        const x = 10.5 + s * (5 + p * 3.6), y = 13 + p * p * 6 + (s > 0 ? 0.5 : 0);
        dot(x, y, "W"); dot(x + s, y, "w"); dot(x, y + 1, "v");
        if (p > 0.2 && p < 0.7) { dot(x - s, y, "w"); dot(x, y - 1, "w"); }
      }
    }
    [[5, 0], [9, 20], [13, 8], [16, 30]].forEach(([x, o]) => {
      const p = ((f + o) % 48) / 48;
      dot(x + Math.sin(p * 9), 17 + p * 3, p < 0.5 ? "w" : "v");
    });
    const k = f % 24;
    if (k < 10) spark(f < 24 ? 8 : 14, (f < 24 ? 8 : 5) + bob, k < 3 || k > 6 ? 0 : 1, "W");
    for (let i = 0; i < 3; i++) {
      const p = (f + i * 8) % 24;
      if (p < 12) dot(8 + i * 3, 12 - p / 8, p % 4 < 2 ? "u" : "v");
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
return superconductor_levitation_8bit;
},
function(){
const ferrofluid_spikes_8bit = (() => {
  // 磁性流体　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", h: "#0e0a18", i: "#221c38", j: "#3c3460", k: "#685c94", l: "#a89cd4", W: "#ffffff", a: "#6c94bc", b: "#a0c8e4", c: "#cce8f8", d: "#eaf8ff", r: "#d82c3c", s: "#ff7868", u: "#2c64c8", v: "#70a8f4" };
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
    const mx = Math.round(Math.sin(T) * 1.4);
    // 下の磁石
    part(() => { rect(7 + mx, 19, 4, 1, "r"); rect(11 + mx, 19, 4, 1, "u"); put(7 + mx, 19, "s"); put(11 + mx, 19, "v"); });
    // 透明な皿
    part(() => {
      art([
        "..dddddddddddddd..",
        "ddccccccccccccccdd",
        "cbccccccccccccccbc",
        ".abbbbbbbbbbbbbba.",
        "...aaaaaaaaaaaa..."
      ], 2, 14);
    });
    // 盛り上がる黒い液体ととげ
    part(() => {
      rect(6, 15, 10, 2, "i"); rect(5, 15, 12, 1, "j"); rect(7, 17, 8, 1, "h");
      [[6, 4], [8, 8], [11, 12], [14, 8], [16, 4]].forEach(([x, h], i) => {
        const near = 1 - Math.min(1, Math.abs(x - 11 - mx * 2) / 9);
        const hh = Math.max(2, Math.round(h * (0.55 + 0.45 * near + 0.14 * Math.sin(T * 3 + i * 1.3))));
        const lean = (x - 11) * 0.12 - mx * 0.3;
        for (let k = 0; k <= hh; k++) {
          const q = k / hh;
          const px = Math.round(x + lean * q * 2);
          const half = q < 0.3 ? 1 : 0;
          for (let d = -half; d <= half; d++) put(px + d, 15 - k, d < 0 ? "k" : d > 0 ? "h" : "i");
          if (!half && q < 0.7) put(px - 1, 15 - k, "j");
          const sweep = (f * 2 + i * 7) % 48;
          if (Math.abs(k - sweep * 0.3) < 1) put(px - (half || q < 0.7 ? 1 : 0), 15 - k, "l");
        }
        const p = (f + i * 5) % 24;
        if (p < 6) spark(Math.round(x + lean * 2), 15 - hh, p < 2 || p > 3 ? 0 : 1, "W");
      });
    });
    put(3, 15, "W"); put(4, 15, "W"); put(17, 17, "W");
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
return ferrofluid_spikes_8bit;
},
function(){
const armillary_sphere_8bit = (() => {
  // 天球儀アーミラリ　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", m: "#7a4c10", n: "#b87c1c", o: "#e8ac30", p: "#ffd860", q: "#fff6b8", a: "#4c2416", b: "#7c4024", c: "#ac6434", d: "#d89050", u: "#1c3c9c", v: "#2c6cd0", w: "#4ca4f0", x: "#a8e0ff", g: "#48a860", W: "#ffffff" };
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
    const cx = 10.5, cy = 9.5;
    // 木の台座
    part(() => { rect(7, 18, 8, 1, "c"); rect(5, 19, 12, 1, "b"); put(7, 18, "d"); put(8, 18, "d"); });
    part(() => { rect(10, 17, 2, 1, "o"); });
    // 向きの違う回転リング（手前と奥）
    const ring = (R, squash, tilt, front) => {
      for (let k = 0; k < 64; k++) {
        const t = k / 64 * Math.PI * 2;
        if ((Math.sin(t) >= 0) !== front) continue;
        const x = Math.cos(t) * R, y = Math.sin(t) * R * squash;
        put(cx + x * Math.cos(tilt) - y * Math.sin(tilt), cy + x * Math.sin(tilt) + y * Math.cos(tilt), front ? "o" : "m");
      }
    };
    const s1 = Math.cos(T / 2 + 0.5) * 0.7, s2 = Math.cos(T / 2 + 2.1) * 0.7;
    // 固定の外輪
    part(() => {
      for (let y = 2; y <= 17; y++) {
        for (let x = 2; x <= 19; x++) {
          const d = Math.hypot(x - cx, y - cy);
          if (d <= 7.9 && d >= 6.6) { const s = (x - cx) + (y - cy); put(x, y, s < -5 ? "p" : s > 5 ? "n" : "o"); }
          else if (d < 6.6) put(x, y, "_");
        }
      }
    });
    ring(6, s1, 1.2, false); ring(6, s2, -0.5, false);
    // 青い球
    part(() => {
      art([".xww.", "xxwwv", "wwwvv", "wwvvu", ".vuu."], 8, 7);
      const off = Math.floor(f / 6) % 5;
      [[0, 2], [1, 2], [3, 1], [3, 3]].forEach(([lx, ly]) => {
        const x = (lx + off) % 5;
        if (!((x === 0 || x === 4) && (ly === 0 || ly === 4))) put(8 + x, 7 + ly, "g");
      });
      put(9, 8, "W");
    });
    ring(6, s1, 1.2, true); ring(6, s2, -0.5, true);
    part(() => { put(10, 2, "p"); put(11, 2, "o"); });
    const k = f % 16;
    const at = Math.floor(f / 16);
    if (k < 8) spark([5, 16, 14][at], [5, 12, 3][at], k < 2 || k > 5 ? 0 : 1, "q");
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
return armillary_sphere_8bit;
},
function(){
const crystal_growing_8bit = (() => {
  // 結晶育成ビーカー　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#5c84b0", b: "#98c0e0", c: "#c8e8fa", d: "#e8f8ff", W: "#ffffff", l: "#8cd0f0", m: "#b4e4f8", u: "#142c8c", v: "#2050c8", w: "#3884f4", x: "#68c0ff", y: "#b8f0ff", o: "#8c5428", p: "#c88844", q: "#f0bc74", s: "#f4ecdc" };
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
    // ガラス容器と液
    part(() => {
      rect(4, 5, 14, 13, "c"); rect(5, 18, 12, 1, "c");
      rect(5, 5, 12, 3, "d");
      rect(5, 8, 12, 10, "m"); rect(15, 9, 2, 9, "l"); rect(5, 17, 12, 1, "l");
      rect(3, 5, 1, 1, "c"); rect(18, 5, 1, 1, "c");
    });
    // 棒と糸
    part(() => { rect(2, 3, 18, 1, "p"); rect(2, 3, 9, 1, "q"); });
    part(() => { rect(10, 2, 2, 2, "s"); });
    line(11, 4, 11, 8, "a");
    // 結晶の塊
    part(() => {
      art([
        "....x....",
        "....xw...",
        "x..xwv..w",
        "xw.xwv.wv",
        ".xwxwvwv.",
        "..xxwwv..",
        ".xwvwuvv.",
        "xw..wv.vu",
        "....v...."
      ], 7, 8);
    });
    // 順にきらめく面
    const gems = [[11, 9], [7, 11], [15, 11], [8, 14], [14, 14], [11, 12]];
    const i = Math.floor(f / 8) % 6, k = f % 8;
    const [gx, gy] = gems[i];
    put(gx, gy, "y"); put(gx, gy + 1, "y");
    spark(gx, gy, k < 2 || k > 5 ? 0 : 1, "W");
    // 気泡
    [[6, 0], [16, 16], [7, 30], [15, 40]].forEach(([x, o]) => {
      const p = ((f + o) % 48) / 48;
      const xx = x + Math.round(Math.sin(p * 12) * 0.6), yy = 16 - p * 8;
      dot(xx, yy, "W"); if (p > 0.4) dot(xx, yy + 1, "a");
    });
    put(5, 10, "W"); put(5, 11, "W"); put(5, 12, "W"); put(5, 16, "W");
    put(16, 11, "a"); put(16, 13, "a"); put(16, 15, "a");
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
return crystal_growing_8bit;
},
function(){
const cheongsam_dress_8bit = (() => {
  // チャイナドレス　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", a: "#700c28", b: "#a4122c", c: "#d01e30", d: "#ee3c3c", e: "#ff705c", m: "#96600c", y: "#e0a41c", z: "#ffd444", q: "#fff6b0", W: "#ffffff" };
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
    // 裾だけがそよぐ
    const sway = y => y > 13 ? Math.round(Math.sin(T - (y - 13) * 0.2) * (y - 13) / 6) : 0;
    const dress = [
      "....cccc....",
      "..ddcccccb..",
      ".dddccccccb.",
      "dd.dccccc.bb",
      "d..dccccb..b",
      "...dcccbb...",
      "...dcccbb...",
      "..ddccccbb..",
      "..dcccccbb..",
      "..dcccccbb..",
      "..dcccc.bb..",
      "..dccc..bb..",
      "..dccc..cb..",
      "..zzzz..zz.."
    ];
    part(() => {
      dress.forEach((row, j) => art([row], 5 + sway(6 + j), 6 + j));
    });
    // 袖口の金
    put(5, 10, "z"); put(16, 10, "y");
    // 立ち襟
    part(() => { art(["zzzz", "ceac", "ceac", "zzzz"], 9, 2); });
    // 斜めの合わせと飾り紐
    put(11, 6, "z"); put(12, 7, "z"); put(13, 8, "z"); put(14, 9, "y"); put(12, 6, "q"); put(14, 8, "q");
    // 金の牡丹刺繍
    const o = sway(16);
    art([".z.", "zmz", ".y."], 7 + o, 15);
    art([".y.", "zq.", ".z."], 8, 8);
    put(11, 13, "y"); put(10, 14, "z"); put(12, 12, "z");
    // 刺繍を走る光
    const sweep = (f % 24) + 12;
    for (const [x, y] of [[9, 8], [8, 9], [9, 9], [12, 7], [13, 8], [12, 12], [11, 13], [10, 14], [8 + o, 15], [7 + o, 16], [9 + o, 16], [8 + o, 17]]) {
      if (Math.abs(x + y - sweep) <= 1) dot(x, y, "W");
    }
    const k = f % 24;
    if (k >= 6 && k < 14) spark(8 + o, 16, k < 8 || k > 11 ? 0 : 1, "q");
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
return cheongsam_dress_8bit;
}
]);
