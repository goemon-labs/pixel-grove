window.pixelBatch("5301-8bit",[
function(){
const color_vision_plate_8bit = (() => {
  // 色覚検査の点描図　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", c: "#fff0cc", q: "#1f7a3a", r: "#3faa45", s: "#8fd05a", F: "#e8641c", G: "#ff9a2e", H: "#ffc45a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const fly = [
      "...o....o...",
      "....o..o....",
      "ooo..oo..ooo",
      "oooo.oo.oooo",
      "oooooooooooo",
      ".oooooooooo.",
      "....oooo....",
      ".oooooooooo.",
      ".oooo..oooo.",
      "..oo....oo.."
    ];
    const reveal = 0.5 + 0.5 * Math.cos(f / N * Math.PI * 2);
    ell(10.5, 10.5, 8.7, 8.7, (nx, ny, x, y) => {
      const h = (x * 7 + y * 13 + x * y * 3) % 17;
      const inFly = (fly[y - 6] || "")[x - 5] === "o";
      if (inFly && (h % 10) / 12 < reveal + 0.15) return "FGGH"[h % 4];
      if (nx * nx + ny * ny > 0.72 && h % 4 === 0) return "c";
      return "qrrssc"[h % 6];
    });
    for (const [x, y, o] of [[7, 9, 0], [14, 9, 12], [9, 14, 24], [15, 4, 36], [5, 14, 18]]) {
      const k = (f + o) % 48;
      if (k < 6) spark(x, y, k < 2 || k > 3 ? 0 : 1, "c");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return color_vision_plate_8bit;
},
function(){
const organ_cooler_8bit = (() => {
  // 臓器搬送の保冷箱　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8c1622", c: "#e8404a", w: "#ffffff", l: "#d6dcec", m: "#a4acc8", d: "#6a7294", s: "#35b85a", t: "#8ee89a", b: "#2a7cf0", z: "#8ee4ff", y: "#c9f4ff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    art(["cccccccc", "caaaaaac", "c......c", "c......c"], 7, 3);
    rect(4, 7, 14, 3, "l"); rect(4, 7, 14, 1, "w"); rect(4, 9, 14, 1, "d");
    rect(4, 10, 14, 8, "l"); rect(4, 10, 1, 8, "w"); rect(16, 10, 2, 8, "m"); rect(4, 17, 14, 1, "m");
    rect(5, 18, 3, 2, "d"); rect(14, 18, 3, 2, "d");
    art([".tt.", ".ss.", "ttss", "ssss", ".ss.", ".ss."], 6, 11);
    rect(12, 11, 4, 6, "d");
    const on = f % 16 < 9;
    rect(13, 12, 2, 1, on ? "z" : "m");
    rect(13, 14, 2, 2, on ? "z" : "b");
    if (on) { pp(13, 14, "W"); }
    for (let k = 0; k < 6; k++) {
      const q = (f / N * 2 + k / 6) % 1, side = k % 2 ? 1 : -1;
      const x = 10.5 + side * (8 + q * 1.5), y = 9 + q * 8 + (k % 3);
      pp(x, y, "z");
      if (q > 0.2 && q < 0.75) { pp(x + side, y, "y"); pp(x, y + 1, "y"); }
    }
    if (f % 24 < 8) spark(3, 4, f % 24 < 4 ? 1 : 0, "z");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return organ_cooler_8bit;
},
function(){
const pill_packer_8bit = (() => {
  // 薬の自動分包機　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", w: "#ffffff", l: "#d6dcec", m: "#a4acc8", d: "#6a7294", z: "#c9f4ff", r: "#e8404a", y: "#ffc62e", b: "#2a7cf0", s: "#35b85a", p: "#ff6fae", o: "#ff8a2a", v: "#8a52d8", c: "#4dcfff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const k = f % 24;
    rect(2, 2, 18, 9, "l"); rect(2, 2, 18, 1, "w"); rect(2, 10, 18, 1, "m");
    const col = ["r", "y", "b", "s", "p", "o", "v", "c"];
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) {
      const x = 3 + c * 4, y = 3 + r * 4, ink = col[r * 4 + c];
      rect(x, y, 3, 3, "z");
      put(x, y, "w"); put(x + 1, y + 2, ink); put(x + 2, y + 2, ink); put(x + 2, y + 1, ink);
    }
    rect(7, 11, 8, 1, "d"); rect(8, 12, 6, 1, "m"); rect(9, 13, 4, 1, "d");
    put(3, 12, f % 12 < 6 ? "s" : "d");
    const move = Math.round(ease(k / 8) * 6);
    rect(2, 15, 18, 5, "l"); rect(2, 15, 18, 1, "w");
    for (let s = -1; s < 4; s++) {
      const x = s * 6 + move + 1;
      rect(x, 15, 1, 5, "d");
      rect(x + 1, 16, 4, 3, "z");
      if (x > 9 || (x > 5 && k >= 15)) { put(x + 2, 18, "r"); put(x + 3, 18, "y"); put(x + 3, 17, "b"); }
    }
    if (k >= 9 && k < 16) {
      const q = (k - 9) / 7;
      for (const [ink, x, lag] of [["r", 9, 0], ["y", 11, 0.25], ["b", 10, 0.4]]) {
        if (q >= lag) put(x, 14 + (q - lag) * 4, ink);
      }
    }
    if (k >= 17 && k < 21) { rect(9, 15, 5, 1, "o"); rect(9, 19, 5, 1, "o"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pill_packer_8bit;
},
function(){
const lumbar_corset_8bit = (() => {
  // 腰痛用コルセット　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", n: "#15295e", b: "#1552af", c: "#2f7fe0", d: "#6db4ff", g: "#8a90ac", l: "#d6dcec", w: "#ffffff", r: "#e8404a", a: "#8c1622", y: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    let c;
    if (f < 10) c = 1;
    else if (f < 18) c = 1 - ease((f - 10) / 8);
    else if (f < 24) c = 0;
    else if (f < 36) c = ease((f - 24) / 12);
    else c = 1;
    const hw = c > 0.6 && !(f >= 36 && f < 40) ? 7 : c > 0.6 ? 6 : 8;
    const X = 10.5, half = hw - 0.5;
    for (let x = Math.ceil(X - half); x <= X + half; x++) {
      const u = (x - X) / (hw);
      const a = Math.round(Math.sqrt(Math.max(0, 1 - u * u)) * 2.4 * c);
      for (let y = 8 - a; y < 8 + a; y++) put(x, y, y === 8 - a ? "d" : "n");
      for (let y = 8 + a; y <= 15 + a; y++) {
        let ink = u < -0.35 ? "c" : u > 0.55 ? "n" : "b";
        if (y === 8 + a) ink = "d";
        else if (y === 15 + a) ink = "n";
        else if (Math.abs(x - X) > 1 && (Math.abs(x - X) | 0) % 3 === 2) ink = "g";
        put(x, y, ink);
      }
    }
    const fx = Math.round(14 - 6 * c), top = 9 + Math.round(2 * c);
    rect(fx, top, 6, 6, "g"); rect(fx, top, 6, 1, "l"); rect(fx, top, 1, 6, "w");
    for (let j = 2; j < 6; j += 2) for (let i = 2; i < 6; i += 2) put(fx + i, top + j, "l");
    const pull = f >= 30 && f < 44 ? (f < 36 ? ease((f - 30) / 6) : 1 - ease((f - 38) / 6)) : 0;
    for (const s of [-1, 1]) {
      const x0 = X + s * (hw - 1), x1 = X + s * (hw + 0.5 + pull), y1 = 17 - pull * 3;
      line(x0, 11, x1, y1, "y");
      rect(Math.round(x1 - 0.5), Math.round(y1), 2, 3, "r");
      put(x1, y1 + 2, "a");
    }
    if (f >= 36 && f < 46) {
      const r = f < 40 ? 1 : 0;
      spark(3, 4, r, "y"); spark(18, 3, r, "y");
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return lumbar_corset_8bit;
},
function(){
const urinary_bladder_8bit = (() => {
  // 膀胱　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", n: "#d9822e", o: "#ffc24a", p: "#ffe58a", a: "#c9725a", b: "#e89a78", c: "#ffc29a", d: "#ffdfc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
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
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const b = 0.5 - 0.5 * Math.cos(f / N * Math.PI * 2);
    const rx = 5 + b * 2, ry = 4.4 + b * 1.6, cy = 11.5;
    const L = [[4, 2], [6, 6], [5, 9], [7, 12]];
    const paths = [L, L.map(([x, y]) => [21 - x, y])];
    paths.forEach((p, s) => {
      for (let k = 0; k < 3; k++) {
        const [x0, y0] = p[k], [x1, y1] = p[k + 1];
        line(x0, y0, x1, y1, "c");
        line(x0 + (s ? -1 : 1), y0, x1 + (s ? -1 : 1), y1, "b");
      }
    });
    rect(9, cy + ry - 1, 4, 3, "b"); rect(10, cy + ry, 2, 20 - cy - ry, "c");
    ell(10.5, cy, rx, ry, (nx, ny) => (nx + ny > 0.65 ? "a" : nx + ny > 0.15 ? "b" : nx + ny < -0.7 ? "d" : "c"));
    const lv = cy + ry - 2 - b * (ry * 1.1);
    ell(10.5, cy, rx - 1.6, ry - 1.5, (nx, ny, x, y) => {
      const w = lv + Math.round(Math.sin(x * 0.9 + f / N * Math.PI * 6) * 0.6);
      return y < w ? "" : y < w + 1 ? "p" : nx + ny > 0.5 ? "n" : "o";
    });
    put(10.5 - rx * 0.6, cy - ry * 0.35, "W"); put(10.5 - rx * 0.4, cy - ry * 0.6, "W");
    paths.forEach((p, s) => {
      const q = ((f / N * 3 + s * 0.5) % 1) * 3, i = Math.min(2, Math.floor(q)), v = q - i;
      const x = p[i][0] + (p[i + 1][0] - p[i][0]) * v, y = p[i][1] + (p[i + 1][1] - p[i][1]) * v;
      if (y < cy - ry + 2) { put(x, y, "o"); put(x, y + 1, "p"); }
    });
    const d = (f / N * 4) % 1;
    if (d > 0.4) pp(10, 19 + d, "o");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return urinary_bladder_8bit;
},
function(){
const shoulder_joint_8bit = (() => {
  // 肩の球関節　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", m: "#a8763c", v: "#d9aa62", w: "#f4d390", x: "#fff0c4", b: "#2a7cf0", c: "#8ee4ff", y: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const th = 0.1 + 1.45 * (0.5 - 0.5 * Math.cos(f / N * Math.PI * 2));
    art([
      "ww...",
      "wwww.",
      "vwwww",
      "vwww.",
      "vww..",
      "vww..",
      "vww..",
      "vww..",
      "vwv..",
      "vwv..",
      "vv...",
      "vv...",
      "v...."
    ], 2, 6);
    art(["..xxxxxx", ".xwwwwww", "xww...vv", "ww......"], 3, 2);
    for (let a = -5; a <= 5; a++) {
      const t = Math.PI + a * 0.2;
      put(11 + Math.cos(t) * 5.2, 10 + Math.sin(t) * 5.2, "c");
      if (Math.abs(a) < 4) put(11 + Math.cos(t) * 6, 10 + Math.sin(t) * 6, "b");
    }
    const sn = Math.sin(th), cs = Math.cos(th);
    const ex = 11 + sn * 7.6, ey = 10 + cs * 7.6;
    for (const d of [-1, 0, 1]) line(11 + sn * 2 + cs * d, 10 + cs * 2 - sn * d, ex + cs * d, ey - sn * d, d < 0 ? "x" : d ? "v" : "w");
    ell(ex, ey, 2.2, 2.2, (nx, ny) => (nx + ny > 0.4 ? "v" : "w"));
    ell(11, 10, 3.8, 3.8, (nx, ny) => (nx + ny > 0.6 ? "m" : nx + ny > 0 ? "v" : nx + ny < -0.7 ? "x" : "w"));
    put(10, 8, "W");
    const k = f % 12;
    spark(7, 10, k < 4 ? 0 : k < 8 ? 2 : 1, "y");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return shoulder_joint_8bit;
},
function(){
const bob_haircut_8bit = (() => {
  // 内巻きボブの髪　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", e: "#4a2418", h: "#7a3c22", i: "#a85a2c", j: "#d98a44", s: "#ffd2a8", t: "#f0a880", x: "#ff7a8a", r: "#e8404a", a: "#8c1622" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const sw = Math.sin(f / N * Math.PI * 4);
    const rows = [
      "....hhhhhh....",
      "..hhiiiiiihh..",
      ".hiijjjjiiiih.",
      ".ijjiiiiiijih.",
      "hiiiiiiiiiiiih",
      "hiiiiiiiiiiiih",
      "hiihihiihihiih",
      "hihssssssssheh",
      "hihssssssssheh",
      "hihsKssssKsheh",
      "hihsKssssKsheh",
      "hihxssssssxheh",
      "hihssstasssheh",
      "hiihssssssheeh",
      "hhiihsssshheee",
      ".hhhetttteeee.",
      "......tt......",
      ".....ssss....."
    ];
    const tilt = Math.round(sw * 0.7);
    const blink = f % 48 > 20 && f % 48 < 23;
    rows.forEach((row, j) => {
      const bend = j > 10 && j < 16 ? Math.round(sw * (j > 13 ? 1.4 : 0.8)) : 0;
      for (let i = 0; i < row.length; i++) {
        let c = row[i] === "a" ? "r" : row[i];
        if (c === ".") continue;
        if (blink && c === "K" && j === 9) c = "s";
        const hair = "ehij".includes(c);
        put(4 + i + tilt + (hair ? bend : 0), 2 + j, c);
      }
    });
    rect(13 + tilt, 6, 2, 1, "r"); rect(14 + tilt, 7, 3, 1, "r"); put(16 + tilt, 8, "a");
    if (f % 16 < 8) spark(7 + tilt, 4, f % 16 < 4 ? 1 : 0, "j");
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return bob_haircut_8bit;
},
function(){
const six_pack_8bit = (() => {
  // 割れた腹筋　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#a8522e", b: "#dc8250", c: "#ffae78", d: "#ffd0a0", e: "#fff0d0", n: "#1552af", m: "#2f8fee", g: "#6a7294", y: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  function spark(x, y, r, c) {
    pp(x, y, "W");
    for (let k = 1; k <= r; k++) { pp(x - k, y, c); pp(x + k, y, c); pp(x, y - k, c); pp(x, y + k, c); }
  }
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const act = Math.floor(f / 6) % 8;
    art([
      "......cccccc......",
      "...cccccbbccccc...",
      ".cccccccccccccccc.",
      "ccbadddcccdddcabcc",
      "cb.addddacdddda.bb",
      "cb.acccbacbccca.bb",
      "cb..aaaaaaaaaa..bb",
      "cb..cccacccaab..bb",
      "cb..cccacccaab..bb",
      "cb..aaaaaaaaaa..bb",
      "cb..bccacccaab..bb",
      "cc..aaaaaaaaaa..cb",
      "cc...ccacccaa...cb",
      "cc...ccacccab...cb",
      ".....gggggggg.....",
      "....mmmmmmnnnn....",
      "....mmmnnnnnnn....",
      "....mmm....nnn...."
    ], 2, 2);
    const flex = act === 6 || act === 7;
    if (flex) { rect(6, 5, 3, 1, "e"); rect(13, 5, 3, 1, "e"); }
    const cells = [[6, 9, 3], [10, 9, 3], [6, 12, 3], [10, 12, 3], [6, 14, 3], [10, 14, 3]];
    cells.forEach((q, i) => {
      if (act !== i && act !== 7) return;
      const x = q[0] + (i % 2), y = i < 4 ? q[1] : 14;
      rect(x, y, 3, i < 4 ? 2 : 1, "d");
      put(x, y, "e"); put(x + 1, y, "e");
      if (act !== 7) spark(i % 2 ? 17 : 4, y, f % 6 < 3 ? 1 : 0, "y");
    });
    if (act === 7) { spark(3, 2, 1, "y"); spark(18, 2, 1, "y"); }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return six_pack_8bit;
},
function(){
const tornado_bottle_8bit = (() => {
  // 瓶の中の渦巻き実験　12fps・60コマ
  const S = 22, N = 60;
  const pal = { K: "#251728", W: "#ffffff", r: "#e8404a", a: "#8c1622", g: "#a4bcd8", z: "#d8f4ff", c: "#8ee4ff", b: "#2f9cf0", n: "#1552af" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const rot = f < 46 ? 0 : ease((f - 46) / 14) * Math.PI;
    const q = f < 46 ? ease(f / 46) : 1;
    const co = Math.cos(rot), si = Math.sin(rot);
    const upTop = co >= 0;
    const spin = f / N * Math.PI * 2;
    for (let y = 2; y <= 19; y++) for (let x = 2; x <= 19; x++) {
      const dx = x - 10.5, dy = y - 10.5;
      const u = dx * co + dy * si, v = -dx * si + dy * co;
      const d = Math.abs(v);
      if (d > 9) continue;
      if (d < 1.5) { if (Math.abs(u) <= 2.6) put(x, y, u > 1 ? "a" : "r"); continue; }
      const half = d < 2.5 ? 1.6 : d < 3.5 ? 2.6 : d < 4.5 ? 3.6 : d > 8 ? 3.6 : 4.6;
      if (Math.abs(u) > half) continue;
      const upper = v < 0;
      const isTop = upper ? upTop : !upTop;
      const center = (upper ? -5.5 : 5.5) * co;
      const lev = center + (isTop ? -3 + q * 8 : 4 - q * 8);
      let ink = u < -half + 1.2 ? "W" : u > half - 1.2 ? "g" : "z";
      if (dy >= lev) {
        const sw = Math.sin(dy * 1.5 + u * 0.9 - spin * 8);
        ink = dy < lev + 1 ? "c" : u > half - 1.2 ? "n" : sw > 0.6 ? "c" : "b";
        if (f < 46 && isTop && q < 0.95 && Math.abs(u - Math.round(Math.sin(dy - spin * 8))) < 1 && dy < lev + 4) ink = "z";
      }
      put(x, y, ink);
    }
    if (f < 46 && q < 0.96) {
      for (let y = 11; y < 19 - q * 7; y++) put(10.5 + Math.sin(y * 1.2 - spin * 10) * 0.6, y, "c");
      for (let k = 0; k < 3; k++) {
        const v = (f / N * 8 + k / 3) % 1;
        put(10.5 + Math.sin(k * 2.3 + v * 7) * 2, 18 - v * 4, "W");
      }
    }
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return tornado_bottle_8bit;
},
function(){
const red_cabbage_dye_8bit = (() => {
  // 紫キャベツの指示薬　12fps・72コマ
  const S = 22, N = 72;
  const pal = { K: "#251728", W: "#ffffff", g: "#a4bcd8", z: "#e4f8ff", a: "#8c1622", r: "#e8404a", q: "#ff8a86", n: "#1552af", b: "#2a8cf0", c: "#8ee4ff", s: "#1f7a3a", t: "#3fbf4f", u: "#a6ee8a", v: "#5a2a96", p: "#8a4cd0", m: "#c490ff", d: "#6a7294" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function pp(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (x >= 1 && y >= 1 && x <= 20 && y <= 20) post.push([x, y, c]);
  }
  const ease = (v) => { const u = Math.max(0, Math.min(1, v)); return u * u * (3 - 2 * u); };
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        let c = g[y][x];
        if (!c && (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x])) c = "K";
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) { ctx.fillStyle = pal[q[2]]; ctx.fillRect(q[0], q[1], 1, 1); }
  }

  function scene(f) {
    const T = (f + 46) % 72;
    const tone = [["a", "r", "q"], ["n", "b", "c"], ["s", "t", "u"]];
    const base = ["v", "p", "m"], hit = [10, 26, 42], cups = [2, 9, 15];
    cups.forEach((x, i) => {
      const d = T - hit[i];
      let col = base, mix = 0;
      if (d >= 0 && T < 60) { if (d < 6) mix = d / 6; else col = tone[i]; }
      else if (T >= 60 && T < 66) { col = tone[i]; }
      const w = i === 1 ? 4 : 5;
      rect(x, 11, w, 9, "z"); rect(x + w - 1, 11, 1, 9, "g");
      for (let y = 13; y < 19; y++) for (let k = 1; k < w - 1; k++) {
        const cl = mix && (y - 13) < mix * 6 ? tone[i] : col;
        put(x + k, y, y === 13 ? cl[2] : k === w - 2 ? cl[0] : cl[1]);
      }
      put(x, 13, "W"); put(x, 14, "W"); put(x, 15, "W");
      rect(x, 10, w, 1, "W");
      if (d >= 0 && d < 10 && T < 60) { pp(x, 8 - (d >> 2), tone[i][1]); pp(x + w - 1, 7 - (d >> 2), tone[i][2]); }
    });
    const keys = [[0, 4], [12, 4], [18, 11], [28, 11], [34, 17], [44, 17], [56, 11], [68, 4], [72, 4]];
    let px = 4;
    for (let k = 0; k < keys.length - 1; k++) {
      const a = keys[k], b = keys[k + 1];
      if (T >= a[0] && T <= b[0]) px = Math.round(a[1] + (b[1] - a[1]) * ease((T - a[0]) / (b[0] - a[0])));
    }
    const sq = hit.some(h => T >= h - 7 && T < h);
    art(sq ? [".....", "qrraa", "rrraa"] : [".rrr.", ".qrr.", ".rra."], px - 2, 2);
    rect(px - 1, 5, 3, 1, "d");
    rect(px - 1, 6, 1, 2, "z"); rect(px, 6, 1, 3, "p"); rect(px + 1, 6, 1, 2, "v");
    hit.forEach(h => {
      const d = T - (h - 5);
      if (d >= 0 && d < 5) { pp(px, 9 + d, "m"); pp(px, 10 + d, "p"); }
    });
  }

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = Array.from({ length: S }, () => new Array(S).fill(""));
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return red_cabbage_dye_8bit;
}
]);
