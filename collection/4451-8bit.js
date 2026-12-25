window.pixelBatch("4451-8bit",[
function(){
const ushanka_hat_8bit = (() => {
  // ウシャンカ帽　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", f: "#5e2f1c", F: "#874826", H: "#ab6634", h: "#d08c4c", C: "#ebc694", c: "#cfa274", L: "#ffe4ba", T: "#d9ab78", s: "#8fb6ee" };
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

  function scene(f, ph) {
  const u = Math.round(Math.sin(ph * 2) + 1);
  // ぱたぱた動く耳当てと紐
  for (const s of [-1, 1]) {
    const X = (x) => 11 + s * x;
    part(() => {
      poly([[X(4), 9], [X(7), 9], [X(6 + u), 16 - u], [X(4 + u), 17 - u], [X(3), 14]], "F");
      line(X(4), 11, X(4 + Math.min(u, 1)), 15 - u, "C");
    });
    line(X(4 + u), 18 - u, X(4 + u), 19, "T");
    rect(X(4 + u) - (s < 0 ? 1 : 0), 19, 2, 2, "T");
  }
  part(() => {
    ell(11, 9, 7, 5, "F");
    line(6, 7, 9, 5, "h"); line(7, 7, 10, 5, "H");
    line(15, 6, 17, 9, "f"); put(12, 7, "H"); put(14, 8, "H");
  });
  // 折り返し
  part(() => {
    rect(5, 10, 13, 3, "C");
    line(6, 10, 12, 10, "L"); line(8, 12, 17, 12, "c");
    put(10, 11, "L"); put(14, 11, "c");
  });
  // 結び目
  art(["TT...TT", "TfT.TfT", ".TTTTT."], 8, 2);
  [[2, 2], [4, 30], [19, 12], [21, 40], [12, 22], [16, 46]].forEach(([x, o], i) => {
    const y = 1 + Math.floor(((o + f) % 48) * 21 / 48);
    glow(x + Math.round(Math.sin(ph * 2 + i)), y, i % 2 ? "W" : "s");
  });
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
return ushanka_hat_8bit;
},
function(){
const kappogi_apron_8bit = (() => {
  // 割烹着　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", l: "#dde4f2", m: "#b9c3dc", d: "#8793b8", b: "#7fb0e8" };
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
  const sw = Math.round(Math.sin(ph));
  const w = Math.round(Math.sin(ph * 2));
  // 腰紐
  for (const s of [-1, 1]) line(11 + s * 5, 13, 11 + s * 8, 17 + s * w, "l");
  // 長袖
  for (const s of [-1, 1]) {
    const X = (x) => 11 + s * x;
    part(() => {
      poly([[X(3), 7], [X(6), 8], [X(9), 13], [X(7), 15], [X(4), 11]], "l");
      line(X(5), 8, X(8), 13, "W");
      line(X(7), 14, X(8), 13, "d");
    });
  }
  part(() => {
    poly([[8, 7], [14, 7], [15, 13], [17 + sw, 20], [5 + sw, 20], [7, 13]], "W");
    line(15, 14, 16 + sw, 20, "l"); line(14, 15, 15 + sw, 20, "l");
    put(10, 7, "d"); put(11, 8, "d"); put(12, 7, "d");
    line(7, 12, 15, 12, "m");
  });
  rect(9, 14, 5, 3, "m"); rect(10, 14, 3, 1, "b"); rect(10, 15, 3, 1, "l");
  // 三角巾
  part(() => {
    poly([[6, 5], [8, 2], [14, 2], [16, 5], [11, 4]], "W");
    line(8, 3, 14, 3, "b");
    put(17, 5, "l"); put(17 + sw, 6, "m");
  });
  [[3, 3, 0], [19, 6, 16], [3, 18, 32], [20, 19, 8]].forEach(([x, y, o]) => {
    const t = (f + o) % 24;
    if (t < 12) spark(x, y, t < 3 || t > 8 ? 1 : 2, "b");
  });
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
return kappogi_apron_8bit;
},
function(){
const leg_warmers_8bit = (() => {
  // レッグウォーマー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", p: "#c75386", P: "#ee7fa8", Q: "#ffa9c4", g: "#75788f", G: "#9fa2b5", H: "#e8e9f2", D: "#5a2444" };
  let g = [], fx = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 20 && y <= 20) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
  const sq = (1 - Math.cos(ph)) / 2;
  function warmer(cx, top, lean, odd) {
    const h = 21 - top;
    part(() => {
      for (let y = top; y <= 20; y++) {
        const i = Math.floor((y - top) * 7 / h);
        const pink = (i + odd) % 2 === 0;
        const x = cx + Math.round(lean * (20 - y) / h);
        const narrow = i !== Math.floor((y + 1 - top) * 7 / h) || y === 20;
        const r = narrow ? 2 : 3;
        rect(x - r, y, r * 2 + 1, 1, pink ? "P" : "G");
        put(x - r + 1, y, pink ? "Q" : "H");
        put(x + r, y, pink ? "p" : "g");
        if (y % 2) put(x + 1, y, pink ? "p" : "g");
      }
      rect(cx + Math.round(lean) - 2, top, 5, 1, "Q");
      rect(cx + Math.round(lean) - 1, top, 3, 1, "D");
    });
  }
  warmer(6, 3 - Math.min(0, Math.round(Math.sin(ph * 2))), Math.round(Math.sin(ph)), 0);
  warmer(16, 3 + Math.round(sq * 6), Math.round(-sq), 1);
  for (let i = 0; i < 4; i++) {
    const wob = Math.round(Math.sin(ph * 3 + i * 2));
    glow(i % 2 ? 11 + wob : 1 + Math.max(0, wob), 7 + i * 3, i % 2 ? "Q" : "G");
  }
  if (sq > 0.6) { spark(19, 4, 2, "P"); spark(12, 3, 1, "P"); }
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
return leg_warmers_8bit;
},
function(){
const kataminuki_candy_8bit = (() => {
  // 型抜き菓子　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", c: "#e58a9e", p: "#f8afbc", q: "#ffcbd2", d: "#a8486a", s: "#cdd7e8", S: "#6f7a9c", r: "#d02c38", R: "#ff8a74", m: "#c7627c" };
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
  part(() => {
    poly([[3, 6], [17, 4], [19, 18], [5, 20]], "c");
    poly([[3, 5], [17, 3], [19, 16], [5, 18]], "p");
    line(4, 5, 16, 3, "q");
  });
  const v = [[11, 5], [13, 8], [16, 8], [14, 11], [15, 15], [11, 13], [7, 15], [8, 11], [6, 8], [9, 8]];
  const out = f < 30 ? 0 : f < 36 ? (f - 30) / 6 : f < 43 ? 1 : (48 - f) / 6;
  const prog = Math.min(1, f / 30) * 10;
  const seg = Math.min(9, Math.floor(prog));
  const a = v[seg], b = v[(seg + 1) % 10];
  const nx = a[0] + (b[0] - a[0]) * (prog - seg), ny = a[1] + (b[1] - a[1]) * (prog - seg);
  if (out > 0) {
    poly(v, "d");
    const dx = Math.round(out * 2), dy = Math.round(out * 4);
    part(() => {
      poly(v.map(([x, y]) => [x + dx, y + dy]), "p");
      line(11 + dx, 6 + dy, 10 + dx, 9 + dy, "q");
    });
    if (f >= 34 && f < 44) { spark(4, 9, 2, "c"); spark(19, 6, 1 + (f % 2), "c"); }
  } else {
    v.forEach((q, i) => {
      const w = v[(i + 1) % 10];
      line(q[0], q[1], w[0], w[1], i < seg ? "d" : "m");
    });
    line(a[0], a[1], nx, ny, "d");
  }
  const lift = f < 30 && f % 6 < 3 ? 1 : 0;
  const tx = Math.round(nx + (16 - nx) * out), ty = Math.max(6, Math.round(ny + (10 - ny) * out) - lift);
  part(() => {
    line(tx, ty, tx + 2, ty - 2, "s");
    put(tx, ty, "S");
    rect(tx + 2, ty - 4, 3, 2, "r");
    put(tx + 2, ty - 4, "R");
  });
  if (f < 30 && f % 4 < 2) { glow(nx - 2, ny - 1, "W"); glow(nx + 1, ny + 2, "W"); }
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
return kataminuki_candy_8bit;
},
function(){
const karom_board_8bit = (() => {
  // カロム盤　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#9c5528", v: "#72391f", y: "#c47a38", t: "#f2cf9c", T: "#d9ab78", r: "#d02c38", d: "#3b3350", b: "#3484d4", B: "#b4e6ff", o: "#ffc930", s: "#b8c2da", a: "#a3162a" };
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
  rect(2, 2, 19, 19, "w");
  line(2, 2, 20, 2, "y"); line(2, 3, 2, 19, "y");
  line(3, 20, 20, 20, "v"); line(20, 3, 20, 19, "v");
  rect(4, 4, 15, 15, "t");
  line(6, 5, 16, 5, "T"); line(6, 17, 16, 17, "T"); line(5, 6, 5, 16, "T"); line(17, 6, 17, 16, "T");
  for (const [x, y] of [[4, 4], [16, 4], [4, 16], [16, 16]]) art([".K.", "KKK", ".K."], x, y);
  for (const [x, y] of [[4, 4], [18, 4], [4, 18], [18, 18]]) put(x, y, "K");
  function disc(x, y, c) {
    rect(x, y, 2, 2, c);
    if (c === "W") put(x + 1, y + 1, "s");
  }
  const k = Math.max(0, Math.min(1, (f - 13) / 17));
  const ease = 1 - (1 - k) * (1 - k);
  const men = [[10, 10, "r", 7, 14], [10, 8, "W", 16, 4], [12, 9, "d", 16, 8], [12, 11, "W", 16, 16], [10, 12, "d", 8, 15], [8, 11, "W", 4, 16], [8, 9, "d", 4, 4]];
  part(() => {
  men.forEach(([sx, sy, c, ex, ey]) => {
    const sunk = (ex === 4 || ex === 16) && (ey === 4 || ey === 16);
    if (f < 38) {
      if (!(sunk && f >= 29)) disc(Math.round(sx + (ex - sx) * ease), Math.round(sy + (ey - sy) * ease), c);
    } else {
      const t = Math.min(1, (f - 37) / 8);
      const fx0 = sunk ? sx : ex, fy0 = sunk ? sy : ey;
      disc(Math.round(fx0 + (sx - fx0) * t), Math.round(fy0 + (sy - fy0) * t), c);
    }
  });
  });
  let px = 11, py = 17;
  if (f >= 4 && f < 10) py = 17 + (f >= 7 ? 1 : 0);
  else if (f >= 10 && f < 14) py = 18 - (f - 9);
  else if (f >= 14 && f < 34) { const t = (f - 14) / 20; px = 11 + 3 * Math.sin(t * 2); py = 14 + t; }
  else if (f >= 34) { const t = Math.min(1, (f - 34) / 12); px = 11 + 3 * Math.sin(2) * (1 - t); py = 15 + 2 * t; }
  part(() => { art([".b.", "bBb", ".b."], Math.round(px) - 1, Math.round(py) - 1); });
  if (f >= 13 && f < 19) spark(11, 11, f < 16 ? 3 : 2, "o");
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
return karom_board_8bit;
},
function(){
const kamishibai_stage_8bit = (() => {
  // 紙芝居舞台　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", w: "#9c5528", y: "#c47a38", v: "#5c2f23", r: "#d02c38", o: "#ffc930", s: "#cdd7e8", S: "#6f7a9c", b: "#8fd4ff", O: "#ff6a3c", M: "#3f6fb0", G: "#4fae4a", n: "#2c2f6e", Y: "#ffe466", g: "#1f7a58" };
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
  // 自転車の後輪と荷台
  part(() => { ell(11, 18, 3, 2.4, "S"); });
  const a = f * Math.PI / 12;
  line(11 - 2 * Math.cos(a), 18 - 1.6 * Math.sin(a), 11 + 2 * Math.cos(a), 18 + 1.6 * Math.sin(a), "s");
  put(11, 18, "o");
  line(4, 16, 18, 16, "s");
  part(() => { rect(5, 13, 13, 3, "w"); line(5, 13, 17, 13, "y"); put(11, 14, "o"); });
  // 観音開きの扉
  for (const x of [2, 18]) part(() => { rect(x, 4, 3, 9, "y"); rect(x + 1, 6, 1, 5, "w"); });
  part(() => { rect(5, 4, 13, 9, "w"); line(5, 3, 17, 3, "r"); line(7, 2, 15, 2, "r"); put(11, 2, "o"); });
  const cards = [
    ["bbbbbbbbbbb", "bbbbbbbbOOb", "bbbbWbbbOOb", "bbbWWWbbbbb", "bbMWMWMbbbb", "bMMMMMMMbbb", "MMMMMMMMMbb", "GGGGGGGGGGG"],
    ["nnnnnnnnnnn", "nYYnnnnnnnn", "nYYnnnWnWnn", "nnnnnnWnWnn", "nnnnnnWWWnn", "nnnnWWWrWnn", "gggWWWWWggg", "ggggggggggg"]
  ];
  const cur = f < 24 ? 0 : 1, lt = f % 24;
  if (lt < 14) art(cards[cur], 6, 5);
  else {
    const k = (lt - 13) / 11;
    art(cards[1 - cur], 6, 5);
    part(() => art(cards[cur], 6 + Math.round(k * k * 14), 5));
  }
  if (lt < 6) { spark(3, 18, lt < 2 || lt > 3 ? 1 : 2, "o"); spark(19, 18, 1, "O"); }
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
return kamishibai_stage_8bit;
},
function(){
const yogurt_maker_8bit = (() => {
  // ヨーグルトメーカー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#9fc4de", b: "#d8ecf8", l: "#dbe2f0", m: "#b8c2da", w: "#c47a38", v: "#72391f", c: "#fff4d8", u: "#7fc4ee", d: "#3b4262", o: "#ff9f38", n: "#8a4a20", y: "#ffd045", G: "#7ef0a0" };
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
  // 透明蓋
  part(() => { ell(11, 8, 7, 5, "a"); rect(4, 8, 15, 5, "a"); });
  rect(9, 2, 5, 1, "W");
  line(5, 7, 5, 11, "b"); put(6, 5, "b"); put(7, 4, "b"); line(17, 8, 17, 11, "b");
  // 木の匙
  part(() => { line(13, 8, 15, 5, "w"); rect(14, 4, 2, 2, "w"); put(15, 4, "v"); });
  part(() => {
    rect(7, 8, 8, 5, "W"); rect(7, 10, 8, 2, "u"); line(14, 8, 14, 12, "l");
    rect(8, 7, 6, 1, "c"); put(10, 10, "W"); put(11, 10, "W");
  });
  const puff = Math.max(0, Math.sin(ph * 2));
  if (puff > 0.3) { rect(9, 6, 3, 1, "c"); if (puff > 0.8) put(10, 5, "W"); }
  const b = f % 16;
  if (b < 10) put(f < 16 ? 12 : f < 32 ? 9 : 11, b < 5 ? 7 : 6, "W");
  // 本体
  part(() => {
    rect(4, 14, 15, 6, "W"); line(17, 14, 17, 19, "l"); line(18, 14, 18, 19, "m");
    line(4, 19, 18, 19, "l"); line(3, 13, 19, 13, "m");
  });
  rect(7, 15, 9, 3, "d");
  const on = f % 12 < 7;
  put(9, 16, on ? "o" : "n");
  if (on) { glow(8, 16, "y"); glow(9, 15, "y"); glow(9, 17, "y"); }
  for (let k = 0; k < 3; k++) put(11 + k * 2, 16, k <= Math.floor(f / 16) ? "G" : "n");
  rect(5, 20, 3, 1, "d"); rect(15, 20, 3, 1, "d");
  if (f % 24 < 12) spark(2, 4, f % 24 < 4 || f % 24 > 8 ? 1 : 2, "o");
  if ((f + 12) % 24 < 12) spark(20, 10, 1, "u");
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
return yogurt_maker_8bit;
},
function(){
const foot_warmer_8bit = (() => {
  // 足温器　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", v: "#6e3f2a", w: "#96592f", y: "#bb7a42", Y: "#dfa466", t: "#f2cf9c", d: "#5a2014", r: "#b8421a", o: "#f57a1e", O: "#ffb030", e: "#ffe466", l: "#dbe2f0" };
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
  const pulse = (Math.sin(ph * 2) + 1) / 2;
  part(() => {
    ell(11, 12, 8, 3, "y");
    rect(2, 12, 19, 8, "w"); rect(3, 11, 17, 1, "w"); rect(3, 20, 17, 1, "v");
    line(6, 9, 15, 9, "Y"); line(4, 11, 9, 11, "Y");
    line(20, 13, 20, 19, "v");
    for (let x = 4; x < 20; x += 3) { put(x, 12, "y"); put(x + 1, 19, "v"); }
  });
  for (const cx of [6, 16]) {
    part(() => {
      ell(cx, 16, 3.4, 3, "t");
      ell(cx, 16, 2.3, 2.2, "d");
      ell(cx, 17, 2, 1.4, "r");
      ell(cx, 17, pulse > 0.4 ? 1.6 : 1, pulse > 0.7 ? 1.4 : 0.8, "o");
      put(cx, 17, "O");
      if (pulse > 0.5) put(cx, 18, "e");
    });
  }
  rect(10, 13, 3, 2, "W");
  put(11, 13, "o"); put(11, 14, pulse > 0.5 ? "e" : "r");
  // 温かい波線と湯気
  [[5, 0, "O", "o"], [11, 4, "W", "l"], [17, 8, "O", "o"]].forEach(([x, o, c1, c2]) => {
    for (let i = 0; i < 7; i++) {
      const m = (i + o - f + 96) % 12;
      if (m > 8) continue;
      glow(x + Math.round(Math.sin((i - f / 2) * Math.PI / 3)), 7 - i, m % 4 < 2 ? c1 : c2);
    }
  });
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
return foot_warmer_8bit;
},
function(){
const chocolate_fountain_8bit = (() => {
  // チョコレートファウンテン　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#4c2114", b: "#72351c", c: "#9b5128", d: "#d18a52", s: "#cdd7e8", S: "#6f7a9c", t: "#d9ab78", r: "#d02c38", R: "#ff8a74", g: "#35984a", y: "#ffe466", o: "#ffc930" };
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
  function fall(y0, y1, h0, h1) {
    for (let y = y0; y <= y1; y++) {
      const hw = Math.round(h0 + (h1 - h0) * (y - y0) / Math.max(1, y1 - y0));
      for (let x = 11 - hw; x <= 11 + hw; x++) {
        const lane = x - 11 + hw;
        const m = (y - Math.floor(f / 2) + (lane % 3) + 96) % 4;
        put(x, y, m === 0 ? "d" : m === 1 ? "c" : lane % 3 === 2 ? "a" : "b");
      }
    }
  }
  function tray(y, hw) {
    line(11 - hw, y, 11 + hw, y, "s");
    line(11 - hw + 1, y + 1, 11 + hw - 1, y + 1, "S");
    put(11 - hw, y, "W"); put(11 - hw + 1, y, "W");
  }
  part(() => {
    poly([[5, 17], [17, 17], [15, 20], [7, 20]], "s");
    line(8, 20, 14, 20, "S"); line(8, 18, 10, 18, "W");
  });
  part(() => {
    fall(13, 15, 4, 5); tray(16, 7);
    fall(9, 11, 2, 3); tray(12, 5);
    fall(5, 7, 1, 1); tray(8, 3);
    rect(10, 3, 3, 2, "b"); put(10, 3, "d");
    put(11, 2, "s");
  });
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 5) % 16;
    put(7 + i * 4, 16, t < 8 ? "d" : "b");
  }
  // 串の苺
  for (const s of [-1, 1]) {
    const bob = Math.round(Math.sin(ph * 2 + s) * 0.9);
    const x = s < 0 ? 2 : 18;
    part(() => {
      line(11 + s * 8, 10 + bob, 11 + s * 9, 3 + bob, "t");
      art(["ggg", "rrr", "rrr", ".r."], x, 9 + bob);
      put(x, 10 + bob, "R"); put(x + 2, 11 + bob, "y");
      if (s > 0) { rect(x, 11 + bob, 2, 1, "b"); put(x + 1, 12 + bob, "b"); }
    });
  }
  if (f % 24 < 8) spark(6, 4, f % 24 < 3 ? 1 : 2, "o");
  if ((f + 12) % 24 < 8) spark(16, 7, 1, "o");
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
return chocolate_fountain_8bit;
},
function(){
const lemon_sour_8bit = (() => {
  // レモンサワー　12fps・48コマ
  const S = 24, N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", W: "#ffffff", a: "#93b9d8", b: "#bcdcf0", c: "#def0fb", l: "#fffbd8", y: "#f8ec9c", Y: "#ffe466", o: "#ffc930", n: "#e6d26a", u: "#5db4ee" };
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
  part(() => {
    line(16, 8, 19, 8, "b"); line(19, 9, 19, 14, "b"); line(16, 16, 18, 16, "b"); put(19, 15, "b");
    line(16, 9, 18, 9, "a"); line(18, 10, 18, 14, "a"); line(16, 15, 18, 15, "a"); put(17, 8, "W");
  });
  part(() => {
    rect(3, 6, 13, 15, "b");
    rect(4, 7, 11, 12, "y"); line(4, 7, 4, 18, "l"); line(14, 8, 14, 18, "n");
    line(4, 20, 14, 20, "a");
  });
  for (let x = 4; x <= 14; x++) put(x, 7 + (Math.sin(x / 2 + ph * 2) > 0.3 ? 1 : 0), "W");
  // 輪切りレモン
  for (const [x, y] of [[6, 15], [10, 9]]) art([".ooo.", "oYWYo", "oWWWo", "oYWYo", ".ooo."], x - 1, y - 1);
  // 角氷
  const d1 = Math.round(Math.sin(ph)), d2 = Math.round(Math.sin(ph + 2));
  for (const [x, y] of [[5, 9 + d1], [11, 14 + d2]]) art(["WWc", "Wcc", "cca"], x, y);
  for (let i = 0; i < 7; i++) {
    const x = 5 + (i * 4) % 9;
    const y = 18 - ((i * 5 + Math.floor(f * (i % 2 ? 11 : 22) / 48)) % 11);
    put(x, y, "W");
  }
  line(5, 9, 5, 12, "W");
  part(() => { line(3, 5, 15, 5, "c"); put(3, 5, "W"); });
  part(() => {
    ell(16, 5, 3, 3, "o"); ell(16, 5, 2, 2, "Y");
    put(16, 5, "W"); put(16, 4, "l"); put(15, 5, "l"); put(17, 5, "l"); put(16, 6, "l");
  });
  for (let i = 0; i < 3; i++) {
    const t = (f + i * 8) % 24;
    if (t < 10) glow(5 + i * 3, 4 - Math.floor(t / 4), "u");
  }
  if (f % 24 < 10) spark(2, 2, 1, "o");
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
return lemon_sour_8bit;
}
]);
