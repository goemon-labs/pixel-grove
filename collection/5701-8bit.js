window.pixelBatch("5701-8bit",[
function(){
const laser_level_8bit = (() => {
  // 墨出しレーザー器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function beam(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => glint(x, y, c)); }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const o = Math.round(Math.sin(ph));
    // 三脚
    line(10, 15, 6, 19, "#aab3cf"); line(12, 15, 16, 19, "#737b9c"); line(11, 15, 11, 19, "#636b87");
    part(() => rect(8, 14, 7, 1, "#3e445c"));
    // 黄色い本体
    part(() => {
      rect(8 + o, 6, 7, 7, "#ffc423");
      rect(8 + o, 6, 7, 1, "#ffe877");
      rect(8 + o, 12, 7, 1, "#d98e12");
      rect(14 + o, 7, 1, 6, "#d98e12");
    });
    part(() => { rect(9 + o, 4, 5, 1, "#636b87"); rect(10 + o, 3, 3, 1, "#98a1bd"); });
    const cx = 11 + o, cy = 9;
    rect(cx - 1, cy - 1, 3, 3, "#3e445c");
    // 十字の光
    const t = f < 16 ? f / 15 : f < 38 ? 1 : 1 - (f - 38) / 12;
    const L = Math.round(2 + 8 * t), V = Math.round(2 + 6 * t);
    const c = f % 4 < 2 ? "#ff2a4d" : "#ff4f6a";
    beam(cx - 2, cy, Math.max(1, cx - L), cy, c);
    beam(cx + 2, cy, Math.min(20, cx + L), cy, c);
    beam(cx, cy - 2, cx, Math.max(1, cy - V), c);
    beam(cx, cy + 2, cx, cy + Math.round(2 + 2 * t), c);
    star(cx, cy, 1, f % 12 < 6 ? "#ff2a4d" : "#ff9aa6", "#ffffff");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return laser_level_8bit;
},
function(){
const gearwork_room_8bit = (() => {
  // 時計塔の歯車部屋　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    // れんがの壁
    rect(2, 2, 18, 18, "#4a2b3d");
    for (let y = 4; y < 20; y += 4) {
      for (let x = (y % 8 ? 3 : 6); x < 18; x += 6) rect(x, y, 3, 1, "#63394a");
    }
    // 裏返しの文字盤
    part(() => {
      ell(11, 7, 4.6, 4.6, "#dda032");
      ell(11, 7, 3.3, 3.3, f % 24 < 12 ? "#fff6cf" : "#ffe9a8");
      line(11, 7, 11, 5, "#4a2418"); line(11, 7, 9, 7, "#4a2418");
    });
    const A = ["..g.g..", ".ggggg.", "gg...gg", ".g.s.g.", "gg...gg", ".ggggg.", "..g.g.."];
    const B = ["...g...", ".ggggg.", ".g...g.", "gg.s.gg", ".g...g.", ".ggggg.", "...g..."];
    const turn = Math.floor(f / 4) % 2;
    part(() => art(2, 11, turn ? B : A, { g: "#ffcb3d", s: "#e6ecfb" }));
    part(() => art(13, 8, turn ? A : B, { g: "#f4894a", s: "#e6ecfb" }));
    const S1 = [".g.g.", "ggggg", ".g.g.", "ggggg", ".g.g."];
    const S2 = ["..g..", ".ggg.", "gg.gg", ".ggg.", "..g.."];
    part(() => art(2, 2, turn ? S1 : S2, { g: "#f4894a" }));
    part(() => art(15, 2, turn ? S2 : S1, { g: "#ffcb3d" }));
    // 振り子
    const sw = Math.round(2 * Math.sin(ph * 2));
    part(() => {
      line(11, 12, 11 + sw, 16, "#e6ecfb");
      rect(10 + sw, 16, 3, 3, "#ffd56a");
    });
    rect(2, 19, 18, 1, "#8a4626");
    for (let i = 0; i < 3; i++) glint(7 + i * 4, 3 + ((f + i * 16) % 48 >> 2), "#ffe9a8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return gearwork_room_8bit;
},
function(){
const glowworm_cave_8bit = (() => {
  // 土ボタルの光る洞窟　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    ell(10.5, 11, 9, 9, "#17142c");
    // 水面
    rect(3, 15, 16, 4, "#123350");
    rect(5, 19, 12, 1, "#123350");
    // 岩天井と左右の岩
    part(() => {
      art(2, 2, [
        "....rrRRRRrr......",
        "..rRRrrrrrrRRrr...",
        ".rrrrddrrddrrrrrr.",
        "rrdd..d....d..ddrr",
        "rd..............dr"
      ], { r: "#433d63", R: "#625c85", d: "#2d2848" });
      rect(2, 7, 2, 9, "#433d63"); rect(18, 7, 2, 9, "#2d2848");
      rect(2, 16, 3, 3, "#625c85"); rect(17, 16, 3, 3, "#433d63");
    });
    // 光る糸と映り込み
    [[5, 5, 6], [7, 6, 3], [9, 5, 8], [11, 6, 4], [13, 5, 7], [16, 6, 5]].forEach((t, i) => {
      const x = t[0], y0 = t[1], len = t[2];
      for (let k = 0; k < len; k++) px(x, y0 + k, "#2f6a7c");
      const w = Math.sin(ph * 2 - x * 0.6);
      const c = w > 0.4 ? "#e8fff6" : w > -0.3 ? "#5ff5cf" : "#2fb5ad";
      px(x, y0 + len, c);
      if (w > 0.6) star(x, y0 + len, 1, "#5ff5cf", "#ffffff");
      if (i % 2 === 0) px(x, y0 + 2, w < 0 ? "#8ff0dc" : "#3b8f8e");
      const rx = x + Math.round(0.7 * Math.sin(ph * 2 + i));
      px(rx, 17 + (i % 2), w > 0.4 ? "#8ff0dc" : "#2f9aa0");
    });
    const s = (f >> 2) % 6;
    rect(4 + s, 16, 2, 1, "#2b6d86");
    rect(14 - s, 18, 2, 1, "#2b6d86");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return glowworm_cave_8bit;
},
function(){
const lucky_rake_8bit = (() => {
  // 酉の市の縁起熊手　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    // 柄と扇形の熊手
    part(() => { rect(10, 15, 2, 5, "#dcb848"); rect(10, 18, 2, 1, "#7c5a1c"); });
    part(() => {
      for (let y = 4; y <= 16; y++) {
        for (let x = 2; x <= 19; x++) {
          const d = ((x - 10.5) / 8.8) ** 2 + ((y - 12) / 8.6) ** 2;
          if (d > 1.05 || (y > 11 && Math.abs(x - 10.5) > 8.5 - (y - 11) * 1.6)) continue;
          px(x, y, d > 0.68 ? "#f7e083" : Math.floor(Math.atan2(17 - y, x - 10.5) * 7) % 2 ? "#b08a2c" : "#dcb848");
        }
      }
    });
    [2, 5, 16, 19].forEach(x => px(x, x < 3 || x > 18 ? 14 : 5, "#b08a2c"));
    part(() => { ell(5, 8, 1.8, 1.6, "#2f9648"); ell(16, 8, 1.8, 1.6, "#2f9648"); px(4, 7, "#6cc55c"); px(15, 7, "#6cc55c"); });
    // 鶴
    const wing = Math.round(Math.sin(ph * 2));
    part(() => {
      line(7, 3 - Math.min(0, wing), 9, 5, "#d5d3e6");
      line(14, 3 - Math.min(0, wing), 12, 5, "#f4f1f8");
      rect(9, 4, 4, 2, "#ffffff");
      rect(11, 2, 2, 2, "#ffffff");
    });
    px(11, 2, "#ea4138"); px(13, 3, "#e0a020");
    // お多福
    part(() => {
      art(7, 7, [
        ".hhhhhh.",
        "hhhwwhhh",
        "hwwwwwwh",
        "hkkwwkkh",
        "hpwwwwph",
        ".wwrrww.",
        "..wwww.."
      ], { h: "#2e2238", w: "#fde6d2", k: "#251728", p: "#ff8d86", r: "#ea4138" });
    });
    // 揺れる小判
    [[2, 0], [17, 1.6]].forEach(s => {
      const d = Math.round(0.8 * Math.sin(ph * 2 + s[1]));
      part(() => art(s[0] + d, 11, [".g.", "gGg", "gng", "ggg", ".n."].map(r => r), { g: "#ffcb3d", G: "#fff09a", n: "#cf8d1e" }));
    });
    // 紅白の飾り
    part(() => {
      rect(8, 15, 6, 2, "#ffcb3d");
      rect(8, 15, 1, 3, "#ea4138"); rect(13, 15, 1, 3, "#ea4138");
      rect(10, 15, 2, 2, "#ffffff");
    });
    [[3, 3], [18, 3], [5, 18], [17, 18]].forEach((s, i) => {
      const t = (f + i * 8) % 24;
      if (t < 8) star(s[0], s[1], t < 2 || t > 5 ? 0 : 1, "#ffb200", "#fff7c0");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return lucky_rake_8bit;
},
function(){
const shofar_8bit = (() => {
  // 羊の角笛ショファル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph));
    const pts = [];
    const q = (a, b, c, t) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;
    for (let i = 0; i <= 8; i++) pts.push([q(6, 5, 10, i / 8), q(9, 16, 17, i / 8)]);
    for (let i = 1; i <= 9; i++) pts.push([q(10, 17, 16, i / 9), q(17, 18, 8, i / 9)]);
    // 反った琥珀色の角
    part(() => {
      pts.forEach((p, i) => ell(p[0], p[1] + bob, 0.7 + 2.1 * i / 17, 0.7 + 2.1 * i / 17, "#d28a2c"));
      pts.forEach((p, i) => { if (i > 3) px(p[0] - 0.6, p[1] - 0.8 * i / 9 + bob, "#f6bd55"); });
      pts.forEach((p, i) => { if (i > 5) px(p[0] + 0.8, p[1] + 1.6 * i / 17 + bob, "#a25a1c"); });
    });
    // ねじれの節
    const hi = Math.floor((f % 24) / 6);
    [4, 8, 11, 14].forEach((i, n) => {
      const p = pts[i], a = pts[i - 1], b = pts[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, r = 0.4 + 1.8 * i / 17;
      for (let k = -r; k <= r; k += 0.7) px(p[0] + nx * k, p[1] + ny * k + bob, hi === n ? "#ffe29a" : "#6b3414");
      if (hi === n) star(p[0], p[1] + bob, 1, "#ffe29a", "#ffffff");
    });
    // 先端の開口
    part(() => { ell(16, 7 + bob, 3.4, 2, "#f6bd55"); ell(16, 7 + bob, 2.1, 0.9, "#3b1a10"); });
    part(() => rect(5, 8 + bob, 3, 1, "#ffe29a"));
    // 音の扇形
    ["#ff7a18", "#ffab1f", "#e2557a"].forEach((c, i) => {
      const r = 2.5 + (i + (f % 12) / 12) * 1.6;
      for (let a = Math.PI * 1.02; a <= Math.PI * 1.6; a += 0.8 / r) glint(6 + r * Math.cos(a), 8 + bob + r * Math.sin(a), c);
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return shofar_8bit;
},
function(){
const blinking_lashes_8bit = (() => {
  // ぱちぱちまつげ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    let shut = 0;
    for (const s of [14, 32]) {
      const t = f - s;
      if (t >= 0 && t < 6) shut = [1, 2, 2, 2, 1, 1][t];
    }
    const pal = { k: "#251728", w: "#ffffff", s: "#cfc6e2", i: "#5a37a0", l: "#c9a2ff", p: "#160c28", h: "#ffd3bb" };
    const rows = [
      [".kkkkkk.", "kswiiwsk", ".wippiw.", ".wwppww.", "..wllw.."],
      ["........", ".hhhhhh.", "kkkkkkkk", ".wippiw.", "..wllw.."]
    ][shut];
    for (const side of [0, 1]) {
      const X = x => side ? 21 - x : x;
      if (rows) part(() => art(side ? 12 : 2, 10, side ? rows.map(r => [...r].reverse().join("")) : rows, pal));
      // 長く反ったまつげ
      const tip = f % 24 < 12 ? 0 : 1;
      if (shut < 2) {
        const dy = shut ? 2 : 0;
        [[3, 9], [2, 8], [1, 8 - tip], [5, 9], [5, 8], [4, 7], [7, 9], [7, 8], [8, 7 - tip]].forEach(p => glint(X(p[0]), p[1] + dy, "#251728"));
      } else {
        [[2, 12], [3, 13], [4, 14], [5, 14], [6, 14], [7, 14], [8, 13], [9, 12], [2, 14], [4, 15], [7, 15], [9, 14]].forEach(p => glint(X(p[0]), p[1], "#251728"));
      }
      // 眉とほお
      const up = shut ? 1 : 0;
      for (let k = 3; k <= 7; k++) glint(X(k), (k === 3 ? 4 : 3) + up, "#8e5044");
      glint(X(8), 4 + up, "#8e5044");
      part(() => { rect(side ? 15 : 4, 18, 3, 2, "#ff8f9c"); px(X(4), 18, "#ffc4c4"); });
    }
    // まつげの先の星
    [[2, 0, "#ffb200"], [19, 8, "#ff6fae"]].forEach(s => {
      const t = (f + s[1]) % 16;
      const hop = Math.round(2 * Math.sin(Math.PI * t / 16));
      star(s[0], 5 - hop, t > 3 && t < 12 ? 1 : 0, s[2], "#fff7c0");
    });
    if (f % 24 < 14) star(10, 18 - (f % 24 >> 2), 0, "#ff6fae");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return blinking_lashes_8bit;
},
function(){
const kagome_circle_8bit = (() => {
  // かごめかごめの輪　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const KIM = [["#ea4138", "#bd2233"], ["#3e8fe0", "#2560b4"], ["#ffcb3d", "#cf8d1e"], ["#38b56e", "#218556"], ["#d45cc4", "#a036a0"]];
    const moving = f < 36;
    const rot = moving ? f / 36 * TAU : 0;
    const list = [];
    for (let i = 0; i < 5; i++) {
      const a = rot + i * TAU / 5 - Math.PI / 2;
      list.push({ i, a, x: Math.round(11.5 + 7.4 * Math.cos(a)), y: Math.round(13 + 6 * Math.sin(a)) });
    }
    // つないだ手
    list.forEach((k, i) => {
      const n = list[(i + 1) % 5];
      line(k.x, k.y, n.x, n.y, "#eab08a");
    });
    function kid(k) {
      const hop = moving && ((f >> 1) + k.i) % 2 ? 1 : 0;
      const x = k.x, y = k.y - hop, c = KIM[k.i];
      const back = Math.sin(k.a) > 0.5;
      part(() => {
        rect(x - 1, y, 3, 3, c[0]);
        rect(x + 1, y, 1, 3, c[1]);
        rect(x - 1, y - 3, 3, 3, "#8a5236");
        if (!back) { rect(x - 1, y - 2, 3, 2, "#ffd0ac"); px(x - 1, y - 2, "#251728"); px(x + 1, y - 2, "#251728"); }
      });
    }
    const sorted = list.slice().sort((a, b) => a.y - b.y);
    sorted.filter(k => k.y < 13).forEach(kid);
    // 中央のしゃがんだ子
    part(() => {
      rect(9, 14, 6, 3, "#b2aedc");
      rect(9, 16, 6, 1, "#7a76a8");
      rect(10, 10, 4, 4, "#4a3350");
      rect(11, 9, 2, 1, "#ea4138");
      px(10, 13, "#ffd0ac"); px(13, 13, "#ffd0ac");
    });
    sorted.filter(k => k.y >= 13).forEach(kid);
    if (!moving) {
      const t = f - 36;
      [[4, 5], [19, 5], [4, 20], [19, 20]].forEach((s, i) => {
        const u = (t + i * 2) % 8;
        star(s[0], s[1], u < 2 ? 0 : u < 6 ? 2 : 1, "#ffb200", "#fff7c0");
      });
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return kagome_circle_8bit;
},
function(){
const standing_desk_8bit = (() => {
  // 昇降式の立ち机　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const ease = t => t * t * (3 - 2 * t);
    const up = f < 6 ? 0 : f < 20 ? ease((f - 6) / 14) : f < 30 ? 1 : f < 44 ? 1 - ease((f - 30) / 14) : 0;
    const top = Math.round(13 - 4 * up);
    // 二本脚
    for (const x of [4, 15]) {
      part(() => { rect(x + 1, top + 2, 1, 18 - top - 2, "#aab3cf"); rect(x, 16, 3, 3, "#636b87"); });
      part(() => rect(x - 1, 19, 5, 1, "#3e445c"));
    }
    rect(7, 17, 8, 1, "#3e445c");
    // 天板
    part(() => { rect(2, top, 18, 2, "#bd6c34"); rect(2, top, 18, 1, "#e79c55"); });
    // 操作部
    const moving = (f >= 6 && f < 20) || (f >= 30 && f < 44);
    part(() => rect(13, top + 2, 5, 2, "#3e445c"));
    rect(14, top + 2, 2, 1, moving && f % 4 < 2 ? "#d8fbff" : "#4fd6f0");
    px(17, top + 2, f >= 6 && f < 20 ? "#8dff7a" : f >= 30 && f < 44 ? "#ff8a5a" : "#2f7a46");
    // 植物
    const s = Math.round(Math.sin(ph * 2) * 0.7);
    part(() => art(3 + s, top - 6, ["..l..", "g.l.g", ".glg."], { g: "#38b56e", l: "#8ae29c" }));
    part(() => { rect(3, top - 3, 5, 1, "#f49a6a"); rect(4, top - 2, 3, 2, "#d8683c"); });
    // マグ
    part(() => {
      rect(13, top - 4, 4, 4, "#3e8fe0");
      rect(13, top - 4, 1, 4, "#86c4ff");
      rect(13, top - 4, 4, 1, "#6a3420");
      px(17, top - 3, "#2560b4"); px(18, top - 2, "#2560b4"); px(17, top - 1, "#2560b4");
    });
    for (let k = 0; k < 2; k++) {
      const y = top - 6 - ((k * 2 + (f >> 2)) % 4);
      glint(14 + k + ((f >> 3) + k) % 2, y, "#9a98bc");
    }
    if (moving) {
      const y = top - 4 + (f < 20 ? -1 : 1) * ((f % 6) >> 1);
      const d = f < 20 ? 1 : -1;
      glint(10, y, "#2aa8d8"); glint(9, y + d, "#2aa8d8"); glint(11, y + d, "#2aa8d8");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return standing_desk_8bit;
},
function(){
const sbiten_8bit = (() => {
  // 蜂蜜香るスビテン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.05) px(x, y, c);
      }
    }
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  // 輪郭を付けない光やしぶき
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function star(x, y, r, c, core) {
    for (let k = 1; k <= r; k++) { glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c); }
    glint(x, y, core || c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    // 取っ手
    line(4, 9, 2, 11, "#ffcb3d"); line(2, 11, 4, 14, "#cf8d1e");
    // 脚と台
    part(() => { rect(6, 16, 5, 2, "#a84522"); rect(4, 18, 9, 2, "#de7132"); });
    // 銅の胴
    part(() => {
      ell(8.5, 12, 5.4, 4.6, "#de7132");
      rect(13, 11, 1, 4, "#a84522");
      rect(3, 10, 11, 1, "#ffcb3d");
      rect(5, 11, 1, 3, "#ffb067");
      rect(8, 12, 2, 3, "#ffcb3d");
      px(8, 12, "#fff09a");
    });
    part(() => { rect(5, 7, 8, 1, "#de7132"); rect(7, 5, 4, 2, "#a84522"); rect(8, 3, 2, 2, "#ffcb3d"); });
    // 蛇口
    part(() => { rect(14, 11, 4, 1, "#ffcb3d"); rect(17, 12, 1, 2, "#cf8d1e"); rect(15, 9, 1, 2, "#cf8d1e"); rect(14, 9, 3, 1, "#ffe877"); });
    // 杯
    part(() => {
      rect(14, 17, 5, 1, "#ffcb3d"); rect(15, 18, 3, 2, "#cf8d1e");
      rect(14, 16, 5, 1, "#e08a10");
      px(19, 17, "#aab3cf"); px(19, 18, "#aab3cf");
    });
    // 注がれる流れ
    for (let y = 14; y <= 16; y++) {
      glint(17, y, (y - (f >> 1)) % 2 ? "#ffbb2a" : "#ffe37a");
    }
    if (f % 8 < 4) glint(15, 15, "#e08a10"); else glint(19, 14, "#e08a10");
    // 香辛料の星
    px(15 + Math.round(Math.sin(ph * 2) * 0.6 + 0.4), 16, "#8a3a14");
    [[16, 6, 0], [3, 4, 16], [19, 8, 32]].forEach(s => {
      const t = (f + s[2]) % 48;
      if (t < 30) star(s[0], s[1] - (t >> 4), t % 10 < 5 ? 1 : 0, "#c25a18", "#ffd45a");
    });
    // 湯気
    for (const s of [[4, 0], [13, 5]]) {
      for (let k = 0; k < 5; k++) {
        if ((k - (f >> 1) + 48 + s[1]) % 6 < 4) glint(s[0] + Math.round(Math.sin(k / 1.3 - ph * 3 + s[1]) * 0.8), 6 - k, "#9c98c4");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sbiten_8bit;
},
function(){
const sock_monkey_8bit = (() => {
  // 靴下で作ったおさるさん　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= S - 3 && y <= S - 3) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function walk(x0, y0, x1, y1, fn) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) fn(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), i);
  }
  function line(x0, y0, x1, y1, c) { walk(x0, y0, x1, y1, (x, y) => px(x, y, c)); }
  // 重なる部品に専用の輪郭を付けて合成する
  function part(fn) {
    const base = g;
    const layer = g = new Array(S * S).fill("");
    fn();
    g = base;
    for (let i = S; i < S * S - S; i++) {
      if (layer[i]) base[i] = layer[i];
      else if (base[i] && (layer[i - 1] || layer[i + 1] || layer[i - S] || layer[i + S])) base[i] = K;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = q[2]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f, ph) {
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    const sway = Math.round(Math.sin(ph));
    const A = "#a87654", B = "#7c5038", C = "#f4e8d2", R = "#ea4138";
    // しっぽ
    part(() => {
      line(14, 16 + bob, 18, 17, A); line(18, 17, 19 + Math.min(0, sway), 11 + bob, A);
      rect(18 + Math.min(0, sway), 9 + bob, 2, 2, R);
    });
    // 脚
    for (const d of [-1, 1]) {
      const fx = Math.round(10.5 + d * 4 + Math.sin(ph + d) * 0.8);
      part(() => { line(10.5 + d * 2, 15 + bob, fx, 18, A); line(10.5 + d * 1, 15 + bob, fx - d, 18, A); });
      part(() => { rect(fx - 1, 19, 3, 1, C); rect(fx - 1, 18, 3, 1, R); });
    }
    // 腕
    for (const d of [-1, 1]) {
      const hy = 14 + Math.round(1.6 * Math.sin(ph + (d > 0 ? Math.PI : 0)));
      part(() => { line(10.5 + d * 3, 13 + bob, 10.5 + d * 8, hy, A); line(10.5 + d * 3, 14 + bob, 10.5 + d * 7, hy + 1, B); });
      part(() => { rect(d < 0 ? 2 : 18, hy, 2, 1, R); rect(d < 0 ? 2 : 18, hy + 1, 2, 2, C); });
    }
    // 胴
    part(() => { rect(8, 13 + bob, 6, 5, A); rect(9, 14 + bob, 4, 3, C); px(10, 14 + bob, R); px(10, 16 + bob, R); });
    // 耳と頭
    for (const x of [3, 17]) part(() => { rect(x, 6 + bob, 2, 4, A); rect(x, 7 + bob, 2, 2, C); });
    part(() => {
      rect(7, 4 + bob, 8, 1, A);
      rect(6, 5 + bob, 10, 7, A);
      rect(5, 6 + bob, 12, 5, A);
      px(5, 9 + bob, "#d8c0a4"); px(16, 7 + bob, "#d8c0a4"); px(11, 5 + bob, "#d8c0a4");
    });
    // 帽子
    part(() => { rect(9, 2 + bob, 4, 1, "#ffffff"); rect(8, 3 + bob, 6, 1, R); rect(7, 4 + bob, 8, 1, "#ffffff"); });
    // 赤いかかとの口元
    rect(7, 9 + bob, 8, 1, C);
    rect(6, 10 + bob, 10, 2, C);
    rect(7, 12 + bob, 8, 1, C);
    rect(7, 11 + bob, 8, 1, R); rect(8, 10 + bob, 6, 1, R);
    rect(8, 11 + bob, 6, 1, "#7a1228");
    // ボタンの目
    for (const x of [7, 12]) {
      rect(x, 6 + bob, 3, 3, C);
      if (f % 24 > 21) rect(x, 7 + bob, 3, 1, K);
      else { rect(x + (x < 10 ? 1 : 0), 6 + bob, 2, 3, K); px(x + (x < 10 ? 1 : 0), 6 + bob, "#ffffff"); }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * TAU / N);
    flush();
    return canvas;
  };
})();
return sock_monkey_8bit;
}
]);
