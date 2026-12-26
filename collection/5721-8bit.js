window.pixelBatch("5721-8bit",[
function(){
const beach_shower_8bit = (() => {
  // 浜辺の屋外シャワー　12fps・48コマ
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
    // 虹
    ["#ff5a5a", "#ffe34a", "#3a9af0"].forEach((c, i) => {
      const r = 8 - i;
      for (let a = Math.PI * 1.02; a <= Math.PI * (1.4 + 0.03 * Math.sin(ph)); a += 0.7 / r) glint(10 + r * Math.cos(a), 11 + r * Math.sin(a), c);
    });
    // 砂とすのこ
    part(() => ell(10.5, 18.8, 8.5, 1.2, "#f4d080"));
    for (let i = 0; i < 6; i++) px(3 + (i * 7 + (f >> 2)) % 16, 19, i % 2 ? "#b8833c" : "#ffe9ac");
    part(() => {
      rect(4, 17, 14, 2, "#bd6c34"); rect(4, 17, 14, 1, "#e79c55");
      for (let x = 6; x < 18; x += 3) rect(x, 17, 1, 2, "#8a4626");
    });
    // 青い柱と丸い口
    part(() => {
      rect(15, 5, 2, 12, "#3a98e0"); rect(16, 5, 1, 12, "#1f68b4");
      rect(10, 3, 7, 2, "#3a98e0");
      rect(9, 3, 2, 3, "#3a98e0");
    });
    part(() => { rect(8, 6, 5, 1, "#3a98e0"); rect(7, 7, 7, 1, "#aab3cf"); px(8, 6, "#8ed0ff"); });
    part(() => { rect(14, 11, 4, 2, "#aab3cf"); rect(17, 11, 2, 1, "#ea4138"); });
    // 降る水と跳ね
    for (let i = 0; i < 4; i++) {
      const x = 7 + i * 2;
      for (let k = 0; k < 2; k++) {
        const t = ((f % 12) / 12 + k / 2 + i * 0.37) % 1;
        const dx = x + Math.round((i - 1.5) * t * 0.8), y = 9 + Math.floor(t * 7);
        glint(dx, y, "#4ab4f0"); glint(dx, y + 1, "#2a7ad0");
      }
    }
    const s = (f % 6) >> 1;
    glint(6 - s, 16 - (s === 1 ? 2 : 1), "#4ab4f0"); glint(14 + (s > 1 ? 1 : 0), 16 - (s === 1 ? 2 : 1), "#4ab4f0");
    for (let x = 7; x <= 13; x++) if ((x + f) % 5 < 3) glint(x, 16, "#a8e4ff");
    // ひとで
    part(() => art(2, 14, [".o.", "ooo", "o.o"], { o: "#ff8a4a" }));
    if (f % 24 < 8) star(3, 9, 1, "#ffb200", "#fff7c0");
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
return beach_shower_8bit;
},
function(){
const bake_zori_8bit = (() => {
  // 化け草履　12fps・48コマ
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
    const h = Math.abs(Math.sin(ph * 2));
    const lift = Math.round(2 * h);
    const squash = h < 0.3 ? 1 : 0;
    const cy = 10 - lift + squash;
    const lean = Math.round(Math.sin(ph));
    const LIMB = "#9a6446";
    // 影
    rect(7 + lift, 20, 8 - lift * 2, 1, "#5a5478");
    // 脚
    for (const d of [-1, 1]) {
      const fy = 19 - (d * Math.sin(ph * 2) > 0 ? lift : 0);
      part(() => { line(10.5 + d * 2, cy + 6, 10.5 + d * 3.5, fy, LIMB); rect(d < 0 ? 5 : 14, fy, 3, 1, LIMB); });
    }
    // 腕
    for (const d of [-1, 1]) {
      const wave = Math.round(2.4 * Math.sin(ph * 4 + (d > 0 ? Math.PI : 0)));
      const hx = 10.5 + d * 8, hy = cy + wave;
      part(() => {
        line(10.5 + d * 5, cy + 2, hx, hy, LIMB);
        px(hx, hy - 1, "#c48a66"); px(hx + d, hy, "#c48a66");
      });
    }
    // わらぞうりの胴
    part(() => {
      const half = [2, 4, 4, 5, 5, 5, 5, 5, 5, 5, 4, 4, 2];
      half.forEach((w, j) => {
        const y = cy - 6 + j;
        const off = j < 5 ? lean : 0;
        for (let x = 11 - w; x < 11 + w; x++) px(x + off, y, (x + y) % 3 === 0 ? "#a87c24" : (x - y + 40) % 4 === 0 ? "#f2d262" : "#d4a838");
      });
    });
    // ほつれ
    px(8 + lean, cy - 7, "#d4a838"); px(13 + lean, cy - 7, "#d4a838");
    // 鼻緒
    const sw = Math.round(Math.sin(ph * 4) * 0.6);
    line(10 + lean, cy - 5, 6, cy - 1 + sw, "#ea4138");
    line(11 + lean, cy - 5, 15, cy - 1 + sw, "#ea4138");
    // 一つ目
    part(() => { rect(9, cy - 2, 4, 5, "#ffffff"); rect(8, cy - 1, 6, 3, "#ffffff"); });
    if (f % 24 >= 21) { rect(8, cy - 2, 6, 3, "#d4a838"); rect(8, cy + 1, 6, 1, K); }
    else {
      const look = Math.round(Math.sin(ph));
      rect(10 + look, cy - 1, 2, 3, "#c43c18");
      rect(10 + look, cy, 2, 2, K);
      px(10 + look, cy - 1, "#ffffff");
    }
    // 口と舌
    rect(9, cy + 4, 4, 1, "#4a0c1c");
    part(() => { rect(11, cy + 5, 2, 2, "#ff6a8a"); rect(12 + sw, cy + 7, 2, 1, "#ff6a8a"); px(11, cy + 5, "#d8406a"); });
    // ぺたんの衝撃
    if (lift < 1) { glint(2, 18, "#8a7ac8"); glint(3, 17, "#8a7ac8"); glint(19, 18, "#8a7ac8"); glint(18, 17, "#8a7ac8"); }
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
return bake_zori_8bit;
},
function(){
const bookbinder_8bit = (() => {
  // 製本職人　12fps・48コマ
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
    const pull = 0.5 - 0.5 * Math.cos(ph * 2);
    const nod = pull > 0.6 ? 1 : 0;
    // 胴と革前掛け
    part(() => { rect(6, 11, 10, 6, "#f4f1f8"); rect(15, 11, 1, 6, "#a9a6c4"); });
    part(() => { rect(8, 11, 6, 6, "#9e5228"); rect(8, 11, 1, 6, "#c4743a"); rect(9, 13, 4, 2, "#74381c"); });
    // 頭と丸眼鏡
    part(() => {
      rect(9, 2 + nod, 4, 2, "#80625e");
      rect(7, 4 + nod, 8, 3, "#5c4448");
      rect(8, 6 + nod, 6, 4, "#f8c49c");
      rect(7, 6 + nod, 1, 3, "#5c4448"); rect(14, 6 + nod, 1, 3, "#5c4448");
    });
    for (const x of [8, 12]) {
      rect(x, 7 + nod, 2, 2, "#d8fbff");
      if (f % 24 >= 22) rect(x, 8 + nod, 2, 1, K);
      else px(x + (x < 10 ? 1 : 0), 7 + nod, K);
      if (f % 24 < 22) px(x + (x < 10 ? 1 : 0), 8 + nod, K);
    }
    px(10, 7 + nod, "#4a3a5a"); px(11, 7 + nod, "#4a3a5a");
    rect(10, 9 + nod, 2, 1, "#c4604a");
    // 作業台
    part(() => { rect(2, 17, 18, 2, "#bd6c34"); rect(2, 17, 18, 1, "#e79c55"); });
    rect(3, 19, 2, 1, "#8a4626"); rect(17, 19, 2, 1, "#8a4626");
    // 紙束と背
    part(() => {
      rect(6, 14, 8, 3, "#f4ead0"); rect(6, 15, 8, 1, "#d8c8a8");
      rect(6, 13, 8, 1, "#2e6a98");
    });
    const stitches = 1 + Math.floor((f % 48) / 12);
    for (let i = 0; i < 4; i++) rect(7 + i * 2, 14, 1, 3, i < stitches ? "#ea4138" : "#a89878");
    // 締め具
    part(() => { rect(15, 14, 5, 1, "#bd6c34"); rect(15, 16, 5, 1, "#8a4626"); rect(17, 12, 1, 2, "#aab3cf"); });
    const a = f * TAU / 24;
    const e = Math.round(2 * Math.cos(a));
    line(17 - e, 11, 17 + e, 11, "#9e5228");
    px(17 - e, 11, "#ffcb3d"); px(17 + e, 11, "#ffcb3d");
    // 押さえる手
    part(() => { line(6, 12, 3, 15, "#f4f1f8"); px(4, 15, "#2e6a98"); rect(4, 15, 2, 2, "#f8c49c"); });
    // 針を引く手
    const hx = Math.round(14 + pull), hy = Math.round(13 - 4 * pull);
    part(() => { line(15, 11, hx + 1, hy, "#2e6a98"); rect(hx, hy, 2, 2, "#f8c49c"); });
    // 針と糸
    glint(hx - 1, hy - 1, "#aab3cf"); glint(hx - 2, hy - 2, "#ffffff");
    beam(7 + (stitches - 1) * 2, 13, hx - 2, hy - 1 + Math.round(2 * (1 - pull)), "#ea4138");
    if (pull > 0.9) star(hx - 3, hy - 3, 1, "#ffb200", "#fff7c0");
    // 糸巻き
    part(() => { rect(2, 10, 3, 1, "#e79c55"); rect(2, 11, 3, 2, "#ea4138"); rect(2, 13, 3, 1, "#bd6c34"); });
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
return bookbinder_8bit;
},
function(){
const evaporating_dish_8bit = (() => {
  // 蒸発皿の食塩結晶　12fps・48コマ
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
    const lv = f < 40 ? 1 - f / 40 * 0.85 : 0.15 + (f - 40) / 8 * 0.85;
    // 白磁の皿
    part(() => {
      const half = [9, 9, 9, 8, 7, 5];
      half.forEach((w, j) => {
        rect(11 - w, 12 + j, w * 2, 1, "#eeeefa");
        rect(11 + w - 3, 12 + j, 3, 1, "#c8c8e2");
      });
      rect(8, 18, 6, 2, "#c8c8e2");
    });
    rect(4, 16, 14, 1, "#5a88dc");
    // 内側と水
    part(() => ell(10.5, 12, 9, 3.2, "#9a9ac0"));
    ell(10.5, 12.3, 3.5 + 4 * lv, 1 + 1.3 * lv, "#4ab4ec");
    rect(Math.round(8 - 3 * lv) + (f >> 3) % 3, 12, 2, 1, "#d0f4ff");
    // 四角い結晶
    const cr = [[10, 13], [5, 12], [14, 12], [8, 11], [16, 11], [12, 11]];
    const count = f < 6 ? 0 : f < 42 ? Math.min(cr.length, 1 + Math.floor((f - 6) / 5)) : Math.max(0, cr.length - (f - 41));
    cr.slice(0, count).map((c, i) => [c, i]).sort((a, b) => a[0][1] - b[0][1]).forEach(e => {
      const x = e[0][0], y = e[0][1];
      rect(x, y - 1, 2, 2, "#ffffff"); px(x + 1, y, "#d4d6f4");
      const u = (f + e[1] * 7) % 20;
      if (u < 5) star(x, y - 1, 1, "#4ab4ec", "#ffffff");
    });
    // 湯気
    for (let j = 0; j < 3; j++) {
      for (let k = 0; k < 7; k++) {
        const y = 8 - k - (j % 2);
        if ((k - (f >> 1) + 48 + j * 3) % 6 < 4) glint(5 + j * 5 + Math.round(Math.sin(k / 1.3 - ph * 3 + j * 1.7)), y, "#9c98c4");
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
return evaporating_dish_8bit;
},
function(){
const tap_shoes_8bit = (() => {
  // 鳴らすタップシューズ　12fps・24コマ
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
    const beat = Math.floor(f / 6) % 4;
    const air = [1, 0, 0, 1, 1, 2][f % 6];
    // 板の床
    part(() => {
      rect(2, 12, 18, 8, "#bd6c34");
      rect(2, 12, 18, 1, "#e79c55");
      rect(2, 15, 18, 1, "#8a4626"); rect(2, 18, 18, 1, "#8a4626");
      rect(16, 13, 1, 2, "#8a4626"); rect(13, 16, 1, 2, "#8a4626");
    });
    function shoe(x, y, mode) {
      // mode: 0=つま先で打つ, 1=かかとで打つ, -1=休み
      const back = mode === 0 ? air : 0, front = mode === 1 ? air : 0;
      part(() => {
        rect(x + 1, y - back, 3, 1, "#ea4138");
        rect(x + 1, y + 1 - back, 3, 1, "#ffffff");
        rect(x, y + 2 - back, 5, 3, "#3a3456");
        rect(x + 5, y + 3 - front, 4, 2, "#3a3456");
        rect(x + 9, y + 4 - front, 2, 1, "#3a3456");
        px(x + 1, y + 2 - back, "#b4b8ee"); px(x + 1, y + 3 - back, "#8a8fc4");
        px(x + 7, y + 3 - front, "#b4b8ee"); px(x + 8, y + 3 - front, "#ffffff");
        px(x + 4, y + 2 - back, "#ffffff"); px(x + 5, y + 3 - front, "#ffffff");
        rect(x, y + 5 - back, 3, 1, "#e6ecfb");
        rect(x + 3, y + 5 - Math.max(back, front), 4, 1, "#161222");
        rect(x + 7, y + 5 - front, 4, 1, "#e6ecfb");
      });
      return mode === 1 ? [x + 1, y + 6] : [x + 9, y + 6];
    }
    const a = shoe(9, 5, beat >= 2 ? beat - 2 : -1);
    const b = shoe(3, 13, beat < 2 ? beat : -1);
    // 音の輪
    const hit = beat < 2 ? b : a;
    const t = f % 6;
    if (t >= 1 && t <= 4) {
      const r = 1 + (t >> 1);
      const c = beat % 2 ? "#fff4b0" : "#d8fbff";
      glint(hit[0] - r - 1, hit[1], c); glint(hit[0] + r + 1, hit[1], c);
      glint(hit[0] - r, hit[1] - 1, c); glint(hit[0] + r, hit[1] - 1, c);
      if (t < 3) star(hit[0], hit[1], 1, "#ffb200", "#fff7c0");
    }
    // 音の粒
    [[2, 7, 0], [6, 5, 8], [18, 4, 16]].forEach(n => {
      const y = n[1] - ((f + n[2]) % 24 >> 3);
      glint(n[0], y, "#7a58c8"); glint(n[0] + 1, y, "#7a58c8");
      glint(n[0] + 1, y - 1, "#7a58c8"); glint(n[0] + 1, y - 2, "#7a58c8");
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
return tap_shoes_8bit;
},
function(){
const gulper_eel_8bit = (() => {
  // 大口のフウセンウナギ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#3a3f55", "2": "#5b6684", "4": "#bcc6dc", "5": "#e8eefa", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", b: "#a3162a", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", l: "#eab373", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", N: "#f0668a", O: "#ffb0bd" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }

  function scene(f, t, ph) {
    const o = 0.5 - 0.5 * Math.cos(ph);
    const bob = Math.round(Math.sin(ph) * 0.6);
    const top = 6 - Math.round(2 * o) + bob, low = 14 + Math.round(o) + bob, belly = 15 + Math.round(3 * o) + bob;
    // 糸のような尾
    const w = Math.round(Math.sin(ph * 2));
    line(13, 9 + bob, 18, 10 + bob, "9");
    line(18, 10 + bob, 19, 13 + bob + w, "9");
    line(19, 13 + bob + w, 18, 16 + w, "9");
    line(18, 16 + w, 16, 18 + w, "9");
    // 袋状の下あご
    part(() => poly([[14, 9 + bob], [9, 12 + bob], [2, low - 1], [2, low + 1], [6, belly + 1], [10, belly], [13, belly - 3], [15, 11 + bob]], "7"));
    poly([[2, top + 1], [10, 8 + bob], [13, 11 + bob], [9, 13 + bob], [2, low - 1]], "b");
    line(5, low - 2, 9, 12 + bob, "N");
    // 上あごと目
    part(() => poly([[2, top], [6, top - 1], [12, 5 + bob], [16, 8 + bob], [16, 11 + bob], [12, 11 + bob], [8, 9 + bob], [2, top + 2]], "8"));
    line(4, top, 10, 6 + bob, "9");
    rect(10, 7 + bob, 3, 2, "W");
    rect(10, 7 + bob, 2, 2, "K");
    put(10, 7 + bob, "W");
    put(4, top + 2, "Q"); put(4, low - 2, "Q");
    // 尾の先の灯
    const glow = Math.sin(ph * 4) > 0;
    part(() => rect(14, 17 + w, 3, 3, glow ? "O" : "N"));
    put(15, 18 + w, "W");
    if (glow) { glint(12, 18 + w, "O"); glint(15, 21 + w, "O"); glint(18, 19 + w, "O"); }
    const a = (t * 2) % 1;
    glint(18 + Math.sin(a * 6), 7 - a * 5, "E");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return gulper_eel_8bit;
},
function(){
const plaster_trowel_8bit = (() => {
  // 左官のこて板　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "6": "#1e1b2e", "7": "#322e4a", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", p: "#ffe25a", i: "#73391f", j: "#9d5a2c", k: "#c98445", l: "#eab373", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", x: "#e2621a", y: "#ff9427" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }

  function scene(f, t, ph) {
    const s = Math.sin(ph);
    const tx = Math.round(11 + 3 * s), ty = Math.round(14 - 2 * Math.cos(s * 1.45));
    // 壁片
    poly([[2, 5], [7, 3], [12, 5], [18, 3], [21, 6], [19, 11], [21, 15], [19, 21], [12, 20], [3, 21], [4, 15], [2, 10]], "j");
    for (const y of [6, 10, 14, 18]) for (let x = 3; x <= 19; x++) if (g[y * S + x]) put(x, y, "i");
    // 漆喰と弧のつや
    poly([[4, 10], [7, 7], [13, 7], [19, 9], [18, 14], [19, 17], [13, 18], [5, 18], [6, 14]], "5");
    line(6, 12, 10, 9, "W"); line(10, 9, 15, 10, "W"); line(7, 16, 11, 14, "4"); line(11, 14, 16, 15, "4");
    // こてと取っ手
    part(() => {
      rect(tx - 6, ty, 12, 3, "3");
      rect(tx - 6, ty, 11, 1, "4");
      rect(tx - 5, ty + 2, 11, 1, "2");
      put(tx - 4 + (f >> 2) % 9, ty + 1, "W");
    });
    part(() => { rect(tx - 2, ty - 2, 1, 2, "2"); rect(tx + 2, ty - 2, 1, 2, "2"); });
    part(() => { rect(tx - 4, ty - 4, 9, 2, "k"); rect(tx - 3, ty - 4, 6, 1, "l"); });
    // こてにのる漆喰
    rect(tx - 5, ty + 3, 4, 1, "W"); rect(tx, ty + 3, 3, 1, "5"); put(tx - 4, ty + 4, "5");
    if (f % 12 < 6) sparkle(tx + 4, ty + 1, "Q");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return plaster_trowel_8bit;
},
function(){
const filter_pitcher_8bit = (() => {
  // 浄水ポット　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "4": "#bcc6dc", "5": "#e8eefa", "7": "#322e4a", "8": "#4c4a70", "9": "#73739e", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", i: "#73391f", l: "#eab373", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", r: "#a83a10", y: "#ff9427" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }

  function scene(f, t, ph) {
    const rise = 0.5 - 0.5 * Math.cos(ph);
    const lower = Math.round(17 - 2 * rise);
    const upper = Math.round(7 + 2 * rise);
    // 取っ手
    rect(16, 6, 4, 2, "D"); rect(18, 7, 2, 8, "D"); rect(15, 14, 4, 2, "C"); line(19, 8, 19, 12, "E");
    // 本体と上下の水
    part(() => {
      poly([[3, 5], [17, 5], [16, 18], [15, 21], [5, 21], [4, 18]], "Q");
      for (let y = upper; y <= 11; y++) rect(5, y, 11, 1, y === upper ? "Q" : "E");
      for (let y = lower; y <= 20; y++) rect(5, y, 11, 1, y === lower ? "E" : y > 18 ? "C" : "D");
    });
    // ろ過筒
    part(() => {
      rect(7, 6, 7, 2, "5");
      rect(8, 8, 5, 5, "W");
      rect(8, 10, 5, 1, "D");
      rect(12, 8, 1, 5, "4");
    }, "2");
    // ふた
    part(() => { rect(3, 4, 15, 2, "C"); rect(4, 4, 8, 1, "D"); rect(8, 2, 5, 2, "D"); });
    line(5, 7, 5, 13, "W");
    // しずく
    for (let k = 0; k < 2; k++) {
      const a = (t * 4 + k * 0.5) % 1;
      if (a < 0.8) { const y = 14 + (lower - 14) * a * a; put(10, y, "D"); put(10, y - 1, "E"); }
      else { put(8, lower - 1, "E"); put(12, lower - 1, "E"); }
    }
    if (f % 16 < 8) put(13, 19 - ((f % 16) >> 2), "Q");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return filter_pitcher_8bit;
},
function(){
const steam_burst_8bit = (() => {
  // 噴き出す蒸気の一撃　12fps・24コマ
  const S = 24, N = 24;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "0": "#a5a8d0", "1": "#3a3f55", "2": "#5b6684", "3": "#8893b0", "4": "#bcc6dc", "5": "#e8eefa", "8": "#4c4a70", K: "#251728", W: "#ffffff", c: "#d02432", e: "#ff7a62", m: "#8a5412", n: "#cf8d1e", o: "#ffc22f", p: "#ffe25a", q: "#fff6ae", h: "#4a2418", D: "#3f9ce0", E: "#83cdf5", t: "#e3a67c", r: "#a83a10" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 2; y <= 20; y++) {
      for (let x = 2; x <= 20; x++) {
        const px = x + 0.013, py = y + 0.017;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  // 内側にも輪郭を持つ部品レイヤー
  function part(draw, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const at = y * S + x;
        if (top[at]) g[at] = top[at];
        else if (g[at] && (top[at - 1] || top[at + 1] || top[at - S] || top[at + S])) g[at] = edge || "K";
      }
    }
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }

  function scene(f, t, ph) {
    const puffs = [];
    for (let k = 0; k < 9; k++) {
      const age = (t + k / 9) % 1;
      const lane = (k * 7) % 5 - 2;
      const ang = -Math.PI / 2 + lane * 0.44;
      const dist = 1 + 11 * Math.pow(age, 0.75);
      const r = age < 0.7 ? 1 + age * 3 : 3 * (1 - age) / 0.3;
      puffs.push({ age, x: 11 + Math.cos(ang) * dist * 0.95, y: 14 + Math.sin(ang) * dist, r });
    }
    puffs.sort((a, b) => b.age - a.age);
    for (const p of puffs) {
      if (p.r < 0.6) continue;
      part(() => {
        ell(p.x, p.y, p.r, p.r * 0.9, p.age < 0.55 ? "5" : "4");
        if (p.r > 1.5) ell(p.x - 0.5, p.y - 0.5, p.r * 0.55, p.r * 0.5, "W");
      }, "3");
    }
    // 根元の勢い
    poly([[9, 16], [8, 11], [10, 13], [11, 9], [12, 13], [14, 11], [13, 16]], "W");
    for (const p of puffs) {
      if (p.age > 0.72) glint(p.x + (p.x - 11) * 0.15, p.y + (p.age - 0.72) * 9, p.age > 0.86 ? "D" : "E");
    }
    // 丸い穴の金具
    const shake = f % 2;
    part(() => { rect(7, 18, 9, 3, "n"); rect(8, 18, 3, 3, "p"); rect(10, 18, 2, 3, "o"); rect(14, 18, 2, 3, "m"); });
    part(() => {
      ell(11, 16 + shake, 6, 1.4, "o");
      rect(7, 15 + shake, 4, 1, "q");
      rect(9, 16 + shake, 5, 1, "h");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return steam_burst_8bit;
},
function(){
const ball_lightning_8bit = (() => {
  // 漂う球電　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { "1": "#3a3f55", "2": "#5b6684", K: "#251728", W: "#ffffff", c: "#d02432", p: "#ffe25a", C: "#2767b8", D: "#3f9ce0", E: "#83cdf5", Q: "#d4f3ff", t: "#e3a67c", u: "#ffcc9e", x: "#e2621a", y: "#ff9427" };
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.25), ny = (y - cy) / (ry + 0.25);
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) (plot || put)(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭の外に載せる光や粒
  function glint(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) post.push([x, y, c]);
  }
  function sparkle(x, y, c) {
    glint(x, y, "W"); glint(x - 1, y, c); glint(x + 1, y, c); glint(x, y - 1, c); glint(x, y + 1, c);
  }
  function hash(a, b) {
    let n = (a * 374761393 + b * 668265263) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function scene(f, t, ph) {
    const cx = Math.round(11 + Math.sin(ph)), cy = Math.round(11 + 0.8 * Math.sin(ph * 2));
    const pop = f >= 36 && f < 42;
    const R = pop ? 0 : f >= 42 ? 1.5 + (f - 42) * 0.55 : 4.8 + Math.sin(ph * 6) * 0.3;
    const seed = f >> 1;
    if (!pop) {
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + ph + (hash(seed, k) - 0.5) * 0.5;
        const c = Math.cos(a), s = Math.sin(a);
        const off = (hash(seed + k * 17, 3) - 0.5) * 4;
        const mr = R + 2, er = Math.min(9, R + 3.5 + hash(k, seed));
        const mx = cx + c * mr - s * off, my = cy + s * mr + c * off;
        line(cx + c * R, cy + s * R, mx, my, "E", glint);
        line(mx, my, cx + c * er, cy + s * er, "D", glint);
        glint(cx + c * er, cy + s * er, k % 2 ? "Q" : "C");
      }
      ell(cx, cy, R, R, "C");
      ell(cx - 0.3, cy - 0.3, R * 0.82, R * 0.82, "D");
      ell(cx - 0.7, cy - 0.7, R * 0.62, R * 0.62, "E");
      ell(cx - 1.2, cy - 1.2, R * 0.38, R * 0.38, "Q");
      if (R > 3) {
        put(cx - 2, cy - 2, "W"); put(cx - 1, cy - 2, "W"); put(cx - 2, cy - 1, "W");
        const a = ph * 2;
        line(cx, cy, cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, "W");
      }
    } else {
      const u = (f - 36) / 6;
      for (let k = 0; k < 12; k++) {
        const a = k * Math.PI / 6;
        const r = 3 + u * 5 + (k % 2);
        line(cx + Math.cos(a) * r * 0.7, cy + Math.sin(a) * r * 0.7, cx + Math.cos(a) * r, cy + Math.sin(a) * r, k % 2 ? "E" : "D", glint);
        glint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, "Q");
      }
      if (f < 39) ell(cx, cy, 2.6 - (f - 36) * 0.9, 2.6 - (f - 36) * 0.9, "Q");
      else sparkle(cx, cy, "E");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(f, f / N, f / N * Math.PI * 2);
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const at = y * S + x;
        let c = g[at];
        if (!c && ((x > 0 && g[at - 1]) || (x < S - 1 && g[at + 1]) || (y > 0 && g[at - S]) || (y < S - 1 && g[at + S]))) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
    return canvas;
  };
})();
return ball_lightning_8bit;
}
]);
