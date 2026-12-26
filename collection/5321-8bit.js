window.pixelBatch("5321-8bit",[
function(){
const chigaidana_8bit = (() => {
  // 床の間の違い棚　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", j: "#5a2c14", l: "#96511f", m: "#c87c34", n: "#eaa85a", v: "#d9b878", w: "#f4dca4", x: "#fff6da", b: "#1552af", c: "#2f8fee", d: "#8ee4ff", r: "#d82a34", o: "#ffc62e", s: "#5c9a3c" };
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
    rect(3, 4, 16, 11, "w");
    for (const x of [6, 11, 16]) rect(x, 4, 1, 11, "v");
    rect(2, 2, 18, 2, "m"); rect(2, 2, 18, 1, "n");
    rect(2, 4, 1, 15, "m"); rect(19, 4, 1, 15, "l");
    rect(2, 15, 18, 5, "l"); rect(2, 15, 18, 1, "n");
    rect(4, 17, 6, 2, "x"); rect(12, 17, 6, 2, "w");
    put(8, 18, "j"); put(13, 18, "j"); put(5, 18, "s"); put(6, 17, "s"); put(16, 17, "s"); put(15, 18, "s");
    rect(9, 10, 2, 3, "j");
    rect(3, 9, 10, 1, "n"); rect(3, 10, 10, 1, "l");
    rect(9, 12, 10, 1, "n"); rect(9, 13, 10, 1, "l");
    art([".ccb.", "..c..", ".dcc.", "dWccb", "xcxcx", ".cbb."], 4, 3);
    art(["m......m", "nxxxxrxn", "nxxxxrxn", "mwwwwrwm"], 10, 8);
    put(14, 9, "r");
    const gx = f < 24 ? 5 : 13, gy = f < 24 ? 6 : 9;
    const k = (f % 24) / 24;
    if (k > 0.15) spark(gx + Math.round(k * 3), gy, k < 0.4 || k > 0.8 ? 0 : 1, "o");
    if (f >= 20 && f < 28) { const u = (f - 20) / 8; spark(Math.round(7 + 7 * u), Math.round(6 + 4 * u), 1, "o"); }
    if (f >= 44 || f < 4) spark(14, 5, 1, "o");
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
return chigaidana_8bit;
},
function(){
const key_hook_rack_8bit = (() => {
  // 壁掛けの鍵フック　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", a: "#8c1622", r: "#d82a34", q: "#ff7a6a", j: "#8a4a1c", m: "#c87c34", n: "#eaa85a", o: "#ffd24a", p: "#c8881a", s: "#d6dcec", t: "#8a90ac", b: "#2a8cf0", c: "#8ee4ff" };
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
    let fly = 0, shake = 0;
    if (f < 12) fly = 1 - ease(f / 12);
    else if (f < 36) { const k = (f - 12) / 24; shake = Math.sin(k * Math.PI * 5) * (1 - k); }
    else if (f >= 40) fly = ease((f - 40) / 8);
    const jolt = f >= 12 && f < 18 ? (f % 2) : 0;
    for (let y = 2; y <= 8; y++) {
      const h = (y - 2) * 1.5 + 0.5;
      for (let x = Math.ceil(10.5 - h); x <= 10.5 + h; x++) {
        const edge = Math.abs(x - 10.5) > h - 2.5;
        put(x + jolt, y, edge ? (x < 10.5 ? "q" : "a") : y === 6 ? "j" : "n");
      }
    }
    rect(4 + jolt, 8, 14, 4, "m"); rect(4 + jolt, 9, 14, 1, "n"); rect(4 + jolt, 11, 14, 1, "j");
    art([".cc.", "cWbb", "cbbb", ".bb."], 9 + jolt, 4);
    for (const x of [5, 10, 15]) { rect(x + jolt, 10, 2, 2, "o"); put(x + 1 + jolt, 11, "p"); }
    const sw = shake * 1.8 + Math.sin(f / N * Math.PI * 2) * 0.4;
    const key = (x, y, lean, hi, lo) => {
      const d = Math.round(lean), h = Math.round(lean / 2);
      art(["hhh", "hKl", "hll"].map(r => r.replace(/h/g, hi).replace(/l/g, lo)), x - 1 + h, y);
      rect(x + h, y + 3, 1, 2, hi);
      rect(x + d, y + 5, 1, 3, hi);
      put(x + d + 1, y + 5, lo); put(x + d + 1, y + 7, lo);
    };
    key(5 + jolt, 12, sw, "s", "t");
    key(10 + jolt, 12, -sw * 0.8, "o", "p");
    if (fly < 0.98) key(Math.round(15 + jolt + fly), Math.round(12 + fly), -shake * 1.5 - fly, "o", "p");
    if (f >= 12 && f < 24) {
      const k = f % 4 < 2 ? 1 : 0;
      spark(19, 13, k, "o"); spark(2, 14, 1 - k, "o");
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
return key_hook_rack_8bit;
},
function(){
const iko_rack_8bit = (() => {
  // 着物を掛ける衣桁　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", Y: "#2c2440", Z: "#564a72", o: "#ffc62e", p: "#ffe88a", a: "#8c1622", b: "#c81e30", c: "#ef3c44", d: "#ff7a6a", v: "#1552af", y: "#8ee4ff", l: "#d6dcec" };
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
    rect(4, 3, 2, 16, "Z"); rect(16, 3, 2, 16, "Y");
    rect(2, 19, 6, 1, "Z"); rect(14, 19, 6, 1, "Z");
    rect(2, 2, 18, 2, "Z"); rect(2, 2, 2, 2, "o"); rect(18, 2, 2, 2, "o"); put(2, 2, "p"); put(18, 2, "p");
    art([
      "dddddd.pp.cccccc",
      "ddddddd..ccccccc",
      "dddddddoocccccbc",
      "dddddddoocccccbc",
      "ddddddcoocbcccbc",
      "dddd.dcoocb.bbbb",
      "ooooddcoocbboooo",
      "....ddcoocbb....",
      "...ddccoocbbb...",
      "...dcccoocccbb..",
      "..ddcccoocccbbb.",
      "..ddcccoocccbbb.",
      ".vvvvvvvovvvvvv.",
      ".vyvvyvvovyvvyv.",
      ".ooooooo.oooooo."
    ], 3, 4);
    const at = [[6, 14], [14, 13], [7, 7], [14, 7]];
    const crane = (x, y, dir) => {
      put(x, y, "W"); put(x - dir, y - 1, "W"); put(x - dir * 2, y - 1, "l");
      put(x + dir, y, "W"); put(x + dir * 2, y - 1, "W"); put(x, y + 1, "l");
    };
    crane(7, 14, 1); crane(14, 13, -1); crane(7, 7, 1); crane(15, 7, -1);
    const k = Math.floor(f / 12), j = f % 12;
    const [sx, sy] = at[k % 4];
    spark(sx + 1, sy - 2, j < 3 || j > 9 ? 0 : 1, "p");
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
return iko_rack_8bit;
},
function(){
const choba_lattice_8bit = (() => {
  // 帳場格子と銭箱　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", j: "#5a2c14", l: "#96511f", m: "#c87c34", n: "#eaa85a", x: "#fff6da", v: "#d9c094", g: "#6a7294", o: "#ffd24a", p: "#c8881a", e: "#3a1c14" };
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
    for (const x of [5, 8, 11, 14]) { rect(x, 4, 1, 9, "m"); }
    rect(3, 3, 16, 2, "m"); rect(3, 3, 16, 1, "n");
    rect(3, 8, 16, 1, "l");
    for (const x of [2, 18]) { rect(x, 2, 2, 16, "m"); rect(x, 2, 1, 16, "n"); rect(x + 1, 3, 1, 15, "l"); }
    rect(4, 13, 14, 2, "n"); rect(3, 15, 16, 1, "m");
    rect(4, 16, 14, 1, "l"); rect(5, 16, 2, 4, "l"); rect(15, 16, 2, 4, "j"); rect(7, 17, 8, 1, "j"); put(10, 16, "o");
    art(["vxxxvxxxv", "xggxvxggx", "xggxvxggx", "vvvvlvvvv"], 4, 10);
    const flip = (f % 24) / 12;
    if (flip < 1) {
      const a = Math.PI * ease(flip);
      const ex = 8 + Math.cos(a) * 4, up = Math.sin(a) * 3;
      line(8, 10, ex, 11 - up, "W"); line(8, 11, ex, 12 - up, "x"); line(8, 12, ex, 12 - up, "x");
    }
    rect(13, 10, 5, 4, "l"); rect(13, 10, 5, 1, "n"); rect(14, 11, 3, 1, "e"); put(15, 13, "o");
    const c = f % 16;
    if (c < 11) {
      const y = Math.round(3 + 7 * Math.pow(c / 10, 1.6));
      const narrow = Math.floor(f / 2) % 4 === 2;
      if (narrow) rect(15, y - 1, 1, 3, "o");
      else { art([".o.", "oep", ".p."], 14, y - 1); }
    } else {
      spark(13, 8, c < 13 ? 1 : 0, "o"); spark(18, 8, c < 13 ? 0 : 1, "o");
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
return choba_lattice_8bit;
},
function(){
const drafting_brush_8bit = (() => {
  // 製図用の羽根ぼうき　12fps・48コマ
  const S = 22, N = 48;
  const pal = { K: "#251728", W: "#ffffff", j: "#5a2c14", l: "#96511f", m: "#c87c34", n: "#eaa85a", e: "#b8864a", f: "#e0b878", x: "#fff6da", b: "#2a7cf0", c: "#b4e4fa", g: "#8a90ac", p: "#ff6fae", y: "#ffc62e" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 2 && y >= 2 && x <= 19 && y <= 19) g[y][x] = c;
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
    for (let y = 13; y <= 19; y++) {
      const off = Math.round((19 - y) * 0.3);
      for (let x = 2 + off; x <= 19 - off; x++) put(x, y, y === 16 || x % 5 === 1 ? "c" : "W");
    }
    line(5, 18, 9, 15, "b"); line(9, 15, 12, 18, "b"); line(5, 18, 17, 18, "b"); line(13, 15, 17, 15, "b"); line(17, 15, 17, 18, "b");
    let bx, lift;
    if (f < 6) { bx = 0; lift = 1 - ease(f / 6); }
    else if (f < 28) { bx = ease((f - 6) / 22) * 9; lift = 0; }
    else { bx = 9 * (1 - ease((f - 28) / 18)); lift = ease((f - 28) / 6); }
    for (let k = 0; k < 8; k++) {
      const x = 4 + (k * 5) % 13, y = 15 + (k * 3) % 4;
      const ink = k % 2 ? "g" : "p";
      const hit = 6 + Math.max(0, (x - 5) / 13) * 19;
      if (f < hit || (f >= 38 && (f - 38) / 10 * 8 > k)) { put(x, y, ink); put(x + 1, y, ink); }
      else if (f < hit + 10) {
        const v = (f - hit) / 10;
        pp(x + v * (3 + k % 3), y - Math.sin(v * Math.PI * 0.8) * (4 + k % 4), ink);
      }
    }
    const X = 2 + Math.round(bx), top = 2 - Math.round(lift) + 1;
    art([
      "....mn.",
      "....nm.",
      "...mm..",
      "...ml..",
      ".jjjjj.",
      ".nnmml.",
      ".xfxfx.",
      "xxfxxfe",
      "xfxxfxe",
      "xfxefxe",
      "xexexfe",
      "f.f.e.e"
    ], X, top);
    if (f >= 30 && f < 40) { spark(4, 17, f % 4 < 2 ? 1 : 0, "y"); spark(17, 13, f % 4 < 2 ? 0 : 1, "y"); }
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
return drafting_brush_8bit;
},
function(){
const suiteki_8bit = (() => {
  // 硯の水滴
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "5": "#14121f", "6": "#2b2a3e", "7": "#474662", "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "P": "#6fbcea", "Q": "#bfe6ff", "S": "#666c85", "T": "#959cb5", "W": "#ffffff" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    rect(3, 13, 16, 5, "7");
    rect(2, 17, 18, 3, "6");
    rect(2, 17, 18, 1, "S");
    disc(13, 15, 4.5, 1.5, "5");
    rect(9, 14, 2, 1, "T");
    if (t >= 20 && t < 44) {
      const r = 1 + Math.floor((t - 20) / 6);
      for (const [x, y] of [[13 - r, 15], [13 + r, 15], [13 - r + 1, 16], [13 + r - 1, 14]]) px(x, y, r < 3 ? "T" : "S");
    }
    const br = t % 24 < 12 ? 0 : 1;
    art(2, 3 + br, [
      ".ee...ee...",
      "eWKe.eWKe..",
      "eKKedeKKe..",
      "dddddddddee",
      "daaaaaaddde",
      "ccdeeedcc..",
      "ccdeeedcc..",
      "bbccccccbb.",
      "bb.....bb.."
    ]);
    if (t > 40 && t < 43) { rect(3, 4 + br, 2, 1, "e"); rect(8, 4 + br, 2, 1, "e"); }
    if (t < 12) {
      px(12, 8 + br, "P");
      if (t > 6) px(12, 9 + br, "P");
    } else if (t < 20) {
      const y = 9 + (t - 12) * (t - 12) * 0.13;
      fx(13, y - 1, "Q"); fx(13, y, "P");
    } else if (t < 24) {
      const k = t - 20;
      fx(12 - k, 13 - k, "Q"); fx(14 + k, 13 - k, "Q"); fx(13, 12 - k, "P");
    }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return suiteki_8bit;
},
function(){
const mimeograph_8bit = (() => {
  // 謄写版の印刷器
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "4": "#a6ecd8", "6": "#2b2a3e", "K": "#251728", "b": "#733828", "c": "#a4552f", "d": "#cf7f42", "e": "#efb066", "o": "#ffcb3d", "p": "#fff09a", "s": "#d02432", "z": "#c4527f", "I": "#3a9c47", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "W": "#ffffff", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    const lift = t >= 24 && t < 30 ? (t - 23) / 6 : t >= 30 && t < 42 ? 1 : t >= 42 ? (48 - t) / 7 : 0;
    rect(4, 9, 14, 3, "c");
    rect(3, 12, 16, 4, "c");
    rect(2, 16, 18, 2, "c");
    rect(2, 18, 18, 2, "b");
    rect(5, 10, 12, 8, "x");
    for (const [x, y, c] of [[7, 12, "s"], [14, 12, "z"], [10, 15, "s"]]) {
      art(x - 1, y - 1, ["." + c + ".", c + "o" + c, "." + c + "."]);
    }
    px(13, 16, "I"); px(14, 15, "I"); px(6, 16, "I"); px(11, 11, "I");
    if (lift === 0) {
      rect(4, 9, 14, 9, "d");
      for (let y = 10; y < 17; y++) for (let x = 5; x < 17; x++) px(x, y, (x + y) % 2 ? "U" : "T");
      rect(8, 11, 6, 5, "4");
      px(9, 12, "R"); px(12, 12, "R"); px(10, 14, "R"); px(11, 14, "R");
      const ry = Math.round(13 + 2 * Math.cos(t / 24 * Math.PI * 2));
      rect(4, ry - 1, 13, 1, "S");
      rect(4, ry, 13, 2, "6");
      line(12, ry - 1, 18, ry - 7, "c");
      line(13, ry - 1, 19, ry - 7, "e");
    } else {
      const top = Math.round(9 - 7 * lift);
      rect(4, top, 14, 11 - top, "d");
      for (let y = top + 1; y < 9; y++) for (let x = 5; x < 17; x++) px(x, y, (x + y) % 2 ? "U" : "T");
      if (top < 5) rect(8, top + 2, 6, 6 - top, "4");
      if (t >= 30 && t < 40) {
        const k = t % 4 < 2;
        fx(k ? 3 : 18, 13, "p"); fx(k ? 18 : 3, 16, "W");
      }
    }
    px(4, 9, "U"); px(17, 9, "T");
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return mimeograph_8bit;
},
function(){
const pointer_stick_8bit = (() => {
  // 伸縮する指示棒
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "6": "#2b2a3e", "7": "#474662", "K": "#251728", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "r": "#a3162a", "s": "#d02432", "u": "#ff8a6a", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function disc(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.3), ny = (y - cy) / (ry + 0.3);
        if (nx * nx + ny * ny <= 1) px(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let k = 0; k <= n; k++) px(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, c);
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    const e = t < 4 ? 0 : t < 12 ? (t - 3) / 8 : t < 38 ? 1 : t < 43 ? 1 - (t - 37) / 5 : 0;
    const circ = t >= 14 && t < 36 ? (t - 14) / 22 * Math.PI * 2 : null;
    const ox = circ === null ? 0 : Math.cos(circ - 2.36) * 1.6 + 1.2;
    const oy = circ === null ? 0 : Math.sin(circ - 2.36) * 1.6 + 1.2;
    const tx = Math.round(11 + 5 * e + ox), ty = Math.round(11 - 6 * e + oy);
    const mx = (7 + tx) / 2, my = (14 + ty) / 2;
    line(7, 14, mx, my, "T"); line(7, 15, mx + 1, my, "S");
    line(mx, my, tx, ty, "U");
    px(mx, my, "W");
    line(3, 17, 6, 14, "6"); line(3, 18, 7, 14, "6"); line(4, 18, 7, 15, "6"); line(2, 17, 6, 13, "7");
    px(4, 16, "S"); px(5, 15, "S");
    px(7, 14, "V"); px(2, 19, "T");
    disc(tx, ty, 2, 2, "s");
    px(tx + 1, ty + 1, "r"); px(tx, ty + 1, "r");
    px(tx - 1, ty - 1, "W"); px(tx, ty - 1, "u");
    if (circ !== null) {
      for (const k of [3, 6, 9]) {
        const a = circ - k * 0.3;
        if (a < 0) break;
        fx(tx - ox + 1.2 + Math.cos(a - 2.36) * 4.5, ty - oy + 1.2 + Math.sin(a - 2.36) * 4.5, k < 7 ? "o" : "n");
      }
    }
    if (t >= 12 && t < 16) { fx(19, 2, "W"); fx(18, 2, "p"); fx(19, 3, "p"); }
    if (t >= 43 && t < 47) { fx(tx - 4, ty, "o"); fx(tx, ty - 4, "o"); fx(tx + 3, ty + 3, "o"); }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return pointer_stick_8bit;
},
function(){
const water_level_post_8bit = (() => {
  // 川の水位観測柱
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "K": "#251728", "a": "#4a2418", "b": "#733828", "c": "#a4552f", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "r": "#a3162a", "s": "#d02432", "t": "#f0513f", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "S": "#666c85", "V": "#eef2fa", "W": "#ffffff", "v": "#c9a98f", "x": "#fff0de" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t, ph) => {
    const level = Math.round(16 - 5 * (1 - Math.cos(ph)) / 2);
    const danger = level <= 12;
    for (let y = 7; y < 20; y++) {
      const red = y < 13;
      rect(9, y, 4, 1, red ? "s" : "O");
      px(9, y, red ? "t" : "P");
      px(12, y, red ? "r" : "N");
      if (y % 3 === 0) rect(11, y, 2, 1, "V");
    }
    rect(8, 6, 6, 1, "S");
    art(9, 2, danger ? [".tt.", "tsss", "ssss", "rrrr"] : [".pp.", "pooo", "oooo", "nnnn"]);
    if (danger) {
      const a = (t % 12) / 12 * Math.PI * 2;
      const dir = Math.sin(a) >= 0 ? 1 : -1;
      const x = 10.5 + Math.round(Math.cos(a)) * 1;
      px(x, 3, "p"); px(x, 4, "W");
      for (let k = 4; k < 7 + (t % 3); k++) {
        fx(10.5 + dir * k, 4, "o");
        if (k > 4) { fx(10.5 + dir * k, 2, "t"); fx(10.5 + dir * k, 6, "t"); }
      }
    } else px(10, 3, "W");
    for (let x = 2; x < 20; x++) {
      const top = level + Math.round(0.7 * Math.sin(x * 0.7 - ph * 4));
      for (let y = top; y < 20; y++) {
        let c = y === top ? ((x + t) % 8 < 3 ? "W" : "x") : y < top + 2 ? "v" : y < 18 ? "c" : "b";
        if (y > top + 1 && y % 2 === 1 && (x + Math.floor(t / 2) + y * 3) % 9 < 3) c = y < 18 ? "v" : "c";
        px(x, y, c);
      }
    }
    const sx = 3 + Math.floor(t / 3);
    px(sx, level + 2, "a"); px(sx + 1, level + 2, "a"); px(sx + 2, level + 1, "a");
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return water_level_post_8bit;
},
function(){
const portable_toilet_8bit = (() => {
  // 工事現場の仮設トイレ
  const S = 22;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  const PAL = { "6": "#2b2a3e", "K": "#251728", "s": "#d02432", "u": "#ff8a6a", "J": "#72c64f", "L": "#bfe877", "N": "#2a5298", "O": "#3d84cc", "P": "#6fbcea", "Q": "#bfe6ff", "R": "#3c3f55", "S": "#666c85", "T": "#959cb5", "U": "#c4cbdc", "V": "#eef2fa", "W": "#ffffff" };
  let g = [];
  const post = [];
  const inside = (x, y) => x > 0 && y > 0 && x < S - 1 && y < S - 1;

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (inside(x, y)) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") px(x + i, y + j, row[i]);
    });
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  const scene = (t) => {
    let open = 0;
    if (t >= 10 && t < 15) open = (t - 9) / 5;
    else if (t >= 15 && t < 24) open = 1;
    else if (t >= 24 && t < 29) open = 1 - (t - 23) / 5;
    const busy = t >= 29;
    rect(13, 2, 2, 3, "T");
    rect(12, 2, 4, 1, "U");
    rect(5, 6, 11, 12, "P");
    rect(5, 6, 1, 12, "Q");
    rect(16, 6, 2, 12, "O");
    for (let y = 8; y < 16; y += 2) px(17, y, "N");
    rect(4, 4, 13, 2, "Q");
    rect(16, 5, 3, 2, "P");
    rect(4, 5, 12, 1, "P");
    rect(4, 18, 13, 2, "S");
    rect(5, 18, 11, 1, "U");
    rect(17, 18, 1, 1, "R");
    rect(7, 7, 8, 11, "6");
    if (open > 0) {
      art(9, 10, [".UVV.", ".UVV.", ".UVV.", ".....", "UVVVV", ".TUU.", ".TUU."]);
    }
    if (open === 0) {
      rect(7, 7, 8, 11, "P");
      rect(7, 7, 8, 1, "N"); rect(7, 7, 1, 11, "Q"); rect(14, 7, 1, 11, "O");
      rect(9, 9, 4, 1, "N"); rect(9, 11, 4, 1, "N");
      rect(9, 16, 4, 1, "O");
      rect(11, 13, 3, 2, busy ? "s" : "J");
      px(11, 13, busy ? "u" : "L");
      px(8, 13, "W"); px(8, 14, "V");
      if (busy && t < 34) { fx(13, 12, "W"); fx(15, 13, "u"); }
    } else {
      const w = Math.round(8 - 11 * open);
      if (w > 0) {
        rect(7, 7, w, 11, "O");
        rect(7 + w - 1, 7, 1, 11, "N");
        px(7 + w - 1, 13, "J");
      } else {
        rect(7 + w - 1, 7, 2 - w, 12, "Q");
        rect(7 + w - 1, 9, 2, 1, "P"); rect(7 + w - 1, 15, 2, 1, "P");
        px(7 + w - 1, 13, "J");
      }
    }
  };

  function flush() {
    ctx.clearRect(0, 0, S + 2, S + 2);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (inside(x, y)) { ctx.fillStyle = PAL[c]; ctx.fillRect(x + 1, y + 1, 1, 1); }
    }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post.length = 0;
    const t = ((frame % 48) + 48) % 48;
    scene(t, t * Math.PI / 24);
    flush();
    return canvas;
  };
})();
return portable_toilet_8bit;
}
]);
