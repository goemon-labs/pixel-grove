window.pixelBatch("4081-8bit",[
function(){
const water_ring_game_8bit = (() => {
  // ウォーターリングゲーム　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#1c5f8f", g: "#2f8fc4", h: "#59bfe4", i: "#9be2f4", j: "#cdf4fb", w: "#ffffff", o: "#ffcb3d", n: "#cf8d1e", p: "#fff09a", c: "#d02432", d: "#ec3d3c", e: "#ff7a5c", b: "#a3162a", q: "#3aa655", r: "#8fe06a", s: "#8b4fc0", t: "#c794ee" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = f / N;
    for (let y = 2; y <= 19; y++) for (let x = 4; x <= 17; x++) {
      if ((y === 2 || y === 19) && (x === 4 || x === 17)) continue;
      put(x, y, x === 4 || y === 2 ? "i" : x === 17 || y === 19 ? "f" : y > 14 ? "g" : "h");
    }
    box(5, 3, 12, 11, (x, y) => y < 4 ? "w" : y < 8 ? "j" : y < 11 ? "i" : "h");
    for (let x = 5; x <= 16; x++) put(x, 14, "f");
    // 二本の棒
    for (const x of [8, 13]) { box(x, 8, 1, 5, "n"); put(x, 8, "p"); box(x - 1, 13, 3, 1, "o"); }
    // 漂う色の輪
    const lift = t < 0.08 ? 0 : t < 0.36 ? Math.sin((t - 0.08) / 0.28 * Math.PI / 2) : 0.5 + 0.5 * Math.cos((t - 0.36) / 0.64 * Math.PI);
    const rings = [["c", 6, 12, 7, 0], ["q", 14, 12, 6, 3.1], ["o", 10, 12, 8, 1.7], ["s", 11, 10, 6, 4.4]];
    for (const [c, x0, y0, h, p0] of rings) {
      const x = Math.round(x0 + Math.sin(t * Math.PI * 4 + p0) * (0.3 + lift));
      const y = Math.round(y0 - h * lift);
      put(x - 1, y, c); put(x, y - 1, c); put(x + 1, y, c); put(x, y + 1, c);
    }
    // 泡
    if (t > 0.04 && t < 0.6) {
      const u = (t - 0.04) / 0.56;
      for (let k = 0; k < 5; k++) fx(10.5 + (k - 2) * (1 + u * 1.5), 12 - u * (4 + (k * 3) % 6), "w");
    }
    fx(6, 7, "w"); fx(6, 6, "w"); fx(7, 5, "w");
    // 下のボタン
    const down = t > 0.02 && t < 0.18 ? 1 : 0;
    box(8, 18, 6, 1, "f");
    paint(down ? [".dddc.", "dwddcb"] : [".dwdc.", "ddddcb", "ccccbb"], 8, down ? 16 : 15);
    put(6, 17, "o"); put(15, 17, "o");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return water_ring_game_8bit;
},
function(){
const senbon_torii_path_8bit = (() => {
  // 千本鳥居の小道　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#10291f", g: "#1d4a30", h: "#2f6e3c", i: "#52984a", j: "#8cc25e", p: "#fff09a", q: "#4b4f60", r: "#6e7386", s: "#9599a8", t: "#c2c4cc", x: "#ff7a2e", y: "#c23a12", d: "#ec3d3c", c: "#d02432", o: "#ffcb3d", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    box(2, 2, 18, 18, (x, y) => (x === 2 || x === 19) && (y === 2 || y === 19) ? "" : (x * 7 + y * 3) % 11 < 3 ? "h" : (x + y * 5) % 7 < 3 ? "g" : "f");
    // 奥の明かり
    const glow = Math.sin(ph * 2) > 0;
    box(9, 8, 4, 5, glow ? "j" : "i");
    box(10, 9, 2, 3, "p");
    // 石畳の参道
    for (let y = 12; y <= 19; y++) {
      const w = 1 + Math.floor((y - 12) * 0.85);
      for (let x = 11 - w; x <= 10 + w; x++) put(x, y, y === 14 || y === 17 ? "q" : x > 11 ? "r" : y % 2 ? "s" : "t");
    }
    // 鳥居（奥から手前へ）
    box(8, 8, 6, 1, "x"); box(9, 9, 1, 4, "y"); box(12, 9, 1, 4, "y");
    box(6, 6, 10, 1, "x"); box(7, 8, 8, 1, "y");
    box(7, 7, 1, 8, "d"); box(14, 7, 1, 8, "y");
    box(3, 3, 16, 1, "K"); box(4, 4, 14, 1, "x"); box(5, 6, 1, 1, "c");
    box(4, 6, 2, 1, "c"); box(16, 6, 2, 1, "c"); box(10, 5, 2, 1, "d");
    box(4, 5, 2, 13, "d"); box(16, 5, 2, 13, "c");
    box(4, 5, 1, 13, "x"); box(17, 5, 1, 13, "y");
    box(4, 18, 2, 2, "K"); box(16, 18, 2, 2, "K");
    // 木漏れ日の粒
    for (let k = 0; k < 6; k++) {
      const u = (f / N + k * 0.167) % 1;
      if (Math.sin(u * Math.PI) > 0.4) fx(3 + (k * 7) % 16, 3 + (k * 5) % 11 + u * 4, u > 0.35 && u < 0.65 ? "w" : "p");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return senbon_torii_path_8bit;
},
function(){
const sky_lantern_night_8bit = (() => {
  // 天灯の夜空　12fps・60コマ
  const S = 22, N = 60;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#141a40", g: "#1f2a5c", h: "#2f3f7c", i: "#48589a", j: "#0d1028", q: "#7d2f1a", r: "#d8561c", s: "#ff8f26", t: "#ffc24a", u: "#ffe58a", y: "#8fa0d8", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N;
    const inPanel = (x, y) => x >= 2 && x <= 19 && y >= 2 && y <= 19 && !((x === 2 || x === 19) && (y === 2 || y === 19));
    box(2, 2, 18, 18, (x, y) => !inPanel(x, y) ? "" : y < 7 ? "f" : y < 12 ? "g" : y < 16 ? "h" : "i");
    for (let k = 0; k < 8; k++) {
      const x = 3 + (k * 7) % 16, y = 3 + (k * 5) % 11;
      const on = Math.sin(T * Math.PI * 4 + k * 1.7);
      if (on > -0.3) put(x, y, on > 0.5 ? "w" : "y");
    }
    const dot = (x, y, c) => { if (inPanel(x, y)) put(x, y, c); };
    // 遠くの小さな灯籠
    [[4, 0.1], [9, 0.55], [17, 0.35], [12, 0.82]].forEach(([x, o]) => {
      const y = Math.round(19 - ((T + o) % 1) * 19);
      dot(x, y, "t"); dot(x, y + 1, "r");
    });
    // 大きな灯籠
    [[6, 0.62], [15, 0.4], [11, 0.97], [15, 0.82]].forEach(([x, o], k) => {
      const u = (T + o) % 1;
      const y = Math.round(21 - u * 25);
      const sx = x + Math.round(0.7 * Math.sin(T * Math.PI * 4 + k * 2));
      const lit = Math.sin(T * Math.PI * 12 + k * 2) > 0;
      [".rsr.", "rtuts", "stuts", "rtwtr", ".qqq."].forEach((row, j) => {
        for (let i = 0; i < 5; i++) if (row[i] !== ".") dot(sx - 2 + i, y + j, row[i] === "u" && !lit ? "t" : row[i]);
      });
    });
    // 山の影
    const hill = [17, 16, 16, 17, 18, 19, 18, 17, 17, 18, 19, 19, 18, 17, 17, 18, 18, 19];
    for (let x = 2; x <= 19; x++) for (let y = hill[x - 2]; y <= 19; y++) dot(x, y, y > 17 ? "j" : "f");
    put(5, 18, Math.floor(f / 6) % 2 ? "s" : "t"); put(14, 18, Math.floor(f / 6) % 2 ? "t" : "s");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return sky_lantern_night_8bit;
},
function(){
const firefly_stream_8bit = (() => {
  // 蛍舞う夜の小川　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#0e1730", g: "#182850", h: "#24407a", i: "#3a62a4", j: "#7fa6dc", k: "#102a26", l: "#1c4a34", q: "#2f6b3c", r: "#59924a", s: "#3c4258", t: "#626a84", u: "#98a0b8", y: "#d8ff5a", z: "#8ccc30", v: "#fff3dc", V: "#e3cbb0", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N, ph = T * Math.PI * 2;
    box(2, 2, 18, 18, (x, y) => (x === 2 || x === 19) && (y === 2 || y === 19) ? "" : y < 6 ? "f" : y < 8 ? "g" : "l");
    paint(["vv", "vV"], 15, 3);
    for (let x = 2; x <= 19; x++) { put(x, 8, x % 5 < 3 ? "k" : "g"); put(x, 9, "k"); }
    for (let y = 9; y <= 19; y++) {
      const mid = 10.5 + 2.2 * Math.sin((y - 9) * 0.5 + 0.3);
      const w = 1.2 + (y - 9) * 0.45;
      for (let x = 2; x <= 19; x++) {
        const d = Math.abs(x - mid);
        if (d > w) continue;
        const wave = Math.floor(y * 3 - f / 2 + Math.floor(x / 2) * 5 + 480) % 12;
        put(x, y, wave < 2 ? (wave < 1 ? "j" : "i") : d < w * 0.55 ? "h" : "g");
      }
    }
    // 石と越える水
    paint(["ut", "ts"], 9, 13);
    paint(["utt", "tss"], 12, 16);
    if (Math.floor(f / 3) % 2) { put(8, 15, "w"); put(11, 15, "j"); put(13, 18, "j"); put(15, 18, "w"); }
    else { put(9, 15, "j"); put(10, 15, "w"); put(12, 18, "w"); put(14, 18, "j"); }
    for (const [x, y] of [[3, 15], [4, 17], [18, 14], [17, 18]]) {
      const sw = Math.sin(ph + x) > 0.3 ? 1 : 0;
      put(x, y, "q"); put(x, y + 1, "q"); put(x + sw, y - 1, "r");
    }
    // 蛍
    [[4, 11], [6, 6], [13, 7], [17, 11], [10, 11], [5, 18]].forEach(([x0, y0], k) => {
      const x = Math.round(x0 + Math.sin(ph + k * 2.1));
      const y = Math.round(y0 + Math.sin(ph * 2 + k * 1.3));
      const on = Math.sin(ph * 2 + k * 2.4);
      if (on > 0.4) { fx(x, y, "y"); fx(x - 1, y, "z"); fx(x + 1, y, "z"); fx(x, y - 1, "z"); fx(x, y + 1, "z"); }
      else if (on > -0.5) fx(x, y, "z");
    });
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return firefly_stream_8bit;
},
function(){
const cloud_platform_8bit = (() => {
  // 雲の足場　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#5b83b4", g: "#86b4dc", h: "#b3daf2", i: "#dcf1fc", w: "#ffffff", o: "#ffcb3d", p: "#fff09a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    const bob = Math.round(Math.sin(ph));
    paint([
      "...iwwwwwwww...",
      ".iwwwwwwwwwwwi.",
      "iwwwwwwwwwwwwwi",
      "hhiiiiiiiiiiihh",
      "ghwwihhhwwihhhg",
      "ghwiiihwwiiihgf",
      ".ggiihgiiiihgf.",
      "..fggf.gggg.ff.",
      "........ff....."
    ], 3, 6 + bob);
    // ちぎれて戻る小雲
    const out = 0.5 - 0.5 * Math.cos(ph);
    paint([".ww.", "wihh"], Math.round(4 - out * 2), Math.round(16 + out * 2));
    paint([".ww.", "iihg"], Math.round(13 + out * 2), Math.round(17 + out));
    paint([".w.", "ihg"], Math.round(15 + out * 2), Math.round(4 - out * 2));
    if (f % 24 < 12) spark(5, 4 + bob, "p", f % 24 < 4 || f % 24 > 8 ? "" : "o");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return cloud_platform_8bit;
},
function(){
const stepping_stones_8bit = (() => {
  // 飛び石の小川　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#1a4f86", g: "#2674b4", h: "#3d9cd8", i: "#7cc8ee", q: "#4a4e62", r: "#70758a", s: "#9a9fb0", t: "#c3c7d2", u: "#e2e5ea", x: "#2f6b32", y: "#56a03c", z: "#9ad252", w: "#ffffff", o: "#ffcb3d" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N, ph = T * Math.PI * 2;
    ell(10.5, 10.5, 8.7, 8.7, "y");
    ell(10.5, 10.8, 7.4, 7.2, "g");
    ell(10, 11.2, 5.8, 5.6, "h");
    // 流れ
    for (let k = 0; k < 6; k++) {
      const u = (T + k * 0.29) % 1;
      const x = Math.round(3 + u * 14), y = 5 + (k * 5) % 12;
      if ((x + 0.5 - 10.5) ** 2 + (y - 10.5) ** 2 < 36) { put(x, y, "w"); put(x + 1, y, "i"); }
    }
    const stones = [[4, 13], [8, 10], [12, 7]];
    stones.forEach(([x, y], k) => {
      // 白い波紋
      const u = (T * 2 + k * 0.33) % 1;
      const gr = u < 0.5 ? 0 : 1;
      const c = u < 0.5 ? "w" : "i";
      for (let i = 0; i < 4; i++) put(x + i, y + 4 + gr, c);
      put(x - 1 - gr, y + 2, c); put(x + 4 + gr, y + 2, c);
    });
    stones.forEach(([x, y]) => paint([".uu.", "uttt", "tsss", ".qq."], x, y));
    put(11, 13, "y"); put(14, 8, "z"); put(7, 13, "z");
    // 草と花
    const sw = Math.round(Math.sin(ph) * 0.7);
    for (const [x, y] of [[4, 6], [15, 15], [7, 3]]) {
      put(x - 1 + sw, y - 1, "z"); put(x + 1 + sw, y - 1, "y");
      put(x - 1, y, "y"); put(x, y, "z"); put(x + 1, y, "x"); put(x, y + 1, "x");
    }
    paint([".w.", "wow", ".w."], 13, 3);
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return stepping_stones_8bit;
},
function(){
const tea_field_rows_8bit = (() => {
  // 茶畑の畝　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#14391f", g: "#215a2b", h: "#338034", i: "#55a93a", j: "#86cc48", k: "#c4ec6c", q: "#5c3820", r: "#85562c", s: "#ad7a40", t: "#d0a060" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function poly(p, c) {
    for (let y = 2; y < S - 2; y++) {
      for (let x = 2; x < S - 2; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi + 0.5) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const T = f / N;
    // 土の斜面
    poly([[2, 6], [10, 2], [11, 2], [19, 6], [19, 17], [11, 19], [10, 19], [2, 17]], "s");
    poly([[2, 16], [10, 18], [11, 18], [19, 16], [19, 17], [11, 19], [10, 19], [2, 17]], "r");
    // 畝と風の明るい帯
    const wave = T * 30 - 6;
    for (let row = 0; row < 4; row++) {
      const base = 4 + row * 4;
      const x0 = row === 0 ? 5 : 2, x1 = row === 0 ? 16 : 19;
      for (let x = x0; x <= x1; x++) {
        const tip = x === x0 || x === x1;
        const lift = x > 5 && x < 16 ? -1 : 0;
        const d = Math.abs(x + row * 2 - wave);
        const lit = d < 1.6 ? 2 : d < 3.2 ? 1 : 0;
        for (let dy = 0; dy < 3; dy++) {
          if (tip && dy === 0) continue;
          let lv = dy === 0 ? 3 : dy === 1 ? 2 : 0;
          if ((x + row) % 3 === 0) lv -= 1;
          if (dy < 2) lv += lit;
          put(x, base + lift + dy, "fghijk"[Math.max(0, Math.min(5, lv))]);
        }
      }
    }
    for (let k = 0; k < 2; k++) {
      const u = (T + k * 0.5) % 1;
      const x = 2 + u * 15, y = 2 + k + Math.sin(u * 12 + k);
      fx(x, y, "k"); fx(x + 1, y, "j");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return tea_field_rows_8bit;
},
function(){
const tanzaku_paper_8bit = (() => {
  // 短冊と色紙　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", v: "#fff3dc", d: "#ec3d3c", c: "#d02432", r: "#54aed6", s: "#8fd6ee", t: "#cdf0fa", q: "#2f78a8", f: "#b8486e", g: "#e66f98", h: "#ff9dbd", i: "#ffd0de", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const ph = f / N * Math.PI * 2;
    // 金縁の色紙
    paint([
      "pppppppppp",
      "povvvvvvom",
      "pvvvvvdvvm",
      "pvvvvdddvm",
      "pvvvvvdvvm",
      "pvdvvvvvvm",
      "pdcdvvvvvm",
      "pvdvvvvvvm",
      "prrvvrrvvm",
      "pvvrrvvrrm",
      "povvvvvvom",
      "mmmmmmmmmm"
    ], 2, 8);
    // 金縁の光
    const gl = (f % 48) / 2 - 3;
    for (let y = 8; y <= 19; y++) for (let x = 2; x <= 11; x++) {
      const d = x - 2 + y - 8 - gl;
      if ((x === 2 || x === 11 || y === 8 || y === 19) && d >= 0 && d < 3) put(x, y, "w");
    }
    // ひらりと回る短冊
    const slip = (ax, len, ang, turn, cols) => {
      const cs = Math.cos(turn);
      const w = Math.abs(cs) > 0.6 ? 3 : Math.abs(cs) > 0.25 ? 2 : 1;
      const x0 = ax - (w >> 1);
      put(ax, 3, "d"); put(ax, 4, "n");
      for (let j = 0; j < len; j++) {
        const sx = x0 + Math.round(ang * (j / len));
        for (let i = 0; i < w; i++) {
          const c = j === 0 || j === len - 2 ? "o" : cs < 0 ? cols[0] : i === 0 ? cols[3] : i === w - 1 ? cols[1] : cols[2];
          put(sx + i, 5 + j, c);
        }
        if (cs > 0 && w === 3 && (j === 3 || j === 8)) put(sx + 1, 5 + j, "w");
      }
    };
    slip(14, 13, Math.sin(ph), ph, "fghi");
    slip(18, 14, Math.min(0, Math.sin(ph + 1.7)), ph + 2.2, "qrst");
    if (f % 24 > 14) spark(4, 5, "w", f % 24 > 17 && f % 24 < 21 ? "o" : "");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return tanzaku_paper_8bit;
},
function(){
const date_stamp_rotary_8bit = (() => {
  // 回転日付印　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", q: "#3a2c3c", r: "#5c4452", s: "#8a6c70", g: "#636a84", h: "#939bb2", i: "#c3cadb", j: "#eef2f8", x: "#e8502a", y: "#a82c14", d: "#ec3d3c", v: "#fff3dc", V: "#e3cbb0", o: "#ffcb3d", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function spark(x, y, c, arm) {
    fx(x, y, c);
    if (arm) { fx(x - 1, y, arm); fx(x + 1, y, arm); fx(x, y - 1, arm); fx(x, y + 1, arm); }
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    const t = (f / N + 0.62) % 1;
    const down = t < 0.25 ? 0 : t < 0.36 ? (t - 0.25) / 0.11 : t < 0.48 ? 1 : t < 0.62 ? 1 - (t - 0.48) / 0.14 : 0;
    const marked = t >= 0.36;
    const slide = t > 0.9 ? Math.round((t - 0.9) / 0.1 * 18) : 0;
    // 紙片と朱色の丸印
    const paper = (dx, mark) => {
      const dot = (x, y, c) => { if (x + dx >= 3 && x + dx <= 18) put(x + dx, y, c); };
      for (let x = 3; x <= 18; x++) { dot(x, 17, "v"); dot(x, 18, "v"); dot(x, 19, "V"); }
      if (mark) {
        for (let x = 8; x <= 13; x++) { dot(x, 17, "x"); dot(x, 19, "x"); }
        dot(7, 18, "x"); dot(14, 18, "x"); dot(9, 18, "d"); dot(11, 18, "d"); dot(12, 18, "d");
      }
    };
    paper(-slide, marked);
    if (slide) paper(18 - slide, false);
    const dy = Math.round(down * 3);
    // 持ち手と金属枠
    paint([".qrrq.", "qsrrrq", "qrrrqq", ".qrrq."], 8, 2 + dy);
    paint(["rq"], 10, 6 + dy);
    paint(["jiiiiiiiih", "ih......hg", "ih......hg", "ih......hg", "ih......hg", "ih......hg"], 6, 7 + dy);
    // 回転ゴム輪
    const turn = t > 0.62 && t < 0.86 ? Math.floor((t - 0.62) * 30) : 0;
    for (let k = 0; k < 6; k++) {
      const x = 8 + k;
      for (let y = 8; y <= 12; y++) put(x, y, (y + turn + k) % 2 ? "q" : "s");
      put(x, 10, k % 2 ? "v" : "y");
    }
    put(5, 10 + dy, "h"); put(16, 10 + dy, "g");
    for (let y = 8; y <= 12; y++) for (let x = 8; x <= 13; x++) if (dy) put(x, y + dy, y === 10 ? (x % 2 ? "v" : "y") : (y + turn + x) % 2 ? "q" : "s");
    box(7, 13 + dy, 8, 1, "d");
    box(7, 14 + (dy > 2 ? 2 : dy), 8, 1, "y");
    if (t >= 0.36 && t < 0.46) { fx(2, 16, "o"); fx(3, 15, "o"); fx(19, 16, "o"); fx(18, 15, "o"); }
    if (t > 0.62 && t < 0.78) spark(17, 5, "w", t < 0.66 || t > 0.74 ? "" : "o");
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return date_stamp_rotary_8bit;
},
function(){
const harpsichord_8bit = (() => {
  // チェンバロ　12fps・48コマ
  const S = 22, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 23;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", f: "#0f2b28", g: "#1a4a3e", h: "#2b6e52", i: "#46946a", q: "#5a3320", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", m: "#8a5412", x: "#f48fb1", y: "#c94f7c", z: "#6fb356", v: "#fff3dc", V: "#e3cbb0", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y][x] = c;
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function box(x, y, w, h, c) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) put(i, j, typeof c === "function" ? c(i, j) : c);
  }
  // 輪郭を付けない光や線
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function dot(x, y, c) {
    ctx.fillStyle = PAL[c];
    ctx.fillRect(x, y, 1, 1);
  }

  function scene(f) {
    // 開いた蓋と花の絵
    paint([
      ".ooo........",
      "oiiio.......",
      "oixiio......",
      "oxoxio......",
      "oizihho.....",
      "ohhhhhhooo..",
      "ohxyhhzhhhoo",
      "ohhzhhhxyhhh"
    ], 2, 2);
    // 胴
    paint([
      "hiiiiiiiiiiiiih.",
      "ggggggggggggggggg",
      "oooooooooooooooon"
    ], 2, 10);
    box(2, 13, 18, 4, "h");
    box(2, 16, 18, 1, "n");
    box(16, 13, 3, 2, "o"); put(17, 14, "g");
    // 二段の鍵盤
    const press = Math.floor(f / 3) % 16;
    const order = [0, 4, 8, 2, 10, 6, 11, 3, 1, 5, 9, 7];
    const lit = order[press % 12], lit2 = order[(press + 5) % 12];
    for (let k = 0; k < 12; k++) {
      put(3 + k, 13, k === lit ? "p" : k % 3 === 1 ? "K" : "w");
      put(3 + k, 15, k === lit2 ? "p" : k % 3 === 2 ? "K" : "v");
      put(3 + k, 14, "q");
    }
    // 脚
    for (const x of [3, 10, 17]) { put(x, 17, "o"); put(x, 18, "g"); put(x, 19, "n"); put(x + 1, 17, "n"); }
    // 立ち昇る音符
    for (let k = 0; k < 2; k++) {
      const u = (f / N * 2 + k / 2) % 1;
      const x = Math.round(12 + k * 5 + Math.sin(u * 6 + k)), y = Math.round(8 - u * 6);
      if (u > 0.9) { fx(x, y + 1, "p"); continue; }
      fx(x, y + 2, "o"); fx(x - 1, y + 2, "o"); fx(x, y + 1, "o"); fx(x, y, "p"); fx(x + 1, y, "o");
    }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (g[y][x]) dot(x, y, g[y][x]);
        else if ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x])) dot(x, y, "K");
      }
    }
    for (const [x, y, c] of post) dot(x, y, c);
    return canvas;
  };
})();
return harpsichord_8bit;
}
]);
