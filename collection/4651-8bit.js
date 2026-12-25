window.pixelBatch("4651-8bit",[
function(){
const bathysphere_8bit = (() => {
  // 深海潜水球　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const b = Math.round(Math.sin(p)), cy = 12 + b;
    // 吊り鎖
    for (let y = 3; y < cy - 7; y++) put(9 + (y % 2), y, "#8290ac");
    rect(7, cy - 7, 5, 2, "#b4c0d6");
    // 脚
    rect(5, cy + 6, 2, 2, "#596582"); rect(12, cy + 6, 2, 2, "#596582");
    rect(4, cy + 8, 4, 1, "#8290ac"); rect(11, cy + 8, 4, 1, "#8290ac");
    // 球体
    ell(9.5, cy, 6.6, 6.4, "#324866");
    ell(9, cy - 0.5, 5.8, 5.6, "#4e6c8c");
    put(5, cy - 3, "#b8d2e0"); put(6, cy - 4, "#b8d2e0"); put(4, cy - 2, "#b8d2e0");
    // 丸窓
    ell(9.5, cy, 3.8, 3.8, "#eaa92a");
    ell(9.5, cy, 2.4, 2.4, "#2486bc");
    put(8, cy - 1, "#d8fbff"); put(9, cy - 2, "#d8fbff"); put(11, cy + 1, "#62c8dc");
    // 探照灯
    layer(() => { rect(15, cy, 2, 3, "#8290ac"); rect(17, cy, 1, 3, "#ffd54a"); });
    // 左右に振れる光
    const s = Math.round(1.6 * Math.sin(p * 2));
    for (let i = 0; i < 3; i++) {
      const x = 18 + i, y = cy + 1 + Math.round(s * (i + 1) / 2);
      dot(x, y, "#ffdc6a");
      if (i === 2) { dot(x, y - 1, "#ffc62c"); dot(x, y + 1, "#ffc62c"); }
    }
    // 泡
    [[3, 0], [19, 0.45], [17, 0.75]].forEach((q, i) => {
      const u = (f / N * (i === 1 ? 2 : 1) + q[1]) % 1;
      dot(q[0] + Math.round(Math.sin(u * TAU * 2) * 0.6), 9 - u * 6 + (i ? 0 : 5), "#2e8ccc");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return bathysphere_8bit;
},
function(){
const noh_stage_8bit = (() => {
  // 能舞台　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, p) {
    const lift = Math.round(4 * Math.max(0, Math.sin(p)));
    // 鏡板と松
    rect(10, 8, 10, 9, "#ecc87e");
    rect(14, 11, 2, 6, "#6e3b20"); put(16, 13, "#6e3b20");
    ell(14.5, 10, 3.6, 1.6, "#287044"); ell(17, 13, 2.2, 1.2, "#19523a"); ell(12, 14, 2, 1.1, "#19523a");
    put(13, 9, "#7cba58"); put(14, 9, "#7cba58"); put(16, 12, "#45944a"); put(11, 13, "#45944a");
    // 橋掛かりと揚幕
    rect(3, 11, 5, 6, "#855236");
    rect(2, 9, 6, 2, "#63402f"); rect(2, 9, 6, 1, "#eaa92a");
    const cols = ["#3fa25a", "#f4c232", "#d42e36", "#f2f4fb", "#6a46a8"];
    cols.forEach((c, i) => {
      const wob = lift ? Math.round(Math.sin(p * 2 + i * 1.3) * 0.5) : 0;
      rect(3 + i, 11, 1, Math.max(2, 6 - lift + wob), c);
    });
    rect(2, 17, 7, 1, "#e0a45c"); rect(2, 18, 7, 2, "#6e3b20"); put(3, 20, "#4a2618"); put(7, 20, "#4a2618");
    // 舞台
    rect(8, 17, 13, 1, "#f4c47c"); rect(8, 18, 13, 2, "#97562b");
    for (let x = 10; x <= 18; x += 4) put(x, 19, "#4a2618");
    rect(10, 20, 9, 1, "#596582");
    // 柱
    for (const x of [8, 20]) { rect(x, 8, 1, 9, "#bd7a3c"); }
    rect(9, 8, 1, 9, "#f8cc86"); rect(19, 8, 1, 9, "#97562b");
    // 反り屋根
    layer(() => {
      rect(10, 3, 9, 1, "#eaa92a");
      rect(10, 4, 9, 1, "#85593a"); rect(9, 5, 11, 1, "#63402f"); rect(8, 6, 13, 1, "#85593a"); 
      rect(7, 7, 14, 1, "#452a2a"); put(7, 6, "#ffd54a"); put(20, 6, "#ffd54a");
      put(11, 5, "#452a2a"); put(14, 5, "#452a2a"); put(17, 5, "#452a2a");
    });
    // 灯り
    [10, 18].forEach((x, i) => {
      const hot = Math.sin(p * 3 + i * 2) > 0;
      rect(x, 15, 1, 2, hot ? "#fffad0" : "#ffc83a");
      put(x, 14, "#4a2618");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return noh_stage_8bit;
},
function(){
const nemophila_8bit = (() => {
  // ネモフィラの花群れ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 葉の株
    ell(11.5, 17, 9, 3.6, "#24703a");
    ell(11.5, 15, 6.5, 3.5, "#3c9a42");
    for (const q of [[4, 16], [7, 18], [9, 15], [12, 17], [14, 14], [16, 18], [18, 16], [6, 14], [11, 19]]) {
      const d = Math.round(0.6 * Math.sin(p - q[0] * 0.3));
      put(q[0] + d, q[1], "#a8e468"); put(q[0] + d + 1, q[1] - 1, "#68c24c"); put(q[0] + d, q[1] + 1, "#17472e");
    }
    // 花
    const petal = { b: "#58a0ea", l: "#a8dcff", w: "#ffffff", y: "#ffd54a" };
    const bloom = [".lbl.", "lbwbl", "bwywb", ".bwb.", ".b.b."];
    [[9, 3], [3, 7], [14, 6], [6, 10], [13, 12]].forEach((q) => {
      const d = Math.round(Math.sin(p - q[0] * 0.3));
      const dy = Math.round(0.6 * Math.sin(p - q[0] * 0.3 + 1.5));
      const x = q[0] + d, y = q[1] + dy;
      line(q[0] + 2, q[1] + 7, x + 2, y + 3, "#3c9a42");
      layer(() => paint(bloom, x, y, petal), "#1c2a66");
    });
    const big = f % 24 < 12;
    dot(3, 4, "#3f70cc"); dot(20, 3, "#3f70cc");
    if (big) { dot(2, 4, "#7cc4fa"); dot(4, 4, "#7cc4fa"); dot(3, 3, "#7cc4fa"); dot(3, 5, "#7cc4fa"); }
    else { dot(19, 3, "#7cc4fa"); dot(21, 3, "#7cc4fa"); dot(20, 2, "#7cc4fa"); dot(20, 4, "#7cc4fa"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return nemophila_8bit;
},
function(){
const temari_sushi_8bit = (() => {
  // 手まり寿司　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function paint(rows, x, y, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) put(x + i, y + j, pal[row[i]]);
    });
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // 盆
    ell(11.5, 16, 9.2, 4.5, "#b8202e");
    ell(11.5, 15.6, 8.2, 3.3, "#2a2038");
    put(5, 19, "#ffd54a"); put(11, 20, "#ffd54a"); put(12, 20, "#ffd54a"); put(18, 19, "#ffd54a");
    const shape = [".tttt.", "ttttth", "tttttt", "rttttr", "rrrrrr", ".rrrr."];
    const kinds = [
      { t: "#fa8656", h: "#ffd0ac", s: "#ffd0ac" },
      { t: "#5cb84c", h: "#a0e06a", s: "#1f6238" },
      { t: "#ffc62c", h: "#fff6b0", s: "#1f3a2a" },
      { t: "#d42e36", h: "#ff7a72", s: "#ff7a72" },
      { t: "#f48098", h: "#ffd6da", s: "#ffffff" }
    ];
    const spots = [[3, 8, 0], [9, 6, 1], [15, 8, 2], [5, 13, 3], [12, 13, 4]];
    spots.forEach((q, i) => {
      const k = (f - i * 8 + N) % N;
      const up = k < 12 ? Math.round(3 * Math.sin(k / 12 * Math.PI)) : 0;
      const x = q[0], y = q[1] - up, c = kinds[q[2]];
      layer(() => {
        paint(shape, x, y, { t: c.t, h: c.h, r: "#fdf9f0" });
        put(x + 1, y + 1, c.h); put(x + 2, y + 1, c.h);
        if (q[2] === 0) { put(x + 2, y + 2, c.s); put(x + 3, y + 1, c.s); put(x + 4, y + 2, c.s); }
        if (q[2] === 1) { put(x + 3, y + 1, c.s); put(x + 2, y + 2, c.s); put(x + 3, y, "#ffaab6"); }
        if (q[2] === 2) rect(x + 2, y, 2, 6, c.s);
        if (q[2] === 4) { put(x + 2, y + 2, c.s); put(x + 4, y + 1, c.s); put(x + 3, y, "#348c42"); }
      });
    });
    const t = f % 16 < 8;
    const sx = t ? 20 : 3, sy = t ? 5 : 4;
    dot(sx, sy, "#eaa92a"); dot(sx - 1, sy, "#ffd54a"); dot(sx + 1, sy, "#ffd54a"); dot(sx, sy - 1, "#ffd54a"); dot(sx, sy + 1, "#ffd54a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return temari_sushi_8bit;
},
function(){
const yamata_orochi_8bit = (() => {
  // 八岐大蛇　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // 尾
    line(17, 19, 19, 19, "#20603e"); line(19, 19, 20, 17, "#20603e");
    const heads = [[10, 3, -1], [5, 4, -1], [15, 4, 1], [3, 9, -1], [17, 9, 1], [10, 9, 1], [3, 14, -1], [17, 14, 1]];
    const pos = heads.map((h, i) => [
      h[0] - h[2] * Math.round(0.5 + 0.5 * Math.sin(p * 2 + i * 1.7)),
      h[1] + Math.round(0.5 + 0.5 * Math.cos(p * (i % 2 ? 1 : 2) + i * 2.3)) * (h[1] > 12 ? -1 : 1)
    ]);
    // 首
    heads.forEach((h, i) => {
      const x = pos[i][0], y = pos[i][1];
      const bx = 11 + (h[0] - 10) * 0.3, c = i % 2 ? "#358448" : "#20603e";
      line(bx, 16, x + 1, y + 1, c); line(bx + 1, 16, x + 2, y + 1, c);
    });
    // 胴と腹
    layer(() => ell(11.5, 17.6, 6, 2.6, "#20603e"));
    rect(8, 18, 8, 2, "#dccc68"); rect(9, 19, 6, 1, "#8a7a34");
    // 頭
    heads.forEach((h, i) => {
      const x = pos[i][0], y = pos[i][1], d = h[2];
      layer(() => {
        rect(x, y, 3, 3, "#45944a");
        put(d < 0 ? x - 1 : x + 3, y + 1, "#45944a"); put(d < 0 ? x - 1 : x + 3, y + 2, "#45944a");
        put(x + 1, y, "#a0e06a"); put(d < 0 ? x + 2 : x, y - 1, "#ecd2a8");
        const blink = (f + i * 11) % N < 2;
        put(d < 0 ? x : x + 2, y + 1, blink ? "#0c2c28" : "#ff3a30");
      });
      if ((f + i * 7) % 16 < 6) dot(d < 0 ? x - 1 : x + 3, y + 3, "#ff5a6a");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return yamata_orochi_8bit;
},
function(){
const lederhosen_8bit = (() => {
  // 革の半ズボン民族服　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, p) {
    const hy = Math.round(Math.sin(p)), sw = Math.round(Math.sin(p * 2));
    // シャツと腕
    rect(7, 9, 10, 5, "#f2f4fb");
    rect(4, 9, 3, 3, "#f2f4fb"); rect(17, 9, 3, 3, "#dadfee");
    rect(4, 12, 2, 3, "#efac86"); rect(18, 12, 2, 3, "#d4856a");
    put(11, 9, "#8f93b4"); put(12, 9, "#8f93b4"); put(11, 10, "#b8bdd6"); put(12, 10, "#b8bdd6");
    // 半ズボン
    rect(7, 14, 10, 3, "#804624");
    rect(6, 17, 5, 4, "#804624"); rect(13, 17, 5, 4, "#5c301c");
    rect(6, 19, 5, 1, "#ecd2a8"); rect(13, 19, 5, 1, "#ecd2a8");
    rect(7, 14, 10, 1, "#a46232");
    put(9, 16, "#ecd2a8"); put(14, 16, "#ecd2a8"); rect(10, 17, 1, 1, "#ecd2a8"); rect(13, 17, 1, 1, "#ecd2a8");
    put(11, 17, "#5c301c"); put(12, 17, "#5c301c");
    // 吊り帯と胸当て
    rect(8, 9, 1, 5, "#5c301c"); rect(15, 9, 1, 5, "#5c301c");
    rect(9, 11, 6, 3, "#a46232");
    rect(9, 11, 6, 1, "#ffd54a");
    put(11, 12, "#ffffff"); put(12, 13, "#ffffff"); put(12, 12, "#ffd54a"); put(11, 13, "#ffd54a");
    put(8, 14, "#ffd54a"); put(15, 14, "#ffd54a");
    // 羽根飾り帽
    layer(() => {
      line(15, 5 + hy, 17 + sw, 3 + hy, "#d42e36"); put(17 + sw, 3 + hy, "#ffffff"); put(16, 4 + hy, "#f2f4fb");
    });
    layer(() => {
      rect(9, 4 + hy, 6, 1, "#468c56"); rect(8, 5 + hy, 8, 1, "#2e6e48");
      rect(8, 6 + hy, 8, 1, "#ffd54a");
      rect(5, 7 + hy, 14, 1, "#2e6e48");
      put(14, 6 + hy, "#d42e36");
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return lederhosen_8bit;
},
function(){
const gecko_yamori_8bit = (() => {
  // ヤモリ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank();

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, p) {
    // 尾
    const tail = [];
    for (let i = 0; i <= 10; i++) {
      const u = i / 10;
      tail.push([11.5 + Math.sin(u * 3) * 5 + Math.sin(p - u * 4) * 1.8 * u, 15 + u * 5 - u * u * 1.4 * (1 + 0.4 * Math.cos(p - 1))]);
    }
    for (let i = 0; i < 10; i++) {
      line(tail[i][0], tail[i][1], tail[i + 1][0], tail[i + 1][1], "#ac9684");
      if (i < 5) line(tail[i][0] + 1, tail[i][1], tail[i + 1][0] + 1, tail[i + 1][1], "#8c766a");
    }
    // 脚と丸い指
    for (const s of [-1, 1]) {
      const m = x => s < 0 ? x : 23 - x;
      line(m(8), 12, m(5), 11, "#ac9684"); line(m(8), 15, m(5), 17, "#ac9684");
      for (const q of [[3, 9], [5, 9], [3, 10], [4, 10], [5, 10], [3, 11], [3, 18], [4, 18], [5, 18], [3, 19], [5, 19], [3, 17]]) put(m(q[0]), q[1], "#e8dac4");
    }
    ell(11.5, 13, 3.4, 4.6, "#cab6a0");
    put(10, 12, "#8c766a"); put(13, 14, "#8c766a"); put(11, 16, "#8c766a");
    // 頭と目
    layer(() => {
      ell(11.5, 7, 5.8, 3.4, "#cab6a0");
      ell(7.5, 5, 2.6, 2.6, "#cab6a0"); ell(15.5, 5, 2.6, 2.6, "#cab6a0");
    });
    for (const x of [6, 14]) {
      rect(x, 3, 4, 4, "#ffc62c"); rect(x + 1, 3, 2, 4, "#14101c"); put(x + 1, 3, "#ffffff");
      put(x, 3, "#cab6a0"); put(x + 3, 3, "#cab6a0");
    }
    rect(9, 9, 6, 1, "#4a3a38"); put(8, 8, "#f48098"); put(15, 8, "#f48098");
    // 舌で目をなめる
    const k = (f + 12) % N;
    const lick = k < 16 ? Math.sin(k / 16 * Math.PI) : 0;
    if (lick > 0.15) {
      const tx = 13 + Math.round(4 * lick), ty = 9 - Math.round(5 * lick);
      layer(() => {
        line(13, 9, 16, 9 - Math.round(2 * lick), "#f48098");
        line(16, 9 - Math.round(2 * lick), tx, ty, "#f48098");
        put(tx - 1, ty, "#ffaab6");
      }, "#a23a5e");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return gecko_yamori_8bit;
},
function(){
const poutine_8bit = (() => {
  // チーズがけポテトのプーティン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    // ポテト
    const fries = [[3, 12, 3, 7], [5, 13, 6, 8], [8, 12, 7, 5], [10, 12, 11, 8], [13, 12, 14, 9], [16, 13, 19, 9], [17, 14, 19, 11], [9, 13, 4, 10]];
    for (const q of fries) layer(() => { line(q[0], q[1], q[2], q[3], "#ffd250"); line(q[0] + 1, q[1], q[2] + 1, q[3], "#f0ac2c"); }, "#9a5410");
    // ソースと白い粒チーズ
    ell(11, 13, 7.5, 2.4, "#82431e");
    const d = Math.round(0.8 * Math.sin(p));
    rect(5, 14, 2, 2 + d, "#82431e"); rect(15, 14, 1, 3 - d, "#82431e");
    for (const q of [[5, 11], [9, 10], [12, 12], [7, 13], [15, 11]]) {
      rect(q[0], q[1], 3, 2, "#fff6d8"); put(q[0] + 2, q[1] + 1, "#e8cc90"); put(q[0], q[1], "#ffffff");
    }
    // フォークで伸びるチーズ
    const lift = Math.round(Math.sin(p));
    const fy = 5 - lift;
    layer(() => {
      line(14, 11, 15, fy + 2, "#fce8b4"); line(17, 11, 16, fy + 2, "#e8cc90");
      rect(14, fy, 3, 2, "#fff6d8");
    }, "#8a5a1c");
    layer(() => { line(17, fy, 20, fy - 2, "#b4c0d6"); put(20, fy - 1, "#8290ac"); });
    // 紙皿
    layer(() => {
      for (let y = 15; y <= 20; y++) {
        const inset = y - 15;
        for (let x = 2 + Math.ceil(inset * 0.7); x <= 20 - Math.ceil(inset * 0.7); x++) {
          put(x, y, y === 15 ? "#ffffff" : Math.floor((x + 1) / 3) % 2 ? "#d42e36" : "#f2f4fb");
        }
      }
    });
    for (let i = 0; i < 2; i++) for (let k = 0; k < 3; k++) {
      const v = (k + (f % 12) / 12) / 3;
      dot(4 + i * 6 + Math.round(Math.sin(v * 6 + i)), 7 - v * 5, "#8f93b4");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return poutine_8bit;
},
function(){
const soba_master_8bit = (() => {
  // 蕎麦打ち職人　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p) {
    const roll = Math.sin(p * 2), ry = 15 + Math.round(roll), lean = Math.round(0.6 * roll);
    // 体
    rect(7, 9 + lean, 10, 6 - lean, "#2e4284"); rect(6, 11, 12, 4, "#2e4284");
    put(10, 9 + lean, "#f2f4fb"); put(13, 9 + lean, "#f2f4fb"); put(11, 10 + lean, "#f2f4fb"); put(12, 10 + lean, "#f2f4fb");
    // 頭と鉢巻
    layer(() => {
      rect(8, 3 + lean, 8, 2, "#382c48");
      rect(8, 5 + lean, 8, 1, "#ffffff"); put(16, 5 + lean, "#ffffff"); put(17, 6 + lean, "#dadfee");
      rect(8, 6 + lean, 8, 3, "#fdcca4"); rect(9, 9 + lean, 6, 1, "#efac86");
      put(8, 6 + lean, "#382c48"); put(15, 6 + lean, "#382c48");
      put(10, 7 + lean, K); put(13, 7 + lean, K);
      put(9, 8 + lean, "#ff8a72"); put(14, 8 + lean, "#ff8a72");
      put(11, 9 + lean, "#a85a4a"); put(12, 9 + lean, "#a85a4a");
    });
    // 台
    layer(() => {
      rect(4, 14, 16, 1, "#f4c47c"); rect(3, 15, 18, 3, "#e0a45c");
      rect(3, 18, 18, 2, "#97562b");
      rect(4, 20, 2, 1, "#6e3b20"); rect(18, 20, 2, 1, "#6e3b20");
    });
    const wide = 5 + 2.5 * (0.5 - 0.5 * Math.cos(p));
    layer(() => ell(11.5, 16.2, wide, 1.8, "#f2e8d4"), "#8c7a6c");
    // 麺棒と腕
    layer(() => { rect(5, ry, 14, 2, "#ffe0a4"); rect(5, ry + 1, 14, 1, "#d89a54"); put(4, ry, "#6e3b20"); put(19, ry, "#6e3b20"); put(3, ry, "#6e3b20"); put(20, ry, "#6e3b20"); });
    layer(() => {
      line(7, 10 + lean, 5, 12, "#4660aa"); line(5, 12, 7, ry - 1, "#4660aa");
      line(16, 10 + lean, 18, 12, "#4660aa"); line(18, 12, 16, ry - 1, "#4660aa");
    });
    layer(() => { rect(6, ry - 1, 3, 2, "#fdcca4"); rect(15, ry - 1, 3, 2, "#fdcca4"); });
    // 打ち粉
    for (let i = 0; i < 6; i++) {
      const u = (f / 24 + i * 0.29) % 1, side = i % 2 ? 1 : -1;
      const x = 11.5 + side * (5.5 + (i % 3) * 0.8 + u * 1.5), y = 14 - Math.sin(u * Math.PI) * (3 + (i % 3) * 2);
      dot(x, y, i % 3 ? "#8f93b4" : "#b8bdd6");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return soba_master_8bit;
},
function(){
const water_electrolysis_8bit = (() => {
  // 水の電気分解装置　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(Math.round(x1) - Math.round(x0)), Math.abs(Math.round(y1) - Math.round(y0))) || 1;
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を引く
  function layer(fn, edge = K) {
    const base = g, top = blank();
    g = top;
    fn();
    g = base;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (top[y][x]) base[y][x] = top[y][x];
      else if (base[y][x] && near(top, x, y)) base[y][x] = edge;
    }
  }
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function near(a, x, y) {
    return (x > 0 && a[y][x - 1]) || (x < S - 1 && a[y][x + 1]) || (y > 0 && a[y - 1][x]) || (y < S - 1 && a[y + 1][x]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const c = g[y][x] || (near(g, x, y) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, p, t) {
    const u = t < 0.82 ? t / 0.82 : 1 - (t - 0.82) / 0.18;
    const lv1 = 5 + Math.round(6 * u), lv2 = 5 + Math.round(3 * u);
    // 中央の水だめと連結管
    ell(11.5, 4.5, 2.6, 2.4, "#c8e8fa"); rect(10, 5, 4, 1, "#4eb4e4");
    rect(11, 7, 2, 7, "#b8d8ee"); rect(11, 8 + Math.round(2 * (1 - u)), 2, 6 - Math.round(2 * (1 - u)), "#2e8ccc");
    rect(8, 13, 8, 2, "#2e8ccc"); rect(8, 13, 8, 1, "#86d6f4");
    // ガラス管
    [[3, lv1, 3], [16, lv2, 2]].forEach(([x, lv, n], i) => {
      layer(() => {
        rect(x, 4, 5, 13, "#d0ecfc");
        rect(x + 1, lv, 3, 17 - lv, "#2e8ccc"); rect(x + 1, lv, 3, 1, "#86d6f4");
        rect(x + 2, 14, 1, 3, "#8290ac");
        for (let k = 0; k < n; k++) {
          const v = (f / 24 + k / n) % 1;
          const by = Math.round(14 - v * (14 - lv));
          if (by > lv) put(x + 1 + ((k + i) % 2) * 2, by, "#ffffff");
        }
        rect(x + 1, 3, 3, 1, "#d42e36");
        rect(x + 1, 2, 3, 1, "#b4c0d6");
      }, "#2b3a66");
    });
    // 導線と乾電池
    line(5, 17, 5, 19, "#d42e36"); line(5, 19, 7, 19, "#d42e36");
    line(18, 17, 18, 19, "#50426a"); line(18, 19, 16, 19, "#50426a");
    layer(() => {
      rect(8, 17, 5, 4, "#ffd54a"); rect(13, 17, 3, 4, "#382c48");
      rect(9, 19, 3, 1, "#4a2618"); rect(10, 18, 1, 3, "#4a2618"); rect(13, 19, 2, 1, "#e6eefa");
    });
    const x = f % 8 < 4 ? 2 : 21;
    dot(x, 19, "#eaa92a"); dot(x, 21, "#eaa92a"); dot(f % 8 < 4 ? 3 : 20, 20, "#eaa92a");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = blank();
    post = [];
    scene(f, f / N * TAU, f / N);
    flush();
    return canvas;
  };
})();
return water_electrolysis_8bit;
}
]);
