window.pixelBatch("5531-8bit",[
function(){
const quoll_8bit = (() => {
  // 白斑のフクロネコ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#3a2220", b: "#80502f", c: "#a8713f", d: "#cf9a5e", t: "#f0dcc0", u: "#fff8ea", p: "#d8637a", q: "#ff9aac", w: "#4a3024", x: "#74503a", y: "#9c7250", h: "#53a04c", i: "#8fd06a", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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

  function scene(f) {
    const ph = f * TAU / N;
    const wag = Math.sin(ph * 2);
    part(() => {
      const xs = [6, 4, 3, 2, 2, 2, 3, 3, 4, 4];
      xs.forEach((x, i) => {
        const k = i / 9;
        const dx = Math.round(wag * k * k * 1.2);
        rect(x + dx, 13 - i, 2, 1, "b");
        if (i % 3 === 1) put(x + dx, 13 - i, "c");
      });
    });
    part(() => { rect(5, 15, 2, 2, "a"); rect(12, 15, 2, 2, "a"); });
    part(() => {
      ell(9, 12.5, 5.2, 3.4, (nx, ny) => (ny > 0.55 ? "t" : ny < -0.3 ? "c" : "b"));
      rect(6, 10, 2, 2, "u"); rect(9, 12, 2, 1, "u"); put(10, 10, "u"); put(6, 13, "u"); put(12, 13, "u");
    });
    part(() => { rect(7, 15, 2, 2, "c"); put(9, 16, "q"); rect(13, 14, 2, 3, "c"); put(15, 16, "q"); });
    const tw = f % 12 < 6 ? 0 : -1;
    const ear = f % 24 >= 20 ? 1 : 0;
    part(() => { rows([".cc", "cpc", "cqc"], 10, 3 + ear); });
    part(() => {
      ell(13.5, 9, 3.8, 3.6, (nx, ny) => (ny < -0.2 ? "d" : "c"));
      rows(["dd", "tttt", "ttt"], 15, 9 + tw);
      put(12, 7, "u"); put(11, 9, "u");
    });
    part(() => { rows([".cc.", "cqpc", ".qc."], 13, 3 - ear); });
    part(() => { put(18, 9 + tw, "q"); put(19, 9 + tw, "p"); put(18, 10 + tw, "p"); put(19, 10 + tw, "p"); });
    const bl = f % 48;
    if (bl === 30 || bl === 31) rect(14, 9, 2, 1, "K");
    else { rect(14, 8, 2, 2, "K"); put(14, 8, "W"); }
    part(() => {
      rect(2, 17, 18, 2, "x");
      rect(3, 17, 14, 1, "y");
      put(6, 18, "w"); put(12, 18, "w");
    });
    put(3, 19, "h"); put(2, 19, "i"); put(17, 19, "h"); put(18, 19, "i"); put(19, 19, "h");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return quoll_8bit;
},
function(){
const dialysis_machine_8bit = (() => {
  // 人工透析装置　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#6c7492", b: "#98a2bc", c: "#c3cbdc", d: "#e6ebf4", e: "#ffffff", n: "#123040", g: "#2fd06a", h: "#b6ffc8", i: "#1d6a40", r: "#8c1226", s: "#d22a3a", t: "#ff6a62", u: "#ffc0b8", y: "#ffc83c" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  const tubes = [
    [[7, 14], [5, 15], [3, 14], [2, 12], [2, 9], [3, 8]],
    [[11, 14], [13, 15], [15, 15], [17, 14]],
    [[18, 6], [18, 3], [17, 2], [15, 2], [14, 3]]
  ];

  function scene(f) {
    const ph = f * TAU / N;
    part(() => { rect(5, 19, 2, 1, "a"); rect(12, 19, 2, 1, "a"); });
    part(() => {
      rect(4, 3, 12, 15, "d");
      rect(4, 3, 12, 1, "e");
      rect(15, 4, 1, 14, "c");
      rect(4, 17, 12, 1, "b");
    });
    part(() => {
      rect(5, 4, 10, 5, "n");
      let last = 7;
      for (let x = 5; x < 15; x++) {
        const m = (x + f) % 12;
        const y = m === 4 ? 5 : m === 5 ? 8 : m === 6 ? 6 : 7;
        line(x, x === 5 ? y : last, x, y, "g");
        last = y;
      }
    });
    part(() => { ell(9, 13.5, 3.6, 3.6, "c"); ell(9, 13.5, 2.6, 2.6, "a"); });
    const a = ph * 3;
    line(9 - Math.cos(a) * 2.2, 13.5 - Math.sin(a) * 2.2, 9 + Math.cos(a) * 2.2, 13.5 + Math.sin(a) * 2.2, "d");
    put(9 + Math.cos(a) * 2.2, 13.5 + Math.sin(a) * 2.2, "e");
    put(9 - Math.cos(a) * 2.2, 13.5 - Math.sin(a) * 2.2, "e");
    for (const p of tubes) {
      let i = 0;
      for (let k = 0; k < p.length - 1; k++) {
        const [x0, y0] = p[k], [x1, y1] = p[k + 1];
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let j = 0; j < n; j++, i++) {
          const m = (((i - f) % 6) + 6) % 6;
          put(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n, m < 2 ? "t" : m === 2 ? "u" : "s");
        }
      }
    }
    part(() => {
      rect(17, 7, 3, 9, "d");
      rect(18, 8, 1, 7, "s");
      put(18, 8 + (f % 12 < 6 ? Math.floor(f / 2) % 3 + 1 : Math.floor(f / 2) % 3 + 4), "u");
      rect(17, 6, 3, 1, "s"); rect(17, 15, 3, 1, "s");
    });
    const on = f % 12 < 6;
    rect(13, 10, 2, 2, on ? "g" : "i");
    if (on) put(13, 10, "h");
    put(14, 13, "y"); put(14, 15, f % 24 < 12 ? "b" : "a");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return dialysis_machine_8bit;
},
function(){
const siphon_demo_8bit = (() => {
  // サイフォンの原理実験　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#1f5aa8", b: "#2f86d8", c: "#57b4f4", d: "#a6e2ff", e: "#e6f8ff", g: "#8ea4c4", h: "#c6d6ec", w: "#6b3b22", x: "#9c5c30", y: "#c98945", m: "#6c7492", n: "#c3cbdc", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  const pipe = [];
  for (let y = 9; y >= 4; y--) pipe.push([7, y]);
  pipe.push([8, 3], [9, 2], [10, 2], [11, 2], [12, 2], [13, 3]);
  for (let y = 4; y <= 16; y++) pipe.push([14, y]);

  function scene(f) {
    const refill = f >= 36;
    const k = refill ? 1 - (f - 36) / 12 : f / 36;
    const hi = Math.round(6 + k * 4);
    const lo = Math.round(18 - k * 3);
    part(() => { rect(2, 12, 10, 1, "y"); rect(3, 13, 2, 7, "x"); rect(9, 13, 2, 7, "x"); rect(5, 16, 4, 1, "w"); });
    part(() => {
      rect(2, 4, 9, 8, "h");
      rect(3, 4, 7, 7, "e");
      rect(3, hi, 7, 11 - hi, "b");
      rect(3, hi, 7, 1, "d");
      rect(8, hi + 1, 2, 10 - hi, "a");
      put(3, 5, "W"); put(3, 6, "W");
    });
    part(() => {
      for (let y = 14; y <= 19; y++) {
        const inset = y === 19 ? 2 : y === 18 ? 1 : 0;
        rect(11 + inset, y, 9 - inset * 2, 1, y < lo ? "e" : y === lo ? "d" : "b");
        if (y > lo) rect(17 - inset, y, 2, 1, "a");
        put(11 + inset, y, "h"); put(19 - inset, y, "h");
      }
    });
    pipe.forEach(([x, y], i) => {
      const m = (((i - f * 2) % 8) + 8) % 8;
      put(x, y, m < 2 ? "W" : m < 5 ? "d" : "c");
    });
    const q = (f % 8) / 8;
    dot(13 - q * 1.6, lo - 1 - q * 2, "c"); dot(15 + q * 1.6, lo - 1 - q * 2, "c");
    part(() => { rect(2, 2, 3, 1, "n"); put(4, 3, "n"); put(2, 1, "m"); });
    if (refill) for (let y = 4; y < hi; y++) put(4, y, (y + f) % 3 === 0 ? "d" : "c");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return siphon_demo_8bit;
},
function(){
const shuka_cloth_8bit = (() => {
  // マサイの赤い格子布　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", r: "#8e1220", s: "#c41c28", t: "#e8332f", n: "#141c4a", m: "#26307a", a: "#4a2418", b: "#6e3a22", c: "#96542e", y: "#ffd23c", g: "#2fa860", v: "#2f7ad8", o: "#ff8a24", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function plaid(x, y) {
    const vx = ((x % 4) + 4) % 4 === 0, hy = ((y % 4) + 4) % 4 === 0;
    return vx && hy ? "n" : vx || hy ? "m" : (x + y) % 4 === 0 ? "t" : "s";
  }

  function scene(f) {
    const ph = f * TAU / N;
    const wave = (x) => Math.sin(x * 0.7 - ph * 3);
    part(() => {
      for (let x = 12; x <= 19; x++) {
        const k = (x - 12) / 7;
        const top = Math.round(9 + k + wave(x) * 1.3 * k);
        const bot = Math.round(17 - k * 4 + wave(x + 2) * 1.3 * k);
        const off = Math.round(wave(x) * k);
        for (let y = top; y <= bot; y++) put(x, y, plaid(x + 1, y - off));
      }
    });
    part(() => { rect(8, 17, 1, 2, "b"); rect(12, 17, 1, 2, "b"); rect(7, 19, 2, 1, "o"); rect(12, 19, 2, 1, "o"); });
    part(() => {
      const sw = Math.round(Math.sin(ph * 2));
      for (let y = 9; y <= 17; y++) {
        const half = Math.min(5, 3 + Math.floor((y - 9) / 2));
        const shift = y > 14 ? sw : 0;
        for (let x = 11 - half; x < 10 + half; x++) put(x + shift, y, plaid(x + 2, y + 2));
      }
    });
    part(() => { line(7, 10, 13, 16, "r"); line(8, 10, 14, 16, "s"); });
    part(() => { line(6, 11, 4, 13, "c"); });
    part(() => { line(3, 3, 3, 19, "b"); rect(3, 13, 2, 2, "c"); });
    const bob = Math.round(Math.sin(ph * 2) * 0.6);
    part(() => {
      ell(10.5, 5.5 + bob, 3.4, 3.4, "c");
      rect(8, 2 + bob, 6, 2, "a");
      put(7, 6 + bob, "b"); put(14, 6 + bob, "b");
    });
    for (let i = 0; i < 6; i++) put(8 + i, 3 + bob, i % 2 ? "y" : "s");
    if (f % 48 === 25 || f % 48 === 26) { put(9, 6 + bob, "a"); put(12, 6 + bob, "a"); }
    else { put(9, 5 + bob, "K"); put(9, 6 + bob, "K"); put(12, 5 + bob, "K"); put(12, 6 + bob, "K"); }
    put(10, 7 + bob, "W"); put(11, 7 + bob, "W");
    put(7, 7 + bob, "y"); put(14, 7 + bob, "y");
    part(() => {
      rows(["WW....WW", ".yoyyoy.", "..vggv.."], 7, 9);
    });
    if (f % 16 < 4) spark(9 + Math.floor(f / 16), 13, 0, "y", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return shuka_cloth_8bit;
},
function(){
const tooth_section_8bit = (() => {
  // 歯の断面　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#9fb4d0", b: "#d5e2f0", c: "#f2f7fc", n: "#e3ab45", o: "#f7cd68", p: "#ffe59a", s: "#d8303e", t: "#ff6a64", g: "#b84e66", h: "#e4788a", i: "#ffa6ae", y: "#fff36a", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    const t = f % 24;
    const beat = t < 3 || (t >= 6 && t < 9);
    part(() => {
      const spans = [[5, 8, 13, 16], [4, 17], [3, 18], [3, 18], [3, 18], [3, 18], [3, 18], [4, 17], [4, 17], [5, 16]];
      spans.forEach((s, j) => {
        for (let k = 0; k < s.length; k += 2) {
          for (let x = s[k]; x <= s[k + 1]; x++) put(x, 2 + j, x < 6 ? "W" : x > 16 ? "a" : x > 14 ? "b" : "c");
        }
      });
      for (let y = 12; y <= 19; y++) {
        const d = y > 17 ? 1 : 0;
        rect(5 + d, y, 4 - d, 1, "o"); rect(13, y, 4 - d, 1, "o");
        put(5 + d, y, "p"); put(16 - d, y, "n");
      }
      rect(8, 12, 6, 1, "o");
    });
    for (let y = 5; y <= 11; y++) {
      const d = y < 6 ? 1 : 0;
      rect(6 + d, y, 10 - d * 2, 1, "o");
      put(6 + d, y, "p"); put(15 - d, y, "n");
    }
    const pulp = beat ? "t" : "s";
    part(() => {
      rows(["pp..pp", "pppppp", "pppppp", ".pppp.", ".p..p.", "pp..pp"].map((r) => r.replace(/p/g, pulp)), 8, 7);
      line(8, 13, 7, 17, pulp);
      line(13, 13, 14, 17, pulp);
    });
    const paths = [[[7, 17], [8, 13], [9, 10], [10, 9]], [[14, 17], [13, 13], [12, 10], [11, 9]]];
    for (const p of paths) {
      const k = (t / 24) * (p.length - 1);
      const i = Math.floor(k), q = k - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * q, y = p[i][1] + (p[i + 1][1] - p[i][1]) * q;
      put(x, y, "y");
    }
    part(() => {
      rows(["hih.", "hhhh", "hhh.", "hhh.", ".gg.", "gggg"], 2, 13);
      rows([".hih", "hhhh", ".hhh", ".hhh", ".gg.", "gggg"], 16, 13);
    });
    rect(5, 4, 1, 3, "W"); put(6, 3, "W");
    if (beat) {
      const r = (t % 6) + 1;
      spark(11, 9, 1, "y", "W");
      for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 0], [1, 0]]) dot(11 + dx * (1 + r), 9 + dy * r, "y");
    }
    if (t >= 12 && t < 18) spark(17, 3, t < 15 ? 1 : 0, "b", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return tooth_section_8bit;
},
function(){
const senet_board_8bit = (() => {
  // 古代エジプトのセネト盤　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#14306a", b: "#1f4c9c", c: "#3370c4", d: "#58a0e0", w: "#6b3b22", x: "#9c5c30", y: "#c98945", z: "#e9b56a", m: "#a87c1c", n: "#dcae2e", o: "#ffd956", p: "#fff2a8", s: "#bda98c", t: "#e8dcc0", u: "#fffaea", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  const cone = (x, y) => part(() => rows([".u.", ".u.", "uts", "uts"], x - 1, y - 3));
  const spool = (x, y) => part(() => rows(["pom", ".n.", "onm"], x - 1, y - 2));

  function scene(f) {
    part(() => {
      rect(2, 8, 18, 7, "b");
      rect(2, 15, 18, 2, "a");
      for (let x = 4; x < 19; x += 3) put(x, 15, "o");
    });
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) rect(2 + i * 3, 8 + r * 2 + (r > 0 ? 0 : 0), 2, 2, (i + r) % 2 ? "c" : "d");
    }
    put(2, 17, "x"); put(3, 17, "w"); put(19, 17, "x"); put(18, 17, "w");
    spool(16, 9);
    cone(3, 9);
    spool(6, 13);
    cone(18, 14);
    const step = Math.floor(f / 8), q = (f % 8) / 8;
    const stops = [6, 8, 10, 12, 14, 15, 6];
    const hx = stops[step] + (stops[step + 1] - stops[step]) * q;
    const hy = 12 - Math.sin(q * Math.PI) * (step === 5 ? 7 : 4);
    cone(Math.round(hx), Math.round(hy));
    const rolling = f < 24;
    for (let i = 0; i < 3; i++) {
      const x = 2 + i * 7;
      const phase = (f + i * 5) * TAU / 16;
      const hop = rolling ? Math.round(Math.abs(Math.sin(phase))) : 0;
      const tilt = rolling ? Math.round(Math.sin(phase + i)) : 0;
      const face = rolling ? Math.floor((f + i * 3) / 3) % 2 : i % 2;
      part(() => line(x, 19 - hop - Math.max(0, tilt), x + 3, 19 - hop - Math.max(0, -tilt), face ? "z" : "x"));
    }
    if (step === 5 && q > 0.5) spark(15, 3, 1, "o", "W");
    if (f >= 40) spark(6, 5, f % 4 < 2 ? 0 : 1, "p", "W");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return senet_board_8bit;
},
function(){
const church_pew_8bit = (() => {
  // 礼拝堂の木の長椅子　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#2c1612", b: "#4a2418", c: "#6b3620", d: "#8c4c2a", e: "#b06c3a", h: "#d89a58", m: "#8a2038", r: "#a8324a", s: "#e8607a", y: "#d99c2c", z: "#ffd75a", u: "#2c7c9c", v: "#62c4d8", q: "#fff4c4", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }
  function side(x) {
    part(() => {
      rect(x, 6, 4, 14, "c");
      rect(x + 1, 5, 2, 1, "c");
      rect(x, 6, 1, 13, "e");
      rect(x + 3, 7, 1, 12, "b");
      rect(x + 1, 9, 2, 7, "b");
      put(x + 1, 12, "d"); put(x + 2, 12, "d");
      rect(x, 18, 4, 1, "h");
    });
    part(() => rows(["he", "dc"], x + 1, 2));
  }

  function scene(f) {
    part(() => {
      rect(5, 4, 12, 9, "c");
      rect(5, 4, 12, 1, "h");
      rect(5, 5, 12, 1, "d");
      for (let y = 8; y < 12; y += 3) { rect(5, y, 12, 1, "e"); rect(5, y + 1, 12, 1, "b"); }
    });
    part(() => { rect(5, 12, 12, 2, "e"); rect(5, 12, 12, 1, "h"); });
    part(() => { rect(5, 15, 12, 2, "c"); rect(5, 15, 12, 1, "d"); });
    part(() => { rect(9, 11, 4, 3, "m"); put(10, 12, "z"); put(11, 12, "z"); });
    side(2);
    side(16);
    const pos = -7 + ((f + 22) % 48) * 0.75;
    const map = [{ b: "m", c: "r", d: "r", e: "s", h: "q" }, { b: "y", c: "y", d: "z", e: "z", h: "q" }, { b: "u", c: "u", d: "v", e: "v", h: "q" }];
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const k = x + y * 0.6 - pos;
        if (k < 0 || k >= 6) continue;
        const i = y * S + x;
        const band = map[Math.floor(k / 2)];
        if (band[g[i]]) g[i] = band[g[i]];
      }
    }
    for (const [x, y, off] of [[7, 13, 0], [14, 14, 16], [9, 4, 32], [15, 6, 8], [3, 3, 40]]) {
      const k = (f + off) % 48;
      if (k < 9) spark(x, y, k >= 3 && k < 6 ? 1 : 0, "z", "W");
    }
    for (let i = 0; i < 3; i++) dot(7 + i * 4 + Math.sin(f * TAU / N + i), 1 + Math.floor((i * 2 + f / 12) % 3), "z");
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return church_pew_8bit;
},
function(){
const teh_tarik_8bit = (() => {
  // 高く注ぐ泡ミルクティー　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#545c74", b: "#7e88a2", c: "#aeb8cc", d: "#d8e0ec", e: "#ffffff", m: "#6e3618", n: "#a85c28", o: "#d0864a", p: "#e8b47a", q: "#f8dcb0", u: "#fff6e6" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function cup(x, y, tip, side, foam, f) {
    part(() => {
      for (let j = 0; j < 6; j++) {
        const lean = tip ? Math.round((2.5 - j) * 0.6) * -side : 0;
        const inset = j === 5 ? 1 : 0;
        for (let i = inset; i < 6 - inset; i++) put(x + i + lean, y + j, i < 1 ? "c" : i < 3 ? "e" : i < 4 ? "d" : i < 5 ? "c" : "b");
      }
      const lean = tip ? Math.round(1.5) * -side : 0;
      rect(x + lean, y, 6, 1, "a");
      rect(x + 1 + lean, y, 4, 1, "n");
      const hx = side < 0 ? x - 1 : x + 6;
      put(hx, y + 2, "b"); put(hx + side, y + 3, "b"); put(hx, y + 4, "b");
    });
    if (foam) {
      const k = Math.floor(f / 3) % 2;
      part(() => {
        rect(x, y - 1, 6, 2, "u");
        rect(x + 1 + k, y - 2, 3, 1, "u");
        put(x + 1, y, "q"); put(x + 4, y - k, "p"); put(x + 3, y - 2, "q");
      });
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const c = Math.cos(ph);
    const yr = Math.round(9 - 5.5 * c), yl = Math.round(9 + 5.5 * c);
    const rightHigh = c > 0;
    const flow = Math.abs(c) > 0.3;
    cup(3, yl, flow && !rightHigh, -1, rightHigh && flow, f);
    cup(12, yr, flow && rightHigh, 1, !rightHigh && flow, f);
    if (flow) {
      const sx = rightHigh ? 11 : 10, sy = (rightHigh ? yr : yl);
      const ex = rightHigh ? 6 : 15, ey = (rightHigh ? yl : yr) - 2;
      const dir = rightHigh ? -1 : 1;
      part(() => {
        let px = sx, py = sy;
        for (let i = 1; i <= 16; i++) {
          const t = i / 16;
          const mx = sx + dir * 5, my = sy;
          const x = (1 - t) * (1 - t) * sx + 2 * t * (1 - t) * mx + t * t * ex;
          const y = (1 - t) * (1 - t) * sy + 2 * t * (1 - t) * my + t * t * ey;
          line(px, py, x, y, ((i - f) % 5 + 5) % 5 < 2 ? "p" : "o");
          line(px + 1, py, x + 1, y, "n");
          px = x; py = y;
        }
      });
      for (let i = 0; i < 3; i++) {
        const k = ((f + i * 4) % 12) / 12;
        const s = i % 2 ? 1 : -1;
        dot(ex + s * (2 + k * 3), ey - 1 - Math.sin(k * Math.PI) * 2, i ? "p" : "q");
      }
    }
    for (let i = 0; i < 2; i++) {
      const k = ((f + i * 24) % 48) / 48;
      if (k < 0.7) dot(10 + i * 2 + Math.sin(k * TAU), 19 - k * 3, "d");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return teh_tarik_8bit;
},
function(){
const hammer_bench_8bit = (() => {
  // とんとん大工さん台　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", a: "#6b3b22", b: "#9c5c30", c: "#c98945", d: "#e9b56a", e: "#fbd998", r: "#a3162a", s: "#e8413a", t: "#ff8a70", m: "#b47a10", n: "#ffc22c", o: "#ffe880", u: "#1f55a8", v: "#3a86e0", w: "#8cc8ff", g: "#1f7a44", h: "#38b45c", i: "#9ce88c", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const cols = [["r", "s", "t"], ["m", "n", "o"], ["u", "v", "w"], ["g", "h", "i"]];
    const xs = [3, 7, 12, 16];
    const t = f % 12, cur = Math.floor(f / 12) % 4;
    const depth = (i) => {
      const since = (((f - i * 12 - 4) % 48) + 48) % 48;
      if (since < 30) return 1;
      if (since < 34) return 1 - (since - 29) / 4;
      return 0;
    };
    xs.forEach((x, i) => {
      const h = 1 + Math.round(depth(i) * 3);
      part(() => { rect(x, 15, 3, h, cols[i][1]); put(x + 2, 15, cols[i][0]); rect(x, 14 + h, 3, 1, cols[i][0]); });
    });
    part(() => { rect(2, 13, 18, 2, "c"); rect(2, 13, 18, 1, "d"); });
    part(() => { rect(2, 15, 1, 5, "b"); rect(19, 15, 1, 5, "b"); });
    xs.forEach((x, i) => {
      const h = 4 - Math.round(depth(i) * 3);
      const [lo, mid, hi] = cols[i];
      part(() => {
        rect(x, 13 - h, 3, h, mid);
        put(x, 13 - h, hi); put(x + 1, 13 - h, hi);
        rect(x + 2, 13 - h, 1, h, lo);
      });
    });
    let mx, lift;
    if (t < 4) { mx = xs[cur]; lift = [0.6, 1, 0.45, 0][t]; }
    else if (t < 6) { mx = xs[cur]; lift = 0; }
    else {
      const k = (t - 5) / 7;
      mx = xs[cur] + (xs[(cur + 1) % 4] - xs[cur]) * k;
      lift = Math.sin(k * Math.PI) * 0.4 + k * 0.6;
    }
    mx = Math.round(mx);
    const hy = (t >= 4 && t < 6 ? 8 : 6) - Math.round(lift * 4);
    part(() => line(mx + 2, hy + 1, mx + 4, hy - 1, "c"));
    part(() => {
      rect(mx - 1, hy, 5, 4, "d");
      rect(mx - 1, hy, 5, 1, "e");
      rect(mx - 1, hy + 1, 5, 1, "s");
      rect(mx - 1, hy + 3, 5, 1, "c");
    });
    if (t >= 4 && t < 8) {
      const r = t - 3;
      dot(mx - 1 - r / 2, 11 - r / 2, "n"); dot(mx + 3 + r / 2, 11 - r / 2, "n");
      dot(mx - 1 - r, 12, "o"); dot(mx + 3 + r, 12, "o");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return hammer_bench_8bit;
},
function(){
const biathlon_target_8bit = (() => {
  // バイアスロンの五連的　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const pal = { K: "#251728", a: "#2a3050", b: "#48527a", c: "#6f7ca8", d: "#a8b4d8", s: "#8fa8d0", t: "#c4d8f4", u: "#eaf4ff", r: "#c4222f", q: "#ff6a4a", y: "#ffc22c", z: "#fff08a", h: "#2f9a62", n: "#140c1c", W: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  const post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    x = Math.round(x); y = Math.round(y);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function rows(list, x, y) {
    list.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 重なる部品の境目に輪郭を入れる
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
  // 輪郭を付けない光や粒
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c, c2) {
    dot(x, y, c2 || c);
    if (r) { dot(x - 1, y, c); dot(x + 1, y, c); dot(x, y - 1, c); dot(x, y + 1, c); }
  }

  function scene(f) {
    part(() => { rect(4, 14, 2, 4, "b"); rect(16, 14, 2, 4, "b"); });
    part(() => {
      rect(3, 17, 16, 2, "u"); rect(2, 18, 18, 1, "t"); rect(5, 19, 12, 1, "s"); rect(4, 17, 5, 1, "W");
    });
    part(() => {
      rect(2, 8, 18, 7, "c");
      rect(2, 14, 18, 1, "b");
      rect(2, 9, 18, 4, "d");
    });
    part(() => { rect(2, 7, 18, 1, "W"); for (const x of [3, 7, 12, 17]) rect(x, 6, 3, 1, "u"); });
    for (let i = 0; i < 5; i++) {
      const x = 3 + i * 4;
      const since = f - (4 + i * 7);
      let closed = 0;
      if (since >= 0 && f < 44) closed = since === 0 ? 1 : 2;
      if (f >= 44) closed = f < 46 ? 2 : 1;
      rect(x - 1, 10, 2, 2, "n");
      if (closed === 1) rect(x - 1, 11, 2, 1, "W");
      if (closed === 2) { rect(x - 1, 9, 2, 3, "W"); rect(x - 1, 11, 2, 1, "t"); }
      put(x, 13, since >= 0 && f < 44 ? "h" : "r");
      if (since >= 0 && since < 5) {
        if (since < 2) spark(x, 10, 1, "y", "z");
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) dot(x + dx * (1 + since * 0.6), 10 + dy * (1 + since * 0.6), dy < 0 ? "q" : "y");
      }
    }
    part(() => rect(3, 2, 1, 4, "c"));
    const w = Math.floor(f / 4) % 2;
    part(() => rows(w ? ["rrr..", "qqqrr", "rr..."] : ["rrrrr", "qqq..", "rrrr."], 4, 2));
    for (let i = 0; i < 6; i++) {
      const x = 4 + (i * 7) % 15 + Math.sin(f * TAU / N + i);
      const y = 1 + ((i * 3 + Math.floor(f * (i % 2 ? 1 : 2) / 8)) % 6);
      if (x > 9) dot(x, y, i % 3 ? "t" : "s");
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    scene(((frame % N) + N) % N);
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x > 0 && y > 0 && x < S - 1 && y < S - 1) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
    }
    return canvas;
  };
})();
return biathlon_target_8bit;
}
]);
