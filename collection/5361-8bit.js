window.pixelBatch("5361-8bit",[
function(){
const ski_moguls_8bit = (() => {
  // こぶ斜面のモーグル　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", w: "#ffffff", s: "#dceafd", S: "#a8c4ee", q: "#7c98d0", h: "#2b6fe0", H: "#8fd0ff", o: "#ff9a2a", f: "#ffd1a8", r: "#e8323a", R: "#a4172f", n: "#33427c", k: "#251728", t: "#10907e", y: "#ffd93d" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const bumpAt = x => Math.cos((x + f) * Math.PI / 4);
    const surf = x => Math.round(16.5 + (x - 11) * 0.22 - 1.4 * bumpAt(x));
    for (let x = 3; x <= 20; x++) {
      const top = surf(x);
      for (let y = top; y <= 20; y++) put(x, y, y === top ? "w" : y >= 20 ? "q" : y > top + 2 ? "S" : "s");
    }
    const air = f >= 32;
    const u = (f - 32) / 16;
    const lift = air ? Math.round(Math.sin(u * Math.PI) * 3) : 0;
    const bend = !air && bumpAt(12) > 0 ? 1 : 0;
    const foot = surf(12) - 1 - lift;
    const y = foot - 10 + bend;
    art(8, y, [
      "..hhh..",
      ".hHhhh.",
      ".hhooo.",
      "..hfff.",
      ".rrrr..",
      "Rrrrrr.",
      ".Rrrr.k"
    ]);
    put(15, y + 7, "k");
    if (air && u > 0.2 && u < 0.8) {
      line(9, y + 7, 6, foot - 1, "n"); line(12, y + 7, 16, foot - 1, "n");
      line(3, foot - 3, 9, foot + 1, "t"); line(13, foot + 1, 19, foot - 3, "t");
      put(3, foot - 3, "y"); put(19, foot - 3, "y");
      spark(4, 4, 1, "y"); spark(19, 6, 1, "h");
    } else {
      rect(9, y + 7, 4, 1, "n");
      if (bend) { put(12, foot - 2, "n"); put(9, foot - 2, "n"); }
      else { line(9, y + 8, 9, foot - 1, "n"); line(12, y + 8, 13, foot - 1, "n"); }
      line(7, foot - 1, 17, foot + 1, "t");
      put(17, foot, "y"); put(7, foot - 1, "y");
      for (let i = 0; i < 4; i++) {
        const p = ((f + i * 4) % 8) / 8;
        dot(7 - p * 4, surf(7) - 2 - Math.sin(p * Math.PI) * (2 + i % 2 * 2), "w");
      }
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ski_moguls_8bit;
},
function(){
const muay_thai_headband_8bit = (() => {
  // ムエタイの輪冠と腕飾り　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", r: "#e03038", w: "#f4f0fa", b: "#2e68d0", y: "#ffc82a", R: "#8c1c2c", B: "#14336e", o: "#ffe45a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const bob = Math.round(Math.sin(2 * t));
    const sway = Math.round(Math.sin(2 * t - 1.2));
    const cy = 7 + bob;
    const COL = ["r", "w", "b", "y"];
    for (let i = 0; i < 64; i++) {
      const a = i / 64 * Math.PI * 2, c = COL[Math.floor(i / 64 * 12 + 0.5) % 4];
      const x = 10.5 + Math.cos(a) * 7, y = cy + Math.sin(a) * 3.2;
      put(x, y, c); put(x, y + 1, c);
    }
    line(17, cy, 19, cy + 3, "r"); line(19, cy + 3, 19 + sway * 0.5, cy + 6, "b");
    rect(19 + sway, cy + 7, 1, 2, "y"); put(18 + sway, cy + 8, "y"); put(20 + sway, cy + 8, "o");
    const band = (cx, col, dark, phase, dir) => {
      const y = 17 + Math.round(Math.sin(2 * t + phase));
      for (let i = 0; i < 32; i++) {
        const a = i / 32 * Math.PI * 2;
        const c = i % 8 < 2 ? "y" : (Math.sin(a) > 0 ? col : dark);
        put(cx + Math.cos(a) * 3, y + Math.sin(a) * 1.7, c);
        if (Math.sin(a) > 0) put(cx + Math.cos(a) * 3, y + Math.sin(a) * 1.7 + 1, c);
      }
      const s = Math.round(Math.sin(2 * t + phase - 1) * 0.7);
      put(cx + dir * 4, y + 1, col); put(cx + dir * 4 + s * 0.5, y + 2, "y"); put(cx + dir * 4 + s, y + 3, col);
    };
    band(8, "r", "R", 1.5, -1);
    band(15, "b", "B", 3.5, 1);
    const p = [[4, 3], [19, 3], [11, 13], [3, 11]][Math.floor(f / 4) % 4];
    spark(p[0], p[1], f % 4 === 1 || f % 4 === 2 ? 1 : 0, "o");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return muay_thai_headband_8bit;
},
function(){
const breakdance_8bit = (() => {
  // ブレイクダンスの背回り　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", n: "#3f6ad0", N: "#24388a", o: "#ffb830", O: "#c87810", f: "#f5b488", F: "#c87860", r: "#e03038", R: "#8c1c2c", w: "#ffffff", k: "#251728", z: "#8a86a8", c: "#59c8f0", C: "#b8ecff", y: "#ffd93d" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const a = f * Math.PI / 12;
    const c = Math.cos(a), s = Math.sin(a);
    rect(5, 20, 14, 1, "z");
    const hip = [11.5 + s, 12.5 + c * 0.6];
    const sh = [11.5 + 3 * c, 16 + s * 0.6];
    const head = [11.5 + 6 * c, 16.5 + s * 0.8];
    const footA = [5, 6 + 2.6 * s], footB = [18, 6 - 2.6 * s];
    const leg = (foot, ink) => {
      line(hip[0], hip[1], foot[0], foot[1], ink);
      line(hip[0], hip[1] - 1, foot[0], foot[1] - 1, ink);
      line(hip[0] + 1, hip[1], foot[0] + 1, foot[1], ink);
      rect(foot[0] - 1, foot[1] - 2, 3, 2, "w");
      put(foot[0], foot[1] - 1, "r");
    };
    const drawHead = () => {
      const x = Math.round(head[0]) - 2, y = Math.round(head[1]) - 3;
      art(x, y, [
        ".rrr.",
        "rrwrr",
        "RRRRR",
        s > -0.3 ? "fkfkf" : "fffff",
        s > -0.3 ? "ffFff" : "Fffff",
        ".fff."
      ]);
      put(x + (c >= 0 ? 5 : -1), y + 2, "r");
    };
    leg(s > 0 ? footB : footA, "N");
    if (s < -0.3) drawHead();
    ell(sh[0], sh[1], 2.8, 2.4, "o");
    line(hip[0], hip[1] + 1, sh[0], sh[1], "o");
    line(hip[0] + 1, hip[1] + 1, sh[0] + 1, sh[1], "O");
    ell(hip[0], hip[1], 2, 1.6, "n");
    leg(s > 0 ? footA : footB, "n");
    if (s >= -0.3) drawHead();
    const hx = sh[0] - 4 * s;
    line(sh[0], sh[1], hx, 19, "O");
    put(hx, 19, "f"); put(hx + 1, 19, "f");
    for (let k = 0; k < 2; k++) {
      for (let j = 1; j < 6; j++) {
        const b = a - j * 0.22 + k * Math.PI;
        dot(11.5 + (k ? 9 : -9) - (k ? 1 : -1) * j * 1.3, 6 + (k ? -2.6 : 2.6) * Math.sin(b - k * Math.PI) - 3.5, j < 3 ? "c" : "C");
      }
    }
    if (f % 12 < 6) spark(3, 13, f % 12 < 3 ? 1 : 0, "y");
    else spark(20, 12, 1, "y");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return breakdance_8bit;
},
function(){
const horse_racing_8bit = (() => {
  // 競走馬と騎手　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#d8782e", m: "#a84a20", d: "#6a2818", k: "#251728", M: "#3e1a1e", w: "#ffffff", p: "#ff5a9c", c: "#2cb4d0", r: "#e03038", f: "#ffd1a8", n: "#3e2a4a", t: "#c89050", l: "#a8ccee" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 6;
    const bob = Math.round(0.7 * Math.sin(t));
    const leg = (hx, phase, ink) => {
      const s = Math.sin(t + phase), up = Math.max(0, Math.cos(t + phase));
      const fx = hx + s * 3, fy = 20 - up * 2;
      const kx = hx + s * 1.8 + (up > 0.5 ? 1 : 0), ky = 18 - up;
      const seg = (x0, y0, x1, y1) => {
        for (let i = 0; i <= 4; i++) dot(x0 + (x1 - x0) * i / 4, y0 + (y1 - y0) * i / 4, ink);
      };
      seg(hx, 16 + bob, kx, ky);
      seg(kx, ky, fx, fy);
      dot(fx, fy, "k");
    };
    leg(7, 2.4, "d"); leg(13, 5.3, "d");
    const sway = Math.round(Math.sin(t - 1));
    line(5, 12 + bob, 3, 13 + bob + sway, "M"); line(5, 13 + bob, 3, 15 + bob + sway, "M");
    ell(9.5, 13.5 + bob, 5, 2.8, "m");
    ell(9, 12.6 + bob, 3.5, 1.4, "a");
    line(13, 13 + bob, 16, 9 + bob, "m"); line(14, 13 + bob, 17, 9 + bob, "m"); line(12, 12 + bob, 15, 8 + bob, "a");
    art(15, 5 + bob, [
      ".a....",
      ".aa...",
      "maaa..",
      "mmkaa.",
      "mmaaaa",
      ".d.mww"
    ]);
    line(14, 7 + bob, 11, 11 + bob, "M"); put(12, 8 + bob + sway, "M");
    leg(6, 3.1, "m"); leg(14, 0, "a");
    const jb = Math.round(0.6 * Math.sin(t - 1.2)) + bob;
    rect(8, 11 + bob, 4, 2, "w"); put(9, 11 + bob, "r");
    line(7, 8 + jb, 9, 10 + jb, "w"); line(10, 10 + jb, 9, 12 + jb, "n");
    art(7, 5 + jb, [
      "...pc",
      ".cpcp",
      "pcpc.",
      "cp..."
    ]);
    art(10, 2 + jb, [
      ".rrr.",
      "rrrrr",
      ".ffk.",
      ".fff."
    ]);
    line(12, 8 + jb, 14, 9 + jb, "c"); put(15, 9 + jb, "f");
    for (let i = 0; i < 4; i++) {
      const p = ((f + i * 3) % 12) / 12;
      dot(6 - p * 4, 20 - Math.sin(p * Math.PI) * (1 + i % 3), "t");
    }
    const x = 4 - (f % 6 < 3 ? 1 : 0);
    dot(x, 6, "l"); dot(x + 1, 6, "l"); dot(x + 2, 6, "l");
    dot(x + 1, 9, "l"); dot(x + 2, 9, "l");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return horse_racing_8bit;
},
function(){
const granite_block_8bit = (() => {
  // 御影石の切り石　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#eeecf4", b: "#c4c2d0", c: "#9a98aa", d: "#6c6a80", e: "#46445a", k: "#2e2c42", r: "#b89094", w: "#ffffff", y: "#fff6c8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const sweep = -8 + f * 0.8;
    const speck = (x, y, base, dark, light) => {
      const n = (x * 7 + y * 13 + x * y * 3) % 11;
      return n === 0 ? dark : n === 4 ? light : n === 7 && base !== "d" ? "r" : base;
    };
    const lit = (x, y) => Math.abs(x + y * 0.6 - sweep - 3) < 1.6;
    for (let y = 4; y <= 8; y++) {
      for (let x = 4 + (8 - y); x <= 15 + (8 - y); x++) put(x, y, lit(x, y) ? "w" : speck(x, y, "b", "d", "a"));
    }
    for (let y = 9; y <= 18; y++) {
      for (let x = 4; x <= 15; x++) put(x, y, lit(x, y) ? speck(x, y, "a", "c", "w") : speck(x, y, "c", "e", "b"));
    }
    const right = [19, 20, 19, 20, 20, 19, 18, 20, 20, 19, 20, 19, 18, 17, 16];
    for (let y = 4; y <= 18; y++) {
      const left = 16 + Math.max(0, 8 - y);
      for (let x = left; x <= right[y - 4]; x++) {
        const facet = (x + y * 2) % 9 < 3 ? "e" : (x * 2 + y) % 11 < 4 ? "c" : "d";
        put(x, y, speck(x, y, facet, "k", "b"));
      }
    }
    line(4, 9, 15, 9, "a"); line(16, 9, 16, 18, "b"); line(16, 8, 19, 5, "a");
    art(3, 19, [".cc", "eee"]);
    art(16, 19, [".bcd", "eeee"]);
    for (const [x, y, p] of [[8, 5, 0], [12, 13, 16], [6, 16, 32]]) {
      const k = (f + p) % 48;
      if (k < 9) spark(x, y, k < 3 || k > 5 ? 1 : 2, "y");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return granite_block_8bit;
},
function(){
const labradorite_8bit = (() => {
  // 虹光る曹灰長石　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#7b8496", b: "#596072", c: "#404656", d: "#2c3040", e: "#1c1e2c", t: "#1c8a90", T: "#2fc8b8", U: "#a0fff0", u: "#1e62b8", v: "#3aa0f0", V: "#b4e4ff", g: "#2f9c58", G: "#7ee06a", y: "#b8861c", Y: "#f0c83c", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const half = Math.floor((f + 6) / 24) % 2;
    const HUES = [["t", "t", "T", "U"], ["u", "u", "v", "V"]];
    const zone = (X, Y, px0, py0, rx, ry, phase, hue) => {
      const ox = X - px0 - Math.cos(t + phase) * 4, oy = Y - py0 - Math.sin(t + phase) * 3;
      const p = ox * 0.77 - oy * 0.64, q = ox * 0.64 + oy * 0.77;
      const k = 1 - Math.hypot(p / rx, q / ry);
      const power = 0.55 + 0.45 * Math.sin(t + phase);
      if (k <= 0 || power < 0.15) return "";
      const lv = k * 0.9 + power * 0.55 - 0.25;
      if (lv < 0.2) return "";
      return hue[lv < 0.45 ? 0 : lv < 0.7 ? 1 : lv < 1.0 ? 2 : 3];
    };
    for (let y = 3; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - 11.5) / 8.7, ny = (y - 11.5) / 8.9, d = nx * nx + ny * ny;
        if (d > 1) continue;
        const light = -0.35 * nx - 0.45 * ny + 0.55 * Math.sqrt(1 - d);
        const base = "edcba"[Math.max(0, Math.min(4, Math.floor(light * 5)))];
        const X = 35 + (x - 11.5) * 3.5, Y = 35 + (y - 11.5) * 3.5;
        put(x, y, zone(X, Y, 28, 27, 24, 11, 0, HUES[half]) ||
          zone(X, Y, 44, 46, 20, 11, 2.4, HUES[1 - half]) ||
          zone(X, Y, 48, 22, 13, 8, 4.2, ["g", "g", "G", "G"]) ||
          zone(X, Y, 22, 49, 14, 8, 3.5, ["y", "y", "Y", "Y"]) || base);
      }
    }
    put(6, 8, "w"); put(7, 7, "w"); put(8, 6, "w"); put(5, 10, "a");
    for (const [x, y, p] of [[9, 8, 0], [15, 15, 20], [16, 7, 34]]) {
      const k = (f + p) % 48;
      if (k < 12) spark(x, y, k < 3 || k > 8 ? 1 : 2, "U");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return labradorite_8bit;
},
function(){
const zoukin_8bit = (() => {
  // 絞った雑巾とバケツの端　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", w: "#ffffff", W: "#dfe3f2", g: "#a8acc8", b: "#3a5aa8", s: "#ffd6ae", S: "#d88a64", m: "#2f74a4", c: "#59c8f0", C: "#2f7fb4", l: "#a8cce0", d: "#3c5a78", r: "#d0292f", y: "#ffd93d" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    rect(4, 18, 16, 1, "l"); rect(5, 19, 14, 1, "d"); rect(6, 20, 12, 1, "d");
    rect(6, 18, 12, 1, "C");
    for (let x = 6; x < 18; x++) if ((x + Math.floor(f / 3)) % 5 === 0) put(x, 18, "c");
    const hand = (x, y, side) => {
      art(x, y, side > 0
        ? ["..sss.", ".sssss", "mssSSS", "mmssss", "mmsSSS", "m.sss."]
        : [".sss..", "sssss.", "SSSssm", "ssssmm", "SSSsmm", ".sss.m"]);
    };
    if (f < 30 || f >= 46) {
      const tw = f < 30 ? f : 0;
      const rot = f < 30 ? Math.round(Math.sin(f * Math.PI / 6)) : 0;
      for (let x = 8; x <= 15; x++) {
        const mid = 9 + (x > 9 && x < 14 ? 1 : 0);
        for (let y = mid - 2; y <= mid + 2; y++) {
          const k = (x + y + tw) % 4;
          put(x, y, k === 0 ? "g" : k === 1 ? "W" : "w");
        }
        if ((x + tw) % 4 === 2) put(x, mid, "b");
      }
      hand(3, 6 + rot, 1);
      hand(15, 6 - rot, -1);
      if (f < 30) {
        for (let i = 0; i < 3; i++) {
          const p = ((f + i * 5) % 15) / 15;
          const x = 9 + i * 3, y = 13 + p * p * 4;
          put(x, y, "c"); put(x, y - 1, "l");
        }
        if (f % 8 < 4) { dot(9, 4, "c"); dot(9, 3, "c"); dot(12, 3, "c"); dot(12, 2, "c"); dot(15, 4, "c"); dot(15, 3, "c"); }
      }
    } else {
      const k = f - 30;
      const snap = [2, -1, 1, 0][k] || 0;
      for (let x = 7; x <= 16; x++) {
        const wave = Math.round(Math.sin((x - 7) / 9 * Math.PI) * snap);
        for (let y = 6; y <= 15; y++) {
          const edge = x === 16 || y === 15;
          put(x, y + wave, edge ? "g" : (x % 3 === 0 && y % 3 === 0) ? "b" : (x === 10 && y === 13) ? "r" : "w");
        }
      }
      hand(3, 4, 1);
      hand(15, 4, -1);
      if (k < 8) {
        spark(5, 13, 1, "y"); spark(18, 13, 1, "y");
        dot(9, 17 + (k > 3 ? 0 : -1), "c"); dot(14, 17, "c");
      } else if (k % 4 < 2) spark(14, 8, 1, "y");
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return zoukin_8bit;
},
function(){
const sleep_mask_8bit = (() => {
  // 安眠アイマスク　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#6c7ed4", b: "#4556b0", n: "#2e3d8c", N: "#1f2a66", v: "#b4a0e8", s: "#8a94d8", w: "#fff6d8", y: "#ffe27a", Y: "#d8b850", p: "#ff8fc0", c: "#b8ecff", C: "#6cb8f0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const cy = 14 + Math.round(Math.sin(t));
    let prev = null;
    for (let i = 0; i <= 16; i++) {
      const a = Math.PI + i / 16 * Math.PI;
      const p = [11.5 + Math.cos(a) * 8.5, cy - 1 + Math.sin(a) * 8];
      if (prev) line(prev[0], prev[1], p[0], p[1], "s");
      prev = p;
    }
    const lobe = (x, y) => Math.hypot((x - 7.5) / 4.8, (y - cy) / 4.6) <= 1 || Math.hypot((x - 15.5) / 4.8, (y - cy) / 4.6) <= 1 || (x >= 10 && x <= 13 && y >= cy - 3 && y <= cy + 1);
    for (let y = cy - 5; y <= cy + 5; y++) {
      for (let x = 2; x <= 21; x++) {
        if (!lobe(x, y)) continue;
        const rim = !lobe(x - 1, y) || !lobe(x + 1, y) || !lobe(x, y - 1) || !lobe(x, y + 1);
        put(x, y, rim ? (y < cy ? "v" : "b") : y < cy - 1 ? "b" : y > cy + 2 ? "N" : "n");
      }
    }
    for (const x of [5, 14]) {
      put(x, cy, "w"); put(x + 1, cy + 1, "w"); put(x + 2, cy + 1, "w"); put(x + 3, cy + 1, "w"); put(x + 4, cy, "w");
      put(x + 1, cy + 2, "a"); put(x + 3, cy + 2, "a");
    }
    put(5, cy + 2, "p"); put(18, cy + 2, "p");
    const mx = 10 + Math.round(Math.sin(t));
    art(mx, cy - 8, [".yy.", "yy..", "yy..", ".YYY"]);
    for (const [x, y, p] of [[4, -8, 0], [19, -1, 24]]) {
      const on = Math.sin(2 * t + p) > 0.3;
      spark(x, cy + y, on ? 1 : 0, on ? "w" : "a");
    }
    for (let i = 0; i < 2; i++) {
      const p = ((f + i * 24) % 48) / 48;
      const x = Math.round(14 + p * 5), y = Math.round(8 - p * 5);
      const col = p < 0.5 ? "C" : "c";
      dot(x, y - 1, col); dot(x - 1, y, col); dot(x + 1, y, col); dot(x, y + 1, col);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return sleep_mask_8bit;
},
function(){
const pedometer_8bit = (() => {
  // 腰につける歩数計　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#b0f4ea", b: "#62d8d4", c: "#36b4bc", d: "#1a5c6e", s: "#c3cbdc", S: "#6a728c", o: "#ff8a3c", l: "#bfe49c", L: "#8cb474", k: "#1f3a2c", n: "#24384e", y: "#ffcb3d", w: "#ffffff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const steps = Math.floor(f / 6);
    const swing = Math.sin(f * Math.PI / 6);
    rect(9, 2, 6, 3, "s"); rect(10, 3, 4, 1, "S");
    for (let y = 4; y <= 20; y++) {
      for (let x = 3; x <= 20; x++) {
        const nx = (x - 11.5) / 8.7, ny = (y - 12) / 8.6;
        if (nx * nx + ny * ny > 1) continue;
        const v = nx + ny;
        put(x, y, v < -0.8 ? "b" : v > 0.75 ? "d" : "c");
      }
    }
    put(6, 8, "a"); put(5, 9, "a"); put(5, 10, "a");
    rect(19, 9, 2, 3, "o");
    rect(6, 7, 12, 7, "d");
    rect(7, 8, 10, 5, "l"); rect(7, 8, 10, 1, "L");
    const step = steps % 2;
    art(8, 8 + (step ? 1 : 0), ["kk", "kk", "..", "kk"]);
    for (let i = 0; i < 3; i++) {
      const h = 1 + (i + steps) % 4;
      rect(11 + i * 2, 13 - h, 1, h, "k");
    }
    ell(11.5, 17, 4.6, 2.8, "n");
    const bx = Math.round(11.5 + swing * 2.6);
    line(11.5, 15, bx, 17, "s");
    rect(bx - 1, 17, 2, 2, "y");
    put(bx - 1, 17, "w");
    if (Math.abs(swing) > 0.8) {
      const x = swing > 0 ? 17 : 6;
      put(x, 17, "a"); put(x, 16, "a");
    }
    if (steps % 2) spark(3, 4, f % 6 < 3 ? 1 : 0, "y");
    else spark(20, 5, f % 6 < 3 ? 1 : 0, "y");
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return pedometer_8bit;
},
function(){
const gravity_orb_8bit = (() => {
  // 吸い込む重力球　12fps・48コマ
  const S = 24, N = 48;
  const pal = { K: "#251728", a: "#e47cff", b: "#8c34c8", c: "#4a1a7c", d: "#27104a", e: "#0c0418", w: "#ffffff", p: "#ff9cf0", g: "#a4e45c", G: "#3c8c38", s: "#dcccc8", S: "#8a7480" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [], post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x > 0 && y > 0 && x < S - 1 && y < S - 1) g[y * S + x] = c;
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  function dot(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, r, c) {
    dot(x, y, c);
    for (let k = 1; k <= r; k++) { dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c); }
  }
  // 塗った形の外側に1ドットの輪郭を付け、効果は輪郭なしで重ねる
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const i = y * S + x;
        const c = g[i] || (g[i - 1] || g[i + 1] || g[i - S] || g[i + S] ? "K" : "");
        if (c) { ctx.fillStyle = pal[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = pal[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  function scene(f) {
    const t = f * Math.PI / 24;
    const ring = front => {
      for (let i = 0; i < 80; i++) {
        const a = i / 80 * Math.PI * 2;
        if ((Math.sin(a) >= 0) !== front) continue;
        const ex = Math.cos(a) * 9.4, ey = Math.sin(a) * 3.2;
        const k = (((i / 80 - f / 24) % 0.5) + 0.5) % 0.5 * 2;
        const x = Math.round(11.5 + ex * 0.94 + ey * 0.34), y = Math.round(11.5 - ex * 0.34 + ey * 0.94);
        if (front || !g[y * S + x]) dot(x, y, k > 0.8 ? "a" : k > 0.5 ? "p" : "b");
      }
    };
    ell(11.5, 11.5, 5, 5, (x, y) => {
      const dx = x - 11.5, dy = y - 11.5, d = Math.hypot(dx, dy);
      const swirl = Math.sin(Math.atan2(dy, dx) * 2 + d * 1.6 - 4 * t);
      if (d < 1.6) return "e";
      if (d > 4) return swirl > 0.2 ? "a" : "b";
      return swirl > 0.4 ? "b" : swirl > -0.3 ? "c" : "d";
    });
    put(9, 8, "a"); put(8, 9, "w");
    ring(false);
    ring(true);
    for (let i = 0; i < 7; i++) {
      const p = (i * 0.444 + f / 48) % 1;
      const a = i * Math.PI * 2 / 7 * 3 + p * p * 4;
      const r = 8.4 * (1 - p * p * 0.93);
      const x = Math.round(11.5 + Math.cos(a) * r - 0.5), y = Math.round(11.5 + Math.sin(a) * r - 0.5);
      if (p > 0.93) { spark(x, y, 1, "a"); continue; }
      if (p > 0.7) { put(x, y, i % 2 ? "g" : "s"); continue; }
      art(x, y, i % 2 ? [".g", "gG"] : ["ss", "SS"]);
    }
  }

  return function(frame = 0) {
    const f = ((Math.floor(frame) % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return gravity_orb_8bit;
}
]);
