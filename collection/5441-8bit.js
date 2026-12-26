window.pixelBatch("5441-8bit",[
function(){
const quarry_steps_8bit = (() => {
  // 段々に削られた石切り場　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const block = (x, y, w, h) => {
      rect(x, y, w, h, "#c2c1c8");
      rect(x, y, w, 1, "#ecebe4");
      rect(x + w - 1, y + 1, 1, h - 1, "#85879a");
      for (let yy = y + 3; yy < y + h; yy += 3) rect(x, yy, w - 1, 1, "#8e8fa0");
    };
    block(5, 8, 12, 9);
    block(2, 5, 4, 13);
    block(6, 11, 3, 6);
    block(16, 9, 4, 9);
    block(13, 13, 4, 4);
    // 床と切り出した石
    rect(3, 17, 16, 2, "#aaa7ac"); rect(4, 19, 14, 1, "#8e8c96");
    rect(3, 17, 3, 2, "#ecebe4"); rect(15, 17, 3, 2, "#d6d4d6");
    put(3, 5, "#6fae45"); put(4, 5, "#46823a"); put(18, 9, "#6fae45");
    // 木のクレーン
    line(17, 2, 17, 9, "#c98440"); line(18, 2, 18, 9, "#9c5a2a");
    line(9, 2, 17, 2, "#c98440");
    line(14, 3, 16, 5, "#9c5a2a");
    put(10, 3, "#8a90a8");
    // 吊り上がる切り石
    const lift = (1 - Math.cos(t)) / 2;
    const by = Math.round(13 - lift * 7), bx = 8 + Math.round(Math.sin(t * 2) * 0.7);
    line(10, 3, bx + 2, by - 2, "#4a3a30");
    put(bx + 1, by - 1, "#8a6a48"); put(bx + 3, by - 1, "#8a6a48");
    rect(bx, by, 5, 4, "#e8cc94");
    rect(bx, by, 5, 1, "#f8e4b4");
    rect(bx + 4, by + 1, 1, 3, "#c8a870");
    // 粉じん
    for (let i = 0; i < 6; i++) {
      const u = ((f + i * 4) % 24) / 24;
      fx(7 + (i * 5) % 9 + Math.sin(i + u * 4), 17 - u * 4, u < 0.5 ? "#ffffff" : "#d6d4d6");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return quarry_steps_8bit;
},
function(){
const spike_needle_mountain_8bit = (() => {
  // 鋭い針の山　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    ell(10.5, 17, 8.5, 2.5, "#3e2854");
    const spike = (x, tip, base, w, lit, dark) => {
      for (let y = tip; y <= base; y++) {
        const half = Math.min(w, Math.floor((y - tip) / 3 + 0.4));
        for (let dx = -half; dx <= half; dx++) put(x + dx, y, dx < 0 || (dx === 0 && y < tip + 3) ? lit : dark);
      }
    };
    spike(5, 6, 15, 1, "#6a4c94", "#2a1a3c");
    spike(15, 4, 15, 1, "#6a4c94", "#2a1a3c");
    spike(8, 4, 16, 1, "#7a58a8", "#2a1a3c");
    spike(3, 10, 17, 1, "#7a58a8", "#3e2a5c");
    spike(11, 2, 17, 2, "#8a68b8", "#3e2a5c");
    spike(17, 8, 17, 1, "#7a58a8", "#3e2a5c");
    spike(6, 9, 18, 2, "#a888d8", "#553a80");
    spike(14, 10, 18, 2, "#a888d8", "#553a80");
    spike(10, 12, 18, 1, "#a888d8", "#2a1a42");
    // 先端の光
    [[3, 10], [5, 6], [6, 9], [8, 4], [11, 2], [14, 10], [15, 4], [17, 8]].forEach(([x, y], i) => {
      const u = (f - i * 5 + 48) % 48;
      if (u < 2 || (u > 5 && u < 8)) { fx(x, y, "#ffffff"); fx(x, y + 1, "#f0d8ff"); }
      else if (u < 8) { star(x, y, "#e8b8ff"); fx(x, y + 1, "#ffffff"); }
    });
    // 巻く黒い霧
    for (let i = 0; i < 4; i++) {
      const x = 4 + ((i * 4 + (i % 2 ? f : 48 - f) * 14 / 48) % 14);
      const y = 17 + (i % 2) + Math.round(Math.sin(t + i * 1.7) * 0.6);
      ell(x, y, 2.2, 0.8, "#1c1230");
      put(x, y - 1, "#5a4280");
    }
    for (let i = 0; i < 4; i++) {
      const u = ((f + i * 6) % 24) / 24;
      fx(3 + i * 5 + Math.sin(u * 5 + i), 14 - u * 8, "#3e2854");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return spike_needle_mountain_8bit;
},
function(){
const spring_water_8bit = (() => {
  // 岩間の湧き水　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 岩
    ell(6, 7, 3.8, 4.8, (x, y, nx, ny) => (nx + ny < -0.3 ? "#a0a3b2" : "#7c8094"));
    ell(15, 7, 3.8, 4.8, (x, y, nx, ny) => (nx + ny < -0.3 ? "#a0a3b2" : "#5c6076"));
    rect(9, 6, 4, 8, "#2c2e40");
    ell(4, 12, 2.4, 3, "#7c8094");
    ell(17, 12, 2.4, 3, "#5c6076");
    // 苔
    rows(3, 2, { a: "#94cc4a", b: "#5ca23e" }, [".aaaa..", "abbbbb.", "b..b..."]);
    rows(12, 2, { a: "#94cc4a", b: "#5ca23e" }, ["..aaaa.", ".abbbbb", "...b..b"]);
    put(3, 11, "#5ca23e"); put(4, 11, "#94cc4a"); put(17, 11, "#5ca23e");
    const s = Math.round(Math.sin(t));
    put(2, 9, "#5ca23e"); put(2 + s, 8, "#94cc4a"); put(19, 9, "#5ca23e"); put(19 - s, 8, "#94cc4a");
    // 丸い小池
    ell(10.5, 15.5, 8.6, 4, "#7c8094");
    ell(10.5, 15.5, 7, 2.8, "#36b4d0");
    ell(10.5, 16.5, 4, 1.4, "#cfc498");
    // 湧き落ちる水
    for (let y = 7; y <= 14; y++) {
      const x0 = y < 11 ? 9 : 8, x1 = y < 11 ? 12 : 13;
      for (let x = x0; x <= x1; x++) {
        const v = (y - Math.floor(f / 2) + x * 3 + 480) % 6;
        put(x, y, v < 2 ? "#d0faff" : x === x1 ? "#1e88ac" : "#74dcea");
      }
    }
    rect(9, 6, 4, 1, "#d0faff");
    // 底の砂がぽこぽこ
    [[7, 0], [14, 8], [10, 16]].forEach(([x, p]) => {
      const u = (f + p) % 24;
      if (u < 12) { const y = 17 - Math.round(Math.sin(u / 12 * Math.PI) * 2); put(x, y, "#e8dcae"); put(x + (u > 5 ? 1 : -1), y + 1, "#e8dcae"); }
    });
    // 重なる波紋
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 12) % 24) / 24;
      const rx = 3 + u * 4, ry = 0.8 + u * 1.8;
      for (let i = 0; i < 28; i++) {
        const a = i * TAU / 28;
        if (Math.sin(a) < -0.1) continue;
        put(10.5 + Math.cos(a) * rx, 14.6 + Math.sin(a) * ry, u < 0.5 ? "#d0faff" : "#74dcea");
      }
    }
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 4) % 12) / 12, d = i % 2 ? 1 : -1;
      fx(10.5 + d * (3 + u * (1 + i)), 13 - Math.sin(u * Math.PI) * 2, "#d0faff");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return spring_water_8bit;
},
function(){
const dashcam_8bit = (() => {
  // ドライブレコーダー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 吸盤と腕
    rect(6, 2, 9, 1, "#ccd6ee"); rect(5, 3, 11, 1, "#98a4c4");
    rect(8, 4, 5, 1, "#585e7e");
    rect(10, 5, 2, 3, "#3a3e58"); put(10, 6, "#e8ecf8");
    put(13, 4, "#f75218"); put(14, 5, "#c12d18");
    // 本体
    rect(3, 8, 16, 11, "#3a3e58");
    rect(2, 9, 18, 9, "#3a3e58");
    rect(3, 8, 16, 1, "#868eac");
    rect(3, 18, 16, 1, "#24263a");
    // レンズ
    ell(6.5, 13, 4.2, 4.2, "#b8c0da");
    ell(6.5, 13, 3.2, 3.2, "#141422");
    ell(6.5, 13, 2.2, 2.2, "#2c50a8");
    rect(6, 13, 2, 1, "#0a0c24");
    const gl = Math.round(Math.sin(t) * 0.8);
    put(5 + gl, 12, "#ffffff"); put(6 + gl, 11, "#c4f0ff");
    // 小窓の道路
    rect(11, 9, 8, 8, "#0a0c18");
    rect(12, 10, 6, 2, "#8cc0f0");
    for (let y = 12; y <= 15; y++) {
      const half = y - 11.5;
      for (let x = 12; x <= 17; x++) {
        const dx = x - 14.5;
        put(x, y, Math.abs(dx) > half ? ((y + Math.floor(f / 2)) % 4 < 2 ? "#3c8a3c" : "#52a446") : "#55586c");
      }
      if ((y - Math.floor(f / 2) + 48) % 4 < 2) { put(14, y, "#ffe466"); put(15, y, "#ffe466"); }
    }
    for (const d of [-1, 1]) {
      const u = (f + (d > 0 ? 8 : 0)) % 16;
      const x = d < 0 ? (u < 8 ? 13 : 12) : (u < 8 ? 16 : 17);
      put(x, u < 8 ? 11 : 12, "#1f6a3c");
      if (u >= 8) put(x, 11, "#1f6a3c");
    }
    // 録画灯
    const on = f % 16 < 9;
    put(11, 17, on ? "#ff3028" : "#5a1418"); put(12, 17, on ? "#ff3028" : "#5a1418");
    if (on) { put(11, 17, "#ffc4b4"); put(17, 10, "#ff3028"); fx(10, 17, "#ff6a58"); fx(13, 17, "#ff6a58"); }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return dashcam_8bit;
},
function(){
const bauble_ornament_8bit = (() => {
  // 硝子の飾り玉　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 金の吊り金具
    rows(8, 2, { a: "#fff09a", b: "#ffcb3d", c: "#cf8d1e" }, [".abb..", ".a..c.", "abbbbc", "abcbcc"]);
    // 青い光沢球
    ell(10.5, 12.5, 7.4, 6.8, (x, y, nx, ny) => {
      const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
      if (nx + ny > 0.75 && nx * nx + ny * ny > 0.7) return "#54a0f4";
      return v > 0.75 ? "#54a0f4" : v > 0.35 ? "#2c60d0" : v > -0.05 ? "#1c3ca0" : "#122470";
    });
    // 回る雪模様
    const off = Math.floor(f / 6);
    for (const bx of [3, 11, 19]) {
      const cx = bx + off;
      const q = (dx, dy) => {
        const x = cx + dx, y = 12 + dy;
        const nx = (x - 10.5) / 7, ny = (y - 12.5) / 6.6;
        if (nx * nx + ny * ny <= 1) put(x, y, Math.abs(x - 10.5) > 4 ? "#8090c0" : "#ffffff");
      };
      q(0, 0); q(0, -2); q(0, -1); q(0, 1); q(0, 2); q(-2, 0); q(-1, 0); q(1, 0); q(2, 0); q(-2, -2); q(2, -2); q(-2, 2); q(2, 2);
    }
    for (let x = 5; x <= 16; x++) put(x, 16 + ((x + off) % 2), "#c8d4f0");
    // 流れる映り込み
    put(6, 9, "#a8dcff"); put(7, 8, "#ffffff"); put(8, 8, "#a8dcff"); put(6, 10, "#a8dcff");
    for (let k = 0; k < 2; k++) {
      const u = ((f + k * 24) % 48) / 48;
      if (u > 0.08 && u < 0.92) fx(10.5 - Math.cos(u * Math.PI) * 6, 14 + Math.sin(u * Math.PI) * 4, "#ffffff");
    }
    if (f % 24 < 10) star(16, 8, "#a8dcff");
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return bauble_ornament_8bit;
},
function(){
const gingerbread_house_8bit = (() => {
  // お菓子の家の置き飾り　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.ceil(cy - ry); y <= Math.floor(cy + ry); y++) {
      for (let x = Math.ceil(cx - rx); x <= Math.floor(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y, nx, ny) : c);
      }
    }
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 雪の台と煙突
    ell(10.5, 18.5, 8.5, 1.2, "#eef2ff");
    rect(14, 5, 3, 6, "#96501a"); rect(14, 4, 3, 1, "#ffffff");
    // 壁と屋根の糖衣
    for (let y = 7; y <= 18; y++) {
      const half = Math.min(5.5, y - 5);
      rect(Math.ceil(10.5 - half), y, Math.floor(10.5 + half) - Math.ceil(10.5 - half) + 1, 1, "#b86c28");
    }
    for (let i = 0; i < 8; i++) {
      for (const [x, c, c2] of [[10 - i, "#ffffff", "#cfd8f4"], [11 + i, "#eef2ff", "#a8b4dc"]]) {
        put(x, 4 + i, c); put(x, 5 + i, c2);
      }
    }
    put(10, 3, "#d02432"); put(11, 3, "#d02432"); put(10, 2, "#ff6a58"); put(11, 2, "#a3162a");
    for (const [x, y, c] of [[7, 7, "#f75218"], [4, 10, "#2fb56a"], [14, 7, "#b476ee"], [17, 10, "#ffd84a"]]) put(x, y, c);
    // 灯る窓
    const glow = f % 24 < 12 ? "#ffe466" : "#ffa81e";
    rect(10, 8, 2, 2, glow);
    rect(6, 12, 3, 3, glow); rect(13, 12, 3, 3, glow);
    put(7, 13, "#96501a"); put(14, 13, "#96501a");
    rect(6, 15, 3, 1, "#ffffff"); rect(13, 15, 3, 1, "#ffffff");
    // 扉
    rect(10, 14, 2, 5, "#d02432"); put(10, 13, "#a3162a"); put(11, 13, "#a3162a"); put(11, 16, "#ffcb3d");
    // 飴の杖と飴玉
    for (const x of [3, 18]) {
      for (let y = 13; y <= 18; y++) put(x, y, y % 2 ? "#d02432" : "#ffffff");
      put(x === 3 ? 4 : 17, 13, "#d02432");
    }
    for (const [x, c] of [[6, "#2fb56a"], [8, "#f75218"], [13, "#b476ee"], [15, "#ffd84a"]]) put(x, 18, c);
    // 煙突の白い粉
    for (let i = 0; i < 3; i++) {
      const u = ((f + i * 16) % 48) / 48;
      const x = Math.round(15 + Math.sin(u * 6 + i) + u * 3), y = Math.round(3 - u * 2);
      fx(x, y, "#ffffff");
      if (u < 0.6) fx(x + 1, y, "#cfd8f4");
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return gingerbread_house_8bit;
},
function(){
const tiki_statue_8bit = (() => {
  // 南の島の木彫り神像　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    rect(3, 19, 16, 1, "#6a6478");
    // 両脇の松明
    for (const d of [-1, 1]) {
      const x = d < 0 ? 3 : 18;
      line(x, 10, x, 18, "#c0892e");
      put(x, 13, "#6e3a1c"); put(x, 16, "#6e3a1c");
      rect(x - 1, 8, 3, 2, "#85461e");
      const ph = t * 4 + (d > 0 ? 2 : 0);
      const sw = Math.round(Math.sin(ph) * 0.8), h = Math.sin(t * 3 + d) > 0 ? 1 : 0;
      rect(x - 1, 6, 3, 2, "#f75218");
      put(x, 5, "#f75218"); put(x + sw, 4, "#ff8e17");
      if (h) put(x + sw, 3, "#c12d18");
      put(x, 6, "#ffbf2f"); put(x, 7, "#fff09a");
    }
    // 木の神像
    rect(6, 5, 10, 13, (x) => (x < 8 ? "#cc8a44" : x > 13 ? "#602e14" : "#aa642c"));
    rect(7, 18, 8, 1, "#85461e");
    rows(6, 2, { a: "#aa642c", b: "#85461e" }, ["a...aa...b", "aa.aaab.bb", "aaaaaabbbb"]);
    rect(6, 5, 10, 1, "#602e14");
    // 太い眉と渦彫りの目
    const gold = f % 24 >= 8 && f % 24 < 20;
    rows(6, 6, { d: "#3c1c0c" }, ["ddd....ddd", "..dd..dd.."]);
    for (const x of [7, 12]) {
      rect(x, 8, 3, 3, gold ? "#ffcb3d" : "#d8b078");
      put(x + 1, 9, gold ? "#ffffff" : "#3c1c0c");
      put(x, 10, "#3c1c0c"); put(x + 2, 8, "#8a4a0c");
    }
    // 鼻と大きな口
    rect(10, 8, 2, 4, "#cc8a44"); put(9, 11, "#602e14"); put(12, 11, "#602e14");
    rect(7, 13, 8, 4, "#2a0c08");
    for (let x = 7; x < 15; x += 2) { put(x, 13, "#f4e4c0"); put(x + 1, 16, "#e0caa0"); }
    rect(9, 15, 4, 1, "#a3242a");
    put(8, 18, "#3c1c0c"); put(11, 18, "#3c1c0c"); put(13, 18, "#3c1c0c");
    if (gold && f % 24 < 14) { star(8, 8, "#fff09a"); star(13, 8, "#fff09a"); }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return tiki_statue_8bit;
},
function(){
const onigawara_8bit = (() => {
  // 屋根の鬼瓦　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const SILVER = ["#465066", "#647088", "#8a96ac", "#b4c0d2", "#e4ecf8"];
    const sheen = (f / N) * 44 - 10;
    const sil = (k) => (x, y) => {
      const d = x + y * 0.6 - sheen;
      return SILVER[Math.min(4, k + (d > 0 && d < 4 ? 1 : 0))];
    };
    // 瓦の本体と丸瓦
    rect(5, 6, 12, 11, sil(1));
    rect(3, 9, 16, 8, sil(1));
    rect(2, 14, 18, 3, sil(1));
    rect(7, 5, 8, 1, sil(2));
    rect(2, 17, 18, 1, sil(2));
    for (let x = 2; x <= 17; x += 5) { rect(x, 18, 3, 2, sil(2)); put(x + 1, 18, "#2e3448"); }
    // 角
    rows(3, 2, { w: "#ffffff", a: "#e4ecf8", b: "#b4c0d2" }, ["w..", "aa.", ".ab", ".abb", "..ab"]);
    rows(15, 2, { w: "#ffffff", a: "#e4ecf8", b: "#b4c0d2" }, ["..w", ".aa", "ba.", "a...", ""]);
    put(16, 5, "#b4c0d2"); put(15, 5, "#e4ecf8"); put(15, 6, "#b4c0d2"); put(16, 4, "#e4ecf8");
    // 眉
    rect(5, 7, 4, 1, sil(3)); rect(13, 7, 4, 1, sil(3)); put(9, 8, "#e4ecf8"); put(12, 8, "#e4ecf8");
    // ぎょろりと動く目
    const glance = f < 12 ? 0 : f < 22 ? -1 : f < 34 ? 1 : 0;
    const flash = f >= 38 && f < 45;
    for (const x of [5, 13]) {
      rect(x, 8, 4, 3, flash ? "#ffe466" : "#ffffff");
      rect(x + 1 + glance, 9, 2, 2, "#1c2030");
    }
    // 鼻
    rect(9, 10, 4, 3, sil(3)); put(9, 12, "#2e3448"); put(12, 12, "#2e3448");
    // 口と牙
    rect(5, 13, 12, 4, "#161826");
    for (let x = 7; x < 15; x += 2) { put(x, 13, "#b4c0d2"); put(x + 1, 16, "#8a96ac"); }
    rect(9, 15, 4, 1, "#8a3c4c");
    put(6, 13, "#ffffff"); put(6, 14, "#ffffff"); put(15, 13, "#ffffff"); put(15, 14, "#ffffff");
    put(7, 16, "#ffffff"); put(7, 15, "#ffffff"); put(14, 16, "#ffffff"); put(14, 15, "#ffffff");
    if (flash) { star(8, 7, "#ffe466"); if (f % 2) star(16, 7, "#ffe466"); }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return onigawara_8bit;
},
function(){
const african_wood_mask_8bit = (() => {
  // 彫刻の祭礼仮面　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    const s = Math.sin(t);
    const tilt = Math.abs(s) > 0.5 ? Math.sign(s) : 0;
    const dx = (y) => (y < 7 ? tilt : y > 12 ? -tilt : 0);
    const p = (x, y, c) => put(x + dx(y), y, c);
    const lit = Math.floor(f / 8) % 6;
    const hl = (i, c, h) => (lit === i ? h : c);
    // 繊維の房
    for (let i = 0; i < 9; i++) {
      const x = 4 + i * 1.6, sw = Math.round(Math.sin(t + i * 0.4) - Math.cos(t) * 0.5);
      const y0 = i < 2 || i > 6 ? 11 : 14;
      line(x, y0, x + (i - 4) * 0.35 + sw, y0 + 5, i % 2 ? "#d29c3c" : "#e8bc5c");
      put(x + (i - 4) * 0.25 + sw, y0 + 3, i % 2 ? "#a3162a" : "#c0892e");
    }
    // 櫛飾りと面
    for (const [x, y] of [[8, 3], [10, 2], [11, 2], [13, 3], [9, 3], [10, 3], [11, 3], [12, 3]]) p(x, y, "#a86030");
    const half = [3.5, 4.5, 4.5, 4.5, 4.5, 4.5, 4.5, 3.5, 3.5, 2.5, 2.5, 1.5, 1.5];
    half.forEach((h, j) => {
      for (let x = Math.ceil(10.5 - h); x <= Math.floor(10.5 + h); x++) p(x, 4 + j, x < 8 ? "#a86030" : x > 13 ? "#5e2c14" : "#844420");
    });
    for (const y of [8, 9]) { p(5, y, "#a86030"); p(16, y, "#5e2c14"); }
    p(5, 10, "#ffcb3d"); p(16, 10, "#ffcb3d");
    // 額の三角模様と帯
    for (let x = 7; x <= 14; x++) p(x, 5, x % 2 ? hl(0, "#d02432", "#ff6a58") : hl(0, "#f4e8c8", "#ffffff"));
    for (let x = 6; x <= 15; x++) p(x, 7, hl(1, "#e8a418", "#fff09a"));
    // 目と頬の縞
    for (const x of [7, 12]) { p(x, 8, hl(2, "#f4e8c8", "#fff09a")); p(x + 1, 8, hl(2, "#f4e8c8", "#fff09a")); p(x + 2, 8, hl(2, "#f4e8c8", "#fff09a")); p(x + 1, 9, "#1a0c08"); p(x, 9, "#1a0c08"); p(x + 2, 9, "#1a0c08"); }
    for (const [x, y] of [[7, 11], [8, 12], [14, 11], [13, 12]]) p(x, y, hl(3, "#2b6fc0", "#8fd8ff"));
    p(7, 12, "#f4e8c8"); p(14, 12, "#f4e8c8");
    // 鼻筋と口、顎の点
    for (let y = 6; y <= 12; y++) { p(10, y, hl(4, "#d02432", "#ff6a58")); p(11, y, hl(4, "#d02432", "#ff6a58")); }
    p(10, 8, "#f4e8c8"); p(10, 11, "#f4e8c8");
    for (let x = 9; x <= 12; x++) p(x, 14, x % 2 ? "#f4e8c8" : "#1a0c08");
    p(10, 16, hl(5, "#e8a418", "#fff09a")); p(11, 16, hl(5, "#e8a418", "#fff09a"));
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return african_wood_mask_8bit;
},
function(){
const carillon_bells_8bit = (() => {
  // 鐘を連ねたカリヨン　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const K = "#251728";
  const g = new Array(S * S).fill("");
  const top = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function rows(x, y, pal, list) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  // 輪郭の後に載せる光や湯気
  function fx(x, y, c) { top.push([Math.round(x), Math.round(y), c]); }
  function star(x, y, c) {
    fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c); fx(x, y, "#ffffff");
  }
  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const q of top) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = q[2];
      ctx.fillRect(q[0] + 1, q[1] + 1, 1, 1);
    }
  }

  function scene(f, t) {
    // 屋根
    rows(2, 2, { a: "#70bcb8", b: "#46969c", c: "#2e6e78" }, [".......aabb", "....aaabbbbbcc", ".aaabbbbbbbbbbccc"]);
    put(10, 2, "#ffcb3d"); put(11, 2, "#ffcb3d");
    rect(3, 4, 16, 1, "#2e6e78");
    // 柱と梁
    rect(3, 5, 1, 13, "#c88440"); rect(18, 5, 1, 13, "#743c1a");
    rect(4, 5, 14, 1, "#9c5a2a"); rect(4, 10, 14, 1, "#9c5a2a");
    rect(2, 18, 18, 1, "#c88440"); rect(2, 19, 18, 1, "#743c1a");
    const swing = (start) => {
      const u = (f - start + 48) % 48;
      return { u, d: u < 24 ? Math.round(Math.sin(u * Math.PI / 5) * (1 - u / 30)) : 0 };
    };
    const rings = [];
    // 小鐘
    [[6, 0], [11, 24], [15, 8]].forEach(([x, start]) => {
      const { u, d } = swing(start);
      put(x, 6, "#f4c850"); put(x + d, 7, "#f4c850"); put(x + d - 1, 7, "#fff0a0");
      for (let i = -1; i <= 1; i++) put(x + d + i, 8, i < 0 ? "#fff0a0" : i ? "#a86c1c" : "#d0982c");
      put(x + d, 9, "#2c2a3a");
      if (u < 3) fx(x - 2, 8, "#ffffff");
      if (u < 14) rings.push([x, 8, 2 + Math.floor(u / 5), u]);
    });
    // 大鐘
    [[7, 32, -1], [14, 16, 1]].forEach(([x, start, side]) => {
      const { u, d } = swing(start);
      put(x, 11, "#2c2a3a");
      for (let j = 0; j < 5; j++) {
        const dx = j > 1 ? d : 0, half = j === 0 ? 0 : j === 4 ? 2 : 1;
        for (let i = -half; i <= half; i++) put(x + i + dx, 12 + j, i < 0 ? "#f4c850" : i > 0 ? "#a86c1c" : "#d0982c");
      }
      put(x - 1 + d, 13, "#fff0a0"); put(x + d, 15, "#4cac90"); put(x + d, 17, "#2c2a3a");
      const hx = x + side * (u < 3 ? 3 : 4);
      put(hx, 15, "#c4cadc"); put(hx, 14, "#8a90a8");
      if (u < 3) star(x + side * 3, 16, "#fff09a");
      if (u < 16) rings.push([x, 14, 3 + Math.floor(u / 4), u]);
    });
    // 広がる金の輪
    for (const [x, y, r, u] of rings) {
      const c = u < 7 ? "#ffe466" : "#f0a830";
      fx(x - r, y, c); fx(x + r, y, c);
      fx(x - r + 1, y - 1, c); fx(x + r - 1, y + 1, c);
    }
  }

  return function(frame = 0) {
    g.fill("");
    top.length = 0;
    const f = ((frame % N) + N) % N;
    scene(f, f / N * TAU);
    flush();
    return canvas;
  };
})();
return carillon_bells_8bit;
}
]);
