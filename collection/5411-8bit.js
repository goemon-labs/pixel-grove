window.pixelBatch("5411-8bit",[
function(){
const rotary_evaporator_8bit = (() => {
  // ロータリーエバポレーター　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t, ph) {
    const glass = "#d4f0fc";
    // 支柱
    rect(10, 8, 1, 11, "#eef4ff"); rect(11, 8, 1, 11, "#7c8aaa");
    rect(10, 19, 5, 1, "#a8bcd8");
    // 蒸気の首
    part(() => { line(6, 10, 10, 6, glass); line(7, 10, 11, 6, "#7ab0d4"); });
    // 回る丸底フラスコ
    part(() => {
      disc(5.5, 11.5, 3.6, 3.6, glass);
      for (let x = 2; x <= 9; x++) {
        const top = 11.5 + (x - 5.5) * 0.2 + Math.sin(ph * 3 + x * 0.6) * 0.7;
        for (let y = Math.round(top); y <= 15; y++) if ((x - 5.5) ** 2 + (y - 11.5) ** 2 <= 13) put(x, y, y > 13 ? "#d87818" : "#ffac30");
      }
      const k = Math.floor(f / 3) % 4;
      put(4 + k, 13, "#ffe490");
      put(4, 9, "#ffffff"); put(3, 10, "#ffffff");
    });
    // 湯浴
    part(() => {
      rect(2, 15, 8, 5, "#8fa0bc"); rect(2, 16, 8, 1, "#d8e4f4");
      rect(2, 15, 8, 1, "#4aa8e8");
      for (let x = 2; x < 10; x++) if ((x + Math.floor(f / 3)) % 5 < 1) put(x, 15, "#c4ecff");
      rect(3, 18, 3, 1, "#ff6a3a"); put(8, 18, "#ffcb3d");
    });
    // モーター
    part(() => { rect(9, 4, 4, 4, "#6c80a6"); rect(9, 4, 4, 1, "#a8bcd8"); rect(10, 5, 2, 1, "#58e878"); });
    // 螺旋の冷却管
    part(() => {
      line(13, 6, 14, 6, glass);
      rect(15, 2, 4, 10, "#eafaff"); rect(18, 2, 1, 10, "#b8e0f4");
      for (let y = 3; y <= 10; y++) {
        const a = y * 1.4 - ph * 4;
        const x = 16.5 + Math.sin(a) * 1.5;
        put(x, y, Math.cos(a) > 0 ? "#2a78c4" : "#6cb0e4");
      }
    });
    // 受け瓶
    part(() => {
      rect(16, 13, 2, 2, glass);
      disc(16.5, 17, 3, 2.8, glass);
      const lv = 17 - Math.round(Math.max(0, Math.sin(ph)));
      disc(16.5, 17, 3, 2.8, (x, y) => (y >= lv ? (y === lv ? "#c4ecff" : "#4aa8e8") : glass));
      put(15, 16, "#ffffff");
    });
    // 蒸気の泡と雫
    for (let k = 0; k < 2; k++) {
      const q = (t * 3 + k / 2) % 1;
      dot(6 + q * 5, 10 - q * 5, "#ffffff");
    }
    const d = (f % 16) / 16;
    dot(17, 12 + d * d * 5, "#1c6cc4");
    dot(17, 11 + d * d * 5, "#6cc0ff");
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return rotary_evaporator_8bit;
},
function(){
const gel_electrophoresis_8bit = (() => {
  // 電気泳動のゲル槽　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t, ph) {
    // 槽
    part(() => {
      for (let y = 7; y <= 17; y++) {
        const w = Math.floor((17 - y) / 5);
        rect(2 + w, y, 18 - w * 2, 1, "#c4d8ec");
        if (y > 7) rect(3 + w, y, 16 - w * 2, 1, "#4ab0e8");
      }
      rect(2, 18, 18, 1, "#dcecfc"); rect(2, 19, 18, 1, "#8fa8cc");
    });
    // ゲル板
    rect(5, 9, 12, 8, "#bce8f8"); rect(4, 13, 1, 4, "#bce8f8"); rect(17, 13, 1, 4, "#bce8f8");
    rect(4, 17, 14, 1, "#6cb4d8");
    // 泳ぐ色の帯
    const cols = ["#f0407c", "#8a4ae0", "#2a9a54", "#f07818"];
    for (let k = 0; k < 4; k++) {
      const x = 5 + k * 3;
      rect(x, 9, 2, 1, "#2c4a70");
      const phase = [0, 0.37, 0.16, 0.55][k];
      for (let j = 0; j < 2; j++) {
        const q = (t + phase + j / 2) % 1;
        rect(x, 11 + Math.floor(q * 6), 2, 1, cols[k]);
      }
    }
    dot(3 + (f % 48) / 3, 18, "#ffffff");
    // 電極と電線
    part(() => { rect(3, 5, 4, 3, "#3a3a54"); rect(3, 5, 4, 1, "#7c7c9c"); });
    part(() => { rect(15, 5, 4, 3, "#d8202c"); rect(15, 5, 4, 1, "#ff7a70"); });
    for (const q of [[4, 4], [4, 3], [5, 2], [6, 2], [7, 2], [8, 3], [8, 4], [8, 5], [8, 6]]) dot(q[0], q[1], "#5c5c7c");
    for (const q of [[17, 4], [17, 3], [16, 2], [15, 2], [14, 2], [13, 3], [13, 4], [13, 5], [13, 6]]) dot(q[0], q[1], "#ff4a48");
    if (f % 12 < 6) { dot(11, 4, "#ffcb3d"); dot(10, 5, "#ffe466"); dot(11, 5, "#ffe466"); dot(10, 6, "#ffcb3d"); }
    // 泡
    for (let k = 0; k < 2; k++) {
      const q = (t * 2 + k / 2) % 1;
      dot(3, 16 - q * 6, "#ffffff");
      dot(18, 14 - q * 5, "#ffffff");
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return gel_electrophoresis_8bit;
},
function(){
const polarizer_rainbow_8bit = (() => {
  // 偏光板の虹模様　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t) {
    const a = (f / N) * Math.PI / 2;
    const dark = (1 - Math.cos(4 * a)) / 2;
    const hues = ["#f0384c", "#ff8c20", "#ffe030", "#40d058", "#28c0e8", "#3864e8", "#a048e0", "#f060b0"];
    const dim = ["#8a1c38", "#94501c", "#8c7a1c", "#1c7440", "#186c8c", "#203a8c", "#5c2484", "#8c2c68"];
    const hue = (x, y) => (((Math.floor((x - y) * 0.6 + (x + y - 21) * 0.12 + t * 8) % 8) + 8) % 8);
    // 下の偏光板
    part(() => {
      rect(3, 3, 16, 16, "#8c96b0");
      rect(3, 3, 16, 1, "#c4cce0"); rect(3, 3, 1, 16, "#c4cce0");
      rect(3, 18, 16, 1, "#4a5470"); rect(18, 3, 1, 16, "#4a5470");
    });
    // 透明定規の虹縞
    const ruler = (x, y) => x >= 2 && x <= 19 && y >= 2 && y <= 19 && Math.abs((x - 10.5) * 0.7 + (y - 10.5) * 0.72) <= 3.2 && Math.abs((x - 10.5) * 0.72 - (y - 10.5) * 0.7) <= 10.5;
    part(() => {
      for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) if (ruler(x, y)) put(x, y, hues[hue(x, y)]);
    });
    // 上の偏光板（回転して暗くなる）
    const c = Math.cos(a), s = Math.sin(a);
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      const dx = x - 10.5, dy = y - 10.5;
      const u = Math.max(Math.abs(dx * c + dy * s), Math.abs(-dx * s + dy * c));
      if (u > 6.2) continue;
      if (u > 5.2) { put(x, y, "#2c3450"); continue; }
      const on = dark > 0.66 ? (x + y) % 4 !== 0 : dark > 0.33 ? (x + y) % 2 === 0 : false;
      if (ruler(x, y)) { if (on) put(x, y, dim[hue(x, y)]); }
      else if (on) put(x, y, dark > 0.5 ? "#2c3450" : "#66708c");
    }
    if (dark < 0.3) { line(7, 9, 9, 7, "#eef4ff"); }
    if (f % 24 < 5) spark(16, 5, [0, 1, 2, 1, 0][f % 24]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return polarizer_rainbow_8bit;
},
function(){
const spot_the_difference_8bit = (() => {
  // 間違い探しの二枚絵　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, P[row[i]]);
    });
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  const P = { r: "#e0383c", R: "#ff8070", w: "#ffe4b8", d: "#8a4a24", b: "#3a8ae0", g: "#2f8a3c", G: "#80d058", t: "#8a4a24", y: "#ffcb3d", Y: "#fff6c0", c: "#ffffff" };

  function scene(f) {
    const flash = f >= 30 && f < 42 && (f - 30) % 6 < 3;
    const card = (y, second) => {
      part(() => {
        rect(2, y, 18, 8, flash ? "#fff09a" : "#f4e4c0");
        rect(3, y + 1, 16, 6, "#8cd4fc");
        rect(3, y + 6, 16, 1, "#6cc444");
      });
      art(["..Rr..", ".Rrrr.", "rrrrrr", ".wwbw.", ".dwww."], 4, y + 1);
      art([".GGg.", "Ggggg", ".ggg.", "..t..", "..t.."], 10, y + 1);
      if (!second) art(["Yy", "yy"], 16, y + 2);
      else art([".cc", "ccc"], 15, y + 2);
    };
    card(2, false);
    card(12, true);
    // 赤い丸が順に描かれる
    const ring = [[0, -2], [1, -2], [2, -1], [2, 0], [2, 1], [1, 2], [0, 2], [-1, 1], [-1, 0], [-1, -1]];
    const circle = (cx, cy, q) => {
      const n = f >= 45 ? 0 : Math.round(ring.length * Math.min(1, Math.max(0, q)));
      for (let k = 0; k < n; k++) dot(cx + ring[k][0], cy + ring[k][1], "#f0142c");
    };
    circle(16, 5, (f - 4) / 10);
    circle(16, 15, (f - 16) / 10);
    if (f >= 30 && f < 42) {
      const s = [0, 1, 2, 1, 0, 0][(f - 30) % 6];
      spark(3, 3, s); spark(18, 8, s); spark(3, 13, s); spark(18, 18, s);
    }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return spot_the_difference_8bit;
},
function(){
const bread_eating_race_8bit = (() => {
  // パン食い競走　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const jump = f >= 10 && f < 34 ? Math.sin((f - 10) / 24 * Math.PI) : 0;
    const hit = f >= 22 ? f - 22 : f + 26;
    const sw = Math.sin(hit * TAU / 24) * 1.4 * Math.max(0, 1 - hit / 44);
    const bounce = Math.sin(hit * TAU / 8) * Math.max(0, 1 - hit / 26);
    // 地面と紐
    part(() => { rect(2, 19, 18, 1, "#d89c58"); });
    part(() => { rect(2, 2, 1, 16, "#b8703c"); rect(19, 2, 1, 16, "#b8703c"); put(2, 2, "#e0383c"); put(19, 2, "#e0383c"); });
    const ry = (x) => Math.round(2 + Math.sin((x - 2) / 17 * Math.PI) * (1.4 + bounce * 0.8));
    for (let x = 3; x <= 18; x++) dot(x, ry(x), "#c89a5c");
    // あんパン
    const bun = (x, y) => {
      x = Math.round(x); y = Math.round(y);
      for (let j = ry(x + 2) + 1; j < y; j++) dot(x + 2, j, "#c89a5c");
      part(() => {
        rect(x + 1, y, 4, 1, "#ffd484");
        rect(x, y + 1, 6, 3, "#dc8c30"); rect(x + 1, y + 4, 4, 1, "#b86420");
        rect(x + 1, y + 1, 2, 1, "#ffd484"); put(x + 3, y + 2, "#5a2c10"); put(x + 4, y + 1, "#5a2c10");
      });
    };
    // 走者
    const dy = -Math.round(jump * 4), air = dy < 0;
    part(() => {
      if (air) {
        line(6, 16 + dy, 4, 18 + dy, "#f4ac84"); line(8, 16 + dy, 10, 18 + dy, "#f4ac84");
        put(4, 19 + dy, "#e0383c"); put(10, 19 + dy, "#e0383c");
      } else {
        put(6, 17, "#f4ac84"); put(9, 17, "#f4ac84");
        rect(5, 18, 2, 1, "#e0383c"); rect(9, 18, 2, 1, "#e0383c");
      }
      rect(6, 14 + dy, 4, 2, "#f0f4ff"); rect(6, 16 + dy, 4, 1, "#2a5ac8"); rect(7, 14 + dy, 2, 1, "#e0383c");
      line(5, 14 + dy, 4, air ? 13 + dy : 16, "#f4ac84");
      line(10, 14 + dy, 11, air ? 13 + dy : 16, "#f4ac84");
    });
    part(() => {
      rect(5, 8 + dy, 6, 5, "#f8bc94");
      rect(5, 7 + dy, 5, 2, "#4a2c24"); rect(4, 8 + dy, 2, 3, "#4a2c24");
      rect(5, 9 + dy, 6, 1, "#e0383c");
      put(8, 10 + dy, K); put(10, 10 + dy, K); put(8, 11 + dy, "#ff8888");
      if (air || f >= 34) rect(9, 12 + dy, 2, 1, "#8a1c2c");
    });
    bun(12 + sw * 1.4, 7 + bounce);
    if (!air && f < 10) { dot(3, 17 - (f % 3 === 0 ? 1 : 0), "#c8a070"); dot(4, 16, "#c8a070"); }
    if (f >= 20 && f < 28) spark(11, 7, [1, 1, 2, 2, 2, 1, 0, 0][f - 20]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return bread_eating_race_8bit;
},
function(){
const catan_like_tiles_8bit = (() => {
  // 六角タイルの開拓盤　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }

  function scene(f) {
    const tiles = [[5, 2, 1], [11, 2, 0], [2, 7, 0], [8, 7, 2], [14, 7, 1], [5, 12, 1], [11, 12, 0]];
    const rows = [[2, 3], [1, 4], [0, 5], [0, 5], [1, 4], [2, 3]];
    const base = ["#3c9a44", "#f0c434", "#9aa0b4"];
    const order = [3, 0, 4, 5, 1, 6, 2];
    const lit = order[Math.floor(f / 48 * 7) % 7];
    // 敷き詰めた盤
    for (const [x, y] of tiles) rows.forEach((r, j) => rect(x + r[0] - 1, y + j, r[1] - r[0] + 3, 1, "#e8d0a0"));
    tiles.forEach((tl, i) => {
      const [x, y, k] = tl;
      rows.forEach((r, j) => rect(x + r[0], y + j, r[1] - r[0] + 1, 1, i === lit && f % 6 < 3 ? "#fff09a" : base[k]));
      if (k === 0) { rect(x + 2, y + 1, 2, 1, "#14522c"); rect(x + 1, y + 2, 4, 2, "#14522c"); rect(x + 2, y + 4, 2, 1, "#8a4a24"); }
      else if (k === 1) { rect(x + 1, y + 1, 1, 4, "#c88a14"); rect(x + 3, y + 1, 1, 4, "#c88a14"); }
      else { rect(x + 2, y + 1, 2, 1, "#ffffff"); rect(x + 1, y + 2, 4, 1, "#5c6078"); rect(x + 1, y + 3, 4, 1, "#5c6078"); }
    });
    // 家の駒
    const house = (x, y, c, d) => {
      put(x, y - 1, d); rect(x - 1, y, 3, 1, d); rect(x - 1, y + 1, 3, 1, c);
    };
    house(8, 8, "#ff8070", "#c4142c");
    house(14, 13, "#ffffff", "#2a5ad8");
    // 賽
    const rolling = f < 14;
    const dx = rolling ? -Math.round(Math.sin(f / 14 * Math.PI)) : 0;
    const dy = rolling ? -Math.round(Math.abs(Math.sin(f / 14 * Math.PI * 2)) * 2) : 0;
    const n = rolling ? (Math.floor(f / 2) % 6) + 1 : 5;
    part(() => {
      const x = 15 + dx, y = 15 + dy;
      rect(x, y, 5, 5, "#fff8e8");
      rect(x, y + 4, 5, 1, "#e8dcc0");
      const pips = [[], [[2, 2]], [[1, 1], [3, 3]], [[1, 1], [2, 2], [3, 3]], [[1, 1], [3, 1], [1, 3], [3, 3]], [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]], [[1, 0], [3, 0], [1, 2], [3, 2], [1, 4], [3, 4]]][n];
      for (const p of pips) put(x + p[0], y + p[1], "#c8142c");
    });
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    return canvas;
  };
})();
return catan_like_tiles_8bit;
},
function(){
const thread_window_game_8bit = (() => {
  // ゴム跳び遊び　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t, ph) {
    const jump = Math.abs(Math.sin(ph * 2));
    const dy = -Math.round(jump * 3);
    const cross = Math.floor(f / 12) % 2;
    // 地面
    rect(2, 19, 18, 1, "#d89c58");
    // 両端の二人（腰から下）
    const side = (x, shirt, pants) => part(() => {
      rect(x, 8, 3, 3, shirt); rect(x, 11, 3, 3, pants);
      put(x, 14, "#f4ac84"); put(x, 15, "#f4ac84"); put(x, 16, "#f4ac84"); put(x, 17, "#f4ac84");
      put(x + 2, 14, "#f4ac84"); put(x + 2, 15, "#f4ac84"); put(x + 2, 16, "#f4ac84"); put(x + 2, 17, "#f4ac84");
      rect(x, 18, 3, 1, "#e0383c");
    });
    side(2, "#48ac44", "#2c4478");
    side(17, "#f0a020", "#a3162a");
    // 中央で跳ぶ子
    const y = 6 + dy;
    part(() => {
      rect(9, y + 6, 4, 3, "#f0609a");
      rect(9, y + 9, 4, 1, "#3a7cc4");
      put(9, y + 10, "#f4ac84"); put(12, y + 10, "#f4ac84");
      put(9, y + 11, "#e0383c"); put(12, y + 11, "#e0383c");
    });
    part(() => {
      rect(9, y + 1, 4, 4, "#ffc8a0");
      rect(9, y, 4, 2, "#4a2c24"); rect(8, y + 1, 1, 3, "#4a2c24"); rect(13, y + 1, 1, 3, "#4a2c24");
      put(9, y + 3, K); put(12, y + 3, K); rect(10, y + 4, 2, 1, "#a3342c");
    });
    // 足に絡む長いゴム
    const footY = 17 + dy;
    const band = (pts, c) => {
      for (let i = 0; i < 3; i++) {
        const [a, b] = [pts[i], pts[i + 1]];
        const n = Math.max(1, Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]));
        for (let k = 0; k <= n; k++) dot(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n, c);
      }
    };
    band([[4, 16], [9, footY - (cross ? 2 : 0)], [12, footY + (cross ? 1 : 0)], [17, 16]], "#d850c0");
    band([[4, 17], [9, footY + 1 - (cross ? 0 : 1)], [12, footY + 1 - (cross ? 2 : 0)], [17, 17]], "#ffd420");
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return thread_window_game_8bit;
},
function(){
const meat_slicer_8bit = (() => {
  // 電動ハムスライサー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    const u = (f % 24) / 24;
    const cx = Math.round((1 - Math.cos(u * TAU)));
    // 本体
    part(() => {
      rect(2, 15, 9, 4, "#a8b6d0"); rect(2, 15, 9, 1, "#e4eefc"); rect(2, 18, 9, 1, "#5c6a86");
      rect(3, 19, 2, 1, "#2c3654"); rect(8, 19, 2, 1, "#2c3654");
      put(4, 16, "#ff7a70"); put(4, 17, "#d8202c"); rect(6, 17, 3, 1, "#7888ac");
    });
    // 丸刃
    part(() => {
      disc(7.5, 8.5, 5.6, 5.6, (x, y, nx, ny) => (nx * nx + ny * ny > 0.66 ? "#7c8aaa" : nx + ny < -0.3 ? "#ffffff" : "#d4dff0"));
      rect(7, 8, 2, 2, "#4a5474"); put(7, 8, "#b8c6de");
      for (let k = 0; k < 3; k++) {
        const a = ph * 6 + k * TAU / 3;
        put(7.5 + Math.cos(a) * 3, 8.5 + Math.sin(a) * 3, "#ffffff");
      }
    });
    // 滑り台と肉
    part(() => {
      rect(11 + cx, 12, 6, 2, "#8fa0bc"); rect(11 + cx, 12, 6, 1, "#d8e4f4");
      rect(17, 8, 1, 6, "#8fa0bc"); rect(13, 14, 2, 1, "#4a5474");
    });
    part(() => {
      rect(11 + cx, 6, 5, 6, "#e8707c"); rect(11 + cx, 6, 5, 1, "#ffe0c8");
      put(12 + cx, 8, "#fff0e4"); put(13 + cx, 8, "#fff0e4"); put(14 + cx, 10, "#fff0e4"); rect(11 + cx, 11, 5, 1, "#a83848");
    });
    part(() => { rect(16 + cx, 4, 3, 3, "#3a3a54"); put(16 + cx, 4, "#7c7c9c"); });
    // 切り落とし皿
    part(() => {
      rect(11, 18, 9, 2, "#f4f8ff"); rect(12, 19, 7, 1, "#c8d4ec");
      rect(13, 17, 6, 2, "#ffb0b0"); rect(14, 17, 3, 1, "#fff0ec"); rect(13, 18, 6, 1, "#f07884");
    });
    // ひらりと重なる一枚
    const q = Math.min(1, u / 0.75);
    if (u < 0.75) {
      const h = Math.abs(Math.cos(q * Math.PI * 1.5)) > 0.5 ? 2 : 1;
      const x = Math.round(11 + q * 3 + Math.sin(q * TAU)), y = Math.round(13 + q * q * 3);
      part(() => { rect(x, y, 5, h, "#ffb0b0"); put(x + 2, y, "#fff0ec"); put(x, y + h - 1, "#f07884"); });
    } else part(() => { rect(13, 16, 6, 1, "#ffb0b0"); rect(15, 16, 2, 1, "#fff0ec"); });
    if (f % 24 >= 8 && f % 24 < 14) spark(11, 5, [0, 1, 2, 2, 1, 0][f % 24 - 8]);
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return meat_slicer_8bit;
},
function(){
const companion_robot_home_8bit = (() => {
  // 家庭の会話ロボット　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f, t, ph) {
    const tilt = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 30 ? 1 : f < 38 ? 1 - (f - 30) / 8 : 0;
    const bob = Math.round(Math.max(0, Math.sin(ph * 2)));
    const lean = Math.round(tilt);
    const sh = (y) => (y < 9 ? lean : y < 14 ? Math.round(tilt * 0.6) : 0);
    const R = (x, y, w, h, c) => { for (let j = 0; j < h; j++) rect(x + sh(y + j), y + j + bob, w, 1, c); };
    // 台
    rect(7, 19, 8, 1, "#7c8aaa");
    // 胴体
    part(() => {
      const rows = [[8, 13], [6, 15], [5, 16], [5, 16], [4, 17], [4, 17], [4, 17], [4, 17], [5, 16], [5, 16], [5, 16], [6, 15], [8, 13]];
      rows.forEach((r, j) => {
        R(r[0], 5 + j, r[1] - r[0] + 1, 1, "#e4ecfc");
        R(r[1] - 1, 5 + j, 2, 1, "#b8c8e4");
        if (j < 5) R(r[0], 5 + j, 2, 1, "#ffffff");
      });
    });
    // 画面の顔
    R(7, 7, 8, 1, "#141c3c"); R(6, 8, 10, 5, "#141c3c"); R(7, 13, 8, 1, "#46567a");
    const blink = (f >= 20 && f < 23) || (f >= 42 && f < 44);
    for (const x of [8, 12]) {
      if (blink) R(x, 10, 2, 1, "#60f0ff");
      else { R(x, 9, 2, 3, "#30d8ff"); R(x, 9, 1, 1, "#ffffff"); }
    }
    R(6, 12, 2, 1, "#ff6a9a"); R(14, 12, 2, 1, "#ff6a9a");
    R(10, 12, 2, 1, "#60f0ff");
    R(10, 15, 2, 2, "#1c94e8"); R(10, 15, 1, 1, "#c4f8ff");
    // 丸い手
    const wave = Math.round(tilt * 3);
    const hand = (x, y) => part(() => {
      rect(x, y, 2, 3, "#e4ecfc"); put(x, y, "#ffffff"); put(x + 1, y + 2, "#8c9cc0");
    });
    hand(2, 14 + bob);
    hand(18, 14 + bob - wave);
    // 青く灯る頭の輪
    const glow = 0.5 + 0.5 * Math.sin(ph * 2);
    part(() => {
      rect(8 + lean, 2, 6, 1, "#b4f4ff");
      put(7 + lean, 3, "#40d0ff"); put(14 + lean, 3, "#40d0ff");
      rect(8 + lean, 3, 6, 1, glow > 0.5 ? "#40d0ff" : "#1c94e8");
      rect(10 + lean, 3, 2, 1, K);
    });
    if (glow > 0.6) { dot(4, 3, "#6ce0ff"); dot(18, 3, "#6ce0ff"); dot(5, 1, "#6ce0ff"); dot(17, 1, "#6ce0ff"); }
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return companion_robot_home_8bit;
},
function(){
const nail_dryer_8bit = (() => {
  // ネイル硬化ライト　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を持つ部品として重ねる
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (layer[i]) base[i] = layer[i];
        else if (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S]) base[i] = K;
      }
    }
    g = base;
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c = "#ffe466") {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f, t, ph) {
    const pulse = 0.5 + 0.5 * Math.sin(ph * 3);
    const dome = (x0, x1, y0, c) => {
      for (let y = y0; y <= 16; y++) {
        const w = [4, 2, 1, 0][Math.min(3, y - y0)];
        rect(x0 + w, y, x1 - x0 + 1 - w * 2, 1, c);
      }
    };
    // 白いアーチ
    part(() => {
      dome(2, 19, 2, "#eef2fc");
      rect(6, 2, 7, 1, "#ffffff"); rect(2, 6, 1, 11, "#ffffff");
      rect(19, 6, 1, 11, "#98a8c8"); rect(18, 5, 1, 12, "#c8d4ec");
    });
    dome(4, 17, 5, "#6a28a8");
    dome(6, 15, 8, pulse > 0.33 ? "#8c3cd8" : "#7a32c0");
    dome(8, 13, 11, pulse > 0.66 ? "#c474ff" : "#a454ec");
    for (const p of [[5, 9], [7, 7], [10, 6], [13, 7], [16, 9]]) {
      put(p[0], p[1], "#ffffff"); put(p[0] + 1, p[1], "#f0d0ff");
      if (pulse > 0.4) dot(p[0], p[1] + 2, "#d8a0ff");
    }
    // 台
    part(() => {
      rect(2, 17, 18, 3, "#eef2fc"); rect(2, 19, 18, 1, "#98a8c8");
      put(3, 18, "#40d0ff"); rect(15, 18, 4, 1, "#3a2458"); rect(15, 18, 1 + Math.floor(t * 4), 1, "#60f0a0");
    });
    // 手と爪
    const inY = Math.round(Math.max(0, f < 8 ? 1 - f / 8 : f >= 42 ? (f - 42) / 6 : 0) * 2);
    const set = f >= 24;
    part(() => {
      rect(7, 16 + inY, 10, 2, "#f8bc94"); rect(8, 18 + inY, 8, 2 - inY, "#e89c78");
      rect(7, 11 + inY, 2, 5, "#f8bc94"); rect(10, 9 + inY, 2, 7, "#ffd8b8");
      rect(13, 9 + inY, 2, 7, "#f8bc94"); rect(16, 12 + inY, 2, 5, "#e89c78");
    });
    const nails = [[7, 11], [10, 9], [13, 9], [16, 12]];
    nails.forEach((p, i) => {
      rect(p[0], p[1] + inY, 2, 2, set ? "#f0206c" : "#e8609c");
      put(p[0], p[1] + inY, set ? "#ffffff" : "#ffb0d0");
      const s = f - 24 - i * 3;
      if (s >= 0 && s < 6) spark(p[0], p[1] + inY, [0, 1, 2, 2, 1, 0][s]);
    });
  }

  function paint(x, y, c) {
    ctx.fillStyle = c;
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N, f * TAU / N);
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        if (g[i]) paint(x, y, g[i]);
        else if (g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) paint(x, y, K);
      }
    }
    for (const [x, y, c] of post) if (x > 0 && y > 0 && x < S - 1 && y < S - 1) paint(x, y, c);
    return canvas;
  };
})();
return nail_dryer_8bit;
}
]);
