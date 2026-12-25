window.pixelBatch("4251-8bit",[
function(){
const cowboy_hat_8bit = (() => {
  // カウボーイハット　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", a: "#7a0e22", c: "#d02432", n: "#b8761a", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 列ごとに上下へずらして帽子を傾ける
  function CY(fn) {
    const src = g.map((row) => row.slice());
    g.forEach((row) => row.fill(""));
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (src[y][x]) P(x, y + fn(x), src[y][x]);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const th = 0.13 * Math.sin(ph), sw = Math.round(1.6 * Math.sin(ph * 2 - 0.9));
    A([
      "......hh...hh......",
      ".....hiihhhiih.....",
      ".....ijjihiihg.....",
      ".....ijiiiiihg.....",
      "j....ijiiiiihg....g",
      "ij...accccccca...hg",
      "iji..accccccca..hhg",
      ".ijjiiiiiiiiiihhhg.",
      "..ijjjjiiiiiiihhg..",
      "....ggggggggggg...."
    ], 2, 4);
    if (Math.cos(ph) > -0.2) {
      const bx = 10 + Math.round(3 * Math.sin(ph));
      R(bx, 9, 3, 2, "p"); P(bx, 9, "q"); P(bx + 1, 10, "n");
    }
    CY((x) => Math.round(th * (x - 11)));
    L(8, 15, 11 + sw, 17, "n");
    L(14, 15, 11 + sw, 17, "n");
    R(10 + sw, 17, 3, 2, "p");
    P(10 + sw, 19, "h"); P(12 + sw, 19, "h");
    if (f % 24 < 6) D(11 + Math.round(3 * Math.sin(ph)), 8, "W");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cowboy_hat_8bit;
},
function(){
const mexican_poncho_8bit = (() => {
  // ポンチョ　12fps・48コマ
  const S = 24;
  const PAL = {
    "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "6": "#17131f", K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", n: "#b8761a", p: "#ffd447", f: "#41231b", B: "#1f7040", C: "#369e4a", D: "#6cc84e", u: "#f0e0c8", v: "#fff5e2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f, ph) {
    const wind = (y) => Math.round(1.1 * Math.sin(ph * 2 - y * 0.35) * Math.max(0, (y - 6) / 11));
    const ramp = [["c", "a"], ["3", "2"], ["p", "n"], ["C", "B"]];
    for (let x = 3, k = 0; x <= 19; x += 2, k++) {
      const y = x > 6 && x < 16 ? 17 : 16;
      const col = ["p", "d", "D", "4"][k % 4];
      const len = 2 + (Math.sin(ph * 4 + k * 2.3) > 0 ? 1 : 0);
      const sx = Math.round(0.7 * Math.sin(ph * 3 + k * 1.7));
      for (let j = 0; j < len; j++) P(x + wind(y) + (j && x > 3 && x < 19 ? sx : 0), y + j, col);
    }
    for (let y = 5; y <= 16; y++) {
      const half = Math.min(8, 3 + Math.floor((y - 5) * 0.55));
      for (let dx = -half; dx <= half; dx++) {
        const band = Math.floor((y - 5 + Math.abs(dx) * 0.2) / 2.4) % 4;
        const fold = Math.sin(dx * 0.8 + Math.sin(ph * 2 - y * 0.3) * 0.9);
        P(11 + dx + wind(y), y, ramp[band][fold < -0.85 || Math.abs(dx) === half ? 1 : 0]);
      }
    }
    for (let x = 5; x <= 17; x += 3) P(x + wind(12), 12, "v");
    R(8, 4, 7, 2, "u"); R(9, 3, 5, 1, "u"); R(9, 4, 5, 1, "f"); R(10, 4, 3, 1, "6");
    L(11, 6, 9 + wind(9), 9, "v"); L(11, 6, 13 + wind(9), 9, "v");
    P(9 + wind(10), 10, "d"); P(13 + wind(10), 10, "d");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mexican_poncho_8bit;
},
function(){
const ballet_tutu_shoes_8bit = (() => {
  // バレエの衣装　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", U: "#ffdbe8", s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const sway = Math.sin(ph * 2);
    for (const [x, s, o] of [[7, -1, 0], [13, 1, 2.4]]) {
      const lift = Math.round(Math.sin(ph * 2 + o));
      A(["rUr", "UrT", "rTr", "RTR", ".s."], x, 15 + lift);
      L(x + 1, 13, x + 1, 15 + lift, "r");
      const rx = x + 1 + s * 2;
      const wy = Math.round(Math.sin(ph * 2 - 1 + o));
      P(rx, 16 + lift, "r"); P(rx + s, 16 + lift + wy, "T"); P(rx + s * 2, 17 + lift + wy, "r");
    }
    const span = [[8, 4], [9, 7], [10, 9], [11, 9], [12, 8], [13, 5]];
    for (const [y, half] of span) {
      for (let dx = -half; dx <= half; dx++) {
        const flare = Math.abs(dx) > 5 ? Math.round(sway * (dx < 0 ? -1 : 1) * 0.8) : 0;
        const k = (dx + 40 + Math.floor(f / 3) + (y & 1) * 2) % 4;
        P(11 + dx, y + flare, y >= 12 ? (k ? "t" : "s") : k === 0 ? "t" : k === 2 ? "W" : "v");
      }
    }
    A(["u...u", "vu.uv", "vvvvv", "uvtvu", ".vvv.", ".uvt."], 9, 2);
    R(9, 8, 5, 1, "r"); P(11, 8, "U");
    L(10, 9, 9 + Math.round(sway), 11, "T"); L(12, 9, 13 + Math.round(sway), 11, "r");
    if (f % 16 < 6) { const i = (f / 16) | 0; D([3, 19, 4][i], [4, 3, 5][i], "T"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ballet_tutu_shoes_8bit;
},
function(){
const cup_and_dice_chohan_8bit = (() => {
  // 壺振りのサイコロ　12fps・48コマ
  const S = 24;
  const PAL = {
    "6": "#17131f", K: "#251728", a: "#7a0e22", c: "#d02432", d: "#ee4a3e", e: "#ff8a6c", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", j: "#e8bb80", t: "#d9c2a6", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(3, 16, 17, 4, "c"); R(4, 15, 15, 1, "d"); R(3, 19, 17, 1, "a");
    R(4, 17, 2, 1, "e"); P(9, 18, "d"); P(14, 17, "d");
    for (const [x, y] of [[3, 16], [19, 16], [3, 19], [19, 19]]) P(x, y, "p");
    let x = 11, y = 5;
    if (f < 16) { x = 11 + Math.round(2.6 * Math.sin(f * Math.PI / 4)); y = 5 + Math.round(Math.cos(f * Math.PI / 4)); }
    else if (f < 20) y = 5 + Math.round((f - 15) * 1.25);
    else if (f < 28) y = 10;
    else if (f < 34) { const u = (f - 27) / 6; y = 10 - Math.round(8 * u); x = 11 + Math.round(4 * u); }
    else if (f < 43) { x = 15; y = 2; }
    else { const u = (f - 42) / 6; y = 2 + Math.round(3 * u); x = Math.round(15 - 4 * u); }
    if (f >= 27 && f < 45) {
      A(["WWWWW", "W6W6W", "W6W6W", "WWWWW", "ttttt"], 4, 10);
      R(4, 12, 5, 1, "W"); P(5, 12, "6"); P(7, 12, "6"); P(5, 13, "W"); P(7, 13, "W"); P(5, 14, "6"); P(7, 14, "6");
      R(4, 11, 5, 1, "W"); R(4, 13, 5, 1, "W"); P(5, 10, "6"); P(7, 10, "6"); R(5, 11, 3, 1, "W");
      A(["WWWWW", "WWWWW", "WWcWW", "WWWWW", "ttttt"], 13, 10);
    }
    R(x - 3, y, 7, 1, "K");
    A([
      "...hjjjh...",
      "..ijijiji..",
      "..jijijij..",
      ".ijijijijh.",
      ".ggggggggg.",
      "hihihihihih"
    ], x - 5, y);
    if (f < 16) {
      for (const s of [-1, 1]) { const q = (f % 4) >> 1; D(11 + s * 9, 6 + q, "o"); D(11 + s * 9, 7 + q, "o"); D(11 + s * 9, 11 - q, "o"); }
    }
    if (f >= 20 && f < 24) { D(3, 13, "p"); D(19, 13, "p"); D(2, 12, "p"); D(20, 12, "p"); }
    if (f >= 34 && f < 42 && f % 4 < 3) { D(3, 8, "p"); D(2, 8, "q"); D(4, 8, "q"); D(3, 7, "q"); D(3, 9, "q"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return cup_and_dice_chohan_8bit;
},
function(){
const shadow_puppet_theater_8bit = (() => {
  // 影絵芝居の舞台　12fps・48コマ
  const S = 24;
  const PAL = {
    "3": "#f0741c", "4": "#ff9e30", "6": "#17131f", K: "#251728", p: "#ffd447", q: "#fff3a6", g: "#6d3b23", h: "#9a5b31", i: "#c4874c", v: "#fff5e2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  function scene(f, ph) {
    R(4, 17, 3, 3, "g"); R(16, 17, 3, 3, "g");
    R(2, 4, 19, 13, "h"); R(2, 16, 19, 1, "g"); R(2, 2, 19, 2, "i"); R(2, 4, 19, 1, "g");
    for (const x of [3, 11, 19]) P(x, 2, "p");
    const fl = 0.6 * Math.sin(ph * 6) + 0.4 * Math.sin(ph * 10);
    for (let y = 5; y <= 15; y++) {
      for (let x = 4; x <= 18; x++) {
        const d = Math.hypot(x - 11, (y - 10) * 1.2) + fl;
        P(x, y, d < 3.5 ? "v" : d < 5.5 ? "q" : d < 7.5 ? "p" : "4");
      }
    }
    const dx = Math.round(Math.sin(ph));
    const dragon = ["6.6.........", "666...66...6", "666666666666", "..66....66.."];
    for (let i = 0; i < 12; i++) {
      const wave = i > 3 ? Math.round(0.6 * Math.sin(ph * 2 - i * 0.7)) : 0;
      for (let j = 0; j < 4; j++) if (dragon[j][i] === "6") P(5 + dx + i, 5 + j + Math.min(0, wave), "6");
    }
    P(6 + dx, 6, "p");
    const px = 10 - Math.round(2 * Math.sin(ph)), up = Math.sin(ph * 3) > 0;
    A([up ? "6.66.." : "..66.6", ".6666.", up ? "..66.6" : "6.66..", ".6666.", ".6..6."], px, 11);
    R(9, 18, 5, 2, "3"); R(10, 17, 3, 2, "4"); P(11, f % 8 < 4 ? 17 : 18, "q");
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return shadow_puppet_theater_8bit;
},
function(){
const crocodile_teeth_game_8bit = (() => {
  // ワニの歯押しゲーム　12fps・48コマ
  const S = 24;
  const PAL = {
    "6": "#17131f", K: "#251728", a: "#7a0e22", c: "#d02432", p: "#ffd447", B: "#1f7040", C: "#369e4a", D: "#6cc84e", r: "#ee6fa0", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const shut = f >= 34 && f < 42;
    const a = f === 34 || f === 41 ? 0.2 : shut ? 0 : 0.44 + 0.03 * Math.sin(ph * 4);
    const wag = Math.round(Math.sin(ph * 2));
    R(19, 12, 2, 5, "B"); P(19 + (wag > 0 ? 1 : 0), 11, "B"); P(20, 10 - (wag < 0 ? 1 : 0), "D");
    E(16, 14, 4, 4, "C");
    for (let x = 3; x <= 14; x++) {
      const top = 14 - Math.round((16 - x) * a);
      for (let y = top; y <= 14; y++) P(x, y, x > 11 ? "a" : "c");
    }
    R(2, 15, 16, 3, "C"); R(2, 15, 16, 1, "D"); R(3, 18, 14, 1, "p");
    for (let x = 4; x <= 14; x += 3) P(x, 17, "B");
    if (!shut) R(7, 14, 6, 1, "r");
    for (let k = 0; k < 4; k++) {
      const x = 3 + k * 3;
      const down = f >= 7 * k + 4 && f < 34;
      if (!shut) R(x, down ? 14 : 13, 2, down ? 1 : 2, "W");
    }
    R(4, 19, 4, 2, "B"); R(13, 19, 4, 2, "B"); P(4, 20, "v"); P(7, 20, "v"); P(13, 20, "v"); P(16, 20, "v");
    for (let x = 2; x <= 17; x++) {
      const dy = -Math.round(Math.max(0, 16 - x) * a);
      P(x, 11 + dy, "D"); P(x, 12 + dy, "C"); P(x, 13 + dy, "B");
      if (x < 14 && x % 3 === 0) P(x, 14 + dy, "v");
    }
    P(3, 10 - Math.round(13 * a), "D"); P(4, 10 - Math.round(12 * a), "D");
    E(14, 9, 3, 3, "C"); R(12, 6, 4, 1, "B");
    if (shut) { R(12, 9, 4, 1, "K"); }
    else { R(12, 8, 3, 3, "W"); R(12, 9, 2, 2, "6"); P(12, 9, "W"); }
    if (f >= 35 && f < 39) { D(2, 8, "p"); D(2, 7 - (f - 35) % 2, "p"); D(6, 8, "p"); D(6, 7, "p"); D(1, 17, "p"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return crocodile_teeth_game_8bit;
},
function(){
const food_dehydrator_8bit = (() => {
  // 食品乾燥機　12fps・48コマ
  const S = 24;
  const PAL = {
    "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "6": "#17131f", K: "#251728", c: "#d02432", e: "#ff8a6c", o: "#e8a82a", p: "#ffd447", q: "#fff3a6", C: "#369e4a", D: "#6cc84e", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", V: "#3b3f52", X: "#61677e", Y: "#9099ad", z: "#eef2f8", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    const hot = f % 12 < 8;
    R(3, 16, 17, 4, "Y"); R(3, 16, 17, 1, "z"); R(4, 20, 3, 1, "V"); R(16, 20, 3, 1, "V");
    R(8, 17, 7, 3, "6"); R(9, 18, 5, 1, hot ? "p" : "3"); if (hot) R(10, 17, 3, 1, "4");
    P(5, 18, hot ? "4" : "2"); P(17, 18, "z");
    const col = [["3", "q"], ["C", "D"], ["c", "e"], ["o", "p"]];
    for (let i = 0; i < 3; i++) {
      const y = 13 - i * 3;
      R(3, y, 17, 3, "J"); R(3, y + 2, 17, 1, "I"); P(3, y, "z"); P(19, y, "H");
      for (let k = 0; k < 3; k++) {
        const [o, c] = col[(i + k) % 4], x = 5 + k * 5;
        R(x, y, 3, 2, o); P(x + 1, y, "v"); P(x + 1, y + 1, c);
      }
    }
    R(4, 5, 15, 2, "J"); R(6, 4, 11, 1, "J"); R(6, 5, 4, 1, "W"); R(3, 6, 17, 1, "Y"); R(9, 3, 5, 1, "X");
    for (let i = 0; i < 3; i++) {
      const x = [5, 11, 17][i];
      const t = (f + i * 4) % 12;
      const y = i === 1 ? 2 : 3;
      const s = t % 6 < 3 ? 0 : 1;
      if (t < 9) { D(x + s, y, "4"); D(x + 1 - s, y - 1, "3"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return food_dehydrator_8bit;
},
function(){
const ultrasonic_cleaner_8bit = (() => {
  // 超音波洗浄機　12fps・48コマ
  const S = 24;
  const PAL = {
    "6": "#17131f", K: "#251728", o: "#e8a82a", p: "#ffd447", G: "#2a52a8", H: "#3b86d8", I: "#70c4f0", J: "#cdeeff", V: "#3b3f52", X: "#61677e", Y: "#9099ad", Z: "#c3cbdb", z: "#eef2f8", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    for (let y = 2; y <= 7; y++) {
      const inset = y < 4 ? 1 : 0;
      for (let x = 5 + inset; x <= 17 - inset; x++) {
        P(x, y, y === 2 || x === 5 + inset || x === 17 - inset ? "J" : (x + y) % 9 < 2 ? "W" : "I");
      }
    }
    R(3, 8, 17, 12, "Y"); R(3, 8, 17, 1, "z"); R(3, 9, 1, 10, "Z"); R(19, 9, 1, 10, "X");
    R(4, 20, 3, 1, "V"); R(16, 20, 3, 1, "V");
    for (let x = 4; x <= 18; x++) {
      const s = 10 + Math.round(0.6 * Math.sin(x * 0.9 + ph * 8));
      for (let y = 9; y <= 15; y++) P(x, y, y < s ? "V" : y === s ? "J" : y < 14 ? "H" : "G");
    }
    R(5, 11, 10, 4, "K");
    for (const x of [5, 11]) { R(x, 11, 4, 4, "p"); R(x + 1, 12, 2, 2, "J"); P(x + 1, 12, "W"); }
    R(9, 12, 2, 1, "p");
    A([".W.", "pJp", "o.o", ".o."], 15, 11);
    [[5, 0], [11, 3], [14, 6], [9, 5]].forEach(([x, o]) => {
      const t = (f + o) % 8;
      if (t < 5) P(x, 15 - t, "W");
    });
    const on = f % 12 < 7;
    R(5, 17, 2, 2, on ? "I" : "G"); if (on) P(5, 17, "W");
    R(9, 17, 6, 2, "6");
    for (let k = 0; k < 4; k++) if (k <= ((f / 6) | 0) % 4) P(10 + k, 17, "I");
    R(17, 17, 2, 2, "X");
    const d = f % 6 < 3 ? 0 : 1;
    for (const x of [1, 21]) for (let y = 10; y <= 16; y += 3) { D(x, y + d, "H"); D(x, y + 1 + d, "I"); }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return ultrasonic_cleaner_8bit;
},
function(){
const kerosene_fan_heater_8bit = (() => {
  // 石油ファンヒーター　12fps・48コマ
  const S = 24;
  const PAL = {
    "2": "#c24a14", "3": "#f0741c", "4": "#ff9e30", "6": "#17131f", K: "#251728", a: "#7a0e22", d: "#ee4a3e", p: "#ffd447", B: "#1f7040", D: "#6cc84e", V: "#3b3f52", s: "#b89c86", t: "#d9c2a6", u: "#f0e0c8", v: "#fff5e2"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    R(4, 17, 3, 2, "V"); R(16, 17, 3, 2, "V");
    R(3, 5, 17, 12, "u"); R(4, 4, 15, 1, "v"); R(3, 5, 1, 11, "v"); R(19, 5, 1, 12, "t"); R(3, 16, 17, 1, "s");
    R(5, 5, 13, 3, "6");
    R(6, 6, 4, 1, "B"); P(6 + ((f / 4) | 0) % 4, 6, "D");
    P(12, 6, f % 16 < 10 ? "d" : "a"); P(14, 6, "D"); P(16, 6, "p");
    R(6, 9, 11, 1, "t");
    R(4, 10, 15, 6, "6");
    for (let x = 5; x <= 17; x++) {
      const h = Math.round(2.6 + 1.1 * Math.sin(x * 1.1 + ph * 6) + 0.7 * Math.sin(x * 0.5 - ph * 10));
      for (let k = 0; k < 4; k++) {
        const y = 14 - k;
        P(x, y, k > h ? "2" : k === h ? "3" : k >= h - 1 ? "4" : "p");
      }
    }
    for (let x = 7; x <= 15; x += 4) R(x, 10, 1, 5, "V");
    [[6, -2], [11, 0], [16, 2]].forEach(([x, dx], i) => {
      for (let k = 0; k < 4; k++) {
        if ((k - Math.floor(f / 2) + 48 + i) % 4 > 1) continue;
        const sx = x + Math.round(dx * k / 3 + 0.6 * Math.sin(k - ph * 6 + i));
        D(sx, 18 + k, k < 2 ? "3" : "4");
      }
    });
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return kerosene_fan_heater_8bit;
},
function(){
const sakura_tea_8bit = (() => {
  // 桜湯　12fps・48コマ
  const S = 24;
  const PAL = {
    K: "#251728", p: "#ffd447", g: "#6d3b23", h: "#9a5b31", C: "#369e4a", J: "#cdeeff", R: "#c4417a", r: "#ee6fa0", T: "#ffa6c4", Y: "#9099ad", t: "#d9c2a6", v: "#fff5e2", W: "#ffffff"
  };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const g = Array.from({ length: S }, () => new Array(S).fill(""));
  const post = [];

  function P(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) P(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) P(x, y, c);
      }
    }
  }
  function A(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") P(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光・湯気・しぶき
  function D(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (!c) continue;
        ctx.fillStyle = PAL[c];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f, ph) {
    E(11, 17.5, 9, 2.5, "h"); R(5, 19, 13, 1, "g");
    A([
      "vvvvvvvvvvvvvvvvvv",
      ".vvvvvvvvvvvvvvvt.",
      "..vvvvvvvvvvvvtt..",
      "....vvvvvvvvtt....",
      "......tttttt......"
    ], 2, 13);
    E(11, 11.5, 9.4, 4.4, "W");
    E(11, 11.5, 8, 3.4, "J");
    R(4, 10, 2, 1, "W");
    const cx = 11 + Math.round(1.3 * Math.sin(ph)), rot = 0.6 * Math.sin(ph);
    ["..TT.TT..", "..rTrTr..", ".TTrpRTT.", "..rrRrr..", "...TTT..."].forEach((row, j) => {
      A([row], cx - 4 + Math.round(rot * (2 - j) * 0.6), 9 + j);
    });
    P(5 + Math.round(Math.sin(ph)), 12, "C"); P(17 + Math.round(Math.sin(ph + 2)), 11, "T");
    for (const [x, o] of [[8, 0], [14, 8]]) {
      const t = ((f + o) % 24) / 24;
      for (let k = 0; k < 4; k++) {
        const y = 7 - k - Math.floor(t * 3);
        if (y >= 3) D(x + Math.round(Math.sin(k * 1.4 - ph * 4 + o)), y, "Y");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % 48) + 48) % 48;
    g.forEach((row) => row.fill(""));
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return sakura_tea_8bit;
}
]);
