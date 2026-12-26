window.pixelBatch("5851-8bit",[
function(){
const tombo_beads_8bit = (() => {
  // 模様入りのとんぼ玉　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", J: "#1c2f6e", L: "#2a55b0", M: "#3f86e0", N: "#7cbcf6", a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", A: "#16442e", B: "#23703c", C: "#3aa34a", D: "#74cc55", p: "#fff09a", h: "#f08a24", o: "#ffcb3d", O: "#cbe8ff" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  // 左上から光が当たる球（ramp は暗→明）
  function B(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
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
    const beads = [[10.5, 6, "JLLMN", 0], [6, 14, "abccd", 1.3], [15, 14, "ABCCD", 2.6]];
    beads.forEach(([bx, y, ramp, off], n) => {
      const x = bx + Math.round(0.6 * Math.sin(ph + n * 2.1));
      part(() => {
        B(x, y, 4, 4, ramp);
        for (let k = 0; k < 2; k++) {
          const a = ph + off + k * Math.PI, c = Math.cos(a);
          if (c < 0.15) continue;
          const px = Math.round(x + Math.sin(a) * 2.6), py = Math.round(y) + (k ? -1 : 1);
          if (n === 1) {
            put(px, py, "W"); put(px, py - 2, "p");
          } else {
            const pet = n ? "p" : "W";
            if (c > 0.6) { put(px - 1, py, pet); put(px + 1, py, pet); }
            put(px, py - 1, pet); put(px, py + 1, pet);
            put(px, py, n ? "h" : "o");
          }
        }
        put(x - 2, y - 2, "W"); put(x - 1, y - 3, "O");
      });
    });
    if (f % 16 < 6) spark(18, 4, "o", f % 16 < 3 ? 1 : 2);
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
return tombo_beads_8bit;
},
function(){
const fishing_boat_flags_8bit = (() => {
  // 大漁旗の漁船　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", t: "#cc8d4b", c: "#d02432", b: "#a3162a", p: "#fff09a", o: "#ffcb3d", n: "#cf8d1e", M: "#3f86e0", L: "#2a55b0", W: "#ffffff", "4": "#e2e8f4", N: "#7cbcf6", O: "#cbe8ff" };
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

  function scene(f) {
    const ph = f * TAU / N;
    const by = Math.round(0.6 * Math.sin(ph * 2));
    const flag = (x1, y0, w, h, col, dark, mark, seed) => {
      part(() => {
        for (let i = 0; i < w; i++) {
          const dy = Math.round(Math.sin(i * 1.1 - ph * 4 + seed) * Math.min(0.8, i * 0.35));
          for (let j = 0; j < h; j++) {
            let c = Math.cos(i * 1.1 - ph * 4 + seed) > 0.4 ? dark : col;
            if (j === 1 && i > 0 && i < w - 1) c = mark;
            put(x1 - i, y0 + by + j + dy, c);
          }
        }
      });
    };
    L(8, 3 + by, 8, 13 + by, "t"); L(14, 3 + by, 14, 14 + by, "t");
    flag(13, 3, 5, 4, "c", "b", "p", 0);
    flag(7, 4, 5, 4, "o", "n", "c", 2);
    flag(13, 8, 4, 3, "M", "L", "W", 4);
    part(() => { R(3, 10 + by, 5, 4, "4"); R(3, 10 + by, 5, 1, "M"); put(4, 12 + by, "N"); put(6, 12 + by, "N"); });
    part(() => {
      P([[2, 13 + by], [13, 14 + by], [19, 11 + by], [17, 16 + by], [4, 16 + by]], "W");
      L(4, 15 + by, 17, 15 + by, "L"); L(4, 16 + by, 17, 16 + by, "c");
    });
    part(() => {
      for (let x = 2; x <= 19; x++) {
        const top = Math.round(17 + 0.6 * Math.sin(x * 0.9 + ph * 4));
        for (let y = top; y <= 19; y++) put(x, y, y === top ? ((x + (f >> 2)) % 5 === 0 ? "W" : "N") : y < 19 ? "M" : "L");
      }
    });
    for (let k = 0; k < 4; k++) {
      const t = ((f + k * 4) % 16) / 16;
      fx(17 + t * (1 + k % 3), 15 - Math.sin(t * Math.PI) * (2 + k % 3 * 2), t < 0.5 ? "W" : "O");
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
return fishing_boat_flags_8bit;
},
function(){
const newsstand_kiosk_8bit = (() => {
  // 街角の新聞スタンド　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", B: "#23703c", C: "#3aa34a", A: "#16442e", p: "#fff09a", q: "#4a2416", c: "#d02432", M: "#3f86e0", o: "#ffcb3d", D: "#74cc55", X: "#d46ab8", h: "#f08a24", H: "#4fc9c8", d: "#ec3d3c", W: "#ffffff", u: "#ebbd7c", Z: "#efe0bc", Y: "#fff8e4", z: "#cdb694" };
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

  function scene(f) {
    const ph = f * TAU / N;
    const open = f < 30 ? 1 : f < 36 ? 1 - (f - 30) / 6 : f < 42 ? 0 : (f - 42) / 6;
    const lit = open > 0.8;
    part(() => {
      R(4, 8, 14, 11, "B"); R(4, 8, 1, 11, "C"); R(17, 8, 1, 11, "A");
      R(6, 9, 10, 6, lit ? "p" : "q");
      const cols = ["c", "M", "o", "D", "X", "h", "H", "d"];
      for (let row = 0; row < 2; row++) {
        for (let k = 0; k < 4; k++) {
          const x = 6 + k * 3 - (k > 2 ? 1 : 0), y = 10 + row * 3;
          const c = cols[(k + row * 3) % 8];
          R(x, y, 2, 2, c); put(x, y, "W");
        }
      }
      R(4, 15, 14, 1, "u");
    });
    part(() => {
      R(5, 17, 5, 3, "Z"); R(5, 17, 5, 1, "Y"); R(7, 17, 1, 3, "c");
      R(12, 16, 5, 4, "Z"); R(12, 16, 5, 1, "Y"); R(12, 18, 5, 1, "z"); R(14, 16, 1, 4, "c");
    });
    const h = Math.round(7 - 5 * open), spread = Math.round(open);
    part(() => {
      for (let j = 0; j < h; j++) {
        const s = j ? spread : 0;
        for (let x = 5 - s; x <= 16 + s; x++) put(x, 8 + j, (x >> 1) % 2 ? "C" : "Y");
      }
    });
    if (lit && f % 8 < 4) { fx(3, 11, "o"); fx(18, 11, "o"); }
    part(() => {
      P([[2, 7], [5, 4], [8, 3], [13, 3], [16, 4], [19, 7]], "B");
      L(2, 7, 5, 4, "D"); L(5, 4, 8, 3, "D"); R(6, 5, 3, 2, "C"); R(15, 5, 2, 2, "A");
      R(2, 7, 18, 1, "D");
    });
    part(() => { R(9, 2, 4, 1, "C"); put(10, 2, "o"); put(11, 2, "o"); });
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
return newsstand_kiosk_8bit;
},
function(){
const scan_document_8bit = (() => {
  // 書類のスキャン取り込み　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", "3": "#bcc4d8", N: "#7cbcf6", "2": "#8b93ad", C: "#3aa34a", "6": "#3b3e58", L: "#2a55b0", O: "#cbe8ff", M: "#3f86e0", J: "#1c2f6e" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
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
    const sy = Math.round(10.5 + 5.5 * Math.sin(ph));
    part(() => {
      for (let y = 4; y <= 17; y++) {
        const done = y < sy, off = done ? 0 : (y >> 1) % 2;
        R(5 + off, y, 12, 1, done ? "W" : "3");
        if (y >= 6 && y <= 8) R(6 + off, y, 4, 1, done ? "N" : "2");
        if (y === 8 && done) R(6, 8, 4, 1, "C");
        if (y === 6 || y === 8) R(11 + off, y, 4, 1, done ? "6" : "2");
        if (y === 10 || y === 12 || y === 14 || y === 16) R(6 + off + (done ? 0 : (y >> 1) % 3 - 1), y, y === 16 ? 6 : 10, 1, done ? (y === 10 ? "L" : "6") : "2");
      }
    });
    part(() => { R(3, sy, 16, 1, "O"); R(4, sy - 1, 14, 1, "M"); R(4, sy + 1, 14, 1, "M"); }, "J");
    spark(2, sy, "N"); spark(19, sy, "N");
    const c = f % 12 < 6 ? "M" : "N";
    for (const [x, y, dx, dy] of [[2, 2, 1, 1], [19, 2, -1, 1], [2, 19, 1, -1], [19, 19, -1, -1]]) {
      for (let k = 0; k < 4; k++) { fx(x + dx * k, y, c); fx(x, y + dy * k, c); }
      fx(x, y, "O");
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
return scan_document_8bit;
},
function(){
const tortilla_press_8bit = (() => {
  // トルティーヤ押し器　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", "7": "#565b7e", "6": "#3b3e58", "1": "#5a5f78", "2": "#8b93ad", z: "#cdb694", Z: "#efe0bc", Y: "#fff8e4", q: "#4a2416", t: "#cc8d4b", s: "#a5652f", r: "#73401f", "3": "#bcc4d8", o: "#ffcb3d", "4": "#e2e8f4" };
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
  // 左上から光が当たる球（ramp は暗→明）
  function B(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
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
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    let a, dough;
    if (f < 10) { a = 0.75; dough = 1; }
    else if (f < 18) { a = 0.75 * (1 - (f - 9) / 9); dough = 1; }
    else if (f < 27) { a = 0; dough = 0; }
    else if (f < 34) { a = 0.75 * (f - 26) / 8; dough = 2; }
    else if (f < 45) { a = 0.75; dough = 2; }
    else { a = 0.75; dough = 1; }
    const push = f >= 18 && f < 26 && f % 4 < 2 ? 1 : 0;
    part(() => { R(3, 18, 3, 2, "7"); R(14, 18, 3, 2, "7"); });
    part(() => {
      E(10, 16, 7.5, 2.5, "6"); E(10, 15, 7.5, 2.2, "7"); E(10, 15, 5.5, 1.3, "1");
      L(4, 14, 9, 13, "2");
    });
    if (dough === 1) part(() => { B(11, 13, 2.4, 2.2, "zZZY"); }, "q");
    if (dough === 2) part(() => { E(10.5, 15, 6, 1.4, "Z"); R(7, 14, 3, 1, "Y"); put(8, 15, "t"); put(12, 15, "s"); put(14, 14, "t"); }, "r");
    part(() => { R(2, 12, 2, 5, "2"); put(2, 13, "3"); });
    const c = Math.cos(a), s = Math.sin(a);
    const at = (d, n) => [4 + c * d + s * n, 12 + push - s * d + c * n];
    part(() => {
      T(...at(0.5, 0), ...at(11, 0), 1.45, "7");
      L(...at(0.5, -1), ...at(11, -1), "2");
      L(...at(2, 1), ...at(10, 1), "6");
    });
    part(() => {
      L(...at(12, 0), ...at(13, 0), "3");
      T(...at(13.5, 0), ...at(15.5, 0), 0.8, "t");
    });
    if (f >= 18 && f < 23) { spark(17, 18, "o"); spark(3, 9, "o"); spark(12, 7, "o", 2); }
    if (f >= 34 && f < 46) {
      for (let k = 0; k < 3; k++) {
        const y = 12 - ((f + k * 3) % 8);
        fx(6 + k * 4, y, "4"); fx(6 + k * 4 + ((f + k) >> 1) % 2, y - 1, "3");
      }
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
return tortilla_press_8bit;
},
function(){
const antibody_8bit = (() => {
  // Y字の抗体　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", M: "#3f86e0", L: "#2a55b0", N: "#7cbcf6", H: "#4fc9c8", G: "#2a92a0", o: "#ffcb3d", P: "#3d1a52", Q: "#6e2c7e", R: "#a2439c", X: "#d46ab8" };
  const blank = () => Array.from({ length: S }, () => new Array(S).fill(""));
  let g = blank(), post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function R(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 左上から光が当たる球（ramp は暗→明）
  function B(cx, cy, rx, ry, ramp) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry, d = nx * nx + ny * ny;
        if (d > 1.08) continue;
        const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - d));
        put(x, y, ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))]);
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
  function spark(x, y, c, r = 1) {
    fx(x, y, "W");
    for (let k = 1; k <= r; k++) { fx(x - k, y, c); fx(x + k, y, c); fx(x, y - k, c); fx(x, y + k, c); }
  }

  function scene(f) {
    const ph = f * TAU / N;
    const by = Math.round(0.8 * Math.sin(ph)), bx = Math.round(0.6 * Math.sin(ph * 2));
    part(() => {
      T(9.5 + bx, 18 + by, 9.5 + bx, 13 + by, 1.1, "M");
      T(9.5 + bx, 13 + by, 5.5 + bx, 8 + by, 1.1, "M");
      T(11.5 + bx, 18 + by, 11.5 + bx, 13 + by, 1.1, "L");
      T(11.5 + bx, 13 + by, 15.5 + bx, 8 + by, 1.1, "M");
      L(9 + bx, 13 + by, 9 + bx, 17 + by, "N"); L(5 + bx, 7 + by, 9 + bx, 12 + by, "N");
      L(15 + bx, 8 + by, 12 + bx, 12 + by, "N");
    });
    part(() => { T(3 + bx, 11 + by, 6 + bx, 14 + by, 0.9, "H"); });
    part(() => { T(18 + bx, 11 + by, 15 + bx, 14 + by, 0.9, "G"); });
    R(9 + bx, 14 + by, 4, 1, "o"); R(9 + bx, 17 + by, 4, 1, "o");
    for (const [dir, lag] of [[-1, 0], [1, 24]]) {
      const t = (f + lag) % 48;
      const tx = 10.5 + dir * 5 + bx, ty = 7 + by;
      let x = tx, y = ty - 3, r = 2.2, show = true;
      if (t >= 24 && t < 30) r = 2.2 - (t - 23) * 0.25;
      else if (t >= 30 && t < 34) show = false;
      else if (t >= 34) {
        const k = (48 - t) / 14;
        x = tx + dir * 2 * k; y = ty - 3 + 8 * k; r = 1.8;
      }
      part(() => { L(tx - 2.5, ty + 1, tx - 2.5, ty - 1, "N"); L(tx + 2.5, ty + 1, tx + 2.5, ty - 1, "N"); });
      if (show) {
        part(() => {
          B(x, y, r, r, "PQRRX");
          if (r > 1.5) {
            const a = ph * 4 * dir;
            for (let k = 0; k < 4; k++) put(x + Math.cos(a + k * TAU / 4) * (r + 0.8), y + Math.sin(a + k * TAU / 4) * (r + 0.8), "R");
            put(x - 1, y, "K"); put(x + 1, y, "K");
          }
        });
      }
      if (t < 8) for (let k = 0; k < 4; k++) {
        const a = k * TAU / 4 + 0.7, s = 2 + t * 0.6;
        spark(x + Math.cos(a) * s, y + Math.sin(a) * s, "o", t < 4 ? 1 : 0);
      }
      if (t >= 30 && t < 34) spark(tx, ty - 3, "H", t - 29 > 2 ? 2 : t - 29);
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
return antibody_8bit;
},
function(){
const space_suit_8bit = (() => {
  // 白い船外活動服　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", "2": "#8b93ad", "3": "#bcc4d8", "4": "#e2e8f4", "1": "#5a5f78", h: "#f08a24", e: "#ff7a62", E: "#b9ec7a", O: "#cbe8ff", o: "#ffcb3d", n: "#cf8d1e", p: "#fff09a", m: "#8a5412", N: "#7cbcf6" };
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
  // 行ごとの横ずらしで傾きを出す
  function shear(fn) {
    g = g.map((row, y) => {
      const d = fn(y);
      if (!d) return row;
      return row.map((_, x) => row[x - d] || "");
    });
  }

  function scene(f) {
    const ph = f * TAU / N;
    const th = 0.3 * Math.sin(ph), by = Math.round(0.8 * Math.sin(ph * 2));
    const wave = Math.round(1.4 * Math.sin(ph * 2));
    part(() => { R(5, 8 + by, 12, 8, "2"); R(5, 9 + by, 2, 6, "3"); });
    part(() => {
      R(7, 15 + by, 3, 3, "4"); R(12, 15 + by, 3, 3, "3");
      R(6, 18 + by, 4, 1, "1"); R(12, 18 + by, 4, 1, "1"); R(7, 16 + by, 3, 1, "h"); R(12, 16 + by, 3, 1, "h");
    });
    part(() => { R(7, 10 + by, 8, 6, "4"); R(7, 11 + by, 1, 4, "W"); R(14, 11 + by, 1, 4, "3"); R(7, 15 + by, 8, 1, "2"); });
    part(() => { T(6, 11 + by, 4, 13 + by - wave, 1.1, "4"); R(2, 11 + by - wave, 3, 2, "W"); });
    part(() => { T(15, 11 + by, 17, 13 + by + wave, 1.1, "3"); R(17, 11 + by + wave, 3, 2, "4"); });
    const blink = (f >> 3) % 3;
    part(() => {
      R(9, 12 + by, 4, 2, "1");
      put(9 + blink, 12 + by, ["e", "E", "O"][blink]); put(12, 13 + by, "o");
    });
    part(() => {
      E(10.5, 6 + by, 5, 4.4, "4"); E(9, 4 + by, 3, 2, "W");
      E(10.5, 6.5 + by, 3.5, 2.6, "n"); E(10, 6 + by, 2.6, 1.8, "o");
      put(9, 5 + by, "W"); put(10, 5 + by, "p"); put(13, 7 + by, "m"); put(12, 8 + by, "m");
    });
    part(() => { put(5, 6 + by, "2"); put(5, 7 + by, "2"); put(16, 6 + by, "1"); put(16, 7 + by, "1"); });
    shear(y => Math.round(th * (11 - y) * 0.6));
    for (const [x, y, o] of [[3, 3, 0], [18, 17, 12], [18, 3, 24], [3, 18, 36]]) {
      const t = (f + o) % 48;
      if (t < 8) spark(x, y, "N", t < 4 ? 1 : 0);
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
return space_suit_8bit;
},
function(){
const flight_stick_8bit = (() => {
  // 飛行操縦スティック　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", W: "#ffffff", "5": "#262838", "7": "#565b7e", "2": "#8b93ad", "6": "#3b3e58", "1": "#5a5f78", c: "#d02432", o: "#ffcb3d", I: "#b4f2ea", G: "#2a92a0", e: "#ff7a62", d: "#ec3d3c", "3": "#bcc4d8", H: "#4fc9c8" };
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
    const tilt = Math.sin(ph), fb = Math.round(Math.sin(ph * 2));
    part(() => {
      E(10.5, 17, 8.5, 2.4, "5");
      R(2, 15, 18, 3, "7"); R(2, 15, 2, 3, "2"); R(16, 15, 4, 3, "6");
      E(10.5, 15, 8.4, 2, "1"); E(10.5, 15, 5.5, 1.2, "6");
    });
    put(4, 17, "c"); put(5, 17, "c"); put(7, 17, "o"); put(8, 17, "o");
    const lit = Math.floor((f % 24) / 4);
    for (let k = 0; k < 6; k++) put(11 + k, 18, k === lit ? "I" : k === (lit + 5) % 6 ? "G" : "5");
    part(() => { E(10.5 + tilt * 0.6, 14, 3.5, 1.2, "7"); });
    const tx = 10.5 + tilt * 3;
    part(() => { T(10.5 + tilt * 0.5, 14, tx, 10 + fb, 1.1, "2"); });
    part(() => {
      P([[tx - 2, 11 + fb], [tx + 2, 11 + fb], [tx + 3, 4 + fb], [tx + 1, 2.5 + fb], [tx - 2, 3 + fb], [tx - 3, 5 + fb]], "6");
      L(tx - 2, 4 + fb, tx - 2, 9 + fb, "2"); L(tx + 2, 5 + fb, tx + 1, 10 + fb, "5");
      put(tx, 7 + fb, "5"); put(tx + 1, 8 + fb, "5");
      R(tx - 2, 11 + fb, 5, 1, "o");
    });
    part(() => { R(tx - 4, 6 + fb, 2, 3, "c"); put(tx - 4, 6 + fb, "e"); });
    part(() => { R(tx - 1, 3 + fb, 2, 2, "d"); put(tx - 1, 3 + fb, "e"); R(tx + 1, 3 + fb, 2, 1, "3"); });
    if (Math.abs(tilt) > 0.8) spark(tilt > 0 ? 3 : 18, 13, "H");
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
return flight_stick_8bit;
},
function(){
const morning_kitchen_8bit = (() => {
  // 朝日の台所　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", Z: "#efe0bc", z: "#cdb694", t: "#cc8d4b", N: "#7cbcf6", O: "#cbe8ff", Y: "#fff8e4", p: "#fff09a", o: "#ffcb3d", W: "#ffffff", C: "#3aa34a", D: "#74cc55", d: "#ec3d3c", c: "#d02432", b: "#a3162a", r: "#73401f", "6": "#3b3e58", n: "#cf8d1e", s: "#a5652f", q: "#4a2416", "2": "#8b93ad", "1": "#5a5f78", "3": "#bcc4d8", M: "#3f86e0", e: "#ff7a62", "4": "#e2e8f4" };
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
    R(2, 2, 18, 18, "Z");
    R(2, 13, 18, 1, "z");
    part(() => {
      R(5, 3, 10, 8, "t");
      R(6, 4, 8, 2, "N"); R(6, 6, 8, 1, "O"); R(6, 7, 8, 1, "Y"); R(6, 8, 8, 2, "p");
      E(11.5, 6, 1.4, 1.4, "o"); put(11, 5, "W");
      R(6, 9, 3, 1, "C"); put(7, 8, "D"); R(12, 9, 2, 1, "C");
      R(9, 4, 1, 6, "t");
    });
    for (const s of [-1, 1]) {
      part(() => {
        for (let y = 3; y <= 10; y++) {
          const k = (y - 3) / 7;
          const sway = Math.round(0.8 * k * Math.sin(ph * 2 - k * 2.5 + (s > 0 ? 0.8 : 0)));
          const x0 = (s < 0 ? 3 : 14) + sway;
          put(x0, y, y > 9 ? "o" : "d"); put(x0 + 1, y, y > 9 ? "o" : "c"); put(x0 + 2, y, y > 9 ? "o" : "b");
          if (y === 7) put(x0 + (s < 0 ? 2 : 0), y, "Z");
        }
      });
    }
    R(3, 2, 16, 1, "r");
    const sw = Math.round(0.8 * Math.sin(ph));
    L(18, 3, 18 + sw, 6, "6");
    part(() => { E(18 + sw, 9, 1.4, 1.8, "n"); R(17 + sw, 7, 3, 1, "p"); put(17 + sw, 9, "p"); });
    part(() => {
      R(2, 16, 18, 4, "s"); R(2, 16, 18, 1, "W"); R(3, 18, 6, 2, "t"); R(11, 18, 8, 2, "t");
      put(6, 18, "q"); put(15, 18, "q");
    });
    part(() => { R(3, 15, 6, 2, "2"); R(3, 15, 6, 1, "1"); });
    part(() => { L(4, 11, 4, 14, "3"); L(4, 11, 7, 11, "3"); put(7, 12, "2"); });
    if (f % 12 < 8) fx(7, 13 + (f % 12 >> 2), "M");
    part(() => {
      L(12, 10, 16, 10, "6"); L(11, 11, 11, 12, "6"); L(17, 11, 17, 12, "6");
      E(14, 14, 3.4, 1.8, "c"); R(11, 14, 7, 1, "b"); put(12, 13, "e"); put(13, 13, "W"); put(14, 12, "o");
      L(9, 12, 11, 14, "c");
    });
    for (let k = 0; k < 2; k++) {
      const t = ((f + k * 12) % 24) / 24;
      const x = 9 - t * 1.5 + Math.sin(t * TAU + k), y = 10 - t * 5;
      fx(x, y, "W"); fx(x, y - 1, "4"); if (t > 0.3) fx(x + 1, y - 1, "W");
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
return morning_kitchen_8bit;
},
function(){
const updraft_vent_8bit = (() => {
  // 上昇気流の吹き出し口　12fps・48コマ
  const S = 22, N = 48, TAU = Math.PI * 2;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const PAL = { K: "#251728", "1": "#5a5f78", "2": "#8b93ad", "3": "#bcc4d8", "5": "#262838", C: "#3aa34a", D: "#74cc55", N: "#7cbcf6", M: "#3f86e0", e: "#ff7a62", a: "#6e0f1e", f: "#8a3a12", t: "#cc8d4b", h: "#f08a24", r: "#73401f", o: "#ffcb3d", s: "#a5652f", "4": "#e2e8f4", W: "#ffffff" };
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
    part(() => {
      E(10.5, 17, 8.5, 2.4, "1"); E(10.5, 15.5, 8.5, 2.8, "2");
      for (const x of [3, 7, 12, 16]) { R(x, 17, 2, 1, "3"); put(x + 1, 18, "2"); }
      R(4, 14, 2, 1, "3"); R(15, 14, 2, 1, "3");
      E(10.5, 15, 5, 1.4, "5"); R(7, 15, 8, 1, "K");
    });
    put(3, 19, "C"); put(17, 19, "D");
    for (let k = 0; k < 3; k++) {
      const bx = [6.5, 10.5, 14.5][k];
      for (let j = 0; j < 2; j++) {
        const head = 15 - ((f + k * 5 + j * 8) % 16);
        for (let i = 0; i < 5; i++) {
          const y = head + i;
          if (y < 2 || y > 14) continue;
          const x = Math.round(bx + Math.sin(y * 0.6 + k * 1.7) * 0.9 + (k - 1) * (14 - y) / 9);
          fx(x, y, i < 1 ? "N" : "M");
          if (i > 0 && i < 4) fx(x + 1, y, "N");
        }
      }
    }
    [[0, "leaf"], [0.33, "feather"], [0.66, "leaf"]].forEach(([off, kind], n) => {
      const t = (f / 48 + off) % 1;
      const y = 11 - t * 8, x = 10.5 + Math.sin(t * TAU * 1.5 + n * 2) * (3 + t * 4);
      const flip = Math.floor(t * 12 + n) % 2 ? 1 : -1;
      part(() => {
        if (kind === "leaf") {
          const c = n ? "h" : "C";
          R(x - 1, y, 3, 1, c); put(x, y - 1, c); put(x, y + 1, c); put(x + flip, y - 1, n ? "o" : "D"); put(x - flip * 2, y + 1, "s");
        } else {
          L(x - flip * 2, y + 2, x + flip, y - 1, "4"); L(x - flip, y + 2, x + flip * 2, y - 1, "W"); put(x - flip * 2, y + 3, "2");
        }
      });
    });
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
return updraft_vent_8bit;
}
]);
