window.pixelBatch("4361-8bit",[
function(){
const matcha_frappe_8bit = (() => {
  // 抹茶フラッペ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", T: "#fff0c4", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", C: "#a4daff", a: "#48bccb", A: "#d6fffa", g: "#1d6038", G: "#2f8a44", l: "#5ab84c", L: "#a8e070" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x + 0.01, py = y + 0.01;
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // ドーム蓋
    part(() => ell(11, 10, 6.5, 7, (nx, ny, x, y) => y > 10 ? "" : nx * nx + ny * ny > 0.62 ? (x < 11 ? "A" : "C") : "C"));
    part(() => {
      line(13, 9, 15, 2, "l");
      line(14, 9, 16, 2, "G");
    });
    part(() => {
      paint([
        "....W....",
        "...WWs...",
        "..WWWWs..",
        ".WWWWWWs.",
        "WWWWWWWWs"
      ], 7, 5);
      for (const q of [[11, 6], [9, 8], [13, 7], [12, 9], [8, 9], [14, 9]]) put(q[0], q[1], "l");
    });
    put(6, 8, "W"); put(7, 6, "W");
    part(() => {
      poly([[5, 11], [18, 11], [16, 20], [7, 20]], (x, y) => {
        if (y < 13) return x < 8 ? "L" : "l";
        if (y < 14) return "T";
        if (y < 17) return x > 13 ? "G" : "l";
        return x > 13 ? "g" : "G";
      });
      for (const q of [[8, 15], [13, 14], [11, 17], [14, 18], [9, 18]]) { put(q[0], q[1], "L"); put(q[0] + 1, q[1], "l"); }
      line(7, 13, 8, 18, "A");
    });
    part(() => rect(4, 10, 15, 1, (x) => x < 8 ? "W" : x > 14 ? "S" : "s"));
    for (const d of [[9, 13, 0], [15, 13, 20], [11, 15, 34]]) {
      const t = (f + d[2]) % N;
      const y = d[1] + Math.floor(t / 10);
      if (y < 19) { glint(d[0], y, "W"); glint(d[0], y + 1, "a"); }
    }
    const q = [[10, 13], [14, 16], [12, 14], [9, 17]][Math.floor(f / 12)];
    sparkle(q[0], q[1], f % 12 < 3 || f % 12 > 8 ? 0 : 1, "A");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return matcha_frappe_8bit;
},
function(){
const ale_wooden_mug_8bit = (() => {
  // 木樽ジョッキのエール　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", o: "#ffd24a", m: "#733828", M: "#a1552c", w: "#c8793e", t: "#dfae70", T: "#fff0c4", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", j: "#403b53" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    // 取っ手
    part(() => {
      rect(14, 10, 6, 2, "w");
      rect(18, 11, 2, 6, "M");
      rect(14, 16, 5, 2, "M");
    });
    part(() => {
      rect(3, 9, 11, 11, (x) => x === 3 ? "M" : x === 4 ? "t" : x % 4 === 2 ? "m" : x < 10 ? "w" : "M");
    });
    for (const y of [12, 17]) part(() => {
      rect(2, y, 13, 1, "j");
      put(4, y, "s"); put(8, y, "S"); put(12, y, "S");
    });
    const sw = (k) => Math.sin(ph * 2 + k) > 0.3 ? 1 : 0;
    const drips = [[4, 0, 5], [8, 20, 3], [12, 34, 4]];
    part(() => {
      rect(3, 9, 11, 1, "o");
      ell(4, 8, 2, 1.5 + sw(0), "T");
      ell(7, 6, 2.6, 2 + sw(1.5), "T");
      ell(11, 7, 2.6, 2 + sw(3), "T");
      rect(3, 8, 11, 1, "T");
      for (const q of [[3, 7], [6, 5], [7, 5], [10, 6]]) put(q[0], q[1], "W");
      for (const d of drips) {
        const len = Math.round(Math.min(d[2], 1 + ((f + d[1]) % N) * 0.18));
        rect(d[0], 9, 2, len, "T");
        rect(d[0], 9, 1, len, "W");
      }
    });
    for (const d of drips) {
      const t = (f + d[1]) % N;
      const y = 10 + d[2] + Math.floor((t - 30) / 3);
      if (t > 30 && y < 20) glint(d[0], y, "T");
    }
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 7) % 16;
      const x = [5, 8, 11, 9][i], y = [6, 4, 6, 7][i];
      if (t < 8) glint(x, y + 1, "t");
      else if (t < 11) sparkle(x, y - 2, 1, "o");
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
return ale_wooden_mug_8bit;
},
function(){
const homemade_fruit_liqueur_8bit = (() => {
  // 果実酒の仕込み瓶　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", n: "#c2821c", y: "#fff3a6", T: "#fff0c4", W: "#ffffff", C: "#a4daff", A: "#d6fffa", G: "#2f8a44", l: "#5ab84c", L: "#a8e070", h: "#eca020", H: "#ffc43c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(5, 6, 13, 14, "C");
      rect(3, 8, 17, 10, "C");
      rect(4, 7, 15, 12, "C");
      rect(6, 5, 11, 1, "A");
      for (let y = 9; y < 19; y++) {
        for (let x = 4; x < 19; x++) {
          const s = 9 + Math.round(0.6 * Math.sin(x * 0.9 + ph * 2));
          if (y >= s) put(x, y, y === s ? "y" : x < 7 ? "H" : x > 15 ? "n" : "h");
        }
      }
    });
    // 氷砂糖
    for (const c of [[5, 16, 0], [10, 17, 2], [15, 16, 4]]) {
      const s = Math.sin(ph + c[2]) > 0.4 ? 1 : 0;
      part(() => {
        paint([".WT", "WTT", "TTy"], c[0], c[1] + (s ? 1 : 0));
      });
    }
    // 青梅
    for (const u of [[5, 11, 0], [13, 10, 2.1], [9, 13, 4.2]]) {
      const y = u[1] + Math.round(Math.sin(ph + u[2]));
      part(() => paint([".Ll.", "WLll", "LllG", ".lG."], u[0], y));
    }
    part(() => {
      rect(6, 2, 11, 3, "R");
      rect(6, 2, 11, 1, "q");
      for (let x = 8; x < 17; x += 3) rect(x, 3, 1, 2, "r");
    });
    line(4, 10, 4, 16, "A");
    line(5, 7, 7, 6, "W");
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % N;
      const y = 17 - Math.floor(t / 6);
      if (y > 10) glint([8, 12, 17][i], y, "y");
    }
    if (f % 24 < 8) sparkle(16, 7, f % 8 < 4 ? 1 : 0, "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return homemade_fruit_liqueur_8bit;
},
function(){
const advent_candles_8bit = (() => {
  // アドベントキャンドル　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", o: "#ffd24a", y: "#fff3a6", m: "#733828", M: "#a1552c", w: "#c8793e", W: "#ffffff", j: "#403b53", G: "#2f8a44", l: "#5ab84c", L: "#a8e070", e: "#f07a24" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const t = (f + 36) % N;
    const count = t >= 32 ? 4 : Math.floor(t / 8) + 1;
    const all = t >= 32;
    const candle = (x, base, top, i) => {
      part(() => {
        rect(x, top, 2, base - top, "R");
        rect(x, top, 1, base - top, "q");
      });
      put(x, top - 1, "j");
      if (i < count) {
        const w = Math.sin(f * TAU / 8 + i * 2) > 0 ? 1 : 0;
        put(x + w, top - 4, "e");
        rect(x, top - 3, 2, 1, "o");
        rect(x, top - 2, 2, 1, "y");
        if (all && (f + i * 2) % 8 < 4) { glint(x - 1, top - 4, "o"); glint(x + 2, top - 4, "o"); }
      }
    };
    const ring = (y0, y1) => part(() => {
      for (let y = y0; y <= y1; y++) {
        for (let x = 1; x < 21; x++) {
          const nx = (x - 10.5) / 9, ny = (y - 15.5) / 4, d = nx * nx + ny * ny;
          if (d <= 1.05 && d > 0.18) put(x, y, (x + y * 2) % 4 === 0 ? "L" : (x * 2 + y) % 3 === 0 ? "G" : "l");
        }
      }
    });
    ring(11, 15);
    candle(7, 14, 9, 1);
    candle(13, 14, 8, 2);
    ring(16, 19);
    candle(3, 16, 12, 0);
    candle(17, 16, 11, 3);
    for (const x of [6, 14]) part(() => paint(["Mw", "wM", "Mm"], x, 16));
    part(() => paint(["RR.RR", "qRRRr", ".R.r.", "R...r"], 9, 16));
    put(2, 16, "o"); put(19, 15, "o"); put(11, 14, "o");
    if (all) {
      sparkle(2, 8, f % 8 < 4 ? 1 : 0, "o");
      sparkle(20, 12, f % 8 < 4 ? 0 : 1, "o");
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
return advent_candles_8bit;
},
function(){
const toro_nagashi_8bit = (() => {
  // 灯籠流し　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", M: "#a1552c", w: "#c8793e", W: "#ffffff", j: "#403b53", J: "#5d5878", b: "#27449a", c: "#4d9eee", C: "#a4daff", e: "#f07a24", E: "#ffa23c", H: "#ffc43c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const bob = Math.round(0.8 * Math.sin(ph * 2));
    ell(11, 17.5, 8.5, 2.2, "b");
    // 水に映る灯
    for (let y = 17; y < 20; y++) {
      const w = 22 - y;
      const dx = Math.round(Math.sin(y * 1.9 - ph * 3));
      line(11 - w + dx, y, 11 + w + dx, y, y === 18 ? "n" : "e");
    }
    for (let i = 0; i < 4; i++) {
      const t = ((f + i * 12) % 24) / 24;
      const x = [4, 18, 5, 17][i], y = [17, 18, 19, 17][i];
      const w = Math.round(t * 2);
      line(x - w, y, x + w, y, t < 0.5 ? "C" : "c");
    }
    const flick = [0, 1, 0, 2, 1, 0, 1, 2][Math.floor(f / 3) % 8];
    part(() => {
      rect(3, 15 + bob, 17, 2, "M");
      rect(3, 15 + bob, 17, 1, "w");
    });
    part(() => {
      rect(6, 5 + bob, 11, 10, (x, y) => {
        const d = Math.hypot((x - 11) / 5.5, (y - 11 - bob) / 5.5) - flick * 0.09;
        return d < 0.3 ? "y" : d < 0.62 ? "o" : d < 0.95 ? "H" : "E";
      });
      rect(11, 10 + bob, 1, 3, "W");
      rect(10, 13 + bob, 3, 2, "M");
    });
    for (const x of [6, 16]) line(x, 5 + bob, x, 14 + bob, "M");
    line(14, 5 + bob, 14, 14 + bob, "w");
    part(() => {
      rect(5, 4 + bob, 13, 1, "w");
      rect(7, 2 + bob, 9, 2, "j");
      rect(7, 2 + bob, 9, 1, "J");
    });
    for (const s of [-1, 1]) {
      if (flick > 0) glint(11 + s * 8, 7 + bob, "o");
      if (flick > 1) { glint(11 + s * 8, 11 + bob, "H"); glint(11 + s * 9, 9 + bob, "o"); }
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
return toro_nagashi_8bit;
},
function(){
const totem_pole_8bit = (() => {
  // トーテムポール　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", m: "#733828", M: "#a1552c", w: "#c8793e", t: "#dfae70", W: "#ffffff", j: "#403b53", b: "#27449a", B: "#356ccc", g: "#1d6038", G: "#2f8a44", l: "#5ab84c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // 翼
    part(() => {
      paint(["RRRRR", "RBBBR", "RRBBB", ".RWWW", "..RRR"], 2, 3);
      paint(["rrrrr", "rbbbr", "bbbrr", "WWWr.", "rrr.."], 16, 3);
    });
    part(() => rect(7, 2, 9, 18, (x) => x < 9 ? "w" : x > 13 ? "m" : "M"));
    const eye = (x, y, lit) => {
      rect(x, y, 2, 2, lit ? "o" : "W");
      put(x, y, lit ? "W" : "K");
      if (!lit) put(x + 1, y + 1, "K");
    };
    // 鷲
    part(() => {
      rect(7, 2, 9, 2, "B");
      put(9, 2, "W"); put(11, 2, "W"); put(13, 2, "W");
      rect(7, 4, 9, 4, "R");
      paint(["ooo", "yon", ".o."], 10, 6);
    });
    eye(8, 4, f >= 24 && f < 44);
    eye(13, 4, f >= 24 && f < 44);
    // 熊
    part(() => {
      rect(7, 9, 9, 5, "j");
      put(6, 9, "j"); put(16, 9, "j");
      rect(9, 12, 5, 2, "t");
      rect(10, 12, 3, 1, "K");
    });
    eye(8, 10, f >= 14 && f < 44);
    eye(13, 10, f >= 14 && f < 44);
    // 蛙
    part(() => {
      rect(6, 15, 11, 5, "l");
      rect(6, 19, 11, 1, "G");
      rect(8, 18, 7, 1, "R");
      put(10, 16, "g"); put(12, 16, "g");
    });
    eye(7, 15, f >= 4 && f < 44);
    eye(14, 15, f >= 4 && f < 44);
    for (const q of [[24, 8, 4], [24, 13, 4], [14, 8, 10], [14, 13, 10], [4, 7, 15], [4, 14, 15]]) {
      if (f >= q[0] && f < q[0] + 4) sparkle(q[1], q[2], 2, "o");
    }
    if (f < 4) sparkle(19, 13, 1, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return totem_pole_8bit;
},
function(){
const kokedama_moss_ball_8bit = (() => {
  // 苔玉　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", m: "#733828", M: "#a1552c", W: "#ffffff", s: "#cfd8ea", a: "#48bccb", A: "#d6fffa", g: "#1d6038", G: "#2f8a44", l: "#5ab84c", L: "#a8e070", e: "#f07a24", E: "#ffa23c", h: "#eca020" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    part(() => {
      rect(3, 17, 17, 2, "W");
      rect(6, 19, 11, 1, "s");
      rect(4, 18, 15, 1, "s");
    });
    part(() => {
      ell(11, 13.5, 6.5, 4.5, (nx, ny, x, y) => {
        const v = -nx - ny + ((x * 3 + y * 5) % 4 === 0 ? 0.6 : (x + y * 3) % 5 === 0 ? -0.5 : 0);
        return v > 0.8 ? "L" : v > -0.1 ? "l" : v > -0.9 ? "G" : "g";
      });
    });
    const sw = (k) => Math.round(0.8 * Math.sin(ph * 2 + k));
    part(() => {
      line(11, 9, 11, 5, "M");
      line(11, 8, 7, 7, "m");
      line(11, 8, 15, 7, "m");
    });
    const maple = (x, y, hi, lo, k) => part(() => {
      paint(["..h..", "h.h.h", "hhhhh", ".hhh.", "..x.."].map((r) => r.replace(/h/g, hi).replace(/x/g, lo)), x - 2 + sw(k), y - 2);
      put(x + sw(k), y + 1, lo); put(x + 1 + sw(k), y, lo);
    });
    maple(6, 6, "R", "r", 0);
    maple(16, 6, "E", "e", 2);
    maple(11, 4, "R", "r", 4);
    const d = [[8, 12], [14, 13], [10, 15], [13, 11]];
    for (let i = 0; i < 4; i++) {
      const t = (f + i * 12) % N;
      glint(d[i][0], d[i][1], "A");
      if (t < 10) sparkle(d[i][0], d[i][1], t < 3 || t > 6 ? 0 : 1, "a");
    }
    const fall = (f % N) / N;
    const lx = 18 + Math.round(Math.sin(fall * TAU * 2)), ly = 9 + Math.round(fall * 7);
    part(() => paint([".R.", "RqR", ".r."], lx - 1, ly - 1));
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return kokedama_moss_ball_8bit;
},
function(){
const rotating_bookcase_8bit = (() => {
  // 回転本棚　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", r: "#a3162a", R: "#d92a35", q: "#ff7a66", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", m: "#733828", M: "#a1552c", w: "#c8793e", t: "#dfae70", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", b: "#27449a", B: "#356ccc", c: "#4d9eee", a: "#48bccb", A: "#d6fffa", g: "#1d6038", G: "#2f8a44", l: "#5ab84c", L: "#a8e070", p: "#cf4a86", P: "#ffa4c6", u: "#5a2f9c", U: "#ab72f4", v: "#d8b8ff", e: "#f07a24", E: "#ffa23c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const rot = f * TAU / N;
    const cols = [["q", "R", "r"], ["c", "B", "b"], ["L", "l", "G"], ["y", "o", "n"], ["v", "U", "u"], ["E", "e", "M"], ["A", "a", "B"], ["P", "p", "u"], ["W", "s", "S"], ["L", "G", "g"]];
    part(() => rect(4, 6, 15, 12, "m"));
    const shelf = (y0, y1, off) => {
      for (let x = 4; x <= 18; x++) {
        const a = Math.asin((x - 11) / 7.6);
        const pos = (a - rot) / (TAU / 18) + 36;
        const i = Math.floor(pos) % 18;
        const col = cols[(i * 7 + off) % 10];
        const top = y0 + [0, 1, 0, 1, 0][(i + off) % 5];
        const k = x < 7 ? 0 : x > 15 ? 2 : 1;
        const edge = pos % 1 < 0.3;
        for (let y = top; y <= y1; y++) put(x, y, edge ? "K" : y === top + 1 ? "o" : col[k]);
      }
    };
    shelf(7, 10, 0);
    shelf(13, 16, 4);
    // 柱
    for (let i = 0; i < 4; i++) {
      const a = i * TAU / 4 + rot + TAU / 36;
      if (Math.cos(a) > 0.1) line(11 + Math.sin(a) * 7.6, 7, 11 + Math.sin(a) * 7.6, 16, "t");
    }
    const disc = (y) => part(() => {
      rect(4, y, 15, 2, "w");
      rect(3, y, 17, 1, "t");
      rect(5, y + 1, 13, 1, "M");
      for (let i = 0; i < 8; i++) {
        const a = i * TAU / 8 + rot;
        if (Math.cos(a) > 0) put(11 + Math.sin(a) * 6, y + 1, "o");
      }
    });
    part(() => rect(4, 11, 15, 2, (x, y) => y === 11 ? "t" : "M"));
    disc(5);
    disc(17);
    part(() => paint([".Ll.lG.", "..lLG..", "..cBB..", "..BBb.."], 8, 1));
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return rotating_bookcase_8bit;
},
function(){
const baby_high_chair_8bit = (() => {
  // ベビーチェア　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", n: "#c2821c", o: "#ffd24a", y: "#fff3a6", M: "#a1552c", w: "#c8793e", t: "#dfae70", T: "#fff0c4", W: "#ffffff", s: "#cfd8ea", S: "#9fa9c4", B: "#356ccc", c: "#4d9eee", C: "#a4daff", e: "#f07a24", E: "#ffa23c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  function paint(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    // 脚
    part(() => {
      line(7, 14, 4, 19, "t"); line(8, 14, 5, 19, "w");
      line(15, 14, 18, 19, "w"); line(14, 14, 17, 19, "M");
      line(6, 17, 16, 17, "t");
    });
    // 背もたれ
    part(() => {
      rect(8, 2, 7, 2, "T");
      rect(6, 3, 2, 8, "t");
      rect(15, 3, 2, 8, "w");
      rect(7, 2, 9, 2, "t");
      put(11, 3, "M");
    });
    part(() => {
      rect(8, 5, 7, 6, "o");
      rect(8, 5, 2, 2, "y");
      for (const q of [[10, 6], [13, 7], [11, 9]]) put(q[0], q[1], "e");
    });
    part(() => rect(6, 14, 11, 2, (x, y) => y === 14 ? "o" : "n"));
    // 食卓板
    part(() => {
      rect(3, 11, 17, 2, "T");
      rect(2, 12, 19, 1, "t");
      rect(4, 13, 15, 1, "w");
    });
    const j = [0, 1, 0, -1, 0, 1, -1, 0][f % 8];
    const up = f % 4 < 2 ? 1 : 0;
    part(() => paint(["EEEEE", "cCccc", ".BBB."], 3, 9));
    part(() => {
      paint([".sW.", "sssS"], 10, 9 - (j > 0 ? 1 : 0));
      line(14, 10 - (j > 0 ? 1 : 0), 15, 10 + j - up, "s");
      line(16, 10 + j - up, 18, 10 + j - up, "R");
    });
    if (up) for (const q of [[9, 7], [18, 7]]) { glint(q[0], q[1], "S"); glint(q[0] + (q[0] < 11 ? -1 : 1), q[1] - 1, "S"); }
    if (f % 24 < 8) sparkle(19, 3, f % 8 < 4 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return baby_high_chair_8bit;
},
function(){
const camping_folding_chair_8bit = (() => {
  // キャンプチェア　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", R: "#d92a35", n: "#c2821c", t: "#dfae70", W: "#ffffff", s: "#cfd8ea", d: "#6f7999", J: "#5d5878", g: "#1d6038", G: "#2f8a44", l: "#5ab84c", e: "#f07a24", E: "#ffa23c" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, typeof c === "function" ? c(x0, y0) : c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 部品を重ね、下の絵との境目に輪郭を入れる
  function part(draw) {
    const base = g;
    g = new Array(S * S).fill("");
    draw();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && (g[i - 1] || g[i + 1] || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sag = Math.round(0.5 + 0.55 * Math.sin(ph * 2));
    const warm = f % 6 < 3 ? "E" : "e";
    part(() => {
      line(5, 2, 4, 12, "J");
      line(15, 2, 16, 12, "J");
    });
    // 背布
    part(() => {
      for (let x = 6; x <= 14; x++) {
        const d = sag && x > 7 && x < 13 ? 1 : 0;
        for (let y = 3 + d; y <= 9 + d; y++) {
          put(x, y, y === 3 + d ? "l" : x === 14 && y % 2 ? warm : x < 9 ? "G" : "g");
        }
      }
      rect(9, 5 + sag, 3, 2, "t");
    });
    // 座面
    part(() => {
      for (let x = 4; x <= 16; x++) {
        const d = sag && x > 6 && x < 14 ? 1 : 0;
        put(x, 12 + d, "l");
        put(x, 13 + d, x > 14 ? warm : x < 9 ? "G" : "g");
        put(x, 14 + d, x > 14 ? "n" : "g");
      }
    });
    part(() => {
      line(4, 15, 15, 19, "J");
      line(16, 15, 5, 19, "J");
      put(10, 17, "s");
      rect(3, 19, 3, 1, "d");
      rect(15, 19, 3, 1, "d");
    });
    part(() => {
      rect(2, 11, 4, 1, "J");
      rect(15, 11, 6, 1, "J");
    });
    part(() => {
      rect(17, 7, 3, 4, "R");
      rect(17, 7, 3, 1, "s");
      rect(17, 9, 3, 1, "W");
      rect(17, 11, 3, 2, "G");
    });
    for (let i = 0; i < 3; i++) {
      const t = (f + i * 16) % N;
      if (t < 32) glint(19 + Math.round(Math.sin(t * 0.4)), 18 - Math.floor(t / 8), t < 16 ? "E" : "e");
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
return camping_folding_chair_8bit;
}
]);
