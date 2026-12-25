window.pixelBatch("4981-8bit",[
function(){
const serpent_horn_8bit = (() => {
  // 蛇形の古管セルパン　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const pts = [[5, 5], [7, 4], [8, 5], [9, 7], [7, 9], [5, 10], [3, 12], [3, 14], [5, 16], [7, 17], [10, 15], [11, 13], [13, 12], [15, 11], [16, 9]];
    line(2, 9, 3, 6, "#eab22c"); line(3, 6, 5, 5, "#eab22c");
    rect(2, 9, 2, 2, "#ffdc5c");
    sep(() => {
      pts.forEach((p, i) => { if (i) line(pts[i - 1][0], pts[i - 1][1], p[0], p[1], "#3a304a", i < 5 ? 2 : 3); });
      pts.forEach((p, i) => { if (i) line(pts[i - 1][0], pts[i - 1][1], p[0], p[1], "#8474a0"); });
    });
    for (const [x, y, w] of [[7, 4, 2], [7, 9, 3], [3, 14, 3], [10, 15, 3]]) line(x, y, x + w - 1, y + w - 1, "#eab22c");
    sep(() => {
      rect(16, 9, 3, 2, "#b97c16");
      rect(15, 8, 5, 1, "#eab22c");
      rect(14, 5, 7, 3, "#ffdc5c");
      rect(15, 6, 5, 1, "#2a1420");
      put(19, 7, "#b97c16"); put(14, 5, "#fff6b4");
    });
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48;
      const x = Math.round(11 + Math.sin(p * 9 + i)), y = Math.round(5 - p * 4);
      const shape = i ? [[1, 0], [0, 1], [2, 1], [1, 2]] : [[1, 0], [2, 1], [1, 1], [1, 2], [0, 2]];
      for (const [dx, dy] of shape) fx(x + dx, y + dy, i ? "#5a7ae0" : "#8a6ae8");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return serpent_horn_8bit;
},
function(){
const jacks_game_8bit = (() => {
  // ジャックスとゴム球　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const spots = [[4, 13], [4, 18], [9, 18], [14, 18], [18, 18], [18, 13]];
    const order = [4, 1, 5, 0, 3, 2];
    const gone = Math.floor(f / 8);
    spots.forEach(([x, y], i) => {
      if (order[i] >= gone) {
        [[0, -2], [-2, -1], [2, -1], [0, 2], [-2, 1], [2, 1]].forEach(([a, b]) => fx(x + a, y + b, "#3c4466"));
        for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) fx(x + a, y + b, "#7c86ac");
        fx(x, y, "#eef4ff");
      } else if (order[i] === gone - 1 && f % 8 < 5) {
        spark(x, y - f % 8, "#ffcf3f");
        fx(x - 2, y, "#8fd0ff"); fx(x + 2, y - 2, "#8fd0ff");
      }
    });
    const t = (f % 16) / 16;
    const h = 4 * t * (1 - t);
    const y = Math.round(12 - h * 7);
    const squash = f % 16 === 0 || f % 16 === 1 || f % 16 === 15 ? 1 : 0;
    sep(() => {
      ell(11, y + squash, 3.3 + squash, 3.3 - squash, "#dc2c36");
      rect(10, y + 2, 4, 1, "#a81628"); put(14, y + 1, "#a81628");
      put(9, y - 1, "#ffd6cc"); put(10, y - 1, "#ff8a70"); put(9, y, "#ff8a70");
    });
    if (h > 0.3 && f % 16 < 8) { fx(10, y + 6, "#ffb4a4"); fx(12, y + 5, "#ffb4a4"); }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return jacks_game_8bit;
},
function(){
const microcar_ev_8bit = (() => {
  // 一人乗り超小型車　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const dx = f < 26 ? 0 : f < 36 ? Math.round((f - 25) * 0.2) : Math.round(2 * (48 - f) / 12);
    const lit = f % 8 < 5;
    art(2 + dx, 4, [
      "......lllll......",
      "....llbbbbbbb....",
      "...lbggggggggb...",
      "..lbbgWggRRRggb..",
      ".lbbbgggRfffggbb.",
      ".lbbbggggfkfgggbb",
      "lbbbbgggrrrrrggbb",
      "bbbbbbbbbbbbbbbyy",
      "bGGbbbbwwbbbbbbyy",
      "bGGbbbbbbbbbbbbbb",
      "wwwwwwwwwwwwwwwww",
      ".ddddddddddddddd."
    ], { l: "#c6f4ff", b: "#52b0d8", g: "#4a86ac", W: "#e8fdff", R: "#5a3428", f: "#ffd6ac", k: "#251728", r: "#e8604a", y: "#ffd84a", w: "#f4fbff", d: "#245a8a", G: lit ? "#3ef07a" : "#1e8a4a" });
    for (const x of [3 + dx, 13 + dx]) {
      sep(() => art(x, 15, [".tt.", "tsst", "tsst", ".tt."], { t: "#2c2740", s: "#bac4da" }));
      const k = dx % 4;
      put(x + [1, 2, 2, 1][k], 15 + [1, 1, 2, 2][k], "#4a5070");
    }
    if (lit && f < 26) { fx(1, 12, "#3ef07a"); fx(2, 10, "#3ef07a"); fx(2, 15, "#3ef07a"); }
    if (f >= 26 && f < 37) {
      for (const y of [6, 9, 17]) fx(1 + (f % 2), y, "#8fc8e8");
      fx(1, 19, "#b8c0d8"); fx(2, 18, "#ffffff");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return microcar_ev_8bit;
},
function(){
const tofu_shop_8bit = (() => {
  // 町の豆腐屋　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    rect(3, 7, 17, 14, "#96572a");
    rect(5, 8, 13, 10, "#3a2020");
    rect(5, 2, 13, 1, "#8a96b8");
    rect(4, 3, 15, 2, "#525c80");
    rect(2, 5, 19, 2, "#525c80");
    for (let x = 3; x <= 19; x += 3) { rect(x + 1, 3, 1, 3, "#2e3450"); put(x, 6, "#8a96b8"); }
    rect(2, 7, 19, 1, "#39405c");
    rect(3, 8, 17, 1, "#4a2616");
    for (let i = 0; i < 3; i++) {
      const x = 4 + i * 5;
      const s = Math.round(0.7 * Math.sin(ph * 2 - i * 1.2));
      rect(x, 9, 4, 3, "#eef2fc");
      rect(x + s, 12, 4, 1, "#c6cee4");
    }
    rect(11, 10, 2, 2, "#2f4c9a");
    sep(() => {
      rect(2, 15, 10, 2, "#5ec0ec");
      rect(2, 17, 10, 4, "#bd7a3a");
      rect(2, 18, 10, 1, "#4a4e68");
    });
    const b = f % 24 < 12 ? 0 : 1;
    for (const [x, y] of [[3, 14 + b], [7, 15 - b]]) sep(() => { rect(x, y, 3, 2, "#fffdf2"); put(x + 2, y + 1, "#e2dcc6"); });
    put(2 + Math.floor(f / 4) % 10, 16, "#e8fcff");
    rect(13, 18, 8, 3, "#a89088");
    rect(15, 19, 4, 2, "#2a1418");
    const fl = f % 6 < 3 ? 1 : 0;
    put(16, 20, "#ff8a20"); put(17, 20, "#ffe060"); put(16 + fl, 19, "#ff8a20");
    sep(() => {
      rect(13, 15, 8, 3, "#4a4664");
      rect(13, 15, 8, 1, "#8884a4");
      rect(14, 14, 6, 1, "#d09450");
      rect(16, 13, 2, 1, "#8a5a2c");
    });
    for (let i = 0; i < 3; i++) {
      const p = (f / 24 + i / 3) % 1;
      fx(18 + Math.round(Math.sin(p * 6.3 + i)), 12 - p * 6, p < 0.6 ? "#ffffff" : "#bfc9e0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return tofu_shop_8bit;
},
function(){
const welwitschia_8bit = (() => {
  // 砂漠の奇想天外　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    ell(11, 18, 9, 2, "#cc9a54");
    rect(5, 20, 13, 1, "#b07c40");
    const sw = k => Math.round(Math.sin(ph + k));
    const blade = pts => sep(() => {
      for (let i = 1; i < pts.length; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], i === 3 ? "#c08a40" : "#64964a", i === 3 ? 1 : 2);
      for (let i = 1; i < pts.length - 1; i++) line(pts[i - 1][0], pts[i - 1][1], pts[i][0], pts[i][1], "#a8d470");
    }, "#2c4a2a");
    blade([[9, 12], [6, 8], [3, 8], [2 + sw(0), 4 + sw(1)]]);
    blade([[12, 12], [15, 8], [18, 8], [20 + sw(2), 4 + sw(3)]]);
    blade([[8, 15], [5, 14], [3, 18], [2, 15 + sw(3)]]);
    blade([[13, 15], [16, 14], [18, 18], [20, 15 + sw(1)]]);
    sep(() => {
      ell(11, 14, 3.5, 3, "#966038");
      rect(8, 12, 7, 1, "#c89858");
      rect(10, 15, 1, 2, "#6e4228"); put(13, 14, "#6e4228"); rect(9, 16, 5, 1, "#6e4228");
    });
    for (const [x, y, k] of [[8, 9, 0], [11, 7, 1], [14, 9, 2]]) {
      const yy = y + Math.round(Math.sin(ph + k * 2));
      line(x, yy + 2, 11, 12, "#8a3c2c");
      sep(() => { rect(x, yy, 1, 3, "#c04a34"); put(x, yy, "#ffb47a"); });
    }
    [[4, 8], [17, 8], [5, 14], [16, 13], [7, 17], [15, 17]].forEach(([x, y], i) => {
      const t = (f + i * 8) % 48;
      put(x, y, "#dff8ff");
      if (t < 6) spark(x, y, "#8ad0f0");
    });
    for (let i = 0; i < 4; i++) {
      const x = 2 + (i * 5 + Math.floor(f * 19 / 48)) % 19;
      fx(x, 2 + (i % 2), "#a8d4f0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return welwitschia_8bit;
},
function(){
const babirusa_8bit = (() => {
  // バビルサ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const b = f % 24 < 12 ? 0 : 1;
    const hb = f >= 30 && f < 40 ? -1 : 0;
    const o = b + hb;
    const wag = Math.round(Math.sin(ph * 2));
    line(3, 11 + b, 2, 13 + b, "#807686");
    rect(2, 14 + b + wag, 1, 2, "#3c3444");
    for (const x of [6, 11]) { rect(x, 15, 1, 4, "#5c5264"); put(x, 19, "#342a38"); }
    sep(() => { ell(8, 12 + b, 5.2, 3.6, "#948a9a"); rect(5, 9 + b, 6, 1, "#bcb2c0"); }, "#4a4054");
    for (const x of [3, 9]) { rect(x, 15, 2, 4, "#807686"); rect(x, 19, 2, 1, "#342a38"); }
    put(6, 10 + b, "#4a4054"); put(9, 11 + b, "#4a4054");
    sep(() => {
      ell(13, 11 + o, 3.6, 3.6, "#a69ca8");
      rect(14, 12 + o, 5, 3, "#a69ca8");
      rect(11, 8 + o, 4, 1, "#c8c0c8");
      rect(18, 12 + o, 2, 3, "#dcaab0");
    });
    put(19, 13 + o, "#3a1c28");
    const ear = f % 24 < 3 ? 1 : 0;
    rect(10, 6 + o + ear, 1, 3 - ear, "#c8c0c8"); put(11, 8 + o, "#c08a94");
    rect(12, 10 + o, 2, 2, "#251728"); put(12, 10 + o, "#ffffff");
    sep(() => {
      line(17, 11 + o, 18, 8 + o, "#f6eabc"); line(18, 8 + o, 17, 5 + o, "#f6eabc");
      line(17, 5 + o, 14, 4 + o, "#f6eabc"); put(13, 5 + o, "#d8c48c"); put(13, 6 + o, "#d8c48c");
    });
    line(15, 11 + o, 15, 8 + o, "#d8c48c"); put(14, 7 + o, "#d8c48c");
    sep(() => { line(17, 16 + o, 19, 16 + o, "#f6eabc"); line(20, 15 + o, 20, 12 + o, "#fffbe6"); });
    if (f % 24 < 7) spark(17, 4 + o + Math.floor((f % 24) / 2), "#ffe070");
    if (f >= 30 && f < 40) {
      const d = Math.floor((f - 30) / 3);
      fx(20, 17 + d, "#ffffff"); fx(18 - d, 18 + Math.floor(d / 2), "#bfc9e0"); fx(21, 18, "#bfc9e0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return babirusa_8bit;
},
function(){
const eisbein_8bit = (() => {
  // アイスバイン　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    ell(11, 17, 9, 3, "#d6def2");
    rect(5, 19, 13, 1, "#aab6d8");
    sep(() => {
      ell(5.5, 14, 3.5, 2.6, "#eede88");
      for (const [x, y] of [[3, 14], [5, 12], [6, 15], [4, 16], [7, 13]]) { put(x, y, "#c4a844"); put(x + 1, y - 1, "#fff8c4"); }
    });
    sep(() => {
      line(14, 8, 17, 5, "#f4e8c4", 2);
      rect(17, 2, 2, 3, "#fffcec"); rect(19, 4, 2, 3, "#eadcb0"); rect(17, 4, 2, 2, "#fffcec");
    });
    sep(() => {
      ell(12, 12, 5.2, 4.8, "#d07624");
      ell(14, 9, 3, 2.6, "#d07624");
      rect(10, 8, 3, 1, "#ffd074"); put(9, 9, "#ffd074"); put(8, 10, "#ffd074"); put(12, 7, "#eca23c");
      rect(10, 16, 6, 1, "#a84e1a"); put(17, 12, "#a84e1a"); put(16, 14, "#a84e1a");
    });
    ell(14.5, 8.5, 2, 1.3, "#c26256"); put(14, 8, "#f6b8a0");
    for (const [x, y] of [[11, 11], [14, 14], [15, 11]]) { put(x, y, "#a84e1a"); put(x + 1, y + 1, "#a84e1a"); }
    const t = f < 16 ? 0 : f < 28 ? (f - 16) / 12 : f < 40 ? 1 : (48 - f) / 8;
    rect(8, 12, 3, 4, "#98443a"); put(9, 13, "#f6b8a0"); put(10, 14, "#e08a78");
    const sx = Math.round(-2 * t), sy = Math.round(2 * t);
    sep(() => {
      rect(7 + sx, 11 + sy, 3, 4, "#e08a78");
      rect(7 + sx, 11 + sy, 3, 1, "#eca23c");
      put(8 + sx, 13 + sy, "#f6b8a0");
    });
    sep(() => {
      ell(17, 16, 2.6, 1.6, "#f8d028");
      rect(16, 14, 3, 1, "#ffee6c"); put(17, 13, "#ffee6c"); put(17, 15, "#fff29c");
    });
    put(13, 18, "#8ac04c"); put(14, 19, "#4a7a30");
    for (let i = 0; i < 3; i++) {
      const p = (f / 24 + i / 3) % 1;
      const x = [5, 9, 12][i] + Math.round(Math.sin(p * 6.3 + i)), y = [9, 6, 5][i] - p * 4;
      fx(x, y, "#ffffff");
      if (p < 0.65) fx(x, y + 1, "#bfc9e0");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return eisbein_8bit;
},
function(){
const goldfish_seller_8bit = (() => {
  // 天秤棒の金魚売り　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, w = 1) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) {
      const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n);
      for (let a = 0; a < w; a++) for (let b = 0; b < w; b++) put(x + a, y + b, c);
    }
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const step = Math.floor(f / 6) % 4;
    const bob = step % 2 ? -1 : 0;
    const sw = Math.round(Math.sin(ph * 4 - 0.6));
    const l = step === 1 ? 1 : step === 3 ? -1 : 0;
    rect(9 - l, 17, 2, 2, "#e09c70"); rect(12 + l, 17, 2, 2, "#e09c70");
    rect(8 - l, 19, 3, 1, "#8a5a28"); rect(12 + l, 19, 3, 1, "#a86c30");
    rect(9, 11 + bob, 5, 3, "#4468ac");
    rect(8, 14 + bob, 7, 3, "#2c4484");
    rect(8, 14 + bob, 7, 1, "#e8b838");
    put(11, 11 + bob, "#e8ecf8"); put(11, 12 + bob, "#e8ecf8");
    sep(() => {
      rect(9, 6 + bob, 5, 4, "#f8c49a");
      rect(10, 10 + bob, 3, 1, "#e09c70");
    });
    put(10, 7 + bob, "#251728"); put(12, 7 + bob, "#251728");
    put(9, 8 + bob, "#f08a78"); put(13, 8 + bob, "#f08a78"); put(11, 9 + bob, "#8a3c30");
    sep(() => {
      rect(10, 2 + bob, 3, 1, "#f8dc80");
      rect(8, 3 + bob, 7, 1, "#f8dc80");
      rect(6, 4 + bob, 11, 1, "#e8bc50");
      rect(5, 5 + bob, 13, 1, "#c89838");
      for (const x of [8, 11, 14]) put(x, 4 + bob, "#b0802c");
    });
    sep(() => { rect(3, 11 + bob, 17, 1, "#dca048"); rect(8, 11 + bob, 1, 1, "#f8c49a"); rect(14, 11 + bob, 1, 1, "#f8c49a"); });
    [[2 + Math.max(0, sw), 0], [16 + Math.min(0, sw), 2.5]].forEach(([x, k], i) => {
      line(i ? 19 : 3, 11 + bob, x + 2, 13, "#a86c30");
      sep(() => art(x, 13, [
        ".www.",
        "lllll",
        "cbbbb",
        "cbbbd",
        ".ddd."
      ], { w: "#e4f8ff", l: "#d0f0ff", c: "#96e0f8", b: "#5cbcec", d: "#3484c4" }));
      const fish = x + 1 + Math.round(1 + Math.sin(ph * 2 + k));
      const dir = Math.cos(ph * 2 + k) > 0 ? 1 : -1;
      put(fish, 16, "#f04820"); put(fish - dir, 15, "#ff8434");
      put(x + 1, 17, "#2c8c4c");
    });
    const t = f % 24;
    if (t < 10) {
      const x = Math.round(3 + t * 0.2), y = Math.round(12 - Math.sin(t / 10 * Math.PI) * 6);
      sep(() => { put(x, y, "#f85428"); put(x + 1, y, "#ff9c50"); put(x - 1, y - 1, "#ff7434"); put(x - 1, y + 1, "#ff7434"); });
      fx(x - 1, y + 3, "#5cbcec"); fx(x + 2, y + 2, "#96e0f8");
    }
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return goldfish_seller_8bit;
},
function(){
const periodic_table_panel_8bit = (() => {
  // 周期表パネル　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    rect(6, 17, 2, 3, "#845026"); rect(15, 17, 2, 3, "#845026");
    rect(2, 3, 19, 14, "#b07438");
    rect(2, 3, 19, 1, "#d69c54"); rect(2, 16, 19, 1, "#845026");
    rect(3, 4, 17, 12, "#f2f0e4");
    const cols = {
      a: ["#e84c5c", "#c8324a", "#ffc0c4"], b: ["#f4942c", "#d0781c", "#ffdca0"],
      t: ["#4c8ce4", "#346cc0", "#c0dcff"], m: ["#48b464", "#2c944c", "#c0f4c8"],
      n: ["#e8c41c", "#c4a010", "#fff4a0"], h: ["#9c64d4", "#7c48b0", "#e4c8ff"],
      g: ["#1cbcb4", "#109894", "#c0fcf4"], p: ["#d864ac", "#b8488c", "#ffd0ec"]
    };
    const wave = Math.floor(f * 17 / 48);
    const cell = (k, x, y, c) => {
      const lit = (wave - c + 17) % 17 < 2;
      put(x, y, cols[k][lit ? 2 : (x + y) % 2]);
    };
    for (let r = 0; r < 7; r++) {
      for (let c = 0; c < 17; c++) {
        if (r === 0 && c > 0 && c < 16) continue;
        if (r < 3 && c > 1 && c < 11) continue;
        const k = c === 0 ? (r === 0 ? "h" : "a") : c === 1 ? "b" : c < 11 ? "t" : c === 16 ? "g" : c === 15 ? "h" : (c - 11 < r - 2 ? "m" : "n");
        cell(k, 3 + c, 5 + r, c);
      }
    }
    for (let r = 0; r < 2; r++) for (let c = 3; c < 16; c++) cell(r ? "a" : "p", 3 + c, 13 + r, c);
    if (f % 24 < 8) spark(19, 3, "#ffcf3f");
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return periodic_table_panel_8bit;
},
function(){
const nurse_cap_white_8bit = (() => {
  // ナースキャップ　12fps・48コマ
  const S = 24, K = "#251728";
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = new Array(S * S).fill(null);
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows, pal) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, pal[row[i]]);
    });
  }
  function sep(draw, edge = K) {
    const base = g;
    const top = g = new Array(S * S).fill(null);
    draw();
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) base[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) base[i] = edge;
    }
  }
  function spark(x, y, c) {
    fx(x, y, "#ffffff"); fx(x - 1, y, c); fx(x + 1, y, c); fx(x, y - 1, c); fx(x, y + 1, c);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y <= 21; y++) {
      for (let x = 1; x <= 21; x++) {
        const i = y * S + x;
        const c = g[i] || ((g[i - 1] || g[i + 1] || g[i - S] || g[i + S]) ? K : null);
        if (c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x >= 1 && y >= 1 && x <= 21 && y <= 21) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); }
    }
  }

  function scene(f, ph) {
    const dy = Math.round(-2 * Math.sin(ph));
    const half = 7 + Math.round(Math.sin(ph));
    for (let x = 11 - half; x <= 11 + half; x++) fx(x, 21, "#8a90b0");
    const pal = { w: "#ffffff", v: "#e2e8f8", s: "#c2cce6", n: "#34489c" };
    art(2, 4 + dy, [
      ".....wwwwwwwww.....",
      "..wwwwwwwwwwwwwvv..",
      "wwwnnnnnnnnnnnnnvvs",
      "wnnwwwwwwwwwwwwwnns",
      ".wwwwwwwwwwwwwwvvs.",
      ".swwwwwwwwwwwwwvss.",
      "..wwwwwwwwwwwwvvs..",
      "..wwwwwwwwwwwwvvs.."
    ], pal);
    sep(() => art(2, 12 + dy, [
      "....wwwwwwwwwww....",
      "wwwwwwwwwwwwwwvvvvs",
      "wwwwwwwwwwwwwvvvvss",
      "vvvss.........sssss"
    ], pal));
    rect(10, 6 + dy, 3, 7, "#e42c40");
    rect(8, 8 + dy, 7, 3, "#e42c40");
    put(10, 7 + dy, "#ff6470"); put(9, 8 + dy, "#ff6470"); put(12, 11 + dy, "#b01830");
    [[3, 3], [19, 3], [20, 18], [2, 19], [11, 19]].forEach(([x, y], i) => {
      if ((f + i * 10) % 48 < 8) spark(x, y, "#7ab4ff");
    });
}

  return function(frame = 0) {
    const f = ((Math.floor(frame) % 48) + 48) % 48;
    g.fill(null);
    post.length = 0;
    scene(f, f * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return nurse_cap_white_8bit;
}
]);
