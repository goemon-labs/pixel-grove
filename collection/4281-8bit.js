window.pixelBatch("4281-8bit",[
function(){
const solar_bobble_doll_8bit = (() => {
  // ソーラー首振り人形　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", M: "#6b3620", T: "#f6cda0", X: "#ff9ab0", a: "#a3162a", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", r: "#23703a", t: "#6cca48", v: "#1c2a5e", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee", g: "#9aa4bd", h: "#c6d0e2", d: "#4a4a63" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const dx = [0, 0, 1, 1, 1, 0, 0, 0, -1, -1, -1, 0][f % 12];
    // 太陽電池の台
    grp(() => {
      rect(4, 17, 16, 4, "g"); rect(4, 17, 16, 1, "h"); rect(4, 20, 16, 1, "d");
      for (let x = 5; x < 19; x++) {
        for (let y = 18; y < 20; y++) {
          const s = (((x + y - Math.floor(f / 2)) % 24) + 24) % 24;
          put(x, y, x % 4 === 0 ? "v" : s < 2 ? "h" : s < 4 ? "y" : y === 18 ? "x" : "w");
        }
      }
    });
    // 胴と手足
    grp(() => { rect(9, 12, 6, 5, "t"); rect(10, 14, 4, 3, "x"); put(10, 13, "x"); put(13, 13, "x"); });
    grp(() => { rect(7, 13, 2, 2, "T"); rect(15, 13, 2, 2, "T"); });
    grp(() => { rect(8, 16, 2, 1, "M"); rect(14, 16, 2, 1, "M"); });
    // 向日葵帽の頭
    grp(() => {
      map(5 + dx, 2, [
        "......o......",
        "..o..opo..o..",
        "..ooooooooo..",
        "...onnnnno...",
        ".ooMMMMMMMoo.",
        "ooMMMTTMMMMoo",
        ".oMTTTTTTTMo.",
        "ooMTTTTTTTMoo",
        ".onXTTaTTXno.",
        "..o.TTTTT.o.."
      ]);
      const blink = f % 24 === 20 || f % 24 === 21;
      for (const ex of [9, 13]) {
        if (blink) put(ex + dx, 9, "M");
        else { put(ex + dx, 8, "K"); put(ex + dx, 9, "K"); }
      }
    });
    if (f % 24 < 8) sparkle(19, 16, "o");
    if (f % 24 >= 12 && f % 24 < 20) sparkle(4, 15, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return solar_bobble_doll_8bit;
},
function(){
const snowy_japanese_garden_8bit = (() => {
  // 雪見の日本庭園　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", s: "#c6d0e2", t: "#9aa4bd", v: "#1c2a5e", w: "#2b4c96", q: "#17472f", r: "#23703a", M: "#6b3620", a: "#6e0f1e", c: "#d02432", e: "#ff7a64", o: "#ffcb3d", p: "#fff09a", h: "#f07e22", k: "#151322", g: "#4a4a63", i: "#6f7590" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 9, "v"); rect(3, 11, 18, 1, "w");
    rect(3, 12, 18, 9, "s");
    map(10, 4, [".pp", "ppp", "pp."]);
    // 雪の松
    rect(6, 6, 1, 10, "M");
    map(4, 4, [".WWW.", "rrrrr"]);
    map(3, 7, [".WWWWW.", "rrrrrrr"]);
    map(3, 10, ["WWWW", "rrrr"]);
    // 黒い池と赤い橋
    ell(10, 18, 6.5, 1.8, "k");
    put(7 + Math.floor(f / 12) % 3, 19, "w"); put(13 - Math.floor(f / 12) % 3, 18, "w");
    map(4, 13, [
      "...eeeee...",
      ".eecccccee.",
      "cca.....acc",
      "ca.......ac"
    ]);
    put(5, 13, "o"); put(9, 12, "o"); put(13, 13, "o");
    // 石灯籠
    const fl = [0, 1, 2, 1, 0, 2, 1, 2][Math.floor(f / 3) % 8];
    const lc = ["h", "o", "p"][fl];
    grp(() => {
      map(14, 7, [
        "..WW..",
        ".WWWW.",
        "iiiiii",
        ".gooi.",
        ".gooi.",
        "iiiiii",
        "..gi..",
        "..gi..",
        ".giii."
      ]);
      put(16, 10, lc); put(17, 11, lc);
      if (fl === 2) { put(17, 10, "p"); put(16, 11, "o"); }
    });
    if (fl) { glint(14, 10, "h"); glint(19, 11, "h"); }
    rect(3, 20, 18, 1, "W"); rect(13, 16, 8, 1, "W");
    // 降る雪
    for (let i = 0; i < 9; i++) {
      const y = 4 + ((i * 7 + Math.floor(f * 16 / 48)) % 16);
      const x = 4 + (i * 11) % 16 + Math.round(Math.sin(f * Math.PI / 12 + i) * 0.6);
      glint(x, y, "W");
    }
    for (const [x, y] of [[3, 3], [4, 3], [3, 4], [20, 3], [19, 3], [20, 4], [3, 20], [4, 20], [3, 19], [20, 20], [19, 20], [20, 19]]) g[y * S + x] = "";
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return snowy_japanese_garden_8bit;
},
function(){
const skyscraper_dusk_8bit = (() => {
  // 摩天楼の夕暮れ　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", F: "#33195a", G: "#59307e", H: "#8a4aa6", I: "#c46cc0", J: "#f4a6d8", e: "#ff7a64", h: "#f07e22", i: "#ffab3d", j: "#ffd57a", o: "#ffcb3d", p: "#fff09a", z: "#b4e8ff", d: "#ec3d3c", k: "#151322", v: "#1c2a5e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    ["F", "F", "G", "G", "H", "H", "I", "I", "e", "h", "i", "j"].forEach((c, k) => rect(3, 3 + k, 18, 1, c));
    for (let i = 0; i < 4; i++) if ((f + i * 7) % 16 < 11) put(4 + (i * 7) % 17, 3 + (i * 3) % 2, "J");
    // ビルの影（すき間から夕空が見える）
    const towers = [[4, 9, 3], [8, 6, 3], [12, 10, 2], [15, 4, 3], [19, 8, 2]];
    towers.forEach(([x, y, w], n) => {
      rect(x, y, w, 15 - y, "k");
      for (let wy = y + 1, r = 0; wy < 14; wy += 2, r++) {
        const h = (n * 31 + r * 17) % 48;
        if ((f + h) % 48 < 30) put(x + (r + n) % 2, wy, r % 3 ? "o" : "p");
        if (w > 2 && (f + h + 20) % 48 < 24) put(x + 2 - (r % 2), wy, "o");
      }
    });
    put(16, 3, f % 12 < 6 ? "d" : "k");
    // 川面
    rect(3, 15, 18, 1, "k"); rect(3, 16, 18, 2, "G"); rect(3, 18, 18, 3, "F");
    towers.forEach(([x, y, w], n) => {
      for (let ry = 16; ry < 20; ry += 2) {
        const off = Math.round(Math.sin(f * Math.PI / 6 + ry * 1.7 + n) * 0.6);
        rect(x + off, ry, w - 1, 1, "v");
        if ((f + n * 13 + ry * 7) % 48 < 30) put(x + off, ry, "o");
      }
    });
    for (let ry = 17; ry <= 19; ry += 2) {
      const w = 5 - (ry - 17) + Math.round(Math.sin(f * Math.PI / 8 + ry));
      rect(12 - Math.floor(w / 2), ry, w, 1, ry < 18 ? "j" : "h");
    }
    for (let i = 0; i < 3; i++) glint(4 + (i * 6 + Math.floor(f / 4)) % 14, 17 + i, "I");
    for (const [x, y] of [[3, 3], [4, 3], [3, 4], [20, 3], [19, 3], [20, 4], [3, 20], [4, 20], [3, 19], [20, 20], [19, 20], [20, 19]]) g[y * S + x] = "";
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return skyscraper_dusk_8bit;
},
function(){
const underground_lake_8bit = (() => {
  // 地底湖の鍾乳洞　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", U: "#ffe9cc", s: "#c6d0e2", t: "#9aa4bd", g: "#4a4a63", k: "#2e2a3e", v: "#1c2a5e", A: "#0f3d4a", B: "#16687a", C: "#22a0a4", D: "#55d6c4", E: "#b8fbe6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(3, 3, 18, 18, "k");
    ell(11.5, 12, 8, 6, "v"); ell(11.5, 13, 5, 3.5, "A");
    // 湖面
    ["E", "D", "C", "C", "B", "B"].forEach((c, i) => rect(3, 15 + i, 18, 1, c));
    [[5, 0], [8, 2], [16, 4], [19, 1]].forEach(([x, n]) => {
      for (let y = 16; y < 20; y += 2) put(x + Math.round(Math.sin(f * Math.PI / 8 + y + n) * 0.8), y, "E");
    });
    // 天井の岩と乳白の石柱
    rect(3, 3, 18, 2, "g");
    map(4, 4, ["UUst", "UUst", ".Ut.", ".Ut.", ".Ut.", ".U..", ".s.."]);
    map(9, 4, ["Ust", "Ut.", ".s."]);
    map(14, 4, ["Ust", "Ust", ".t."]);
    map(17, 4, ["UUst", "UUst", "UUst", ".Ut.", ".Ut.", ".Ut.", ".U..", ".U..", ".s.."]);
    map(3, 13, ["t..", "st.", "sgg"]); map(18, 13, [".t.", "stg", "stg"]);
    // 水滴と波紋
    put(12, 5, "s");
    if (f < 16) {
      const y = 6 + Math.round(f * f * 11 / 225);
      glint(12, y, "W"); glint(12, y - 1, "E");
    } else {
      for (let k = 0; k < 3; k++) {
        const r = (f - 16 - k * 7) * 0.28 + 1;
        if (r < 1 || r > 6.5) continue;
        for (let a = 0; a < 32; a++) {
          const an = a * Math.PI / 16;
          glint(12 + Math.cos(an) * r, 18 + Math.sin(an) * r * 0.36, r < 3 ? "W" : "E");
        }
      }
    }
    if (f % 24 < 8) glint(9, 12, f % 24 < 4 ? "E" : "W");
    if ((f + 12) % 24 < 8) glint(14, 11, "E");
    for (const [x, y] of [[3, 3], [4, 3], [3, 4], [20, 3], [19, 3], [20, 4], [3, 20], [4, 20], [3, 19], [20, 20], [19, 20], [20, 19]]) g[y * S + x] = "";
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return underground_lake_8bit;
},
function(){
const rotating_gear_floor_8bit = (() => {
  // 回る歯車の足場　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", L: "#3e2019", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", g: "#4a4a63", h: "#6f7590", s: "#c6d0e2", t: "#9aa4bd" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const TAU = Math.PI * 2;
    function gear(cx, cy, r, teeth, rot) {
      const shape = (d, face, side) => {
        const paint = (x, y) => put(x, y + d, d ? side : face || (x - cx + y - cy < -2 ? "p" : x - cx + y - cy < 3 ? "o" : "n"));
        ell(cx, cy, r, r * 0.66, (nx, ny, x, y) => { paint(x, y); return ""; });
        for (let k = 0; k < teeth; k++) {
          const a = rot + k * TAU / teeth;
          const x = Math.round(cx + Math.cos(a) * (r + 1.3) - 0.5), y = Math.round(cy + Math.sin(a) * (r + 1.3) * 0.68 - 0.5);
          for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) paint(x + i, y + j);
        }
      };
      grp(() => { shape(2, "", "m"); shape(1, "", "m"); shape(0, "", ""); });
    }
    // 軸の台
    grp(() => { ell(9.5, 18, 5.5, 1.8, "g"); rect(5, 17, 10, 1, "h"); });
    grp(() => { rect(8, 12, 4, 6, "t"); rect(8, 12, 1, 6, "s"); rect(11, 12, 1, 6, "h"); });
    gear(9.5, 9, 4.6, 6, f / 48 * TAU / 3);
    ell(9.5, 9, 3, 1.8, "m");
    grp(() => { rect(8, 7, 4, 3, "t"); rect(8, 7, 4, 1, "s"); put(8, 8, "s"); });
    put(f % 12 < 6 ? 9 : 10, 7, "g");
    // 小歯車
    grp(() => { rect(15, 17, 3, 3, "h"); put(15, 17, "s"); rect(14, 19, 5, 1, "g"); });
    gear(16.5, 14.5, 2.4, 6, -f / 48 * TAU / 3 + 0.35);
    grp(() => { rect(16, 14, 2, 1, "s"); });
    if (f % 24 < 6) sparkle(4, 4, "p");
    if (f % 24 >= 12 && f % 24 < 18) sparkle(19, 10, "p");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_gear_floor_8bit;
},
function(){
const terraced_earth_strata_8bit = (() => {
  // 地層の断面　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", L: "#3e2019", M: "#6b3620", N: "#9a5529", n: "#cf8d1e", P: "#e8ac5c", g: "#4a4a63", t: "#9aa4bd", h: "#6f7590", a: "#6e0f1e", c: "#d02432", U: "#ffe9cc", S: "#d9a47e", r: "#23703a", s: "#3a9e42", u: "#6cca48", v: "#b6ee6a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    for (let x = 4; x <= 19; x++) {
      const side = x > 15;
      const lift = side ? x - 15 : 0;
      const w = Math.round(Math.sin(x * 0.55) * 0.8);
      for (let y = 7 - lift; y <= 20 - lift; y++) {
        const yy = y + lift;
        const c = yy < 10 + w ? (side ? "M" : "N") : yy < 14 + w ? (side ? "n" : "P") : yy < 17 + w ? (side ? "g" : "h") : (side ? "a" : "c");
        put(x, y, c);
      }
    }
    // 縞の境目と粒
    for (let x = 4; x <= 15; x++) { const w = Math.round(Math.sin(x * 0.55) * 0.8); put(x, 10 + w, "L"); put(x, 14 + w, "M"); }
    for (const [x, y, c] of [[6, 9, "M"], [13, 8, "M"], [13, 12, "n"], [5, 12, "n"], [7, 16, "t"], [13, 16, "t"], [6, 19, "a"], [14, 19, "a"]]) put(x, y, c);
    // 上面の草
    grp(() => {
      for (let i = 0; i < 4; i++) rect(4 + i, 6 - i, 12, 1, i > 1 ? "v" : "u");
      for (let x = 4; x <= 15; x++) { put(x, 7, "s"); if (x % 3 === 0) put(x, 8, "s"); }
      for (let x = 16; x <= 19; x++) { rect(x, 22 - x, 1, 2, "r"); }
    });
    const sw = Math.floor(f / 12) % 2;
    for (const [x, y] of [[7, 4], [12, 3], [16, 4]]) { put(x + sw, y - 1, "u"); put(x, y, "s"); }
    // 貝の化石
    grp(() => { map(7, 12, [".UUU.", "USUSU", "USUSU", ".SSS.", "..S.."]); });
    const t = f % 24;
    if (t < 3 || (t >= 6 && t < 9)) glint(8, 13, "W");
    else if (t >= 3 && t < 6) sparkle(8, 13, "U");
    // こぼれる小石
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = 20 + Math.round(u), y = 8 + i * 2 + Math.round(u * u * (11 - i * 2));
      glint(x, y, ["P", "t", "N"][i]);
      glint(x, y + 1, "M");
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
return terraced_earth_strata_8bit;
},
function(){
const lotus_leaf_platform_8bit = (() => {
  // 蓮の葉の足場　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", q: "#17472f", r: "#23703a", s: "#3a9e42", t: "#6cca48", u: "#b6ee6a", w: "#2b4c96", x: "#3579cc", y: "#5cb4ee", z: "#b4e8ff", I: "#c46cc0", J: "#f4a6d8", Y: "#ffd0da" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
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
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI / 24;
    const dy = Math.round(Math.sin(ph));
    const cy = 12 + dy;
    // 水面
    ell(11.5, 16, 8.8, 3.8, (nx, ny) => (ny < -0.2 ? "x" : "w"));
    const u = (f % 24) / 24;
    for (let a = 0; a < 40; a++) {
      const an = a * Math.PI / 20;
      if (Math.sin(an) > 0.2) put(11.5 + Math.cos(an) * (7 + u * 1.6), 16 + Math.sin(an) * (2.6 + u), u < 0.5 ? "z" : "y");
    }
    // 蓮のつぼみ
    line(18, 15, 19, 8, "r");
    grp(() => { map(17, 3, [".Y.", "YJI", "YJI", "JJI", ".I."]); });
    // 葉
    const notch = (x, y) => x > 13 && y < cy - 0.5 && Math.abs((x - 11) + (y - cy) * 2.2) < 1.2;
    grp(() => {
      for (let k = 2; k >= 0; k--) {
        ell(11, cy + k, 8, 4.3, (nx, ny, x, y) => {
          if (notch(x, y - k)) return null;
          if (k) return k === 2 ? "q" : "r";
          const d = nx * nx + ny * ny;
          if (d > 0.62) return ny < 0.3 || nx < 0 ? "u" : "t";
          return nx + ny < 0.3 ? "t" : "s";
        });
      }
      line(11, cy, 6, cy - 1, "s"); line(11, cy, 7, cy + 2, "s"); line(11, cy, 14, cy + 2, "s"); line(11, cy, 10, cy - 3, "s");
      put(11, cy, "u");
    });
    // 転がる水玉
    const x = 10 + Math.round(3 * Math.sin(ph + 1));
    grp(() => { map(x, cy - 3, [".zz.", "zWzy", "zzyy", ".yy."]); });
    if (f % 24 < 6) sparkle(5, 18, "z");
    if (f % 24 >= 12 && f % 24 < 18) sparkle(17, 19, "z");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return lotus_leaf_platform_8bit;
},
function(){
const red_ink_pad_8bit = (() => {
  // 朱肉　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", Y: "#ffd0da", a: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff7a64", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", k: "#151322", g: "#2e2a3e", h: "#4a4a63", i: "#6f7590" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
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
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    let a;
    if (f < 28) a = 1;
    else if (f < 34) a = 1 - (f - 27) / 6;
    else if (f < 40) a = 0;
    else a = (f - 39) / 8;
    const lid = () => {
      const cy = 14 - a * 7.5, ry = 3.2 + a * 1.6;
      grp(() => {
        ell(11.5, cy, 8.6, ry, "o");
        ell(11.5, cy, 7.4, ry - 1, "g");
        if (a > 0.6) {
          ell(11.5, cy, 5.4, ry - 2, "h");
          line(8, cy - 1, 10, cy - 2, "i");
        } else {
          rect(10, Math.round(cy) - 1, 4, 2, "n"); put(11, cy - 1, "p"); put(12, cy - 1, "p");
          line(6, cy - 1, 8, cy - 2, "i");
        }
      });
    };
    if (a > 0.45) lid();
    // 容器と朱の練り肉
    grp(() => {
      ell(11.5, 17, 8.6, 3.6, "g");
      rect(3, 14, 18, 3, "g"); rect(4, 14, 2, 4, "h");
      ell(11.5, 14.5, 8.6, 3.6, "o");
      ell(11.5, 14.5, 7.4, 2.7, "k");
      ell(11.5, 14.5, 6.6, 2.2, "c");
      ell(11.5, 14, 5.4, 1.3, "d");
      put(16, 15, "a"); put(8, 15, "a"); put(13, 16, "a");
      for (let x = 5; x <= 18; x++) put(x, x < 7 || x > 16 ? 19 : 20, x < 9 ? "p" : x < 16 ? "o" : "n");
    });
    const gx = 7 + Math.round((Math.sin(f * Math.PI / 24) + 1) * 3);
    glint(gx, 14, "e"); glint(gx + 1, 13, "Y"); glint(gx + 2, 13, "e");
    if (a <= 0.45) lid();
    else if (a > 0.6) grp(() => { rect(8, 11, 2, 1, "o"); rect(14, 11, 2, 1, "n"); });
    if (f < 8) sparkle(16, 13, "e");
    if (f >= 34 && f < 38) { glint(2, 10, "n"); glint(3, 9, "n"); glint(21, 10, "n"); glint(20, 9, "n"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return red_ink_pad_8bit;
},
function(){
const t_square_ruler_8bit = (() => {
  // T定規　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", U: "#ffe9cc", S: "#d9a47e", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c", z: "#b4e8ff", y: "#5cb4ee", x: "#3579cc", o: "#ffcb3d", n: "#cf8d1e", g: "#4a4a63", s: "#c6d0e2", c: "#d02432", J: "#f4a6d8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 16) % 48;
    let y, p1 = 0, p2 = 0, px = 0;
    if (t < 20) { y = 8; p1 = t / 19; px = 1; }
    else if (t < 28) { p1 = 1; y = 8 + Math.round((t - 19) * 6 / 8); }
    else if (t < 44) { p1 = 1; y = 14; p2 = (t - 28) / 15; px = 2; }
    else { p1 = 1; p2 = 1; y = 14 - Math.round((t - 43) * 6 / 4); }
    // 製図用紙
    rect(5, 3, 16, 18, "U");
    for (let v = 5; v < 21; v += 4) rect(5, v, 16, 1, "s");
    for (let v = 8; v < 20; v += 4) rect(v, 3, 1, 18, "s");
    put(19, 4, "c"); put(19, 19, "c");
    if (p1 > 0) rect(7, 7, 1 + Math.round(p1 * 9), 1, "g");
    if (p2 > 0) rect(7, 13, 1 + Math.round(p2 * 9), 1, "g");
    // 透明な目盛り板
    grp(() => {
      rect(6, y, 15, 4, "z");
      rect(6, y, 15, 1, "W"); rect(6, y + 3, 15, 1, "y");
      for (let x = 8; x <= 20; x += 2) put(x, y + 1, "x");
      const s = 6 + (f % 24);
      if (s < 20) { put(s, y + 2, "W"); put(s + 1, y + 1, "W"); }
    });
    // 木の頭
    grp(() => {
      rect(3, y - 3, 3, 10, "O"); rect(3, y - 3, 1, 10, "P"); rect(5, y - 3, 1, 10, "N");
      put(4, y - 1, "o"); put(4, y + 4, "o");
    });
    // 鉛筆
    const pencil = (x, yy) => grp(() => {
      put(x, yy, "g"); put(x + 1, yy - 1, "S");
      for (let k = 2; k < 5; k++) { put(x + k, yy - k, "o"); put(x + k + 1, yy - k, "n"); }
      put(x + 5, yy - 5, "J"); put(x + 4, yy - 5, "J");
    });
    if (px) pencil(7 + Math.round((px === 1 ? p1 : p2) * 9), px === 1 ? 7 : 13);
    else pencil(13, 20);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return t_square_ruler_8bit;
},
function(){
const alphorn_8bit = (() => {
  // アルプホルン　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", W: "#ffffff", L: "#3e2019", M: "#6b3620", N: "#9a5529", O: "#c67c3a", P: "#e8ac5c", m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", i: "#ffab3d", c: "#d02432", s: "#c6d0e2" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function map(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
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
    const n = Math.max(1, Math.abs(Math.round(x1 - x0)), Math.abs(Math.round(y1 - y0)));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 部品ごとに境界線を付けて重ねる
  function grp(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i] || !base[i]) continue;
      const x = i % S;
      if ((x > 0 && top[i - 1]) || (x < S - 1 && top[i + 1]) || top[i - S] || top[i + S]) base[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) base[i] = top[i];
  }
  // 輪郭を付けない光や粒
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, c) {
    glint(x, y, "W");
    glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    // 音の輪
    for (let k = 0; k < 3; k++) {
      const u = (f + k * 16) % 48;
      const r = 4 + u * 0.055;
      for (let a = -105; a <= -5; a += 8) {
        const an = a * Math.PI / 180;
        glint(14 + Math.cos(an) * r, 11 + Math.sin(an) * r, u < 16 ? "n" : u < 32 ? "i" : "o");
      }
    }
    // 支え
    line(7, 13, 5, 20, "M"); line(7, 13, 10, 20, "M");
    // 長い木の管
    grp(() => {
      line(3, 5, 11, 18, "N"); line(4, 5, 12, 18, "P");
      line(11, 18, 14, 19, "N"); line(12, 18, 14, 18, "P"); line(11, 19, 14, 19, "N");
      map(12, 12, [
        "NOPPPP.",
        "NOPPPPM",
        ".NOPPM.",
        ".NOPPM.",
        ".NOPM..",
        "..OPM..",
        ".NOM..."
      ]);
      for (const [x, y] of [[5, 8], [8, 13]]) { put(x, y, "L"); put(x + 1, y, "M"); }
    });
    // 開いた口
    grp(() => { ell(15.5, 11, 3.6, 1.7, "P"); ell(15.5, 11, 2.2, 0.8, "L"); });
    // 花飾りと吹き口
    put(14, 15, "W"); put(16, 15, "W"); put(15, 14, "W"); put(15, 16, "W"); put(15, 15, "c");
    grp(() => { rect(2, 3, 2, 2, "o"); put(2, 3, "s"); put(3, 4, "n"); });
    if (f % 24 < 8) sparkle(18, 17, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return alphorn_8bit;
}
]);
