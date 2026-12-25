window.pixelBatch("4461-8bit",[
function(){
const sahlep_drink_8bit = (() => {
  // サーレップ　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#a93c4c", b: "#d35a5e", c: "#ec8478", o: "#d99f26", y: "#ffd045", Y: "#fff2a0", m: "#fff5e2", n: "#b86a30", l: "#dbe2f0", s: "#b8c2da" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const open = (1 - Math.cos(ph + 2.2)) / 2;
  part(() => { line(3, 19, 19, 19, "W"); line(5, 20, 17, 20, "l"); line(2, 18, 4, 18, "W"); line(18, 18, 20, 18, "l"); });
  part(() => { line(17, 13, 19, 13, "b"); line(19, 14, 19, 15, "b"); line(16, 16, 18, 16, "a"); });
  part(() => {
    poly([[5, 12], [17, 12], [16, 16], [14, 18], [8, 18], [6, 16]], "b");
    line(6, 13, 8, 17, "c"); line(16, 13, 14, 17, "a");
    line(6, 14, 16, 14, "y");
    for (const x of [8, 11, 14]) put(x, 16, "y");
  });
  part(() => {
    line(6, 10, 16, 10, "y"); line(6, 12, 16, 12, "o");
    line(5, 11, 17, 11, "m");
    put(5, 11, "y"); put(17, 11, "o");
    for (const x of [8, 11, 14]) put(x, 11, "n");
  });
  // 湯気
  [[7, 0], [11, 5], [15, 9]].forEach(([x, o]) => {
    const len = 3 + Math.round(open * 6);
    for (let i = 0; i < len; i++) {
      const m = (i - Math.floor(f / 2) + o + 48) % 8;
      if (m < 6) glow(x + Math.round(Math.sin((i - f / 3 + o) * Math.PI / 4)), 9 - i, m < 3 ? "W" : "s");
    }
  });
  // 真鍮の蓋
  const ly = 9 - Math.round(open * 5), lx = 11 + Math.round(open * 2);
  part(() => {
    for (let i = -6; i <= 6; i++) {
      const tilt = open > 0.5 && i > 1 ? -1 : 0;
      const h = Math.abs(i) > 5 ? 0 : Math.abs(i) > 3 ? 1 : 2;
      for (let k = 0; k <= h; k++) put(lx + i, ly - k + tilt, k === 0 ? "o" : "y");
    }
    line(lx - 3, ly - 1, lx - 1, ly - 2, "Y");
    put(lx, ly - 3, "y"); put(lx, ly - 4, "Y");
  });
  if (open > 0.7) { spark(3, 5, f % 4 < 2 ? 1 : 2, "y"); spark(20, 9, 1, "y"); }
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return sahlep_drink_8bit;
},
function(){
const aojiru_8bit = (() => {
  // 青汁　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#1c5a38", b: "#2e8040", c: "#4fa748", d: "#8fd066", e: "#c6ee9a", G: "#236e34", g: "#17522c", s: "#bcdcf0", S: "#93b9d8", p: "#d4e89a", q: "#a8c466", y: "#ffc930" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const sw = Math.round(Math.sin(ph));
  part(() => {
    poly([[6, 19], [2, 15], [4, 13], [2, 10], [5, 8], [4 + sw, 4], [7 + sw, 5], [9 + sw, 2], [11 + sw, 4], [14 + sw, 4], [12, 9], [14, 13], [10, 18]], "b");
    line(3, 11, 7, 13, "c"); line(5 + sw, 5, 8, 10, "c"); line(3, 15, 6, 16, "a");
    line(7, 19, 7, 13, "e"); line(7, 12, 9 + sw, 4, "e");
    line(9, 19, 12, 14, "a");
  });
  part(() => {
    rect(8, 7, 9, 13, "s"); rect(9, 20, 7, 1, "s");
    const slosh = Math.sin(ph * 2);
    for (let x = 9; x <= 15; x++) {
      const top = 10 + Math.round(slosh * (x - 12) / 3);
      for (let y = top; y <= 18; y++) put(x, y, y === top ? "d" : x < 11 ? "b" : x < 14 ? "G" : "g");
    }
    for (let i = 0; i < 3; i++) put(10 + i * 2, 17 - ((i * 3 + Math.floor(f / 4)) % 6), "d");
    line(9, 8, 9, 17, "W");
    line(15, 8, 15, 9, "S");
  });
  part(() => { line(8, 6, 16, 6, "W"); line(9, 7, 15, 7, "S"); });
  // 粉の小袋
  part(() => {
    poly([[15, 13], [20, 14], [19, 20], [14, 19]], "p");
    line(15, 14, 20, 15, "q");
    art(["..b", "bbc", "cb."], 16, 16);
  });
  if (f % 24 < 12) spark(19, 4, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "c");
  if ((f + 12) % 24 < 8) spark(20, 9, 1, "c");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return aojiru_8bit;
},
function(){
const hibiscus_tea_8bit = (() => {
  // ハイビスカスティー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#8a0e2e", b: "#c0163c", c: "#e8304c", d: "#ff6a70", s: "#bcdcf0", S: "#93b9d8", m: "#cdd7e8", n: "#6f7a9c", y: "#ffd045", Y: "#fff2a0", o: "#d99f26", w: "#9c5528", v: "#72391f", g: "#35984a" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  part(() => { line(16, 12, 18, 12, "s"); line(18, 13, 18, 15, "s"); line(16, 17, 17, 16, "S"); });
  part(() => {
    poly([[3, 10], [15, 10], [15, 15], [13, 18], [5, 18], [3, 15]], "s");
    for (let y = 12; y <= 17; y++) for (let x = 4; x <= 14; x++) {
      if (y === 17 && (x < 6 || x > 12)) continue;
      if (y === 16 && (x < 5 || x > 13)) continue;
      const w = Math.sin(x / 1.6 + y / 2 - ph * 2) + Math.sin(x / 3 - y / 2 + ph);
      put(x, y, w > 1.1 ? "c" : x > 11 ? "a" : "b");
    }
    line(4, 13, 4, 15, "W");
  });
  part(() => { line(3, 10, 15, 10, "W"); line(4, 11, 14, 11, "c"); line(6, 11, 9, 11, "d"); });
  // 浮かぶ花
  const bob = Math.round(Math.sin(ph));
  art([".d.", "dyd", ".d."], 5, 13 + Math.max(0, bob));
  art([".c.", "cac", ".d."], 10, 14 - Math.max(0, bob));
  part(() => { line(3, 20, 15, 20, "w"); line(12, 20, 15, 20, "v"); });
  part(() => { art([".cc..", "ccyc.", "cccc.", ".aa.g"], 16, 17); });
  // 蜂蜜の匙
  part(() => { line(12, 4, 19, 2, "m"); line(13, 5, 17, 4, "n"); });
  part(() => { rect(8, 3, 5, 3, "m"); rect(9, 3, 3, 2, "y"); put(9, 3, "Y"); put(12, 5, "n"); });
  const t = f % 24;
  if (t < 16) {
    const end = 6 + Math.floor(t / 4);
    line(9, 6, 9, end, "y");
    glow(8, end, "o"); glow(9, end + 1, "o"); glow(10, end, "y");
  } else {
    const k = t - 16;
    if (k < 5) line(9, 6, 9, 7, "y");
    if (k < 3) { glow(9, 9 + k, "o"); glow(9, 8 + k, "y"); }
    else if (k < 6) { glow(7, 9, "y"); glow(11, 9, "y"); glow(9, 8, "Y"); }
  }
  if (f % 24 < 12) spark(18, 7, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "d");
  if ((f + 12) % 24 < 10) spark(3, 4, 1, "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return hibiscus_tea_8bit;
},
function(){
const music_box_ballerina_8bit = (() => {
  // オルゴールの踊り子　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#6e1532", r: "#d02c38", d: "#a3162a", R: "#ee4b45", o: "#d99f26", y: "#ffd045", m: "#a0c6e4", M: "#d4ecfa", l: "#c6cee8", k: "#f6c4a2", p: "#ee7fa8", h: "#85472c", H: "#ad6a3c", b: "#2555a8", u: "#8a3ab0" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  // 開いた蓋と鏡
  part(() => {
    rect(4, 2, 15, 12, "r"); line(4, 2, 18, 2, "R"); line(18, 3, 18, 13, "d");
    rect(5, 3, 13, 10, "o"); rect(6, 4, 11, 8, "m");
    line(6, 9, 10, 5, "M"); line(6, 11, 8, 9, "M"); line(13, 11, 16, 8, "M");
  });
  part(() => {
    rect(3, 15, 17, 6, "r"); line(3, 15, 19, 15, "a"); line(4, 14, 18, 14, "a");
    line(3, 16, 19, 16, "R"); line(3, 17, 19, 17, "y"); line(3, 20, 19, 20, "o");
    rect(10, 18, 3, 2, "y"); put(11, 19, "K");
    put(5, 19, "y"); put(17, 19, "y");
  });
  // 踊り子
  const c = Math.cos(ph * 2), s = Math.sin(ph * 2);
  part(() => {
    put(11, 13, "k"); put(11, 14, "p");
    const kx = Math.round(2 * c);
    put(11 + kx, 12, "k"); put(11 + kx, 13, "k");
    const a = Math.round(2 * Math.abs(c) + Math.abs(s));
    line(10, 9, 10 - a, 7, "k"); line(12, 9, 12 + a, 7, "k");
    rect(10, 9, 3, 2, "W");
    rect(8, 11, 7, 1, "W"); line(9, 12, 13, 12, "l");
    const q = Math.floor(((f % 12) / 12) * 3);
    for (let x = 8 + q; x <= 14; x += 3) put(x, 11, "p");
    rect(10, 6, 3, 3, c < -0.3 ? "h" : "k");
    line(10, 5, 12, 5, "h"); put(10, 6, "h"); put(12, 6, "h");
    put(11 - Math.round(s), 4, "H");
  });
  if (c >= -0.3) {
    const d = Math.round(s);
    if (d <= 0) put(10, 7, "K");
    if (d >= 0) put(12, 7, "K");
    put(11 + d, 8, "p");
  }
  // 音符
  [[2, 0, "r"], [20, 16, "b"], [2, 32, "u"]].forEach(([x, o, col]) => {
    const t = (f + o) % 48;
    if (t > 39) return;
    const px = x + (x < 11 ? 0 : -1), py = 11 - Math.floor(t / 4);
    glow(px, py + 2, col); glow(px + 1, py + 2, col); glow(px + 1, py + 1, col); glow(px + 1, py, col);
  });
  if (f % 24 < 8) spark(15, 5, 1, "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return music_box_ballerina_8bit;
},
function(){
const flower_crown_8bit = (() => {
  // 花かんむり　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", g: "#35984a", G: "#1d6b3c", e: "#66c255", p: "#ee7fa8", P: "#ffa9c4", b: "#3484d4", B: "#5db4ee", l: "#dbe2f0", y: "#ffc930", Y: "#ffe466" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  // なびくリボン
  [[6, "p", "P", 0], [8, "b", "B", 2], [13, "p", "P", 4], [15, "y", "Y", 1]].forEach(([x, c, hi, o], n) => {
    part(() => {
      for (let i = 0; i <= 7; i++) {
        const dx = Math.round(Math.sin(i * 0.7 - ph * 2 + o) * i * 0.18 + (n < 2 ? -i : i) * 0.12);
        rect(x + dx, 13 + i, 2, 1, (i + o) % 3 === 0 ? hi : c);
      }
    });
  });
  part(() => {
    for (let i = 0; i < 48; i++) {
      const a = i * Math.PI / 24;
      rect(Math.round(11 + 7 * Math.cos(a) - 0.5), Math.round(9 + 5 * Math.sin(a) - 0.5), 2, 2, i % 4 < 2 ? "g" : "G");
    }
    put(8, 9, "e"); put(14, 9, "e"); put(3, 11, "e"); put(19, 7, "e"); put(3, 6, "g"); put(19, 12, "g");
  });
  [[11, 4], [17, 6], [17, 12], [11, 14], [5, 12], [5, 6]].forEach(([x, y], i) => {
    const bob = Math.round(0.6 * Math.sin(ph * 2 + i * 2));
    const [q, core] = [["p", "Y"], ["W", "y"], ["B", "Y"]][i % 3];
    const hi = i % 3 === 0 ? "P" : i % 3 === 2 ? "W" : "W";
    part(() => {
      art([`.${q}${q}.`, `${q}${core}${core}${q}`, `${q}${core}${core}${q}`, `.${q}${q}.`], x - 2, y - 2 + bob);
      put(x - 1, y - 2 + bob, hi);
      if (i % 3 === 1) { put(x - 2, y + bob, "l"); put(x, y + 1 + bob, "l"); }
    });
  });
  if (f % 24 < 12) spark(11, 9, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "y");
  if ((f + 12) % 24 < 10) spark(20, 3, 1, "p");
  if ((f + 6) % 24 < 10) spark(2, 2, 1, "B");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return flower_crown_8bit;
},
function(){
const noh_mask_8bit = (() => {
  // 能面　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", F: "#f9f0de", f: "#d2c4b4", e: "#ece0cc", h: "#2a2236", H: "#423858", w: "#8d8090", r: "#c8242c", d: "#4a0c18", o: "#e8481e", O: "#ff9f38", p: "#f6c8b8", y: "#ffc930" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const t = Math.sin(ph);
  const dy = Math.round(t);
  // 朱の結び紐
  for (const s of [-1, 1]) {
    const w = Math.round(Math.sin(ph * 2 + s));
    part(() => {
      line(11 + s * 7, 9, 11 + s * 9, 12, "o");
      line(11 + s * 8, 12, 11 + s * 8 + w, 16, "o");
      line(11 + s * 8 + w, 16, 11 + s * 9 + w, 20, "o");
      rect(11 + s * 7 - (s > 0 ? 0 : 1), 11, 2, 2, "O");
    });
  }
  part(() => {
    poly([[8, 2], [14, 2], [17, 5], [18, 10], [17, 15], [14, 19], [12, 20], [10, 20], [8, 19], [5, 15], [4, 10], [5, 5]], "F");
    line(17, 11, 16, 15, "f"); line(16, 16, 13, 20, "f");
  });
  // 髪
  poly([[8, 2], [14, 2], [17, 5], [18, 10], [17, 12], [16, 7], [13, 5], [12, 4], [11, 3], [10, 4], [9, 5], [6, 7], [5, 12], [4, 10], [5, 5]], "h");
  line(7, 3, 9, 2, "H"); line(14, 3, 16, 5, "H");
  // ぼかし眉
  rect(7, 7 + dy, 3, 1, "w"); rect(13, 7 + dy, 3, 1, "w");
  // 目
  for (const x of [7, 13]) {
    line(x, 10 + dy, x + 2, 10 + dy, "h");
    put(x + 1, 11 + dy, "K");
    put(x, 11 + dy, t > 0.25 ? "f" : "W"); put(x + 2, 11 + dy, t > 0.25 ? "f" : "W");
  }
  put(11, 12 + dy, "e"); put(11, 13 + dy, "e"); put(10, 14 + dy, "f"); put(11, 14 + dy, "f"); put(12, 14 + dy, "f");
  // 唇
  const my = 16 + dy, corner = Math.round(-t);
  rect(10, my, 3, 1, "r");
  put(9, my + corner, "r"); put(13, my + corner, "r");
  put(11, my + 1, "r"); put(10, my + 1, "d"); put(12, my + 1, "d");
  if (t < -0.25) { put(6, 13 + dy, "p"); put(16, 13 + dy, "p"); }
  if (f % 24 < 10) spark(2, 3, f % 24 < 3 || f % 24 > 6 ? 1 : 2, "y");
  if ((f + 12) % 24 < 10) spark(20, 3, 1, "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return noh_mask_8bit;
},
function(){
const mizuhiki_ornament_8bit = (() => {
  // 水引の鶴飾り　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", r: "#d02c38", R: "#ff8a74", g: "#d99f26", y: "#ffd045", Y: "#fff2a0", l: "#dbe2f0", m: "#b8c2da" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const d = Math.round(Math.sin(ph) * 1.4);
  const golds = [[9, 12], [5, 10], [2, 7 - d]];
  for (const s of [-1, 1]) {
    const X = (x) => 11 + s * (11 - x);
    part(() => {
      poly([[X(9), 11], [X(2), 3 - d], [X(2), 8 - d], [X(5), 13], [X(9), 14]], "r");
      line(X(9), 12, X(3), 6 - d, "W");
      line(X(9), 13, X(3), 9 - Math.round(d / 2), "y");
    });
  }
  // 尾と胴、首
  part(() => { line(9, 14, 7, 16, "r"); line(11, 14, 11, 16, "y"); line(13, 14, 15, 16, "r"); });
  part(() => { ell(11, 12, 2, 2, "r"); put(10, 11, "R"); line(10, 13, 12, 13, "W"); });
  part(() => { line(10, 10, 11, 6, "W"); line(11, 10, 12, 6, "r"); });
  part(() => { rect(10, 3, 3, 3, "W"); rect(10, 3, 3, 1, "r"); put(10, 4, "K"); put(9, 4, "y"); put(8, 5, "y"); });
  // 白い台
  part(() => {
    line(5, 16, 17, 16, "W"); line(4, 17, 18, 17, "l");
    rect(6, 18, 11, 3, "W"); line(16, 18, 16, 20, "m"); line(7, 20, 15, 20, "g");
  });
  // 梅結び
  part(() => { art([".r.r.", "rryrr", ".rrr."], 9, 17); });
  // 金の紐に走る光
  const i = Math.floor((f % 24) / 2);
  for (const s of [-1, 1]) {
    const p = i < 6 ? [golds[0], golds[1], i / 6] : [golds[1], golds[2], (i - 6) / 6];
    const x = p[0][0] + (p[1][0] - p[0][0]) * p[2], y = p[0][1] + (p[1][1] - p[0][1]) * p[2];
    spark(Math.round(11 + s * (11 - x)), Math.round(y), 1, "Y");
  }
  if ((f + 8) % 24 < 8) spark(19, 19, 1, "y");
  if ((f + 16) % 24 < 8) spark(3, 18, 1, "R");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return mizuhiki_ornament_8bit;
},
function(){
const bureau_desk_8bit = (() => {
  // ライティングビューロー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#4e230e", b: "#7c3b14", c: "#ab5a1c", d: "#d3812c", e: "#f3b255", i: "#3a1608", n: "#8a4a14", N: "#c47a20", y: "#ffc930", Y: "#ffe466", m: "#8c8272", M: "#c4baa4", r: "#d02c38", u: "#3484d4", g: "#35984a", G: "#2f6e4a", p: "#fff6de" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const o = f < 6 ? 0 : f < 18 ? (f - 6) / 12 : f < 34 ? 1 : f < 46 ? (46 - f) / 12 : 0;
  const lit = o > 0.7;
  part(() => { for (const x of [4, 17]) rect(x, 18, 2, 3, "b"); });
  part(() => {
    rect(4, 3, 15, 11, "c"); rect(3, 2, 17, 2, "d"); line(3, 2, 19, 2, "e");
    rect(5, 4, 13, 9, "i");
  });
  if (lit) { rect(9, 6, 5, 3, "n"); line(10, 5, 12, 5, "N"); }
  line(5, 9, 17, 9, "d");
  rect(5, 5, 1, 4, "r"); rect(6, 6, 1, 3, "u"); rect(7, 5, 1, 4, "g");
  rect(15, 7, 2, 2, "W"); put(16, 5, "W"); put(17, 4, "M");
  for (const x of [5, 10, 14]) { rect(x, 10, 4, 3, "c"); line(x, 10, x + 3, 10, "d"); put(x + 1, 11, "y"); }
  line(9, 10, 9, 12, "a"); line(14, 10, 14, 12, "a");
  // 小灯り
  put(11, 8, "y"); line(10, 8, 12, 8, "y");
  put(11, 7, "y");
  line(10, 5, 12, 5, lit ? "Y" : "M"); line(9, 6, 13, 6, lit ? "Y" : "m");
  // 斜めの蓋
  if (o < 0.6) {
    const top = 4 + Math.round(o / 0.6 * 8);
    part(() => {
      poly([[5, top], [17, top], [19, 13], [3, 13]], "c");
      line(5, top, 17, top, "e");
      if (top < 9) { line(7, top + 2, 15, top + 2, "b"); put(11, top + 3, "y"); line(6, 11, 9, top + 3, "d"); }
    });
    part(() => { rect(4, 14, 15, 4, "c"); rect(5, 15, 13, 2, "d"); put(8, 16, "y"); put(14, 16, "y"); put(11, 16, "K"); });
  } else {
    const bot = 14 + Math.round((o - 0.6) / 0.4 * 2);
    part(() => {
      poly([[3, 13], [19, 13], [20, bot], [2, bot]], "d");
      line(2, bot, 20, bot, "e");
      if (bot > 14) { rect(5, 14, 13, bot - 14, "G"); rect(8, 14, 4, bot - 14, "p"); line(13, bot - 1, 16, 13, "K"); }
    });
    part(() => { rect(4, bot + 1, 15, 18 - bot, "c"); put(11, 17, "y"); });
  }
  if (lit) { spark(11, 3, f % 4 < 2 ? 1 : 2, "y"); glow(8, 7, "Y"); glow(14, 7, "Y"); }
  if (f < 6) spark(20, 3, 1, "y");
}

  return function(frame = 0) {
    const f = (((frame + 20) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return bureau_desk_8bit;
},
function(){
const goemon_bath_8bit = (() => {
  // 五右衛門風呂　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#3f4352", b: "#5f6473", c: "#848996", d: "#a8acb4", i: "#262433", I: "#3b3a50", j: "#5a5a74", J: "#9a9cb8", h: "#1c0c10", r: "#e8481e", o: "#ff9f38", y: "#ffe466", w: "#9c5528", t: "#d9ab78", T: "#ffebc6", u: "#4a9ac8", U: "#6cc0e4", s: "#b8c2da" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / rx, b = (y - cy) / ry;
        if (a * a + b * b <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }

  function scene(f, ph) {
  // 石のかまど
  part(() => {
    poly([[4, 14], [18, 14], [20, 20], [2, 20]], "b");
    for (const [x, y] of [[3, 17], [4, 15], [16, 15], [17, 18], [3, 20], [18, 20]]) { rect(x, y, 3, 1, "c"); put(x, y, "d"); }
    line(6, 14, 8, 14, "c"); line(14, 14, 16, 14, "c");
    rect(7, 16, 9, 5, "h"); line(8, 15, 14, 15, "h");
  });
  for (let i = 0; i < 3; i++) {
    const x = 8 + i * 3, h = 2 + (i === 1 ? 1 : 0) + Math.round(Math.sin(ph * 4 + i * 2.1));
    const w = Math.round(Math.sin(ph * 3 + i));
    line(x, 19, x, 19 - h + 1, "r"); line(x + 1, 19, x + 1, 19 - h + 1, "o");
    put(x + Math.max(0, w), 19 - h, "r"); put(x + 1, 19, "y"); put(x, 19, "o");
  }
  line(7, 20, 15, 20, "w"); put(7, 20, "t"); put(15, 20, "t");
  // 鉄の湯桶
  part(() => {
    poly([[3, 8], [19, 8], [18, 12], [15, 14], [7, 14], [4, 12]], "I");
    line(4, 9, 6, 12, "J"); line(4, 11, 18, 11, "j"); line(14, 13, 18, 10, "i");
  });
  part(() => { ell(11, 8, 9, 2.4, "j"); ell(11, 8, 7.4, 1.4, "u"); });
  line(5, 9, 17, 9, "U"); put(6 + Math.round(Math.sin(ph * 2)), 8, "W"); put(17 - Math.round(Math.sin(ph * 2)), 8, "W");
  // 浮かぶ底板
  const bob = Math.round(Math.sin(ph * 2) * 0.8);
  part(() => {
    rect(8, 7 + bob, 7, 2, "t"); line(8, 9 + bob, 14, 9 + bob, "w");
    put(8, 7 + bob, "T"); put(9, 7 + bob, "T"); put(11, 8 + bob, "w");
  });
  [[5, 0], [9, 5], [14, 9], [18, 3]].forEach(([x, o]) => {
    for (let i = 0; i < 5; i++) {
      const m = (i - Math.floor(f / 2) + o + 48) % 8;
      if (m < 5) glow(x + Math.round(Math.sin((i - f / 3 + o) * Math.PI / 4)), 5 - i, m < 3 ? "W" : "s");
    }
  });
  const t = f % 24;
  if (t < 10) glow(10 + (f % 3), 17 - Math.floor(t / 4), "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return goemon_bath_8bit;
},
function(){
const magazine_rack_8bit = (() => {
  // マガジンラック　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#6e431f", b: "#9c6730", c: "#c99048", d: "#e8b566", e: "#ffdc98", u: "#3484d4", U: "#5db4ee", g: "#35984a", G: "#66c255", r: "#d02c38", R: "#ee4b45", p: "#ee7fa8", y: "#ffc930", n: "#8a8674", l: "#f0ecda", o: "#ff9f38", m: "#dbe2f0" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]);
    for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
      for (let x = Math.floor(Math.min(...xs)); x <= Math.max(...xs); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    p.forEach((q, i) => line(q[0], q[1], p[(i + 1) % p.length][0], p[(i + 1) % p.length][1], c));
  }
  function near(a, i) {
    const x = i % S;
    const on = (c) => c && c !== "K";
    return (x > 0 && on(a[i - 1])) || (x < S - 1 && on(a[i + 1])) || on(a[i - S]) || on(a[i + S]);
  }
  // 部品ごとに濃い輪郭を付けて重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const layer = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (layer[i]) g[i] = layer[i];
      else if (near(layer, i)) g[i] = "K";
    }
  }
  // 輪郭を付けない光・湯気・雪など
  function glow(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 21 && y <= 21) fx.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    glow(x, y, "W");
    for (let k = 1; k <= r; k++) {
      const col = k === r ? c : "W";
      glow(x - k, y, col); glow(x + k, y, col); glow(x, y - k, col); glow(x, y + k, col);
    }
  }

  function scene(f, ph) {
  const up = f < 8 ? 0 : f < 16 ? (f - 8) / 8 : f < 34 ? 1 : f < 44 ? (44 - f) / 10 : 0;
  part(() => { line(2, 9, 8, 16, "b"); line(20, 9, 14, 16, "b"); });
  part(() => { poly([[4, 6], [7, 5], [10, 16], [7, 17]], "u"); line(5, 7, 6, 7, "W"); put(7, 11, "y"); put(6, 11, "y"); });
  part(() => { rect(8, 4, 5, 13, "g"); line(8, 5, 8, 15, "G"); line(9, 6, 11, 6, "W"); rect(9, 10, 3, 2, "p"); });
  // 新聞筒
  part(() => {
    poly([[17, 4], [19, 5], [17, 15], [14, 14]], "l");
    line(17, 7, 18, 8, "n"); line(16, 10, 17, 11, "n");
    put(18, 4, "n"); put(18, 3, "m");
  });
  if (up < 1) {
    const lift = Math.round(up * 4);
    part(() => {
      rect(13, 7 - lift, 5, 10, "r"); line(13, 8 - lift, 13, 15 - lift, "R");
      line(14, 9 - lift, 16, 9 - lift, "W"); rect(14, 12 - lift, 3, 2, "W");
    });
  } else {
    const flip = (f - 16) / 18, k = Math.cos(((flip * 2) % 1) * Math.PI);
    part(() => {
      rect(4, 2, 15, 9, "W");
      line(11, 2, 11, 10, "m");
      rect(5, 3, 4, 3, "u"); rect(13, 4, 4, 2, "o");
      line(5, 7, 9, 7, "n"); line(5, 9, 8, 9, "n"); line(13, 7, 17, 7, "n"); line(13, 9, 16, 9, "n");
    });
    const ex = Math.round(11 + 7 * k), lf = Math.round((1 - Math.abs(k)) * 1.4);
    part(() => { poly([[11, 2], [ex, 2 - lf], [ex, 10 - lf], [11, 10]], k > 0 ? "p" : "m"); });
  }
  // 手前のV字の合板
  part(() => {
    poly([[2, 12], [6, 16], [9, 17], [13, 17], [16, 16], [20, 12], [20, 14], [16, 19], [13, 20], [9, 20], [6, 19], [2, 14]], "c");
    line(2, 12, 6, 16, "e"); line(6, 16, 9, 17, "e"); line(9, 17, 13, 17, "e"); line(13, 17, 16, 16, "d"); line(16, 16, 20, 12, "d");
    line(6, 19, 9, 20, "b"); line(9, 20, 13, 20, "b"); line(13, 20, 16, 19, "a");
  });
  if (f >= 16 && f < 34 && f % 6 < 3) { spark(2, 3, 1, "y"); spark(20, 7, 1, "y"); }
  if (f < 8) spark(20, 3, f < 3 || f > 5 ? 1 : 2, "y");
}

  return function(frame = 0) {
    const f = (((frame + 0) % N) + N) % N;
    g = new Array(S * S).fill("");
    fx = [];
    scene(f, f * Math.PI * 2 / N);
    ctx.clearRect(0, 0, S, S);
    for (let i = 0; i < S * S; i++) {
      const c = g[i] || (near(g, i) ? "K" : "");
      if (!c) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(i % S, Math.floor(i / S), 1, 1);
    }
    for (const [x, y, c] of fx) {
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
    return canvas;
  };
})();
return magazine_rack_8bit;
}
]);
