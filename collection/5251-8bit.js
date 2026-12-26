window.pixelBatch("5251-8bit",[
function(){
const dala_horse_8bit = (() => {
  // 赤い木彫りの馬飾り　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const hx = Math.round(Math.sin(f * TAU / N) * 0.9);
    const lit = Math.floor(f / 8) % 3;
    const R = "#d02432", L = "#ff7a62", D = "#8c1224";
    const pal = { R: R, L: L, D: D, B: "#3b7ddd", W: "#ffffff", G: "#3aa845", Y: "#ffcb3d", K: K };
    // 胴と脚
    part(() => paint([
      "..LLLLLLLL.....",
      ".LRRRRRRRRRRRR.",
      "LRRRRRRRRRRRRRR",
      "DRRRRRRRRRRRRRR",
      "DRRRRRRRRRRRRR.",
      "DRRRRRRRRRRRRR.",
      "DRRRD....DRRRR.",
      ".RRR......RRR..",
      ".YYY......YYY..",
      ".RRD......RRD.."
    ], 2, 10, pal));
    // 首と頭
    part(() => paint([
      "..RR....",
      "..RRL...",
      ".BRRRL..",
      ".WRWKRR.",
      "GRRRRRRR",
      "BRRRRYRD",
      "WRRRY...",
      "GRRY....",
      "RRRR...."
    ], 11 + hx, 2, pal));
    // 花模様の鞍
    part(() => { rect(4, 11, 8, 1, "#3b7ddd"); rect(4, 12, 8, 4, "#fff0d4"); });
    const flower = (x, y, c, hi, on) => {
      const p = on ? hi : c;
      put(x - 1, y, p); put(x + 1, y, p); put(x, y - 1, p); put(x, y + 1, p);
      put(x, y, on ? "#ffffff" : "#ffcb3d");
    };
    flower(5, 14, "#2a50a8", "#63aef5", lit === 1);
    flower(10, 14, "#23753a", "#74cf4e", lit === 2);
    flower(8, 13, "#d02432", "#ff7a62", lit === 0);
    const q = [[8, 9], [4, 10], [11, 10]][lit];
    if (f % 8 < 5) spark(q[0], q[1], 1, "#fff09a");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dala_horse_8bit;
},
function(){
const dogu_figure_8bit = (() => {
  // 遮光器の土偶　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const glow = Math.sin(ph * 2) > 0.3 ? 2 : Math.sin(ph * 2) > -0.4 ? 1 : 0;
    const bob = Math.sin(ph) > 0.5 ? -1 : 0;
    const pal = { D: "#8a4a30", C: "#b46c42", M: "#d4915a", L: "#eeb97c", K: K, g: ["#b06a1c", "#ffc23a", "#fff6b0"][glow] };
    const y = 3 + bob;
    part(() => paint([
      "....CMCCD..CCCCD..",
      "...CCCCCD..CCCCD..",
      "...CCCCC....CCCD..",
      "...MCCD......CCD..",
      "...CCCD......CCD.."
    ].map((r) => r), 2, y + 12, pal));
    part(() => paint([
      "..MMCCCCCCCCCCCD..",
      "MMMCCCCCCCCCCCCCDD",
      "MCC..CCCCCCCC..CDD",
      "MC....MCCCCD....CD",
      "CD....MCCCCD....CD",
      "......CCCCCD......"
    ], 2, y + 8, pal));
    part(() => paint([
      "......MLLMMC......",
      "....CMMMCCMMMC....",
      "...MMMMMMMCCCCC...",
      "..LLLLLMCCMLLLLL..",
      "..LMMMMLCCLMMMML..",
      "..LKKKKLCCLKKKKL..",
      "..LggggLDDLggggL..",
      "...LLLLCKKCLLLL..."
    ], 2, y, pal));
    // 縄模様が順に浮かぶ
    const wave = Math.floor(f / 6) % 4;
    [
      [[8, 9], [10, 10], [11, 10], [13, 9]],
      [[9, 12], [12, 12], [10, 13], [11, 13]],
      [[7, 16], [9, 16], [12, 16], [14, 16]],
      [[4, 9], [17, 9], [6, 14], [15, 14]]
    ].forEach((r, k) => {
      for (const [a, b] of r) put(a, y + b, k === wave ? "#ffe0a8" : "#5a2c22");
    });
    if (glow === 2) { dot(5, y + 6, "#ffffff"); dot(14, y + 6, "#ffffff"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return dogu_figure_8bit;
},
function(){
const harmonium_8bit = (() => {
  // 手漕ぎふいごのハルモニウム　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const open = 2 + 1.6 * Math.sin(ph * 2);
    const key = [0, 1, 2, 4, 3, 5, 4, 2][Math.floor(f / 6) % 8];
    const press = f % 6 < 4 ? 1 : 0;
    // ふいご
    const top = (x) => Math.round(9 - (x - 3) / 14 * (open + 2));
    for (let x = 3; x <= 17; x++) {
      for (let y = top(x); y <= 10; y++) put(x, y, (y - top(x)) % 2 ? "#a8434a" : "#5c1f2c");
      put(x, top(x), "#e6a65c");
    }
    // 本体と鍵盤
    part(() => {
      rect(2, 11, 18, 8, "#9c5230");
      rect(2, 11, 18, 1, "#e6a65c");
      rect(19, 12, 1, 7, "#733828");
      rect(3, 18, 16, 1, "#733828");
      rect(3, 19, 3, 1, "#4a2318"); rect(16, 19, 3, 1, "#4a2318");
    });
    rect(3, 12, 16, 3, "#fff0d4");
    for (let i = 0; i < 8; i++) {
      if (i === key && press) { put(4 + i * 2, 12, "#4a2318"); put(3 + i * 2, 14, "#ffcb3d"); put(4 + i * 2, 14, "#ffcb3d"); put(4 + i * 2, 13, "#ffcb3d"); }
    }
    for (const x of [4, 6, 10, 12, 14, 18]) rect(x, 12, 1, 2, K);
    rect(3, 15, 16, 1, "#ffcb3d");
    for (let x = 5; x < 18; x += 3) put(x, 17, "#cf8d1e");
    // ふいごを押す手
    const hy = top(16) - 1;
    part(() => { rect(15, hy, 3, 2, "#f4b184"); rect(18, hy, 2, 2, "#3b7ddd"); });
    // 鍵盤を弾く手
    const hx = 4 + key * 2;
    part(() => {
      rect(hx - 1, 15 + press, 3, 2, "#f4b184");
      put(hx - 1, 14 + press, "#f4b184"); put(hx + 1, 14 + press, "#ffd2a8");
      rect(hx, 17 + press, 3, 3 - press, "#3b7ddd");
    });
    // 音符
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const x = 3 + k * 4 + Math.round(Math.sin(t * TAU)), y = Math.round(5 - t * 3);
      const c = k ? "#63aef5" : "#ffcb3d";
      dot(x, y + 2, c); dot(x + 1, y + 2, c); dot(x + 1, y + 1, c); dot(x + 1, y, c); dot(x + 2, y, c);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return harmonium_8bit;
},
function(){
const ney_flute_8bit = (() => {
  // 葦笛ネイ　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(Math.sin(ph) * 0.9);
    const lit = Math.floor(f / 8) % 6;
    for (let i = 0; i <= 12; i++) {
      const x = 15 - i, y = 5 + i + bob;
      const node = i > 1 && i % 2 === 0;
      const on = node && i / 2 - 1 === lit % 5;
      put(x, y - 1, on ? "#ffffff" : node ? "#c89848" : "#fbe6a4");
      put(x, y, on ? "#fff6c0" : node ? "#6a4520" : "#e8c270");
      put(x + 1, y, on ? "#fff6c0" : node ? "#6a4520" : "#c89848");
      put(x, y + 1, on ? "#ffcb3d" : node ? "#6a4520" : "#9a6c30");
    }
    // 吹き口
    rect(15, 3 + bob, 2, 3, "#4a3a50"); put(15, 3 + bob, "#b8a4b4");
    for (const i of [5, 7, 9]) put(15 - i, 5 + i + bob, K);
    if (f % 8 < 5) spark(14 - (lit % 5 + 1) * 2, 4 + (lit % 5 + 1) * 2 + bob, 1, "#ffcb3d");
    // 息の白い筋
    for (let k = 0; k < 2; k++) {
      const t = ((f * 2 + k * 24) % 48) / 48;
      const x = 19 - t * 3, y = 2 + k * 4 + t * (2 - k * 2) + bob;
      dot(x, y, "#ffffff"); dot(x + 1, y, "#8fb8e8");
    }
    // 音の曲線
    for (let k = 0; k < 3; k++) {
      const t = ((f + k * 16) % 48) / 48;
      const col = ["#3b7ddd", "#c98cf0", "#3aa845"][k];
      const x = 8 + t * 8, y = 18 - t * 6 + k % 2;
      for (let i = 0; i < 4; i++) dot(x + i, y + [0, -1, 0, 1][(i + Math.floor(f / 4)) % 4], col);
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return ney_flute_8bit;
},
function(){
const autoharp_8bit = (() => {
  // 和音ボタンのオートハープ　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const step = f % 24;
    const bar = Math.floor(f / 24) % 2 ? 2 : 0;
    const down = step < 18 ? 1 : 0;
    const edge = (y) => y <= 4 ? 11 : Math.min(18, Math.round(11 + (y - 4) * 0.65));
    for (let y = 3; y <= 19; y++) {
      rect(2, y, edge(y) - 1, 1, y >= 19 ? "#4a2318" : "#c47a3e");
      put(2, y, "#e6a65c"); put(edge(y), y, "#733828");
    }
    rect(2, 3, 10, 1, "#e6a65c");
    // 弦
    const RAIN = ["#ff5a5a", "#ff9c32", "#ffe04a", "#6ede5a", "#4ad8e8", "#5a8cff", "#c06cf0"];
    const pickY = step < 14 ? 5 + step * 0.93 : 17 - (step - 14) * 1.2;
    for (let i = 0; i < 7; i++) {
      const y = 5 + i * 2;
      const passed = step < 14 ? pickY - y : 7;
      const ring = passed >= -0.5 && step < 22 && passed < 11;
      for (let x = 3; x < edge(y); x++) put(x, y, ring ? RAIN[(i + Math.floor(f / 2)) % 7] : "#e8ecf6");
    }
    // 和音の押し棒
    for (let k = 0; k < 3; k++) {
      const d = k === bar && down ? 1 : 0;
      const x = 4 + k * 3;
      rect(x, 4 + d, 1, 14, d ? "#2c1c34" : "#6e5880");
      put(x, 4 + d, d ? "#fff09a" : "#a08cb4");
      for (let j = 0; j < 3; j++) put(x, 8 + d + j * 4, d ? "#ffcb3d" : "#fff0d4");
    }
    // 爪を持つ手
    const py = Math.round(pickY);
    part(() => {
      put(14, py, "#ec3d3c");
      rect(15, py - 1, 3, 3, "#f4b184"); put(15, py - 1, "#ffd2a8");
      rect(18, py, 2, 3, "#3b7ddd");
    });
    if (step < 14) spark(13, py, 1, RAIN[step % 7]);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return autoharp_8bit;
},
function(){
const toy_doctor_kit_8bit = (() => {
  // お医者さんごっこセット　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 14) % 48;
    const open = t < 6 ? t / 6 : t < 38 ? 1 : t < 44 ? (44 - t) / 6 : 0;
    const hop = open >= 1 ? Math.abs(Math.sin((t - 6) * Math.PI / 16)) : 0;
    const rise = Math.round(open * 5 + hop * 1.6);
    const lidY = Math.round(9 - open * 5);
    const handle = (y) => {
      rect(8, y, 6, 1, "#ec3d3c"); put(8, y + 1, "#d02432"); put(13, y + 1, "#d02432");
    };
    if (open > 0.05) {
      part(() => {
        rect(4, lidY, 14, 3, "#f4f8ff");
        rect(5, lidY + 1, 12, 2, "#8fc4ee");
      });
      handle(lidY - 2);
    }
    if (open > 0.3) {
      const y = 13 - rise;
      part(() => {
        line(4, y - 1, 4, y + 2, "#3b7ddd"); line(9, y - 1, 9, y + 2, "#3b7ddd");
        line(4, y + 2, 6, y + 4, "#3b7ddd"); line(9, y + 2, 7, y + 4, "#3b7ddd");
        rect(6, y + 4, 2, 3, "#3b7ddd");
        put(4, y - 2, "#ec3d3c"); put(9, y - 2, "#ec3d3c");
        rect(8, y + 5, 3, 2, "#ffcb3d");
      });
      const y2 = 13 - Math.round(open * 4 + hop * 2.4);
      part(() => {
        rect(13, y2 - 2, 4, 1, "#3aa845"); rect(14, y2 - 1, 2, 2, "#74cf4e");
        rect(13, y2 + 1, 4, 6, "#ff9cc0"); rect(13, y2 + 1, 1, 6, "#ffe8f2");
        rect(14, y2 + 7, 2, 1, "#ffcb3d");
        put(15, y2 + 3, "#ffffff"); put(15, y2 + 5, "#ffffff");
      });
    }
    part(() => {
      rect(3, 13, 16, 7, "#f4f8ff");
      rect(3, 19, 16, 1, "#a9b4cc"); rect(18, 14, 1, 6, "#dce4f2");
      rect(3, 13, 16, 1, "#ffffff"); rect(4, 14, 14, 1, "#a9b4cc");
    });
    paint(["rr.rr", "rrrrr", ".rrr.", "..r.."], 9, 15, { r: "#d02432" });
    put(3, 14, "#ffcb3d"); put(18, 14, "#cf8d1e");
    if (open <= 0.05) {
      part(() => { rect(3, 10, 16, 3, "#f4f8ff"); rect(3, 10, 16, 1, "#ffffff"); });
      handle(8);
    }
    if (open >= 1 && t % 8 < 4) spark(t % 16 < 8 ? 2 : 19, 9, 1, "#ffcb3d");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return toy_doctor_kit_8bit;
},
function(){
const pond_yacht_8bit = (() => {
  // 池に浮かべる帆走玩具　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, Array.isArray(c) ? c[nx + ny < -0.55 ? 2 : nx + ny > 0.6 ? 0 : 1] : c);
      }
    }
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const tilt = Math.sin(ph * 2);
    const bob = Math.round(0.8 * Math.sin(ph * 2 + 1));
    const dx = Math.round(Math.sin(ph) * 0.9);
    ell(10.5, 17.5, 9, 2.4, "#3b7ddd");
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 24) % 48) / 48;
      const rx = 5 + t * 4;
      put(10.5 - rx + dx, 17, "#b4e0ff"); put(10.5 + rx + dx, 17, "#b4e0ff");
      put(10.5 - rx * 0.6 + dx, 19, "#63aef5"); put(10.5 + rx * 0.6 + dx, 19, "#63aef5");
    }
    const sh = (y) => dx + Math.round(tilt * (13 - y) / 9);
    // 帆と帆柱
    for (let y = 4; y <= 11; y++) {
      const w = Math.min(6, Math.round((y - 3) * 0.8));
      for (let i = 0; i < w; i++) put(12 + i + sh(y), y + bob, i === w - 1 ? "#c2cce4" : "#ffffff");
    }
    for (let y = 6; y <= 11; y++) {
      const w = Math.min(5, y - 5);
      for (let i = 0; i < w; i++) put(10 - i + sh(y), y + bob, i === w - 1 ? "#c2cce4" : "#e4ebf8");
    }
    for (let y = 3; y <= 13; y++) put(11 + sh(y), y + bob, "#9c5230");
    put(14 + sh(8), 8 + bob, "#d02432"); put(13 + sh(9), 9 + bob, "#d02432");
    put(14 + sh(9), 9 + bob, "#ff7a62"); put(15 + sh(9), 9 + bob, "#d02432"); put(14 + sh(10), 10 + bob, "#d02432");
    const w = Math.sin(ph * 4) > 0 ? 1 : 0;
    put(12 + sh(3), 3 + bob, "#ec3d3c"); put(13 + sh(3), 3 + bob, "#ec3d3c"); put(14 + sh(3), 3 + bob + w, "#ec3d3c");
    // 船体
    part(() => {
      rect(3 + dx, 13 + bob, 16, 1, "#e6a65c");
      rect(4 + dx, 14 + bob, 14, 1, "#ec3d3c");
      rect(5 + dx, 15 + bob, 12, 1, "#ffffff");
      rect(6 + dx, 16 + bob, 10, 1, "#a3162a");
    });
    // 引き紐と輪
    dot(3 + dx, 16 + bob, "#fff0d4"); dot(3, 17 + bob, "#fff0d4");
    dot(2, 17, "#ffcb3d"); dot(1, 18, "#ffcb3d"); dot(3, 18, "#ffcb3d"); dot(2, 19, "#ffcb3d");
    for (let x = 6; x <= 16; x++) {
      if (Math.sin(x * 1.1 - ph * 4) > 0) dot(x + dx, 17 + bob, "#b4e0ff");
    }
    if (f % 12 < 6) dot(19, 14 + bob, "#ffffff");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pond_yacht_8bit;
},
function(){
const bouncy_hopper_8bit = (() => {
  // ぴょんぴょん乗用バルーン馬　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, Array.isArray(c) ? c[nx + ny < -0.55 ? 2 : nx + ny > 0.6 ? 0 : 1] : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = ((f + 13) % 24) / 24;
    let h = 0, sq = 0;
    if (t < 0.14) sq = 1;
    else if (t >= 0.24) h = Math.round(2.4 * Math.sin((t - 0.24) / 0.76 * Math.PI));
    const BL = ["#2450b8", "#3078e0", "#52a4f6"];
    const y = sq - h;
    const handle = (x, yy) => { rect(x, yy, 3, 3, "#ffcb3d"); put(x, yy, "#fff09a"); put(x + 2, yy + 2, "#cf8d1e"); };
    // 奥の耳と脚
    part(() => { line(15, 7 + y, 17, 5 + y, "#2450b8"); line(16, 7 + y, 18, 5 + y, "#2450b8"); });
    part(() => handle(16, 3 + y));
    part(() => { rect(7, 16 - h, 2, 3, "#162a78"); rect(14, 16 - h, 2, 3, "#162a78"); });
    part(() => { rect(2, 10 + y, 2, 3, "#52a4f6"); put(2, 9 + y, "#52a4f6"); });
    // 丸い胴
    part(() => {
      ell(9, 13.5 + sq * 0.5 - h, 6 + sq, 4.2 - sq * 0.5, BL);
      rect(11, 10 + y, 4, 4, "#3078e0");
    });
    part(() => { rect(4 - sq, 16 - h, 3, 3, "#3078e0"); rect(10 + sq, 16 - h, 3, 3, "#3078e0"); });
    // 頭と手前の耳
    part(() => {
      ell(13.5, 9.5 + y, 3.6, 3.4, BL);
      rect(15, 10 + y, 4, 3, "#3078e0");
      rect(17, 10 + y, 2, 3, "#a8dcff");
    });
    part(() => { line(12, 7 + y, 10, 5 + y, "#52a4f6"); line(13, 7 + y, 11, 5 + y, "#52a4f6"); });
    part(() => handle(8, 3 + y));
    if (h === 0) { put(14, 8 + y, K); put(15, 9 + y, K); put(13, 9 + y, K); }
    else { rect(14, 8 + y, 2, 2, K); put(14, 8 + y, "#ffffff"); }
    put(14, 11 + y, "#ff8ab0"); put(18, 11 + y, K);
    // 鞍
    rect(6, 10 + y, 4, 2, "#d02432"); rect(6, 10 + y, 4, 1, "#ff7a62"); rect(6, 12 + y, 4, 1, "#ffcb3d");
    put(5, 13 + y, "#ffffff"); put(5, 14 + y, "#a8dcff");
    if (h === 0 && t < 0.24) {
      const d = Math.round(t * 8);
      dot(2 - d, 18, "#8a8ea8"); dot(1, 16 - d, "#8a8ea8"); dot(17 + d, 18, "#8a8ea8"); dot(19, 16 - d, "#8a8ea8");
    }
    if (h > 1) { rect(5, 19, 2, 1, "#8a8ea8"); rect(13, 19, 2, 1, "#8a8ea8"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bouncy_hopper_8bit;
},
function(){
const paper_popper_8bit = (() => {
  // 紙でっぽう　12fps・48コマ
  const S = 22, N = 48, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "string" ? c : c(x, y));
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "#ffffff");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const t = (f + 24) % 48;
    let ang, pop = 0;
    if (t < 12) ang = -0.9 - 0.15 * Math.sin(t / 12 * Math.PI);
    else if (t < 18) ang = -0.9 + (t - 11) / 7 * 1.15;
    else if (t < 38) { ang = 0.12; pop = t < 20 ? (t - 17) / 3 : 1; }
    else ang = 0.12 - (t - 37) / 11 * 1.02;
    const CA = Math.cos(ang), SA = Math.sin(ang);
    const rot = (x, y) => [15 + x * CA - y * SA, 5.6 + x * SA + y * CA];
    if (pop > 0) {
      const L = 5 + pop * 7.5;
      part(() => {
        poly([[14, 6], [10, 7 + L * 0.9], [8, 7.5 + L], [9, 6 + L * 0.65], [4, 6 + L * 0.7], [7, 5 + L * 0.4]], "#ffe680");
        line(13, 7, 9, 5 + L * 0.65, "#c8901c");
      });
    }
    part(() => {
      poly([rot(1, -0.6), rot(-12.6, 2), rot(-7.4, 8)], "#3b7ddd");
      poly([rot(1, -0.6), rot(-12.6, 2), rot(-7.6, 4)], "#63aef5");
      const a = rot(0, 0), b = rot(-11.5, 2.2), c = rot(-7.4, 7);
      line(a[0], a[1], b[0], b[1], "#b4e0ff");
      line(a[0], a[1], c[0], c[1], "#1c2f6b");
    });
    // 持つ手
    part(() => {
      rect(14, 3, 4, 4, "#f4b184"); put(14, 3, "#ffd2a8"); put(14, 7, "#f4b184"); put(17, 6, "#d98a62");
      rect(17, 2, 3, 3, "#d02432"); put(17, 2, "#ff7a62");
    });
    if (t >= 14 && t < 19) {
      for (let i = 0; i < 6; i++) {
        const a = -2.2 - i * 0.14 - (18 - t) * 0.04;
        dot(15 + Math.cos(a) * 11, 6 - Math.sin(a) * 9, "#8a8ea8");
      }
    }
    if (t >= 18 && t < 34) {
      const big = t < 26 ? 3 : 2;
      part(() => {
        line(4 - big, 16, 4 + big, 16, "#ff9c32"); line(4, 16 - big, 4, 16 + big, "#ff9c32");
        rect(3, 15, 3, 3, "#ffcb3d"); put(4, 16, "#ffffff");
      });
      const d = (t - 18) * 0.25;
      spark(13 + d, 17, 1, "#ffcb3d");
      dot(2, 11 - d * 0.6, "#ff9c32"); dot(16 + d * 0.5, 12 + d * 0.3, "#ec3d3c");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return paper_popper_8bit;
},
function(){
const windsurfing_8bit = (() => {
  // ウインドサーフィン　12fps・48コマ
  const S = 22, N = 48, K = "#251728", TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  // 輪郭をつけない光や粒
  function dot(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) put(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 手前の部品を描き、下の絵との境目に輪郭を入れる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        if (top[i]) base[i] = top[i];
        else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = K;
      }
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= S - 2; y++) {
      for (let x = 1; x <= S - 2; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = K;
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(0.9 * Math.sin(ph * 2 + 1.2));
    const lean = Math.sin(ph * 2);
    const sh = (y) => Math.round(lean * (15 - y) / 11);
    // 海
    for (let x = 2; x <= 19; x++) {
      const w = Math.sin(x * 0.9 - ph * 6) > 0 ? 1 : 0;
      rect(x, 17 + w, 1, 3 - w, "#3b7ddd");
      put(x, 17 + w, "#63aef5"); put(x, 19, "#2a50a8");
    }
    // 帆と帆柱
    const widths = [1, 3, 4, 5, 6, 6, 7, 7, 6, 5, 3];
    for (let i = 0; i < widths.length; i++) {
      const y = 3 + i;
      const c = i < 3 ? "#d02432" : i < 5 ? "#ffcb3d" : i < 8 ? "#ffffff" : i < 9 ? "#63e0d0" : "#3b7ddd";
      for (let k = 0; k < widths[i]; k++) put(12 + k + sh(y), y + bob, c);
    }
    for (let y = 2; y <= 15; y++) put(11 + sh(y), y + bob, "#8a8ea8");
    // 体を反らす選手
    part(() => {
      line(10, 14 + bob, 8, 12 + bob, "#f4b184");
      line(7, 11 + bob, 6, 9 + bob, "#2c3050"); line(8, 11 + bob, 7, 9 + bob, "#444a78");
      rect(5 + sh(8), 8 + bob, 3, 3, "#ff9c32"); put(5 + sh(8), 10 + bob, "#e06a18");
    });
    part(() => {
      rect(4 + sh(6), 5 + bob, 3, 3, "#ffd2a8");
      rect(3 + sh(5), 4 + bob, 4, 2, "#9c5230"); put(3 + sh(6), 6 + bob, "#733828");
      put(6 + sh(6), 6 + bob, K);
    });
    line(8 + sh(10), 10 + bob, 18 + sh(10), 10 + bob, "#3c3a52");
    line(7 + sh(9), 9 + bob, 10 + sh(10), 10 + bob, "#f4b184");
    // 板
    part(() => {
      rect(4, 15 + bob, 15, 1, "#ffffff"); put(19, 14 + bob, "#ffffff"); put(3, 15 + bob, "#ffffff");
      rect(5, 16 + bob, 13, 1, "#d02432");
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f * 2 + k * 16) % 48) / 48;
      const x = 6 - t * 4;
      dot(x, 17 + k * 2, "#ffffff"); dot(x + 1, 17 + k * 2, "#ffffff"); dot(x + 2, 17 + k * 2, "#b4e0ff");
    }
    for (let k = 0; k < 3; k++) {
      const t = ((f * 3 + k * 8) % 24) / 24;
      dot(18 + t * 2, 15 - Math.sin(t * Math.PI) * (2 + k), "#b4e0ff");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return windsurfing_8bit;
}
]);
