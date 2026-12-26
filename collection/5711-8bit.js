window.pixelBatch("5711-8bit",[
function(){
const steeplechase_8bit = (() => {
  // 水濠を跳ぶ障害走　12fps・48コマ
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
    // 水濠と地面
    part(() => { rect(10, 17, 10, 3, "#1f7fc4"); rect(10, 17, 10, 1, "#39aee8"); });
    for (let i = 0; i < 2; i++) rect(12 + ((i * 4 + (f >> 2)) % 6), 18 + i, 2, 1, "#9be4ff");
    part(() => rect(2, 18, 4, 2, "#d0663a"));
    // 太い木の障害
    part(() => rect(8, 15, 2, 5, "#8a4626"));
    part(() => { rect(6, 14, 6, 2, "#bd6c34"); rect(6, 14, 6, 1, "#e79c55"); px(11, 15, "#ffdca0"); });
    // 走者
    const lerp = (a, b, t) => a + (b - a) * t;
    let x, y, pose;
    if (f < 10) { x = lerp(5, 6, f / 10); y = lerp(13, 11, f / 10); pose = "run"; }
    else if (f < 18) { x = lerp(6, 9, (f - 10) / 8); y = lerp(10, 9, (f - 10) / 8); pose = "step"; }
    else if (f < 30) { const t = (f - 18) / 12; x = lerp(9, 13, t); y = lerp(9, 13, t) - 2 * Math.sin(Math.PI * t); pose = "air"; }
    else if (f < 42) { x = lerp(13, 14, (f - 30) / 12); y = 14 - (f - 30) / 12; pose = "land"; }
    else { const t = (f - 42) / 6; x = lerp(14, 5, t); y = 13 - 3 * Math.sin(Math.PI * t); pose = "air"; }
    x = Math.round(x); y = Math.round(y);
    const sw = f % 8 < 4;
    const [fl, bl] = {
      run: sw ? [[4, 4], [-2, 3]] : [[1, 5], [-3, 3]],
      step: [[5, 2], [-3, 4]],
      air: [[6, 2], [-4, 2]],
      land: [[3, 5], [-2, 5]]
    }[pose];
    part(() => {
      line(x, y + 1, x + bl[0], y + bl[1], "#b56a44");
      line(x + 2, y + 1, x + fl[0], y + fl[1], "#f6b88c");
      px(x + bl[0] - 1, y + bl[1], "#ffffff"); px(x + fl[0] + 1, y + fl[1], "#ffffff");
    });
    part(() => {
      rect(x, y - 3, 4, 4, "#ea4138");
      rect(x, y - 3, 1, 4, "#bd2233");
      rect(x, y + 1, 4, 1, "#2e5cb0");
      rect(x + 1, y - 7, 4, 4, "#f6b88c");
      rect(x + 1, y - 7, 4, 1, "#6e3a30"); px(x + 1, y - 5, "#6e3a30");
      rect(x + 1, y - 6, 4, 1, "#ffffff");
      px(x + 3, y - 5, K);
    });
    // 腕
    const up = pose === "air" || pose === "step";
    line(x + 3, y - 2, x + (up ? 6 : 5), y + (up ? -4 : sw ? -1 : 0), "#f6b88c");
    line(x, y - 2, x - 2, y + (up ? -3 : sw ? 0 : -2), "#dc9064");
    // しぶき
    if (f >= 28 && f < 46) {
      const t = (f - 28) / 17;
      const h = Math.sin(Math.PI * Math.min(1, t * 1.15));
      for (const d of [-2, -1, 1, 2]) {
        const dx = 15 + d * (1 + 1.5 * t), dy = 17 - h * (Math.abs(d) === 1 ? 7 : 4);
        beam(15 + d, 17, dx, dy, "#39aee8");
        glint(dx, dy - 1, "#9be4ff");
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
return steeplechase_8bit;
},
function(){
const yorkshire_pudding_8bit = (() => {
  // ふくらむヨークシャープディング　12fps・48コマ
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
    const rise = f < 18 ? ease(f / 18) : f < 40 ? 1 : 1 - ease((f - 40) / 8);
    const top = Math.round(10 - 2 * rise);
    // 焼き型
    part(() => {
      rect(2, 16, 18, 1, "#c6cde2");
      rect(5, 17, 12, 3, "#8a93b0");
      rect(5, 17, 2, 3, "#c6cde2"); rect(15, 17, 2, 3, "#555b78"); rect(10, 17, 1, 3, "#555b78");
    });
    // ふくらむ生地
    part(() => {
      rect(5, top + 2, 12, 14 - top, "#e89a2a");
      rect(4, top + 1, 4, 5, "#ffc850"); rect(5, top, 4, 2, "#ffc850");
      rect(14, top + 1, 4, 5, "#e89a2a"); rect(13, top, 4, 2, "#e89a2a");
      rect(16, top + 2, 2, 4, "#c06a18");
      rect(4, 13, 3, 3, "#ffc850"); rect(15, 13, 3, 3, "#c06a18");
      rect(5, top + 1, 2, 1, "#ffe58c"); rect(8, top + 6, 2, 1, "#ffe58c"); px(12, 14, "#ffe58c"); px(13, 15, "#c06a18");
    });
    // 中空のくぼみ
    part(() => {
      rect(8, top + 1, 6, 1, "#8a4210");
      rect(7, top + 2, 8, 2, "#8a4210");
      rect(8, top + 4, 6, 1, "#c06a18");
      if (f >= 16 && f < 45) { rect(8, top + 3, 6, 1, "#a85422"); px(9, top + 3, "#d8843c"); }
    });
    // 肉汁の器
    const pour = f >= 12 && f < 36;
    const o = pour ? 0 : 1;
    part(() => {
      if (pour) art(14 + o, 2, ["..www", ".wwww", "wbbw.", ".ww.."], { w: "#f4f1f8", b: "#3e78d0" });
      else art(14 + o, 2, ["wwww.", "bbbww", ".www."], { w: "#f4f1f8", b: "#3e78d0" });
    });
    if (pour) {
      for (let y = 5; y <= top + 3; y++) glint(y < 7 ? 14 : 13, y, (y + (f >> 1)) % 3 ? "#773314" : "#d8843c");
      if (f % 4 < 2) glint(10, top, "#a85422"); else glint(15, top, "#a85422");
    }
    // 湯気
    for (let j = 0; j < 2; j++) {
      for (let k = 0; k < 4; k++) {
        if ((k + (f >> 1)) % 6 < 4) glint(4 + j * 5 + Math.round(Math.sin(k / 1.2 - ph * 3 + j * 2) * 0.8), top - 2 - k, "#b4b0d0");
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
return yorkshire_pudding_8bit;
},
function(){
const season_reward_track_8bit = (() => {
  // 段階報酬の季節道　12fps・48コマ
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
    // 盤面
    part(() => { rect(2, 5, 18, 15, "#2c3470"); rect(2, 5, 18, 1, "#6270c4"); });
    // 旗と星
    part(() => { rect(5, 3, 12, 3, "#ea4138"); rect(5, 3, 12, 1, "#ff7d62"); });
    part(() => { art(9, 2, ["..g.", "gGgg", ".gg.", "g..g"].map(r => r), { g: "#ffcb3d", G: "#fff09a" }); });
    const prog = Math.min(1, f / 32);
    const end = 4 + 11 * prog;
    // 進み具合の線
    rect(4, 16, 11, 1, "#7a82a0");
    rect(4, 16, Math.round(end - 3), 1, "#34d696");
    if (prog < 1) star(end, 16, 1, "#b4ffd4", "#ffffff");
    const lit = [4, 8, 12].map(x => end >= x);
    [4, 8, 12].forEach((x, i) => {
      part(() => {
        rect(x - 1, 15, 3, 3, lit[i] ? "#ffcb3d" : "#7a82a0");
        px(x, 16, lit[i] ? "#34d696" : "#33364e");
      });
      const since = f - Math.ceil((x - 4) / 11 * 32);
      if (lit[i] && since < 6) star(x, 16, 2, "#ffe477", "#ffffff");
    });
    // 報酬の印
    const y = i => 9 - (lit[i] ? Math.round(Math.abs(Math.sin(ph * 2 + i))) : 0);
    part(() => art(3, y(0), [".g.", "gng", "gng", ".g."], { g: "#ffcb3d", n: "#cf8d1e" }));
    part(() => art(7, y(1), ["lll", "cbb", ".b."], { l: "#b8f4ff", c: "#3ec6f4", b: "#1f78c8" }));
    part(() => art(11, y(2), [".w.", ".c.", "pPp", "ppp"], { w: "#bd6c34", c: "#f4f1f8", p: "#a036a0", P: "#ff9ce4" }));
    // 宝箱
    const open = f >= 33;
    const shake = !open && f >= 27 ? (f % 2 ? 1 : 0) : 0;
    part(() => {
      rect(14 + shake, 14, 5, 4, "#bd2233");
      rect(14 + shake, 14, 5, 1, "#ffcb3d");
      rect(16 + shake, 15, 1, 2, "#fff09a");
      if (open) rect(14, 13, 5, 1, "#ffcb3d");
    });
    part(() => {
      if (open) { const lift = f < 35 ? 1 : 0; rect(14, 9 + lift, 5, 2, "#ea4138"); rect(14, 10 + lift, 5, 1, "#ffcb3d"); }
      else rect(14 + shake, 12, 5, 2, "#ea4138");
    });
    if (open) {
      [[14, 12], [16, 11], [18, 12]].forEach((s, i) => {
        if (((f >> 1) + i) % 3 === 0) star(s[0], s[1], 1, "#ffc423", "#fff09a");
        else glint(s[0], s[1], "#fff09a");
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
return season_reward_track_8bit;
},
function(){
const golden_spurs_8bit = (() => {
  // 金の拍車　12fps・48コマ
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
    function spur(x, y, phase) {
      // 金の踵金具と軸
      part(() => {
        art(x, y, [
          "GGGGGG....",
          "gggggGG...",
          "......GG..",
          "......gGGG",
          "......gg..",
          "nnnnngg...",
          "nnnnnn...."
        ], { G: "#ffe877", g: "#ffcb3d", n: "#cf8d1e" });
      });
      // 革帯と尾錠
      part(() => { rect(x + 2, y - 1, 2, 9, "#93492a"); rect(x + 2, y - 1, 1, 9, "#c06e3e"); });
      part(() => { rect(x + 1, y + 2, 4, 3, "#e6ecfb"); rect(x + 2, y + 3, 2, 1, "#66301c"); });
      // 回る星の歯車
      const turn = (Math.floor(f / 4) + phase) % 2;
      part(() => art(x + 10, y + 1, turn
        ? ["g...g", ".ggg.", ".gsg.", ".ggg.", "g...g"]
        : ["..g..", ".ggg.", "ggsgg", ".ggg.", "..g.."], { g: "#ffcb3d", s: "#66301c" }));
      px(x + 11, y + 2, "#fff09a");
    }
    spur(2, 3, 0);
    spur(5, 12, 1);
    // 音と光
    if (f % 12 < 6) { glint(18, 2, "#e89a10"); glint(19, 3, "#e89a10"); glint(20, 18, "#e89a10"); glint(19, 19, "#e89a10"); }
    [[11, 2, 0], [2, 15, 12], [19, 11, 6]].forEach(s => {
      const u = (f + s[2]) % 24;
      if (u < 8) star(s[0], s[1], u < 2 || u > 5 ? 0 : 1, "#ffb200", "#fff7c0");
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
return golden_spurs_8bit;
},
function(){
const cochlear_implant_8bit = (() => {
  // 人工内耳の体外機　12fps・48コマ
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
    const b = Math.round(Math.sin(ph) * 0.6);
    // ケーブル
    const cable = [[8, 7], [9, 5], [10, 4], [11, 3], [12, 3], [13, 4], [14, 5], [15, 6], [15, 7], [15, 8], [15, 9]];
    cable.forEach(p => px(p[0], p[1], "#636b87"));
    // 耳かけフック
    part(() => { line(8, 8 + b, 6, 5 + b, "#d8def0"); line(6, 5 + b, 4, 5 + b, "#d8def0"); line(4, 5 + b, 3, 8 + b, "#ffffff"); });
    // 本体
    part(() => {
      art(5, 8 + b, [".lss..", "lssss.", ".ssssd", "..sssd", "..sssd", ".lssd.", ".ssd.."], { l: "#e2e8f8", s: "#b4bdda", d: "#8089ac" });
    });
    part(() => { rect(5, 15 + b, 3, 3, "#3e445c"); rect(5, 15 + b, 1, 2, "#636b87"); });
    rect(8, 11 + b, 1, 2, "#5ff5ff"); px(6, 17 + b, "#8dff7a");
    // 送信コイル
    part(() => { ell(15.5, 13.5, 4, 4, "#b4bdda"); ell(15.5, 13.5, 2.6, 2.6, "#262a3c"); });
    const dots = [[15, 11], [17, 12], [18, 14], [17, 15], [15, 16], [13, 15], [13, 14], [13, 12]];
    const step = Math.floor((f % 24) / 3);
    dots.forEach((p, i) => px(p[0], p[1], i === step ? "#d8fbff" : i === (step + 7) % 8 ? "#3ec6f4" : "#1c4a7a"));
    rect(15, 13, 2, 2, step < 4 ? "#3ec6f4" : "#1f78c8");
    // 信号の点
    const k = Math.floor((f % 16) / 16 * cable.length);
    glint(cable[k][0], cable[k][1], "#5ff5ff");
    // 音の波
    const w = Math.floor((f % 16) / 16 * 3);
    [[2, 14, 1], [3, 14, 2]].forEach((p, i) => {
      const c = (w + i) % 2 ? "#1f78c8" : "#3ea6f4";
      if (i === 0 || w > 0) for (let y = -p[2]; y <= p[2]; y++) glint(p[0] - (Math.abs(y) === p[2] ? 1 : 0), p[1] + y, c);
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
return cochlear_implant_8bit;
},
function(){
const peat_block_8bit = (() => {
  // 切り出した泥炭の塊　12fps・48コマ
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
    function block(x, y, w, h, seed) {
      part(() => {
        rect(x + 1, y, w, 1, "#9a7050");
        rect(x, y + 1, w, h - 1, "#53342a");
        rect(x + w, y + 1, 1, h - 2, "#37211a");
        for (let j = 1; j < h - 1; j++) {
          for (let i = (j + seed) % 3; i < w - 1; i += 4) rect(x + i, y + 1 + j, 2, 1, (i + j + seed) % 2 ? "#37211a" : "#75503a");
        }
        rect(x, y + 1, w, 1, "#75503a");
      });
    }
    block(2, 14, 8, 6, 0);
    block(11, 14, 7, 6, 1);
    block(5, 8, 10, 6, 2);
    // 苔と芽
    part(() => {
      art(5, 7, [".mMm..mm..", "mMmmmmmMm.", "m.m..m..m."], { m: "#35702a", M: "#9ad24c" });
      rect(2, 14, 3, 1, "#5aa036"); rect(15, 14, 3, 1, "#5aa036");
    });
    const s = Math.round(Math.sin(ph) * 0.8);
    part(() => { rect(10, 4, 1, 3, "#5aa036"); art(8 + s, 3, ["m..MM", ".m.M."], { m: "#5aa036", M: "#9ad24c" }); });
    // 根
    line(14, 11, 17, 12 + Math.max(0, s), "#d4a870");
    line(5, 11, 3, 10 + Math.max(0, s), "#d4a870");
    line(8, 17, 9, 19, "#a87c4c");
    // 水滴
    function drop(x, y, floor, off) {
      const t = (f + off) % 24;
      if (t < 12) { glint(x, y, "#5ac8f4"); if (t > 5) glint(x, y + 1, "#2a86c8"); }
      else if (t < 19) { const k = (t - 12) / 7; const dy = y + 1 + (floor - y - 1) * k * k; glint(x, dy, "#5ac8f4"); glint(x, dy - 1, "#9be4ff"); }
      else { glint(x - 1, floor, "#5ac8f4"); glint(x + 1, floor, "#5ac8f4"); }
    }
    drop(17, 10, 13, 0);
    drop(19, 16, 20, 9);
    [[7, 12], [13, 17], [3, 4]].forEach((p, i) => {
      if ((f + i * 16) % 48 < 8) star(p[0], p[1], 1, "#9be4ff", "#ffffff");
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
return peat_block_8bit;
},
function(){
const traction_engine_8bit = (() => {
  // 蒸気のけん引自動車　12fps・48コマ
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
    const vib = (f >> 1) % 2;
    // 煙
    for (let i = 0; i < 3; i++) {
      const t = ((f % 24) / 24 + i / 3) % 1;
      part(() => ell(15.5 - t * 7, 3.5 - t, 0.9 + t * 0.9, 0.9 + t * 0.8, t < 0.5 ? "#d8d6e8" : "#f6f5fc"));
    }
    // 煙突
    part(() => { rect(16, 6, 2, 5, "#4a4a68"); rect(15, 5, 4, 2, "#ffcb3d"); });
    // 屋根と柱
    part(() => { rect(3, 6 + vib, 1, 6 - vib, "#868cac"); rect(8, 6 + vib, 1, 5 - vib, "#5c607e"); rect(2, 4 + vib, 8, 2, "#ea4138"); rect(2, 4 + vib, 8, 1, "#ff7d62"); });
    // ボイラー
    part(() => {
      rect(7, 10, 12, 5, "#302e46");
      rect(7, 11, 12, 1, "#7c80a4");
      rect(10, 10, 1, 5, "#ffcb3d"); rect(14, 10, 1, 5, "#ffcb3d");
      rect(18, 10, 1, 5, "#868cac");
    });
    part(() => { rect(2, 11, 6, 4, "#ea4138"); rect(2, 12, 6, 1, "#ffcb3d"); });
    function wheel(cx, cy, R, rot) {
      part(() => {
        for (let y = Math.floor(cy - R); y <= Math.ceil(cy + R); y++) {
          for (let x = Math.floor(cx - R); x <= Math.ceil(cx + R); x++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d > R + 0.3) continue;
            const a = Math.atan2(y - cy, x - cx) - rot;
            if (d > R - 1.1) px(x, y, x - cx + y - cy < 0 ? "#c0c6de" : "#868cac");
            else px(x, y, Math.cos(a * 4) > 0.5 ? "#ff7d62" : "#2a1e34");
          }
        }
        rect(Math.round(cx - 0.5), Math.round(cy - 0.5), 1, 1, "#ffcb3d");
      });
    }
    const t = f / N;
    wheel(6, 15.5, 3.8, t * TAU * 8 / 4);
    wheel(16, 17, 2.6, t * TAU * 12 / 4);
    // はずみ車と連接棒
    wheel(12, 8 - vib, 2.3, t * TAU * 16 / 4);
    const a = t * TAU * 8;
    line(12 + Math.cos(a), 8 - vib + Math.sin(a), 15, 10, "#e6ecfb");
    for (let i = 0; i < 2; i++) {
      const u = (f + i * 6) % 12;
      if (u < 7) { glint(19 + (u >> 2), 15 - (u >> 1) + i, "#b4b2cc"); }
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
return traction_engine_8bit;
},
function(){
const maple_sugar_shack_8bit = (() => {
  // 楓蜜の煮詰め小屋　12fps・48コマ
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
    const STEAM = ["#c8c7e0", "#f4f4fc"];
    part(() => { ell(10.5, 19, 8.4, 1.2, "#dcebff"); });
    // 赤茶の小屋
    part(() => {
      rect(3, 12, 10, 7, "#b4482a");
      rect(3, 14, 10, 1, "#8a3020"); rect(3, 16, 10, 1, "#8a3020");
      rect(12, 12, 1, 7, "#5a1e18");
    });
    part(() => rect(4, 15, 2, 4, "#e79c55"));
    part(() => { rect(8, 14, 3, 3, f % 16 < 8 ? "#ffe066" : "#ffcf3a"); px(9, 15, "#8a4626"); });
    // 雪の屋根
    part(() => {
      for (let i = 0; i < 5; i++) rect(6 - i, 8 + i, 4 + i * 2, 1, i === 4 ? "#b8cdee" : "#ffffff");
      rect(6, 11, 4, 1, "#8a3020"); rect(7, 10, 2, 1, "#8a3020");
    });
    // 換気窓
    part(() => { rect(6, 5, 4, 3, "#b4482a"); rect(7, 6, 2, 1, "#5a1e18"); rect(5, 4, 6, 1, "#ffffff"); });
    // 湯気
    for (let i = 0; i < 3; i++) {
      const t = ((f % 24) / 24 + i / 3) % 1;
      part(() => ell(9 + t * 4.5, 3.5 - t * 0.6, 0.9 + t * 1.2, 0.9 + t * 0.9, STEAM[t < 0.35 ? 0 : 1]));
    }
    // 楓の幹と注ぎ口
    part(() => { rect(17, 8, 2, 11, "#8a6048"); px(18, 11, "#3e2420"); px(17, 14, "#3e2420"); px(18, 17, "#3e2420"); });
    part(() => { ell(17, 7, 2.4, 2, "#ee6420"); px(16, 6, "#ffa23a"); px(18, 8, "#c43c18"); });
    part(() => rect(15, 12, 2, 1, "#aab3cf"));
    // 桶
    part(() => { rect(13, 16, 4, 3, "#bd6c34"); rect(13, 16, 4, 1, "#d8860e"); rect(13, 18, 4, 1, "#737b9c"); });
    const t = f % 12;
    if (t < 9) { const y = 13 + Math.floor(t * t / 30); glint(15, y, "#ffd45a"); glint(15, y + 1, "#a86008"); }
    else { glint(13, 14, "#ffc423"); glint(17, 14, "#ffc423"); }
    // 降る雪
    for (let i = 0; i < 6; i++) glint(2 + (i * 7) % 19, 1 + ((i * 17 + f) % 48 >> 2), "#8fb4e8");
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
return maple_sugar_shack_8bit;
},
function(){
const ems_ab_belt_8bit = (() => {
  // 腹筋を刺激する電気ベルト　12fps・24コマ
  const S = 22, N = 24, TAU = Math.PI * 2;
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
    const row = Math.floor(f / 4) % 3;
    const tw = f % 4 < 2 ? 1 : 0;
    // 蝶形のシート
    part(() => {
      const half = [3, 5, 6, 6, 5, 4, 3, 5, 6, 6, 5, 4, 5, 6, 6, 5, 3];
      const off = [8, 9, 9, 9, 7, 5, 4, 7, 9, 9, 7, 5, 7, 9, 9, 8, 6];
      half.forEach((w, j) => {
        const x = off[j];
        rect(11 - x, 3 + j, Math.min(x, x), 1, "#3a3a52");
        rect(11, 3 + j, x, 1, "#242234");
      });
    });
    // 六つのパッド
    for (let r = 0; r < 3; r++) {
      for (const d of [-1, 1]) {
        const on = r === row;
        const w = 4;
        const x = (d < 0 ? 4 : 14) + (on ? d * tw : 0);
        const y = [4, 10, 15][r];
        part(() => {
          rect(x, y, w, 3, on ? "#39aee8" : "#777e9e");
          rect(x + 1, y + 1, 2, 1, on ? "#d8fbff" : "#565c7c");
          px(x, y, on ? "#9be4ff" : "#a6aecb");
        });
        if (on) glint(d < 0 ? 2 : 19, y + 1 + (f % 4 < 2 ? -1 : 1), "#2a9ae8");
      }
    }
    // 中央の操作器
    part(() => { rect(9, 8, 4, 8, "#aab3cf"); rect(10, 9, 2, 6, "#2e5cb0"); });
    px(10, 10, "#ffffff"); px(11, 10, "#ffffff");
    rect(10, 12, 2, 2, f % 8 < 4 ? "#5ff5ff" : "#2a9ae8");
    // パッドへ伝う青い波
    const y = [5, 11, 16][row];
    for (const d of [-1, 1]) {
      const near = d < 0 ? 8 : 13;
      px(near, y + (row === 0 ? 1 : row === 2 ? -1 : 0), f % 4 < 2 ? "#5ff5ff" : "#1f7fc4");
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
return ems_ab_belt_8bit;
},
function(){
const glitter_glue_8bit = (() => {
  // きらきらラメのり　12fps・48コマ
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
    const prog = f < 36 ? f / 35 : 1;
    const path = [];
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      path.push([3 + 14 * t, 16.5 + 1.8 * Math.sin(t * TAU * 1.5)]);
    }
    const n = Math.max(1, Math.round(prog * 30));
    // くねる太い線
    part(() => {
      for (let i = 0; i <= n; i++) rect(Math.round(path[i][0]), Math.round(path[i][1]) - 1, 2, 2, "#ee74cc");
      for (let i = 0; i <= n; i += 2) px(path[i][0], path[i][1] - 1, "#ffb0e4");
    });
    for (let i = 3; i < n; i += 6) {
      const k = (i + (f >> 2)) % 3;
      px(path[i][0] + 1, path[i][1], ["#ffe066", "#ffffff", "#6ff0ff"][k]);
      if ((i * 7 + f) % 24 < 5) star(path[i][0], path[i][1] - 1, 1, "#ffc423", "#ffffff");
    }
    // チューブ
    const tx = Math.round(path[n][0]), ty = Math.round(path[n][1]) - 2;
    const lean = tx < 9 ? 1 : tx < 13 ? 0 : -1;
    const squeeze = f < 36 && f % 8 >= 4 ? 1 : 0;
    part(() => {
      px(tx, ty, "#d45cc4"); px(tx, ty - 1, "#a036a0");
      for (let k = 2; k <= 10; k++) {
        const x = tx + Math.round(lean * k * 0.45);
        const half = k < 4 ? 1 : 2 - (squeeze && k > 4 && k < 8 ? 1 : 0);
        rect(x - half, ty - k, half * 2 + 1, 1, "#b8dcff");
        px(x - half, ty - k, "#e8f6ff"); px(x + half, ty - k, "#86b4e8");
      }
      const x = tx + Math.round(lean * 4.5);
      rect(x - 2, ty - 11, 5, 2, "#d45cc4"); rect(x - 2, ty - 11, 5, 1, "#ff9ce4");
    });
    // 中の粒
    for (let i = 0; i < 6; i++) {
      const k = 4 + i + ((f >> 3) + i) % 2;
      const x = tx + Math.round(lean * k * 0.45) + [0, 1, -1, 0, 1, -1][(i + (f >> 4)) % 6];
      px(x, ty - k, i % 2 ? "#ffffff" : "#f4ae10");
    }
    if (f >= 36) {
      [[4, 11], [9, 13], [18, 13], [6, 20], [13, 20]].forEach((s, i) => {
        const u = (f + i * 3) % 12;
        if (u < 8) star(s[0], s[1], u < 4 ? 0 : 1, i % 2 ? "#e040b0" : "#ffb200", "#fff7c0");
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
return glitter_glue_8bit;
}
]);
