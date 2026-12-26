window.pixelBatch("5751-8bit",[
function(){
const stamina_bolt_8bit = (() => {
  // 稲妻の行動力表示　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "K": "#251728", "k": "#3a2b47", "W": "#ffffff", "e": "#ff6a58", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "B": "#545c76", "D": "#b9c4de" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    let cells = 5, partial = 0, by = 0, lost = false;
    if (f >= 12 && f < 24) { cells = 4; lost = f < 18; }
    else if (f >= 24 && f < 40) { cells = 4; partial = Math.min(2, Math.floor((f - 24) / 5)); }
    if (f >= 40 || f < 8) by = [0, -1, -1, -1, 0, 0, -1, 0][f % 8];
    art([
      ".....ppo.",
      "....ppo..",
      "...ppo...",
      "..pWo....",
      ".pWppppo.",
      ".nnnpoon.",
      "....poo..",
      "...poo...",
      "...on....",
      "..on.....",
      "..n......"
    ], 6, 3 + by);
    rect(3, 15, 16, 5, "B");
    rect(3, 15, 16, 1, "D");
    rect(4, 16, 14, 3, "k");
    for (let k = 0; k < 5; k++) {
      const x = 4 + k * 3;
      const w = k < cells ? 2 : k === cells ? partial : 0;
      if (w) { rect(x, 16, w, 1, "p"); rect(x, 17, w, 1, "o"); rect(x, 18, w, 1, "n"); }
      if (lost && k === 4) rect(x, 16, 2, 3, f % 2 ? "e" : "p");
    }
    if (lost) {
      const d = Math.floor((f - 12) / 2);
      glint(17 + d * 0.5, 13 - d, "o");
      glint(19, 12 - d, "n");
    }
    const tw = Math.floor(f / 4) % 3;
    if (cells === 5) {
      sparkle(4, 6 + tw, tw === 1 ? 2 : 1, "o");
      sparkle(17, 11 - tw, tw === 2 ? 2 : 1, "o");
    } else {
      sparkle(4, 11, tw === 0 ? 2 : 1, "o");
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
return stamina_bolt_8bit;
},
function(){
const sauna_hut_8bit = (() => {
  // 湖畔の薪サウナ小屋　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "7": "#2a55a8", "9": "#6fbcf0", "K": "#251728", "k": "#3a2b47", "W": "#ffffff", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "o": "#ffcb3d", "p": "#fff09a", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = f / 48;
    rect(2, 18, 18, 2, "7");
    for (let k = 0; k < 4; k++) rect(3 + k * 5 + Math.round(Math.sin(TAU * t * 2 + k)), 19, 2, 1, "9");
    for (const x of [3, 9, 15]) rect(x, 17, 1, 3, "f");
    rect(2, 16, 18, 1, "j");
    rect(2, 17, 18, 1, "h");
    rect(13, 4, 3, 5, "B");
    rect(13, 4, 3, 1, "A");
    poly([[4, 16], [4, 10], [9.5, 5.5], [15.5, 10], [15.5, 16]], "k");
    line(3, 10, 9, 4, "D"); line(10, 4, 16, 10, "C");
    line(3, 11, 9, 5, "C"); line(10, 5, 16, 11, "B");
    rect(5, 11, 4, 4, "h");
    rect(6, 12, 2, 2, "o");
    put(6, 12, "p");
    rect(10, 11, 4, 5, "h");
    rect(10, 11, 1, 5, "i");
    rect(10, 13, 4, 1, "g");
    rect(14, 11, 1, 5, "o");
    put(14, 13, "p");
    rect(17, 14, 2, 2, "i");
    put(17, 15, "f");
    for (let k = 0; k < 3; k++) {
      const p = (t * 2 + k / 3) % 1;
      const x = 15 + p * 3, y = 3 - p;
      glint(x, y, "E");
      if (p < 0.7) { glint(x + 1, y, "D"); glint(x, y - 1, "E"); }
    }
    for (let k = 0; k < 2; k++) {
      const p = (t * 3 + k / 2) % 1;
      const x = 15 + p * 3, y = 14 - p * 5;
      glint(x, y, "W");
      if (p > 0.3) glint(x + 1, y, "E");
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
return sauna_hut_8bit;
},
function(){
const bandolier_8bit = (() => {
  // 斜め掛けの弾帯　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "K": "#251728", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "m": "#8a5412", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "A": "#2e3346", "C": "#8893b6", "E": "#e6eefc", "Q": "#a8401c", "R": "#e06a22", "U": "#ffc46a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const sway = Math.sin(TAU * f / 48) * 1.3;
    const bend = x => Math.round(sway * Math.sin(Math.PI * Math.max(0, Math.min(1, (x - 4) / 13))));
    for (let k = 4; k <= 17; k++) {
      const x = k - bend(k), y = k + bend(k);
      rect(x - 1, y - 1, 3, 3, "h");
      put(x - 2, y + 1, "g"); put(x - 1, y + 2, "g");
      put(x + 1, y - 2, "i");
    }
    const lit = Math.floor(f / 4) % 6;
    for (let k = 0; k < 4; k++) {
      const c = 6 + k * 3;
      const x = c - bend(c), y = c + bend(c);
      const on = k === lit;
      line(x - 2, y + 2, x + 1, y - 1, on ? "p" : "o");
      line(x - 1, y + 2, x + 1, y, on ? "o" : "n");
      put(x - 2, y + 2, "m");
      put(x + 2, y - 2, on ? "U" : "R");
      put(x + 3, y - 3, on ? "p" : "Q");
      if (on) sparkle(x + 1, y - 1, 1, "p");
    }
    layer(() => {
      ell(3.5, 3.5, 2.6, 2.6, "o");
      rect(3, 3, 2, 2, "g");
      put(2, 2, "p"); put(3, 2, "p"); put(2, 3, "p");
    });
    layer(() => { ell(17.5, 17.5, 2.1, 2.1, "C"); put(17, 17, "A"); put(18, 17, "E"); });
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return bandolier_8bit;
},
function(){
const tatzelwurm_8bit = (() => {
  // アルプスの猫頭蛇竜　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "2": "#1f6e4a", "3": "#3a9a4c", "4": "#72c24e", "K": "#251728", "W": "#ffffff", "x": "#ff9a8a", "c": "#d02432", "g": "#733828", "h": "#9c5434", "i": "#c47a45", "j": "#e3a566", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "u": "#fff0de", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function poly(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    const rise = Math.round(1 + Math.cos(ph));
    const y = 4 - rise;
    const hiss = f < 16 || f >= 44;
    const wag = Math.round(Math.sin(ph * 2));
    line(17, 15, 19 + Math.min(0, wag), 10, "3");
    line(16, 15, 18 + Math.min(0, wag), 10, "2");
    put(18 + wag, 9, "3");
    ell(13.5, 14, 4.8, 3.6, "3");
    rect(12, 11, 4, 1, "4");
    for (const p of [[12, 13], [15, 12], [17, 14], [14, 15]]) put(p[0], p[1], "2");
    rect(6, y + 9, 6, 15 - y - 9 + 2, "3");
    rect(7, y + 9, 3, 15 - y - 9 + 2, "o");
    put(8, 13, "n"); put(8, 15, "n");
    layer(() => {
      art([
        "i.......h",
        "ii.....hh",
        "ixi...hxh",
        "iijgjgjih",
        "ijjgjgjih",
        "ipKjjjKph",
        "ioKjxjKoh",
        "juuuxuuuh",
        ".uuuuuuu."
      ], 4, y);
      if (hiss) {
        rect(7, y + 8, 3, 2, "K");
        put(7, y + 8, "W"); put(9, y + 8, "W");
        put(8, y + 9, "c");
      } else {
        put(7, y + 8, "g"); put(8, y + 7, "x"); put(9, y + 8, "g");
      }
    });
    for (const s of [-1, 1]) { glint(8 + s * 6, y + 7, "B"); glint(8 + s * 7, y + 6, "B"); }
    layer(() => { rect(4, 15, 2, 2, "j"); rect(11, 15, 2, 2, "i"); });
    layer(() => {
      poly([[2, 20], [3, 17], [7, 16], [10, 18], [13, 16], [18, 17], [20, 20]], "B");
      rect(4, 17, 4, 1, "D");
      rect(13, 17, 3, 1, "C");
      rect(9, 19, 3, 1, "A");
      put(3, 19, "3"); put(16, 19, "2");
    });
    if (hiss) {
      const k = Math.floor(f / 2) % 2;
      glint(2, y + 10 + k, "B");
      glint(15 + k, y + 8, "B"); glint(16 + k, y + 7, "B");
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
return tatzelwurm_8bit;
},
function(){
const locksmith_8bit = (() => {
  // 鍵開けの錠前師　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "2": "#1f6e4a", "3": "#3a9a4c", "6": "#1d2f6b", "7": "#2a55a8", "8": "#3f86d6", "K": "#251728", "x": "#ff9a8a", "g": "#733828", "h": "#9c5434", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc", "N": "#d98e68", "O": "#f4b78a", "P": "#ffd9b3" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const open = f >= 28;
    const lift = !open ? 0 : f === 28 ? 1 : f < 44 ? 2 : f < 46 ? 1 : 0;
    const jig = f < 26 ? (Math.floor(f / 3) % 2) : 0;
    rect(14, 5 - lift, 4, 1, "D");
    put(13, 6 - lift, "D"); put(18, 6 - lift, "C");
    rect(13, 7 - lift, 1, 4 + lift, "D");
    rect(18, 7 - lift, 1, open ? 2 : 4, "C");
    layer(() => {
      rect(12, 10, 8, 8, "o");
      rect(13, 18, 6, 1, "n");
      rect(12, 10, 8, 1, "p");
      rect(12, 10, 1, 8, "p");
      rect(19, 11, 1, 7, "n");
      rect(15, 12, 2, 2, "K");
      rect(15, 14, 2, 2, "K");
    });
    layer(() => {
      rect(4, 16, 6, 2, "7");
      rect(3, 17, 2, 2, "6");
      rect(8, 16, 2, 3, "7");
      rect(2, 18, 3, 2, "g");
      rect(8, 18, 3, 2, "h");
      rect(4, 11, 6, 5, "3");
      rect(4, 11, 2, 5, "2");
      rect(7, 12, 2, 4, "h");
    });
    layer(() => {
      rect(5, 6, 7, 5, "O");
      rect(5, 7, 2, 4, "g");
      put(7, 9, "N");
      rect(5, 3, 6, 3, "7");
      rect(6, 3, 4, 1, "8");
      rect(10, 5, 3, 1, "8");
      if (open) { put(9, 8, "K"); put(10, 7, "K"); put(11, 8, "K"); }
      else { put(10, 7, "K"); put(10, 8, "K"); }
      put(9, 9, "x");
    });
    layer(() => {
      line(6, 12, 8, 14, "3");
      line(8, 14, 10, 13 + jig, "3");
      put(11, 13 + jig, "P"); put(11, 14 + jig, "N");
    });
    line(12, 13 + jig, 14, 13, "E");
    const sw = Math.round(Math.sin(TAU * f / 16));
    put(5, 15, "o"); put(5 + sw, 16, "p"); put(5 + sw, 17, "n");
    if (!open && f % 8 < 4) { glint(14, 2, "B"); glint(16, 2, "B"); }
    if (open && f < 40) {
      sparkle(18, 3, f % 4 < 2 ? 2 : 1, "o");
      glint(20, 9, "n"); glint(12, 2, "o");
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
return locksmith_8bit;
},
function(){
const storage_full_8bit = (() => {
  // 保存容量の不足　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "2": "#1f6e4a", "3": "#3a9a4c", "4": "#72c24e", "8": "#3f86d6", "K": "#251728", "b": "#a3162a", "d": "#ec3d3c", "e": "#ff6a58", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "v": "#fffaf2", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = (f + 30) % 48;
    const level = Math.min(1, 0.12 + t / 30);
    const over = t >= 27;
    const hot = level > 0.72;
    const shake = over && t < 42 ? f % 2 : 0;
    const doc = (x, y) => {
      layer(() => {
        rect(x, y, 4, 5, "v");
        put(x + 3, y, "D");
        rect(x + 1, y + 1, 2, 1, "8");
        rect(x + 1, y + 3, 2, 1, "C");
      });
    };
    if (over) {
      const p = (t - 27) / 21;
      doc(Math.round(5 - p * 3), Math.round(3 - Math.sin(p * 2.6) * 1 + p * p * 7));
    }
    const x = 4 + shake;
    rect(x + 1, 7, 9, 1, "E");
    rect(x, 8, 10, 1, "D");
    rect(x, 9, 9, 11, "C");
    rect(x + 9, 8, 1, 11, "B");
    rect(x, 9, 1, 11, "D");
    rect(x, 19, 9, 1, "B");
    rect(x + 1, 10, 6, 9, "A");
    const h = Math.round(7 * level);
    const col = hot ? ["b", "d", "e"] : level > 0.45 ? ["n", "o", "p"] : ["2", "3", "4"];
    rect(x + 2, 18 - h, 4, h, col[1]);
    rect(x + 2, 18 - h, 4, 1, col[2]);
    rect(x + 5, 18 - h, 1, h, col[0]);
    put(x + 8, 15, hot && f % 4 < 2 ? "e" : "A");
    put(x + 8, 17, "4");
    if (over) {
      const p = ((t - 30 + 48) % 48) / 18;
      if (p < 1) doc(Math.round(10 + p * 6), Math.round(3 - Math.sin(p * 2.4) * 1 + p * p * 4));
      doc(7 + shake, t % 4 < 2 ? 2 : 3);
    } else if (t < 22) {
      doc(7, 2 + Math.floor((t % 12) / 4));
    }
    const lit = over && t % 6 < 4;
    layer(() => {
      const c = lit ? "o" : hot ? "n" : "B";
      for (let j = 0; j < 7; j++) rect(15 - Math.floor((j + 1) / 2), 9 + j, 1 + Math.floor((j + 1) / 2) * 2, 1, c);
      rect(15, 11, 1, 3, "K");
      put(15, 15, "K");
    });
    if (lit) { glint(15, 6, "n"); glint(18, 8, "n"); glint(19, 11, "n"); }
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return storage_full_8bit;
},
function(){
const yeti_crab_8bit = (() => {
  // 毛深い雪男ガニ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "0": "#c2ecff", "8": "#3f86d6", "9": "#6fbcf0", "K": "#251728", "x": "#ff9a8a", "n": "#cf8d1e", "o": "#ffcb3d", "p": "#fff09a", "t": "#ecd2b8", "v": "#fffaf2", "A": "#2e3346", "B": "#545c76", "C": "#8893b6", "R": "#e06a22", "M": "#a85f4a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const ph = TAU * f / 48;
    rect(2, 18, 3, 2, "A"); rect(2, 16, 2, 2, "B");
    rect(17, 18, 3, 2, "A"); rect(18, 15, 2, 3, "B");
    rect(5, 19, 12, 1, "A");
    put(2, 15, "R"); put(19, 14, "R");
    for (const s of [-1, 1]) {
      const cx = 10.5 + s * 0.5;
      for (let k = 0; k < 3; k++) {
        const m = Math.round(Math.sin(ph * 2 + k * 2 + s) * 0.6);
        line(cx + s * 3, 13 + k, cx + s * (6 + (k === 1 ? 1 : 0)), 13 + k * 2 + m, "t");
        put(cx + s * (6 + (k === 1 ? 1 : 0)), 14 + k * 2 + m, "C");
      }
    }
    for (const s of [-1, 1]) {
      const w = Math.round(Math.sin(ph + (s > 0 ? Math.PI : 0)));
      const X = d => s < 0 ? d : 21 - d;
      const open = Math.sin(ph * 2 + s) > 0 ? 1 : 0;
      layer(() => {
        line(X(7), 12, X(4), 10 - w, "o");
        line(X(7), 11, X(4), 9 - w, "p");
        line(X(7), 13, X(4), 11 - w, "n");
        rect(Math.min(X(3), X(5)), 6 - w, 3, 4, "o");
        rect(Math.min(X(3), X(3)), 7 - w, 1, 3, "p");
        put(X(2), 8 - w, "p"); put(X(2), 10 - w, "n"); put(X(6), 8 - w, "n"); put(X(6), 10 - w, "p");
        rect(Math.min(X(2), X(3)), 3 - w, 2, 3, "p");
        rect(Math.min(X(5 + open), X(6 + open)), 3 - w, 2, 3, "o");
        put(X(3), 2 - w, "v"); put(X(5 + open), 2 - w, "v");
      });
    }
    layer(() => {
      ell(10.5, 13, 4.5, 4, "v");
      rect(8, 9, 6, 2, "v");
      rect(8, 16, 6, 1, "t");
      put(7, 15, "t"); put(14, 15, "t");
      put(9, 11, "K"); put(12, 11, "K");
      put(8, 13, "x"); put(13, 13, "x");
      rect(10, 13, 2, 1, "M");
      for (const p of [[8, 15], [10, 16], [13, 15], [11, 15]]) put(p[0], p[1], "o");
    });
    for (let k = 0; k < 3; k++) {
      const p = (f / 48 * (1 + k % 2) + k * 0.37) % 1;
      const x = [2, 19, 10][k] + Math.round(Math.sin(p * 9 + k) * 0.6);
      const y = k === 2 ? 7 - p * 5 : 13 - p * 11;
      glint(x, y, "9"); glint(x + 1, y, "8"); glint(x, y - 1, "0");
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
return yeti_crab_8bit;
},
function(){
const vascular_stent_8bit = (() => {
  // 血管を広げる網の筒　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "K": "#251728", "x": "#ff9a8a", "a": "#6e0f1e", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "e": "#ff6a58", "C": "#8893b6", "D": "#b9c4de", "E": "#e6eefc" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function sparkle(x, y, r, c) {
    glint(x, y, "W");
    for (let k = 1; k <= r; k++) {
      glint(x - k, y, c); glint(x + k, y, c); glint(x, y - k, c); glint(x, y + k, c);
    }
  }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const t = (f + 30) % 48;
    const o = t < 6 ? 0 : t < 22 ? (t - 6) / 16 : t < 42 ? 1 : (48 - t) / 6;
    const e = o * o * (3 - 2 * o);
    const half = x => {
      const d = Math.abs(x - 10.5);
      const k = d < 4.5 ? 1 : d > 7 ? 0 : 0.5;
      return Math.round(4 + (e * 3 - 0) * k);
    };
    for (let x = 2; x <= 19; x++) {
      const h = half(x);
      put(x, 11 - h - 1, "e");
      put(x, 11 - h, "c");
      rect(x, 11 - h + 1, 1, h * 2 - 1, "a");
      put(x, 11 + h, "c");
      put(x, 11 + h + 1, "b");
    }
    for (const x of [2, 19]) { rect(x, 6, 1, 11, "d"); rect(x, 8, 1, 7, "a"); }
    const r = half(10) - 1;
    for (let x = 3; x <= 11; x += 8) {
      line(x, 11, x + 4, 11 - r, "E"); line(x + 4, 11 - r, x + 8, 11, "D");
      line(x, 11, x + 4, 11 + r, "D"); line(x + 4, 11 + r, x + 8, 11, "C");
    }
    for (let x = 0; x <= 16; x += 8) {
      if (x === 8) continue;
      const a = x ? 11 : 3;
      line(a, 11 - r, a + 4, 11, "C"); line(a + 4, 11 - r, a, 11, "C");
    }
    rect(4, 11 - r, 14, 1, "E");
    rect(4, 11 + r, 14, 1, "C");
    for (let k = 0; k < 3; k++) {
      const x = 3 + ((k * 16 + f * (k % 2 ? 2 : 1)) % 48) % 15;
      const y = Math.round(11 + [-0.35, 0.4, 0][k] * (half(x) - 1));
      rect(x, y, 2, 2, "d");
      put(x, y, "x");
    }
    if (o > 0 && o < 1) {
      const d = f % 4 < 2 ? 0 : 1;
      for (const x of [7, 14]) {
        glint(x, 2 + d, "c"); glint(x - 1, 3 + d, "c"); glint(x + 1, 3 + d, "c");
        glint(x, 20 - d, "c"); glint(x - 1, 19 - d, "c"); glint(x + 1, 19 - d, "c");
      }
    } else if (o === 1) {
      sparkle(6, 5, f % 8 < 4 ? 1 : 0, "E");
      sparkle(15, 17, f % 8 < 4 ? 0 : 1, "E");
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
return vascular_stent_8bit;
},
function(){
const belly_button_8bit = (() => {
  // まんまるおへそ　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "3": "#3a9a4c", "4": "#72c24e", "6": "#1d2f6b", "7": "#2a55a8", "8": "#3f86d6", "K": "#251728", "g": "#733828", "o": "#ffcb3d", "p": "#fff09a", "v": "#fffaf2", "M": "#a85f4a", "N": "#d98e68", "O": "#f4b78a", "P": "#ffd9b3" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) put(x, y, c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const wob = f >= 10 && f < 34 ? Math.sin((f - 10) * Math.PI / 4) * (1 - (f - 10) / 24) : 0;
    const w = Math.round(wob);
    const rx = 7.6 + wob * 0.9 + Math.sin(TAU * f / 48) * 0.2;
    rect(6, 4, 10, 5, "O");
    ell(10.5, 11 + w * 0.5, rx, 6.6 - w * 0.4, "O");
    rect(5, 8, 2, 6, "P");
    rect(16 + w, 10, 1, 5, "N");
    put(7, 8, "v"); put(6, 9, "v");
    layer(() => {
      rect(4, 2, 14, 3, "3");
      rect(3, 4, 3, 2, "3"); rect(16, 4, 3, 2, "3");
      rect(5, 2, 5, 1, "4");
      rect(5, 4, 12, 1, "v");
    });
    layer(() => {
      rect(3, 16, 16, 4, "7");
      rect(3, 16, 16, 1, "8");
      rect(3, 19, 16, 1, "6");
      rect(10, 17, 2, 2, "o");
      put(10, 17, "p");
    });
    const ny = 12 + w;
    rect(9, ny - 1, 4, 3, "N");
    rect(10, ny, 2, 2, "g");
    put(10, ny, "M"); put(11, ny - 1, "M");
    put(9, ny + 2, "P"); put(12, ny + 2, "P");
    const dent = f < 4 ? 0 : f < 18 ? 1 - (f - 4) / 14 : 0;
    if (dent > 0) {
      put(15, 13, "M");
      if (dent > 0.4) { put(14, 13, "N"); put(15, 14, "N"); put(14, 14, "M"); }
    }
    if (f < 12 || f >= 44) {
      const k = f >= 44 ? (f - 44) / 4 : f < 7 ? 1 : (12 - f) / 5;
      const tx = Math.round(18 - Math.min(1, k) * 3), ty = Math.round(16 - Math.min(1, k) * 2);
      layer(() => {
        line(tx, ty, 18, 17, "P");
        line(tx, ty + 1, 18, 18, "O");
        rect(17, 17, 3, 3, "N");
        put(tx, ty, "v");
      });
    }
    if (f >= 10 && f < 30 && f % 4 < 3) {
      glint(1, 9, "N"); glint(1, 12, "N"); glint(20, 9, "N"); glint(20, 12, "N");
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
return belly_button_8bit;
},
function(){
const blindfold_tag_8bit = (() => {
  // 目隠し鬼　12fps・48コマ
  const S = 22;
  const N = 48;
  const TAU = Math.PI * 2;
  const pal = { "6": "#1d2f6b", "7": "#2a55a8", "8": "#3f86d6", "K": "#251728", "x": "#ff9a8a", "b": "#a3162a", "c": "#d02432", "d": "#ec3d3c", "f": "#4a2320", "g": "#733828", "h": "#9c5434", "n": "#cf8d1e", "o": "#ffcb3d", "R": "#e06a22", "M": "#a85f4a", "N": "#d98e68", "O": "#f4b78a", "P": "#ffd9b3" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S + 2;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(rows, x, y) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 別レイヤーに描き、下の絵との境目に縁を付けて重ねる
  function layer(fn, edge) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (g[i] && ((i % S > 0 && top[i - 1]) || (i % S < S - 1 && top[i + 1]) || top[i - S] || top[i + S])) g[i] = edge || "K";
    }
  }
  // 輪郭線の後に重ねる効果
  function glint(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function dot(x, y, c) {
    if (x < 0 || y < 0 || x > S - 1 || y > S - 1) return;
    ctx.fillStyle = pal[c];
    ctx.fillRect(x + 1, y + 1, 1, 1);
  }
  function flush() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) dot(x, y, c);
      }
    }
    for (const q of post) dot(q[0], q[1], q[2]);
  }

  function scene(f) {
    const step = Math.sin(TAU * f / 24);
    const s = step > 0.4 ? 1 : step < -0.4 ? -1 : 0;
    const bob = s ? 0 : -1;
    const x = 5 + Math.round(Math.sin(TAU * f / 48) * 0.6);
    // 奥の腕と脚
    line(x + 5, 12 + bob, x + 11, 11 + bob, "N");
    rect(x + 12, 11 + bob, 2, 1, "O");
    line(x + 3, 15 + bob, x + 2 - s * 2, 17, "6");
    rect(x + 1 - s * 2, s < 0 ? 17 : 18, 3, 2, "f");
    layer(() => {
      line(x + 4, 15 + bob, x + 5 + s * 2, 17, "7");
      line(x + 3, 15 + bob, x + 4 + s * 2, 17, "8");
      rect(x + 4 + s * 2, s > 0 ? 17 : 18, 3, 2, "g");
    });
    layer(() => {
      rect(x + 1, 11 + bob, 6, 5, "o");
      rect(x + 1, 12 + bob, 6, 1, "8");
      rect(x + 1, 14 + bob, 6, 1, "8");
    });
    const fl = Math.round(Math.sin(TAU * f / 12));
    line(x, 7 + bob, x - 2, 7 + bob + fl, "c");
    line(x, 8 + bob, x - 2, 10 + bob - fl, "b");
    layer(() => {
      art([
        "..hhhh..",
        ".hhhhhh.",
        "ghhOOOOh",
        "cddddddd",
        "cccccccc",
        "ggOOOOxO",
        "ggOOOOKO",
        "..NOOOO."
      ], x, 3 + bob);
    });
    layer(() => {
      line(x + 2, 13 + bob, x + 9, 15 + bob, "o");
      line(x + 2, 14 + bob, x + 9, 16 + bob, "n");
      rect(x + 10, 14 + bob + (s > 0 ? 1 : 0), 3, 2, "P");
    });
    const clap = (cx, cy, p) => {
      const gap = p < 4 ? 2 : 1;
      for (const d of [-1, 1]) { glint(cx + d * gap, cy, "M"); glint(cx + d * gap, cy + 1, "N"); }
      if (p >= 4 && p < 8) { glint(cx, cy - 2, "R"); glint(cx - 2, cy - 2, "R"); glint(cx + 2, cy - 2, "R"); }
    };
    clap(18, 4, (f + 2) % 12);
    clap(18, 18, (f + 8) % 12);
    clap(2, 15, (f + 5) % 12);
  }

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((frame % N) + N) % N);
    flush();
    return canvas;
  };
})();
return blindfold_tag_8bit;
}
]);
