window.pixelBatch("4671-8bit",[
function(){
const thirst_gauge_8bit = (() => {
  // 水分ゲージ　12fps・48コマ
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
    const amount = t < 0.7 ? 1 - t / 0.7 * 0.92 : 0.08 + (t - 0.7) / 0.3 * 0.92;
    const draining = t < 0.7;
    const low = amount < 0.3 && draining;
    const blink = low && f % 6 < 3;
    // 水滴形の枠
    const half = [0.5, 0.5, 1.5, 2.5, 3.5, 4.5, 5.5, 6.5, 7.5, 7.5, 8.5, 8.5, 8.5, 8.5, 7.5, 7.5, 6.5, 4.5, 2.5];
    half.forEach((w, j) => {
      const y = 2 + j;
      for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) put(x, y, blink ? (x < 11 ? "#ff8a72" : "#d42e36") : (x < 11 ? "#e6eefa" : "#8290ac"));
    });
    const level = 19 - Math.round(amount * 12);
    for (let j = 3; j < half.length - 2; j++) {
      const y = 2 + j, w = half[j] - 2;
      for (let x = Math.ceil(11.5 - w); x <= Math.floor(11.5 + w); x++) {
        const top = level + Math.round(0.6 * Math.sin(x * 0.7 + p * 4));
        let c = "#14182e";
        if (y >= top) c = y === top ? "#d8fbff" : low ? (x > 14 ? "#a31a2c" : "#d42e36") : (x > 14 ? "#1d64a8" : x > 11 || y > 15 ? "#2e8ccc" : "#4eb4e4");
        put(x, y, c);
      }
    }
    for (let i = 0; i < 2; i++) {
      const v = (f / 24 + i / 2) % 1, y = Math.round(17 - v * (17 - level));
      if (y > level + 1) put(10 + i * 3, y, "#ffffff");
    }
    // 目盛りと光沢
    for (const y of [9, 12, 15]) rect(14, y, 2, 1, y === 15 ? "#ff8a72" : "#cdd8ee");
    put(7, 11, "#ffffff"); put(6, 13, "#ffffff"); put(6, 14, "#ffffff");
    for (const q of [[3, 14], [20, 14], [11, 20], [12, 20]]) put(q[0], q[1], "#ffd54a");
    const star = (x, y, c) => { dot(x, y, c); dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); };
    if (blink) { star(4, 5, "#d42e36"); star(19, 5, "#d42e36"); }
    else if (!draining) { star(4, 6, "#2e8ccc"); dot(19, 4, "#2e8ccc"); }
    else if (!low) dot(19, 6, "#8290ac");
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
return thirst_gauge_8bit;
},
function(){
const blue_ringed_octopus_8bit = (() => {
  // ヒョウモンダコ　12fps・48コマ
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
    const bob = Math.round(0.8 * Math.sin(p));
    const lit = Math.floor(f / 4) % 4;
    const blue = i => (i + lit) % 4 === 0 ? "#3ae8ff" : "#2458c8";
    // 左右に上げた腕
    [-1, 1].forEach((s, i) => {
      const w = Math.round(0.5 + 0.5 * Math.sin(p * 2 + i * 2));
      const m = x => s < 0 ? x : 23 - x;
      line(m(7), 13, m(3), 13, "#d09028"); line(m(7), 12, m(3), 12, "#eeb83c");
      line(m(3), 12, m(3), 9 - w, "#eeb83c"); put(m(4), 9 - w, "#eeb83c");
      put(m(3), 11, blue(i));
    });
    // 下の六本の腕
    [3, 6, 9, 13, 16, 19].forEach((x, i) => {
      const w = Math.round(Math.sin(p * 2 + i * 1.6));
      const out = i < 3 ? -1 : 1;
      const tip = Math.max(2, Math.min(19, x + (w > 0 ? out : 0)));
      layer(() => {
        line(11.5 + (x - 11) * 0.45, 14, x, 17, "#d09028"); line(12.5 + (x - 11) * 0.45, 14, x + 1, 17, "#eeb83c");
        rect(x, 17, 2, 2, "#eeb83c"); rect(tip, 19, 2, 1, "#ffdc74");
        put(x + (i < 3 ? 0 : 1), 17, blue(i));
      }, "#7a4614");
    });
    // 頭
    layer(() => {
      ell(11.5, 8 + bob, 6.4, 6, "#eeb83c");
      rect(7, 11 + bob, 10, 4, "#eeb83c");
      put(7, 5 + bob, "#ffdc74"); put(8, 4 + bob, "#ffdc74"); put(6, 6 + bob, "#ffdc74");
    }, "#7a4614");
    [[11, 4], [7, 7], [16, 7]].forEach((r, i) => {
      const c = (i + lit) % 2 === 1 ? "#3ae8ff" : "#2458c8", x = r[0], y = r[1] + bob;
      put(x, y - 1, c); put(x - 1, y, c); put(x + 1, y, c); put(x, y + 1, c); put(x, y, "#7a4614");
    });
    const blink = f > 44;
    for (const x of [8, 13]) {
      const y = 10 + bob;
      if (blink) rect(x, y + 1, 3, 1, K);
      else { rect(x, y, 3, 3, "#ffffff"); rect(x + (x < 11 ? 1 : 0), y + 1, 2, 2, "#14101c"); put(x + (x < 11 ? 1 : 0), y + 1, "#ffffff"); }
    }
    put(11, 13 + bob, K); put(12, 13 + bob, K);
    put(7, 13 + bob, "#ff8a72"); put(16, 13 + bob, "#ff8a72");
    for (let i = 0; i < 2; i++) {
      const u = (f / 48 + i / 2) % 1;
      dot(3 + i * 17, 7 - u * 5, "#2e8ccc");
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
return blue_ringed_octopus_8bit;
},
function(){
const cait_sith_8bit = (() => {
  // 妖精猫ケットシー　12fps・48コマ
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
    const bow = Math.pow(Math.max(0, Math.sin(p)), 0.7);
    const d = Math.round(2 * bow), w = Math.round(Math.sin(p * 2));
    // くるりと回る尾
    const tx = 18 + Math.round(Math.cos(p)), ty = 12 + Math.round(1.2 * Math.sin(p));
    line(13, 18, 17, 18, "#342846"); line(17, 18, 19, 16, "#342846"); line(19, 16, tx, ty + 2, "#4a3a62");
    line(tx, ty + 2, tx + 1, ty, "#4a3a62"); put(tx, ty - 1, "#4a3a62"); put(tx - 1, ty, "#7a68a0");
    // マント
    layer(() => {
      for (let y = 11 + d; y <= 18; y++) {
        const s = Math.round((y - 11 - d) * 0.6);
        rect(8 - s, y, 7 + s * 2, 1, "#238a48");
        put(8 - s, y, "#3cb458"); put(14 + s, y, "#17603a");
      }
      put(4 - w, 19, "#238a48"); put(5, 19, "#238a48"); put(16, 19, "#17603a"); put(17 + w, 19, "#17603a");
    });
    // 胴と足
    layer(() => {
      rect(9, 11 + d, 5, 7 - d, "#342846");
      rect(8, 18, 3, 2, "#342846"); rect(12, 18, 3, 2, "#342846");
      rect(7, 20, 4, 1, "#4a3a62"); rect(12, 20, 4, 1, "#4a3a62");
      rect(10, 12 + d, 3, 2, "#ffffff"); put(11, 14 + d, "#eef0fa"); put(11, 15, "#eef0fa");
    });
    layer(() => { line(9, 13 + d, 7, 15 + d, "#4a3a62"); line(7, 15 + d, 9, 16, "#4a3a62"); line(14, 13 + d, 16, 15, "#4a3a62"); put(16, 16 - Math.round(2 * bow), "#4a3a62"); });
    // 頭
    const hy = 7 + d;
    layer(() => {
      rect(6, hy - 1, 11, 4, "#342846"); rect(7, hy - 2, 9, 1, "#342846"); rect(7, hy + 3, 9, 1, "#342846");
      paint(["x..", "xp.", "xpx"], 6, hy - 4, { x: "#4a3a62", p: "#d45a7c" });
      paint(["..x", ".px", "xpx"], 14, hy - 4, { x: "#4a3a62", p: "#d45a7c" });
      if (bow > 0.55) {
        rect(8, hy + 1, 2, 1, "#ffd54a"); rect(13, hy + 1, 2, 1, "#ffd54a");
      } else {
        rect(8, hy, 2, 2, "#e4f83c"); rect(13, hy, 2, 2, "#e4f83c");
        put(9, hy + 1, K); put(13, hy + 1, K); put(9, hy, K); put(13, hy, K);
      }
      put(11, hy + 2, "#f48098"); put(10, hy + 3, "#7a68a0"); put(12, hy + 3, "#7a68a0");
      put(5, hy + 2, "#cdd2ea"); put(17, hy + 2, "#cdd2ea");
    });
    put(11, 11 + d, "#ffd54a");
    // 王冠
    layer(() => {
      paint(["y..y..y", "yy.y.yy", "yyyryyy"], 8, hy - 5, { y: "#ffd54a", r: "#d42e36" });
    }, "#8a4a14");
    const sx = f % 24 < 10 ? 3 : 20, sy = f % 24 < 10 ? 5 : 4;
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
return cait_sith_8bit;
},
function(){
const casquette_cap_8bit = (() => {
  // キャスケット帽　12fps・48コマ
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

  function scene(f) {
    const u = (f % 24) / 24;
    const air = u < 0.6 ? Math.sin(u / 0.6 * Math.PI) : 0;
    const sq = u < 0.6 ? 0 : Math.sin((u - 0.6) / 0.4 * Math.PI);
    const s = Math.round(sq), dy = Math.round(-2 * air) + s, cy = 12 + dy;
    const rx = 8.9 + s * 0.3, ry = 5 - s * 0.6;
    // ふくらんだ胴と千鳥柄
    ell(11.5, cy, rx, ry, "#d0b898");
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      if (!g[y][x]) continue;
      const lx = (x + 1) % 4, ly = (y - cy + 41) % 4;
      if ((lx < 2 && ly === 0) || (lx === 1 && ly === 1) || (lx === 3 && ly === 2)) g[y][x] = "#8e7052";
    }
    // はぎ目と光
    const top = Math.round(cy - ry) + 1;
    line(11, top, 6, cy + 2, "#6e503e"); line(12, top, 17, cy + 2, "#6e503e");
    line(11, top, 10, cy + 3, "#6e503e");
    put(6, cy - 3, "#ecdcc0"); put(7, cy - 4, "#ecdcc0"); put(8, cy - 4, "#ecdcc0"); put(5, cy - 2, "#ecdcc0");
    // 腰回りと小さなつば
    rect(5, cy + 3, 14, 1, "#6e503e");
    layer(() => { rect(6, cy + 4, 12, 1, "#8e7052"); rect(6, cy + 5, 12, 1, "#543a30"); rect(8, cy + 6, 8, 1, "#3e2a26"); });
    put(5, cy + 3, "#ffd54a"); put(18, cy + 3, "#ffd54a");
    // 天ボタン
    layer(() => rect(10, top - 2 - Math.round(air), 4, 2, "#543a30"));
    put(10, top - 2 - Math.round(air), "#b09474");
    if (sq > 0.6) { dot(2, 16, "#8f93b4"); dot(21, 16, "#8f93b4"); dot(3, 20, "#8f93b4"); dot(20, 20, "#8f93b4"); }
    if (air > 0.7) { dot(20, 4, "#eaa92a"); dot(19, 4, "#ffd54a"); dot(21, 4, "#ffd54a"); dot(20, 3, "#ffd54a"); dot(20, 5, "#ffd54a"); }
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
return casquette_cap_8bit;
},
function(){
const lurou_fan_8bit = (() => {
  // ルーローハン　12fps・48コマ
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
    // 碗の縁と白飯
    ell(11.5, 13, 9, 3.4, "#f2f4fb");
    ell(11.5, 11.5, 8, 3.6, "#fffaf0");
    for (const q of [[5, 12], [8, 13], [17, 13], [13, 14]]) put(q[0], q[1], "#dcd4cc");
    // 青菜
    layer(() => {
      ell(5, 9, 2, 3, "#348c42"); ell(8, 7, 1.8, 3, "#5cb84c");
      line(6, 11, 4, 8, "#d8f8b0"); line(8, 10, 8, 6, "#d8f8b0");
    });
    // 刻み豚肉
    const meat = [[9, 8], [7, 11], [12, 10], [10, 12]];
    meat.forEach((m, i) => {
      layer(() => {
        rect(m[0], m[1], 4, 2, "#8e3c0e"); rect(m[0] + 1, m[1] - 1, 2, 1, "#bc5e16");
        put(m[0] + 1, m[1], "#ee9a36"); if (i % 2) put(m[0] + 3, m[1] + 1, "#f4d8a0");
      }, "#3a1408");
      if (Math.abs(m[0] - 4 - t * 16) < 1.6) { put(m[0] + 1, m[1], "#ffffff"); put(m[0] + 2, m[1], "#fff0b0"); }
    });
    // 半分の煮卵
    layer(() => {
      ell(16.5, 9, 3.4, 4, "#d8904a");
      ell(16.5, 9, 2.6, 3.2, "#fffaea");
      ell(16.5, 9.5, 1.6, 1.8, "#ff9c20");
      put(16, 9, "#ffe878"); put(17, 10, "#e47410");
    }, "#3a1408");
    // 碗の手前
    layer(() => {
      const rows = [[3, 20], [3, 20], [4, 19], [5, 18], [6, 17]];
      rows.forEach((r, j) => rect(r[0], 15 + j, r[1] - r[0] + 1, 1, "#3f70cc"));
      rect(3, 14, 2, 1, "#3f70cc"); rect(19, 14, 2, 1, "#3f70cc");
      rect(3, 15, 18, 1, "#ffffff"); rect(4, 16, 2, 2, "#62a2ec"); rect(18, 16, 2, 2, "#2b479c");
      for (let x = 7; x <= 16; x += 3) rect(x, 17, 2, 1, "#fffaf0");
      rect(8, 20, 8, 1, "#2b479c");
    });
    // 湯気
    for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) {
      const v = (k + (f % 16) / 16) / 2;
      dot(11 + i * 3 + Math.round(Math.sin(v * 7 + i * 2)), 6 - v * 4, "#8f93b4");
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
return lurou_fan_8bit;
},
function(){
const bar_counter_8bit = (() => {
  // 小さなバーカウンター　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    part(() => { rect(3, 2, 17, 10, "#7a3820"); rect(4, 3, 15, 8, "#341a26"); });
    const cols = [["#d0344a", "#ff7a70"], ["#32a862", "#8ce29a"], ["#3f7ad8", "#90c4ff"], ["#8c50bc", "#cf9af0"]];
    const on = Math.floor(f / 48 * 4);
    cols.forEach((c, i) => {
      const x = 5 + i * 4, lit = i === on;
      put(x, 3, "#ffcb3d");
      put(x, 4, lit ? c[1] : c[0]);
      rect(x, 5, 2, 6, lit ? c[1] : c[0]);
      put(x, 6, lit ? "#ffffff" : c[1]);
      rect(x, 8, 2, 2, lit ? "#fffff0" : "#ecd9bc");
      if (lit) { dot(x + 2, 4, "#fff09a"); dot(x - 1, 5, "#fff09a"); }
    });
    rect(3, 11, 17, 1, "#d07f3c");
    part(() => { rect(3, 15, 17, 5, "#a9562a"); for (let x = 4; x < 17; x += 4) rect(x, 16, 3, 2, "#63322e"); rect(3, 19, 17, 1, "#7a3820"); rect(3, 18, 17, 1, "#ffcb3d"); });
    part(() => { rect(2, 13, 19, 2, "#d07f3c"); rect(2, 13, 19, 1, "#f0ad5c"); });
    const gx = Math.round(10 + 6 * Math.sin(a));
    part(() => { rect(gx, 9, 3, 4, "#e8901c"); rect(gx, 9, 3, 1, "#fff6d8"); put(gx, 11, "#ffc43c"); });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return bar_counter_8bit;
},
function(){
const tactile_paving_8bit = (() => {
  // 点字ブロック　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }

  function scene(f, a) {
    for (let y = 3; y <= 17; y++) {
      const d = Math.round((17 - y) * 0.22);
      rect(2 + d, y, 18 - d * 2, 1, "#e8a80c");
    }
    rect(2, 18, 18, 2, "#b87a0a");
    rect(2, 17, 18, 1, "#ffdf4a");
    const py = 3 + (1.15 - f / 48 * 1.35) * 14;
    const glow = y => Math.abs(y - py) < 2;
    for (const [y, h] of [[4, 3], [8, 3]]) {
      for (const x of [6, 10, 14]) {
        const on = glow(y + 1);
        rect(x, y, 2, h, on ? "#ffffff" : "#ffe860");
        rect(x + 1, y + 1, 1, h - 1, on ? "#ffe860" : "#ffc81a");
        put(x + 1, y + h, "#8a5808");
      }
    }
    for (const y of [12, 15]) {
      for (const x of [4, 8, 12, 16]) {
        const on = glow(y);
        rect(x, y, 2, 2, on ? "#ffffff" : "#ffe860");
        put(x + 1, y + 1, on ? "#ffe860" : "#ffc81a");
        rect(x + 1, y + 2, 2, 1, "#8a5808");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return tactile_paving_8bit;
},
function(){
const great_aquarium_tank_8bit = (() => {
  // 水族館の大水槽　12fps・48コマ
  const S = 23, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) put(x + i, y + j, pal[r[i]]); });
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    rect(2, 2, 18, 18, "#2a3360");
    const sea = ["#8ee6f2", "#4fc4e8", "#4fc4e8", "#2c9ad8", "#2c9ad8", "#1f74bc", "#1f74bc", "#1a579a", "#1a579a", "#143e78", "#143e78"];
    sea.forEach((c, j) => rect(3, 3 + j, 16, 1, c));
    const inside = (x, y, c) => { if (x >= 3 && x <= 18 && y >= 3 && y <= 13) put(x, y, c); };
    for (let x = 3; x <= 18; x++) inside(x, 4 + Math.round(Math.sin(x * 0.9 + a * 2)), "#d8fbff");
    const bx = Math.round(10 + 3 * Math.sin(a));
    for (let i = -3; i <= 3; i++) inside(bx + i, 7, "#143e78");
    for (let i = -1; i <= 2; i++) inside(bx + i, 8, "#143e78");
    inside(bx, 6, "#143e78"); inside(bx + 4, 6, "#143e78"); inside(bx + 4, 8, "#143e78");
    for (const [o, y, c] of [[2, 9, 1], [20, 11, 0], [34, 8, 0]]) {
      const x = 3 + Math.floor(((o + f) % 48) * 18 / 48) - 1;
      inside(x - 1, y - 1, c ? "#e07a18" : "#8fb4d8");
      inside(x - 1, y + 1, c ? "#e07a18" : "#8fb4d8");
      inside(x, y, c ? "#ffd04a" : "#e8f6ff");
      inside(x + 1, y, c ? "#ffd04a" : "#e8f6ff");
      inside(x + 2, y, K);
    }
    art(3, 10, ["..a..", ".aba.", "abbba", "bbbbb"], { a: "#9aa4bc", b: "#6e7290" });
    art(14, 10, ["..a..", ".aab.", ".abbb", "abbbb"], { a: "#9aa4bc", b: "#6e7290" });
    const sw = Math.round(Math.sin(a * 2));
    for (let y = 9; y < 14; y++) inside(7 + (y % 2 ? sw : 0), y, "#2fa860");
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 + k * 0.37) % 1;
      inside([5, 15, 13][k], Math.round(12 - p * 9), "#ffffff");
    }
    rect(6, 3, 1, 11, "#2a3360");
    rect(15, 3, 1, 11, "#2a3360");
    rect(3, 14, 16, 1, "#7c90c8");
    rect(3, 15, 16, 5, "#1a2040");
    for (let x = 3; x <= 18; x++) if ((x + Math.floor(f / 6)) % 5 < 2) put(x, 16, "#2c6a98");
    part(() => { rect(10, 14, 3, 3, "#0c0e1c"); rect(9, 17, 5, 3, "#0c0e1c"); }, "#6ab4e8");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return great_aquarium_tank_8bit;
},
function(){
const sand_spit_8bit = (() => {
  // 砂の岬　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++)
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) put(x, y, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    ell(11.5, 13.5, 9.4, 7.4, "#14447c");
    ell(11.5, 12.5, 9.4, 7.4, "#2478bc");
    ell(11, 12, 8, 5.6, "#3096d4");
    for (const [x, y, i] of [[4, 10, 0], [6, 7, 2], [17, 15, 4], [18, 11, 1], [3, 14, 3]]) {
      const o = Math.round(Math.sin(a + i * 1.7));
      rect(x + o, y, 2, 1, "#7cd4f4");
    }
    // 根元が太く、松のある先端へ向かって細くなる州
    const bez = t => {
      const u = 1 - t;
      return [u * u * 7 + 2 * u * t * 17 + t * t * 9, u * u * 16 + 2 * u * t * 15 + t * t * 8];
    };
    const wid = t => 2.3 * (1 - t) + 0.5;
    const w = 0.8 + 0.4 * Math.sin(a * 2);
    for (let i = 0; i <= 30; i++) { const t = i / 30, p = bez(t); ell(p[0], p[1], wid(t) + w, wid(t) + w, "#e0f8ff"); }
    part(() => {
      for (let i = 0; i <= 30; i++) { const t = i / 30, p = bez(t); ell(p[0], p[1], wid(t), wid(t) * 0.85, "#f2d596"); }
      for (let i = 0; i <= 12; i++) { const p = bez(i / 30); put(p[0], p[1], "#fff0c0"); }
    }, "#b08450");
    const sw = Math.round(Math.sin(a));
    part(() => { line(9, 9, 10, 5, "#a8602c"); });
    part(() => { rect(6 + sw, 6, 5, 1, "#338a46"); rect(7 + sw, 5, 3, 1, "#5cb45a"); });
    part(() => { rect(11 + sw, 6, 5, 1, "#338a46"); rect(12 + sw, 5, 3, 1, "#5cb45a"); });
    part(() => { rect(8 + sw, 3, 7, 1, "#338a46"); rect(9 + sw, 2, 5, 1, "#5cb45a"); });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    return canvas;
  };
})();
return sand_spit_8bit;
},
function(){
const angklung_8bit = (() => {
  // アンクルン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function part(fn, edge = K) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    top.forEach((c, i) => {
      if (c) g[i] = c;
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = edge;
    });
  }

  function scene(f, a) {
    const sw = Math.sin(a * 4);
    const dx = Math.round(sw * 0.9), lag = Math.round(Math.sin(a * 4 - 1.3) * 0.8);
    part(() => { rect(3 + dx, 3, 17, 2, "#d07f3c"); rect(3 + dx, 3, 17, 1, "#f0ad5c"); });
    [[4, 6], [8, 8], [13, 10], [17, 12]].forEach(([x, top], i) => {
      const bx = x + Math.round((dx + lag) * 0.5);
      for (let y = 6; y < top - 1; y++) dot(bx, y, "#a9562a");
      part(() => {
        rect(bx, top, 2, 18 - top, "#e4b63e");
        rect(bx, top, 1, 18 - top, "#fff2a8");
        put(bx + 1, top, "#8a5a14");
        rect(bx, 15, 2, 1, "#7a2a20");
      });
    });
    part(() => { rect(3 + dx, 18, 17, 2, "#a9562a"); rect(3 + dx, 18, 17, 1, "#d07f3c"); });
    for (let i = 0; i < 3; i++) {
      const p = (f / 24 + i / 3) % 1;
      if (p > 0.8) continue;
      const x = [10, 14, 14][i], y = Math.round(10 - p * 3), c = ["#ff6a58", "#3fa8ff", "#5cd47a"][i];
      dot(x, y, c); dot(x + 1, y, c); dot(x + 1, y - 1, c); dot(x + 1, y - 2, c);
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f / N * TAU);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : "");
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }

    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return angklung_8bit;
}
]);
