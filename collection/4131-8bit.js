window.pixelBatch("4131-8bit",[
function(){
const ryugu_palace_8bit = (() => {
  // 竜宮城　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", R: "#d3d9ec", r: "#d02432", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", f: "#e0621c", g: "#ff9c32", A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", M: "#1d948a", N: "#3cc4a8", O: "#a4f0d4", z: "#e8649a", Y: "#ff9cc0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const tile = (x, y) => {
    const band = (x + Math.floor(y / 2) - Math.floor(f / 2) + 48) % 8;
    return band < 2 ? "O" : x % 2 ? "M" : "N";
  };
  const roof = (y, x0, x1) => {
    for (let x = x0 + 1; x <= x1 - 1; x++) put(x, y, tile(x, y));
    for (let x = x0; x <= x1; x++) put(x, y + 1, tile(x, y + 1));
    put(x0 - 1, y, "o"); put(x1 + 1, y, "o");
    put(x0, y, "n"); put(x1, y, "n");
  };
  // 朱の壁
  rect(8, 6, 6, 2, "r");
  rect(7, 10, 8, 2, "r");
  rect(6, 14, 10, 5, "r");
  for (const [x, y] of [[9, 7], [12, 7], [8, 11], [13, 11], [7, 15], [14, 15], [7, 16], [14, 16]]) put(x, y, "o");
  // 反り屋根
  part(() => roof(4, 7, 14));
  part(() => roof(8, 5, 16));
  part(() => roof(12, 4, 17));
  rect(10, 2, 2, 2, "o");
  put(10, 2, "p");
  // 門
  rect(9, 16, 4, 3, "A");
  rect(10, 15, 2, 1, "A");
  rect(10, 16, 1, 3, "B");
  rect(5, 19, 12, 1, "R");
  // 珊瑚
  part(() => art(2, 15, ["z..", "z.Y", "zzz", ".z.", ".z."]));
  part(() => art(17, 15, ["..g", "g.g", "ggg", ".f.", ".f."]));
  // 泡
  [[2, 0], [19, 17], [3, 30], [18, 40]].forEach(([x, off], i) => {
    const p = ((f + off) % 48) / 48;
    const bx = x + Math.round(Math.sin(p * 9 + i) * 0.6), by = 12 - p * 11;
    dot(bx, by, i % 2 ? "C" : "D");
    if (i % 2 === 0) { dot(bx + 1, by, "C"); dot(bx, by - 1, "C"); dot(bx + 1, by - 1, "E"); }
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return ryugu_palace_8bit;
},
function(){
const kago_palanquin_8bit = (() => {
  // 駕籠　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", V: "#6f6f92", T: "#2e2a3e", U: "#48445e", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, ph) {
  const bob = Math.round(Math.abs(Math.sin(ph * 2)));
  const sw = Math.round(Math.sin(ph * 2));
  // 吊り紐と小部屋
  line(9, 4 + bob, 6 + sw, 7 + bob, "i");
  line(12, 4 + bob, 15 + sw, 7 + bob, "h");
  part(() => {
    rect(5 + sw, 10 + bob, 12, 7, "T");
    rect(5 + sw, 10 + bob, 1, 7, "U");
    rect(6 + sw, 7 + bob, 10, 1, "V");
    rect(4 + sw, 8 + bob, 14, 1, "U");
    rect(3 + sw, 9 + bob, 16, 1, "o");
    // 御簾と赤い房飾り
    rect(7 + sw, 11 + bob, 8, 5, "o");
    rect(7 + sw, 13 + bob, 8, 1, "j");
    rect(7 + sw, 15 + bob, 8, 1, "j");
    rect(10 + sw, 12 + bob, 1, 4, "n");
    rect(6 + sw, 10 + bob, 10, 1, "r");
    put(8 + sw, 11 + bob, "r"); put(13 + sw, 11 + bob, "r");
    rect(4 + sw, 17 + bob, 14, 1, "U");
    put(6 + sw, 17 + bob, "o"); put(11 + sw, 17 + bob, "o"); put(15 + sw, 17 + bob, "o");
  });
  rect(6 + sw, 18 + bob, 2, 1, "T");
  rect(14 + sw, 18 + bob, 2, 1, "T");
  // 担ぎ棒
  part(() => {
    rect(4, 3 + bob, 14, 2, "j");
    rect(5, 3 + bob, 12, 1, "k");
    rect(2, 4 + bob, 2, 2, "j");
    rect(18, 4 + bob, 2, 2, "j");
    for (const x of [5, 15]) rect(x, 2 + bob, 2, 3, "o");
  });
  // 弾む房
  for (const [x, k] of [[2, 0], [18, 0.8]]) {
    const d = Math.round(Math.sin(ph * 2 - 1.2 - k) * 0.7);
    const hop = Math.round(Math.abs(Math.sin(ph * 4 - k)));
    put(x + (x < 10 ? 1 : 0), 6 + bob, "n");
    part(() => {
      rect(x, 7 + bob + hop, 2, 2, "o");
      rect(x, 9 + bob + hop, 2, 3, "r");
      put(x + (d > 0 ? 1 : 0), 12 + bob + hop, "d");
    });
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return kago_palanquin_8bit;
},
function(){
const school_bus_8bit = (() => {
  // スクールバス　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", a: "#8a1222", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", u: "#f8c8a4", C: "#3f86d8", E: "#c2ecff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const Y = f % 8 < 4 ? 0 : 1;
  // 車体
  part(() => {
    rect(6, 5 + Y, 13, 11, "o");
    rect(19, 7 + Y, 1, 9, "o");
    rect(2, 11 + Y, 4, 5, "o");
    rect(3, 10 + Y, 3, 1, "o");
    rect(7, 5 + Y, 11, 1, "p");
    rect(6, 15 + Y, 14, 1, "n");
  });
  // 窓
  rect(6, 7 + Y, 3, 5, "C");
  put(6, 9 + Y, "E"); put(7, 8 + Y, "E");
  for (const x of [10, 13, 16]) {
    rect(x, 7 + Y, 2, 3, "C");
    put(x, 7 + Y, "E");
  }
  put(11, 9 + Y, "u"); put(17, 9 + Y, "u");
  // 黒い帯と前面
  rect(6, 12 + Y, 14, 1, "T");
  put(2, 12 + Y, "p"); put(19, 12 + Y, "d");
  rect(2, 15 + Y, 3, 1, "V");
  // 点滅灯
  const on = f % 16 < 8;
  rect(6, 3 + Y, 2, 2, on ? "d" : "a");
  rect(16, 3 + Y, 2, 2, on ? "a" : "d");
  // 車輪
  const spoke = [[0, 0], [1, 0], [1, 1], [0, 1]][Math.floor(f / 2) % 4];
  for (const x of [5, 14]) {
    part(() => {
      rect(x + 1, 15, 2, 1, "T");
      rect(x, 16, 4, 3, "T");
      rect(x + 1, 19, 2, 1, "T");
      rect(x + 1, 16, 2, 2, "Q");
      put(x + 1 + spoke[0], 16 + spoke[1], "W");
    });
  }
  // 開閉する停止板
  const t = f % 48;
  const open = t < 10 ? 0 : t < 18 ? (t - 10) / 8 : t < 38 ? 1 : t < 46 ? 1 - (t - 38) / 8 : 0;
  if (open < 0.3) part(() => rect(10, 11 + Y, 1, 4, "r"));
  else if (open < 0.7) part(() => rect(11, 10 + Y, 2, 5, "r"));
  else {
    part(() => {
      rect(12, 10 + Y, 3, 5, "r");
      rect(11, 11 + Y, 5, 3, "r");
      rect(12, 12 + Y, 3, 1, "W");
    });
    put(10, 12 + Y, "V");
  }
  // 排気
  const p = (f % 12) / 12;
  dot(20, 17 - p * 2, "Q");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return school_bus_8bit;
},
function(){
const mochi_pounding_set_8bit = (() => {
  // 杵と臼　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", o: "#ffcb3d", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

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
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.4) dot(x, y, fill);
        else if (d <= r + 0.4) dot(x, y, edge);
      }
    }
  }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f) {
  const t = f % 24;
  const lift = t < 3 ? 0 : t < 15 ? (t - 3) / 12 : t < 20 ? 1 : t < 22 ? 0.55 : 0.1;
  const hit = t < 3 ? [1, 1, 0][t] : 0;
  // 臼
  for (let y = 14; y <= 19; y++) {
    const h = [8, 8, 7, 6, 6.5, 7][y - 14];
    for (let x = Math.ceil(10.5 - h); x <= Math.floor(10.5 + h); x++) {
      const u = (x - 10.5) / h;
      put(x, y, y === 17 ? "h" : u < -0.65 ? "k" : u < -0.4 ? "l" : u < 0.5 ? "j" : "i");
    }
  }
  part(() => {
    ell(10.5, 14, 8.2, 2.2, "l");
    ell(10.5, 14, 6, 1.2, "h");
  });
  // 餅
  part(() => {
    ell(10.5, 13 + hit * 0.5, 4.6 + hit * 2, 2.4 - hit, "W");
    rect(8, 14, 6, 1, "R");
  });
  // 杵
  const ang = (168 + 32 * lift) * Math.PI / 180;
  const px = 18, py = 10 - lift * 3;
  const hx = px + Math.cos(ang) * 8, hy = py + Math.sin(ang) * 8;
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  part(() => {
    line(hx, hy, 19, py - Math.sin(ang), "k");
    line(hx, hy + 1, 19, py - Math.sin(ang) + 1, "j");
  });
  part(() => {
    for (let o = -1; o <= 1; o++) {
      const ox = Math.cos(ang) * o, oy = Math.sin(ang) * o;
      line(hx - nx * 2.4 + ox, hy - ny * 2.4 + oy, hx + nx * 2.4 + ox, hy + ny * 2.4 + oy, o < 0 ? "k" : o > 0 ? "i" : "j");
    }
  });
  // 衝撃と湯気
  if (t < 4) { spark(3, 9 - t, t < 2 ? 2 : 1, "o"); spark(17, 12 - t, 1, "o"); }
  for (let k = 0; k < 2; k++) {
    const p = ((f + 46 + k * 8) % 24) / 24;
    if (p < 0.75) puff(3 + k - p, 11 - p * 7 + k, 0.5 + Math.sin(p * 4), "W", "Q");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f);
    flush();
    return canvas;
  };
})();
return mochi_pounding_set_8bit;
},
function(){
const pasta_machine_8bit = (() => {
  // 手回しパスタマシン　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, ph) {
  // 上の生地
  part(() => {
    rect(7, 3, 8, 6, "o");
    rect(8, 2, 4, 1, "o");
    rect(7, 3, 2, 6, "p");
    rect(14, 3, 1, 6, "n");
    for (let k = 0; k < 2; k++) put(10 + k * 2, 3 + Math.floor((f + k * 24) % 48 / 10), "n");
  });
  // 脚と台
  rect(5, 16, 2, 3, "R");
  rect(14, 16, 2, 3, "Q");
  rect(3, 19, 6, 1, "Q");
  rect(12, 19, 6, 1, "Q");
  // 二本ローラー
  const o = Math.floor(f / 4) % 3;
  for (const y of [8, 11]) {
    part(() => {
      rect(6, y, 10, 1, "W");
      rect(6, y + 1, 10, 1, "Q");
      for (let x = 7 + o; x < 15; x += 3) put(x, y + 1, "R");
    });
  }
  // 側板
  for (const x of [4, 14]) {
    part(() => {
      rect(x, 8, 3, 8, "R");
      rect(x, 8, 1, 8, "W");
      rect(x + 2, 8, 1, 8, "V");
      put(x + 1, 9, "V"); put(x + 1, 12, "V");
    });
  }
  // 伸びる細麺
  rect(7, 13, 7, 1, "V");
  for (let i = 0; i < 4; i++) {
    const x = 7 + i * 2;
    const len = 4 + Math.round(Math.sin(ph * 2 + i * 1.4));
    for (let j = 0; j <= len; j++) {
      put(x + (j > 1 && Math.floor((j + i * 2 - Math.floor(f / 3) + 32) / 2) % 2 ? 1 : 0), 14 + j, i % 2 ? "o" : "p");
    }
  }
  // 回るハンドル
  const a = ph * 2;
  const kx = Math.round(16 + Math.cos(a) * 2), ky = Math.round(10 + Math.sin(a) * 3);
  part(() => {
    line(16, 10, kx, ky, "R");
    put(16, 10, "n");
    rect(kx, ky, 2, 2, "T");
    put(kx, ky, "V");
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return pasta_machine_8bit;
},
function(){
const bee_smoker_8bit = (() => {
  // 養蜂の燻煙器　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", U: "#48445e", o: "#ffcb3d", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", l: "#f4c886" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function puff(cx, cy, r, fill, edge) {
    for (let y = Math.floor(cy - r - 1); y <= cy + r + 1; y++) {
      for (let x = Math.floor(cx - r - 1); x <= cx + r + 1; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d <= r - 0.4) dot(x, y, fill);
        else if (d <= r + 0.4) dot(x, y, edge);
      }
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const sq = Math.max(0, Math.sin(ph * 3));
  const bx = 18 - Math.round(sq * 2);
  // ふいご
  for (let x = 13; x < bx; x++) {
    const top = 11 - (x - 13 > 1 ? 1 : 0);
    rect(x, top, 1, 19 - top, x % 2 ? "i" : "j");
  }
  part(() => {
    rect(bx, 9, 2, 11, "k");
    rect(bx, 9, 1, 11, "l");
    put(bx + 1, 11, "h"); put(bx + 1, 17, "h");
  });
  // 本体の筒
  part(() => {
    rect(4, 10, 9, 9, "R");
    rect(4, 10, 2, 9, "Q");
    rect(7, 10, 2, 9, "W");
    rect(11, 10, 2, 9, "Q");
    rect(4, 11, 9, 1, "V");
    rect(4, 16, 9, 1, "V");
    for (const x of [6, 9]) rect(x, 12, 1, 4, "V");
    rect(3, 19, 11, 1, "U");
  });
  // 尖ったふた
  part(() => art(3, 4, [
    "WR........",
    ".WRR......",
    ".WWRRR....",
    "WWWRRRRQ..",
    "WWRRRRRQQ.",
    "RRRRRRRRQQ"
  ]));
  put(9, 8, "o");
  // 煙の玉
  for (let k = 0; k < 3; k++) {
    const p = ((f + 44 - k * 16) % 48) / 48;
    const x = 3 + Math.sin(p * Math.PI * 0.9) * 3 + p * p * 12;
    const y = 2.5 - Math.sin(p * Math.PI) + p;
    puff(x, y, 0.7 + Math.sin(Math.min(1, p * 1.2) * Math.PI * 0.75) * 1.4, "W", "Q");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return bee_smoker_8bit;
},
function(){
const saiun_cloud_8bit = (() => {
  // 彩雲　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", o: "#ffcb3d", p: "#fff09a", D: "#6fbcf0", E: "#c2ecff", O: "#a4f0d4", x: "#b478e0", Z: "#ffd0e0" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const hues = ["Z", "p", "O", "E", "D", "x"];
  const cloud = (blobs, baseY, dx, dy) => {
    const inside = (x, y) => y <= baseY && blobs.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    for (let y = 0; y < 22; y++) {
      for (let x = 0; x < 22; x++) {
        const lx = x - dx, ly = y - dy;
        if (!inside(lx, ly)) continue;
        const edge = [[2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => !inside(lx + a, ly + b));
        const i = ((Math.floor((lx + ly * 0.8) / 2.5 - f / 8) % 6) + 6) % 6;
        put(x, y, edge ? hues[i] : "W");
      }
    }
  };
  const d = Math.round(Math.sin(ph));
  const b = Math.round(Math.sin(ph * 2));
  part(() => cloud([[6.5, 10, 3.8], [10.5, 8, 5], [15, 10.5, 3.8], [11, 11, 4]], 13, d, b));
  part(() => cloud([[5, 18, 2.8], [8, 18.5, 2]], 19, -d, 0));
  part(() => cloud([[15.5, 18, 2.2], [17.5, 18.5, 1.8]], 19, 0, 0));
  [[2, 3, 0], [18, 3, 8], [12, 16, 16]].forEach(([x, y, o]) => {
    const t = (f + o) % 24;
    if (t < 12) spark(x, y, t < 3 || t > 8 ? 0 : 1, "o");
  });
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return saiun_cloud_8bit;
},
function(){
const frost_columns_8bit = (() => {
  // 霜柱　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", T: "#2e2a3e", h: "#5a3220", i: "#8a5230", j: "#b8743c", k: "#d89a5a", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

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
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  function spark(x, y, r, c) {
    dot(x, y, "W");
    for (let k = 1; k <= r; k++) {
      dot(x - k, y, c); dot(x + k, y, c); dot(x, y - k, c); dot(x, y + k, c);
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  // 黒い土
  part(() => {
    ell(10.5, 17, 9, 2.6, "h");
    for (let i = 0; i < 10; i++) put(3 + (i * 7) % 16, 16 + (i * 3) % 4, i % 2 ? "i" : "T");
  });
  // 氷の細柱と土粒
  [11, 7, 5, 9, 6, 10].forEach((top, k) => {
    const x = 2 + k * 3;
    const t = top - Math.round(Math.sin(ph - k * 0.5) * 0.5 + 0.5);
    const shine = Math.floor(f / 8) === k;
    const bottom = k % 2 ? 18 : 16;
    part(() => {
      rect(x, t, 1, bottom - t, shine ? "W" : "E");
      rect(x + 1, t, 1, bottom - t, shine ? "E" : "C");
      if (!shine) for (let y = t + 1; y < bottom; y += 4) put(x + (k % 2), y, k % 2 ? "D" : "W");
    });
    part(() => {
      rect(x, t - 2, 2, 2, "i");
      put(x, t - 2, "k");
      put(x + 1, t - 1, "h");
    });
    if (shine) spark(x, t + 3, 1, "E");
  });
  for (const x of [3, 9, 15]) {
    part(() => {
      rect(x, 18, 3, 2, "i");
      put(x, 18, "j");
    });
  }
  spark(3, 4, Math.floor(f / 6) % 3 === 0 ? 1 : 0, "D");
  spark(18, 3, Math.floor(f / 6) % 3 === 1 ? 1 : 0, "D");
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return frost_columns_8bit;
},
function(){
const endoscope_8bit = (() => {
  // 内視鏡　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", U: "#48445e", r: "#d02432", d: "#ff5a4c", n: "#cf8d1e", o: "#ffcb3d", p: "#fff09a", C: "#3f86d8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];
  let post = [];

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
        const nx = (x - cx) / rx, ny = (y - cy) / ry;
        if (nx * nx + ny * ny <= 1) put(x, y, typeof c === "function" ? c(x, y) : c);
      }
    }
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 輪郭線を付けない効果用の点
  function dot(x, y, c) { post.push([Math.round(x), Math.round(y), c]); }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
    for (const q of post) {
      if (q[0] < 1 || q[1] < 1 || q[0] > S - 2 || q[1] > S - 2) continue;
      ctx.fillStyle = PAL[q[2]];
      ctx.fillRect(q[0], q[1], 1, 1);
    }
  }

  function scene(f, ph) {
  const bend = Math.sin(ph);
  const tx = 6 + Math.round(bend * 1.4), ty = 6 + Math.round(bend - Math.abs(bend));
  // 黒いしなやかな管
  part(() => {
    const pts = [[13, 16], [11, 18], [8, 19], [5, 18], [3, 16], [3, 12], [4, 9], [tx, ty + 1]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      line(ax, ay, bx, by, "U");
      line(ax + 1, ay, bx + 1, by, "T");
    }
    for (const [x, y] of [[8, 19], [3, 15], [4, 10]]) put(x, y, "V");
  });
  // 手元の操作部
  part(() => {
    line(14, 8, 14, 3, "U");
    line(15, 8, 15, 3, "T");
    rect(15, 2, 4, 2, "T");
    rect(12, 9, 5, 8, "U");
    rect(13, 8, 3, 1, "U");
    rect(13, 17, 3, 1, "U");
    rect(12, 9, 1, 8, "V");
    rect(13, 15, 3, 1, "C");
  });
  put(13, 10, "d");
  // 丸いノブ
  const knob = [[0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1]];
  const q = knob[((Math.round(bend * 2.2) % 8) + 8) % 8];
  part(() => {
    ell(16.5, 12, 2.6, 2.6, "R");
    put(16, 11, "W");
    rect(16, 12, 2, 1, "U");
    put(17 + q[0], 12 + q[1], "r");
  });
  part(() => {
    rect(16, 16, 3, 3, "Q");
    put(17, 17 - (bend > 0 ? 1 : 0), "T");
  });
  // 先端のレンズと白い灯
  part(() => {
    rect(tx - 1, ty - 1, 4, 3, "R");
    rect(tx, ty - 2, 2, 1, "R");
    rect(tx - 1, ty - 1, 2, 2, "C");
    put(tx - 1, ty - 1, "W");
  });
  const on = Math.floor(f / 2) % 2;
  for (const [dx, dy] of [[-3, -3], [0, -4], [-4, 0]]) {
    dot(tx + dx, ty + dy, on ? "o" : "n");
    if (on) dot(tx + Math.sign(dx) * (Math.abs(dx) + 1), ty + Math.sign(dy) * (Math.abs(dy) + 1), "p");
  }
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    post = [];
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return endoscope_8bit;
},
function(){
const ventilator_machine_8bit = (() => {
  // 人工呼吸器　12fps・48コマ
  const S = 22, N = 48;
  const PAL = { K: "#251728", W: "#ffffff", R: "#d3d9ec", Q: "#a3aac6", V: "#6f6f92", T: "#2e2a3e", o: "#ffcb3d", F: "#17603a", H: "#6fd45a", A: "#1f2a63", B: "#2f52a8", C: "#3f86d8", D: "#6fbcf0", E: "#c2ecff", N: "#3cc4a8" };
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = S;
  const ctx = canvas.getContext("2d");
  let g = [];

  function put(x, y, c) {
    x = Math.round(x); y = Math.round(y);
    if (c && x >= 0 && y >= 0 && x < S && y < S) g[y * S + x] = c;
  }
  function rect(x, y, w, h, c) {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) put(x + i, y + j, c);
  }
  function line(x0, y0, x1, y1, c) {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) put(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c);
  }
  function art(x, y, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) if (row[i] !== ".") put(x + i, y + j, row[i]);
    });
  }
  // 手前の部品を輪郭線つきで重ねる
  function part(fn) {
    const base = g;
    g = new Array(S * S).fill("");
    fn();
    const top = g;
    g = base;
    for (let i = 0; i < S * S; i++) {
      if (top[i]) g[i] = top[i];
      else if (base[i] && (top[i - 1] || top[i + 1] || top[i - S] || top[i + S])) g[i] = "K";
    }
  }
  // 塗りの外周に1ドットの輪郭線を付けて描き出す
  function flush() {
    ctx.clearRect(0, 0, S, S);
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const i = y * S + x;
        let c = g[i];
        if (!c && ((x > 0 && g[i - 1]) || (x < S - 1 && g[i + 1]) || g[i - S] || g[i + S])) c = "K";
        if (c) { ctx.fillStyle = PAL[c]; ctx.fillRect(x, y, 1, 1); }
      }
    }
  }

  function scene(f, ph) {
  const br = (1 - Math.cos(ph * 2)) / 2;
  // 台車
  rect(11, 13, 2, 5, "Q");
  rect(9, 18, 11, 1, "R");
  for (const x of [9, 14, 18]) rect(x, 19, 2, 1, "T");
  // 本体と画面
  part(() => {
    rect(9, 3, 11, 10, "R");
    rect(10, 2, 9, 1, "W");
    rect(19, 4, 1, 9, "Q");
    rect(11, 4, 7, 5, "A");
  });
  for (let i = 0; i < 7; i++) {
    const t = ((i * 2 + f) % 24) / 24;
    put(11 + i, t < 0.1 ? 5 : t < 0.2 ? 4 : t < 0.4 ? 6 : t < 0.55 ? 7 : 6, "H");
  }
  put(11, 11, f % 16 < 8 ? "H" : "F");
  put(13, 11, "o");
  rect(16, 10, 2, 2, "V");
  put(16 + (Math.cos(ph) > 0 ? 1 : 0), 10, "W");
  // 蛇腹
  const top = 16 - Math.round(br * 2);
  part(() => {
    for (let y = top; y <= 17; y++) rect(15, y, 4 + (y % 2), 1, y % 2 ? "B" : "D");
    rect(15, top - 1, 5, 1, "W");
  });
  // 青い蛇腹管
  part(() => {
    const pts = [[9, 10], [6, 11], [3, 13], [2, 15], [3, 17], [6, 17], [9, 15], [14, 16]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      line(ax, ay, bx, by, i % 2 ? "C" : "D");
      line(ax, ay + 1, bx, by + 1, i % 2 ? "B" : "C");
    }
  });
  // 透明な送気筒とマスク
  const clear = [[8, 4], [7, 3], [6, 3], [5, 3], [4, 4], [3, 5], [3, 6]];
  part(() => clear.forEach(([x, y]) => { put(x, y, "E"); }));
  const m = clear[Math.floor((f % 24) / 24 * clear.length)];
  put(m[0], m[1], "C");
  part(() => art(2, 7, ["..E..", ".WEE.", "WEEED", "NNNNN"]));
}

  return function(frame = 0) {
    const f = ((frame % N) + N) % N;
    g = new Array(S * S).fill("");
    scene(f, f * Math.PI * 2 / N);
    flush();
    return canvas;
  };
})();
return ventilator_machine_8bit;
}
]);
