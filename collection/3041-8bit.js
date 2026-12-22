window.pixelBatch("3041-8bit",[
function(){
const cotton_candy_8bit = (() => {
  // わたあめ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 割り箸
    rect(11, 14, 1, 6, "E");
    // ふわふわの雲形
    const cs = [[11, 8.5, 4.6], [6.5, 9.5, 3.4], [15.5, 9.5, 3.4], [8.5, 5.2, 3], [13.5, 5.2, 3], [11, 12, 3.2]];
    for (let y = 1; y <= 16; y++) {
      for (let x = 2; x <= 20; x++) {
        let inside = false;
        cs.forEach(([cx, cy, r], i) => {
          const rr = r + 0.4 * Math.sin(ph + i * 1.1);
          if ((x - cx) * (x - cx) + (y - cy) * (y - cy) <= rr * rr) inside = true;
        });
        if (!inside) continue;
        const v = 0.55 * hs(x, y) + 0.45 * ((11 - x) * 0.04 + (8 - y) * 0.05) + 0.2;
        put(x, y, v > 0.7 ? "W" : v > 0.5 ? "Y" : v > 0.3 ? "X" : "V");
      }
    }
    // 甘い光沢のきらめき
    [[7, 6], [14, 5], [16, 10], [6, 11]].forEach(([x, y], i) => {
      if (((f >> 2) + i) % 4 === 0) { put(x, y, "W"); put(x + 1, y, "W"); }
    });
    shear(1, 15, (y) => Math.round(0.8 * Math.sin(ph) * (15 - y) / 14));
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
return cotton_candy_8bit;
},
function(){
const chocolate_banana_8bit = (() => {
  // チョコバナナ　12fps・45コマ
  const S = 22;
  const N = 45;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const L = 14.14, R = 2.7;
    // 割り箸
    line(5, 17, 3, 19, "E");
    // チョコがけバナナ
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x - 6, py = y - 15.5;
        const t = (px - py) * 0.7071, s = (px + py) * 0.7071;
        const tt = Math.max(0, Math.min(L, t));
        if ((t - tt) * (t - tt) + s * s > R * R) continue;
        let c = s < -1.3 ? "D" : s < -0.2 ? "C" : s < 1.3 ? "B" : "A";
        const tg = (f - 6) / 24 * L;
        if (f >= 6 && f <= 30 && Math.abs(t - tg) < 0.9 && s < -0.3) c = "F";
        put(x, y, c);
      }
    }
    // カラフルな粒チョコ（順に光る）
    [[2, -1.2, "V"], [4.5, 0.9, "7"], [6, -0.5, "3"], [8.5, 1.2, "y"], [10, -1.1, "X"], [12, 0.2, "V"], [3.5, 0.2, "y"], [7.5, -1.5, "7"], [11.5, 1.3, "3"]].forEach(([t, s, c], i) => {
      const x = 6 + (t + s) * 0.7071, y = 15.5 + (-t + s) * 0.7071;
      put(x, y, Math.floor(f / 5) % 9 === i ? "W" : c);
    });
    shear(2, 19, (y) => Math.round(0.8 * Math.sin(ph) * (19 - y) / 17));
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
return chocolate_banana_8bit;
},
function(){
const baby_castella_8bit = (() => {
  // ベビーカステラ　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const cb = ball(["O", "P", "Q", "T"]);
    const by = 1.5 * Math.max(0, Math.sin(ph * 2));
    // 奥から順に丸いカステラ
    ell(11, 6.2 - by, 2.4, 2.4, cb);
    ell(9, 9, 2.4, 2.4, cb); ell(13, 9, 2.4, 2.4, cb);
    ell(7, 11.5, 2.4, 2.4, cb); ell(11, 11.5, 2.4, 2.4, cb); ell(15, 11.5, 2.4, 2.4, cb);
    // 茶色の紙袋
    poly([[4, 12], [18, 12], [17, 19], [5, 19]], (x, y) => y === 12 ? "E" : x < 7 ? "E" : x > 15 ? "C" : "D");
    line(11, 14, 9, 19, "C");
    for (let x = 5; x <= 17; x += 2) put(x, 12, "D");
    // 甘い湯気
    for (let k = 0; k < 3; k++) {
      put(6 + Math.round(0.9 * Math.sin(k * 1.1 - ph * 2)), 6 - k, k < 1 ? "W" : "M");
      put(16 + Math.round(0.9 * Math.sin(k * 1.1 - ph * 2 + 2)), 6 - k, k < 1 ? "W" : "M");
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
return baby_castella_8bit;
},
function(){
const candied_strawberry_8bit = (() => {
  // いちご飴　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 竹串
    rect(11, 2, 1, 18, "E");
    const sb = ball(["a", "b", "c", "d", "e"]);
    [5.8, 11.2, 16.6].forEach((cy) => {
      const fn = (nx, ny, x, y) => (hs(x, y) > 0.9 && nx * nx + ny * ny < 0.6 ? "p" : sb(nx, ny));
      ell(11, cy - 0.6, 4.2, 2.3, fn);
      ell(11, cy + 0.9, 3, 2, fn);
    });
    // 一番上のへた
    [[8, 4], [9, 3], [10, 4], [12, 4], [13, 3], [14, 4]].forEach(([x, y]) => put(x, y, "r"));
    put(11, 3, "z");
    // 下から上へ滑る斜めの光沢
    if (f >= 4 && f <= 32) {
      const s = 32 - (f - 4) * 0.75;
      for (let y = 3; y <= 19; y++) {
        const x = Math.round(s - y);
        if (g[y][x] && g[y][x] !== "r" && g[y][x] !== "z" && g[y][x] !== "E") g[y][x] = "W";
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
return candied_strawberry_8bit;
},
function(){
const superball_toy_8bit = (() => {
  // スーパーボール　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const u = (f % 24) / 24;
    const hgt = 7 * Math.sin(Math.PI * u);
    const sq = Math.max(0, 1 - hgt / 1.5);
    const ry = 4.8 - 1.4 * sq, rx = 4.8 + 1.2 * sq;
    const cy = 19.5 - ry - hgt;
    const a = u * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
    ell(11, cy, rx, ry, (nx, ny) => {
      const rr = Math.sqrt(nx * nx + ny * ny);
      const u1 = (nx * ca - ny * sa) * 5, v1 = (nx * sa + ny * ca) * 5;
      const val = Math.sin(u1 * 0.9 + Math.sin(v1 * 0.7) * 1.4) + Math.cos(v1 * 0.8 - u1 * 0.4);
      let c = val < -0.7 ? "d" : val < 0.5 ? "i" : "W";
      if (rr > 0.84 && c === "i") c = "h";
      if (nx < -0.25 && nx > -0.6 && ny < -0.3 && ny > -0.6) c = "W";
      return c;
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
return superball_toy_8bit;
},
function(){
const cork_rifle_8bit = (() => {
  // 射的のコルク銃　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const m = f % 48;
    const pull = m >= 10 && m < 17 ? 1 : 0;
    const off = m < 14 ? 0 : m < 17 ? 1 : m < 22 ? 2 : m < 26 ? 1 : 0;
    // 木の銃床
    poly([[2, 10], [7, 9], [8, 13], [4, 17], [2, 15]], (x, y) => y < 12 ? "D" : y < 15 ? "C" : "B");
    // 機関部と銀の銃身
    rect(7, 8, 3, 4, "J");
    rect(10, 8, 6, 2, (x, y) => y === 8 ? "M" : "L");
    rect(10, 10, 5, 1, "C");
    put(15, 7, "J");
    // 引き金
    rect(9, 12, 4, 1, "M"); rect(12, 12, 1, 3, "M"); rect(9, 14, 4, 1, "M");
    put(10 + pull, 13, "o");
    // 赤いひも付きのコルク栓
    line(17 + off, 10, 16, 12, "c"); line(16, 12, 13, 12, "c");
    rect(16 + off, 8, 2, 2, "D"); put(16 + off, 8, "F");
    if (m >= 15 && m < 19) star(18 + off, 6, 1, "W", "p");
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
return cork_rifle_8bit;
},
function(){
const naruko_clapper_8bit = (() => {
  // 鳴子　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    // 赤い持ち手
    line(10, 11, 3, 18, "e"); line(11, 11, 4, 18, "c"); line(12, 11, 5, 18, "b");
    // 枠
    rect(11, 2, 1, 10, "e"); rect(12, 2, 1, 10, "c");
    // 黄と黒の三枚のバチ（パタパタ開く）
    [3, 6, 9].forEach((yb, k) => {
      const dy = Math.round(1.2 * Math.sin(ph * 2 - k * 0.9));
      for (let i = 0; i < 6; i++) {
        const c = i === 3 || i === 5 ? "H" : "o";
        put(13 + i, yb + dy, c);
        put(13 + i, yb + dy + 1, c === "H" ? "G" : "n");
      }
    });
    shear(1, 19, () => Math.round(0.8 * Math.sin(ph * 2 + 0.5)));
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
return naruko_clapper_8bit;
},
function(){
const hyoshigi_clappers_8bit = (() => {
  // 拍子木　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const u = f / 48;
    const c = Math.pow(Math.max(0, Math.cos((u - 0.5) * Math.PI * 2)), 3);
    const sh = Math.round(4 * c);
    const xl = 3 + sh, xr = 15 - sh;
    const bar = (x0) => rect(x0, 4, 4, 15, (x, y) => y === 4 ? "F" : y === 18 ? "B" : ["F", "E", "D", "C"][x - x0]);
    bar(xl); bar(xr);
    // 赤いひも
    const gap = xr - (xl + 3) - 1;
    const sag = 6 + Math.min(3, gap);
    line(xl + 3, 6, 11, sag, "c"); line(11, sag, xr, 6, "c");
    // カチッと打ち合う白い閃き
    if (sh === 4) star(11, 11, 2, "W", "p");
    else if (sh === 3) star(11, 11, 1, "W", "p");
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
return hyoshigi_clappers_8bit;
},
function(){
const tsuzumi_drum_8bit = (() => {
  // 鼓　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const m = f % 24;
    const tight = m >= 3 && m < 9 ? 0.9 : 0;
    const hw = (y) => 2.6 + Math.pow(Math.abs(y - 11) / 7, 2) * 4.4 - tight;
    // 黒漆のくびれた胴
    for (let y = 4; y <= 18; y++) {
      const w = hw(y);
      for (let x = 4; x <= 18; x++) {
        const d = x - 11;
        if (Math.abs(d) > w) continue;
        put(x, y, d < -w + 1.2 ? "I" : d > w - 1.2 ? "G" : "H");
      }
    }
    // 白い革面（ぽんと波打つ）
    const rp = (m >= 4 && m < 12) ? (m - 4) / 8 * 0.5 : -1;
    const head = (cy) => ell(11, cy, 7.4, 2.2, (nx, ny) => {
      const q = nx * nx + ny * ny;
      if (q > 0.6) return "H";
      if (rp >= 0 && Math.abs(q - rp) < 0.07) return "M";
      return "W";
    });
    head(4.5); head(17.5);
    // 朱色の調べ緒
    [[0, "c"], [1, "d"]].forEach(([side, col]) => {
      let prev = null;
      for (let i = 0; i < 5; i++) {
        const y = 6 + i * 2.5;
        const sd = (i + side) % 2 ? 1 : -1;
        const p = [11 + sd * (hw(Math.round(y)) - 0.6), y];
        if (prev) line(prev[0], prev[1], p[0], p[1], col);
        prev = p;
      }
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
return tsuzumi_drum_8bit;
},
function(){
const shinobue_flute_8bit = (() => {
  // 篠笛　12fps・48コマ
  const S = 22;
  const N = 48;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  const pal = {
    K: "#251728", W: "#ffffff",
    a: "#6e0f1e", b: "#a3162a", c: "#d02432", d: "#ec3d3c", e: "#ff6a58",
    m: "#8a5412", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a",
    s: "#c9a98f", t: "#ecd2b8", u: "#fff0de", v: "#fffaf2", x: "#ff9a8a",
    f: "#12204a", h: "#2c5db0", i: "#4b8be0", j: "#8bbcff", k: "#1d3a7a",
    l: "#14401f", q: "#1f6a30", r: "#2f9a3f", y: "#5bc85a", z: "#a6ee88",
    A: "#3c200f", B: "#62391a", C: "#8c5a2b", D: "#b98348", E: "#e3b26f", F: "#f6d9a0",
    G: "#14101c", H: "#2a2433", I: "#47404f", J: "#6e6678", L: "#a39cae", M: "#d4d0da",
    O: "#b2420f", P: "#e2701a", Q: "#ff9a2e", T: "#ffc060",
    U: "#b5456f", V: "#e56a96", X: "#ff9ec0", Y: "#ffd0e0",
    "1": "#1d6f9a", "2": "#34a2cf", "3": "#6fd0ee", "4": "#b6f0ff",
    "5": "#c99a00", "6": "#f5c800", "7": "#ffe84a", "8": "#fff7a0",
    "9": "#d8dfe8"
  };
  let g = [], post = [];

  const hs = (x, y, s = 0) => {
    let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(s + 13, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // 左上から光が当たる球状の陰影（ramp は暗→明）
  const ball = (ramp) => (nx, ny) => {
    const v = -0.45 * nx - 0.55 * ny + 0.7 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
    const n = ramp.length;
    return ramp[Math.max(0, Math.min(n - 1, Math.floor(v * n)))];
  };
  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y][x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, typeof c === "function" ? c(x + i, y + j) : c);
  }
  function ell(cx, cy, rx, ry, c) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny > 1) continue;
        put(x, y, typeof c === "function" ? c(nx, ny, x, y) : c);
      }
    }
  }
  function poly(p, c) {
    let y0 = 99, y1 = -99, x0 = 99, x1 = -99;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    for (let y = Math.ceil(y0); y <= Math.floor(y1); y++) {
      for (let x = Math.ceil(x0); x <= Math.floor(x1); x++) {
        let inside = false;
        for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
          const xi = p[i][0], yi = p[i][1], xj = p[j][0], yj = p[j][1];
          if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
        }
        if (inside) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let e = dx + dy;
    for (;;) {
      put(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * e;
      if (e2 >= dy) { e += dy; x0 += sx; }
      if (e2 <= dx) { e += dx; y0 += sy; }
    }
  }
  // 文字列で描くドット絵（"." は透明）
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 行ごとに横ずらし（振り子・傾き・風の表現）
  function shear(ya, yb, fn) {
    for (let y = ya; y <= yb; y++) {
      const d = fn(y);
      if (!d) continue;
      const row = new Array(S).fill("");
      for (let x = 0; x < S; x++) if (g[y][x] && x + d >= 0 && x + d < S) row[x + d] = g[y][x];
      g[y] = row;
    }
  }
  function shiftY(dy) {
    for (let k = 0; k < Math.abs(dy); k++) {
      if (dy < 0) { g.shift(); g.push(new Array(S).fill("")); }
      else { g.pop(); g.unshift(new Array(S).fill("")); }
    }
  }
  // 輪郭の外に載せるきらめき（十字）
  function star(x, y, r, c, c2) {
    post.push([x, y, c2 || c]);
    for (let k = 1; k <= r; k++) {
      const cc = k === r ? c : c2 || c;
      post.push([x - k, y, cc], [x + k, y, cc], [x, y - k, cc], [x, y + k, cc]);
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
    for (const q of post) {
      const px = Math.round(q[0]), py = Math.round(q[1]);
      if (px < 1 || py < 1 || px > S - 2 || py > S - 2) continue;
      ctx.fillStyle = pal[q[2]];
      ctx.fillRect(px, py, 1, 1);
    }
  }

  function scene(f) {
    const ph = f * Math.PI * 2 / N;
    const L = 16.97, R = 1.7;
    const at = (t, s) => [4.5 + (t + s) * 0.7071, 17 + (-t + s) * 0.7071];
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const px = x - 4.5, py = y - 17;
        const t = (px - py) * 0.7071, s = (px + py) * 0.7071;
        if (t < 0 || t > L || Math.abs(s) > R) continue;
        let c = s < -0.7 ? "p" : s < 0.7 ? "o" : "n";
        if (t < 0.8 || t > L - 0.8) c = "n";
        for (const tb of [1.2, 4.6, 16.2]) if (Math.abs(t - tb) <= 0.7) c = s > 0.7 ? "b" : s < -0.7 ? "e" : "c";
        const tg = (f - 6) / 30 * L;
        if (f >= 6 && f <= 36 && Math.abs(t - tg) < 1 && s < 0.3 && c !== "c") c = "W";
        put(x, y, c);
      }
    }
    // 七つの指穴と歌口
    for (let i = 0; i < 7; i++) { const p = at(6 + i * 1.4, -0.2); put(p[0], p[1], "K"); }
    { const p = at(3, -0.2); put(p[0], p[1], "K"); }
    shear(2, 20, (y) => Math.round(Math.sin(ph) * (11 - y) / 9));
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
return shinobue_flute_8bit;
}
]);
