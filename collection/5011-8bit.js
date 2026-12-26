window.pixelBatch("5011-8bit",[
function(){
const heart_eyes_8bit = (() => {
  // ハートの両目　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", w: "#ffffff", g: "#d4dcf0", p: "#ff5aa0", r: "#d82a78", h: "#ffd0e4", l: "#2a1840", b: "#8a4a30" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    const beat = [2, 3, 2, 1, 0, 1, 2, 2, 1, 0, 0, 0, 1, 2, 3, 2, 1, 0, 0, 0, 0, 0, 1, 1][f % 24];
    for (const side of [0, 1]) {
      const x = side ? 13 : 3;
      const by = 5 - (beat > 1 ? 1 : 0);
      rect(x + 2, by, 4, 1, "b"); put(x + (side ? 6 : 1), by + 1, "b");
      art([
        "..wwww..",
        ".wwwwww.",
        "wwwwwwww",
        "wwwwwwww",
        "wwwwwwww",
        "wwwwwwww",
        ".gwwwwg.",
        "..gggg.."
      ], x, 8);
      line(x + 2, 8, x + 5, 8, "l"); put(x + 1, 9, "l"); put(x + 6, 9, "l"); put(x, 10, "l"); put(x + 7, 10, "l");
      put(x + (side ? 7 : 0), 8, "l"); put(x + (side ? 6 : 1), 7, "l");
      if (beat >= 2) art([".pp.pp.", "phppppr", "pppppr.", ".pppr..", "..pr..."].map(r => r.slice(0, 7)), x + 1, 10);
      else art([".p.p.", "phppr", ".ppr.", "..r.."], x + 2, 11);
      for (let i = 0; i < 3; i++) fx(x + 1 + i * 2 + (side ? 1 : 0), 19, beat > 1 ? "p" : "r");
    }
    for (let k = 0; k < 4; k++) {
      const u = (f + k * 8) % 24;
      const x = [4, 17, 11, 11][k], y = [5, 6, 5, 20][k] - Math.floor(u / 8);
      if (u < 16) { fx(x, y, u < 8 ? "h" : "p"); if (u >= 8) fx(x + 1, y - 1, "p"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return heart_eyes_8bit;
},
function(){
const crookes_tube_8bit = (() => {
  // クルックス管　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", L: "#10503a", M: "#1e8048", N: "#38b460", O: "#7cf490", P: "#dcffd4", s: "#c4cce0", S: "#78849c", y: "#e8b040", T: "#9a5a28", Q: "#6a3818", r: "#e8323c", w: "#ffffff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const fl = [0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0][f % 12];
    line(7, 12, 8, 17, "y"); line(16, 14, 15, 17, "y");
    rect(6, 18, 12, 1, "T"); rect(5, 19, 14, 2, "Q");
    poly([[4, 8], [9, 7.6], [13, 3], [18, 3], [21, 7], [21, 11], [18, 15], [13, 15], [9, 12], [4, 12]], "M");
    ell(16, 9, 4, 4.6, fl ? "O" : "N");
    for (const [ex, ey] of [[17, 4], [20, 9], [17, 14]]) {
      for (let k = 2; k <= 11; k++) {
        if (fl || (k - f + 60) % 3 === 0) put(6 + (ex - 6) * k / 11, 9.5 + (ey - 9.5) * k / 11, (k - f + 60) % 3 === 0 ? "P" : "O");
      }
    }
    // 十字の影と金属板
    const sh = fl ? "M" : "L";
    rect(17, 6, 2, 7, sh); rect(16, 8, 4, 2, sh);
    rect(11, 7, 2, 6, "s"); rect(10, 9, 4, 2, "s"); put(12, 12, "S"); line(12, 13, 12, 14, "S");
    line(13, 4, 17, 3, "P");
    rect(3, 7, 2, 6, "s"); rect(3, 11, 2, 2, "S"); put(5, 9, fl ? "w" : "P"); put(5, 10, "P");
    line(3, 13, 3, 16, "r", fx); line(3, 16, 5, 19, "r", fx);
    if (fl) { fx(15, 1, "O"); fx(21, 4, "O"); fx(21, 14, "O"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return crookes_tube_8bit;
},
function(){
const leyden_jar_8bit = (() => {
  // ライデン瓶　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", c: "#cdeeff", C: "#72b8ee", w: "#ffffff", y: "#ffd24a", Y: "#c8861c", o: "#fff2a8", T: "#a0602c", Q: "#6c3a1a", b: "#38a8ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const t = f % 16;
    const zap = t < 6;
    rect(6, 12, 12, 9, "c"); rect(7, 11, 10, 1, "c"); rect(17, 12, 1, 9, "C");
    rect(6, 15, 12, 5, "y"); rect(15, 15, 3, 5, "Y"); rect(8, 15, 2, 5, "o");
    rect(6, 14, 12, 1, t < 8 ? "w" : "C");
    put(12, 17, "Y"); put(13, 16, "o"); put(11, 18, "Y");
    put(7, 12, "w"); put(7, 13, "w");
    rect(8, 9, 8, 2, "T"); rect(14, 9, 2, 2, "Q");
    rect(11, 7, 2, 2, "Y");
    ell(11.5, 4.8, 2, 2, "y"); put(10, 4, "w"); rect(13, 5, 1, 2, "Y");
    if (zap) {
      for (const s of [-1, 1]) {
        const X = v => 11.5 + s * v;
        const j = (f >> 1) % 2;
        line(X(3.5), 5, X(5.5), 3 + j * 2, "w", fx);
        line(X(5.5), 3 + j * 2, X(7.5), 6 - j * 2, "b", fx);
        line(X(7.5), 6 - j * 2, X(9.5), 4 + j, "b", fx);
      }
      for (let y = 13; y < 20; y += 3) { fx(3, y + (t % 2), "b"); fx(20, y + 1 - (t % 2), "b"); }
    } else {
      const k = t % 4 < 2;
      fx(17, 3, "b"); fx(5, 6, "b");
      if (k) { fx(16, 3, "b"); fx(18, 3, "b"); fx(17, 2, "b"); fx(17, 4, "b"); }
      else { fx(4, 6, "b"); fx(6, 6, "b"); fx(5, 5, "b"); fx(5, 7, "b"); }
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return leyden_jar_8bit;
},
function(){
const voltaic_pile_8bit = (() => {
  // ボルタの電堆　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", T: "#a0602c", Q: "#6c3a1a", c: "#e8743c", C: "#a8441c", s: "#dce4f4", S: "#909cb8", h: "#c8b890", y: "#ffe060", w: "#ffffff", r: "#e02c38", d: "#584868", b: "#48b0ff" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const lit = Math.floor(f / 4) % 6;
    line(10, 3, 13, 2, "r", fx); line(13, 2, 19, 3, "r", fx); line(19, 3, 19, 9, "r", fx);
    line(17, 19, 19, 18, "d", fx); line(19, 18, 19, 14, "d", fx);
    const layers = [["c", "C"], ["s", "S"], ["h", "T"]];
    for (let k = 0; k < 6; k++) {
      const y = 16 - k * 2;
      const [a, b] = lit === k ? ["y", "w"] : layers[k % 3];
      rect(5, y, 10, 1, a); rect(5, y + 1, 10, 1, b);
      put(7, y, "w");
      if (lit === k) { fx(2, y, "y"); fx(17, y, "y"); }
    }
    rect(3, 4, 1, 15, "T"); rect(16, 4, 1, 15, "Q");
    rect(3, 4, 14, 2, "T"); rect(3, 5, 14, 1, "Q");
    rect(9, 3, 2, 1, "y");
    rect(3, 18, 14, 1, "T"); rect(3, 19, 14, 2, "Q");
    rect(18, 9, 2, 2, "y"); rect(18, 13, 2, 2, "y");
    const t = f % 12;
    if (t < 6) {
      fx(19, 11, "w"); fx(18, 12, "w");
      fx(17, 11, "b"); fx(21, 12, "b"); fx(20, 11, "b");
      if (t < 3) { fx(16, 11, "b"); fx(21, 10, "b"); fx(17, 13, "b"); }
    } else fx(19, 12, "b");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return voltaic_pile_8bit;
},
function(){
const chladni_plate_8bit = (() => {
  // クラドニ図形　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", D: "#2c2442", d: "#453a64", s: "#fff0cc", o: "#e8c474", m: "#8090a8", T: "#b06830", Q: "#70401c", w: "#ffffff", y: "#ffd24a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const stroke = Math.round(Math.sin(f / N * TAU * 6) * 2);
    rect(9, 18, 3, 2, "m"); rect(6, 20, 9, 1, "m");
    rect(3, 3, 15, 15, "D"); rect(3, 3, 15, 1, "d"); rect(3, 3, 1, 15, "d");
    let mix = 0, jump = 0;
    if (f >= 20 && f < 28) { jump = Math.sin((f - 20) / 8 * Math.PI); mix = f < 24 ? 0 : 1; }
    else if (f >= 28 && f < 44) mix = 1;
    else if (f >= 44) { jump = Math.max(0.3, Math.sin((f - 44) / 4 * Math.PI)); mix = f < 46 ? 1 : 0; }
    for (let y = -6; y <= 6; y++) {
      for (let x = -6; x <= 6; x++) {
        const ax = Math.abs(x), ay = Math.abs(y);
        const on = mix
          ? (ax === ay && ax <= 2) || ax + ay === 7 || ((ax === 0 || ay === 0) && ax + ay >= 3)
          : ax === 0 || ay === 0 || (ax === 4 && ay <= 4 && ay >= 2) || (ay === 4 && ax <= 4 && ax >= 2);
        if (!on) continue;
        const h = (x + 6) * 7 + (y + 6) * 13;
        if (jump > 0.3) {
          if (h % 4) put(10 + x + (h + f) % 3 - 1, 10 + y + (h * 3 + f) % 3 - 1 - (jump > 0.8 ? 1 : 0), h % 2 ? "s" : "o");
        } else put(10 + x, 10 + y, (h + Math.floor(f / 3)) % 11 ? "s" : "o");
      }
    }
    const by = 10 + stroke;
    line(19, by - 6, 19, by + 6, "w");
    line(20, by - 6, 21, by - 2, "T"); line(21, by - 2, 21, by + 2, "T"); line(21, by + 2, 20, by + 6, "T");
    rect(19, by + 5, 2, 2, "Q");
    if (Math.abs(stroke) < 2) { fx(19, by - 8, "y"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return chladni_plate_8bit;
},
function(){
const stirling_engine_8bit = (() => {
  // スターリングエンジン　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", T: "#b06830", Q: "#70401c", y: "#ffd24a", Y: "#c0861c", s: "#dce4f4", S: "#8490ac", c: "#bfe8ff", C: "#72b4e8", o: "#ff7a1e", w: "#ffffff", r: "#e83c28" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const a = f / N * TAU * 3;
    const fl = Math.round(Math.sin(f / N * TAU * 8));
    rect(3, 18, 18, 1, "T"); rect(3, 19, 18, 2, "Q");
    rect(11, 12, 2, 6, "S"); rect(15, 9, 2, 9, "Y");
    ell(6, 16.4, 2.4, 1.4, "c"); rect(5, 14, 3, 1, "y");
    rect(5, 12, 3, 2, "o"); put(6 + fl, 11, "r"); put(6, 13, "y");
    rect(3, 7, 9, 4, "c"); rect(3, 10, 9, 1, "C");
    const dp = Math.round(Math.sin(a) * 1.4);
    rect(6 + dp, 8, 3, 2, "S"); line(9 + dp, 9, 11, 9, "S");
    put(4, 7, "w"); put(5, 7, "w");
    rect(12, 7, 2, 5, "y"); rect(13, 7, 1, 5, "Y");
    const pp = Math.round(Math.cos(a));
    rect(7, 4 + pp, 4, 3 - pp, "s"); rect(10, 4 + pp, 1, 3 - pp, "S");
    const cx = 15.5, cy = 8;
    for (let y = 3; y <= 13; y++) {
      for (let x = 11; x <= 21; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= 4.7 && d >= 3.2) put(x, y, x + y > 25 ? "Y" : "y");
        else if (d < 3.2) put(x, y, "K");
      }
    }
    for (let k = 0; k < 3; k++) {
      const b = a + k * TAU / 3;
      line(cx, cy, cx + Math.cos(b) * 3, cy + Math.sin(b) * 3, k ? "Y" : "w");
    }
    put(cx, cy, "s");
    line(10, 5 + pp, cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, "s");
    put(cx + Math.cos(a) * 2, cy + Math.sin(a) * 2, "r");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stirling_engine_8bit;
},
function(){
const stone_skipping_8bit = (() => {
  // 水切り遊び　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", F: "#1c58b0", H: "#2f86e0", I: "#62b8f8", J: "#c4ecff", w: "#ffffff", s: "#c0c8d8", S: "#747c94", g: "#38a048", G: "#1e6c30" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const t = f / N, u0 = (f + 28) % N;
    ell(11.5, 15, 9, 5, "F");
    ell(11.5, 14.6, 8, 4, "H");
    for (let k = 0; k < 6; k++) {
      const x = 5 + (k * 7) % 12 + Math.round(Math.sin(t * TAU * 2 + k)), y = 12 + (k * 5) % 7;
      put(x, y, "I"); put(x + 1, y, "I");
    }
    const hits = [[16, 15], [11, 14], [7, 13]], times = [8, 22, 34];
    hits.forEach(([hx, hy], k) => {
      const age = (u0 - times[k] + N) % N;
      if (age < 24) {
        const rx = 1.4 + age * 0.14;
        for (let a = 0; a < TAU; a += 0.2) {
          if (age > 16 && Math.floor(a * 2.5) % 2) continue;
          const x = Math.round(hx + Math.cos(a) * rx), y = Math.round(hy + Math.sin(a) * rx * 0.5);
          if (g[y] && g[y][x]) put(x, y, age < 12 ? "w" : "J");
        }
      }
      if (age < 6) {
        const h = [2, 3, 4, 3, 2, 1][age];
        fx(hx, hy - h, "w"); fx(hx - 2, hy - h + 1, "J"); fx(hx + 2, hy - h + 1, "J"); fx(hx, hy - h + 1, "I");
      }
    });
    const path = [[0, 18, 7], [8, 16, 14], [22, 11, 13], [34, 7, 12], [48, 4, 9]];
    function pos(u) {
      u = ((u % N) + N) % N;
      let k = 0;
      while (k < 3 && u >= path[k + 1][0]) k++;
      const p = path[k], q = path[k + 1], r = (u - p[0]) / (q[0] - p[0]);
      const h = [0, 7, 5, 4][k];
      if (k === 0) return [18 - r * 2, 7 + 7 * r * r];
      return [p[1] + (q[1] - p[1]) * r, p[2] + (q[2] - p[2]) * r - Math.sin(r * Math.PI) * h];
    }
    const [x, y] = pos(u0);
    for (let k = 1; k <= 2; k++) {
      const [qx, qy] = pos(u0 - k * 2);
      if (Math.abs(qx - x) < 8) fx(qx + 1, qy, "I");
    }
    const sx = Math.round(x), sy = Math.round(y);
    rect(sx - 1, sy - 1, 3, 1, "s"); rect(sx - 2, sy, 5, 1, "S"); put(sx - 1, sy, "s"); put(sx, sy - 1, "w");
    line(4, 18, 3, 14, "g"); line(5, 18, 6, 15, "g"); put(4, 17, "G");
    rect(4, 19, 3, 2, "S"); put(4, 19, "s"); rect(17, 19, 2, 1, "s");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return stone_skipping_8bit;
},
function(){
const hopscotch_8bit = (() => {
  // けんけんぱ　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", B: "#646a88", C: "#868ca8", D: "#aab0c8", w: "#ffffff", y: "#ffd83a", o: "#ff9a2e", s: "#d4dcec", S: "#8890a8", b: "#62c8f8", p: "#ff8ab0" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(rows, x, y, flip) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        const c = row[flip ? row.length - 1 - i : i];
        if (c !== ".") put(x + i, y + j, c);
      }
    });
  }

  function scene(f) {
    poly([[6, 3], [18, 3], [20.6, 20], [3, 20]], "C");
    rect(3, 20, 18, 1, "B");
    for (const [x, y] of [[7, 5], [16, 7], [5, 14], [18, 13], [6, 18], [17, 17]]) put(x, y, "D");
    const step = Math.floor(f / 8) % 6;
    const rings = [[[11, 17]], [[11, 13]], [[8, 9], [15, 9]], [[11, 5]]];
    rings.forEach((group, k) => group.forEach(([cx, cy]) => {
      const on = step === k;
      art([".cccc.", "c....c", ".cccc."].map(r => r.replace(/c/g, on ? "y" : "w")), cx - 2, cy - 1);
      if (step >= k) {
        const c = on ? "o" : "b";
        put(cx, cy, c); put(cx + 1, cy, c);
      }
      if (on && f % 8 < 4) { fx(cx - 3, cy - 2, "y"); fx(cx + 4, cy + 1, "y"); }
    }));
    rect(14, 5, 3, 2, "S"); put(14, 5, "s"); put(15, 4, "s");
    line(17, 19, 19, 17, "p");
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return hopscotch_8bit;
},
function(){
const tug_of_war_8bit = (() => {
  // 綱引き　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", U: "#d8a048", V: "#f4cc78", T: "#966024", r: "#e8323c", R: "#a0142c", s: "#ffcc9c", q: "#d8885c", b: "#2f78e0", g: "#e8c480", G: "#b8884c", w: "#ffffff", c: "#62c8f8" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const dx = Math.round(Math.sin(ph * 2) * 2);
    const strain = Math.sin(ph * 4);
    ell(11.5, 19, 8, 1.6, "g"); rect(11, 18, 1, 3, "w");
    for (let x = 3; x <= 20; x++) {
      for (let j = 0; j < 4; j++) {
        const u = (((x - dx + j) % 4) + 4) % 4;
        put(x, 8 + j, u === 0 ? "T" : j === 0 ? "V" : "U");
      }
    }
    const rx = 11 + dx;
    const wave = Math.round(Math.sin(ph * 6) * 0.8);
    line(rx, 13, rx - 2 - wave, 17, "r"); line(rx + 1, 13, rx - 1 - wave, 17, "R");
    line(rx + 1, 13, rx + 3 - wave, 17, "r");
    rect(rx, 6, 2, 8, "r"); rect(rx + 1, 6, 1, 8, "R");
    for (const side of [0, 1]) {
      const x = (side ? 16 : 3) + Math.round(dx * 0.4);
      const x0 = Math.max(3, Math.min(16, x));
      const sleeve = side ? "r" : "b";
      rect(side ? x0 + 2 : x0, 14, 3, 3, sleeve);
      rect(side ? x0 + 1 : x0, 13, 3, 2, "s");
      rect(x0, 7, 5, 6, "s");
      for (const i of [1, 3]) line(x0 + i, 7, x0 + i, 9, "q");
      line(x0, 10, x0 + 4, 10, "q");
      if (Math.abs(strain) > 0.7) { fx(x0 + 1, 4, "c"); fx(x0 + 1, 5, "c"); fx(x0 + 3, 5, "c"); }
    }
    for (let k = 0; k < 6; k++) {
      const t = (f + k * 5) % 16, s = k % 2 ? 1 : -1;
      fx(11.5 + s * (3.5 + (k % 3) + t * 0.2), 19 - Math.sin(t / 16 * Math.PI) * (2 + k % 2), t < 8 ? "g" : "G");
    }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return tug_of_war_8bit;
},
function(){
const beetle_wrestling_8bit = (() => {
  // 虫相撲　12fps・48コマ
  const S = 24, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = { K: "#251728", T: "#b06c30", Q: "#74421c", u: "#e8b470", a: "#6a2008", b: "#c0481c", c: "#ff8a3c", d: "#38244c", e: "#604880", h: "#9880c0", g: "#38a848", w: "#ffffff", y: "#ffd83a" };
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 輪郭を付けない光・粒
  function fx(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) post.push([x, y, c]);
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.05) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c, plot = put) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) plot(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }

  function scene(f) {
    const ph = f / N * TAU;
    const push = Math.round(Math.sin(ph * 4) * 0.8);
    const up = f >= 16 && f < 36 ? Math.round(Math.sin((f - 16) / 20 * Math.PI) * 4) : 0;
    rect(5, 15, 16, 5, "T"); rect(5, 19, 16, 1, "Q");
    line(10, 17, 13, 17, "Q"); line(15, 18, 18, 18, "Q"); line(16, 16, 18, 16, "Q");
    ell(5, 17.4, 2.4, 3, "u"); rect(4, 16, 3, 3, "T"); put(5, 17, "u");
    rect(17, 20, 3, 1, "g");
    // カブトムシ（左）
    const lx = 6 + push, tip = 6 - Math.round(up * 0.3);
    line(lx - 1, 13, lx - 2, 14, "a"); line(lx + 2, 13, lx + 3, 14, "a");
    ell(lx, 11, 2.6, 2.2, "b"); line(lx - 1, 10, lx, 9, "c");
    rect(lx + 3, 10, 1, 3, "a"); put(lx + 2, 10, "w");
    line(lx + 4, 10, lx + 5, 8, "b"); line(lx + 5, 8, lx + 4, tip, "b");
    put(lx + 3, tip - 1, "c"); put(lx + 5, tip - 1, "c");
    // クワガタ（右）
    const rx = 17 + push, ry = 11 - up;
    for (const k of [-1, 2]) line(rx + k, ry + 2, rx + k + (k > 0 ? 1 : -1), up ? ry + 4 : 14, "d");
    ell(rx + 0.5, ry, 2.6, 2.2, "e"); line(rx, ry - 2, rx + 2, ry - 1, "h"); line(rx + 1, ry - 1, rx + 1, ry + 2, "d");
    rect(rx - 3, ry - 1, 1, 3, "d"); put(rx - 3, ry - 1, "w");
    line(rx - 4, ry - 1, rx - 5, ry - 3, "e"); put(rx - 6, ry - 2, "e");
    line(rx - 4, ry + 1, rx - 5, ry + 2, "e"); put(rx - 6, ry + 1, "e");
    if (up > 2) {
      fx(11, 3, "w"); fx(10, 3, "y"); fx(12, 3, "y"); fx(11, 2, "y"); fx(11, 4, "y");
      fx(14, 13, "u"); fx(17, 13, "u"); fx(19, 12, "u");
    } else if (push) { fx(10, 4, "y"); fx(11, 5, "y"); fx(13, 4, "y"); }
  }

  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let c = g[y][x];
        if (!c && ((x > 0 && g[y][x - 1]) || (x < S - 1 && g[y][x + 1]) || (y > 0 && g[y - 1][x]) || (y < S - 1 && g[y + 1][x]))) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
  }

  return function(frame = 0) {
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return beetle_wrestling_8bit;
}
]);
