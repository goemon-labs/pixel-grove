window.pixelBatch("5871-8bit",[
function(){
const coati_8bit = (() => {
  // しま尾のハナグマ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", q: "#4a2416", t: "#cc8d4b", s: "#a5652f", r: "#73401f", T: "#e09a70", Z: "#efe0bc", u: "#ebbd7c", "5": "#262838", "2": "#8b93ad", Y: "#fff8e4", W: "#ffffff", z: "#cdb694" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太い線
  function T(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        if (Math.hypot(x0 + t * dx - x, y0 + t * dy - y) <= r) put(x, y, c);
      }
    }
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const sniff = Math.round(0.8 * Math.sin(ph * 4));
    const nod = Math.round(0.6 * Math.sin(ph * 2));
    const wag = Math.sin(ph * 2);
    const p0 = [6, 13], p1 = [1, 11], p2 = [2.5 + wag, 5], p3 = [6 + wag * 2.5, 3.5 + Math.abs(wag)];
    part(() => {
      for (let k = 0; k <= 30; k++) {
        const t = k / 30, u = 1 - t;
        const [x, y] = [0, 1].map(i => u * u * u * p0[i] + 3 * u * u * t * p1[i] + 3 * u * t * t * p2[i] + t * t * t * p3[i]);
        E(x, y, 1.4, 1.4, Math.floor(t * 7) % 2 ? "q" : "t");
      }
    });
    part(() => { R(8, 15, 2, 4, "q"); R(13, 15, 2, 4, "q"); });
    part(() => {
      E(9, 13.5, 4.6, 3.2, "s"); E(11.5, 14, 3, 3, "s");
      R(7, 11, 4, 1, "t"); R(8, 16, 5, 1, "t");
    });
    part(() => { R(5, 15, 2, 4, "s"); R(4, 18, 3, 1, "r"); R(11, 15, 2, 4, "s"); R(11, 18, 3, 1, "r"); });
    const hy = 11 + nod;
    part(() => { R(11, hy - 4, 2, 2, "q"); put(12, hy - 3, "T"); });
    part(() => {
      E(13.5, hy, 3.2, 3, "s"); R(12, hy - 2, 3, 1, "t");
      T(15, hy + 1, 18, hy + 3 + sniff, 1, "t"); put(19, hy + 2 + sniff, "t");
      L(14, hy + 3, 17, hy + 4 + sniff, "Z");
      L(15, hy, 18, hy + 2 + sniff, "u");
    });
    R(18, hy + 1 + sniff, 2, 2, "5"); put(18, hy + 1 + sniff, "2");
    R(14, hy - 1, 2, 2, "q");
    put(14, hy - 2, "Z"); put(15, hy - 2, "Z");
    if (f % 24 === 11 || f % 24 === 12) put(15, hy, "Y");
    else { put(15, hy, "K"); put(14, hy - 1, "W"); put(15, hy - 1, "K"); }
    if (f % 12 < 8) {
      const s = (f % 12) >> 2;
      fx(18 - s, 19 - s, "z"); fx(16 - s, 18 - s, "s"); fx(19, 17 - s, "z");
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return coati_8bit;
},
function(){
const suction_tentacle_8bit = (() => {
  // 吸盤の並ぶ触手　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", Q: "#6e2c7e", R: "#a2439c", X: "#d46ab8", P: "#3d1a52", W: "#ffffff", y: "#ffc4cc", N: "#7cbcf6", L: "#2a55b0" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const curl = 1 + 0.16 * Math.sin(ph), sway = 0.14 * Math.sin(ph * 2);
    const n = 46, pts = [];
    let x = 5, y = 16.5;
    for (let i = 0; i <= n; i++) {
      const s = i / n;
      const a = -1.5 + sway * s + 1.5 * s * curl + 6.2 * s * s * s * curl;
      pts.push({ x, y, a, r: 2.6 * (1 - s) + 0.7 });
      x += Math.cos(a) * 29 / n;
      y += Math.sin(a) * 29 / n;
    }
    part(() => { E(6, 18, 4, 1.4, "Q"); R(3, 18, 3, 1, "R"); });
    part(() => {
      for (const p of pts) E(p.x, p.y, p.r, p.r, "R");
      for (let i = 0; i < n - 8; i += 2) put(pts[i].x - 1, pts[i].y - 1, "X");
    }, "P");
    [2, 9, 16, 23, 30].forEach((i, k) => {
      const p = pts[i];
      const pop = Math.sin(ph * 3 - k * 0.7) > 0.6;
      const off = p.r * 0.75 + (pop ? 0.7 : 0);
      const sx = Math.round(p.x - Math.sin(p.a) * off), sy = Math.round(p.y + Math.cos(p.a) * off);
      part(() => {
        put(sx, sy, "W"); put(sx + 1, sy, k < 3 || pop ? "W" : "y");
        if (k < 3) { put(sx, sy + 1, "W"); put(sx + 1, sy + 1, "y"); }
      }, "P");
    });
    for (const [bx, by, o] of [[18, 17, 0], [3, 8, 16], [18, 12, 32]]) {
      const t = ((f + o) % 24) / 24;
      const yy = by - t * 5, xx = bx + Math.sin(t * TAU) * 0.8;
      fx(xx, yy, "W"); fx(xx + 1, yy, "N"); fx(xx, yy + 1, "N"); fx(xx + 1, yy + 1, "L");
    }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return suction_tentacle_8bit;
},
function(){
const sack_race_8bit = (() => {
  // 麻袋の跳びくらべ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", C: "#3aa34a", D: "#74cc55", c: "#d02432", W: "#ffffff", t: "#cc8d4b", u: "#ebbd7c", s: "#a5652f", r: "#73401f", M: "#3f86e0", N: "#7cbcf6", U: "#f8c29a", x: "#ff9a9a", a: "#6e0f1e", d: "#ec3d3c", Z: "#efe0bc", z: "#cdb694", Y: "#fff8e4" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function E(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1.08) put(x, y, c);
      }
    }
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }

  function scene(f) {
    const ph = f * TAU / N;
    const t = (f % 12) / 12;
    const hop = Math.round(2 * Math.sin(t * Math.PI));
    const land = f % 12 === 0 || f % 12 === 1 || f % 12 === 11;
    const sq = land ? 1 : 0;
    const dy = sq - hop;
    part(() => {
      R(2, 19, 18, 1, "C");
      for (let k = 0; k < 3; k++) put(2 + ((k * 6 - f) % 18 + 18) % 18, 19, "D");
    });
    part(() => { R(8, 10 + dy, 6, 3, "c"); R(8, 11 + dy, 6, 1, "W"); });
    part(() => {
      P([[6, 12 + dy], [15, 12 + dy], [15 + sq, 17 - hop], [14, 18 - hop], [11, 17 - hop], [8, 18 - hop], [6 - sq, 17 - hop]], "t");
      L(7, 13 + dy, 7, 16 - hop, "u"); L(14, 13 + dy, 14, 17 - hop, "s");
      if (land) { L(8, 15, 10, 16, "r"); L(12, 15, 14, 16, "r"); }
      R(9, 14 + dy, 3, 2, "M"); put(9, 14 + dy, "N");
    });
    part(() => { R(6, 12 + dy, 10, 1, "u"); });
    const flop = Math.round(Math.cos(t * TAU));
    part(() => {
      E(11, 6.5 + dy, 4, 3.5, "U");
      R(8, 2 + dy, 6, 2, "r"); R(7, 3 + dy, 2, 5 + flop, "r"); R(9, 2 + dy, 3, 1, "s"); R(14, 3 + dy, 1, 2, "r");
    });
    R(7, 4 + dy, 9, 1, "M"); put(5, 4 + dy + flop, "M"); put(6, 4 + dy, "M");
    for (const x of [10, 13]) {
      put(x, 6 + dy, "K");
      if (!land) put(x, 7 + dy, "K");
    }
    put(9, 8 + dy, "x"); put(15, 8 + dy, "x");
    put(11, 9 + dy, "a"); put(12, 9 + dy, "a");
    part(() => { L(8, 11 + dy, 6, 12 + dy, "d"); R(5, 11 + dy, 2, 2, "U"); });
    part(() => { L(13, 11 + dy, 15, 12 + dy, "c"); R(15, 11 + dy, 2, 2, "U"); });
    if (f % 12 < 5) {
      const s = f % 12;
      for (const [x, d] of [[4, -1], [17, 1]]) {
        const px = x + d * s * 0.5, py = 17 - s * 0.6;
        fx(px, py, "Z"); fx(px + d, py, "z"); if (s < 3) { fx(px, py + 1, "z"); fx(px, py - 1, "Y"); }
      }
    }
    if (hop > 1) { fx(2, 7, "W"); fx(3, 7, "W"); fx(2, 14, "W"); fx(3, 14, "W"); }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sack_race_8bit;
},
function(){
const sofa_bed_8bit = (() => {
  // 変身ソファベッド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", s: "#a5652f", C: "#3aa34a", D: "#74cc55", B: "#23703c", A: "#16442e", E: "#b9ec7a", o: "#ffcb3d", p: "#fff09a", n: "#cf8d1e", Y: "#fff8e4", Z: "#efe0bc", N: "#7cbcf6", M: "#3f86e0", "3": "#bcc4d8", "2": "#8b93ad" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function P(p, c) {
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const [xi, yi] = p[i], [xj, yj] = p[j];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, c);
      }
    }
    for (let i = 0, j = p.length - 1; i < p.length; j = i++) L(p[j][0], p[j][1], p[i][0], p[i][1], c);
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    let p;
    if (f < 10) p = 0;
    else if (f < 18) p = (f - 9) / 8;
    else if (f < 37) p = 1;
    else if (f < 45) p = 1 - (f - 36) / 8;
    else p = 0;
    part(() => { R(3, 18, 2, 2, "s"); R(17, 18, 2, 2, "s"); });
    const top = Math.round(4 + 6 * p);
    part(() => {
      if (p < 0.55) {
        R(4, top + 1, 14, 13 - top, "C"); R(5, top, 12, 1, "D"); R(5, top + 1, 12, 1, "D");
        L(10, top + 2, 10, 12, "B"); put(7, top + 3, "A"); put(14, top + 3, "A");
      } else {
        P([[4, top], [17, top], [19, 13], [2, 13]], "D");
        L(5, top, 16, top, "E"); L(10, top, 10, 13, "B");
      }
    });
    part(() => {
      R(3, 13, 16, 2, "D"); R(3, 13, 16, 1, "E");
      R(2, 15, 18, 3, "C"); R(2, 17, 18, 1, "B"); L(10, 13, 10, 17, "B");
    });
    if (p < 0.55) {
      const h = Math.round(10 + 4 * p);
      for (const x of [2, 16]) part(() => { R(x, h, 4, 18 - h, "C"); R(x, h, 4, 1, "D"); R(x + 1, h - 1, 2, 1, "D"); R(x + 3, h + 2, 1, 16 - h, "B"); });
      const oy = Math.round(3 * p);
      part(() => { R(6, 9 + oy, 4, 4, "o"); R(6, 9 + oy, 4, 1, "p"); put(7, 11 + oy, "n"); });
    }
    if (f >= 20 && f < 37) {
      const k = f - 20;
      const lift = k < 2 ? 2 : k < 4 ? 1 : 0;
      const w = k < 2 || k > 14 ? 5 : 6;
      part(() => { R(4, 11 - lift, w, 3, "Y"); R(4, 11 - lift, w - 1, 1, "W"); R(5, 13 - lift, w - 2, 1, "Z"); });
      if (k < 6) { spark(3, 7, "o"); spark(12, 6, "o", k < 3 ? 1 : 0); }
      if (k > 4) {
        const zy = 3 - ((f >> 2) % 2);
        for (const [x, y] of [[13, zy + 3], [16, zy]]) {
          for (let i = 0; i < 3; i++) { fx(x + i, y, "N"); fx(x + i, y + 3, "N"); }
          fx(x + 1, y + 1, "M"); fx(x, y + 2, "M");
        }
      }
    }
    if (p > 0 && p < 1) for (const x of [2, 19]) { fx(x, top, "3"); fx(x, top - 2, "2"); }
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return sofa_bed_8bit;
},
function(){
const brown_sugar_milk_8bit = (() => {
  // 黒糖しましまミルク　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", R: "#a2439c", X: "#d46ab8", z: "#cdb694", Y: "#fff8e4", s: "#a5652f", q: "#4a2416", r: "#73401f", t: "#cc8d4b", O: "#cbe8ff", "5": "#262838", "6": "#3b3e58", "2": "#8b93ad", "4": "#e2e8f4", N: "#7cbcf6", o: "#ffcb3d" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function L(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 太い線
  function T(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, len = dx * dx + dy * dy || 1;
    for (let y = Math.floor(Math.min(y0, y1) - r); y <= Math.ceil(Math.max(y0, y1) + r); y++) {
      for (let x = Math.floor(Math.min(x0, x1) - r); x <= Math.ceil(Math.max(x0, x1) + r); x++) {
        const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / len));
        if (Math.hypot(x0 + t * dx - x, y0 + t * dy - y) <= r) put(x, y, c);
      }
    }
  }
  // 下の絵との境目に輪郭線を入れて重ねる
  function part(fn, ol = "K") {
    const base = g;
    g = blank();
    fn();
    const top = g;
    g = base;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        if (top[y][x]) g[y][x] = top[y][x];
        else if (g[y][x] && (top[y][x - 1] || top[y][x + 1] || (top[y - 1] || [])[x] || (top[y + 1] || [])[x])) g[y][x] = ol;
      }
    }
  }
  // 輪郭を付けない光やしぶき
  function fx(x, y, c) {
    post.push([Math.round(x), Math.round(y), c]);
  }
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const slide = f * 0.25;
    part(() => { T(14, 2.5, 11.5, 8, 0.9, "R"); put(13, 3, "X"); });
    part(() => {
      for (let y = 7; y <= 19; y++) {
        const half = y > 17 ? 4.5 : y > 13 ? 5.5 : 6.5;
        for (let x = Math.ceil(10.5 - half); x <= Math.floor(10.5 + half); x++) {
          const u = (x - 10.5) / half;
          const edge = u < -0.7 ? 0 : u > 0.65 ? 2 : 1;
          const wob = y - slide + 1.8 * Math.sin(x * 1.05 + 1);
          const band = ((wob % 6) + 6) % 6;
          let c = edge === 0 ? "W" : edge === 2 ? "z" : "Y";
          if (band < 2.4 && y < 16) c = edge === 0 ? "s" : edge === 2 ? "q" : band < 1 ? "s" : "r";
          else if (band < 3.2 && y < 16) c = "t";
          if (y < 9) c = x < 7 ? "W" : "O";
          put(x, y, c);
        }
      }
    });
    [[7, 18], [10, 18], [13, 18], [8, 16], [11, 16], [14, 16]].forEach(([x, y], k) => {
      const dy = Math.round(0.6 * Math.sin(ph * 2 + k * 1.7));
      put(x, y + dy, "5"); put(x + 1, y + dy, "6"); put(x, y - 1 + dy, "2");
    });
    L(6, 10, 7, 17, "W");
    part(() => { R(4, 6, 14, 2, "4"); R(5, 6, 12, 1, "W"); });
    part(() => { R(6, 4, 10, 2, "O"); R(7, 4, 6, 1, "W"); });
    part(() => { T(14, 2.5, 13, 4.5, 0.9, "R"); put(13, 3, "X"); });
    for (const [x, o] of [[2, 0], [19, 24]]) {
      const t = (f + o) % 48;
      if (t < 20) { const y = 9 + t * 0.5; fx(x, y - 1, "N"); fx(x, y, "O"); fx(x, y + 1, "N"); }
    }
    if (f % 24 < 6) spark(5, 3, "o", f % 24 < 3 ? 1 : 0);
  }

  // 外周1ドットは常に空けて輪郭線を付ける
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 1; y < S - 1; y++) {
      for (let x = 1; x < S - 1; x++) {
        const c = g[y][x] || (g[y][x - 1] || g[y][x + 1] || g[y - 1][x] || g[y + 1][x] ? "K" : "");
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const [x, y, c] of post) {
      if (x < 1 || y < 1 || x > S - 2 || y > S - 2) continue;
      ctx.fillStyle = PAL[c];
      ctx.fillRect(x, y, 1, 1);
    }
  }

  return function(frame = 0) {
    g = blank();
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return brown_sugar_milk_8bit;
},
function(){
const fortune_ball_8bit = (() => {
  // 答えが浮かぶ占い玉　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", U: "#17111f", V: "#2b2438", X: "#463e58", o: "#ffcb3d", p: "#fff09a",
    W: "#ffffff", A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee", E: "#b4e8ff",
    O: "#bcc6d8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const t = (f + 32) % N;
    const dx = t < 12 ? [0, 1, 0, -1][t % 4] : 0;
    const cx = 10.5 + dx;
    ell(cx, 10.5, 8.2, 8.2, (x, y) => (x - cx) + (y - 10.5) > 6 ? "U" : (x - cx) + (y - 10.5) < -6 ? "X" : "V");
    px(6 + dx, 5, "W"); px(7 + dx, 5, "O"); px(5 + dx, 6, "O");
    ell(cx, 11, 5.6, 5.6, "O");
    ell(cx, 11, 4.6, 4.6, (x, y) => y < 9 ? "C" : y < 13 ? "B" : "A");
    const rise = t < 12 ? 0 : t < 42 ? ease(t, 14, 28) : 1 - ease(t, 42, 47);
    const L = 10 + dx;
    if (rise > 0.7) {
      const y = 9 + (t > 28 && t < 42 ? Math.round(Math.sin(t * 0.6) * 0.6) : 0);
      rect(L - 2, y, 6, 1, "E"); rect(L - 1, y + 1, 4, 1, "E"); rect(L, y + 2, 2, 1, "D"); rect(L, y + 3, 2, 1, "D");
      px(L, y + 1, "o"); px(L + 1, y + 1, "o");
    } else if (rise > 0.1) {
      rect(L - 1, 11, 4, 1, "D"); rect(L, 12, 2, 1, "D");
    }
    if (t < 22) {
      for (let k = 0; k < 4; k++) {
        const a = k * 1.7 + t * 0.55, r = 1.5 + (k % 3);
        dot(cx + Math.cos(a) * r, 11 + Math.sin(a) * r, k % 2 ? "D" : "E");
      }
    } else if (t < 42) {
      dot(8 + dx, 14 - (t % 8) * 0.3, "D"); dot(13 + dx, 14 - ((t + 4) % 8) * 0.3, "D");
    }
    if (t >= 29 && t < 40) {
      spark(17, 4, t % 4 < 2 ? 2 : 1, "p");
      spark(3, 17, t % 4 < 2 ? 1 : 2, "p");
    }
  }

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

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return fortune_ball_8bit;
},
function(){
const arm_wrestling_8bit = (() => {
  // 腕ずもうの力くらべ　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", d: "#ec3d3c", e: "#ff6a58", o: "#ffcb3d", W: "#ffffff", g: "#733828",
    h: "#9c5430", i: "#c47a3c", j: "#e8a85a", J: "#f8d492", B: "#24528c", C: "#3280c8",
    D: "#57b4ee", E: "#b4e8ff", N: "#8b95ad", y: "#a8583c", z: "#d4875a", l: "#f0b480",
    k: "#ffd6a8"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function seg(x0, y0, x1, y1, r, c) {
    const dx = x1 - x0, dy = y1 - y0, L2 = dx * dx + dy * dy || 1;
    area(Math.min(x0, x1) - r, Math.min(y0, y1) - r, Math.max(x0, x1) + r, Math.max(y0, y1) + r, (x, y) => {
      const t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / L2));
      return Math.hypot(x - x0 - t * dx, y - y0 - t * dy) <= r ? c : null;
    });
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) px(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    let lean;
    if (f < 30) lean = Math.round(1.4 * Math.sin(f * TAU / 15));
    else if (f < 42) lean = Math.round(4 * ease(f, 30, 35));
    else lean = Math.round(4 * (1 - ease(f, 42, 47)));
    const hx = 10 + lean, hy = 5 + Math.round(Math.abs(lean) * 0.6) + (f < 30 && f % 4 < 2 ? 1 : 0);
    part(() => {
      rect(5, 16, 12, 4, (x, y) => y === 18 ? "N" : x < 8 ? "j" : x < 11 ? "i" : x < 14 ? "h" : "g");
      rect(4, 15, 14, 1, "J");
    });
    part(() => { seg(3.5, 13.5, hx - 1, hy + 2, 1.6, "l"); });
    part(() => { seg(17.5, 13.5, hx + 2, hy + 2, 1.6, "z"); });
    part(() => { rect(2, 12, 3, 4, "d"); rect(2, 12, 1, 4, "e"); });
    part(() => { rect(17, 12, 3, 4, "C"); rect(19, 12, 1, 4, "B"); });
    part(() => {
      rect(hx - 2, hy - 1, 6, 4, "l");
      rect(hx - 1, hy - 2, 4, 1, "k");
      line(hx - 2, hy, hx, hy, "y"); line(hx - 2, hy + 2, hx, hy + 2, "y");
      rect(hx - 2, hy - 1, 3, 1, "k"); rect(hx - 2, hy + 1, 3, 1, "k");
      rect(hx + 2, hy, 2, 3, "z");
    });
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 7) % 14;
      if (t < 9) {
        const s = k ? 1 : -1;
        const x = hx + 0.5 + s * (5 + t * 0.4), y = hy - 1 - k + t * t * 0.05;
        dot(x, y, "E"); dot(x, y + 1, "D");
      }
    }
    if (f >= 34 && f < 40) {
      spark(hx + 2, hy + 8, 2, "o");
      spark(hx - 5, hy - 1, 1, "o");
    } else if (f < 30 && f % 6 < 3) {
      dot(hx - 1, hy - 3, "o"); dot(hx - 2, hy - 4, "o"); dot(hx + 3, hy - 3, "o"); dot(hx + 4, hy - 4, "o");
    }
  }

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

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return arm_wrestling_8bit;
},
function(){
const napkin_ring_8bit = (() => {
  // 布を束ねるナプキンリング　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58", o: "#ffcb3d",
    p: "#fff09a", W: "#ffffff", M: "#5d6580", N: "#8b95ad", O: "#bcc6d8", P: "#e4ebf5"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  function ease(f, a, b) {
    const t = Math.max(0, Math.min(1, (f - a) / (b - a)));
    return t * t * (3 - 2 * t);
  }

  function scene(f) {
    const slide = f < 6 ? 0 : f < 24 ? ease(f, 6, 24) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const open = f < 18 ? 0 : f < 30 ? ease(f, 18, 30) : f < 40 ? 1 : 1 - ease(f, 40, 47);
    const flut = Math.round(Math.sin(f * TAU / 12) * 0.7);
    const ry = Math.round(10 + 2 * slide);
    const top = 5 + Math.round(3 * open), bot = 3 + Math.round(3 * open);
    part(() => {
      poly([[8, ry], [13, ry], [10.5 + top, 6 - flut], [10.5 + top * 0.6, 2], [10.5 + top * 0.25, 4], [10.5, 2 + flut * 0.5], [10.5 - top * 0.25, 4], [10.5 - top * 0.6, 2], [10.5 - top, 6 - flut]], (x, y) => {
        if (y === 5) return "o";
        return ["d", "b", "e", "c"][Math.floor((x - 10.5) / Math.max(1, ry - y) * 4 + 20) % 4];
      });
    });
    part(() => {
      poly([[8, ry], [13, ry], [10.5 + bot, 19.5 + flut * 0.4], [10.5, 17], [10.5 - bot, 19.5 - flut * 0.4]], (x, y) => y === 17 ? "o" : ["c", "e", "d", "b"][(x + 20) % 4]);
    });
    part(() => {
      rect(5, ry - 2, 12, 5, (x, y) => y === ry - 2 ? "P" : y === ry + 2 ? "M" : x < 7 ? "N" : x < 9 ? "W" : x < 14 ? "O" : "N");
    });
    for (const x of [7, 14]) px(x, ry, "M");
    px(10, ry - 1, "M"); px(11, ry - 1, "M"); px(10, ry + 1, "M"); px(11, ry + 1, "M"); px(9, ry, "M"); px(12, ry, "M");
    px(10, ry, "o"); px(11, ry, "o");
    const sh = f % 24;
    if (sh < 12) dot(5 + sh, ry - 1, "W");
    if (f >= 29 && f < 37) { spark(18, ry - 2, 1, "p"); spark(3, ry + 3, 1, "p"); }
  }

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

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return napkin_ring_8bit;
},
function(){
const smoke_signal_8bit = (() => {
  // 合図ののろし　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", d: "#ec3d3c", o: "#ffcb3d", p: "#fff09a", t: "#d5cbd2", u: "#efe7dd",
    W: "#ffffff", M: "#5d6580", O: "#bcc6d8", r: "#f07a24"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  function poly(p, c) {
    const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
    area(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), (x, y) => {
      let inside = false;
      for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
        const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
        if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
      }
      return inside ? (typeof c === "function" ? c(x, y) : c) : null;
    });
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }

  function scene(f) {
    const flick = Math.floor(f / 4) % 2;
    part(() => {
      poly([[6, 18], [6, 14], [8, 15], [9, 11 - flick], [11, 14], [13, 12 + flick], [13.5, 15], [15, 14], [15, 18]], "d");
      poly([[8, 18], [8.5, 15], [10.5, 13 + flick], [13, 15.5], [13, 18]], "r");
      rect(9, 16, 4, 2, "o"); rect(10, 17, 2, 1, "p");
    });
    for (const x of [4.5, 8.5, 12.5, 16.5]) {
      part(() => { ell(x, 18, 2, 1.7, (xx, y) => y < 18 ? "O" : "M"); });
    }
    for (let k = 2; k >= 0; k--) {
      const age = (f + 40 - k * 16) % N;
      const y = 10.5 - age * 0.16;
      const r = 1.3 + Math.min(age, 30) * 0.05 - Math.max(0, age - 40) * 0.15;
      const x = 10 + Math.max(0, age - 12) * 0.17;
      part(() => {
        ell(x - r * 0.7, y + 0.5, r * 0.8, r * 0.75, "t");
        ell(x + r * 0.8, y + 0.5, r * 0.75, r * 0.7, "t");
        ell(x, y - 0.3, r, r, (xx, yy) => yy > y ? "u" : "W");
      });
    }
    for (let k = 0; k < 2; k++) {
      const t = (f + k * 8) % 16;
      dot(6 + k * 8 + Math.sin(t * 0.7) * 1, 12 - t * 0.3, t < 8 ? "o" : "r");
    }
  }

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

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return smoke_signal_8bit;
},
function(){
const pancake_ice_8bit = (() => {
  // 丸い蓮葉氷　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff", A: "#16284f", B: "#24528c", C: "#3280c8", D: "#57b4ee",
    E: "#b4e8ff"
  };
  let g = [], post = [];

  function px(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 1 && y >= 1 && x <= S - 2 && y <= S - 2) g[y * S + x] = c;
  }
  function area(x0, y0, x1, y1, fn) {
    for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
      for (let x = Math.floor(x0); x <= Math.ceil(x1); x++) px(x, y, fn(x, y));
    }
  }
  function ell(cx, cy, rx, ry, c) {
    area(cx - rx, cy - ry, cx + rx, cy + ry, (x, y) => {
      const nx = (x - cx) / rx, ny = (y - cy) / ry;
      if (nx * nx + ny * ny > 1) return null;
      return typeof c === "function" ? c(x, y, nx * nx + ny * ny) : c;
    });
  }
  // 手前の部品を輪郭つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (!top[i] && g[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
    for (let i = 0; i < S * S; i++) if (top[i]) g[i] = top[i];
  }
  // 輪郭を付けない粒
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }

  function scene(f) {
    const ph = f * TAU / N;
    ell(10.5, 10.5, 9, 8.8, (x, y) => Math.sin(x * 0.9 + y * 1.8 - ph * 2) > 0.8 ? "B" : "A");
    const push = Math.sin(ph * 2);
    const discs = [[7.5, 5.5, 3, 2, 1], [14.5, 6, 3.3, 2, -1], [4.5, 10.5, 2.6, 2, 1], [11, 10.5, 3.8, 2.4, 0], [17, 11, 2.4, 2, -1], [6.5, 15.5, 3.5, 2.3, 1], [14.5, 15.5, 4, 2.5, -1]];
    for (const [x0, y0, rx, ry, s] of discs) {
      const x = x0 + Math.round(s * push * 0.7);
      const y = y0 + Math.round(0.6 * Math.sin(ph * 2 - x0 * 0.3 - y0 * 0.15));
      part(() => {
        ell(x, y + 0.7, rx, ry, "C");
        ell(x, y, rx, ry, "W");
        ell(x, y, rx - 1.1, ry - 0.9, (xx, yy) => xx + yy * 2 < x + y * 2 - 1 ? "D" : "E");
      });
    }
    if (Math.abs(push) > 0.8) { dot(10, 7, "W"); dot(8, 12, "W"); dot(15, 13, "W"); dot(11, 17, "E"); }
    spark(f < 24 ? 15 : 7, f < 24 ? 4 : 13, f % 12 < 6 ? 1 : 0, "E");
  }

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

  return function(frame = 0) {
    g = new Array(S * S).fill("");
    post = [];
    scene(((Math.floor(frame) % N) + N) % N);
    flush();
    return canvas;
  };
})();
return pancake_ice_8bit;
}
]);
